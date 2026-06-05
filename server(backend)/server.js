import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

import connectDB from "./src/config/db.js";
import authRoutes from "./src/routes/authRoutes.js";
import errorHandler from "./src/middleware/errorHandler.js";

const app = express();

// ====================== MIDDLEWARE ======================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const corsOptions = {
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH",],
    credentials: true,
};

app.use(cors(corsOptions));

// ====================== ROUTES ======================
app.use("/api/auth", authRoutes);

// Test Route
app.get("/", (req, res) => {
    res.send("Server is running successfully!");
});

// ====================== ERROR HANDLING ======================
// Custom error handler should come before 404
app.use(errorHandler);

// 404 Not Found Handler (should be last)
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: "Route Not Found",
        statusCode: 404,
        message: `The route ${req.method} ${req.originalUrl} does not exist`
    });
});

// ====================== SERVER ======================
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`Server started successfully on port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to connect to database:", error.message);
        process.exit(1);
    }
};

startServer();

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error(`Unhandled Rejection: ${err.message}`);
    process.exit(1);
});