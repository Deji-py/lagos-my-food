import axiosInstance from "@/lib/axios";

// Auth service using function closure pattern
export const createAuthService = () => {
  // Add token to request headers
  const setAuthToken = (token: string | null) => {
    if (token) {
      axiosInstance.defaults.headers.common[
        "Authorization"
      ] = `Bearer ${token}`;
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
      phone_number?: string
    ) => {
      const response = await axiosInstance.post(
        "/account/staff-registration/",
        {
          email,
          password: password,
          password2: password,
          first_name: first_name,
          last_name: last_name,
          phone_number: phone_number,
        }
      );
      return response.data;
    },

    // Login staff member
    login: async (email: string, password: string) => {
      const response = await axiosInstance.post("/account/staff-login/", {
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

    // Set auth token in headers
    setAuthToken,

    // Get axios instance for custom requests
    getAxiosInstance: () => axiosInstance,
  };
};

export const authService = createAuthService();
