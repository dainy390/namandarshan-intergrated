const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../server/.env') });
const Booking = require('../api/models/Booking');
const Order = require('../api/models/Order');

async function check() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const now = new Date();
    const startOfYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const endOfYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    console.log(`Yesterday: ${startOfYesterday.toISOString()} to ${endOfYesterday.toISOString()}`);

    const agentName = 'nilabh';
    const regex = new RegExp(agentName, 'i');

    const [bookings, orders] = await Promise.all([
      Booking.countDocuments({ assignedTo: regex, createdAt: { $gte: startOfYesterday, $lt: endOfYesterday } }),
      Order.countDocuments({ assignedTo: regex, createdAt: { $gte: startOfYesterday, $lt: endOfYesterday } })
    ]);

    console.log(`Nilabh Yesterday - Bookings: ${bookings}, Orders: ${orders}`);

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

check();
