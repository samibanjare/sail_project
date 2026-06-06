import axiosInstance from "../utilities/axios_instance.js";
import { API_PATHS } from "../utilities/apiPaths.js";

const adminLogin = async (email, password) => {
  try {
    const response = await axiosInstance.post(
      API_PATHS.AUTH.LOGIN_ADMIN || "/api/auth/login-admin", 
      { email, password }
    );

    // Return consistent format like the regular login
    return {
      user: response.data.user,
      accessToken: response.data.accessToken,
      refreshToken: response.data.refreshToken || null // In case backend doesn't send it
    };
  } catch (error) {
    throw error.response?.data || { message: "Admin login failed" };
  }
};

const login = async (email, password) => {
  try {
    const response = await axiosInstance.post(API_PATHS.AUTH.LOGIN, { 
      email, 
      password 
    });

    return {
      user: response.data.user,
      accessToken: response.data.accessToken,
      refreshToken: response.data.refreshToken
    };
  } catch (error) {
    throw error.response?.data || { message: "Login failed" };
  }
};

const register = async (username, email, password, terms) => {
  try {
    const response = await axiosInstance.post(API_PATHS.AUTH.REGISTER, {
      username,
      email,
      password,
      terms,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "An unknown error occurred" };
  }
};

const getProfile = async () => {
  try {
    const response = await axiosInstance.get(API_PATHS.AUTH.GET_PROFILE);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "An unknown error occurred" };
  }
};

const updateProfile = async (userData) => {
  try {
    const response = await axiosInstance.put(API_PATHS.AUTH.UPDATE_PROFILE, userData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "An unknown error occurred" };
  }
};

const changePassword = async (passwords) => {
  try {
    const response = await axiosInstance.post(API_PATHS.AUTH.CHANGE_PASSWORD, passwords);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "An unknown error occurred" };
  }
};

const verifyEmail = async (token) => {
  try {
    const response = await axiosInstance.get(
      `${API_PATHS.AUTH.VERIFY_EMAIL}/${token}`
    );

    return response.data;
  } catch (error) {
    throw error.response?.data || {
      message: "Email verification failed",
    };
  }
};

const resendVerificationEmail = async (email) => {
  try {
    const response = await axiosInstance.post(API_PATHS.AUTH.RESEND_VERIFICATION, { email });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Resend verification email failed" };
  } 
};

const authService = {
  login,
  adminLogin,
  register,
  verifyEmail,
  resendVerificationEmail,
  getProfile,
  updateProfile,
  changePassword
};

export default authService;