const express = require("express");
const router = express.Router();
const Booking = require("../models/Booking");
const Order = require("../models/Order");
const Lead = require("../models/Lead");
const CRMUser = require("../models/CRMUser");
const { requireMasterAdmin } = require("../middleware/auth");
const {
    buildLeadVisibilityFilter,
    getCanonicalAssignee,
    getOptionalCRMUser,
    getPerformanceOwnerUserId,
    mergeMongoQueries,
    normalizeCRMRole,
    normalizeUserId,
} = require("../utils/crmAccess");

const TYPE_MAPPINGS = {
    darshan: ['darshan', 'temple'],
    puja: ['puja'],
    astro: ['astro', 'astrology'],
    chadhava: ['chadhava', 'Chadhava Service Request'],
    prasadam: ['prasadam', 'Prasadam Service Request'],
    yatra: ['yatra', 'Yatra Inquiry', 'Yatra Service Request', 'international_inquiry', 'package'],
    inquiry: ['general', 'General Inquiry', 'inquiry']
};

const CONVERTED_STATUSES = new Set([
    'confirmed',
    'completed',
    'paid',
    'converted',
    'won',
    'converted/won',
    'delivered',
    'shipped',
    'in-progress',
]);

const NEGATIVE_STATUSES = new Set([
    'lost',
    'not interested',
    'duplicate/invalid',
    'cancelled',
]);

const ANALYTICS_MIGRATION_CUTOFF = new Date("2026-02-04T00:00:00+05:30");

const normalizeServiceType = (rawType) => {
    const type = String(rawType || '').toLowerCase();
    if (!type) return 'unknown';

    for (const [normalizedType, rawValues] of Object.entries(TYPE_MAPPINGS)) {
        if (rawValues.map((value) => value.toLowerCase()).includes(type)) {
            return normalizedType;
        }
    }

    return type;
};

const getDateRangeConfig = ({ dateRange = "30", month, year }) => {
    const endDate = new Date();
    const startDate = new Date();
    let dateQuery = {};
    let daysInRange = 30;

    if (dateRange === 'all') {
        daysInRange = 365;
        startDate.setFullYear(2020);
        startDate.setHours(0, 0, 0, 0);
        dateQuery = {};
    } else if (dateRange === 'today') {
        daysInRange = 1;
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);
        dateQuery = { $gte: startDate, $lte: endDate };
    } else if (dateRange === 'month') {
        if (!month || !year) {
            throw new Error("Month and Year are required for monthly filter");
        }

        const monthIndex = parseInt(month, 10) - 1;
        const yearNum = parseInt(year, 10);

        startDate.setFullYear(yearNum, monthIndex, 1);
        startDate.setHours(0, 0, 0, 0);

        endDate.setFullYear(yearNum, monthIndex + 1, 0);
        endDate.setHours(23, 59, 59, 999);

        daysInRange = endDate.getDate();
        dateQuery = { $gte: startDate, $lte: endDate };
    } else {
        daysInRange = parseInt(dateRange, 10) || 30;
        startDate.setDate(startDate.getDate() - daysInRange);
        startDate.setHours(0, 0, 0, 0);
        dateQuery = { $gte: startDate, $lte: endDate };
    }

    return { startDate, endDate, dateQuery, daysInRange };
};

const getRecordRevenue = (record) => {
    return Number(
        record.bookingDetails?.amount ||
        record.pricing?.finalAmount ||
        record.totalAmount ||
        record.revenue ||
        0
    ) || 0;
};

const isSameCalendarDay = (dateA, dateB) => {
    return dateA.getFullYear() === dateB.getFullYear() &&
        dateA.getMonth() === dateB.getMonth() &&
        dateA.getDate() === dateB.getDate();
};

const createEmptyMetrics = () => ({
    totals: {
        totalAssigned: 0,
        newLeads: 0,
        openLeads: 0,
        converted: 0,
        lost: 0,
        overdueFollowUps: 0,
        dueToday: 0,
        pendingFollowUps: 0,
        completedTrips: 0,
        revenue: 0,
    },
    serviceBreakdown: {
        darshan: 0,
        puja: 0,
        astro: 0,
        chadhava: 0,
        prasadam: 0,
        yatra: 0,
        inquiry: 0,
        unknown: 0,
    },
});

