const User = require("../models/user.models");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cookieOptions = require("../config/cookieOpetion");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

function signToken(user) {
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not configured');
    }
    return jwt.sign(
        { userId: user._id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );
}

function publicUser(user) {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
    };
}

async function Register(req, res) {
    const { name, email, password } = req.body ?? {};

    if (!name || !email || !password) {
        return res.status(400).json({ error: 'Name, email and password are all required' });
    }
    // Normalise before validating, so a stray trailing space isn't a hard error.
    const normalizedEmail = String(email).trim().toLowerCase();

    if (!EMAIL_PATTERN.test(normalizedEmail)) {
        return res.status(400).json({ error: 'Please provide a valid email address' });
    }
    if (String(password).length < MIN_PASSWORD_LENGTH) {
        return res.status(400).json({
            error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`
        });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
        return res.status(409).json({ error: 'Email Already Registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let newUser;
    try {
        newUser = await User.create({
            name: String(name).trim(),
            email: normalizedEmail,
            password: hashedPassword
        });
    } catch (err) {
        // Race against the unique index on email.
        if (err.code === 11000) {
            return res.status(409).json({ error: 'Email Already Registered' });
        }
        throw err;
    }

    // Sign the new account straight in, so the redirect after signup lands on a
    // genuinely authenticated session.
    const token = signToken(newUser);
    res.cookie('token', token, cookieOptions);

    res.status(201).json({
        message: 'User Registered Successfully',
        user: publicUser(newUser),
        token
    });
}

async function Login(req, res) {
    const { email, password } = req.body ?? {};

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    // One message for both branches: a different error for "no such email"
    // tells an attacker which addresses are registered.
    if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatched = await bcrypt.compare(String(password), user.password);
    if (!isMatched) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = signToken(user);
    res.cookie('token', token, cookieOptions);

    res.json({
        message: 'Login Succesfull',
        user: publicUser(user),
        token
    });
}

async function Logout(req, res) {
    // maxAge must not be sent when clearing, the rest has to match the original
    // cookie or the browser keeps it.
    const { maxAge, ...clearOptions } = cookieOptions;
    res.clearCookie('token', clearOptions);
    res.status(200).json({ message: 'Logout Successfully' });
}

async function Profile(req, res) {
    const user = await User.findById(req.user.userId);
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    res.json(publicUser(user));
}

module.exports = { Register, Login, Profile, Logout };
