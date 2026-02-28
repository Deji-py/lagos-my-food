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
  VerifyEmailRequest,
  ResendOTPRequest,
} from "./auth.type";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getErrorMessage } from "@/lib/error-handler";
import { useCartStore } from "@/features/cart/state/cart.store";

// Login hook
export const useLogin = () => {
  const setSession = useAuthStore((state) => state.setSession);
  const setPhoneNumber = useAuthStore((state) => state.setPhoneNumber);
  const setPhoneVerified = useAuthStore((state) => state.setPhoneVerified);
  const setEmailVerified = useAuthStore((state) => state.setEmailVerified);
  const setError = useAuthStore((state) => state.setError);

  return useMutation({
    mutationFn: async (credentials: LoginRequest) => {
      const response = await authService.login(
        credentials.email,
        credentials.password,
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

      // Set phone number in store
      if (data.user.phone_number) {
        setPhoneNumber(data.user.phone_number);
      }

      // Mark email as verified for existing users
      setEmailVerified(true);

      // Set phone verified status if available from the API
      if (data.user.is_phone_verified) {
        setPhoneVerified(true);
      }

      setError(null);

      toast.success("Logged in successfully");
    },
    onError: (error: any) => {
      const message = getErrorMessage(error, "Login failed");
      setError(message);
      // Only show toast for non-field errors
      if (!error?.response?.data?.errors) {
        toast.error(message);
      }
    },
  });
};

// Register hook
export const useRegister = () => {
  const setSession = useAuthStore((state) => state.setSession);
  const setPhoneNumber = useAuthStore((state) => state.setPhoneNumber);
  const setError = useAuthStore((state) => state.setError);

  return useMutation({
    mutationFn: async (credentials: RegisterRequest) => {
      const response = await authService.register(
        credentials.email,
        credentials.password,
        credentials.first_name,
        credentials.last_name,
        credentials.phone_number,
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

      // Set phone number in store
      if (data.user.phone_number) {
        setPhoneNumber(data.user.phone_number);
      }

      setError(null);

      toast.success("Account created successfully");
    },
    onError: (error: any) => {
      const message = getErrorMessage(error, "Registration failed");
      setError(message);
      // Only show toast for non-field errors (field errors handled by form)
      if (!error?.response?.data?.errors) {
        toast.error(message);
      }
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
      // Clear cart store on logout
      useCartStore.getState().clearCart();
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
      // Clear cart store on logout even if error
      useCartStore.getState().clearCart();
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
      // Clear cart store when session expires
      useCartStore.getState().clearCart();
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

// Verify email with OTP hook
export const useVerifyEmail = () => {
  return useMutation({
    mutationFn: async (data: VerifyEmailRequest) => {
      const response = await authService.verifyEmail(data.email, data.otp);
      return response;
    },
    onSuccess: () => {
      toast.success("Email verified successfully");
    },
    onError: (error: any) => {
      const message = getErrorMessage(error, "Email verification failed");
      toast.error(message);
    },
  });
};

// Resend OTP hook
export const useResendOTP = () => {
  return useMutation({
    mutationFn: async (data: ResendOTPRequest) => {
      const response = await authService.resendOTP(data.email);
      return response;
    },
    onSuccess: () => {
      toast.info("OTP sent to your email");
    },
    onError: (error: any) => {
      const message = getErrorMessage(error, "Failed to resend OTP");
      toast.error(message);
    },
  });
};

// Verify phone with OTP hook
export const useVerifyPhone = () => {
  const setPhoneVerified = useAuthStore((state) => state.setPhoneVerified);

  return useMutation({
    mutationFn: async (data: { phone_number: string; otp: string }) => {
      const response = await authService.verifyPhone(
        data.phone_number,
        data.otp,
      );
      return response;
    },
    onSuccess: () => {
      setPhoneVerified(true);
      toast.success("Phone verified successfully");
    },
    onError: (error: any) => {
      const message = getErrorMessage(error, "Phone verification failed");
      if (!error?.response?.data?.errors) {
        toast.error(message);
      }
    },
  });
};

// Resend phone OTP hook
export const useResendPhoneOTP = () => {
  return useMutation({
    mutationFn: async (data: { phone_number: string }) => {
      const response = await authService.resendPhoneOTP(data.phone_number);
      return response;
    },
    onSuccess: () => {
      toast.info("OTP sent to your phone");
    },
    onError: (error: any) => {
      const message = getErrorMessage(error, "Failed to resend OTP");
      toast.error(message);
    },
  });
};

// Get user profile hook
export const useProfile = () => {
  const session = useAuthStore((state) => state.session);

  return useQuery({
    queryKey: ["profile"],
    queryFn: () => authService.getProfile(),
    enabled: !!session?.access,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Update user profile hook
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      first_name?: string;
      last_name?: string;
      gender?: string;
      state?: string;
      local_gov_area?: string;
      address?: string;
    }) => {
      const response = await authService.updateProfile(data);
      return response;
    },
    onSuccess: () => {
      toast.success("Profile updated successfully");
      // Invalidate profile query to refetch updated data
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (error: any) => {
      const message = getErrorMessage(error, "Failed to update profile");
      toast.error(message);
    },
  });
};
