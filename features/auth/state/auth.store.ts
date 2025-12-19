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
}

type AuthStoreState = AuthState & AuthStoreActions;

const initialState: AuthState = {
  session: null,
  isLoading: false,
  error: null,
  isInitialized: false,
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
    }),
    {
      name: "auth-store", // localStorage key
      partialize: (state) => ({
        session: state.session,
        isInitialized: state.isInitialized,
      }), // Only persist session and isInitialized
    }
  )
);
