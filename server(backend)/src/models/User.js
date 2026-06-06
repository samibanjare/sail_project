import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, "Username is required"],
    unique: true,
    trim: true,
    minlength: [3, "Username must be at least 3 characters"],
    maxlength: [30, "Username cannot exceed 30 characters"],
    lowercase: true,           // Good practice for consistency
  },

  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
    trim: true,
    lowercase: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      "Please enter a valid email address"
    ],
  },

  password: {
    type: String,
    required: [true, "Password is required"],
    minlength: [8, "Password must be at least 8 characters"],
    select: false,                    // Never return password by default
  },

  profileImage: {
    type: String,
    default: null,
  },

  role: {
    type: String,
    enum: ['Employee', 'Admin', 'HR', 'HR_executive'],
    default: 'Employee',
    required: true,
  },

  terms: {
    type: Boolean,
    default: false,
  },

  // === NEW RECOMMENDED FIELDS ===
  
  isActive: {
    type: Boolean,
    default: true,
  },

  emailVerified: {
    type: Boolean,
    default: false,
  },

  emailVerificationToken: String,
  emailVerificationExpires: Date,

  passwordResetToken: String,
  passwordResetExpires: Date,

  lastLogin: Date,

  failedLoginAttempts: {
    type: Number,
    default: 0,
  },

  lockUntil: Date,                    // For account lockout
}, { 
  timestamps: true 
});


const User = mongoose.model("User", userSchema);
export default User;