const createUserMetrics = (user, overrides = {}) => ({
    userId: user.userId,
    agentName: user.agentName,
    role: normalizeCRMRole(user.role),
    isActive: user.isActive,
    isOtherBucket: false,
    ...createEmptyMetrics(),
    ...overrides,
});

const finalizeMetrics = (agent) => ({
    ...agent,
    conversionRate: agent.totals.totalAssigned > 0
        ? Number(((agent.totals.converted / agent.totals.totalAssigned) * 100).toFixed(1))
        : 0,
});

const addRecordToMetrics = (bucket, record, now, startDate, endDate) => {
    const normalizedStatus = String(record.status || '').toLowerCase();
    const normalizedType = normalizeServiceType(record.type);
    const isConverted = CONVERTED_STATUSES.has(normalizedStatus);
    const isNegative = NEGATIVE_STATUSES.has(normalizedStatus);
    const isOpen = !isConverted && !isNegative;

    const recordCreatedAt = record.createdAt ? new Date(record.createdAt) : null;
    const recordConvertedAt = record.convertedDate ? new Date(record.convertedDate) : null;
    const recordAssignedAt = record.assignedAt ? new Date(record.assignedAt) : null;

    // 1. Newly Assigned in this period (either created and auto-assigned, or assigned later)
    const effectiveAssignmentDate = recordAssignedAt || recordCreatedAt;

    if (effectiveAssignmentDate && effectiveAssignmentDate >= startDate && effectiveAssignmentDate <= endDate) {
        bucket.totals.totalAssigned++;
        bucket.serviceBreakdown[normalizedType] = (bucket.serviceBreakdown[normalizedType] || 0) + 1;
        if (normalizedStatus === 'new lead' || normalizedStatus === 'new') {
            bucket.totals.newLeads++;
        }
        if (isOpen) {
            bucket.totals.openLeads++;
        }
    }

    // 2. Converted in this period (regardless of when created)
    if (isConverted) {
        // If we have a explicit conversion date, use it. 
        // Otherwise, if it's a legacy record and created in this window, count it.
        const effectiveConvDate = recordConvertedAt || (recordCreatedAt >= startDate ? recordCreatedAt : null);
        
        if (effectiveConvDate && effectiveConvDate >= startDate && effectiveConvDate <= endDate) {
            bucket.totals.converted++;
            bucket.totals.revenue += record.revenue;
        }
    } else if (isNegative && recordCreatedAt >= startDate && recordCreatedAt <= endDate) {
        bucket.totals.lost++;
    }

    if (record.isTripCompleted && recordCreatedAt >= startDate && recordCreatedAt <= endDate) {
        bucket.totals.completedTrips++;
    }

    if (record.nextActionDate) {
        const actionDate = new Date(record.nextActionDate);
        // Follow-ups are usually about "What is due/pending NOW" in the context of analytics,
        // but if filtering by range, we show what is pending/due in that range.
        bucket.totals.pendingFollowUps++;
        if (actionDate < now) bucket.totals.overdueFollowUps++;
        if (isSameCalendarDay(actionDate, now)) bucket.totals.dueToday++;
    }
};

