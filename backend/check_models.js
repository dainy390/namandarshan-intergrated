const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config({ path: './server/.env' });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
  try {
    const result = await genAI.getGenerativeModel({ model: "gemini-pro" }); // Just to get the object
    // Note: The SDK might not have a direct listModels on genAI, but we can try to find it or use a known one.
    // Actually, gemini-pro is the classic name.
    console.log("Testing gemini-pro...");
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const res = await model.generateContent("test");
    console.log("gemini-pro works!");
  } catch (err) {
    console.error("Error:", err.message);
  }
}

listModels();
