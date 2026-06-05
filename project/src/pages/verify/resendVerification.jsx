import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import authService from "../../services/auth_service.js";
import toast from "react-hot-toast";

const ResendVerification = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const navigate = useNavigate();

  const handleResend = async (e) => {
    e.preventDefault();

    if (!email) {
      toast.error("Please enter your email address");
      return;
    }

    setLoading(true);

    try {
      await authService.resendVerificationEmail(email);
      
      setSent(true);
      toast.success("Verification email has been sent! Please check your inbox.");
    } catch (error) {
      const errorMsg = error?.response?.data?.message || "Failed to resend verification email";
      toast.error(errorMsg);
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
          
          {!sent ? (
            <>
              <div className="text-center mb-8">
                <h2 className="text-2xl font-semibold text-slate-800">Resend Verification Email</h2>
                <p className="text-slate-600 mt-2">
                  Enter your email address and we'll send you a new verification link.
                </p>
              </div>

              <form onSubmit={handleResend}>
                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  className="btn-primary w-full mt-6"
                  disabled={loading}
                >
                  {loading ? "Sending..." : "Resend Verification Email"}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-8">
              <div className="text-5xl mb-6">✅</div>
              <h2 className="text-2xl font-semibold text-slate-800 mb-3">
                Email Sent Successfully!
              </h2>
              <p className="text-slate-600 mb-8">
                Please check your inbox (and spam folder) for the verification link.
              </p>
              <button
                onClick={() => navigate("/login")}
                className="btn-primary w-full"
              >
                Back to Login
              </button>
            </div>
          )}

          {/* Footer Links */}
          <div className="mt-8 text-center">
            <p className="text-sm text-slate-600">
              Remember your password?{" "}
              <Link
                to="/login"
                className="font-semibold text-emerald-600 hover:text-emerald-700"
              >
                Login here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResendVerification;