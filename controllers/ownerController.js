const { Store, Rating, User } = require('../models');

exports.dashboard = async (req, res, next) => {
    try {
        const store = await Store.findOne({
            where: { owner_id: req.user.id },
            include: [{
                model: Rating,
                include: [{ model: User, attributes: ['id', 'name', 'email'] }]
            }]
        });
        if (!store) return res.status(404).json({ success: false, message: 'No store assigned to this owner' });

        const scores = store.Ratings.map((rating) => rating.score);
        res.json({
            success: true,
            data: {
                store: {
                    id: store.id,
                    name: store.name,
                    address: store.address,
                    averageRating: scores.length
                        ? Number((scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(1))
                        : null,
                    totalRatings: scores.length
                },
                raters: store.Ratings.map((rating) => ({
                    id: rating.User.id,
                    name: rating.User.name,
                    email: rating.User.email,
                    score: rating.score,
                    updatedAt: rating.updatedAt
                }))
            }
        });
    } catch (error) {
        next(error);
    }
};
