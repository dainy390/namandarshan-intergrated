const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../server/.env') });
const crmTools = require('../server/services/crmTools');

async function check() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const res = await crmTools.getHistoricalConversions({ startDate: null, endDate: null });
    console.log('Historical Conversions:', JSON.stringify(res, null, 2));
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

check();
