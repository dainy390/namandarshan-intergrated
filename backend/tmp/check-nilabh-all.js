const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../server/.env') });
const Lead = require('../api/models/Lead');
const Booking = require('../api/models/Booking');
const Order = require('../api/models/Order');

async function check() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to DB');

    const agentName = 'Nilabh';
    const regex = new RegExp(agentName, 'i');

    const [leadCount, bookingCount, orderCount] = await Promise.all([
      Lead.countDocuments({ assignedTo: regex }),
      Booking.countDocuments({ assignedTo: regex }),
      Order.countDocuments({ assignedTo: regex })
    ]);

    console.log(`AGENT: ${agentName}`);
    console.log(`Lead Model Count: ${leadCount}`);
    console.log(`Booking Model Count: ${bookingCount}`);
    console.log(`Order Model Count: ${orderCount}`);
    console.log(`Total: ${leadCount + bookingCount + orderCount}`);

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

check();
