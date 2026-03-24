const aiChatbot = require('./server/services/aiChatbot');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const fs = require('fs');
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
    let report = "AI CHATBOT COMPREHENSIVE TEST REPORT\n====================================\n\n";
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        report += "Status: Connected to MongoDB\n\n";

        for (const test of testCases) {
            report += `[TESTING]: ${test.name}\n`;
            report += `[QUERY]: "${test.query}"\n`;
            
            const start = Date.now();
            const result = await aiChatbot(test.query);
            const duration = Date.now() - start;

            report += `[SUCCESS]: ${result.success}\n`;
            report += `[TOOL USED]: ${result.toolUsed}\n`;
            if (result.success) {
                if (result.text) {
                    report += `[AI RESPONSE]: ${result.text}\n`;
                } else {
                    report += `[DATA]: ${JSON.stringify(result.data)}\n`;
                }
            } else {
                report += `[ERROR MESSAGE]: ${result.message}\n`;
                if (result.error) report += `[ERROR DETAIL]: ${result.error}\n`;
                if (result.stack) report += `[STACK TRACE]: ${result.stack}\n`;
                report += `[RAW AI OUTPUT]: ${result.raw}\n`;
            }
            report += `[TIMING]: ${duration}ms\n`;
            report += "-------------------------------------------\n\n";
            console.log(`Completed: ${test.name}`);
        }

    } catch (error) {
        report += `[ERROR]: ${error.message}\n`;
    } finally {
        await mongoose.disconnect();
        fs.writeFileSync('test_report_final.txt', report);
        console.log("Report generated: test_report_final.txt");
    }
}

runTests();
