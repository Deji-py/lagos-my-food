"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { extractSecureId, buildSecureUrl } from "@/lib/url-encryption";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  ArrowLeft,
  Wallet,
  MapPin,
  Plus,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import { useCheckoutSummary } from "@/features/cart/data/checkout.hooks";
import {
  usePayWithWallet,
  useWalletDetails,
} from "@/features/wallet/data/wallet.hooks";
import { useInitializeOrderPayment } from "@/features/payment/data/payment.hooks";
import { toast } from "sonner";

const fmt = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

const PayStackLogo = () => (
  <svg
    className="size-4"
    width="96"
    height="82"
    viewBox="0 0 96 82"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M85.357 0H4.99748C2.29884 0 0 1.97515 0 4.37972V12.1945C0 14.5991 2.29884 16.5743 4.99748 16.5743H85.357C88.1556 16.5743 90.3544 14.5991 90.4544 12.1945V4.4656C90.4544 1.97516 88.1556 0 85.357 0ZM85.357 43.368H4.99748C3.69814 43.368 2.39879 43.7974 1.49924 44.6561C0.499748 45.5149 0 46.5454 0 47.7477V55.5625C0 57.9671 2.29884 59.9423 4.99748 59.9423H85.357C88.1556 59.9423 90.3544 58.053 90.4544 55.5625V47.7477C90.3544 45.2573 88.1556 43.368 85.357 43.368ZM50.2747 65.009H4.99748C3.69814 65.009 2.39879 65.4384 1.49924 66.2972C0.599698 67.1559 0 68.1865 0 69.3888V77.2036C0 79.6081 2.29884 81.5833 4.99748 81.5833H50.1747C52.9733 81.5833 55.1722 79.6081 55.1722 77.2895V69.4746C55.2721 66.8983 53.0732 65.009 50.2747 65.009ZM90.4544 21.641H4.99748C3.69814 21.641 2.39879 22.0704 1.49924 22.9292C0.599698 23.788 0 24.8185 0 26.0208V33.8356C0 36.2402 2.29884 38.2153 4.99748 38.2153H90.3544C93.153 38.2153 95.3519 36.2402 95.3519 33.8356V26.0208C95.4519 23.7021 93.153 21.7269 90.4544 21.641Z"
      fill="#2DBDEF"
    />
  </svg>
);

