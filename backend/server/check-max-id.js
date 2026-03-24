require('dotenv').config({ path: 'backend/server/.env' });
const mongoose = require('mongoose');
const fs = require('fs');

async function check() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const docs = await mongoose.connection.db.collection('bookings')
            .find({ serviceId: 'imported-csv' })
            .project({ 'bookingDetails.importedId': 1 })
            .toArray();
            
        const ids = docs.map(d => parseInt(d.bookingDetails?.importedId || 0)).filter(n => !isNaN(n));
        const max = Math.max(...ids);
        const count = docs.length;
        
        const output = `Count: ${count}\nMax ID: ${max}`;
        console.log(output);
        fs.writeFileSync('max_id.txt', output);
        process.exit(0);
    } catch (e) {
        fs.writeFileSync('max_id.txt', e.toString());
        process.exit(1);
    }
}
check();
