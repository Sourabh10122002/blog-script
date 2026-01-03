const llmService = require('./src/services/llm.service');

const runTest = async () => {
    const originalArticle = {
        title: "The Future of AI",
        content: "AI is growing fast. It is very useful."
    };

    const sourceContents = [
        "Artificial Intelligence (AI) is revolutionizing industries. According to a 2024 report, 80% of businesses are adopting AI.",
        "The future of AI lies in generative models. These models can create content, code, and images."
    ];

    const references = [
        { title: "AI Adoption Report", url: "https://example.com/report" },
        { title: "Generative AI Trends", url: "https://example.com/trends" }
    ];

    console.log("Testing rewriteArticle...");
    try {
        const newContent = await llmService.rewriteArticle(originalArticle, sourceContents, references);
        console.log("\n--- Enhanced Content Start ---\n");
        console.log(newContent);
        console.log("\n--- Enhanced Content End ---\n");
    } catch (error) {
        console.error("Test Error:", error);
    }
};

runTest();
