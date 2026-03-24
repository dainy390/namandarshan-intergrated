const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, 'server/.env') });

const Booking = require('./api/models/Booking');
const Order = require('./api/models/Order');
const Lead = require('./api/models/Lead');

async function checkLeads() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const start = new Date();
        start.setHours(0, 0, 0, 0);
        const end = new Date();
        end.setHours(23, 59, 59, 999);

        console.log(`Checking leads for today: ${start.toISOString()} to ${end.toISOString()}`);

        const prasadamVariants = ['prasadam', 'Prasadam Service Request'];

        const [bookings, orders, leads] = await Promise.all([
            Booking.find({ type: { $in: prasadamVariants }, createdAt: { $gte: start, $lte: end } }).lean(),
            Order.find({ createdAt: { $gte: start, $lte: end } }).lean(),
            Lead.find({ 'templeAndDate.serviceType': { $in: prasadamVariants }, createdAt: { $gte: start, $lte: end } }).lean()
        ]);

        console.log(`Bookings (prasadam variants): ${bookings.length}`);
        console.log(`Orders (prasadam): ${orders.length}`);
        console.log(`Leads (prasadam variants): ${leads.length}`);
        console.log(`Total: ${bookings.length + orders.length + leads.length}`);

        // Check for duplicates across models
        const bookingEmails = new Set(bookings.map(b => b.userDetails?.email).filter(Boolean));
        const orderEmails = new Set(orders.map(o => o.userDetails?.email).filter(Boolean));
        const leadEmails = new Set(leads.map(l => l.leadInformation?.email).filter(Boolean));

        console.log('\nEmail analysis:');
        console.log('Booking Emails:', Array.from(bookingEmails));
        console.log('Order Emails:', Array.from(orderEmails));
        console.log('Lead Emails:', Array.from(leadEmails));

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
}

checkLeads();
