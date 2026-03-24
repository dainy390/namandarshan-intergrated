const mongoose = require('mongoose');
const aiAgent = require('./server/services/aiChatbot');
require('dotenv').config({ path: './server/.env' });

async function runDebug() {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect(process.env.MONGODB_URI);
        
        const queries = [
            "How many bookings on darshan yesterday",
            "How many bookings on darshan on 11 march"
        ];

        for (const q of queries) {
            console.log(`\nQUERY: ${q}`);
            const result = await aiAgent(q);
            console.log("TOOL USED:", result.toolUsed);
            console.log("TOOL DATA:", JSON.stringify(result.data, null, 2));
            console.log("FINAL TEXT:", result.text);
        }

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
}

runDebug();
