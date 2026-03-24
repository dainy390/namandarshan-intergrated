const express = require('express');
const router = express.Router();
const UserActivity = require('../models/UserActivity');
const { requireUser } = require('../middleware/auth');

// POST /api/user-activity
// Record a new user activity from the frontend
router.post('/', async (req, res) => {
    try {
        const { userId, email, name, activityType, description, metadata } = req.body;

        if (!activityType || !description) {
            return res.status(400).json({ success: false, message: 'activityType and description are required' });
        }

        const newActivity = new UserActivity({
            userId,
            email,
            name,
            activityType,
            description,
            metadata
        });

        await newActivity.save();

        res.status(201).json({ success: true, data: newActivity });
    } catch (error) {
        console.error('Error recording user activity:', error);
        res.status(500).json({ success: false, message: 'Server error recording activity' });
    }
});

// GET /api/user-activity/export
// Export unique users with their latest activity to CSV
router.get('/export', requireUser, async (req, res) => {
    try {
        const devotees = await UserActivity.aggregate([
            { $sort: { timestamp: -1 } },
            {
                $group: {
                    _id: "$email",
                    name: { $first: "$name" },
                    userId: { $first: "$userId" },
                    latestActivity: { $first: "$description" },
                    activityType: { $first: "$activityType" },
                    timestamp: { $first: "$timestamp" },
                    count: { $sum: 1 }
                }
            },
            { $sort: { timestamp: -1 } }
        ]);

        const headers = ['Email', 'Name', 'User ID', 'Latest Activity', 'Activity Type', 'Timestamp', 'Total Actions'].join(',');
        const rows = devotees.map(d => [
            `"${(d._id || '').replace(/"/g, '""')}"`,
            `"${(d.name || '').replace(/"/g, '""')}"`,
            `"${(d.userId || '').replace(/"/g, '""')}"`,
            `"${(d.latestActivity || '').replace(/"/g, '""')}"`,
            d.activityType,
            `"${new Date(d.timestamp).toLocaleString()}"`,
            d.count
        ].join(','));

        const csvContent = [headers, ...rows].join('\n');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=devotee-tracking-${new Date().toISOString().split('T')[0]}.csv`);
        res.status(200).send(csvContent);
    } catch (error) {
        console.error('Error exporting devotees:', error);
        res.status(500).json({ success: false, message: 'Server error exporting devotee list' });
    }
});

// GET /api/user-activity
// Get a list of unique users with their latest activity (for CRM dashboard)
router.get('/', async (req, res) => {
    try {
        // Aggregate to find unique emails and their latest activity
        const devotees = await UserActivity.aggregate([
            { $sort: { timestamp: -1 } },
            {
                $group: {
                    _id: "$email",
                    name: { $first: "$name" },
                    userId: { $first: "$userId" },
                    latestActivity: { $first: "$description" },
                    activityType: { $first: "$activityType" },
                    timestamp: { $first: "$timestamp" },
                    count: { $sum: 1 }
                }
            },
            { $sort: { timestamp: -1 } },
            { $limit: 100 }
        ]);

        res.json({ success: true, data: devotees });
    } catch (error) {
        console.error('Error fetching devotee list:', error);
        res.status(500).json({ success: false, message: 'Server error fetching devotee list' });
    }
});

// GET /api/user-activity/:email
// Get activities for a specific user by email (for CRM)
router.get('/:email', async (req, res) => {
    try {
        const { email } = req.params;
        const activities = await UserActivity.find({ email: email.toLowerCase() })
            .sort({ timestamp: -1 })
            .limit(50)
            .lean();

        res.json({ success: true, data: activities });
    } catch (error) {
        console.error('Error fetching user activities:', error);
        res.status(500).json({ success: false, message: 'Server error fetching activities' });
    }
});

module.exports = router;
