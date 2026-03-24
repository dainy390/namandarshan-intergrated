const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../server/.env') });
const crmTools = require('../server/services/crmTools');

async function check() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const res = await crmTools.getServiceBreakdown();
    console.log('Service Breakdown:', JSON.stringify(res, null, 2));

    let totalLeads = 0;
    for (const cat in res) {
      totalLeads += res[cat].leads;
    }
    console.log('Total Leads in Breakdown:', totalLeads);

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

check();
