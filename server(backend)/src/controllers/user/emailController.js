import User from "../../models/User.js";
import sendEmail from "../../utils/sendEmails.js";
import crypto from "crypto";

// ====================== VERIFY EMAIL ======================
export const verifyEmail = async (req, res) => {
    try {
        const { token } = req.params;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Verification token is required"
            });
        }

        // Find user with valid token
        const user = await User.findOne({
            emailVerificationToken: token,
            emailVerificationExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired verification link. Please request a new one."
            });
        }

        // If already verified
        if (user.emailVerified) {
            return res.status(200).json({
                success: true,
                message: "Email is already verified. You can login now."
            });
        }

        // Verify the email
        user.emailVerified = true;
        user.emailVerificationToken = undefined;
        user.emailVerificationExpires = undefined;

        await user.save();

        res.status(200).json({
            success: true,
            message: "Email verified successfully! You can now log in.",
            email: user.email,
            role: user.role
        });

    } catch (error) {
        console.error("Email Verification Error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error during verification"
        });
    }
};
// ====================== RESEND VERIFICATION EMAIL ======================
export const resendVerification = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email address is required"
            });
        }

        // Find user by email
        const user = await User.findOne({ email: email.toLowerCase().trim() });

        if (!user) {
            // Don't reveal if user exists (security best practice)
            return res.status(200).json({
                success: true,
                message: "If an account exists, a verification email has been sent."
            });
        }

        // Check if already verified
        if (user.emailVerified) {
            return res.status(400).json({
                success: false,
                message: "This email is already verified."
            });
        }

        // Generate new verification token
        const emailVerificationToken = crypto.randomBytes(32).toString('hex');
        const emailVerificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

        // Update user with new token
        user.emailVerificationToken = emailVerificationToken;
        user.emailVerificationExpires = emailVerificationExpires;
        await user.save();

        // Send verification email
        const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${emailVerificationToken}`;

        await sendEmail({
            to: user.email,
            subject: "Verify Your Email Address",
            html: `
                <h2>Verify Your Email</h2>
                <p>Click the button below to verify your email address:</p>
                <a href="${verificationUrl}" 
                   style="display: inline-block; padding: 12px 24px; background-color: #10b981; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0;">
                    Verify Email Address
                </a>
                <p>This link will expire in 24 hours.</p>
                <p>If you didn't request this, please ignore this email.</p>
            `
        });

        res.status(200).json({
            success: true,
            message: "Verification email has been sent successfully. Please check your inbox."
        });

    } catch (error) {
        console.error("Resend verification error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to send verification email. Please try again later."
        });
    }
};