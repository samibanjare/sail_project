import User from "../../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { loginLimiter } from "../../middleware/rateLimiter.js";

import { 
  updateProfileValidator
} from "../../validator/userValidator.js";
import { validationResult } from 'express-validator';

// ====================== PROFILE ======================
export const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select("-password");
        res.status(200).json({
            success: true,
            data: {
                id: user._id,
                username: user.username,
                email: user.email,
                profileImage: user.profileImage,
                createdAt: user.createdAt,
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server error" });
    }
};

export const updateProfile = [
    ...updateProfileValidator,
    async (req, res) => {
    try {
        const { username, email, profileImage } = req.body;
        const user = await User.findById(req.user._id);

        if (username) user.username = username;
        if (email) user.email = email;
        if (profileImage) user.profileImage = profileImage;

        await user.save();

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: { id: user._id, username: user.username, email: user.email, profileImage: user.profileImage }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server error" });
    }
}];

