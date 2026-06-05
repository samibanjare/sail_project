import User from "../models/User.js";
import jwt from "jsonwebtoken";

// ====================== TOKEN GENERATORS ======================
export const generateAccessToken = (user) => {
    return jwt.sign(
        { 
            userId: user._id, 
            username: user.username,
            role: user.role,
            email: user.email
        },
        process.env.JWT_SECRET_KEY,
        { expiresIn: "15m" }
    );
};

export const generateRefreshToken = (userId) => {
    return jwt.sign(
        { userId },
        process.env.JWT_REFRESH_SECRET_KEY,
        { expiresIn: "7d" }
    );
};

// ====================== REFRESH TOKEN ======================
export const refreshAccessToken = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;
        if (!refreshToken) {
            return res.status(401).json({ success: false, message: "No refresh token" });
        }

        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET_KEY);
        const user = await User.findById(decoded.userId);

        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        const newAccessToken = generateAccessToken(user);

        res.status(200).json({ success: true, accessToken: newAccessToken });
    } catch (error) {
        console.error(error);
        return res.status(403).json({ 
            success: false, 
            message: error.name === "TokenExpiredError" ? "Refresh token expired" : "Invalid refresh token" 
        });
    }
};