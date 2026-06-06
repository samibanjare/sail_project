import User from "../models/User.js";
import bcrypt from "bcryptjs";
import connectDB from "../config/db.js";
import dotenv from "dotenv";

dotenv.config();

const createAdmin = async () => {
    try {
        await connectDB();
        console.log("Connected to database successfully!");
        const adminExists = await User.findOne({ email: "admin@gmail.com" });

        if (adminExists) {
            console.log("Admin already exists");
            process.exit();
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash("admin123", salt);

        const admin = await User.create({
            username: "admin",
            email: "admin@gmail.com",
            password: hashedPassword,
            role: "admin",
            terms: true
        });

        console.log("First Admin Created Successfully!");
        console.log("Email:", admin.email);
        console.log("Password: admin123");
        console.log("Please login with this account.");

        process.exit();
    } catch (error) {
        console.error("Error creating admin:", error.message);
        process.exit(1);
    }
};

createAdmin();