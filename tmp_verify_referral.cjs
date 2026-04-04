const mongoose = require('mongoose');
const path = require('path');

// Paths to your backend files
const BACKEND_DIR = 'c:/Users/roya6/OneDrive/Desktop/Naman-Back/backend/api';
const Referral = require(path.join(BACKEND_DIR, 'models/Referral'));
const { incrementReferralCount } = require(path.join(BACKEND_DIR, 'utils/referralUtils'));

// Use your existing connection string or default
const MONGO_URI = process.env.MONGODB_URI || 'mongodb+srv://naman:Naman%40123@naman.fuvly.mongodb.net/naman?retryWrites=true&w=majority';

async function verify() {
    console.log("--- Referral Logic Verification ---");
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Connected to MongoDB successfully.");

        const targetCode = 'NAMANJGB';
        
        // 1. Check initial state
        const initial = await Referral.findOne({ code: targetCode });
        if (!initial) {
            console.error(`ERROR: Referral record for ${targetCode} not found in database.`);
            return;
        }
        console.log(`Initial Referral Count for ${targetCode}:`, initial.referralCount);

        // 2. Perform increment
        console.log(`Running incrementReferralCount('${targetCode}')...`);
        const result = await incrementReferralCount(targetCode);
        console.log("Function Result:", result);

        // 3. Verify final state
        const final = await Referral.findOne({ code: targetCode });
        console.log(`Final Referral Count for ${targetCode}:`, final.referralCount);

        if (final.referralCount === initial.referralCount + 1) {
            console.log("✅ SUCCESS: Backend logic is working 100%!");
        } else {
            console.log("❌ FAILURE: Referral count did not increment.");
        }

    } catch (err) {
        console.error("Verification failed:", err);
    } finally {
        await mongoose.disconnect();
    }
}

verify();
