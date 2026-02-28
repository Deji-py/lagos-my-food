"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/features/auth/state/auth.store";

type RouteGuardType = "public" | "onboarding";

interface RouteGuardOptions {
  type: RouteGuardType;
}

/**
 * Hook to guard routes based on authentication status and onboarding completion
 *
 * Types:
 * - "public": Available to unauthenticated users (login, signup, etc.)
 * - "onboarding": Requires authentication but not completed onboarding
 */
export function useRouteGuard({ type }: RouteGuardOptions) {
  const router = useRouter();
  const session = useAuthStore((state) => state.session);
  const onboardingComplete = useAuthStore((state) => state.onboardingComplete);
  const emailVerified = useAuthStore((state) => state.emailVerified);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  useEffect(() => {
    // Wait for store to initialize
    if (!isInitialized) return;

    const isAuthenticated = !!session;

    if (type === "public") {
      // If already authenticated, check onboarding status
      if (isAuthenticated) {
        if (onboardingComplete) {
          // Onboarding complete → redirect to home
          router.push("/");
        } else {
          // Onboarding incomplete → redirect to onboarding
          router.push("/onboarding/phone");
        }
      }
    } else if (type === "onboarding") {
      // Require authentication and email verification, but allow skipping phone/location
      if (!isAuthenticated) {
        router.push("/login");
      } else if (!emailVerified) {
        // If email not verified, redirect back to signup
        router.push("/signup");
      } else if (onboardingComplete) {
        // Already completed everything → go home
        router.push("/");
      }
      // If email verified, allow access to onboarding regardless of phone or onboarding status
    }
  }, [session, onboardingComplete, emailVerified, isInitialized, type, router]);
}
