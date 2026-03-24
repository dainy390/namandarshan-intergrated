const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Order = require('../models/Order');
const Lead = require('../models/Lead');
const CRMUser = require('../models/CRMUser');
const { requireManagerOrAbove } = require('../middleware/auth');
const {
    getCanonicalAssignee,
    buildUserIdLookupQuery,
    getPerformanceOwnerUserId,
    normalizeCRMRole,
    normalizeUserId,
    serializeCRMUser,
} = require('../utils/crmAccess');

const escapeRegex = (value) => String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getAssignmentAliases = (user) => Array.from(new Set([
    String(user?.userId || '').trim(),
    String(user?.agentName || '').trim(),
].filter(Boolean)));

const buildAssignedToLookupQuery = (aliases = []) => {
    const normalizedAliases = Array.from(new Set(
        aliases.map((alias) => String(alias || '').trim()).filter(Boolean)
    ));

    if (normalizedAliases.length === 0) {
        return { assignedTo: '__missing_assignment__' };
    }

    return {
        $or: normalizedAliases.map((alias) => ({
            assignedTo: {
                $regex: `^${escapeRegex(alias)}$`,
                $options: 'i',
            },
        })),
    };
};

const formatTransferDescription = ({ fromUser, toUser, note }) => {
    const fromLabel = `${fromUser.agentName || fromUser.userId} (${fromUser.userId})`;
    const toLabel = `${toUser.agentName || toUser.userId} (${toUser.userId})`;
    const trimmedNote = String(note || '').trim();

    return trimmedNote
        ? `Operational handling reassigned from ${fromLabel} to ${toLabel} while preserving original performance credit. Note: ${trimmedNote}`
        : `Operational handling reassigned from ${fromLabel} to ${toLabel} while preserving original performance credit.`;
};

const buildCreditBreakdown = (records = [], usersById = new Map(), usersByAgentName = new Map()) => {
    const ownerCounts = new Map();

    records.forEach((record) => {
        const rawOwner = getPerformanceOwnerUserId(record);
        const owner = getCanonicalAssignee(rawOwner, usersById, usersByAgentName) || rawOwner || 'unassigned';
        ownerCounts.set(owner, (ownerCounts.get(owner) || 0) + 1);
    });

    return Array.from(ownerCounts.entries())
        .map(([userId, count]) => ({ userId, count }))
        .sort((a, b) => b.count - a.count);
};

router.get('/users', requireManagerOrAbove, async (req, res) => {
    try {
        const users = await CRMUser.find({})
            .select('-password')
            .sort({ isActive: -1, agentName: 1, userId: 1 })
            .lean();

        res.json({
            success: true,
            data: users.map((user) => ({
                ...serializeCRMUser(user),
                role: normalizeCRMRole(user.role),
            })),
        });
    } catch (error) {
        console.error('Error fetching reassignment users:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch CRM users for reassignment',
        });
    }
});

router.get('/preview', requireManagerOrAbove, async (req, res) => {
    try {
        const { fromUserId } = req.query;
        const normalizedFromUserId = normalizeUserId(fromUserId);

        if (!normalizedFromUserId) {
            return res.status(400).json({
                success: false,
                message: 'Source user is required',
            });
        }

        const fromUser = await CRMUser.findOne(buildUserIdLookupQuery(normalizedFromUserId))
            .select('-password')
            .lean();

        if (!fromUser) {
            return res.status(404).json({
                success: false,
                message: 'Source user not found',
            });
        }

        const assignmentQuery = buildAssignedToLookupQuery(getAssignmentAliases(fromUser));

        const [allUsers, bookings, orders, leads] = await Promise.all([
            CRMUser.find({}).select('userId agentName').lean(),
            Booking.find(assignmentQuery).select('assignedTo performanceOwnerUserId').lean(),
            Order.find(assignmentQuery).select('assignedTo performanceOwnerUserId').lean(),
            Lead.find(assignmentQuery).select('assignedTo performanceOwnerUserId').lean(),
        ]);

        const usersById = new Map();
        const usersByAgentName = new Map();
        allUsers.forEach((user) => {
            usersById.set(normalizeUserId(user.userId), user);
            const agentNameKey = String(user.agentName || '').trim().toLowerCase();
            if (agentNameKey) {
                usersByAgentName.set(agentNameKey, user);
            }
        });

        const creditBreakdown = buildCreditBreakdown([
            ...bookings,
            ...orders,
            ...leads,
        ], usersById, usersByAgentName);

        res.json({
            success: true,
            data: {
                fromUser: serializeCRMUser(fromUser),
                counts: {
                    bookings: bookings.length,
                    orders: orders.length,
                    leads: leads.length,
                    total: bookings.length + orders.length + leads.length,
                },
                creditBreakdown,
            },
        });
    } catch (error) {
        console.error('Error previewing lead transfer:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to preview lead transfer',
        });
    }
});