router.get("/agent-performance", requireMasterAdmin, async (req, res) => {
    try {
        const { dateRange = "30", month, year } = req.query;
        console.log(`[ANALYTICS] Fetching agent performance for dateRange: ${dateRange}, month: ${month}, year: ${year} (Requested by: ${req.user.userId})`);
        const { startDate: rawStartDate, endDate } = getDateRangeConfig({ dateRange, month, year });
        const startDate = rawStartDate > ANALYTICS_MIGRATION_CUTOFF ? rawStartDate : ANALYTICS_MIGRATION_CUTOFF;
        console.log(`[ANALYTICS] Range: ${startDate.toISOString()} to ${endDate.toISOString()}`);
        
        const dateFilter = { $gte: startDate, $lte: endDate };
        const baseQuery = {
            $or: [
                { createdAt: dateFilter },
                { assignedAt: dateFilter },
                { convertedDate: dateFilter },
                { "nextAction.actionDate": dateFilter },
                { "nextAction.dueDate": dateFilter }
            ]
        };

        const [users, bookings, orders, leads] = await Promise.all([
            CRMUser.find({}).select('-password').lean(),
            Booking.find(baseQuery).lean(),
            Order.find(baseQuery).lean(),
            Lead.find(baseQuery).lean(),
        ]);

        const usersById = new Map();
        const usersByAgentName = new Map();
        const agentMetrics = new Map();
        const othersMetrics = createUserMetrics({
            userId: "others",
            agentName: "Others",
            role: "other",
            isActive: true,
        }, {
            isOtherBucket: true,
        });

        users.forEach((user) => {
            const normalizedUser = {
                ...user,
                userId: user.userId,
                role: normalizeCRMRole(user.role),
            };
            usersById.set(normalizeUserId(normalizedUser.userId), normalizedUser);

            const agentNameKey = String(normalizedUser.agentName || '').trim().toLowerCase();
            if (agentNameKey) {
                usersByAgentName.set(agentNameKey, normalizedUser);
            }

            agentMetrics.set(normalizedUser.userId, createUserMetrics(normalizedUser));
        });

        const normalizedRecords = [
            ...bookings.map((booking) => ({
                assignedTo: booking.assignedTo,
                performanceOwnerUserId: booking.performanceOwnerUserId,
                status: booking.status,
                type: booking.type,
                nextActionDate: booking.nextAction?.actionDate,
                revenue: getRecordRevenue(booking),
                isTripCompleted: booking.isTripCompleted,
                createdAt: booking.createdAt,
                assignedAt: booking.assignedAt,
                convertedDate: booking.convertedDate,
            })),
            ...orders.map((order) => ({
                assignedTo: order.assignedTo,
                performanceOwnerUserId: order.performanceOwnerUserId,
                status: order.status,
                type: 'prasadam',
                nextActionDate: order.nextAction?.actionDate,
                revenue: getRecordRevenue(order),
                isTripCompleted: false,
                createdAt: order.createdAt,
                assignedAt: order.assignedAt,
                convertedDate: order.convertedDate,
            })),
            ...leads.map((lead) => ({
                assignedTo: lead.assignedTo,
                performanceOwnerUserId: lead.performanceOwnerUserId,
                status: lead.currentStage || lead.status,
                type: lead.templeAndDate?.serviceType,
                nextActionDate: lead.nextAction?.dueDate,
                revenue: getRecordRevenue(lead),
                isTripCompleted: false,
                createdAt: lead.createdAt || lead.updatedAt,
                assignedAt: lead.assignedAt,
                convertedDate: lead.convertedDate,
            })),
        ];

        const unassigned = {
            total: 0,
            openLeads: 0,
            converted: 0,
            revenue: 0,
            serviceBreakdown: {
                darshan: 0,
                puja: 0,
                astro: 0,
                chadhava: 0,
                prasadam: 0,
                yatra: 0,
                inquiry: 0,
                unknown: 0,
            },
        };

        const now = new Date();

        normalizedRecords.forEach((record) => {
            const rawPerformanceOwner = getPerformanceOwnerUserId(record);
            const canonicalAssignee = getCanonicalAssignee(rawPerformanceOwner, usersById, usersByAgentName);

            if (!rawPerformanceOwner) {
                // For unassigned, we still want to benefit from the same attribution logic
                const tempBucket = createEmptyMetrics();
                addRecordToMetrics(tempBucket, record, now, startDate, endDate);
                
                unassigned.total += tempBucket.totals.totalAssigned;
                unassigned.openLeads += tempBucket.totals.openLeads;
                unassigned.converted += tempBucket.totals.converted;
                unassigned.revenue += tempBucket.totals.revenue;
                
                // Add to service breakdown if it was created in this period
                if (tempBucket.totals.totalAssigned > 0) {
                   const normalizedType = normalizeServiceType(record.type);
                   unassigned.serviceBreakdown[normalizedType] = (unassigned.serviceBreakdown[normalizedType] || 0) + 1;
                }
                return;
            }

            const bucket = agentMetrics.get(canonicalAssignee);
            if (!bucket) {
                console.log(`[ANALYTICS] No bucket found for canonical: "${canonicalAssignee}" (raw: "${rawPerformanceOwner}"). Available buckets: ${Array.from(agentMetrics.keys()).join(', ')}`);
            } else {
                const effectiveDate = record.assignedAt || record.createdAt;
                console.log(`[ANALYTICS] Adding record to ${canonicalAssignee}. Date: ${new Date(effectiveDate).toISOString()}. In Range: ${new Date(effectiveDate) >= startDate && new Date(effectiveDate) <= endDate}`);
            }
            addRecordToMetrics(bucket || othersMetrics, record, now, startDate, endDate);
        });

        const agents = Array.from(agentMetrics.values())
            .map(finalizeMetrics)
            .sort((a, b) => {
                if (b.totals.totalAssigned !== a.totals.totalAssigned) {
                    return b.totals.totalAssigned - a.totals.totalAssigned;
                }
                return b.totals.revenue - a.totals.revenue;
            });

        const summary = agents.reduce((acc, agent) => {
            acc.totalAssigned += agent.totals.totalAssigned;
            acc.converted += agent.totals.converted;
            acc.openLeads += agent.totals.openLeads;
            acc.overdueFollowUps += agent.totals.overdueFollowUps;
            acc.revenue += agent.totals.revenue;
            return acc;
        }, {
            totalUsers: users.length,
            totalAssigned: 0,
            converted: 0,
            openLeads: 0,
            overdueFollowUps: 0,
            revenue: 0,
            unassigned: unassigned.total,
        });

        const others = finalizeMetrics(othersMetrics);
        const hasOthersData = others.totals.totalAssigned > 0;

        res.json({
            success: true,
            data: {
                summary,
                agents,
                others: hasOthersData ? others : null,
                unassigned,
                dateRange: {
                    start: startDate,
                    end: endDate,
                    label: String(dateRange),
                },
            },
        });
    } catch (error) {
        console.error("Agent performance analytics error:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch agent performance analytics",
        });
    }
});

