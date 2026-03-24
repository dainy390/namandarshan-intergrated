const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

async function checkData() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ MongoDB Connected\n');

        const Booking = require('../api/models/Booking');

        // Get total count
        const total = await Booking.countDocuments();
        console.log(`📊 Total recordings in database: ${total}\n`);

        // Get sample of all data
        const allDocs = await mongoose.connection.db.collection('bookings').find({}).limit(5).toArray();

        console.log('📄 Sample of existing documents in MongoDB:');
        console.log('='.repeat(80));
        allDocs.forEach((doc, index) => {
            console.log(`\nDocument ${index + 1}:`);
            console.log(JSON.stringify(doc, null, 2));
            console.log('-'.repeat(80));
        });

        // Check for documents
        const count = await Booking.countDocuments();
        console.log(`\n✅ Total Bookings: ${count}`);

        mongoose.connection.close();
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

checkData();
