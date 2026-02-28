import axiosInstance from "@/lib/axios";
import { authAxios } from "./auth.interceptor";

// Auth service using function closure pattern
export const createAuthService = () => {
  // Add token to request headers
  const setAuthToken = (token: string | null) => {
    if (token) {
      axiosInstance.defaults.headers.common["Authorization"] =
        `Bearer ${token}`;
    } else {
      delete axiosInstance.defaults.headers.common["Authorization"];
    }
  };

  return {
    // Register new staff member
    register: async (
      email: string,
      password: string,
      first_name: string,
      last_name: string,
      phone_number?: string,
    ) => {
      const response = await axiosInstance.post("/account/registration/", {
        email,
        password: password,
        password2: password,
        first_name: first_name,
        last_name: last_name,
        phone_number: phone_number,
      });
      return response.data;
    },

    // Login staff member
    login: async (email: string, password: string) => {
      const response = await axiosInstance.post("/account/login/", {
        email,
        password,
      });
      return response.data;
    },

    // Refresh access token
    refreshToken: async (refreshToken: string) => {
      const response = await axiosInstance.post("/account/token/refresh/", {
        refresh: refreshToken,
      });
      return response.data;
    },

    // Logout user
    logout: async () => {
      const response = await axiosInstance.post("/account/logout/");
      return response.data;
    },

    // Get current user
    getCurrentUser: async () => {
      const response = await axiosInstance.get("/account/me/");
      return response.data;
    },

    // Get user profile with full details
    getProfile: async () => {
      const response = await authAxios.get("/account/profile/");
      return response.data;
    },

    // Update user profile
    updateProfile: async (data: {
      first_name?: string;
      last_name?: string;
      gender?: string;
      state?: string;
      local_gov_area?: string;
      address?: string;
    }) => {
      const response = await authAxios.patch("/account/profile/", data);
      return response.data;
    },

    // Verify email with OTP
    verifyEmail: async (email: string, otp: string) => {
      const response = await axiosInstance.post("/account/verify-email-otp/", {
        email,
        otp_code: otp,
      });
      return response.data;
    },

    // Resend OTP to email
    resendOTP: async (email: string) => {
      const response = await axiosInstance.post("/account/resend-email-otp/", {
        email,
      });
      return response.data;
    },

    // Verify phone with OTP
    verifyPhone: async (phone_number: string, otp: string) => {
      const response = await axiosInstance.post("/account/verify-phone-otp/", {
        phone_number,
        otp_code: otp,
      });
      return response.data;
    },

    // Resend OTP to phone
    resendPhoneOTP: async (phone_number: string) => {
      const response = await axiosInstance.post("/account/send-phone-otp/", {
        phone_number,
      });
      return response.data;
    },

    // Set auth token in headers
    setAuthToken,

    // Get axios instance for custom requests
    getAxiosInstance: () => axiosInstance,
  };
};

export const authService = createAuthService();
