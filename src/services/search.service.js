const cheerio = require('cheerio');

const searchGoogle = async (query) => {
    try {
        console.log(`Searching DuckDuckGo for: ${query}`);

        // Using DuckDuckGo HTML version as it is a reliable "other way" to get search results without blocking
        const url = `https://html.duckduckgo.com/html?q=${encodeURIComponent(query)}`;
        const response = await fetch(url, {
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
            }
        });

        const html = await response.text();
        const $ = cheerio.load(html);

        const results = [];

        // DuckDuckGo selectors
        $('.result').each((i, el) => {
            const linkElement = $(el).find('a.result__a').first();
            const href = linkElement.attr('href');
            const title = linkElement.text().trim();

            // Filter out internal DuckDuckGo links and Ads
            const isAd = href.includes('duckduckgo.com') || href.includes('ad_domain');

            if (href && title && href.startsWith("http") && !isAd) {
                results.push({ title, url: href });
            }
        });

        const topResults = results.slice(0, 2);
        console.log(`Found top results: ${topResults.length}`);

        return topResults;

    } catch (error) {
        console.error("Search Error:", error);
        return [];
    }
};

module.exports = { searchGoogle };
