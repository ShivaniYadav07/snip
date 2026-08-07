const User = require("../models/user.models");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cookie = require('cookie-parser');
const cookieOptions = require("../config/cookieOpetion");


async function Register(req, res) {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return res.status(409).json({ error: 'Email Already Registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
        name,
        email,
        password: hashedPassword
    });

    await newUser.save();

    res.status(201).json({ message: 'User Registered Successfully' });
};

async function Login(req, res) {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
        return res.status(400).json({ error: 'Email is not not valid' });
    }

    const isMatched = await bcrypt.compare(password, user.password);
    if (!isMatched) {
        return res.status(400).json({ error: 'invalid email or password' })
    }
    

    const token = jwt.sign(
        { userId: user._id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    )
    res.cookie('token', token, cookieOptions)
    console.log(res.cookie)

    res.json({ message: 'Login Succesfull', token })

}

async function Logout(req, res){
    res.clearCookie('token', cookieOptions)
    res.status(200).json({message: 'Logout Successfully'})
}

async function Profile(req, res) {
    const user = await User.findById(req.user.userId);
    res.json(user);
};


module.exports = { Register, Login, Profile, Logout };