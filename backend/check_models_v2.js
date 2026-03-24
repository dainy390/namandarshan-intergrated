const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config({ path: './server/.env' });

async function checkModels() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  
  // Try different common names and see which one doesn't 404
  const modelsToTry = [
    "gemini-1.5-flash",
    "gemini-1.5-pro",
    "gemini-pro",
    "gemini-1.0-pro"
  ];

  for (const modelName of modelsToTry) {
    try {
      console.log(`Checking ${modelName}...`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent("Hi");
      console.log(`  SUCCESS for ${modelName}`);
      return modelName;
    } catch (err) {
      console.log(`  FAILED for ${modelName}: ${err.message}`);
    }
  }
}

checkModels().then(m => {
    if (m) console.log(`\nRECOMMENDED MODEL: ${m}`);
    else console.log("\nNo models found working.");
});
