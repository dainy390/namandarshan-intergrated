const express = require('express');
const router = express.Router();
const CRMUser = require('../models/CRMUser');
const { requireMasterAdmin } = require('../middleware/auth');
const bcrypt = require('bcryptjs');
const { buildUserIdLookupQuery, normalizeCRMRole, normalizeUserId, serializeCRMUser } = require('../utils/crmAccess');

// Helper function to generate random user ID
const generateUserId = () => {
    const prefixes = ['agent', 'manager', 'crm'];
    const randomPrefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const randomNum = Math.floor(Math.random() * 9999) + 1;
    return `${randomPrefix}${randomNum}`;
};

// Helper function to generate random password
const generatePassword = () => {
    const length = 12;
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < length; i++) {
        password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return password;
};

/**
 * Helper: Recursively collect all subordinate userIds under a given userId.
 * Returns a flat array of userIds (strings).
 */
const getAllSubordinateIds = async (userId) => {
    const directReports = await CRMUser.find({ reportsTo: userId }).select('userId');
    const directIds = directReports.map(u => u.userId);
    let all = [...directIds];
    for (const id of directIds) {
        const sub = await getAllSubordinateIds(id);
        all = all.concat(sub);
    }
    return all;
};

/**
 * Helper: Build nested tree for a set of users
 */
const buildTree = (users, parentId = null) => {
    return users
        .filter(u => {
            const pId = parentId ? String(parentId).toLowerCase().trim() : null;
            const rId = u.reportsTo ? String(u.reportsTo).toLowerCase().trim() : null;
            return rId === pId;
        })
        .map(u => ({
            ...u,
            children: buildTree(users, u.userId)
        }));
};

// Generate random credentials
router.post('/generate-credentials', requireMasterAdmin, (req, res) => {
    try {
        const userId = generateUserId();
        const password = generatePassword();

        res.json({
            success: true,
            credentials: { userId, password }
        });

    } catch (error) {
        console.error('Error generating credentials:', error);
        res.status(500).json({ success: false, message: 'Error generating credentials' });
    }
});

// GET /hierarchy — full org tree (master_admin only)
router.get('/hierarchy', async (req, res) => {
    try {
        const users = await CRMUser.find({}).select('-password').sort('role agentName').lean();
        const serialized = users.map(u => ({
            userId: u.userId,
            agentName: u.agentName,
            email: u.email || null,
            role: u.role,
            isActive: u.isActive,
            reportsTo: u.reportsTo || null,
            lastLogin: u.lastLogin || null,
            createdAt: u.createdAt,
        }));
        const tree = buildTree(serialized, null);
        console.log("SERVER TREE DUMP:", JSON.stringify(tree, null, 2));
        res.json({ success: true, data: tree, flat: serialized });
    } catch (error) {
        console.error('Error fetching hierarchy:', error);
        res.status(500).json({ success: false, message: 'Error fetching hierarchy' });
    }
});

// GET /subordinates/:userId — flat list of all userIds beneath a user (recursive)
router.get('/subordinates/:userId', requireMasterAdmin, async (req, res) => {
    try {
        const { userId } = req.params;
        const subordinateIds = await getAllSubordinateIds(userId.toLowerCase().trim());
        const subordinates = await CRMUser.find({ userId: { $in: subordinateIds } })
            .select('-password')
            .lean();
        res.json({
            success: true,
            subordinateIds,
            data: subordinates.map(u => serializeCRMUser(u))
        });
    } catch (error) {
        console.error('Error fetching subordinates:', error);
        res.status(500).json({ success: false, message: 'Error fetching subordinates' });
    }
});

// GET all CRM users (master_admin only)
router.get('/', requireMasterAdmin, async (req, res) => {
    try {
        const { role, isActive, search } = req.query;

        const query = {};
        if (role) query.role = role;
        if (isActive !== undefined) query.isActive = isActive === 'true';
        if (search) {
            query.$or = [
                { userId: { $regex: search, $options: 'i' } },
                { agentName: { $regex: search, $options: 'i' } }
            ];
        }

        const users = await CRMUser.find(query)
            .select('-password')
            .sort('-createdAt');

        res.json({
            success: true,
            data: users.map((user) => serializeCRMUser(user))
        });

    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ success: false, message: 'Error fetching users' });
    }
});

