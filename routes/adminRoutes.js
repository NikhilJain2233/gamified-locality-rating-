const express = require('express');
const router = express.Router();
const admin = require('../controllers/adminController');
const { verifyToken, checkRole } = require('../middlewares/authMiddleware');

router.use(verifyToken, checkRole('ADMIN'));
router.get('/dashboard/stats', admin.stats);
router.post('/users', admin.createUser);
router.get('/users', admin.listUsers);
router.get('/users/:id', admin.userDetail);
router.post('/stores', admin.createStore);
router.get('/stores', admin.listStores);
router.get('/owners', admin.listOwners);

module.exports = router;
