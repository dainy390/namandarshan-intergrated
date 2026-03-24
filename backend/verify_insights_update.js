const aiAgent = require('./server/services/aiChatbot');
require('dotenv').config({ path: './server/.env' });

async function test() {
    console.log("--- Testing Regular Chat ---");
    const regularResponse = await aiAgent("Hello, how many orders today?");
    console.log("Regular Chat Result:", regularResponse.success ? "Success" : "Failed");
    
    console.log("\n--- Testing Insights Request ---");
    const insightsResponse = await aiAgent("Analyze these Namandarshan CRM performance metrics for the current filtered view...");
    console.log("Insights Request Result:", insightsResponse.success ? "Success" : "Failed");
}

test().catch(console.error);
