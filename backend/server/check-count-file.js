require('dotenv').config({ path: 'backend/server/.env' });
const mongoose = require('mongoose');
const fs = require('fs');

async function check() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const count = await mongoose.connection.db.collection('bookings').countDocuments({ serviceId: 'imported-csv' });
        fs.writeFileSync('count.txt', 'COUNT:' + count);
        process.exit(0);
    } catch (e) {
        fs.writeFileSync('count.txt', 'ERROR:' + e.toString());
        process.exit(1);
    }
}
check();
