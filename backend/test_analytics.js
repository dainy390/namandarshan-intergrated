const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, 'server/.env') });

const { getDashboardAnalytics } = require('./server/services/crmTools');

async function testAnalytics() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const result = await getDashboardAnalytics({ dateRange: 'today', crmType: 'prasadam' });
        console.log('Dashboard Analytics for Prasadam Today:');
        console.log(JSON.stringify(result, null, 2));

        const resultAll = await getDashboardAnalytics({ dateRange: 'today', crmType: 'all' });
        console.log('\nDashboard Analytics for All Today:');
        console.log(JSON.stringify(resultAll, null, 2));

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
}

testAnalytics();
