require('dotenv').config({ path: 'backend/server/.env' });
const mongoose = require('mongoose');
const fs = require('fs');

async function check() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const count = await mongoose.connection.db.collection('bookings').countDocuments({ type: 'darshan' });
        const importedCount = await mongoose.connection.db.collection('bookings').countDocuments({ type: 'darshan', serviceId: 'imported-csv' });
        
        const output = `Total Darshan Type: ${count}\nImported from CSV: ${importedCount}`;
        console.log(output);
        fs.writeFileSync('darshan_check.txt', output);
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
check();
