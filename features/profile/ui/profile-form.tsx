"use client";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { useProfile, useUpdateProfile } from "@/features/auth/data/auth.hooks";
import { CheckCircle2, XCircle } from "lucide-react";

function VerificationBadge({
  verified,
  label,
}: {
  verified: boolean;
  label: string;
}) {
  return (
    <div className="flex items-center text-xs gap-2">
      {verified ? (
        <CheckCircle2 className="size-4 text-neutral-600" />
      ) : (
        <XCircle className="size-4 text-muted-foreground" />
      )}
      <span
        className={` ${verified ? "text-neutral-600" : "text-muted-foreground"}`}
      >
        {label}
      </span>
    </div>
  );
}

function ProfileForm() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
  });

  const { data: profile, isLoading: isLoadingProfile } = useProfile();
  const updateProfileMutation = useUpdateProfile();

  useEffect(() => {
    if (profile) {
      setFormData({
        firstName: profile.data.first_name || "",
        lastName: profile.data.last_name || "",
      });
    }
  }, [profile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    updateProfileMutation.mutate({
      first_name: formData.firstName,
      last_name: formData.lastName,
    });
  };

  if (isLoadingProfile) {
    return (
      <Card className="ring-3 ring-muted border">
        <CardContent className="flex items-center justify-center min-h-80">
          <Spinner />
        </CardContent>
      </Card>
    );
  }

  const profileData = profile?.data;

  return (
    <Card className="ring-3 ring-muted border">
      <CardContent className="space-y-6">
        {/* Editable: Name */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="firstName">First Name</Label>
            <Input
              id="firstName"
              name="firstName"
              placeholder="First name"
              value={formData.firstName}
              onChange={handleChange}
              disabled={updateProfileMutation.isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName">Last Name</Label>
            <Input
              id="lastName"
              name="lastName"
              placeholder="Last name"
              value={formData.lastName}
              onChange={handleChange}
              disabled={updateProfileMutation.isPending}
            />
          </div>
        </div>

        {/* Read-only: Email & Phone */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              value={profileData?.email || ""}
              disabled
              className="bg-muted text-muted-foreground cursor-not-allowed"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              value={profileData?.phone_number || ""}
              disabled
              className="bg-muted text-muted-foreground cursor-not-allowed"
            />
          </div>
        </div>

        {/* Verification Status */}
        <div className="space-y-2">
          <Label>Verification Status</Label>
          <div className="flex flex-wrap gap-6 rounded-lg border bg-muted/30 px-4 py-3">
            <VerificationBadge
              verified={profileData?.is_email_verified ?? false}
              label="Email Verified"
            />
            <VerificationBadge
              verified={profileData?.is_phone_verified ?? false}
              label="Phone Verified"
            />
            <VerificationBadge
              verified={profileData?.is_fully_verified ?? false}
              label="Fully Verified"
            />
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex justify-end">
        <Button
          onClick={handleSubmit}
          disabled={updateProfileMutation.isPending || isLoadingProfile}
        >
          {updateProfileMutation.isPending ? (
            <span className="flex items-center gap-2">
              <Spinner className="size-4" /> Saving...
            </span>
          ) : (
            "Save Changes"
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}

export default ProfileForm;
