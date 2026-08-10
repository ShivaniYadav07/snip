const express = require('express');
const router = express.Router()
const { Register, Login, Profile, Logout } = require("../controllers/user.controllers");
const authMiddleware = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimit');


router.post('/register', authLimiter, Register);
router.post('/login', authLimiter, Login);
router.get('/profile', authMiddleware, Profile);
router.delete('/logout', Logout)

module.exports = router;
