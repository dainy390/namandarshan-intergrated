const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config({ path: './server/.env' });

async function checkModels() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  
  const modelsToTry = [
    "gemini-2.0-flash",
    "gemini-2.0-flash-exp",
    "gemini-1.5-flash"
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
