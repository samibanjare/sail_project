import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import authService from '../../services/auth_service';
import toast from 'react-hot-toast';

const VerifyEmail = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    
    const [status, setStatus] = useState('verifying'); // verifying | success | error
    const [message, setMessage] = useState('');

    useEffect(() => {
        const verifyEmailAddress = async () => {
            if (!token) {
                setStatus('error');
                setMessage("No verification token found.");
                return;
            }

            try {
                const response = await authService.verifyEmail(token);
                
                setStatus('success');
                setMessage(response.message || "Email verified successfully!");
                
                toast.success("Email verified successfully!");

                // Auto redirect to login after 4 seconds
                setTimeout(() => {
                    navigate('/login');
                }, 4000);

            } catch (err) {
                setStatus('error');
                const errorMsg = err?.response?.data?.message || 
                                "Invalid or expired verification link.";
                setMessage(errorMsg);
                toast.error(errorMsg);
            }
        };

        verifyEmailAddress();
    }, [token, navigate]);

    return (
        <div className="relative flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] bg-[length:16px_16px] opacity-40 pointer-events-none" />

            <div className="relative w-full max-w-md px-6">
                <div className="bg-white/80 backdrop-blur-xl border border-slate-200/60 rounded-3xl shadow-xl shadow-slate-200/50 p-10 text-center">
                    
                    {status === 'verifying' && (
                        <>
                            <div className="mb-6">
                                <div className="w-16 h-16 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mx-auto"></div>
                            </div>
                            <h2 className="text-2xl font-semibold text-slate-800 mb-3">
                                Verifying your email...
                            </h2>
                            <p className="text-slate-600">Please wait a moment</p>
                        </>
                    )}

                    {status === 'success' && (
                        <>
                            <div className="text-6xl mb-6">✅</div>
                            <h2 className="text-3xl font-bold text-emerald-600 mb-3">
                                Email Verified!
                            </h2>
                            <p className="text-slate-600 mb-8">{message}</p>
                            <button
                                onClick={() => navigate('/login')}
                                className="btn-primary w-full py-3.5 text-base font-semibold rounded-2xl"
                            >
                                Go to Login
                            </button>
                        </>
                    )}

                    {status === 'error' && (
                        <>
                            <div className="text-6xl mb-6">❌</div>
                            <h2 className="text-3xl font-bold text-red-600 mb-3">
                                Verification Failed
                            </h2>
                            <p className="text-slate-600 mb-8">{message}</p>
                            <button
                                onClick={() => navigate('/resend-verification')}
                                className="bg-emerald-600 hover:bg-emerald-700 w-full py-3.5 text-white font-semibold rounded-2xl transition-colors"
                            >
                                Resend Verification Email
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default VerifyEmail;