const crmTools = require('./server/services/crmTools');

async function runTest() {
  console.log("--- Testing sendEmailToUser with standard parameters ---");
  const result1 = await crmTools.sendEmailToUser({
    to: 'test@example.com',
    subject: 'Test Subject',
    html: '<h1>Hello</h1>'
  });
  console.log("Result 1:", result1);

  console.log("\n--- Testing sendEmailToUser with synonyms (email/body) ---");
  const result2 = await crmTools.sendEmailToUser({
    email: 'test2@example.com',
    subject: 'Test Subject 2',
    body: '<p>Hello world</p>'
  });
  console.log("Result 2:", result2);

  console.log("\n--- Testing sendEmailToUser with synonyms (recipient/message) ---");
  const result3 = await crmTools.sendEmailToUser({
    recipient: 'test3@example.com',
    message: 'Greetings'
  });
  console.log("Result 3:", result3);

  console.log("\n--- Testing sendEmailToUser with missing recipient ---");
  const result4 = await crmTools.sendEmailToUser({
    subject: 'No recipient'
  });
  console.log("Result 4:", result4);
}

runTest().catch(console.error);
