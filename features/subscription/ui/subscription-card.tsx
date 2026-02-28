"use client";

import { Crown, ArrowRight, Sparkles, CalendarDays, Tag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMySubscription } from "../data/subscription.hooks";

const fmt = (amount: string) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(parseFloat(amount));

export function SubscriptionCard() {
  const router = useRouter();
  const { data, isLoading } = useMySubscription();

  const subscription = data?.data;
  const hasActiveSubscription = subscription?.is_currently_active;

  // ── Loading ──
  if (isLoading) {
    return (
      <div className="w-full rounded-2xl bg-white border border-gray-100 shadow-sm p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <div className="w-10 h-10 rounded-xl bg-gray-100 animate-pulse" />
            <div className="space-y-2 flex-1">
              <div className="h-3.5 bg-gray-100 rounded-full w-28 animate-pulse" />
              <div className="h-3 bg-gray-100 rounded-full w-40 animate-pulse" />
            </div>
          </div>
          <div className="h-8 w-24 bg-gray-100 rounded-xl animate-pulse shrink-0" />
        </div>
      </div>
    );
  }

  // ── Active subscription ──
  if (hasActiveSubscription && subscription) {
    return (
      <div className="w-full rounded-2xl overflow-hidden relative bg-gradient-to-r from-[#1A0A00] via-[#2D1200] to-[#1A0800]">
        {/* Ambient glows */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-6 left-1/3 w-36 h-36 rounded-full bg-orange-500/20 blur-3xl" />
          <div className="absolute -bottom-4 right-1/4 w-28 h-28 rounded-full bg-amber-400/15 blur-2xl" />
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage: `repeating-linear-gradient(-45deg, #fff 0px, #fff 1px, transparent 1px, transparent 10px)`,
            }}
          />
          {/* Arcs */}
          <svg
            className="absolute -right-4 -bottom-4 w-36 h-36 opacity-[0.08]"
            viewBox="0 0 144 144"
            fill="none"
          >
            <circle cx="144" cy="144" r="55" stroke="#F97316" strokeWidth="1" />
            <circle
              cx="144"
              cy="144"
              r="78"
              stroke="#FB923C"
              strokeWidth="0.75"
            />
            <circle
              cx="144"
              cy="144"
              r="104"
              stroke="#FBBF24"
              strokeWidth="0.5"
            />
          </svg>
        </div>

        <div className="relative z-10 px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-4">
          {/* Left: icon + plan info */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400/30 to-orange-500/20 border border-amber-400/30 flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5 text-amber-400 fill-amber-400/30" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-sm font-bold text-white leading-snug truncate">
                  {subscription.plan_name}
                </p>
                <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-emerald-300 bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                  Active
                </span>
              </div>
              <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                <div className="flex items-center gap-1 text-[11px] text-white/50">
                  <Tag className="w-3 h-3" />
                  <span className="font-semibold text-amber-300">
                    {subscription.discount_percentage}% off
                  </span>
                  <span>every order</span>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-white/50">
                  <CalendarDays className="w-3 h-3" />
                  <span>{subscription.days_remaining} days remaining</span>
                </div>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="hidden sm:block w-px h-10 bg-white/10 shrink-0" />

          {/* Price */}
          <div className="hidden sm:block shrink-0 text-right">
            <p className="text-[10px] uppercase tracking-wider text-white/40 font-semibold">
              Plan Price
            </p>
            <p className="text-sm font-bold text-white mt-0.5">
              {fmt(subscription.plan_price)}
            </p>
          </div>

          {/* CTA */}
          <button
            onClick={() => router.push("/subscription")}
            className="shrink-0 inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/18 border border-white/15 text-white text-xs font-semibold rounded-xl px-3.5 py-2 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Manage Plan
          </button>
        </div>

        {/* Fine print */}
        <div className="relative z-10 px-5 pb-2.5 flex items-center gap-2">
          <div className="h-px flex-1 bg-white/5" />
          <p className="text-[9px] text-white/20 px-1">
            Premium benefits active on all orders
          </p>
          <div className="h-px flex-1 bg-white/5" />
        </div>
      </div>
    );
  }

  // ── No subscription ──
  return (
    <div className="w-full rounded-2xl overflow-hidden relative bg-gradient-to-r from-[#1A0A00] via-[#2D1200] to-[#1A0800]">
      {/* Ambient glows */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-6 left-1/4 w-40 h-40 rounded-full bg-orange-500/18 blur-3xl" />
        <div className="absolute -bottom-4 right-1/3 w-28 h-28 rounded-full bg-amber-400/12 blur-2xl" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `repeating-linear-gradient(-45deg, #fff 0px, #fff 1px, transparent 1px, transparent 10px)`,
          }}
        />
        <svg
          className="absolute -right-4 -bottom-4 w-36 h-36 opacity-[0.07]"
          viewBox="0 0 144 144"
          fill="none"
        >
          <circle cx="144" cy="144" r="55" stroke="#F97316" strokeWidth="1" />
          <circle
            cx="144"
            cy="144"
            r="78"
            stroke="#FB923C"
            strokeWidth="0.75"
          />
          <circle
            cx="144"
            cy="144"
            r="104"
            stroke="#FBBF24"
            strokeWidth="0.5"
          />
        </svg>
      </div>

      <div className="relative z-10 px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-4">
        {/* Left */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400/30 to-orange-500/20 border border-amber-400/30 flex items-center justify-center shrink-0">
            <Crown className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <p className="text-[9px] uppercase tracking-widest font-bold text-amber-400/80">
              Premium Plan
            </p>
            <p className="text-sm font-bold text-white mt-0.5">
              Save up to 15% monthly
            </p>
            <p className="text-[11px] text-white/45 mt-0.5">
              Subscribe and enjoy exclusive discounts on every order
            </p>
          </div>
        </div>

        {/* CTA */}
        <button
          onClick={() => router.push("/subscription")}
          className="group shrink-0 inline-flex items-center gap-2  bg-orange-200 hover:bg-orange-300  text-[#1A0800] font-bold text-xs rounded-xl px-4 py-2.5 transition-all"
        >
          <Crown className="w-3.5 h-3.5 fill-[#1A0800]/40" />
          View Plans
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* Fine print */}
      <div className="relative z-10 px-5 pb-2.5 flex items-center gap-2">
        <div className="h-px flex-1 bg-white/5" />
        <p className="text-[9px] text-white/20 px-1">
          Cancel anytime · No hidden fees
        </p>
        <div className="h-px flex-1 bg-white/5" />
      </div>
    </div>
  );
}
