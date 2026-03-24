const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../server/.env') });
const Booking = require('../api/models/Booking');
const Order = require('../api/models/Order');

async function check() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    const [bookingCount, orderCount] = await Promise.all([
      Booking.countDocuments({ $or: [{ assignedTo: null }, { assignedTo: '' }] }),
      Order.countDocuments({ $or: [{ assignedTo: null }, { assignedTo: '' }] })
    ]);

    console.log(`UNASSIGNED - Bookings: ${bookingCount}, Orders: ${orderCount}`);

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

check();
