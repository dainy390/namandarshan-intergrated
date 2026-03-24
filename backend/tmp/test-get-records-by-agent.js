const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../server/.env') });
const crmTools = require('../server/services/crmTools');

async function test() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ Connected to MongoDB');

    // Test 1: Search for a known agent (Amardeep)
    console.log('\n--- Test 1: Records for Amardeep (all time) ---');
    const res1 = await crmTools.getRecordsByAgent({ agentName: 'Amardeep' });
    console.log(JSON.stringify(res1, null, 2));

    // Test 2: Search for a known agent (Amardeep) today
    console.log('\n--- Test 2: Records for Amardeep (today) ---');
    const res2 = await crmTools.getRecordsByAgent({ agentName: 'Amardeep', dateRange: 'today' });
    console.log(JSON.stringify(res2, null, 2));

    // Test 3: Search for a partial name (Kav)
    console.log('\n--- Test 3: Records for "Kav" (partial search) ---');
    const res3 = await crmTools.getRecordsByAgent({ agentName: 'Kav' });
    console.log(JSON.stringify(res3, null, 2));

  } catch (err) {
    console.error('Test failed:', err);
  } finally {
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
  }
}

test();
