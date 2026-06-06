import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../store/authContext";
import authService from "../services/auth_service";
import toast from "react-hot-toast";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Email and password are required");
      return;
    }

    setLoading(true);

    try {
      // Use admin login service
      const response = await authService.adminLogin(email, password);

      // Login to context
      await login(response.user, response.accessToken, response.refreshToken);

      toast.success("Admin login successful!");
      
      // Redirect will be handled by App.jsx smart routing
      // No need to manually navigate here

    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        error.message ||
        "Admin login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      {/* Background pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] bg-[length:16px_16px] opacity-40 pointer-events-none" />

      <div className="relative w-full max-w-md px-6">
        <div className="bg-white/80 backdrop-blur-xl border border-slate-200/60 rounded-3xl shadow-xl shadow-slate-200/50 p-10">
          
          <form className="text-center" onSubmit={handleSubmit}>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Admin Login</h2>
            <p className="text-gray-600 mb-8">Access admin dashboard</p>

            {/* Email */}
            <div className="form-group mb-6">
              <label htmlFor="adminEmail" className="block text-left text-sm font-medium text-gray-700 mb-1">
                Email address
              </label>
              <input
                type="email"
                id="adminEmail"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Password */}
            <div className="form-group mb-8">
              <label htmlFor="adminPassword" className="block text-left text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                id="adminPassword"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3.5 rounded-xl transition-all duration-200 disabled:opacity-70"
            >
              {loading ? "Logging in as Admin..." : "Login as Admin"}
            </button>
          </form>

          <div className="mt-8 text-center">
            <Link
              to="/login"
              className="text-sm text-gray-600 hover:text-emerald-600 transition-colors"
            >
              ← Back to User Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;