/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { extractSecureId, buildSecureUrl } from "@/lib/url-encryption";
import { CheckCircle2, Loader2, AlertCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useVerifyWalletFunding } from "@/features/wallet/data/wallet.hooks";
import { useVerifyOrderPayment } from "@/features/payment/data/payment.hooks";
import confetti from "canvas-confetti";

export default function PaymentVerification() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference");
  let orderId = "";
  let depotId = "";

  try {
    const params = Object.fromEntries(searchParams.entries());
    if (params.orderId) {
      orderId = extractSecureId(params, "orderId");
    }
    if (params.depotId) {
      depotId = extractSecureId(params, "depotId");
    }
  } catch (error) {
    console.error("Invalid URL parameters:", error);
  }

  // Determine verification type
  const isOrderPayment = !!orderId;

  const {
    mutate: verifyFunding,
    isPending: isVerifyingWallet,
    data: walletData,
    error: walletError,
  } = useVerifyWalletFunding();

  const {
    mutate: verifyOrder,
    isPending: isVerifyingOrder,
    data: orderData,
    error: orderError,
  } = useVerifyOrderPayment();

  const [verificationAttempted, setVerificationAttempted] = useState(false);

  const isPending = isOrderPayment ? isVerifyingOrder : isVerifyingWallet;
  const data = isOrderPayment ? orderData : walletData;
  const error = isOrderPayment ? orderError : walletError;

  useEffect(() => {
    if (!verificationAttempted && reference) {
      setVerificationAttempted(true);
      if (isOrderPayment && orderId) {
        verifyOrder({ orderId, reference });
      } else {
        verifyFunding(reference);
      }
    }
  }, [
    reference,
    orderId,
    isOrderPayment,
    verificationAttempted,
    verifyFunding,
    verifyOrder,
  ]);

  // Trigger confetti on successful verification
  useEffect(() => {
    if (data?.data) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0 },
      });
    }
  }, [data?.data]);

  // Loading state
  if (isPending) {
    return (
      <div className="w-full min-h-screen flex items-start justify-center p-4 pt-20">
        <div className="w-full max-w-sm text-center space-y-4">
          <div className="flex justify-center">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
          <h1 className="text-lg font-semibold text-neutral-900">
            {isOrderPayment ? "Verifying Payment" : "Verifying Payment"}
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
    const handleBackClick = () => {
      if (isOrderPayment) {
        router.push(buildSecureUrl("/checkout", depotId, "depotId"));
      } else {
        router.push("/account");
      }
    };

    return (
      <div className="w-full min-h-screen flex items-start justify-center p-4 pt-20">
        <div className="w-full max-w-sm text-center space-y-4">
          <div className="flex justify-center">
            <AlertCircle className="w-12 h-12 text-red-500" strokeWidth={1.5} />
          </div>
          <h1 className="text-lg font-semibold text-neutral-900">
            Verification Failed
          </h1>
          <p className="text-sm text-neutral-600">
            {(error as any)?.message ||
              "We could not verify your payment. Please try again."}
          </p>
          <Button
            onClick={handleBackClick}
            variant="outline"
            className="w-full mt-4"
          >
            {isOrderPayment ? "Back to Checkout" : "Back to Account"}
          </Button>
        </div>
      </div>
    );
  }

  // Success state - Wallet funding
  if (data?.data && !isOrderPayment) {
    const walletSuccess = data as any;
    const { amount, new_balance } = walletSuccess.data;
    const amountInNaira = amount.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const balanceInNaira = new_balance.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    return (
      <div className="w-full min-h-screen flex items-start  justify-center p-4 pt-20">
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
            <Button
              onClick={() => (window.location.href = "/account")}
              className="w-full"
            >
              Back to Account
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Success state - Order payment
  if (data?.data && isOrderPayment) {
    const orderSuccess = data as any;
    const { amount, order_status } = orderSuccess.data;
    const amountInNaira = (amount / 100).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    return (
      <div className="w-full min-h-screen flex items-start justify-center p-4 pt-20">
        <div className="w-full max-w-sm">
          {/* Success Icon */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-emerald-500/10 rounded-full animate-pulse" />
              <CheckCircle2
                className="w-16 h-16 text-emerald-600 relative"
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
                Your order has been paid successfully
              </p>
            </div>

            {/* Details */}
            <div className="bg-emerald-50 rounded-lg p-4 space-y-3 border border-emerald-200/50">
              <div className="flex items-center justify-between">
                <span className="text-sm text-neutral-600">Amount Paid</span>
                <span className="text-sm font-semibold text-neutral-900">
                  ₦{amountInNaira}
                </span>
              </div>
              <div className="h-px bg-emerald-200" />
              <div className="flex items-center justify-between">
                <span className="text-sm text-neutral-600">Order Status</span>
                <span className="text-base font-semibold text-emerald-600 capitalize">
                  {order_status}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2">
              <Button
                onClick={() =>
                  router.push(
                    buildSecureUrl(
                      "/checkout/confirmation",
                      orderId,
                      "orderId",
                    ),
                  )
                }
                className="w-full"
              >
                View Order Confirmation
              </Button>
              <Button
                onClick={() => router.push("/shop")}
                variant="outline"
                className="w-full"
              >
                Continue Shopping
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // No data state
  return (
    <div className="w-full min-h-[50vh] space-y-6 flex-col flex items-start justify-center p-4 pt-20">
      <XCircle className="text-muted-foreground" />
      <div className="w-full max-w-sm text-center space-y-4">
        <h1 className="text-lg font-semibold text-neutral-900">
          No Payment Reference
        </h1>
        <p className="text-sm text-neutral-600">
          Payment reference not found. Please try again.
        </p>
        <Button
          onClick={() => router.push("/account")}
          variant="outline"
          className="w-full"
        >
          Back to Account
        </Button>
      </div>
    </div>
  );
}
