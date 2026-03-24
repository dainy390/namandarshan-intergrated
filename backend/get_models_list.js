const https = require('https');
require("dotenv").config({ path: './server/.env' });

const apiKey = process.env.GEMINI_API_KEY;
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

https.get(url, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    try {
      const json = JSON.parse(data);
      let output = "AVAILABLE MODELS:\n";
      if (json.models) {
        json.models.forEach(m => output += `- ${m.name}\n`);
      } else {
        output += data;
      }
      const fs = require('fs');
      fs.writeFileSync('full_models_list_utf8.txt', output);
      console.log("Written to full_models_list_utf8.txt");
    } catch (e) {
      console.log("Raw Output:", data);
    }
  });
}).on('error', (err) => {
  console.log("Error: " + err.message);
});
