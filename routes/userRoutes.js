const express = require('express');
const router = express.Router();
const user = require('../controllers/userController');
const { verifyToken, checkRole } = require('../middlewares/authMiddleware');

router.use(verifyToken, checkRole('NORMAL'));
router.get('/stores', user.listStores);
router.post('/stores/:storeId/ratings', user.upsertRating);
router.delete('/stores/:storeId/ratings', user.deleteRating);

module.exports = router;
