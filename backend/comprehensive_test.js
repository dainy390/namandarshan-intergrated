const aiChatbot = require('./server/services/aiChatbot');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './server/.env' });

const testCases = [
    { name: "Today's Leads", query: "How many leads today?" },
    { name: "Yesterday's Leads", query: "How many leads did we get yesterday?" },
    { name: "Specific Date Leads", query: "How many leads on 5 march?" },
    { name: "Booking Category", query: "How many bookings for darshan today?" },
    { name: "Overall Performance", query: "How are we doing this month?" },
    { name: "Business Recommendations", query: "What should we improve based on the current data?" },
    { name: "Email Sending", query: "Send a mail to priyanshu.yadav@webisdom.com with subject 'AI Test' and body 'This is a test from the AI assistant'." }
];

async function runTests() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB for testing...\n");

        for (const test of testCases) {
            console.log(`[TESTING]: ${test.name}`);
            console.log(`[QUERY]: "${test.query}"`);
            
            const start = Date.now();
            const result = await aiChatbot(test.query);
            const duration = Date.now() - start;

            console.log(`[SUCCESS]: ${result.success}`);
            console.log(`[TOOL USED]: ${result.toolUsed}`);
            if (result.text) {
                console.log(`[AI RESPONSE]: ${result.text}`);
            } else {
                console.log(`[DATA]: ${JSON.stringify(result.data)}`);
            }
            console.log(`[TIMING]: ${duration}ms`);
            console.log("-------------------------------------------\n");
        }

    } catch (error) {
        console.error("Test failed:", error);
    } finally {
        await mongoose.disconnect();
        console.log("Disconnected from MongoDB.");
    }
}

runTests();
