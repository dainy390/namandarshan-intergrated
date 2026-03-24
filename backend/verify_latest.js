const mongoose = require('mongoose');
const aiAgent = require('./server/services/aiChatbot');
require('dotenv').config({ path: './server/.env' });

async function runTest() {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect(process.env.MONGODB_URI);
        
        const testQueries = [
            "How many leads are in ['completed', 'confirmed', 'paid', 'converted', 'won', 'in-progress', 'converted/won'] stages?",
            "Convert the stage of lead with email priyanshu.yadav@webisdom.com to 'converted/won'"
        ];

        for (const q of testQueries) {
            console.log(`\n========================================`);
            console.log(`User Message: ${q}`);
            
            const response = await aiAgent(q);

            console.log("\n--- AI Response Details ---");
            console.log("Tool Used:", response.toolUsed);
            console.log("Success:", response.success);
            
            if (response.success) {
                console.log("\nFinal Text:\n", response.text);
            } else {
                console.log("Error:", response.message || response.error);
            }
        }

    } catch (error) {
        console.error("Test failed:", error);
    } finally {
        await mongoose.disconnect();
    }
}

runTest();
