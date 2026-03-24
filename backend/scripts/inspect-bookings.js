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
            console.log(`Booking: ${b._id}`);
            console.log('nextAction:', JSON.stringify(b.nextAction, null, 2));
        });

        // Check specifically for nextAction.actionDate
        const withDate = await Booking.find({
            'nextAction.actionDate': { $exists: true, $ne: null }
        }).limit(5).lean();

        console.log(`Found ${withDate.length} bookings with nextAction.actionDate`);

    } catch (e) {
        console.error(e);
    } finally {
        await mongoose.disconnect();
    }
};

inspect();
