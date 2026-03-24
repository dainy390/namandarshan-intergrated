const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');

const { sendBookingConfirmation } = require('../../utils/mailer');

// Create a new booking
router.post('/', async (req, res) => {
    try {
        const newBooking = new Booking(req.body);
        const savedBooking = await newBooking.save();

        // Send email notifications
        sendBookingConfirmation(savedBooking).catch(err => console.error("Email sending background task failed:", err));

        // Emit real-time notification
        const io = req.app.get("io");
        if (io) {
            io.emit("new_lead", {
                type: "Booking",
                recordType: "booking",
                id: savedBooking._id,
                name: savedBooking.userDetails?.name || "Unknown",
                service: savedBooking.serviceName || savedBooking.type || "Booking",
                location: savedBooking.templeDetails?.name || "Online",
                timestamp: savedBooking.createdAt || new Date()
            });
        }

        res.status(201).json(savedBooking);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get bookings for a specific user (My Trips)
router.get('/user/:email', async (req, res) => {
    try {
        const { email } = req.params;
        if (!email) {
            return res.status(400).json({ error: "Email is required" });
        }

        const bookings = await Booking.find({ 'userDetails.email': email }).sort({ createdAt: -1 });
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all bookings (Admin only)
router.get('/', async (req, res) => {
    try {
        // Fallback for query param (backward compatibility if needed)
        const { email } = req.query;
        if (email) {
            const bookings = await Booking.find({ 'userDetails.email': email }).sort({ createdAt: -1 });
            return res.json(bookings);
        }

        const bookings = await Booking.find().sort({ createdAt: -1 });
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