/**
 * GET /api/crm/analytics
 * Get analytics data for CRM dashboard
 */
router.get("/", async (req, res) => {
    try {
        const { dateRange = "30", crmType = "all", month, year } = req.query;
        const currentUser = await getOptionalCRMUser(req);
        const visibilityQuery = await buildLeadVisibilityFilter(currentUser);

        // Calculate date range
        const endDate = new Date();
        const startDate = new Date();

        let dateQuery = {};
        let daysInRange = 30;

        if (dateRange === 'all') {
            daysInRange = 365;
            startDate.setFullYear(2020); // Go back to 2020
            dateQuery = {}; // No date filter on query, but trends will run from 2020
        } else if (dateRange === 'today') {
            daysInRange = 1;
            startDate.setHours(0, 0, 0, 0); // Start of today
            dateQuery = { $gte: startDate }; // From start of today onwards
        } else if (dateRange === 'month') {
            const { month, year } = req.query;
            if (!month || !year) {
                return res.status(400).json({ success: false, message: "Month and Year are required for monthly filter" });
            }

            // Javascript months are 0-indexed (0=Jan, 11=Dec) IF using new Date(year, monthIndex)
            // But let's assume frontend sends 1-12.
            const monthIndex = parseInt(month) - 1;
            const yearNum = parseInt(year);

            startDate.setFullYear(yearNum, monthIndex, 1);
            startDate.setHours(0, 0, 0, 0);

            // Set end date to last day of the month
            endDate.setFullYear(yearNum, monthIndex + 1, 0);
            endDate.setHours(23, 59, 59, 999);

            daysInRange = endDate.getDate(); // The date of the last day is the number of days in month
            dateQuery = { $gte: startDate, $lte: endDate };
        } else {
            daysInRange = parseInt(dateRange);
            startDate.setDate(startDate.getDate() - daysInRange);
            dateQuery = { $gte: startDate, $lte: endDate };
        }

        // Create lowercased version for consistent matching in normalization loop
        const LOWER_TYPE_MAPPINGS = {};
        Object.keys(TYPE_MAPPINGS).forEach(key => {
            LOWER_TYPE_MAPPINGS[key] = TYPE_MAPPINGS[key].map(v => v.toLowerCase());
        });

        // Build query for bookings
        const bookingQuery = {};
        if (Object.keys(dateQuery).length > 0) {
            bookingQuery.$or = [
                { createdAt: dateQuery },
                { convertedDate: dateQuery }
            ];
        }

        if (crmType !== "all") {
            const lowerType = crmType.toLowerCase();
            const mappedTypes = TYPE_MAPPINGS[lowerType];
            if (mappedTypes) {
                bookingQuery.type = { $in: mappedTypes };
            } else {
                bookingQuery.type = crmType;
            }
        }

        // Build query for leads
        const leadQuery = {};
        if (Object.keys(dateQuery).length > 0) {
            leadQuery.$or = [
                { createdAt: dateQuery },
                { convertedDate: dateQuery }
            ];
        }

        if (crmType !== "all") {
            const lowerType = crmType.toLowerCase();
            const mappedTypes = TYPE_MAPPINGS[lowerType];
            if (mappedTypes) {
                leadQuery['templeAndDate.serviceType'] = { $in: mappedTypes };
            } else {
                leadQuery['templeAndDate.serviceType'] = crmType;
            }
        }

        // Build query for orders
        const orderQuery = {};
        if (Object.keys(dateQuery).length > 0) {
            orderQuery.$or = [
                { createdAt: dateQuery },
                { convertedDate: dateQuery }
            ];
        }

        if (crmType !== "all" && crmType.toLowerCase() !== "prasadam") {
            // If filtering for something else, don't include orders (which are all prasadam)
            orderQuery._id = null;
        }

        const [bookings, leads, orders] = await Promise.all([
            Booking.find(mergeMongoQueries(bookingQuery, visibilityQuery)).select('type status createdAt convertedDate bookingDetails pricing assignedTo'),
            Lead.find(mergeMongoQueries(leadQuery, visibilityQuery)).select('templeAndDate currentStage createdAt revenue convertedDate assignedTo'),
            Order.find(mergeMongoQueries(orderQuery, visibilityQuery)).select('createdAt status totalAmount prasadamTitle assignedTo convertedDate')
        ]);

        // Normalize Bookings
        const normalizedItems = bookings.map(b => ({
            type: b.type,
            status: b.status,
            createdAt: b.createdAt,
            convertedDate: b.convertedDate,
            revenue: parseFloat(b.bookingDetails?.amount || b.pricing?.finalAmount || 0) || 0
        }));

        // Normalize Leads
        leads.forEach(l => {
            normalizedItems.push({
                type: l.templeAndDate?.serviceType,
                status: l.currentStage,
                createdAt: l.createdAt,
                convertedDate: l.convertedDate,
                revenue: parseFloat(l.revenue) || 0
            });
        });

        // Normalize Orders (All are Prasadam)
        orders.forEach(o => {
            normalizedItems.push({
                type: 'prasadam',
                status: o.status,
                createdAt: o.createdAt,
                convertedDate: o.convertedDate,
                revenue: parseFloat(o.totalAmount) || 0
            });
        });

        // Calculate metrics
        let totalLeads = 0;
        let conversions = 0;
        let totalRevenue = 0;
        const statusDistribution = {};
        const dailyLeads = {};
        const dailyConversions = {};

        // Status checks: 'completed', 'confirmed', 'converted', 'won' are positive
        const wonStatuses = ['completed', 'confirmed', 'paid', 'converted', 'won', 'in-progress', 'converted/won'];

        normalizedItems.forEach((item) => {
            const createdAt = item.createdAt ? new Date(item.createdAt) : null;
            const convertedDate = item.convertedDate ? new Date(item.convertedDate) : null;
            const isWon = item.status && wonStatuses.includes(item.status.toLowerCase());

            // 1. Lead metrics (by creation date)
            if (createdAt && createdAt >= startDate && createdAt <= endDate) {
                totalLeads++;
                const status = item.status || "pending";
                statusDistribution[status] = (statusDistribution[status] || 0) + 1;
                
                const dateKey = createdAt.toISOString().split("T")[0];
                dailyLeads[dateKey] = (dailyLeads[dateKey] || 0) + 1;
            }

            // 2. Conversion metrics (by conversion date)
            if (isWon) {
                const effectiveConvDate = convertedDate || (createdAt >= startDate && createdAt <= endDate ? createdAt : null);
                if (effectiveConvDate && effectiveConvDate >= startDate && effectiveConvDate <= endDate) {
                    conversions++;
                    totalRevenue += item.revenue;
                    
                    const dateKey = effectiveConvDate.toISOString().split("T")[0];
                    dailyConversions[dateKey] = (dailyConversions[dateKey] || 0) + 1;
                }
            }
        });

        const conversionRate = totalLeads > 0 ? ((conversions / totalLeads) * 100).toFixed(1) : 0;

        // Fill in missing dates with 0
        const allDates = [];
        const current = new Date(startDate);
        // Reset time portion to avoid infinite loops due to DST or shifts
        current.setHours(0, 0, 0, 0);
        const endDateTime = endDate.getTime();

        while (current.getTime() <= endDateTime) {
            const dateKey = current.toISOString().split("T")[0];
            allDates.push({
                date: dateKey,
                leads: dailyLeads[dateKey] || 0,
                conversions: dailyConversions[dateKey] || 0,
            });
            current.setDate(current.getDate() + 1);
        }

        // CRM type statistics (Breakdown by high-level category)
        const crmStats = {
            darshan: 0,
            astro: 0,
            yatra: 0,
            inquiry: 0,
            puja: 0,
            chadhava: 0,
            prasadam: 0,
            ops: 0,
        };

        normalizedItems.forEach(item => {
            const t = (item.type || '').toLowerCase();
            if (LOWER_TYPE_MAPPINGS.darshan.includes(t)) crmStats.darshan++;
            else if (LOWER_TYPE_MAPPINGS.astro.includes(t)) crmStats.astro++;
            else if (LOWER_TYPE_MAPPINGS.yatra.includes(t)) crmStats.yatra++;
            else if (LOWER_TYPE_MAPPINGS.inquiry.includes(t)) crmStats.inquiry++;
            else if (LOWER_TYPE_MAPPINGS.puja.includes(t)) crmStats.puja++;
            else if (LOWER_TYPE_MAPPINGS.chadhava.includes(t)) crmStats.chadhava++;
            else if (LOWER_TYPE_MAPPINGS.prasadam.includes(t)) crmStats.prasadam++;
            else crmStats.ops++; // Fallback
        });

        // Calculate averages
        const avgLeadsPerDay = (totalLeads / daysInRange).toFixed(1);
        const avgConversionsPerDay = (conversions / daysInRange).toFixed(1);

        res.json({
            success: true,
            data: {
                metrics: {
                    totalRevenue,
                    totalLeads,
                    conversions,
                    conversionRate: parseFloat(conversionRate),
                    avgLeadsPerDay: parseFloat(avgLeadsPerDay),
                    avgConversionsPerDay: parseFloat(avgConversionsPerDay),
                },
                statusDistribution,
                dailyTrends: allDates,
                crmStats,
                dateRange: {
                    start: startDate,
                    end: endDate,
                    days: daysInRange,
                },
            },
        });
    } catch (error) {
        console.error("Analytics Error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch analytics data",
            error: error.message,
        });
    }
});

module.exports = router;