router.post('/', requireManagerOrAbove, async (req, res) => {
    try {
        const { fromUserId, toUserId, note } = req.body;
        const normalizedFromUserId = normalizeUserId(fromUserId);
        const normalizedToUserId = normalizeUserId(toUserId);

        if (!normalizedFromUserId || !normalizedToUserId) {
            return res.status(400).json({
                success: false,
                message: 'Both source user and destination user are required',
            });
        }

        if (normalizedFromUserId === normalizedToUserId) {
            return res.status(400).json({
                success: false,
                message: 'Source user and destination user must be different',
            });
        }

        const [fromUser, toUser, allUsers] = await Promise.all([
            CRMUser.findOne(buildUserIdLookupQuery(normalizedFromUserId)).select('-password').lean(),
            CRMUser.findOne(buildUserIdLookupQuery(normalizedToUserId)).select('-password').lean(),
            CRMUser.find({}).select('userId agentName').lean(),
        ]);

        if (!fromUser) {
            return res.status(404).json({
                success: false,
                message: 'Source user not found',
            });
        }

        if (!toUser) {
            return res.status(404).json({
                success: false,
                message: 'Destination user not found',
            });
        }

        if (!toUser.isActive) {
            return res.status(400).json({
                success: false,
                message: 'Destination user must be active to receive leads',
            });
        }

        const assignmentQuery = buildAssignedToLookupQuery(getAssignmentAliases(fromUser));
        const transferTimestamp = new Date();
        const transferDescription = formatTransferDescription({ fromUser, toUser, note });
        const transferActor = {
            changedBy: req.user.userId,
            changedByName: req.user.agentName,
            timestamp: transferTimestamp,
            metadata: {
                fromUserId: fromUser.userId,
                toUserId: toUser.userId,
                note: String(note || '').trim(),
                bulkTransfer: true,
                performanceCreditRetainedBy: fromUser.userId,
            },
        };
        const transferHistoryEntry = {
            fromUserId: fromUser.userId,
            fromAgentName: fromUser.agentName,
            toUserId: toUser.userId,
            toAgentName: toUser.agentName,
            transferredBy: req.user.userId,
            transferredByName: req.user.agentName,
            note: String(note || '').trim(),
            transferredAt: transferTimestamp,
        };

        const [bookingsToTransfer, ordersToTransfer, leadsToTransfer] = await Promise.all([
            Booking.find(assignmentQuery).select('_id assignedTo performanceOwnerUserId performanceOwnerName').lean(),
            Order.find(assignmentQuery).select('_id assignedTo performanceOwnerUserId performanceOwnerName').lean(),
            Lead.find(assignmentQuery).select('_id assignedTo performanceOwnerUserId performanceOwnerName').lean(),
        ]);

        const usersById = new Map();
        const usersByAgentName = new Map();
        allUsers.forEach((user) => {
            usersById.set(normalizeUserId(user.userId), user);
            const agentNameKey = String(user.agentName || '').trim().toLowerCase();
            if (agentNameKey) {
                usersByAgentName.set(agentNameKey, user);
            }
        });

        const buildTransferUpdate = (records, { activityAction }) => records.map((record) => {
            const performanceOwnerUserId = getPerformanceOwnerUserId(record) || fromUser.userId;
            const performanceOwnerName = record.performanceOwnerName || fromUser.agentName || fromUser.userId;

            const updateDoc = {
                $set: {
                    assignedTo: toUser.userId,
                    performanceOwnerUserId,
                    performanceOwnerName,
                },
                $push: {
                    transferHistory: transferHistoryEntry,
                },
            };

            if (activityAction) {
                updateDoc.$push.activityLog = {
                    action: activityAction,
                    description: transferDescription,
                    previousStatus: record.assignedTo || '',
                    newStatus: toUser.userId,
                    ...transferActor,
                };
            }

            return {
                updateOne: {
                    filter: { _id: record._id },
                    update: updateDoc,
                },
            };
        });

        const [bookingResult, orderResult, leadResult] = await Promise.all([
            bookingsToTransfer.length > 0
                ? Booking.bulkWrite(buildTransferUpdate(bookingsToTransfer, { activityAction: 'bulk_assignment_transfer' }))
                : { modifiedCount: 0 },
            ordersToTransfer.length > 0
                ? Order.bulkWrite(buildTransferUpdate(ordersToTransfer, { activityAction: null }))
                : { modifiedCount: 0 },
            leadsToTransfer.length > 0
                ? Lead.bulkWrite(buildTransferUpdate(leadsToTransfer, { activityAction: 'assignment_changed' }))
                : { modifiedCount: 0 },
        ]);

        const counts = {
            bookings: bookingResult.modifiedCount || 0,
            orders: orderResult.modifiedCount || 0,
            leads: leadResult.modifiedCount || 0,
        };
        const performanceCreditBreakdown = buildCreditBreakdown([
            ...bookingsToTransfer,
            ...ordersToTransfer,
            ...leadsToTransfer,
        ], usersById, usersByAgentName);

        res.json({
            success: true,
            message: 'Operational lead handling transferred successfully while retaining original performance credit',
            data: {
                fromUser: serializeCRMUser(fromUser),
                toUser: serializeCRMUser(toUser),
                performanceCreditStaysWith: performanceCreditBreakdown.length === 1
                    ? performanceCreditBreakdown[0].userId
                    : 'multiple preserved owners',
                performanceCreditBreakdown,
                counts: {
                    ...counts,
                    total: counts.bookings + counts.orders + counts.leads,
                },
            },
        });
    } catch (error) {
        console.error('Error transferring assigned leads:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to transfer assigned leads',
        });
    }
});

module.exports = router;
