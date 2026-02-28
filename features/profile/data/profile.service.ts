import { authAxios } from "@/features/auth/data/auth.interceptor";
import {
  UpdateProfileRequest,
  UpdateProfileResponse,
  ChangePasswordRequest,
  ChangePasswordResponse,
} from "./profile.types";

export const createProfileService = () => {
  return {
    // Update user profile
    updateProfile: async (
      payload: UpdateProfileRequest,
    ): Promise<UpdateProfileResponse> => {
      const response = await authAxios.patch("/account/profile/", payload);
      return response.data;
    },

    // Change password
    changePassword: async (
      payload: ChangePasswordRequest,
    ): Promise<ChangePasswordResponse> => {
      const response = await authAxios.post(
        "/account/change-password/",
        payload,
      );
      return response.data;
    },
  };
};

export const profileService = createProfileService();
