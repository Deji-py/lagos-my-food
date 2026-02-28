"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AuthSession, AuthState } from "../data/auth.type";

interface AuthStoreActions {
  setSession: (session: AuthSession) => void;
  clearSession: () => void;
  setError: (error: string | null) => void;
  updateAccessToken: (token: string) => void;
  setIsInitialized: (initialized: boolean) => void;
  getAccessToken: () => string | null;
  getRefreshToken: () => string | null;
  setOnboardingComplete: (complete: boolean) => void;
  setEmailVerified: (verified: boolean) => void;
  setPhoneVerified: (verified: boolean) => void;
  setPhoneNumber: (phoneNumber: string) => void;
  getPhoneNumber: () => string | null;
  setSelectedDepotId: (depotId: string) => void;
  getSelectedDepotId: () => string | null;
}

type AuthStoreState = AuthState & AuthStoreActions;

const initialState: AuthState = {
  session: null,
  isLoading: false,
  error: null,
  isInitialized: false,
  onboardingComplete: false,
  emailVerified: false,
  phoneVerified: false,
  phoneNumber: null,
  selectedDepotId: null,
};

export const useAuthStore = create<AuthStoreState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setSession: (session: AuthSession) =>
        set({
          session,
          error: null,
          isLoading: false,
        }),

      clearSession: () =>
        set({
          session: null,
          error: null,
          isLoading: false,
          emailVerified: false,
          phoneVerified: false,
          onboardingComplete: false,
        }),

      setError: (error: string | null) =>
        set({
          error,
          isLoading: false,
        }),

      updateAccessToken: (token: string) =>
        set((state) => ({
          session: state.session
            ? {
                ...state.session,
                access: token,
              }
            : null,
        })),

      setIsInitialized: (initialized: boolean) =>
        set({
          isInitialized: initialized,
        }),

      getAccessToken: () => {
        const state = get();
        return state.session?.access || null;
      },

      getRefreshToken: () => {
        const state = get();
        return state.session?.refresh || null;
      },

      setOnboardingComplete: (complete: boolean) =>
        set({
          onboardingComplete: complete,
        }),

      setEmailVerified: (verified: boolean) =>
        set({
          emailVerified: verified,
        }),

      setPhoneVerified: (verified: boolean) =>
        set({
          phoneVerified: verified,
        }),

      setPhoneNumber: (phoneNumber: string) =>
        set({
          phoneNumber: phoneNumber || null,
        }),

      getPhoneNumber: () => {
        const state = get();
        return state.phoneNumber || null;
      },

      setSelectedDepotId: (depotId: string) =>
        set({
          selectedDepotId: depotId || null,
        }),

      getSelectedDepotId: () => {
        const state = get();
        return state.selectedDepotId || null;
      },
    }),
    {
      name: "auth-store", // localStorage key
      partialize: (state) => ({
        session: state.session,
        isInitialized: state.isInitialized,
        onboardingComplete: state.onboardingComplete,
        emailVerified: state.emailVerified,
        phoneVerified: state.phoneVerified,
        phoneNumber: state.phoneNumber,
        selectedDepotId: state.selectedDepotId,
      }), // Only persist necessary auth state
      onRehydrateStorage: () => (state) => {
        // Mark store as initialized after hydration
        state?.setIsInitialized(true);
      },
    },
  ),
);
