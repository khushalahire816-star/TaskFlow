const express = require('express');
const { register, login, logout } = require('../controllers/authController');
const userAuth = require('../middleware/userAuth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);

router.get('/me', userAuth, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Authenticated user retrieved successfully.',
    user: {
      id: req.user._id,
      fullName: req.user.fullName,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

module.exports = router;
