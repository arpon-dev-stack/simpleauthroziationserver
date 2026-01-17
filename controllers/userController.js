import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/user.js';
import refreshToken from '../models/refreshToken.js';
import {createJti, signAccessToken, signRefreshToken, persistRefreshToken, setRefreshCookie} from '../utils/tokens.js'


export const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // 1. Basic Validation
        if (!username || !email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        // 2. Check if User exists
        const isUserExist = await User.findOne({ email });
        if (isUserExist) {
            // Use 409 (Conflict) or 400 (Bad Request)
            return res.status(409).json({ message: "User already exists" });
        }

        // 3. Secure the password
        // Never store plain text passwords! 
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 4. Create the User with the hashed password
        const newUser = await User.create({ 
            username, 
            email, 
            password: hashedPassword 
        });

        // 5. Success Response
        // We don't send the password back in the response for security
        return res.status(201).json({ 
            message: "User created successfully",
            User: {
                id: newUser._id,
                username: newUser.username,
                email: newUser.email
            }
        });

    } catch (err) {
        console.error("Registration Error:", err);
        
        // 6. Handle Server Errors
        // Always send a status 500 if the database or server fails
        return res.status(500).json({ 
            message: "Internal Server Error",
            error: err.message 
        });
    }
};

export const userLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        const findUser = await User.findOne({ email });
        if (!findUser) return res.status(400).json({ message: "Invalid credentials" });

        const matchPassword = await bcrypt.compare(password, User.password);
        if (!matchPassword) return res.status(400).json({ message: "Invalid creadentials" });

        const accessToken = signAccessToken(findUser);
        const jti = createJti();
        const refreshToken = signRefreshToken(User, jti);
        await persistRefreshToken({
            User, refreshToken, jti, ip: req.ip, userAgent: req.headers['User-agent'] || ''
        });
        setRefreshCookie(res, refreshToken);

        res.json({ accessToken })
    } catch (err) {
        res.status(500).json({ message: "Server error" })
    }
}

export const getUser = async (req, res) => {

    try {
        const findUser = await User.findOne(req.User.id).select('-password')
        if (!findUser) return res.status(404).json({ message: "User not found" });

        res.json({ findUser })
    } catch (err) {
        res.status(500).json({ message: "Server Error" })
    }
}