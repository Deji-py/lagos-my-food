/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { toast } from "sonner";
import { useAuthStore } from "../state/auth.store";
import { authService } from "./auth.service";
import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from "./auth.type";
import { useMutation, useQuery } from "@tanstack/react-query";

// Login hook
export const useLogin = () => {
  const setSession = useAuthStore((state) => state.setSession);
  const setError = useAuthStore((state) => state.setError);

  return useMutation({
    mutationFn: async (credentials: LoginRequest) => {
      const response = await authService.login(
        credentials.email,
        credentials.password
      );
      return response as LoginResponse;
    },
    onSuccess: (data: LoginResponse) => {
      const session = {
        user: data.user,
        access: data.access,
        refresh: data.refresh,
      };

      // Set token in axios headers
      authService.setAuthToken(data.access);

      // Update zustand store (persisted)
      setSession(session);
      setError(null);

      toast.success("Logged in successfully");
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.response?.data?.non_field_errors?.[0] ||
        "Login failed";
      setError(message);
      toast.error(message);
    },
  });
};

// Register hook
export const useRegister = () => {
  const setSession = useAuthStore((state) => state.setSession);
  const setError = useAuthStore((state) => state.setError);

  return useMutation({
    mutationFn: async (credentials: RegisterRequest) => {
      const response = await authService.register(
        credentials.email,
        credentials.password,
        credentials.first_name,
        credentials.last_name,
        credentials.phone_number
      );
      return response as RegisterResponse;
    },
    onSuccess: (data) => {
      const session = {
        user: data.user,
        access: data.access,
        refresh: data.refresh,
      };

      authService.setAuthToken(data.access);
      setSession(session);
      setError(null);

      toast.success("Account created successfully");
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        "Registration failed";
      setError(message);
      toast.error(message);
    },
  });
};

// Logout hook
export const useLogout = () => {
  const clearSession = useAuthStore((state) => state.clearSession);

  return useMutation({
    mutationFn: async () => {
      await authService.logout();
    },
    onSuccess: () => {
      authService.setAuthToken(null);
      clearSession();
      toast.success("Logged out successfully");
    },
    onError: (error: any) => {
      // const message =
      //   error?.response?.data?.message ||
      //   error?.response?.data?.detail ||
      //   "Logout failed";
      // toast.error(message);
      // Clear session anyway
      clearSession();
      authService.setAuthToken(null);
    },
  });
};

// Refresh token hook
export const useRefreshToken = () => {
  const updateAccessToken = useAuthStore((state) => state.updateAccessToken);
  const session = useAuthStore((state) => state.session);

  return useMutation({
    mutationFn: async () => {
      if (!session?.refresh) throw new Error("No refresh token");
      const response = await authService.refreshToken(session.refresh);
      return response;
    },
    onSuccess: (data) => {
      authService.setAuthToken(data.access);
      updateAccessToken(data.access);
    },
    onError: () => {
      // If refresh fails, clear session
      useAuthStore.getState().clearSession();
      authService.setAuthToken(null);
    },
  });
};

// Get current user hook
export const useCurrentUser = () => {
  const session = useAuthStore((state) => state.session);

  return useQuery({
    queryKey: ["currentUser"],
    queryFn: () => authService.getCurrentUser(),
    enabled: !!session?.access,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
