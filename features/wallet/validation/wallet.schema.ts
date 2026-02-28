import { z } from "zod";

export const phoneVerificationSchema = z.object({
  phone_number: z
    .string()
    .regex(
      /^\+234[0-9]{10}$/,
      "Phone number must start with +234 and contain 10 digits after it (13 digits total)",
    ),
});

export const phoneOTPSchema = z.object({
  otp: z
    .string()
    .length(6, { message: "OTP must be 6 digits" })
    .regex(/^[0-9]{6}$/, { message: "OTP must contain only digits" }),
});

export type PhoneVerificationFormData = z.infer<typeof phoneVerificationSchema>;
export type PhoneOTPFormData = z.infer<typeof phoneOTPSchema>;
