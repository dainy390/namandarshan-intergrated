const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

const { sendBookingConfirmation } = require('../../utils/mailer');
const { requireUser } = require('../middleware/auth');
const {
    buildLeadVisibilityFilter,
    getOptionalCRMUser,
    getPerformanceOwnerUserId,
    mergeMongoQueries,
} = require('../utils/crmAccess');

// Create a new order
router.post('/', async (req, res) => {
    console.log("Received Order Request Body:", req.body);
    try {
        if (req.body.assignedTo && !req.body.performanceOwnerUserId) {
            req.body.performanceOwnerUserId = req.body.assignedTo;
            req.body.performanceOwnerName = req.body.performanceOwnerName || req.body.assignedTo;
            req.body.assignedAt = new Date();
        }

        const newOrder = new Order(req.body);
        const savedOrder = await newOrder.save();
        console.log("Order Saved Successfully:", savedOrder);

        // Adapt order to booking format for email
        const emailData = {
            serviceName: `Prasadam: ${savedOrder.prasadamTitle} (Qty: ${savedOrder.quantity})`,
            type: "Prasadam Order",
            userDetails: {
                name: savedOrder.userDetails.name,
                mobile: savedOrder.userDetails.mobile,
                whatsapp: savedOrder.userDetails.whatsapp,
                email: savedOrder.userDetails.email
            },
            bookingDetails: {
                prasadamId: savedOrder.prasadamId,
                quantity: savedOrder.quantity,
                address: savedOrder.userDetails.address,
                status: savedOrder.status
            }
        };

        sendBookingConfirmation(emailData).catch(err => console.error("Email sending background task failed:", err));

        // Emit real-time notification
        const io = req.app.get("io");
        if (io) {
            io.emit("new_lead", {
                type: "Prasadam Order",
                recordType: "order",
                id: savedOrder._id,
                name: savedOrder.userDetails?.name || "Unknown",
                service: savedOrder.prasadamTitle || "Prasadam",
                location: "Online",
                timestamp: savedOrder.createdAt || new Date()
            });
        }

        res.status(201).json(savedOrder);
    } catch (err) {
        console.error("Error Saving Order:", err);
    }
});

// Get all orders with filtering
router.get('/', async (req, res) => {
    try {
        const {
            page = 1,
            limit = 50,
            sort = '-createdAt',
            search,
            status,
            dateFrom,
            dateTo
        } = req.query;

        const query = {};

        // Filter by status
        if (status && status !== 'all') {
            query.status = status;
        }

        // Filter by text search
        if (search) {
            query.$or = [
                { 'userDetails.name': { $regex: search, $options: 'i' } },
                { 'userDetails.email': { $regex: search, $options: 'i' } },
                { 'userDetails.mobile': { $regex: search, $options: 'i' } },
                { prasadamTitle: { $regex: search, $options: 'i' } }
            ];
        }

        // Filter by date range
        if (dateFrom || dateTo) {
            query.createdAt = {};
            if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
            if (dateTo) query.createdAt.$lte = new Date(dateTo);
        }

        const currentUser = await getOptionalCRMUser(req);
        const visibilityQuery = await buildLeadVisibilityFilter(currentUser);
        const scopedQuery = mergeMongoQueries(query, visibilityQuery);

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const orders = await Order.find(scopedQuery)
            .sort(sort)
            .limit(parseInt(limit))
            .skip(skip);

        const total = await Order.countDocuments(scopedQuery);

        res.json({
            success: true,
            data: orders,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(total / parseInt(limit))
            }
        });

    } catch (err) {
        console.error('Error fetching orders:', err);
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
});

// Update order (e.g. status, notes)
router.put('/:id', requireUser, async (req, res) => {
    try {
        const existingOrder = await Order.findById(req.params.id);

        if (!existingOrder) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        if (req.body.assignedTo !== undefined) {
            const preservedPerformanceOwner = getPerformanceOwnerUserId(existingOrder) || String(req.body.assignedTo || '').trim();
            req.body.performanceOwnerUserId = req.body.performanceOwnerUserId || preservedPerformanceOwner;
            req.body.performanceOwnerName = req.body.performanceOwnerName ||
                existingOrder.performanceOwnerName ||
                existingOrder.assignedTo ||
                req.user?.agentName ||
                preservedPerformanceOwner;

            // Set assignedAt if it's a new assignment
            if (req.body.assignedTo && req.body.assignedTo !== existingOrder.assignedTo) {
                req.body.assignedAt = new Date();
            }
        }

        const updatedOrder = await Order.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            message: 'Order updated successfully',
            data: updatedOrder
        });

    } catch (error) {
        console.error('Error updating order:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Error updating order'
        });
    }
});

// Delete order
router.delete('/:id', requireUser, async (req, res) => {
    try {
        const deletedOrder = await Order.findByIdAndDelete(req.params.id);

        if (!deletedOrder) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        res.json({
            success: true,
            message: 'Order deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting order:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting order'
        });
    }
});

module.exports = router;
