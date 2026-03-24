const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../server/.env') });
const Booking = require('../api/models/Booking');
const Order = require('../api/models/Order');

async function check() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const agentName = 'nilabh';
    const regex = new RegExp(agentName, 'i');

    const bookings = await Booking.find({ assignedTo: regex }).select('createdAt').lean();
    const orders = await Order.find({ assignedTo: regex }).select('createdAt').lean();

    console.log(`Nilabh Bookings total: ${bookings.length}`);
    bookings.forEach(b => console.log(`Booking CreatedAt: ${b.createdAt}`));

    console.log(`Nilabh Orders total: ${orders.length}`);
    orders.forEach(o => console.log(`Order CreatedAt: ${o.createdAt}`));

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    console.log(`Start of today: ${startOfToday}`);

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

check();
