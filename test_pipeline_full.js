const searchService = require('./src/services/search.service');
const externalScraper = require('./src/services/external_scraper.service');
const llmService = require('./src/services/llm.service');

const runIntegrationTest = async () => {
    try {
        const query = "Artificial Intelligence in Healthcare";
        console.log(`\n1. Searching for: "${query}"...`);
        const searchResults = await searchService.searchGoogle(query);
        console.log(`found ${searchResults.length} results.`);

        if (searchResults.length === 0) {
            console.error("No search results found. Aborting.");
            return;
        }

        const topResult = searchResults[0];
        console.log(`\n2. Scraping first result: ${topResult.url}...`);
        const content = await externalScraper.scrapeExternalArticle(topResult.url);
        console.log(`Scraped ${content.length} characters.`);
        console.log("Preview:", content.substring(0, 200));

        console.log("\n3. Testing LLM Enhancement...");
        const originalArticle = { title: query, content: "Placeholder content." };
        const enhancedContent = await llmService.rewriteArticle(
            originalArticle,
            [content],
            [topResult]
        );

        console.log("\n--- Enhanced Article Preview ---");
        console.log(enhancedContent.substring(0, 500) + "...");
        console.log("\n--- End Preview ---");

    } catch (error) {
        console.error("Integration Test Failed:", error);
    }
};

runIntegrationTest();
