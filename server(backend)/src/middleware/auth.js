import jwt from "jsonwebtoken";
import User from "../models/User.js";

const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "No token provided. Please login again.",
            });
        }

        const token = authHeader.split(" ")[1];

        // Verify Access Token
        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

        // Fetch user
        const user = await User.findById(decoded.userId).select("-password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found",
            });
        }

        // Optional: Check if user is active (if you add this field later)
        // if (!user.isActive) {
        //     return res.status(403).json({ success: false, message: "Account is deactivated" });
        // }

        req.user = user;
        next();

    } catch (error) {
        console.error("Auth Middleware Error:", error.message);

        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Token expired",
                code: "TOKEN_EXPIRED"   // Helpful for frontend to auto-refresh
            });
        }

        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({
                success: false,
                message: "Invalid token",
            });
        }

        // Other errors (e.g., database issues)
        return res.status(500).json({
            success: false,
            message: "Authentication failed",
        });
    }
};

export default protect;