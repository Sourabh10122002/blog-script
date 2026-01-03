const path = require('path');
require("dotenv").config({ path: path.resolve(__dirname, '.env') });
const connectDB = require('./src/config/db');
const Article = require('./src/models/article.model');

const run = async () => {
    await connectDB();
    const articles = await Article.find({ isEnhanced: true }).limit(5);
    console.log(`Found ${articles.length} enhanced articles:`);
    articles.forEach(a => {
        console.log(`- Title: ${a.title}`);
        console.log(`  Source: ${a.source}`);
        console.log(`  References: ${a.references.length}`);
        console.log(`  Content Preview: ${a.content.substring(0, 100).replace(/\n/g, ' ')}...`);
    });
    process.exit(0);
};

run();
