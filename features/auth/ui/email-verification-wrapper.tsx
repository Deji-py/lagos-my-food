"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { EmailOTPForm } from "./email-otp-form";
import { useAuthStore } from "../state/auth.store";

interface EmailVerificationWrapperProps {
  email: string;
}

export function EmailVerificationWrapper({
  email,
}: EmailVerificationWrapperProps) {
  const router = useRouter();
  const session = useAuthStore((state) => state.session);
  const setPhoneNumber = useAuthStore((state) => state.setPhoneNumber);
  const setEmailVerified = useAuthStore((state) => state.setEmailVerified);
  const clearSession = useAuthStore((state) => state.clearSession);

  // Save phone number from user session to store when available
  useEffect(() => {
    if (session?.user?.phone_number) {
      setPhoneNumber(session.user.phone_number);
    }
  }, [session?.user?.phone_number, setPhoneNumber]);

  const handleSuccess = () => {
    // Mark email as verified
    setEmailVerified(true);
    // Clear the signup session so user must login fresh
    clearSession();
    // Redirect to login after successful email verification
    router.push("/login");
  };

  return <EmailOTPForm email={email} onSuccess={handleSuccess} />;
}
