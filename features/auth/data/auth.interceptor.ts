/* eslint-disable @typescript-eslint/no-explicit-any */
import axios, { AxiosInstance } from "axios";
import { useAuthStore } from "../state/auth.store";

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
    (error) => Promise.reject(error)
  );

  // Response interceptor - handle 401 and refresh token
  instance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config as any;

      if (error.response?.status === 401 && !originalRequest._retry) {
        if (isRefreshing) {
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
          state.clearSession();
          processQueue(error, null);
          return Promise.reject(error);
        }

        try {
          const response = await axios.post(
            `${API_BASE_URL}/account/token/refresh/`,
            { refresh: state.session.refresh }
          );

          const { access } = response.data;
          state.updateAccessToken(access);

          originalRequest.headers.Authorization = `Bearer ${access}`;
          processQueue(null, access);

          return instance(originalRequest);
        } catch (err) {
          state.clearSession();
          processQueue(err, null);
          return Promise.reject(err);
        }
      }

      return Promise.reject(error);
    }
  );

  return instance;
};

// Singleton instance
export const authAxios = createAuthenticatedAxiosInstance();
