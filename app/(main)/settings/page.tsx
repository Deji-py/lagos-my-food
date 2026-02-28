"use client";

import ProfileForm from "@/features/profile/ui/profile-form";
import { ChangePasswordForm } from "@/features/profile/ui/change-password-form";

function SettingsPage() {
  return (
    <div className="w-full max-w-4xl mx-auto p-4 lg:p-6">
      <div className="space-y-8">
        <div className="space-y-6">
          <ProfileForm />
          <ChangePasswordForm />
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;
