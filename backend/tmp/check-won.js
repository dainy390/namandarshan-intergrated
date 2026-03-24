const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../server/.env') });
const Booking = require('../api/models/Booking');
const Order = require('../api/models/Order');
const Lead = require('../api/models/Lead');

async function check() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const wonStatuses = ['completed', 'confirmed', 'paid', 'converted', 'won', 'in-progress', 'converted/won'];
    
    const [bookingCount, orderCount, leadCount] = await Promise.all([
      Booking.countDocuments({ status: { $in: wonStatuses } }),
      Order.countDocuments({ status: { $in: wonStatuses } }),
      Lead.countDocuments({ currentStage: { $in: wonStatuses } })
    ]);

    console.log(`WON - Bookings: ${bookingCount}, Orders: ${orderCount}, Leads: ${leadCount}`);
    console.log(`TOTAL WON: ${bookingCount + orderCount + leadCount}`);

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

check();
