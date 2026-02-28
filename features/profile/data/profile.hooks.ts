"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { profileService } from "./profile.service";
import { UpdateProfileRequest, ChangePasswordRequest } from "./profile.types";

// Update user profile
export const useUpdateProfile = () => {
  return useMutation({
    mutationFn: (payload: UpdateProfileRequest) =>
      profileService.updateProfile(payload),
    onSuccess: (response) => {
      toast.success(response.message || "Profile updated successfully");
    },
    onError: (error: any) => {
      const serverError = error?.response?.data;
      if (serverError?.errors) {
        // Show errors from the errors object
        Object.entries(serverError.errors).forEach(
          ([field, messages]: [string, any]) => {
            if (Array.isArray(messages) && messages.length > 0) {
              toast.error(`${messages[0]}`);
            }
          },
        );
      } else {
        const message =
          error?.response?.data?.message ||
          error?.message ||
          "Failed to update profile";
        toast.error(message);
      }
    },
  });
};

// Change password
export const useChangePassword = () => {
  return useMutation({
    mutationFn: (payload: ChangePasswordRequest) =>
      profileService.changePassword(payload),
    onSuccess: (response) => {
      toast.success(response.message || "Password changed successfully");
    },
    onError: (error: any) => {
      const serverError = error?.response?.data;
      if (serverError?.errors) {
        // Show errors from the errors object
        Object.entries(serverError.errors).forEach(
          ([field, messages]: [string, any]) => {
            if (Array.isArray(messages) && messages.length > 0) {
              toast.error(`${messages[0]}`);
            }
          },
        );
      } else {
        const message =
          error?.response?.data?.message ||
          error?.message ||
          "Failed to change password";
        toast.error(message);
      }
    },
  });
};