// GET single CRM user
router.get('/:id', requireMasterAdmin, async (req, res) => {
    try {
        const user = await CRMUser.findOne(buildUserIdLookupQuery(req.params.id)).select('-password');

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        res.json({ success: true, data: serializeCRMUser(user) });

    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({ success: false, message: 'Error fetching user' });
    }
});

// POST / — Create new CRM user (master_admin only)
router.post('/', requireMasterAdmin, async (req, res) => {
    try {
        const { userId, agentName, password, role, permissions, createdBy, isActive, email, reportsTo } = req.body;
        const normalizedUserId = normalizeUserId(userId);
        const normalizedRole = normalizeCRMRole(role || 'agent');

        // Singleton enforcement: only one master_admin and one admin allowed
        if (normalizedRole === 'master_admin') {
            const existing = await CRMUser.findOne({ role: 'master_admin' });
            if (existing) {
                return res.status(400).json({
                    success: false,
                    message: 'A master_admin already exists. Only one master_admin is allowed.'
                });
            }
        }
        if (normalizedRole === 'admin') {
            const existing = await CRMUser.findOne({ role: 'admin' });
            if (existing) {
                return res.status(400).json({
                    success: false,
                    message: 'An admin already exists. Only one admin is allowed.'
                });
            }
        }

        // Check if userId already exists
        const existingUser = await CRMUser.findOne(buildUserIdLookupQuery(normalizedUserId));
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'User ID already exists' });
        }

        let hashedPassword = password;
        if (password) {
            const salt = await bcrypt.genSalt(10);
            hashedPassword = await bcrypt.hash(password, salt);
        }

        const newUser = new CRMUser({
            userId: normalizedUserId,
            agentName,
            email: email ? String(email).trim().toLowerCase() : undefined,
            password: hashedPassword,
            role: normalizedRole,
            permissions: permissions || ['view_leads', 'edit_leads'],
            createdBy: createdBy || 'admin',
            reportsTo: reportsTo ? String(reportsTo).toLowerCase().trim() : null,
            ...(isActive !== undefined && { isActive })
        });

        const savedUser = await newUser.save();

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: serializeCRMUser(savedUser)
        });

    } catch (error) {
        console.error('Error creating user:', error);
        res.status(400).json({ success: false, message: error.message || 'Error creating user' });
    }
});

// PUT /:id — Update CRM user (master_admin only)
router.put('/:id', requireMasterAdmin, async (req, res) => {
    try {
        const { agentName, password, role, permissions, isActive, email, reportsTo } = req.body;
        const normalizedRole = role ? normalizeCRMRole(role) : undefined;

        // Prevent master_admin from changing their own role
        if (req.user.userId === normalizeUserId(req.params.id) && normalizedRole && normalizedRole !== 'master_admin' && req.user.role === 'master_admin') {
            return res.status(403).json({ success: false, message: 'Cannot change your own role as master_admin' });
        }

        const updateData = {};
        if (agentName) updateData.agentName = agentName;
        if (email !== undefined) {
            updateData.email = email ? String(email).trim().toLowerCase() : undefined;
        }
        if (password) {
            const salt = await bcrypt.genSalt(10);
            updateData.password = await bcrypt.hash(password, salt);
        }
        if (normalizedRole) updateData.role = normalizedRole;
        if (permissions) updateData.permissions = permissions;
        if (isActive !== undefined) updateData.isActive = isActive;
        if (reportsTo !== undefined) {
            updateData.reportsTo = reportsTo ? String(reportsTo).toLowerCase().trim() : null;
        }

        const user = await CRMUser.findOneAndUpdate(
            buildUserIdLookupQuery(req.params.id),
            updateData,
            { new: true, runValidators: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        res.json({ success: true, message: 'User updated successfully', data: serializeCRMUser(user) });

    } catch (error) {
        console.error('Error updating user:', error);
        res.status(400).json({ success: false, message: error.message || 'Error updating user' });
    }
});

// DELETE /:id — Delete CRM user (master_admin only)
router.delete('/:id', requireMasterAdmin, async (req, res) => {
    try {
        const user = await CRMUser.findOneAndDelete(buildUserIdLookupQuery(req.params.id));

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Orphan check: update any users who reported to this user
        await CRMUser.updateMany({ reportsTo: user.userId }, { $set: { reportsTo: null } });

        res.json({ success: true, message: 'User deleted successfully' });

    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ success: false, message: 'Error deleting user' });
    }
});

module.exports = router;
module.exports.getAllSubordinateIds = getAllSubordinateIds;
