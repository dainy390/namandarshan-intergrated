const CRMUser = require('../models/CRMUser');
const { buildUserIdLookupQuery, normalizeCRMRole, normalizeUserId, serializeCRMUser } = require('../utils/crmAccess');

/**
 * Middleware to check if user has required permission
 * Usage: router.get('/', requirePermission('view_leads'), handler)
 */
const requirePermission = (permission) => {
    return async (req, res, next) => {
        try {
            const userId = normalizeUserId(req.headers['x-user-id']);

            if (!userId) {
                return res.status(401).json({
                    success: false,
                    message: 'Authentication required. Please login.'
                });
            }

            const user = await CRMUser.findOne({
                ...buildUserIdLookupQuery(userId),
                isActive: true,
            });

            if (!user) {
                return res.status(403).json({
                    success: false,
                    message: 'Access denied. User not found or inactive.'
                });
            }

            // Check if user has the required permission
            if (user.hasPermission(permission)) {
                req.user = serializeCRMUser(user);
                next();
            } else {
                res.status(403).json({
                    success: false,
                    message: `Access denied. Required permission: ${permission}`
                });
            }
        } catch (error) {
            console.error('Permission check error:', error);
            res.status(500).json({
                success: false,
                message: 'Error checking permissions'
            });
        }
    };
};

/**
 * Middleware to check if user has one of the specified roles
 * Usage: router.post('/', requireRole('admin', 'master_admin'), handler)
 */
const requireRole = (...roles) => {
    return async (req, res, next) => {
        try {
            const userId = normalizeUserId(req.headers['x-user-id']);

            if (!userId) {
                return res.status(401).json({
                    success: false,
                    message: 'Authentication required. Please login.'
                });
            }

            const user = await CRMUser.findOne({
                ...buildUserIdLookupQuery(userId),
                isActive: true,
            });

            if (!user) {
                return res.status(403).json({
                    success: false,
                    message: 'Access denied. User not found or inactive.'
                });
            }

            const normalizedRole = normalizeCRMRole(user.role);

            if (roles.map(normalizeCRMRole).includes(normalizedRole)) {
                req.user = serializeCRMUser(user);
                next();
            } else {
                res.status(403).json({
                    success: false,
                    message: `Access denied. Required role: ${roles.join(' or ')}`
                });
            }
        } catch (error) {
            console.error('Role check error:', error);
            res.status(500).json({
                success: false,
                message: 'Error checking role'
            });
        }
    };
};

/**
 * Middleware specifically for master_admin only operations
 */
const requireMasterAdmin = requireRole('master_admin');

/**
 * Middleware to allow admin and master_admin
 */
const requireAdminOrAbove = requireRole('admin', 'master_admin');

/**
 * Middleware to allow manager, admin, and master_admin
 */
const requireManagerOrAbove = requireRole('manager', 'admin', 'master_admin');

/**
 * Middleware to require any active user (authenticated)
 */
const requireUser = async (req, res, next) => {
    try {
        const userId = normalizeUserId(req.headers['x-user-id']);
        console.log(`[AUTH] Checking requireUser for userId: "${userId}"`);

        if (!userId) {
            console.log('[AUTH] No userId found in headers');
            return res.status(401).json({
                success: false,
                message: 'Authentication required. Please login.'
            });
        }

        const user = await CRMUser.findOne({
            ...buildUserIdLookupQuery(userId),
            isActive: true,
        });

        if (!user) {
            console.log(`[AUTH] User not found or inactive for userId: "${userId}"`);
            return res.status(403).json({
                success: false,
                message: 'Access denied. User not found or inactive.'
            });
        }

        console.log(`[AUTH] User authenticated: ${user.agentName} (${user.userId})`);
        req.user = serializeCRMUser(user);
        next();
    } catch (error) {
        console.error('[AUTH] User check error:', error);
        res.status(500).json({
            success: false,
            message: 'Error checking user authentication',
            error: error.message
        });
    }
};

module.exports = {
    requirePermission,
    requireRole,
    requireMasterAdmin,
    requireAdminOrAbove,
    requireManagerOrAbove,
    requireUser
};
