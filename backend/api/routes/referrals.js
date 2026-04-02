const express = require('express');
const router = express.Router();
const Referral = require('../models/Referral');

// GET all referrals
router.get('/all', async (req, res) => {
    try {
        const referrals = await Referral.find().sort({ createdAt: -1 });
        res.json({ success: true, data: referrals });
    } catch (err) {
        console.error("Error fetching referrals:", err);
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET single referral by ID
router.get('/:id', async (req, res) => {
    try {
        const referral = await Referral.findById(req.params.id);
        if (!referral) return res.status(404).json({ success: false, message: 'Referral not found' });
        res.json({ success: true, data: referral });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// POST: Create a new referral (for manual or automated setup)
router.post('/', async (req, res) => {
    try {
        const { name, email, code } = req.body;
        if (!name || !email || !code) {
            return res.status(400).json({ success: false, message: "Missing required fields" });
        }

        const newReferral = new Referral({ name, email, code });
        const savedReferral = await newReferral.save();
        res.status(201).json({ success: true, data: savedReferral });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
});

// DELETE: Remove a referral record
router.delete('/:id', async (req, res) => {
    try {
        const deletedReferral = await Referral.findByIdAndDelete(req.params.id);
        if (!deletedReferral) return res.status(404).json({ success: false, message: 'Referral not found' });
        res.json({ success: true, message: 'Referral deleted successfully' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
