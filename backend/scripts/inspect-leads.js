const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../server/.env') });
const Booking = require('../api/models/Booking');

const inspect = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const bookings = await Booking.find({
            'nextAction': { $exists: true }
        }).limit(10).lean();

        console.log(`Found ${bookings.length} bookings with nextAction`);
        bookings.forEach(b => {
            console.log(`Booking: ${b._id}, NextAction:`, b.nextAction);
        });

        // Check specifically for ones with nextAction
        const items = await Booking.find({
            'nextAction.actionDate': { $exists: true }
        }).limit(5).lean();

        console.log('--- Bookings with nextAction.actionDate ---');
        items.forEach(b => {
            console.log(`Booking: ${b._id}, ActionDate: ${b.nextAction.actionDate}, Action: ${b.nextAction.actionType}`);
        });

    } catch (e) {
        console.error(e);
    } finally {
        await mongoose.disconnect();
    }
};

inspect();
