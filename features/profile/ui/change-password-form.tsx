"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useChangePassword } from "../data/profile.hooks";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import PasswordInput from "@/components/ui/password-input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2 } from "lucide-react";

const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, "Current password is required"),
    new_password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        "Password must contain uppercase, lowercase, number and special character",
      ),
    new_password2: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.new_password === data.new_password2, {
    message: "Passwords do not match",
    path: ["new_password2"],
  });

type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;

export function ChangePasswordForm() {
  const { mutate: changePassword, isPending } = useChangePassword();
  const [showForm, setShowForm] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = (data: ChangePasswordFormData) => {
    changePassword(data, {
      onSuccess: () => {
        reset();
        setShowForm(false);
      },
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Change Password</CardTitle>
        <CardDescription>
          Update your account password to keep your account secure
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!showForm ? (
          <Button onClick={() => setShowForm(true)} variant="outline">
            Change Password
          </Button>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4 max-w-md"
          >
            <Field>
              <label htmlFor="current_password" className="text-sm font-medium">
                Current Password
              </label>
              <PasswordInput
                id="current_password"
                placeholder="Enter your current password"
                {...register("current_password")}
              />
              {errors.current_password && (
                <FieldError>{errors.current_password.message}</FieldError>
              )}
            </Field>

            <Field>
              <label htmlFor="new_password" className="text-sm font-medium">
                New Password
              </label>
              <PasswordInput
                id="new_password"
                placeholder="Enter your new password"
                {...register("new_password")}
              />
              {errors.new_password && (
                <FieldError>{errors.new_password.message}</FieldError>
              )}
            </Field>

            <Field>
              <label htmlFor="new_password2" className="text-sm font-medium">
                Confirm New Password
              </label>
              <PasswordInput
                id="new_password2"
                placeholder="Confirm your new password"
                {...register("new_password2")}
              />
              {errors.new_password2 && (
                <FieldError>{errors.new_password2.message}</FieldError>
              )}
            </Field>

            <div className="flex gap-2 pt-4">
              <Button
                type="submit"
                disabled={isPending}
                className="flex items-center gap-2"
              >
                {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                Update Password
              </Button>
              <Button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  reset();
                }}
                variant="outline"
                disabled={isPending}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
