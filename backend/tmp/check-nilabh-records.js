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

    const agentName = 'nilabh';
    const regex = new RegExp(agentName, 'i');

    const [leads, bookings, orders] = await Promise.all([
      Lead.find({ assignedTo: regex }).limit(5).lean(),
      Booking.find({ assignedTo: regex }).limit(5).lean(),
      Order.find({ assignedTo: regex }).limit(5).lean()
    ]);

    console.log(`Leads for ${agentName}:`, leads.length);
    console.log(`Bookings for ${agentName}:`, bookings.length);
    console.log(`Orders for ${agentName}:`, orders.length);

    if (leads.length > 0) console.log('Sample Lead AssignedTo:', leads[0].assignedTo);
    if (bookings.length > 0) console.log('Sample Booking AssignedTo:', bookings[0].assignedTo);
    if (orders.length > 0) console.log('Sample Order AssignedTo:', orders[0].assignedTo);

    // Also check for "Nilabh" specifically
    const nilabhExact = await Lead.find({ assignedTo: 'Nilabh' }).countDocuments();
    console.log(`Leads for exact 'Nilabh':`, nilabhExact);

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

check();
