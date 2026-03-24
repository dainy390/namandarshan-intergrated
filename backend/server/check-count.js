require('dotenv').config({ path: 'backend/server/.env' });
const mongoose = require('mongoose');

async function check() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const count = await mongoose.connection.db.collection('bookings').countDocuments({ serviceId: 'imported-csv' });
        console.log('COUNT:' + count);
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
check();
