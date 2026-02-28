"use client";

import { ReactNode } from "react";
import { useRouteGuard } from "@/hooks/use-route-guard";
import { useAuthStore } from "@/features/auth/state/auth.store";

export default function OnboardingLayout({
  children,
}: {
  children: ReactNode;
}) {
  const isInitialized = useAuthStore((state) => state.isInitialized);
  useRouteGuard({ type: "onboarding" });

  // Show loading state while store is hydrating
  if (!isInitialized) {
    return (
      <div className="flex h-screen w-screen flex-col justify-center items-center">
        <div className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]" />
      </div>
    );
  }

  return <div className="min-h-screen bg-background">{children}</div>;
}
