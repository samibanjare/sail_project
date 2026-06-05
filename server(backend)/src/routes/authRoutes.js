// routes/authRoutes.js
import express from "express";
import protect from "../middleware/protect.js";
import adminOnly from "../middleware/admin.js";
import {getProfile, 
    updateProfile
} from "../controllers/user/profileController.js";
import { createUserByAdmin, registerUser, getUsers} from "../controllers/user/adminController.js";
import {
    login,
    logoutUser,
} from "../controllers/user/authController.js";
import { refreshAccessToken } from "../utils/tokenGen.js";
import {
    changePassword,
    forgotPassword,
    resetPassword   
} from "../controllers/user/passwordController.js";
import {verifyEmail, resendVerification} from "../controllers/user/emailController.js";

const router = express.Router();

//public routes 
router.post("/register", registerUser);//disabbled for now, only admin can create users
router.post("/login", login);
router.post("/refresh", refreshAccessToken);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.get("/verify-email/:token", verifyEmail);
router.post('/resend-verification', resendVerification);

//protected user routes
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.post("/logout", protect, logoutUser);
router.put("/change-password", protect, changePassword);

// Admin Routes
router.post("/login-admin", login);
router.post("/admin/create-user", protect, adminOnly, createUserByAdmin);
router.get("/users", protect, adminOnly, getUsers);     // Only admins can see all users

export default router;