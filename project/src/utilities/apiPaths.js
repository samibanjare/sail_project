export const BASE_URL = "http://localhost:5000";

export const API_PATHS = {
    AUTH: {
        REGISTER: "/api/auth/register",
        LOGIN: "/api/auth/login",
        LOGIN_ADMIN: "/api/auth/login-admin",
        REFRESH: "/api/auth/refresh-token",
        GET_PROFILE: "/api/auth/profile",
        UPDATE_PROFILE: "/api/auth/profile",
        CHANGE_PASSWORD: "/api/auth/change-password",
        VERIFY_EMAIL: "/api/auth/verify-email",
        RESEND_VERIFICATION: "/api/auth/resend-verification",
        FORGOT_PASSWORD: "/api/auth/forgot-password",
        RESET_PASSWORD: "/api/auth/reset-password"
    }
};
