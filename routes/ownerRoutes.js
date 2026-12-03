const express = require('express');
const router = express.Router();
const owner = require('../controllers/ownerController');
const { verifyToken, checkRole } = require('../middlewares/authMiddleware');

router.use(verifyToken, checkRole('OWNER'));
router.get('/dashboard', owner.dashboard);

module.exports = router;
