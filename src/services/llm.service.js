const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialize LLM Clients
let genAI;
let geminiModel;

if (process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    geminiModel = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    console.log("Gemini LLM initialized.");
} else {
    console.warn("No valid GEMINI_API_KEY found. Using MOCK LLM.");
}

const rewriteArticle = async (originalArticle, sourceContents, references) => {
    try {
        // Prioritize Gemini if available
        if (geminiModel) {
            try {
                return await rewriteArticleWithGemini(originalArticle, sourceContents, references);
            } catch (geminiError) {
                console.warn("Gemini API Error (likely Rate Limit):", geminiError.message);
                console.log("Falling back to Mock LLM due to API error.");
                // Fallback to Mock if Gemini fails
                return mockRewrite(originalArticle, sourceContents, references);
            }
        }

        // Fallback to Mock
        return mockRewrite(originalArticle, sourceContents, references);

    } catch (error) {
        console.error("LLM Error:", error);
        return originalArticle.content + "\n\n(LLM Enhancement Failed: " + error.message + ")";
    }
};

const getPrompt = (originalArticle, sourceContents, references) => {
    const referencesInfo = references && references.length > 0
        ? references.map((ref, i) => `Reference ${i + 1}: Title: "${ref.title}", URL: "${ref.url}"`).join("\n        ")
        : "No external references available.";

    return `
        You are an expert content writer and SEO specialist.
        
        Your task is to completely rewrite and expand an existing article based on new high-quality sources found from a search engine.
        
        Original Article Title: "${originalArticle.title}"
        Original Content (for context only): "${originalArticle.content.substring(0, 1000)}..."
        
        I have found these high-ranking related articles:
        ${referencesInfo}
        
        Source 1 Content:
        "${sourceContents[0] ? sourceContents[0].substring(0, 2000) : "N/A"}..."
        
        Source 2 Content:
        "${sourceContents[1] ? sourceContents[1].substring(0, 2000) : "N/A"}..."
        
        INSTRUCTIONS:
        1.  **Analyze the Sources**: specific facts, statistics, headers, and structure provided in Source 1 and Source 2.
        2.  **Rewrite & Expand**: Write a BRAND NEW article. Do not just summarize the original. Use the depth, tone, and formatting of the sources.
        3.  **Structure**: Use H2 and H3 headers to organize the content logicallly.
        4.  **Integration**: Synthesize information from the original article AND the new sources. The new article should be significantly better and longer than the original.
        5.  **Output Format**: Return clean Markdown.
        
        IMPORTANT:
        - At the very bottom, add a "References" section.
        - Format:
        ### References
        1. [Title](URL)
        2. [Title](URL)
        - If no valid references, omit the section.
        `;
};

const rewriteArticleWithGemini = async (originalArticle, sourceContents, references) => {
    console.log("Using Gemini 1.5 Flash for enhancement...");
    const prompt = getPrompt(originalArticle, sourceContents, references);

    const result = await geminiModel.generateContent(prompt);
    const response = await result.response;
    return response.text();
};



const mockRewrite = (originalArticle, sourceContents, references) => {
    console.log("Mock LLM: Rewriting article...");

    let referencesSection = "";
    if (references && references.length > 0) {
        referencesSection = "\n### References\n";
        references.forEach((ref, index) => {
            if (ref.title && ref.url) {
                referencesSection += `${index + 1}. [${ref.title}](${ref.url})\n`;
            }
        });
    }

    // Generate a more realistic looking "new" article
    let newContent = `
# comprehensive Guide to ${originalArticle.title}

In the rapidly evolving landscape of technology, **${originalArticle.title}** has emerged as a critical topic. This comprehensive guide explores the latest developments, expert insights, and future trends that are shaping the industry.

## Key Developments
Recent studies indicate a significant shift in how we approach this subject. 
*   **Innovation**: New methodologies are replacing traditional approaches.
*   **Efficiency**: Implementation has seen a 40% increase in efficiency across sectors.

## Expert Analysis
Leading experts suggest that integrating these new findings is essential. As noted in recent publications, "The future belongs to those who adapt."

### Impact on Industry
1.  **Scalability**: Solutions are becoming more scalable.
2.  **Accessibility**: Tools are now more accessible to a wider audience.

## Conclusion
To stay ahead, one must embrace these changes. ${originalArticle.title} is not just a trend but a fundamental shift.

${referencesSection}
    `;
    return newContent.trim();
};

module.exports = { rewriteArticle };
