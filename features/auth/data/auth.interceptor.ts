/* eslint-disable @typescript-eslint/no-explicit-any */
import axios, { AxiosInstance } from "axios";
import { useAuthStore } from "../state/auth.store";
import { isTokenExpiringSoon } from "@/lib/jwt-utils";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://lagos-my-food.onrender.com/api/v1";

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: any) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: any | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  isRefreshing = false;
  failedQueue = [];
};

// Create authenticated axios instance
const createAuthenticatedAxiosInstance = (): AxiosInstance => {
  const instance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      "Content-Type": "application/json",
    },
  });

  // Request interceptor - add bearer token
  instance.interceptors.request.use(
    (config) => {
      const state = useAuthStore.getState();
      const token = state.session?.access;

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    },
    (error) => Promise.reject(error),
  );

  // Response interceptor - handle 401 and refresh token
  instance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config as any;

      if (error.response?.status === 401 && !originalRequest._retry) {
        // Check if this is the refresh token endpoint itself failing
        if (originalRequest.url?.includes("/token/refresh/")) {
          console.error("🔴 Refresh token is invalid or expired");
          const state = useAuthStore.getState();
          state.clearSession();
          isRefreshing = false;
          failedQueue = [];
          return Promise.reject(error);
        }

        if (isRefreshing) {
          // Add to queue to retry after refresh completes
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then((token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return instance(originalRequest);
            })
            .catch((err) => Promise.reject(err));
        }

        originalRequest._retry = true;
        isRefreshing = true;

        const state = useAuthStore.getState();

        if (!state.session?.refresh) {
          console.error("🔴 No refresh token available");
          state.clearSession();
          processQueue(error, null);
          return Promise.reject(error);
        }

        // Check if refresh token itself is expired
        if (isTokenExpiringSoon(state.session.refresh, 0)) {
          console.error("🔴 Refresh token has expired");
          state.clearSession();
          processQueue(error, null);
          return Promise.reject(error);
        }

        try {
          console.log(
            "🔄 Attempting to refresh access token via interceptor...",
          );
          const response = await axios.post(
            `${API_BASE_URL}/account/token/refresh/`,
            { refresh: state.session.refresh },
          );

          const { access } = response.data;
          state.updateAccessToken(access);

          originalRequest.headers.Authorization = `Bearer ${access}`;
          processQueue(null, access);

          console.log("✅ Token refreshed successfully via interceptor");
          return instance(originalRequest);
        } catch (err: any) {
          console.error(
            "❌ Failed to refresh token via interceptor:",
            err.message,
          );
          state.clearSession();
          processQueue(err, null);
          return Promise.reject(err);
        }
      }

      return Promise.reject(error);
    },
  );

  return instance;
};

// Singleton instance
export const authAxios = createAuthenticatedAxiosInstance();
