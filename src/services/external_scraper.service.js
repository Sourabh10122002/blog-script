const cheerio = require('cheerio');

const scrapeExternalArticle = async (url) => {
    try {
        console.log(`Scraping external content from: ${url}`);
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch ${url}: ${response.statusText}`);
        }

        const html = await response.text();
        const $ = cheerio.load(html);

        // Remove script, style, and navigation elements to get cleaner text
        $('script, style, nav, footer, header, aside, noscript, iframe, svg, button, input, form').remove();

        // Get text from body
        let content = $('body').text();

        // Clean up whitespace
        content = content.replace(/\s+/g, ' ').trim();

        // Limit content length to avoid token limits (e.g., 15000 chars - increased to get more context)
        return content.substring(0, 150000);

    } catch (error) {
        console.error(`Error scraping ${url}:`, error.message);
        return "";
    }
};

module.exports = { scrapeExternalArticle };
