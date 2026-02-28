"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Crown,
  Loader2,
  TrendingUp,
  Zap,
  Award,
  ShieldCheck,
} from "lucide-react";
import {
  useSubscriptionPlans,
  useSubscribe,
  useMySubscription,
} from "@/features/subscription/data/subscription.hooks";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import UnAuthenticatedFallback from "@/components/shared/unauthenticated-fallback";
import { useAuthStore } from "@/features/auth/state/auth.store";

const fmt = (amount: string) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(parseFloat(amount));

const FEATURES = [
  { icon: TrendingUp, text: "Up to 15% off every order" },
  { icon: Zap, text: "Priority delivery" },
  { icon: Award, text: "Exclusive member deals" },
  { icon: Crown, text: "Premium customer support" },
];

export default function SubscriptionPage() {
  const router = useRouter();
  const { data: plansData, isLoading: isLoadingPlans } = useSubscriptionPlans();
  const { mutate: subscribe, isPending: isSubscribing } = useSubscribe();
  const { data: mySubscriptionData } = useMySubscription();

  const session = useAuthStore((state) => state.session);

  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [paymentDetails, setPaymentDetails] = useState<{
    plan: string;
    amount: number;
    payment_url: string;
    reference: string;
  } | null>(null);

  const plans = plansData?.data || [];
  const isAuthenticated = !!session;
  const activeSubscription = mySubscriptionData?.data;

  const handleSubscribe = (planId: string) => {
    setSelectedPlanId(planId);
    subscribe(
      { plan_id: planId },
      {
        onSuccess: (response) => {
          if (response.status && response.data)
            setPaymentDetails(response.data);
        },
      },
    );
  };

  if (!isAuthenticated) {
    return <UnAuthenticatedFallback />;
  }

  return (
    <>
      <div className="min-h-screen">
        {/* ── Hero ── */}
        <div className="relative overflow-hidden bg-gradient-to-r from-[#1A0A00] via-[#2D1200] to-[#1A0800]">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -top-10 left-1/3 w-52 h-52 rounded-full bg-orange-500/18 blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-36 h-36 rounded-full bg-orange-400/12 blur-2xl" />
            <div
              className="absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage: `repeating-linear-gradient(-45deg, #fff 0px, #fff 1px, transparent 1px, transparent 10px)`,
              }}
            />
            <svg
              className="absolute -right-6 -bottom-6 w-48 h-48 opacity-[0.07]"
              viewBox="0 0 192 192"
              fill="none"
            >
              <circle
                cx="192"
                cy="192"
                r="70"
                stroke="#F97316"
                strokeWidth="1"
              />
              <circle
                cx="192"
                cy="192"
                r="100"
                stroke="#FB923C"
                strokeWidth="0.75"
              />
              <circle
                cx="192"
                cy="192"
                r="134"
                stroke="#FBBF24"
                strokeWidth="0.5"
              />
            </svg>
          </div>

          <div className="relative z-10 max-w-5xl mx-auto px-4 py-10 sm:py-14">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-white/40 hover:text-white/70 transition-colors mb-6"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </Link>

            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-400/30 to-orange-500/20 border border-orange-400/30 flex items-center justify-center">
                    <Crown className="w-4 h-4 text-orange-400 fill-orange-400/30" />
                  </div>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-orange-400/80">
                    Premium Plans
                  </p>
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
                  Save on every{" "}
                  <span className="text-orange-400 italic">order</span>
                </h1>
                <p className="mt-2 text-sm text-white/45 max-w-sm">
                  Subscribe monthly or yearly and unlock exclusive discounts on
                  all your fresh market purchases.
                </p>
              </div>

              <div className="hidden sm:flex flex-col gap-1.5 shrink-0">
                {FEATURES.slice(0, 3).map((f) => (
                  <div
                    key={f.text}
                    className="flex items-center gap-2 text-[11px] text-white/50"
                  >
                    <div className="w-4 h-4 rounded-full bg-orange-400/20 flex items-center justify-center shrink-0">
                      <Check
                        className="w-2.5 h-2.5 text-orange-400"
                        strokeWidth={3}
                      />
                    </div>
                    {f.text}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
          {/* ── Features strip ── */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {FEATURES.map((feature) => (
              <div
                key={feature.text}
                className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-4 flex flex-col gap-3"
              >
                <div className="w-8 h-8 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center">
                  <feature.icon className="w-4 h-4 text-orange-600" />
                </div>
                <p className="text-xs font-semibold text-neutral-700 leading-snug">
                  {feature.text}
                </p>
              </div>
            ))}
          </div>

          {/* ── Plans ── */}
          {isLoadingPlans ? (
            <div className="flex flex-col items-center justify-center py-14 gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-orange-100 border-t-orange-500 animate-spin" />
              <p className="text-xs text-neutral-400">Loading plans…</p>
            </div>
          ) : plans.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {plans.map((plan: any) => {
                const isYearly = plan.duration_type === "yearly";
                const isPending = isSubscribing && selectedPlanId === plan.id;
                const isActive = activeSubscription?.plan_name === plan.name;

                return (
                  <div
                    key={plan.id}
                    className={cn(
                      "relative flex flex-col bg-white rounded-2xl border shadow-sm overflow-hidden transition-all hover:shadow-md",
                      isActive
                        ? "border-primary/70 ring-2 ring-primary/20 shadow-primary/10"
                        : "border-neutral-100",
                    )}
                  >
                    {/* Top accent bar */}
                    <div
                      className={cn(
                        "h-1 w-full shrink-0",
                        isYearly
                          ? "bg-gradient-to-r from-orange-400/30 to-transparent"
                          : "bg-neutral-100",
                      )}
                    />

                    {/* Status badges */}
                    {isActive && (
                      <div className="absolute top-1 right-4">
                        <span className="inline-flex items-center gap-1 bg-green-600 text-white text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-b-lg shadow-sm">
                          <Check className="w-2.5 h-2.5" />
                          Current Plan
                        </span>
                      </div>
                    )}
                    {!isActive && isYearly && (
                      <div className="absolute top-1 right-4">
                        <span className="inline-flex items-center gap-1 bg-orange-500 text-white text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-b-lg shadow-sm">
                          Best Value
                        </span>
                      </div>
                    )}

                    <div className="flex flex-col flex-1 p-5">
                      {/* Plan name */}
                      <p
                        className={cn(
                          "text-[10px] uppercase tracking-widest font-bold mb-3",
                          isActive
                            ? "text-green-600"
                            : isYearly
                              ? "text-orange-500"
                              : "text-neutral-400",
                        )}
                      >
                        {plan.name}
                      </p>

                      {/* Price */}
                      <div className="flex items-baseline gap-1 mb-2">
                        <span className="text-2xl font-black text-neutral-900 tracking-tight">
                          {fmt(plan.price)}
                        </span>
                        <span className="text-xs text-neutral-400 font-medium">
                          /{plan.duration_type}
                        </span>
                      </div>

                      {/* Discount pill */}
                      <span
                        className={cn(
                          "self-start inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full mb-5 border",
                          isYearly
                            ? "bg-orange-50 border-orange-200 text-orange-700"
                            : "bg-neutral-100 border-neutral-200 text-neutral-700",
                        )}
                      >
                        <TrendingUp className="w-2.5 h-2.5" />
                        {plan.discount_percentage}% off every order
                      </span>

                      {/* Divider */}
                      <div className="h-px w-full bg-neutral-100 mb-4" />

                      {/* Feature list */}
                      <ul className="space-y-2.5 mb-6 flex-1">
                        {FEATURES.map((f, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <div
                              className={cn(
                                "w-4 h-4 rounded-full flex items-center justify-center shrink-0",
                                isActive
                                  ? "bg-green-100"
                                  : isYearly
                                    ? "bg-orange-100"
                                    : "bg-neutral-100",
                              )}
                            >
                              <Check
                                className={cn(
                                  "w-2.5 h-2.5",
                                  isActive
                                    ? "text-green-600"
                                    : isYearly
                                      ? "text-orange-600"
                                      : "text-neutral-500",
                                )}
                                strokeWidth={3}
                              />
                            </div>
                            <span className="text-xs text-neutral-600">
                              {f.text}
                            </span>
                          </li>
                        ))}
                      </ul>

                      {/* CTA — pinned to bottom */}
                      <button
                        onClick={() => handleSubscribe(plan.id)}
                        disabled={isPending || isActive}
                        className={cn(
                          "w-full h-10 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-60 mt-auto",
                          isActive
                            ? "bg-neutral-500/20  text-neutral-600   cursor-default"
                            : "bg-neutral-900 hover:bg-neutral-800 cursor-pointer text-white",
                        )}
                      >
                        {isActive ? (
                          <>
                            <Check className="w-4 h-4" />
                            Current Plan
                          </>
                        ) : isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Processing…
                          </>
                        ) : (
                          <>
                            <Crown className="w-3.5 h-3.5" /> Subscribe Now
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-14 bg-white rounded-2xl border border-neutral-100 shadow-sm text-center">
              <div className="w-14 h-14 rounded-2xl bg-neutral-50 border border-neutral-100 flex items-center justify-center mb-4">
                <Crown className="w-6 h-6 text-neutral-300" />
              </div>
              <p className="text-sm font-semibold text-neutral-700 mb-1">
                No plans available
              </p>
              <p className="text-xs text-neutral-400">
                Check back soon for premium subscription options
              </p>
            </div>
          )}

          {/* Bottom strip */}
          <div className="flex flex-col items-center gap-2 pt-2">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3 h-3 text-neutral-300" />
              <p className="text-[11px] text-neutral-400">
                Cancel anytime · No hidden fees · Instant savings
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Payment confirmation dialog ── */}
      <Dialog
        open={!!paymentDetails}
        onOpenChange={(open) => !open && setPaymentDetails(null)}
      >
        <DialogContent className="w-[calc(100vw-1.5rem)] max-w-sm rounded-2xl p-0 gap-0 overflow-hidden">
          <div className="relative overflow-hidden bg-gradient-to-r from-[#1A0A00] to-[#2D1200] px-5 pt-5 pb-4">
            <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full bg-orange-400/15 blur-2xl pointer-events-none" />
            <DialogHeader className="relative z-10">
              <DialogTitle className="flex items-center gap-2.5 text-white text-sm font-bold">
                <div className="w-7 h-7 rounded-full bg-orange-400/20 border border-orange-400/30 flex items-center justify-center shrink-0">
                  <Crown className="w-3.5 h-3.5 text-orange-400" />
                </div>
                Confirm Subscription
              </DialogTitle>
              <DialogDescription className="text-white/40 text-xs mt-0.5 ml-9">
                You're about to subscribe to {paymentDetails?.plan}
              </DialogDescription>
            </DialogHeader>
          </div>

          {paymentDetails && (
            <div className="px-5 py-4 space-y-4">
              <div className="rounded-xl bg-neutral-50 border border-neutral-100 divide-y divide-neutral-100 overflow-hidden">
                <div className="flex justify-between items-center px-4 py-3">
                  <span className="text-xs text-neutral-500">Plan</span>
                  <span className="text-xs font-semibold text-neutral-800">
                    {paymentDetails.plan}
                  </span>
                </div>
                <div className="flex justify-between items-center px-4 py-3">
                  <span className="text-xs text-neutral-500">Amount</span>
                  <span className="text-sm font-black text-neutral-900">
                    {fmt(paymentDetails.amount.toString())}
                  </span>
                </div>
                <div className="flex justify-between items-center px-4 py-3">
                  <span className="text-xs text-neutral-500">Reference</span>
                  <span className="text-[11px] font-mono text-neutral-600">
                    {paymentDetails.reference}
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-neutral-400 text-center">
                You'll be redirected to complete payment securely via Paystack
              </p>

              <div className="flex gap-2">
                <button
                  onClick={() => setPaymentDetails(null)}
                  className="flex-1 h-10 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-600 hover:bg-neutral-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (paymentDetails?.payment_url)
                      window.location.href = paymentDetails.payment_url;
                  }}
                  className="flex-1 h-10 rounded-xl bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-300 hover:to-orange-400 text-[#1A0800] text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                >
                  <Crown className="w-3.5 h-3.5 fill-[#1A0800]/30" />
                  Continue to Payment
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
