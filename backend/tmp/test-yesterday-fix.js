const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../server/.env') });
const crmTools = require('../server/services/crmTools');

async function test() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const res = await crmTools.getRecordsByAgent({ agentName: 'nilabh', dateRange: 'yesterday' });
    console.log('RESULT:', JSON.stringify(res));
  } catch (err) {
    console.error('ERROR:', err);
  } finally {
    await mongoose.disconnect();
  }
}

test();
