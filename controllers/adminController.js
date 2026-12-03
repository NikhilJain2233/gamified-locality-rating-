const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { User, Store, Rating } = require('../models');
const validate = require('../middlewares/validate');
const { nameRule, emailRule, addressRule, passwordRule } = require('../validators/common');

const pagination = (req) => {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    return { page, limit, offset: (page - 1) * limit };
};

exports.stats = async (req, res, next) => {
    try {
        const [totalUsers, totalStores, totalRatings] = await Promise.all([
            User.count(),
            Store.count(),
            Rating.count()
        ]);
        res.json({ success: true, data: { totalUsers, totalStores, totalRatings } });
    } catch (error) {
        next(error);
    }
};

exports.createUser = [
    nameRule,
    emailRule,
    addressRule,
    passwordRule,
    validate,
    async (req, res, next) => {
        if (!['ADMIN', 'NORMAL', 'OWNER'].includes(req.body.role)) {
            return res.status(422).json({
                success: false,
                message: 'Validation failed',
                errors: [{ field: 'role', message: 'Role must be ADMIN, NORMAL, or OWNER' }]
            });
        }
        try {
            const email = req.body.email.trim().toLowerCase();
            if (await User.findOne({ where: { email } })) {
                return res.status(409).json({ success: false, message: 'Duplicate email' });
            }
            const user = await User.create({
                name: req.body.name.trim(),
                email,
                address: req.body.address.trim(),
                password: await bcrypt.hash(req.body.password, 10),
                role: req.body.role
            });
            res.status(201).json({
                success: true,
                message: 'User created successfully',
                data: { id: user.id, name: user.name, email: user.email, address: user.address, role: user.role }
            });
        } catch (error) {
            next(error);
        }
    }
];

exports.listUsers = async (req, res, next) => {
    try {
        const { page, limit, offset } = pagination(req);
        const where = {};
        if (req.query.name) where.name = { [Op.iLike]: `%${req.query.name}%` };
        if (req.query.email) where.email = { [Op.iLike]: `%${req.query.email}%` };
        if (req.query.address) where.address = { [Op.iLike]: `%${req.query.address}%` };
        if (['ADMIN', 'NORMAL', 'OWNER'].includes(req.query.role)) where.role = req.query.role;

        const sortFields = { name: 'name', email: 'email', address: 'address', role: 'role' };
        const sortBy = sortFields[req.query.sortBy] || 'name';
        const order = String(req.query.order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
        const { rows, count } = await User.findAndCountAll({
            where,
            attributes: ['id', 'name', 'email', 'address', 'role'],
            order: [[sortBy, order]],
            limit,
            offset
        });
        res.json({
            success: true,
            data: rows,
            meta: { page, limit, total: count, totalPages: Math.ceil(count / limit) }
        });
    } catch (error) {
        next(error);
    }
};

exports.userDetail = async (req, res, next) => {
    try {
        const user = await User.findByPk(req.params.id, {
            attributes: ['id', 'name', 'email', 'address', 'role']
        });
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const data = user.toJSON();
        if (user.role === 'OWNER') {
            const store = await Store.findOne({
                where: { owner_id: user.id },
                include: [{ model: Rating, attributes: ['score'] }]
            });
            if (store) {
                const scores = store.Ratings.map((rating) => rating.score);
                data.store = {
                    id: store.id,
                    name: store.name,
                    averageRating: scores.length ? Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)) : null,
                    totalRatings: scores.length
                };
            }
        }
        res.json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

exports.createStore = async (req, res, next) => {
    try {
        const { name, email, address, ownerId } = req.body;
        if (!name || !email || !address || !ownerId) {
            return res.status(422).json({ success: false, message: 'Name, email, address, and ownerId are required' });
        }
        const owner = await User.findByPk(ownerId);
        if (!owner || owner.role !== 'OWNER') {
            return res.status(400).json({ success: false, message: 'ownerId must belong to an OWNER user' });
        }
        if (await Store.findOne({ where: { owner_id: ownerId } })) {
            return res.status(409).json({ success: false, message: 'That owner already owns a store' });
        }
        const store = await Store.create({ name: name.trim(), email: email.trim().toLowerCase(), address: address.trim(), owner_id: ownerId });
        res.status(201).json({ success: true, message: 'Store created successfully', data: store });
    } catch (error) {
        next(error);
    }
};

exports.listStores = async (req, res, next) => {
    try {
        const { page, limit, offset } = pagination(req);
        const where = {};
        if (req.query.name) where.name = { [Op.iLike]: `%${req.query.name}%` };
        if (req.query.address) where.address = { [Op.iLike]: `%${req.query.address}%` };
        if (req.query.email) where.email = { [Op.iLike]: `%${req.query.email}%` };

        const sortFields = { name: 'name', email: 'email', address: 'address' };
        const sortBy = sortFields[req.query.sortBy] || 'name';
        const order = String(req.query.order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
        const { rows, count } = await Store.findAndCountAll({
            where,
            include: [{ model: Rating, attributes: ['score'] }],
            order: [[sortBy, order]],
            limit,
            offset,
            distinct: true
        });
        const data = rows.map((store) => {
            const scores = store.Ratings.map((rating) => rating.score);
            return {
                id: store.id,
                name: store.name,
                email: store.email,
                address: store.address,
                ownerId: store.owner_id,
                averageRating: scores.length ? Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)) : null,
                totalRatings: scores.length
            };
        });
        res.json({
            success: true,
            data,
            meta: { page, limit, total: count, totalPages: Math.ceil(count / limit) }
        });
    } catch (error) {
        next(error);
    }
};

exports.listOwners = async (req, res, next) => {
    try {
        const owners = await User.findAll({
            where: { role: 'OWNER' },
            attributes: ['id', 'name', 'email'],
            order: [['name', 'ASC']]
        });
        res.json({ success: true, data: owners });
    } catch (error) {
        next(error);
    }
};
