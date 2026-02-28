"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * NProgress implementation without external library
 * Provides smooth loading bar during route transitions
 */
class RouteProgressBar {
  private progressBar: HTMLElement | null = null;
  private timeout: NodeJS.Timeout | null = null;

  constructor() {
    this.createProgressBar();
  }

  private createProgressBar() {
    if (typeof window === "undefined") return;

    // Check if already exists
    const existing = document.getElementById("route-progress-bar");
    if (existing) {
      this.progressBar = existing;
      return;
    }

    const bar = document.createElement("div");
    bar.id = "route-progress-bar";
    bar.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      height: 3px;
      background: linear-gradient(to right, #3b82f6, #10b981, #f59e0b);
      width: 0%;
      z-index: 9999;
      transition: width 300ms ease, opacity 300ms ease;
      opacity: 0;
      
    `;
    document.body.appendChild(bar);
    this.progressBar = bar;
  }

  start() {
    if (!this.progressBar) return;

    // Clear existing timeout
    if (this.timeout) clearTimeout(this.timeout);

    this.progressBar.style.opacity = "1";
    this.progressBar.style.width = "40%";

    // Gradually increase progress
    this.timeout = setTimeout(() => {
      if (this.progressBar) {
        this.progressBar.style.width = "70%";
      }
    }, 500);
  }

  complete() {
    if (!this.progressBar) return;

    if (this.timeout) clearTimeout(this.timeout);

    this.progressBar.style.width = "100%";

    // Hide after complete
    setTimeout(() => {
      if (this.progressBar) {
        this.progressBar.style.opacity = "0";
        this.progressBar.style.width = "0%";
      }
    }, 300);
  }
}

const progressBar = new RouteProgressBar();

/**
 * RouteProgressProvider component to track route changes
 * Place this in your app layout to enable route progress bar
 */
export function RouteProgressProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Intercept route changes
    const handleStart = () => {
      progressBar.start();
    };

    const handleComplete = () => {
      progressBar.complete();
    };

    // Use popstate for browser back/forward
    window.addEventListener("popstate", handleStart);

    // Unfortunately Next.js doesn't provide a direct way to hook into route changes
    // We'll use a combination of approaches
    const originalPush = window.history.pushState;
    const originalReplace = window.history.replaceState;

    window.history.pushState = function (...args) {
      handleStart();
      const result = originalPush.apply(this, args);
      // Complete after a short delay
      setTimeout(handleComplete, 1000);
      return result;
    };

    window.history.replaceState = function (...args) {
      handleStart();
      const result = originalReplace.apply(this, args);
      setTimeout(handleComplete, 1000);
      return result;
    };

    // Listen for visibility changes (back from another tab)
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        handleComplete();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("popstate", handleStart);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.history.pushState = originalPush;
      window.history.replaceState = originalReplace;
    };
  }, [router]);

  return <>{children}</>;
}
