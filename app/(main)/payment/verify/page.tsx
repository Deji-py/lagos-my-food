/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, AlertCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useVerifyWalletFunding } from "@/features/wallet/data/wallet.hooks";

function Payment() {
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference");
  const {
    mutate: verifyFunding,
    isPending,
    data,
    error,
  } = useVerifyWalletFunding();
  const [verificationAttempted, setVerificationAttempted] = useState(false);

  useEffect(() => {
    if (reference && !verificationAttempted) {
      setVerificationAttempted(true);
      verifyFunding(reference);
    }
  }, [reference, verifyFunding, verificationAttempted]);

  const handleBackToAccount = () => {
    window.location.href = "/account";
  };

  // Loading state
  if (isPending) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-sm text-center space-y-4">
          <div className="flex justify-center">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
          <h1 className="text-lg font-semibold text-neutral-900">
            Verifying Payment
          </h1>
          <p className="text-sm text-neutral-600">
            Please wait while we confirm your transaction...
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-sm text-center space-y-4">
          <div className="flex justify-center">
            <AlertCircle className="w-12 h-12 text-red-500" strokeWidth={1.5} />
          </div>
          <h1 className="text-lg font-semibold text-neutral-900">
            Verification Failed
          </h1>
          <p className="text-sm text-neutral-600">
            {error?.message ||
              "We could not verify your payment. Please try again."}
          </p>
          <Button
            onClick={handleBackToAccount}
            variant="outline"
            className="w-full mt-4"
          >
            Back to Account
          </Button>
        </div>
      </div>
    );
  }

  // Success state
  if (data?.data) {
    const { amount, new_balance } = data.data;
    const amountInNaira = (amount / 100).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const balanceInNaira = (new_balance / 100).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    return (
      <div className="w-full min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-sm">
          {/* Success Icon */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/10 rounded-full animate-pulse" />
              <CheckCircle2
                className="w-16 h-16 text-primary relative"
                strokeWidth={1.5}
              />
            </div>
          </div>

          {/* Content */}
          <div className="text-center space-y-6">
            <div className="space-y-2">
              <h1 className="text-2xl font-semibold text-neutral-900">
                Payment Successful
              </h1>
              <p className="text-sm text-neutral-600">
                Your wallet has been funded successfully
              </p>
            </div>

            {/* Details */}
            <div className="bg-neutral-50 rounded-lg p-4 space-y-3 border border-neutral-200/50">
              <div className="flex items-center justify-between">
                <span className="text-sm text-neutral-600">Amount Added</span>
                <span className="text-sm font-semibold text-neutral-900">
                  ₦{amountInNaira}
                </span>
              </div>
              <div className="h-px bg-neutral-200" />
              <div className="flex items-center justify-between">
                <span className="text-sm text-neutral-600">New Balance</span>
                <span className="text-base font-semibold text-primary">
                  ₦{balanceInNaira}
                </span>
              </div>
            </div>

            {/* Action Button */}
            <Button onClick={handleBackToAccount} className="w-full">
              Back to Account
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // No data state
  return (
    <div className="w-full min-h-[50vh] space-y-6 flex-col flex items-center justify-center p-4">
      <XCircle className=" text-muted-foreground" />
      <div className="w-full max-w-sm text-center space-y-4">
        <h1 className="text-lg font-semibold text-neutral-900">
          No Payment Reference
        </h1>
        <p className="text-sm text-neutral-600">
          Payment reference not found. Please try again.
        </p>
        <Button
          onClick={handleBackToAccount}
          variant="outline"
          className="w-full"
        >
          Back to Account
        </Button>
      </div>
    </div>
  );
}

export default Payment;
