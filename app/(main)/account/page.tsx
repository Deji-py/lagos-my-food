/* eslint-disable react-hooks/set-state-in-effect */
"use client";
import ProfileForm from "@/features/profile/ui/profile-form";
import AccountDetailsCard from "@/features/wallet/ui/virtual-acct-details";
import WalletCard from "@/features/wallet/ui/wallet-card";
import { Button } from "@/components/ui/button";
import { Smartphone } from "lucide-react";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { useEffect, useState } from "react";
import { Spinner } from "@/components/ui/spinner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PhoneVerificationForm } from "@/features/wallet/ui/phone-verification-form";
import { SubscriptionCard } from "@/features/subscription/ui/subscription-card";
import UnAuthenticatedFallback from "@/components/shared/unauthenticated-fallback";

function Account() {
  const session = useAuthStore((state) => state.session);
  const phoneVerified = useAuthStore((state) => state.phoneVerified);
  const [hydrated, setHydrated] = useState(false);
  const [showPhoneDialog, setShowPhoneDialog] = useState(false);

  const isAuthenticated = !!session;

  useEffect(() => {
    setHydrated(true);
  }, []);

  const handlePhoneVerificationSuccess = () => {
    setShowPhoneDialog(false);
  };

  if (!hydrated) {
    return (
      <div className=" flex items-center justify-center h-[50vh]  ">
        <Spinner />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <UnAuthenticatedFallback />;
  }

  if (!phoneVerified) {
    return (
      <>
        <div className="p-2 lg:py-12 flex flex-col justify-center items-center">
          <div className="w-full gap-2 lg:gap-10 flex flex-col-reverse max-w-7xl lg:grid lg:grid-cols-2">
            {/* The Profile Form */}
            <div className="space-y-4">
              <ProfileForm />
              <SubscriptionCard />
            </div>

            {/* The Wallet Setup Card */}
            <div className="space-y-2">
              <div className="w-full rounded-2xl p-6 border border-border bg-card">
                <div className="flex flex-col items-center justify-center py-12">
                  {/* Icon */}
                  <div className="flex items-center justify-center h-16 w-16 rounded-full bg-accent mb-4">
                    <svg
                      className=" size-10 text-muted-foreground"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
                      <g
                        id="SVGRepo_tracerCarrier"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      ></g>
                      <g id="SVGRepo_iconCarrier">
                        {" "}
                        <path
                          d="M6 8H10"
                          stroke="currentColor"
                          stroke-width="1.5"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        ></path>{" "}
                        <path
                          d="M20.8333 9H18.2308C16.4465 9 15 10.3431 15 12C15 13.6569 16.4465 15 18.2308 15H20.8333C20.9167 15 20.9583 15 20.9935 14.9979C21.5328 14.965 21.9623 14.5662 21.9977 14.0654C22 14.0327 22 13.994 22 13.9167V10.0833C22 10.006 22 9.96726 21.9977 9.9346C21.9623 9.43384 21.5328 9.03496 20.9935 9.00214C20.9583 9 20.9167 9 20.8333 9Z"
                          stroke="currentColor"
                          stroke-width="1.5"
                        ></path>{" "}
                        <path
                          d="M20.965 9C20.8873 7.1277 20.6366 5.97975 19.8284 5.17157C18.6569 4 16.7712 4 13 4L10 4C6.22876 4 4.34315 4 3.17157 5.17157C2 6.34315 2 8.22876 2 12C2 15.7712 2 17.6569 3.17157 18.8284C4.34315 20 6.22876 20 10 20H13C16.7712 20 18.6569 20 19.8284 18.8284C20.6366 18.0203 20.8873 16.8723 20.965 15"
                          stroke="currentColor"
                          stroke-width="1.5"
                        ></path>{" "}
                        <path
                          d="M17.9912 12H18.0002"
                          stroke="currentColor"
                          stroke-width="2"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        ></path>{" "}
                      </g>
                    </svg>
                  </div>

                  {/* Content */}
                  <h3 className="text-lg font-semibold text-foreground mb-2 text-center">
                    Complete Wallet Setup
                  </h3>
                  <p className="text-sm text-muted-foreground text-center mb-6 max-w-xs">
                    Verify your phone number to unlock all wallet features and
                    start transacting.
                  </p>

                  {/* Action Button */}
                  <Button
                    onClick={() => setShowPhoneDialog(true)}
                    className="gap-2"
                  >
                    <Smartphone className="w-4 h-4" />
                    Verify Phone Number
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Dialog open={showPhoneDialog} onOpenChange={setShowPhoneDialog}>
          <DialogContent className="max-w-md!">
            <DialogHeader>
              <DialogTitle className={"sr-only"}>
                Verify Your Phone Number
              </DialogTitle>
            </DialogHeader>
            <PhoneVerificationForm onSuccess={handlePhoneVerificationSuccess} />
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <>
      <div className="p-2 lg:py-12 flex flex-col justify-center items-center">
        <div className="w-full gap-2 lg:gap-10 flex flex-col-reverse max-w-7xl lg:grid lg:grid-cols-2">
          {/* The Profile Form */}
          <div className="space-y-4">
            <ProfileForm />
            <SubscriptionCard />
          </div>

          {/* The Wallet Card and flow */}
          <div className="space-y-2">
            <WalletCard />
            <AccountDetailsCard />
          </div>
        </div>
      </div>

      <Dialog open={showPhoneDialog} onOpenChange={setShowPhoneDialog}>
        <DialogContent className="max-w-md!">
          <DialogHeader>
            <DialogTitle className={"sr-only"}>
              Verify Your Phone Number
            </DialogTitle>
          </DialogHeader>
          <PhoneVerificationForm onSuccess={handlePhoneVerificationSuccess} />
        </DialogContent>
      </Dialog>
    </>
  );
}

export default Account;
