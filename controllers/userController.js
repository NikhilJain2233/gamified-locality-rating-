const { Op } = require('sequelize');
const { Store, Rating } = require('../models');

exports.listStores = async (req, res, next) => {
    try {
        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
        const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
        const offset = (page - 1) * limit;
        const where = {};
        if (req.query.search) {
            where[Op.or] = [
                { name: { [Op.iLike]: `%${req.query.search}%` } },
                { address: { [Op.iLike]: `%${req.query.search}%` } }
            ];
        }

        const sortBy = req.query.sortBy === 'address' ? 'address' : 'name';
        const order = String(req.query.order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
        const { rows, count } = await Store.findAndCountAll({
            where,
            include: [{ model: Rating, attributes: ['score', 'user_id', 'updatedAt'] }],
            order: [[sortBy, order]],
            limit,
            offset,
            distinct: true
        });

        const data = rows.map((store) => {
            const scores = store.Ratings.map((rating) => rating.score);
            const myRating = store.Ratings.find((rating) => rating.user_id === req.user.id);
            return {
                id: store.id,
                name: store.name,
                address: store.address,
                overallRating: scores.length
                    ? Number((scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(1))
                    : null,
                totalRatings: scores.length,
                myRating: myRating ? myRating.score : null,
                myRatingUpdatedAt: myRating ? myRating.updatedAt : null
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

exports.upsertRating = async (req, res, next) => {
    try {
        const storeId = Number.parseInt(req.params.storeId, 10);
        const score = Number(req.body.score);
        if (!Number.isInteger(storeId) || !Number.isInteger(score) || score < 1 || score > 5) {
            return res.status(422).json({
                success: false,
                message: 'Validation failed',
                errors: [{ field: 'score', message: 'Score must be an integer from 1 to 5' }]
            });
        }
        if (!(await Store.findByPk(storeId))) {
            return res.status(404).json({ success: false, message: 'Store not found' });
        }

        const [rating, created] = await Rating.upsert({
            user_id: req.user.id,
            store_id: storeId,
            score
        }, { returning: true });

        res.status(created ? 201 : 200).json({
            success: true,
            message: created ? 'Rating submitted successfully' : 'Rating updated successfully',
            data: rating
        });
    } catch (error) {
        next(error);
    }
};

exports.deleteRating = async (req, res, next) => {
    try {
        const deleted = await Rating.destroy({
            where: {
                user_id: req.user.id,
                store_id: Number.parseInt(req.params.storeId, 10)
            }
        });
        if (!deleted) return res.status(404).json({ success: false, message: 'Rating not found' });
        res.json({ success: true, message: 'Rating removed successfully' });
    } catch (error) {
        next(error);
    }
};
