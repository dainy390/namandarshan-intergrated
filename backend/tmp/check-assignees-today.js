const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../server/.env') });
const Booking = require('../api/models/Booking');

async function check() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const bookings = await Booking.find({ createdAt: { $gte: start } }).select('assignedTo').lean();
    
    console.log(`Today's Bookings: ${bookings.length}`);
    const assignees = {};
    bookings.forEach(b => {
      const name = b.assignedTo || 'Unassigned';
      assignees[name] = (assignees[name] || 0) + 1;
    });
    console.log('Assignees Today:', JSON.stringify(assignees, null, 2));

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

check();
