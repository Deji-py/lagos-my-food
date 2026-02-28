"use client";

import { useState, useRef, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  phoneVerificationSchema,
  phoneOTPSchema,
  type PhoneVerificationFormData,
  type PhoneOTPFormData,
} from "../validation/wallet.schema";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PhoneInput } from "@/components/ui/phone-input";
import { handleServerValidationErrors } from "@/lib/error-handler";
import { useAuthStore } from "@/features/auth/state/auth.store";
import {
  useProfile,
  useResendPhoneOTP,
  useVerifyPhone,
} from "@/features/auth/data/auth.hooks";

interface PhoneVerificationFormProps {
  onSuccess?: () => void;
  onSkip?: () => void;
}

export function PhoneVerificationForm({
  onSuccess,
  onSkip,
}: PhoneVerificationFormProps) {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [initialRequestCooldown, setInitialRequestCooldown] = useState(0);
  const otpInputsRef = useRef<(HTMLInputElement | null)[]>([]);

  // Fetch user profile with phone number
  const { data: profileData, isLoading: isLoadingProfile } = useProfile();

  console.log(profileData);

  // Get user's phone number from profile API response first, fallback to auth store
  const profilePhoneNumber = profileData?.data?.phone_number || "";
  const user = useAuthStore((state) => state.session?.user);
  const storedPhoneNumber = useAuthStore((state) => state.phoneNumber);
  const userPhoneNumber =
    profilePhoneNumber || user?.phone_number || storedPhoneNumber || "";

  const phoneForm = useForm<PhoneVerificationFormData>({
    resolver: zodResolver(phoneVerificationSchema),
    defaultValues: {
      phone_number: userPhoneNumber,
    },
  });

  const otpForm = useForm<PhoneOTPFormData>({
    resolver: zodResolver(phoneOTPSchema),
    defaultValues: {
      otp: "",
    },
  });

  const { mutate: requestOTP, isPending: isRequesting } = useResendPhoneOTP();
  const { mutate: verifyOTP, isPending: isVerifying } = useVerifyPhone();

  // Set phone number from profile/user data when it's available
  useEffect(() => {
    if (
      userPhoneNumber &&
      phoneForm.getValues("phone_number") !== userPhoneNumber
    ) {
      phoneForm.setValue("phone_number", userPhoneNumber);
    }
  }, [userPhoneNumber, phoneForm]);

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

  // 10-minute countdown timer for initial OTP request
  useEffect(() => {
    if (initialRequestCooldown > 0) {
      const timer = setTimeout(
        () => setInitialRequestCooldown(initialRequestCooldown - 1),
        1000,
      );
      return () => clearTimeout(timer);
    }
  }, [initialRequestCooldown]);

  const handlePhoneSubmit = (data: PhoneVerificationFormData) => {
    setPhoneNumber(data.phone_number);
    requestOTP(
      { phone_number: data.phone_number },
      {
        onSuccess: () => {
          setStep("otp");
          setInitialRequestCooldown(600); // 10 minutes = 600 seconds
          setResendCooldown(60);
          otpForm.reset();
        },
        onError: (error) => {
          handleServerValidationErrors(error, phoneForm.setError);
        },
      },
    );
  };

  const handleOTPInput = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number,
  ) => {
    const value = e.target.value;

    // Only allow digits
    if (!/^\d*$/.test(value)) return;

    // Update form value with full OTP
    const otpArray = otpForm.getValues("otp").split("");
    otpArray[index] = value.slice(-1); // Take only last digit
    otpForm.setValue("otp", otpArray.join(""));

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
      const otpArray = otpForm.getValues("otp").split("");
      otpArray[index] = "";
      otpForm.setValue("otp", otpArray.join(""));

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

  const onOTPSubmit = (data: PhoneOTPFormData) => {
    verifyOTP(
      { phone_number: phoneNumber, otp: data.otp },
      {
        onSuccess: () => {
          onSuccess?.();
        },
        onError: (error) => {
          handleServerValidationErrors(error, otpForm.setError);
        },
      },
    );
  };

  const handleResendOTP = () => {
    requestOTP(
      { phone_number: phoneNumber },
      {
        onSuccess: () => {
          setResendCooldown(60);
        },
      },
    );
  };

  if (step === "phone") {
    return (
      <div className="w-full max-w-md">
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-semibold text-foreground">
              Verify Phone Number
            </h2>
            <p className="text-sm text-muted-foreground">
              We'll send a verification code to your registered phone number
            </p>
          </div>

          <form
            onSubmit={phoneForm.handleSubmit(handlePhoneSubmit)}
            className="space-y-6"
          >
            <Controller
              control={phoneForm.control}
              name="phone_number"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="phone_number">Phone Number</FieldLabel>
                  <PhoneInput
                    {...field}
                    id="phone_number"
                    placeholder="Enter phone number"
                    disabled={true}
                    aria-invalid={fieldState.invalid}
                    defaultCountry="NG"
                    className={`opacity-75 cursor-not-allowed ${
                      isLoadingProfile ? "animate-pulse" : ""
                    }`}
                  />
                  <p className="text-xs text-muted-foreground mt-1.5">
                    {isLoadingProfile
                      ? "Loading phone number..."
                      : "This is your registered phone number. It cannot be changed."}
                  </p>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <div className="space-y-4">
              <Button
                type="submit"
                disabled={
                  isRequesting || isLoadingProfile || initialRequestCooldown > 0
                }
                className="w-full"
              >
                {isRequesting
                  ? "Sending OTP..."
                  : isLoadingProfile
                    ? "Loading..."
                    : initialRequestCooldown > 0
                      ? `Try again in ${Math.floor(initialRequestCooldown / 60)}:${String(initialRequestCooldown % 60).padStart(2, "0")}`
                      : "Send OTP"}
              </Button>
            </div>

            {onSkip && (
              <Button
                type="button"
                variant="secondary"
                onClick={onSkip}
                className="w-full mt-6"
              >
                Skip for Now
              </Button>
            )}
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-semibold text-foreground">
            Enter Verification Code
          </h2>
          <p className="text-sm text-muted-foreground">
            We've sent a 6-digit code to {phoneNumber}
          </p>
        </div>

        <form
          onSubmit={otpForm.handleSubmit(onOTPSubmit)}
          className="space-y-6"
        >
          <Controller
            control={otpForm.control}
            name="otp"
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
            disabled={isVerifying || otpForm.getValues("otp").length !== 6}
            className="w-full"
          >
            {isVerifying ? "Verifying..." : "Verify Phone"}
          </Button>
        </form>

        <div className="text-center space-y-3">
          <p className="text-sm text-muted-foreground">
            Didn't receive the code?
          </p>
          <Button
            variant="ghost"
            onClick={handleResendOTP}
            disabled={isRequesting || resendCooldown > 0}
            className="text-primary hover:text-primary/80"
          >
            {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend OTP"}
          </Button>

          {onSkip && (
            <div className="pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={onSkip}
                className="text-muted-foreground hover:text-foreground"
              >
                Logout
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