export default function PaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  let depotId = "";

  try {
    depotId = extractSecureId(
      Object.fromEntries(searchParams.entries()),
      "depotId",
    );
  } catch (error) {
    console.error("Invalid depot ID:", error);
    depotId = "";
  }
  const [paymentMethod, setPaymentMethod] = useState<"wallet" | "direct">(
    "wallet",
  );

  const { data: checkoutSummary, isLoading: isLoadingSummary } =
    useCheckoutSummary(depotId);
  const { data: walletDetails, isLoading: isLoadingWallet } =
    useWalletDetails();
  const { mutate: payWithWallet, isPending: isPayingWithWallet } =
    usePayWithWallet();
  const { mutate: initializeOrderPayment, isPending: isInitializingDirect } =
    useInitializeOrderPayment();

  const summaryData = (checkoutSummary?.data ||
    (checkoutSummary as any) ||
    {}) as {
    id?: string;
    items?: any[];
    total_amount?: string | number;
    discount_amount?: string | number;
    final_amount?: string | number;
  };
  const summaryItems = summaryData.items || [];
  const orderId = summaryData.id || "";

  const totals = useMemo(() => {
    const subtotal = parseFloat(String(summaryData.total_amount || "0")) || 0;
    const discount =
      parseFloat(String(summaryData.discount_amount || "0")) || 0;
    const total = parseFloat(String(summaryData.final_amount || "0")) || 0;
    return { subtotal, discount, total };
  }, [summaryData]);

  const walletBalance = parseFloat(walletDetails?.data.balance || "0");
  const hasEnoughBalance = walletBalance >= totals.total;

  const handlePlaceOrder = () => {
    if (!orderId) {
      toast.error("Order ID is missing. Please refresh and try again.");
      return;
    }
    if (paymentMethod === "wallet") {
      payWithWallet(
        { order_id: orderId },
        {
          onSuccess: () =>
            router.push(
              buildSecureUrl("/checkout/confirmation", orderId, "orderId"),
            ),
        },
      );
      return;
    }
    initializeOrderPayment(orderId, {
      onSuccess: (data) => {
        if (data.data?.authorization_url) {
          window.location.href = data.data.authorization_url;
          return;
        }
        toast.error("No authorization URL returned.");
      },
    });
  };

  const isPlacingOrder = isPayingWithWallet || isInitializingDirect;

  return (
    <div className="min-h-screen bg-[#F7F6F3] py-6 sm:py-8">
      <div className="max-w-5xl mx-auto px-4">
        {/* Back + title */}
        <div className="mb-6">
          <Link
            href={depotId ? `/checkout?depotId=${depotId}` : "/checkout"}
            className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-neutral-700 transition-colors mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Checkout
          </Link>
          <div className="flex items-center gap-2 text-xs text-neutral-400 mb-3">
            <span className="text-neutral-300">Cart</span>
            <span>›</span>
            <span className="text-neutral-300">Checkout</span>
            <span>›</span>
            <span className="font-semibold text-neutral-700">Payment</span>
          </div>
          <h1 className="text-xl font-bold text-neutral-900">Payment</h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Choose how you'd like to pay for your order
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* ── Left column ── */}
          <div className="lg:col-span-2 space-y-4">
            {/* Payment method selector */}
            <div className="bg-white rounded-2xl border  p-5">
              <p className="text-xs uppercase tracking-widest font-semibold text-neutral-400 mb-4">
                Payment Method
              </p>

              <div className="space-y-2.5">
                {/* Wallet */}
                <button
                  onClick={() => setPaymentMethod("wallet")}
                  className={`w-full text-left rounded-xl cursor-pointer border px-4 py-3.5 transition-all duration-150
                    ${
                      paymentMethod === "wallet"
                        ? "bg-secondary border-neutral-400 border-dashed"
                        : "bg-white border-neutral-150 hover:border-neutral-300 hover:bg-neutral-50/60"
                    }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Radio */}
                    <div
                      className={`shrink-0 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all
                      ${
                        paymentMethod === "wallet"
                          ? "border-neutral-700 bg-white"
                          : "border-neutral-400"
                      }`}
                    >
                      {paymentMethod === "wallet" && (
                        <div className="w-1.5 h-1.5 rounded-full bg-neutral-600" />
                      )}
                    </div>

                    {/* Icon */}
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors
                      ${paymentMethod === "wallet" ? "bg-white" : "bg-neutral-100"}`}
                    >
                      <Wallet
                        className={`w-4 h-4 ${paymentMethod === "wallet" ? "text-primary" : "text-neutral-500"}`}
                      />
                    </div>

                    <div className="flex-1">
                      <p
                        className={`text-sm font-semibold ${paymentMethod === "wallet" ? "text-black" : "text-neutral-800"}`}
                      >
                        Pay from Wallet
                      </p>
                      <p
                        className={`text-xs mt-0.5 ${paymentMethod === "wallet" ? "text-black/60" : "text-neutral-400"}`}
                      >
                        Instant payment from your balance
                      </p>
                    </div>
                  </div>
                </button>

                {/* Paystack */}
                <button
                  onClick={() => setPaymentMethod("direct")}
                  className={`w-full text-left rounded-xl cursor-pointer border px-4 py-3.5 transition-all duration-150
                    ${
                      paymentMethod === "direct"
                        ? "bg-secondary border-neutral-400 border-dashed"
                        : "bg-white border-neutral-150 hover:border-neutral-300 hover:bg-neutral-50/60"
                    }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Radio */}
                    <div
                      className={`shrink-0 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all
                      ${
                        paymentMethod === "direct"
                          ? "border-neutral-500 bg-white"
                          : "border-neutral-400"
                      }`}
                    >
                      {paymentMethod === "direct" && (
                        <div className="w-1.5 h-1.5 rounded-full bg-neutral-600" />
                      )}
                    </div>

                    {/* Logo */}
                    <div
                      className={`h-9 px-3 rounded-xl flex items-center justify-center shrink-0 transition-colors
                      ${paymentMethod === "direct" ? "bg-white" : "bg-neutral-100"}`}
                    >
                      <PayStackLogo />
                    </div>

                    <div className="flex-1">
                      <p
                        className={`text-sm font-semibold ${paymentMethod === "direct" ? "text-black" : "text-neutral-800"}`}
                      >
                        Pay with Paystack
                      </p>
                      <p
                        className={`text-xs mt-0.5 ${paymentMethod === "direct" ? "text-black/60" : "text-neutral-400"}`}
                      >
                        Card or bank transfer
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Wallet balance card */}
            <div className="bg-white rounded-2xl border  p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400">
                    Wallet Balance
                  </p>
                  {isLoadingWallet ? (
                    <div className="flex items-center gap-2 mt-2">
                      <div className="w-5 h-5 rounded-full border-2 border-neutral-100 border-t-neutral-300 animate-spin" />
                      <span className="text-xs text-neutral-400">Loading…</span>
                    </div>
                  ) : (
                    <p className="text-2xl font-bold text-neutral-900 mt-1">
                      {fmt(walletBalance)}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-neutral-50 border border-neutral-100 flex items-center justify-center">
                    <Wallet className="w-4 h-4 text-neutral-300" />
                  </div>
                  <Link href="/account" className="block">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-9 gap-1.5 text-xs font-semibold rounded-xl border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Fund Wallet
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Low balance warning — only shown when insufficient */}
              {!isLoadingWallet && !isLoadingSummary && !hasEnoughBalance && (
                <div className="mt-4 flex items-start gap-2.5 bg-orange-50 border border-orange-200 rounded-xl px-3.5 py-3">
                  <AlertTriangle className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-orange-800">
                      Insufficient balance
                    </p>
                    <p className="text-[11px] text-orange-600 mt-0.5 leading-relaxed">
                      You need{" "}
                      <span className="font-bold">
                        {fmt(totals.total - walletBalance)}
                      </span>{" "}
                      more to pay with wallet. Fund your wallet or switch to
                      Paystack.
                    </p>
                  </div>
                </div>
              )}

              {/* Sufficient — subtle confirmation */}
              {!isLoadingWallet &&
                !isLoadingSummary &&
                hasEnoughBalance &&
                totals.total > 0 && (
                  <div className="mt-4 flex items-center gap-2 text-[11px] text-neutral-400 pt-4 border-t border-neutral-50">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>
                      After payment,{" "}
                      <span className="font-semibold text-neutral-600">
                        {fmt(walletBalance - totals.total)}
                      </span>{" "}
                      will remain in your wallet
                    </span>
                  </div>
                )}
            </div>
          </div>

          {/* ── Right column: Order summary ── */}
          <div>
            <div className="bg-white rounded-2xl border  p-5 sticky top-24 space-y-4">
              <p className="text-xs uppercase tracking-widest font-semibold text-neutral-400">
                Order Summary
              </p>

              {isLoadingSummary ? (
                <div className="flex flex-col items-center py-8 gap-2">
                  <div className="w-7 h-7 rounded-full border-2 border-neutral-100 border-t-neutral-300 animate-spin" />
                  <p className="text-xs text-neutral-400">Loading summary…</p>
                </div>
              ) : summaryItems.length === 0 ? (
                <p className="text-sm text-neutral-400 text-center py-6">
                  No items to display
                </p>
              ) : (
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Subtotal</span>
                    <span className="text-neutral-800 font-medium">
                      {fmt(totals.subtotal)}
                    </span>
                  </div>
                  {totals.discount > 0 && (
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Discount</span>
                      <span className="text-emerald-600 font-semibold">
                        -{fmt(totals.discount)}
                      </span>
                    </div>
                  )}
                  <div className="pt-3 border-t border-neutral-100 flex justify-between items-baseline">
                    <span className="font-bold text-neutral-900">Total</span>
                    <span className="text-xl font-bold text-neutral-900">
                      {fmt(totals.total)}
                    </span>
                  </div>
                </div>
              )}

              {/* CTAs */}
              <div className="space-y-2 pt-1">
                <Button
                  onClick={handlePlaceOrder}
                  disabled={
                    isPlacingOrder ||
                    isLoadingSummary ||
                    summaryItems.length === 0 ||
                    !orderId ||
                    (paymentMethod === "wallet" && !hasEnoughBalance)
                  }
                  className="w-full h-10 font-semibold cursor-pointer rounded-xl"
                >
                  {isPlacingOrder ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing…
                    </>
                  ) : (
                    "Place Order"
                  )}
                </Button>

                <Link
                  href={
                    orderId
                      ? `/orders/track?orderId=${orderId}&depotId=${depotId}`
                      : "/orders/track"
                  }
                  className="block"
                >
                  <Button
                    variant="ghost"
                    className="w-full text-xs text-neutral-400 hover:text-neutral-600 cursor-pointer rounded-xl"
                  >
                    Track Existing Order
                  </Button>
                </Link>
              </div>

              {/* Security + address notes */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3 h-3 text-neutral-300" />
                  <p className="text-[10px] text-neutral-300">
                    Secured & encrypted payment
                  </p>
                </div>
                <div className="flex items-center gap-1.5 bg-neutral-50 rounded-xl px-3 py-2.5">
                  <MapPin className="w-3 h-3 text-neutral-300 shrink-0" />
                  <p className="text-[10px] text-neutral-400 leading-relaxed">
                    Delivery address already attached to this order
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
