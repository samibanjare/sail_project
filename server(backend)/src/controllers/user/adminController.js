import User from "../../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { loginLimiter } from "../../middleware/rateLimiter.js";
import sendEmail from "../../utils/sendEmails.js";

import { 
  createUserByAdminValidator
} from "../../validator/userValidator.js";

// ====================== ADMIN CREATE USER ======================

export const createUserByAdmin = [
    ...createUserByAdminValidator,
    async (req, res) => {
        try {
            const { username, email, password, role = 'Employee' } = req.body;

            // Basic validation
            if (!username || !email || !password) {
                return res.status(400).json({
                    success: false,
                    message: "Username, email and password are required"
                });
            }

            // Role whitelist (Security)
            const allowedRoles = ['Employee', 'Admin'];
            const finalRole = allowedRoles.includes(role) ? role : 'Employee';

            // Check existing user
            const existingUser = await User.findOne({ 
                $or: [{ username }, { email: email.toLowerCase() }] 
            });

            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    message: "User with this username or email already exists"
                });
            }

            // Hash password
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            // Generate verification token (only for non-admins)
            let emailVerificationToken = null;
            let emailVerificationExpires = null;

            if (finalRole !== 'Admin') {
                emailVerificationToken = crypto.randomBytes(32).toString('hex');
                emailVerificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
            }

            // Create user
            const newUser = await User.create({
                username: username.trim(),
                email: email.toLowerCase().trim(),
                password: hashedPassword,
                role: finalRole,
                terms: true,
                isActive: true,
                emailVerified: finalRole === 'Admin',
                emailVerificationToken,
                emailVerificationExpires,
            });

            // Send verification email (non-blocking)
            if (finalRole !== 'Admin' && emailVerificationToken) {
                const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${emailVerificationToken}`;

                try {
                    await sendEmail({
                        to: newUser.email,
                        subject: "Verify Your Email Address - Sail Project",
                        html: `
                            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                                <h2>Welcome to Sail Project!</h2>
                                <p>Hi ${username},</p>
                                <p>Thank you for joining us. Please verify your email address by clicking the button below:</p>
                                
                                <a href="${verificationUrl}" 
                                   style="display: inline-block; padding: 14px 28px; background-color: #10b981; color: white; text-decoration: none; border-radius: 8px; font-weight: 600;">
                                    Verify My Email
                                </a>
                                
                                <p style="margin-top: 20px; color: #666;">
                                    This verification link will expire in 24 hours.
                                </p>
                                <p style="color: #888; font-size: 14px;">
                                    If you didn't create this account, please ignore this email.
                                </p>
                            </div>
                        `
                    });
                } catch (emailError) {
                    console.error("Email sending failed but user was created:", emailError);
                    // Don't fail user creation if email fails
                }
            }

            res.status(201).json({
                success: true,
                message: finalRole === 'Admin' 
                    ? "Admin created successfully" 
                    : "User created successfully. Verification email sent.",
                user: {
                    userId: newUser._id,
                    username: newUser.username,
                    email: newUser.email,
                    role: newUser.role,
                    emailVerificationToken: newUser.emailVerificationToken,
                    emailVerified: newUser.emailVerified
                }
            });

        } catch (error) {
            console.error("Create User Error:", error);
            res.status(500).json({ 
                success: false, 
                message: "Internal server error" 
            });
        }
    }
];

// Remove or keep old registerUser as disabled
export const registerUser = async (req, res) => {
    return res.status(403).json({
        success: false,
        message: "User registration is disabled. Please contact admin."
    });
};

// // ====================== REGISTER ======================
// export const registerUser = async (req, res) => {
//     try {
//         const { username, email, password, terms } = req.body;

//         if (!username || !email || !password) {
//             return res.status(400).json({ success: false, message: "Username, email and password are required" });
//         }

//         const existingUser = await User.findOne({ $or: [{ username }, { email }] });
//         if (existingUser) {
//             return res.status(400).json({ success: false, message: 'User already exists with this username or email' });
//         }

//         const salt = await bcrypt.genSalt(10);
//         const hashedPassword = await bcrypt.hash(password, salt);

//         await User.create({
//             username,
//             email,
//             password: hashedPassword,
//             terms: !!terms,
//         });

//         res.status(201).json({ success: true, message: 'User registered successfully' });
//     } catch (error) {
//         console.error(error);
//         res.status(500).json({ success: false, message: 'Internal server error' });
//     }
// };

// Get Users (Admin Only)
export const getUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password");
        res.status(200).json({ success: true, count: users.length, data: users });
    } catch (error) {
        res.status(500).json({ success: false, message: "Failed to fetch users" });
    }
};


// DELETE USER (Soft Delete)
export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        await User.findByIdAndUpdate(id, { 
            isActive: false,
            deletedAt: new Date()
        });
        res.status(200).json({ success: true, message: "User deactivated successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server error" });
    }
};
