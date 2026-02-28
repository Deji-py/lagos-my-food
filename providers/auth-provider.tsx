"use client";

import { useEffect, useRef } from "react";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { authService } from "@/features/auth/data/auth.service";
import { getTimeUntilRefresh, isTokenExpiringSoon } from "@/lib/jwt-utils";

/**
 * AuthProvider component that automatically refreshes access tokens before they expire
 * Place this in your app layout to enable automatic token refresh
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const session = useAuthStore((state) => state.session);
  const updateAccessToken = useAuthStore((state) => state.updateAccessToken);
  const clearSession = useAuthStore((state) => state.clearSession);
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isRefreshingRef = useRef(false);

  const refreshToken = async () => {
    // Prevent multiple simultaneous refreshes
    if (isRefreshingRef.current) {
      return;
    }

    const currentSession = useAuthStore.getState().session;
    if (!currentSession?.refresh) {
      console.warn("No refresh token available");
      return;
    }

    try {
      isRefreshingRef.current = true;
      console.log("🔄 Refreshing access token...");

      const response = await authService.refreshToken(currentSession.refresh);

      if (response?.access) {
        updateAccessToken(response.access);
        authService.setAuthToken(response.access);
        console.log("✅ Access token refreshed successfully");

        // Schedule next refresh
        scheduleTokenRefresh(response.access);
      }
    } catch (error) {
      console.error("❌ Failed to refresh token:", error);
      // If refresh fails, clear session to force re-login
      clearSession();
      authService.setAuthToken(null);
    } finally {
      isRefreshingRef.current = false;
    }
  };

  const scheduleTokenRefresh = (accessToken: string) => {
    // Clear existing timer
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }

    // Calculate time until token needs refresh (5 minutes before expiration)
    const timeUntilRefresh = getTimeUntilRefresh(accessToken, 5);

    if (timeUntilRefresh === null) {
      console.warn("⚠️ Unable to schedule token refresh - invalid token");
      return;
    }

    if (timeUntilRefresh <= 0) {
      // Token is already expiring soon, refresh immediately
      console.log("⏰ Token expiring soon, refreshing immediately");
      refreshToken();
    } else {
      // Schedule refresh for later
      const minutes = Math.floor(timeUntilRefresh / 60000);
      const seconds = Math.floor((timeUntilRefresh % 60000) / 1000);
      console.log(`⏱️ Token refresh scheduled in ${minutes}m ${seconds}s`);

      refreshTimerRef.current = setTimeout(() => {
        refreshToken();
      }, timeUntilRefresh);
    }
  };

  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") {
      return;
    }

    // If we have a session with an access token, schedule refresh
    if (session?.access) {
      // Check if token is already expiring
      if (isTokenExpiringSoon(session.access, 5)) {
        console.log(
          "🚨 Access token expiring soon on mount, refreshing immediately",
        );
        refreshToken();
      } else {
        // Schedule proactive refresh
        scheduleTokenRefresh(session.access);
      }
    }

    // Cleanup timer on unmount
    return () => {
      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
    };
  }, [session?.access]); // Re-run when access token changes

  // Also refresh on visibility change if token is expiring
  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        const currentSession = useAuthStore.getState().session;

        if (
          currentSession?.access &&
          isTokenExpiringSoon(currentSession.access, 5)
        ) {
          console.log(
            "👀 Page became visible and token is expiring, refreshing...",
          );
          refreshToken();
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return <>{children}</>;
}
