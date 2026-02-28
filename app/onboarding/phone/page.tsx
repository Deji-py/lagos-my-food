"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useRouteGuard } from "@/hooks/use-route-guard";
import { OnboardingStepper } from "@/components/onboarding/onboarding-stepper";
import { PhoneVerificationForm } from "@/features/wallet/ui/phone-verification-form";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { useLogout } from "@/features/auth/data/auth.hooks";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const STEPS = [
  { number: 1, title: "Phone Verification", completed: false },
  { number: 2, title: "Wallet Setup", completed: false },
  { number: 3, title: "Location", completed: false },
];

export default function PhoneVerificationPage() {
  const isInitialized = useAuthStore((state) => state.isInitialized);
  useRouteGuard({ type: "onboarding" });
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  // Show loading state while store is hydrating
  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]" />
      </div>
    );
  }

  const handleSuccess = () => {
    setIsLoading(true);
    // Mark phone as verified and redirect to wallet setup
    useAuthStore.setState({ phoneVerified: true });
    router.push("/onboarding/wallet");
  };

  const handleSkip = () => {
    setIsLoading(true);

    router.push("/onboarding/location");
  };

  const handleLogout = () => {
    setShowLogoutDialog(true);
  };

  const handleConfirmLogout = () => {
    setIsLoading(true);
    setShowLogoutDialog(false);
    logout(undefined, {
      onSuccess: () => {
        router.push("/login");
      },
    });
  };

  const handleBack = () => {
    router.push("/signup");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <OnboardingStepper
        currentStep={1}
        steps={STEPS}
        onBack={handleBack}
        onLogout={handleLogout}
        isLoading={isLoading}
      />

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <PhoneVerificationForm onSuccess={handleSuccess} onSkip={handleSkip} />
      </main>

      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Logout?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to logout? You'll need to log back in to
              continue your onboarding.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmLogout}
              disabled={isLoggingOut}
            >
              {isLoggingOut ? "Logging out..." : "Logout"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
