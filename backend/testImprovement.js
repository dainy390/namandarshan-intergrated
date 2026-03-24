const aiChatbot = require('./server/services/aiChatbot');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './server/.env' });

async function run() {
  try {
    await mongoose.connect(process.env.DB_URL);
    console.log("Connected to DB. Testing AI...");

    const result = await aiChatbot("What should we improve this month?");
    
    console.log("--- AI RESULT ---");
    console.log(JSON.stringify(result, null, 2));

    if (result.text) {
        console.log("\n--- AI TEXT RESPONSE ---");
        console.log(result.text);
    }
  } catch (error) {
    console.error(error);
  } finally {
    mongoose.disconnect();
  }
}
run();
