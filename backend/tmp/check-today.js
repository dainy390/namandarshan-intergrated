const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../server/.env') });
const Lead = require('../api/models/Lead');
const Booking = require('../api/models/Booking');
const Order = require('../api/models/Order');

async function check() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const [bookingCount, orderCount, leadCount] = await Promise.all([
      Booking.countDocuments({ createdAt: { $gte: start } }),
      Order.countDocuments({ createdAt: { $gte: start } }),
      Lead.countDocuments({ createdAt: { $gte: start } })
    ]);

    console.log(`TODAY - Bookings: ${bookingCount}, Orders: ${orderCount}, Leads: ${leadCount}`);

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

check();
