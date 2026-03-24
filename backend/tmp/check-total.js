const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../server/.env') });
const Lead = require('../api/models/Lead');
const Booking = require('../api/models/Booking');
const Order = require('../api/models/Order');

async function check() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const [bookingCount, orderCount, leadCount] = await Promise.all([
      Booking.countDocuments(),
      Order.countDocuments(),
      Lead.countDocuments()
    ]);
    console.log(`TOTAL - Bookings: ${bookingCount}, Orders: ${orderCount}, Leads: ${leadCount}`);
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

check();
