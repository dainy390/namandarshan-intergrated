require('dotenv').config({ path: 'backend/server/.env' });
const mongoose = require('mongoose');
const fs = require('fs');

async function debug() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const count = await mongoose.connection.db.collection('bookings').countDocuments({ type: 'darshan' });
        const sample = await mongoose.connection.db.collection('bookings').findOne({ type: 'darshan' });
        
        const output = {
            count,
            sample
        };
        
        fs.writeFileSync('debug_data.json', JSON.stringify(output, null, 2));
        process.exit(0);
    } catch (e) {
        fs.writeFileSync('debug_data.json', JSON.stringify({ error: e.toString() }));
        process.exit(1);
    }
}
debug();
