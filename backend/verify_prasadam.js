const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, 'server/.env') });

const { getBookingsByCategory } = require('./server/services/crmTools');

async function verifyPrasadamCount() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const result = await getBookingsByCategory({ category: 'prasadam' });
        console.log('Prasadam Count (Aggregate):', result.count);
        
        // Manual verification logic
        const Booking = require('./api/models/Booking');
        const Order = require('./api/models/Order');
        const Lead = require('./api/models/Lead');
        
        const bCount = await Booking.countDocuments({ type: 'prasadam' });
        const oCount = await Order.countDocuments({});
        const lCount = await Lead.countDocuments({ 'templeAndDate.serviceType': 'prasadam' });
        
        console.log(`Manual Breakdown - Bookings: ${bCount}, Orders: ${oCount}, Leads: ${lCount}`);
        console.log(`Expected Total: ${bCount + oCount + lCount}`);

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
}

verifyPrasadamCount();
