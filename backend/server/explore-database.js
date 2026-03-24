const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

async function exploreDatabase() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ MongoDB Connected');
        console.log(`📍 Connected to: ${process.env.MONGODB_URI}\n`);

        const db = mongoose.connection.db;

        // List all collections in current database
        const collections = await db.listCollections().toArray();
        console.log('📚 Collections in "temples" database:');
        console.log('='.repeat(80));
        for (const collection of collections) {
            const count = await db.collection(collection.name).countDocuments();
            console.log(`  📁 ${collection.name} (${count} documents)`);
        }

        // List all databases
        console.log('\n🗄️  All Databases on this cluster:');
        console.log('='.repeat(80));
        const adminDb = mongoose.connection.db.admin();
        const databasesList = await adminDb.listDatabases();
        for (const database of databasesList.databases) {
            console.log(`  💾 ${database.name} (${(database.sizeOnDisk / 1024 / 1024).toFixed(2)} MB)`);
        }

        // Sample data from some collections
        console.log('\n📊 Sample data from each collection:');
        console.log('='.repeat(80));
        for (const collection of collections) {
            const sample = await db.collection(collection.name).findOne({});
            if (sample) {
                console.log(`\n${collection.name}:`);
                console.log(JSON.stringify(sample, null, 2).substring(0, 500));
                console.log('...\n');
            }
        }

        mongoose.connection.close();
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

exploreDatabase();
