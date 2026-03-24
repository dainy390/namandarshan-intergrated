const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../server/.env') });
const Booking = require('../api/models/Booking');
const inspect = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        console.log("--- Checking Bookings ---");
        const bookings = await Booking.find({
            'nextAction': { $exists: true }
        }).limit(20).lean();

        bookings.forEach(b => {
            if (b.nextAction && (b.nextAction.actionDate || b.nextAction.dueDate)) {
                console.log(`Booking ID: ${b._id}`);
                console.log(`  Type: ${b.type}`);
                console.log(`  Next Action:`, b.nextAction);
                console.log(`  Action Date Type:`, typeof (b.nextAction.actionDate || b.nextAction.dueDate));
            }
        });

    } catch (e) {
        console.error(e);
    } finally {
        await mongoose.disconnect();
    }
};

inspect();
