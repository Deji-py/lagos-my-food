"use client";

import { useState } from "react";
import { ArrowRight, X, Check, Crown } from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/features/auth/state/auth.store";

const PERKS = [
  "Up to 15% off every order",
  "Priority delivery",
  "Exclusive member deals",
];

export function SubscriptionAdCard({ onDismiss }: { onDismiss?: () => void }) {
  const [dismissed, setDismissed] = useState(false);

  const session = useAuthStore((state) => state.session);

  const isAuthenticated = !!session;

  if (dismissed || !isAuthenticated) return null;

  return (
    <div className="w-full max-w-7xl px-2 mx-auto">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1A0A00] via-[#2D1200] to-[#1A0800] ">
        {/* Glow blobs */}
        <div className="pointer-events-none absolute -top-8 left-1/4 w-48 h-48 rounded-full bg-orange-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-6 right-1/3 w-36 h-36 rounded-full bg-amber-400/15 blur-2xl" />
        <div className="pointer-events-none absolute top-0 right-0 w-32 h-32 rounded-full bg-orange-600/10 blur-2xl" />

        {/* Diagonal texture */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `repeating-linear-gradient(-45deg, #fff 0px, #fff 1px, transparent 1px, transparent 10px)`,
          }}
        />

        {/* Decorative arcs — right */}
        <svg
          className="pointer-events-none absolute -right-6 -bottom-6 w-40 h-40 opacity-[0.07]"
          viewBox="0 0 160 160"
          fill="none"
        >
          <circle cx="160" cy="160" r="55" stroke="#F97316" strokeWidth="1" />
          <circle
            cx="160"
            cy="160"
            r="78"
            stroke="#FB923C"
            strokeWidth="0.75"
          />
          <circle
            cx="160"
            cy="160"
            r="104"
            stroke="#FBBF24"
            strokeWidth="0.5"
          />
        </svg>

        {/* Dismiss */}
        {onDismiss && (
          <button
            onClick={() => {
              setDismissed(true);
              onDismiss();
            }}
            className="absolute top-3 right-3 z-20 w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <X className="w-3 h-3 text-white/50" />
          </button>
        )}

        {/* ── Horizontal content ── */}
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-4 px-5 py-4 sm:pr-5 pr-10">
          {/* Crown + headline */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400/30 to-orange-500/20 border border-amber-400/30 flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5 text-amber-400 fill-amber-400/30" />
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-widest font-bold text-amber-400/80">
                Premium Plan
              </p>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-xl font-black text-white leading-none">
                  15%
                </span>
                <span className="text-xs font-semibold text-orange-300/80">
                  off every month
                </span>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="hidden sm:block w-px h-10 bg-white/10 shrink-0" />

          {/* Perks */}
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 flex-1 min-w-0">
            {PERKS.map((perk) => (
              <div key={perk} className="flex items-center gap-1.5">
                <div className="w-3.5 h-3.5 rounded-full bg-amber-400/20 flex items-center justify-center shrink-0">
                  <Check className="w-2 h-2 text-amber-400" strokeWidth={3} />
                </div>
                <span className="text-[11px] text-white/60 whitespace-nowrap">
                  {perk}
                </span>
              </div>
            ))}
          </div>

          {/* CTA */}
          <Link
            href="/subscription"
            className="group shrink-0 inline-flex items-center gap-2 bg-orange-200 hover:bg-orange-300 text-[#1A0800] font-bold text-xs rounded-xl px-4 py-2.5 transition-all duration-150 shadow-md shadow-orange-900/30 whitespace-nowrap"
          >
            <Crown className="w-3.5 h-3.5 fill-[#1A0800]/40" />
            Subscribe Now
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {/* Fine print strip */}
        <div className="relative z-10 px-5 pb-2.5 flex items-center gap-2">
          <div className="h-px flex-1 bg-white/5" />
          <p className="text-[9px] text-white/20">
            Cancel anytime · No hidden fees · Instant savings
          </p>
          <div className="h-px flex-1 bg-white/5" />
        </div>
      </div>
    </div>
  );
}

export default SubscriptionAdCard;
