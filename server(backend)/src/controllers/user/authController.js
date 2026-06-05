import User from "../../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { loginLimiter } from "../../middleware/rateLimiter.js";

import { 
  loginValidator,
  createUserByAdminValidator,
} from "../../validator/userValidator.js";

import { generateAccessToken, generateRefreshToken, refreshAccessToken } from "../../utils/tokenGen.js";


//Login Admin
export const login = [loginLimiter, 
    ...loginValidator,
    async (req, res) => {
    try {
        const { email, password } = req.body;
        // Check if admin login is requested via query parameter
        const isAdminLogin = req.query.admin === 'true' || req.query.admin === true;

        if (!email || !password) {
            return res.status(400).json({ 
                success: false, 
                message: "Email and password are required" 
            });
        }

        // Find user
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({ 
                success: false, 
                message: "Invalid credentials" 
            });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);

        // After password check fails
        if (!isMatch) {
            // Optional: Track failed attempts (if you added failedLoginAttempts in schema)
            await User.findByIdAndUpdate(user._id, { $inc: { failedLoginAttempts: 1 } });
            
            return res.status(401).json({ 
                success: false, 
                message: "Invalid credentials" 
            });
        }


        // === ADMIN LOGIN CHECK ===
        if (isAdminLogin && user.role !== "Admin") {
            return res.status(403).json({ 
                success: false, 
                message: "Access denied. Admin privileges required." 
            });
        }

        // Reset failed attempts on success
        await User.findByIdAndUpdate(user._id, { 
            failedLoginAttempts: 0,
            lastLogin: new Date()
        });

        //Generate tokens
        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user._id);

        // Set refresh token in cookie
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        res.status(200).json({
            success: true,
            message: "Login successful",
            accessToken,
            user: {
                userId: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                profileImage: user.profileImage,
            },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false, 
            message: "Internal server error" 
        });
    }
}];

// ====================== LOGOUT ======================
export const logoutUser = async (req, res) => {
    try {
        const userId = req.user?._id; // Assuming you have auth middleware

        // Clear refresh token cookie
        res.cookie('refreshToken', '', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            expires: new Date(0),
        });

        res.status(200).json({
            success: true,
            message: "Logged out successfully",
            username: req.user?.username || null   // Safe way
        });

    } catch (error) {
        console.error("Logout Error:", error);
        res.status(500).json({
            success: false,
            message: "Error during logout"
        });
    }
};