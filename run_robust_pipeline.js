const path = require('path');
require("dotenv").config({ path: path.resolve(__dirname, '.env') });
const mongoose = require('mongoose');
const Article = require('./src/models/article.model');
const searchService = require('./src/services/search.service');
const externalScraper = require('./src/services/external_scraper.service');
const llmService = require('./src/services/llm.service');
const connectDB = require('./src/config/db');

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const run = async () => {
    try {
        if (mongoose.connection.readyState === 0) await connectDB();

        // 1. Reset articles to be un-enhanced so we can re-process them
        // We only target the ones we likely just scraped (source: "BeyondChats")
        // Or just reset all for testing.
        await Article.updateMany({}, { isEnhanced: false });
        console.log("Reset article status to isEnhanced: false");

        // 2. Fetch articles
        const articles = await Article.find({}).sort({ createdAt: -1 }).limit(5);
        if (articles.length === 0) {
            console.log("No articles found.");
            process.exit(0);
        }

        console.log(`Processing ${articles.length} articles with delays to avoid Rate Limits...`);

        for (const [i, article] of articles.entries()) {
            console.log(`\n[${i + 1}/${articles.length}] Processing: "${article.title}"`);

            // Search
            console.log(`   Searching...`);
            const searchResults = await searchService.searchGoogle(article.title);

            let sourceContents = [];
            let references = [];

            if (searchResults && searchResults.length > 0) {
                // Take top 1 to save tokens/time/requests
                const result = searchResults[0];
                if (result.url) {
                    console.log(`   Scraping: ${result.url}`);
                    const content = await externalScraper.scrapeExternalArticle(result.url);
                    if (content) {
                        sourceContents.push(content);
                        references.push({ title: result.title, url: result.url });
                    }
                }
            } else {
                console.log("   No search results found.");
            }

            // LLM
            console.log(`   Enhancing with LLM...`);
            const newContent = await llmService.rewriteArticle(article, sourceContents, references);

            // Save
            if (!article.isEnhanced) article.originalContent = article.content;
            article.content = newContent;
            article.references = references;
            article.isEnhanced = true;
            article.source = "BeyondChats+AI"; // Mark source

            // Update description
            const plainText = newContent.replace(/^#+\s+/gm, '').replace(/\*\*/g, '');
            article.description = plainText.substring(0, 150) + "...";

            await article.save();
            console.log(`   ✅ Success! Article saved.`);

            // Wait 10 seconds before next one to avoid 429
            if (i < articles.length - 1) {
                console.log("   Waiting 10s...");
                await delay(10000);
            }
        }

        console.log("\nPipeline finished successfully.");
        process.exit(0);

    } catch (error) {
        console.error("Pipeline Error:", error);
        process.exit(1);
    }
};

run();
