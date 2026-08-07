const express = require('express');
const router = express.Router()
const { Register, Login, Profile, Logout } = require("../controllers/user.controllers");
const authMiddleware = require('../middleware/authMiddleware');


router.post('/register', Register);
router.post('/login', Login);
router.get('/profile', authMiddleware, Profile);
router.delete('/logout', Logout)

module.exports = router;