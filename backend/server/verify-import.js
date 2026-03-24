require('dotenv').config({ path: 'backend/server/.env' });
const mongoose = require('mongoose');

async function verify() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const count = await mongoose.connection.db.collection('bookings').countDocuments({ serviceId: 'imported-csv' });
        console.log('Imported count:', count);
        
        const sample = await mongoose.connection.db.collection('bookings').findOne({ serviceId: 'imported-csv' });
        console.log('Sample record:', JSON.stringify(sample, null, 2));
        
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
verify();
