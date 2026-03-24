// Mock logic verification
function simulateAiAgent(userMessage) {
    const isInsightsRequest = userMessage.includes("Analyze these Namandarshan CRM performance metrics");
    const activeModel = isInsightsRequest ? "llama-3.1-70b-versatile" : "llama-3.3-70b-versatile";
    const activeKeyType = isInsightsRequest ? "GROQ_INSIGHTS_API_KEY" : "GROQ_API_KEY";
    
    return {
        message: userMessage,
        isInsights: isInsightsRequest,
        model: activeModel,
        key: activeKeyType
    };
}

console.log("--- Regular Chat Simulation ---");
console.log(simulateAiAgent("What is the total revenue?"));

console.log("\n--- Insights Request Simulation ---");
console.log(simulateAiAgent("Analyze these Namandarshan CRM performance metrics for the current filtered view..."));
