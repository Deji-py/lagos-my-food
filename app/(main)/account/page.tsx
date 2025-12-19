/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import ProfileForm from "@/features/profile/ui/profile-form";
import AccountDetailsCard from "@/features/wallet/ui/virtual-acct-details";
import WalletCard from "@/features/wallet/ui/wallet-card";
import { Button } from "@/components/ui/button";
import { LogIn } from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useEffect, useState } from "react";
import { Spinner } from "@/components/ui/spinner";

function Account() {
  const session = useAuthStore((state) => state.session);
  const [hydrated, setHydrated] = useState(false);

  const isAuthenticated = !!session;

  useEffect(() => {
    setHydrated(true);
  }, []);

  if (!hydrated) {
    return (
      <div className=" flex items-center justify-center h-[50vh]  ">
        <Spinner />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="w-full min-h-fit py-20 flex items-center justify-center p-4 bg-gradient-to-br from-white to-neutral-50">
        <div className="w-full flex flex-col justify-center items-center max-w-md">
          {/* Content */}

          <Avatar className=" size-16 shrink-0 border border-white/20">
            <AvatarImage
              src={`https://api.dicebear.com/9.x/thumbs/png`}
            ></AvatarImage>
            <AvatarFallback className="text-xs font-semibold">U</AvatarFallback>
          </Avatar>
          <div className="text-center mt-6 w-full space-y-4 mb-8">
            <h1 className="text-2xl lg:text-xl font-display font-semibold text-neutral-900">
              Access Your Account
            </h1>
            <p className="text-sm lg:text-sm text-balance text-neutral-600 leading-relaxed">
              Sign in to view your wallet, manage your profile, and access all
              your account features.
            </p>
          </div>

          {/* Feature List */}
          <div className="space-y-3 w-full mb-8 bg-neutral-50 rounded-xl p-6 border border-neutral-200/50">
            <div className="flex items-start gap-3">
              <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <div className="w-2 h-2 rounded-full bg-primary" />
              </div>
              <p className="text-sm text-neutral-700">
                View and manage your wallet balance
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <div className="w-2 h-2 rounded-full bg-primary" />
              </div>
              <p className="text-sm text-neutral-700">
                Track your transaction history
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <div className="w-2 h-2 rounded-full bg-primary" />
              </div>
              <p className="text-sm text-neutral-700">
                Update your profile information
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 w-full">
            <Link href="/login" className="block">
              <Button className="w-full gap-2 text-base font-semibold">
                <LogIn className="w-4 h-4" />
                Sign In to Your Account
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-neutral-200" />
              <p className="text-xs text-neutral-500 font-medium">OR</p>
              <div className="flex-1 h-px bg-neutral-200" />
            </div>
            <Link href="/signup" className="block">
              <Button
                variant="outline"
                className="w-full gap-2 text-base font-semibold border-neutral-300"
              >
                Create New Account
              </Button>
            </Link>
          </div>

          {/* Footer Note */}
          <p className="text-xs text-neutral-500 text-center mt-6">
            Your account details are secure and only accessible to you after
            authentication.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-2 lg:py-12 flex flex-col justify-center items-center">
      <div className="w-full gap-2 lg:gap-10 flex flex-col-reverse max-w-7xl lg:grid lg:grid-cols-2">
        {/* The Profile Form */}
        <div className="space-y-4">
          <ProfileForm />
        </div>

        {/* The Wallet Card and flow */}
        <div className="space-y-2">
          <WalletCard />
          <AccountDetailsCard />
        </div>
      </div>
    </div>
  );
}

export default Account;
