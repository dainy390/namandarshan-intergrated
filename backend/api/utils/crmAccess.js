const CRMUser = require('../models/CRMUser');

const normalizeCRMRole = (role) => {
    if (!role) return 'agent';
    const normalized = String(role).trim().toLowerCase();
    return normalized === 'team' ? 'manager' : normalized;
};

const normalizeUserId = (userId) => String(userId || '').trim().toLowerCase();

const escapeRegex = (value) => String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildUserIdLookupQuery = (userId) => {
    const normalizedUserId = normalizeUserId(userId);

    if (!normalizedUserId) {
        return { userId: '__missing_user_id__' };
    }

    return {
        userId: {
            $regex: `^${escapeRegex(normalizedUserId)}$`,
            $options: 'i',
        },
    };
};

const serializeCRMUser = (user) => {
    if (!user) return null;
    return {
        userId: user.userId,
        agentName: user.agentName,
        email: user.email,
        role: normalizeCRMRole(user.role),
        permissions: user.permissions || [],
        isActive: user.isActive,
        reportsTo: user.reportsTo || null,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin,
    };
};

const getPerformanceOwnerUserId = (record) => {
    const pov = String(record?.performanceOwnerUserId || '').trim();
    // Ignore generic placeholder IDs that don't refer to real users
    if (!pov || pov.toLowerCase() === 'agent' || pov.toLowerCase() === 'pandit') {
        const fallback = String(record?.assignedTo || '').trim();
        if (pov.toLowerCase() === 'agent') console.log(`[CRM_ACCESS] Falling back from "Agent" to "${fallback}"`);
        return fallback;
    }
    return pov;
};

const getOptionalCRMUser = async (req) => {
    const rawUserId = req.headers['x-user-id'];
    const userId = normalizeUserId(rawUserId);

    if (!userId) return null;

    const user = await CRMUser.findOne({
        ...buildUserIdLookupQuery(userId),
        isActive: true,
    });
    return serializeCRMUser(user);
};

const getAssignmentAliases = (user) => {
    if (!user) return [];
    return Array.from(new Set([
        String(user.userId || '').trim(),
        String(user.agentName || '').trim(),
    ].filter(Boolean)));
};

/**
 * Recursively gather all userId strings under a given userId in the org tree.
 */
const getAllSubordinateIds = async (userId) => {
    const normalizedParentId = String(userId).toLowerCase().trim();
    const directReports = await CRMUser.find({ reportsTo: normalizedParentId }).select('userId');
    const directIds = directReports.map(u => u.userId);
    let all = [...directIds];
    for (const id of directIds) {
        const sub = await getAllSubordinateIds(id);
        all = all.concat(sub);
    }
    return all;
};

/**
 * Build visibility filter for lead queries.
 * - master_admin / admin: see all leads
 * - manager: see leads of all agents in their subtree
 * - agent: see only their own assigned leads
 */
const buildLeadVisibilityFilter = async (user) => {
    if (!user) return {};

    const role = normalizeCRMRole(user.role);

    // master_admin and admin see everything
    if (role === 'master_admin' || role === 'admin') {
        return {};
    }

    // manager: expand to all subordinates
    if (role === 'manager') {
        const subordinateIds = await getAllSubordinateIds(user.userId);
        const allIds = [user.userId, ...subordinateIds];
        return {
            $or: [
                { assignedTo: { $exists: false } },
                { assignedTo: null },
                { assignedTo: '' },
                { assignedTo: { $in: allIds } },
                { performanceOwnerUserId: { $in: allIds } },
            ],
        };
    }

    // agent / default: own leads only
    const aliases = getAssignmentAliases(user);
    return {
        $or: [
            { assignedTo: { $exists: false } },
            { assignedTo: null },
            { assignedTo: '' },
            { assignedTo: { $in: aliases } },
            { performanceOwnerUserId: { $in: aliases } },
        ],
    };
};

const mergeMongoQueries = (...queries) => {
    const meaningfulQueries = queries.filter((query) => query && Object.keys(query).length > 0);

    if (meaningfulQueries.length === 0) return {};
    if (meaningfulQueries.length === 1) return meaningfulQueries[0];

    return { $and: meaningfulQueries };
};

const getCanonicalAssignee = (assignedTo, usersById = new Map(), usersByAgentName = new Map()) => {
    const normalizedAssignee = String(assignedTo || '').trim();
    if (!normalizedAssignee) return '';

    const normalizedAssigneeId = normalizeUserId(normalizedAssignee);
    if (usersById.has(normalizedAssigneeId)) {
        return usersById.get(normalizedAssigneeId).userId;
    }

    const agentKey = normalizedAssignee.toLowerCase();
    if (usersByAgentName.has(agentKey)) {
        return usersByAgentName.get(agentKey).userId;
    }

    return normalizedAssignee;
};

module.exports = {
    buildUserIdLookupQuery,
    getPerformanceOwnerUserId,
    buildLeadVisibilityFilter,
    getCanonicalAssignee,
    getOptionalCRMUser,
    mergeMongoQueries,
    normalizeCRMRole,
    normalizeUserId,
    serializeCRMUser,
};
