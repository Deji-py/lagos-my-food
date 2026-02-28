"use client";

import { useState, useRef, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  emailOTPSchema,
  type EmailOTPFormData,
} from "../validation/auth.schema";
import { useVerifyEmail, useResendOTP } from "../data/auth.hooks";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { handleServerValidationErrors } from "@/lib/error-handler";

interface EmailOTPFormProps {
  email: string;
  onSuccess?: () => void;
}

export function EmailOTPForm({ email, onSuccess }: EmailOTPFormProps) {
  const [resendCooldown, setResendCooldown] = useState(0);
  const otpInputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const form = useForm<EmailOTPFormData>({
    resolver: zodResolver(emailOTPSchema),
    defaultValues: {
      otp: "",
    },
  });

  const { mutate: verifyEmail, isPending: isVerifying } = useVerifyEmail();
  const { mutate: resendOTP, isPending: isResending } = useResendOTP();

  const otp = form.watch("otp");

  // Cooldown timer for resend button
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(
        () => setResendCooldown(resendCooldown - 1),
        1000,
      );
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleOTPInput = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number,
  ) => {
    const value = e.target.value;

    // Only allow digits
    if (!/^\d*$/.test(value)) return;

    // Update form value with full OTP
    const otpArray = form.getValues("otp").split("");
    otpArray[index] = value.slice(-1); // Take only last digit
    form.setValue("otp", otpArray.join(""));

    // Move to next field if digit entered
    if (value && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number,
  ) => {
    // Handle backspace
    if (e.key === "Backspace") {
      const otpArray = form.getValues("otp").split("");
      otpArray[index] = "";
      form.setValue("otp", otpArray.join(""));

      if (index > 0) {
        otpInputsRef.current[index - 1]?.focus();
      }
    }

    // Handle arrow keys
    if (e.key === "ArrowLeft" && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
    if (e.key === "ArrowRight" && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const onSubmit = (data: EmailOTPFormData) => {
    verifyEmail(
      { email, otp: data.otp },
      {
        onSuccess: () => {
          onSuccess?.();
        },
        onError: (error) => {
          handleServerValidationErrors(error, form.setError);
        },
      },
    );
  };

  const handleResendOTP = () => {
    resendOTP(
      { email },
      {
        onSuccess: () => {
          setResendCooldown(60);
        },
      },
    );
  };

  // Mask email for display
  const maskEmail = (emailAddr: string) => {
    const [localPart, domain] = emailAddr.split("@");
    const maskedLocal =
      localPart.charAt(0) +
      "*".repeat(Math.max(0, localPart.length - 2)) +
      localPart.charAt(localPart.length - 1);
    return `${maskedLocal}@${domain}`;
  };

  return (
    <div className="w-full max-w-md">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-semibold text-foreground">
            Verify Your Email
          </h2>
          <p className="text-sm text-muted-foreground">
            We've sent a 6-digit code to {maskEmail(email)}
          </p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Controller
            name="otp"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <div className="flex justify-center gap-2">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <Input
                      key={index}
                      ref={(el) => {
                        otpInputsRef.current[index] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      placeholder="0"
                      value={field.value[index] || ""}
                      onChange={(e) => handleOTPInput(e, index)}
                      onKeyDown={(e) => handleKeyDown(e, index)}
                      className="h-12 w-12 text-center text-lg font-semibold border-2 rounded-lg focus:border-primary focus:ring-0"
                      disabled={isVerifying}
                      aria-invalid={fieldState.invalid}
                    />
                  ))}
                </div>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Button
            type="submit"
            disabled={isVerifying || otp.length < 6}
            className="w-full"
          >
            {isVerifying ? "Verifying..." : "Verify Email"}
          </Button>
        </form>

        <div className="text-center space-y-3">
          <p className="text-sm text-muted-foreground">
            Didn't receive the code?
          </p>
          <Button
            variant="ghost"
            onClick={handleResendOTP}
            disabled={isResending || resendCooldown > 0}
            className="text-primary hover:text-primary/80"
          >
            {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend OTP"}
          </Button>
        </div>

        <div className="text-center">
          <a href="/signup" className="text-sm text-primary hover:underline">
            ← Back to signup
          </a>
        </div>
      </div>
    </div>
  );
}
