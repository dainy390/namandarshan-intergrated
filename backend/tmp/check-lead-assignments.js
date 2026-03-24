const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../server/.env') });
const Lead = require('../api/models/Lead');

async function check() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const assignedLeadsCount = await Lead.countDocuments({ assignedTo: { $ne: null, $ne: '' } });
    console.log(`Total Leads with assignedTo: ${assignedLeadsCount}`);

    if (assignedLeadsCount > 0) {
      const sample = await Lead.findOne({ assignedTo: { $ne: null, $ne: '' } }).select('assignedTo').lean();
      console.log('Sample Lead assignedTo:', sample.assignedTo);
    }

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

check();
