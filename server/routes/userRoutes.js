const express = require('express');
const router = express.Router();
const { getUsers, getUserById, searchUsers } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getUsers);
router.get('/search', protect, searchUsers);
router.get('/:id', protect, getUserById);

module.exports = router;
