"use client";

import { Button } from "@/components/ui/button";
import MarketCard from "./market-card";
import { useDepots } from "../data/depot.hooks";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { MapPin, Store } from "lucide-react";
import { useLocationStore } from "@/features/location/state/location.store";
import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Depot } from "../data/depot.type";

function SectionShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col pt-8 justify-center items-center">
      <div className="w-full max-w-7xl">{children}</div>
    </div>
  );
}

function SectionHeader({ router }: { router: any }) {
  return (
    <div className="pb-4 flex items-end justify-between px-4">
      <h2 className="text-sm sm:text-base font-medium font-display text-neutral-900">
        Nearby Markets
      </h2>
      <Button
        className="py-0! h-4"
        variant="link"
        onClick={() => router.push("/shop/nearby")}
      >
        View All
      </Button>
    </div>
  );
}

function MarketCarousel({ depots, router }: { depots: Depot[]; router: any }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);

    // Determine active card index based on scroll position
    const cards = el.querySelectorAll<HTMLElement>("[data-card]");
    let closest = 0;
    let minDist = Infinity;
    cards.forEach((card, i) => {
      // distance between card's left edge and the scroll container's left edge
      const dist = Math.abs(card.offsetLeft - el.scrollLeft - 16); // 16 = px-4
      if (dist < minDist) {
        minDist = dist;
        closest = i;
      }
    });
    setActiveIndex(closest);
  }, []);

  useEffect(() => {
    const t = setTimeout(updateScrollState, 80);
    return () => clearTimeout(t);
  }, [depots, updateScrollState]);

  const scrollBy = useCallback((dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const amount = card ? card.offsetWidth + 12 : el.clientWidth;
    el.scrollBy({
      left: dir === "left" ? -amount : amount,
      behavior: "smooth",
    });
  }, []);

  const scrollToIndex = useCallback((index: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const cards = el.querySelectorAll<HTMLElement>("[data-card]");
    const card = cards[index];
    if (!card) return;
    el.scrollTo({ left: card.offsetLeft - 16, behavior: "smooth" });
  }, []);

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Left button */}
      <button
        onClick={() => scrollBy("left")}
        aria-label="Previous"
        className={[
          "hidden sm:flex cursor-pointer",
          "absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-20",
          "w-9 h-9 rounded-full items-center justify-center",
          "bg-white border border-neutral-200 shadow-md",
          "text-muted-foreground hover:text-neutral-900 hover:bg-neutral-50",
          "transition-all duration-200",
          isHovered && canScrollLeft
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none",
        ].join(" ")}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path
            d="M15 18l-6-6 6-6"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Scroll track */}
      <div
        ref={scrollRef}
        onScroll={updateScrollState}
        className="
          flex gap-3
          overflow-x-auto scroll-smooth
          snap-x snap-mandatory
          pb-3
          px-4 sm:px-2
          [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]
        "
        style={{ scrollPaddingLeft: "1rem" }}
      >
        {depots.map((depot) => (
          <div
            key={depot.id}
            data-card
            className="
              snap-start shrink-0
              w-[calc(100vw-2.5rem)]
              sm:w-[calc(50%-6px)]
              lg:w-[calc(33.333%-8px)]
            "
          >
            <MarketCard
              depot={depot}
              onClick={() => router.push(`/shop/${depot.id}`)}
            />
          </div>
        ))}
        <div className="shrink-0 w-1 sm:w-0" aria-hidden />
      </div>

      {/* Right button */}
      <button
        onClick={() => scrollBy("right")}
        aria-label="Next"
        className={[
          "hidden sm:flex cursor-pointer",
          "absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-20",
          "w-9 h-9 rounded-full items-center justify-center",
          "bg-white border border-neutral-200 shadow-md",
          "text-muted-foreground hover:text-neutral-900 hover:bg-neutral-50",
          "transition-all duration-200",
          isHovered && canScrollRight
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none",
        ].join(" ")}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path
            d="M9 18l6-6-6-6"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Dots — mobile only, clickable, active dot expands */}
      <div className="flex sm:hidden justify-center items-center gap-1.5 mt-3">
        {depots.map((_, i) => (
          <button
            key={i}
            onClick={() => scrollToIndex(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={[
              "rounded-full transition-all duration-300 cursor-pointer",
              i === activeIndex
                ? "w-5 h-1.5 bg-neutral-700"
                : "w-1.5 h-1.5 bg-neutral-300 hover:bg-neutral-400",
            ].join(" ")}
          />
        ))}
      </div>
    </div>
  );
}

function NearbyMarket() {
  const router = useRouter();
  const location = useLocationStore((state) => state.location);
  const session = useAuthStore((state) => state.session);

  const { data, isLoading, error } = useDepots(
    {
      latitude: location?.latitude || 0,
      longitude: location?.longitude || 0,
    },
    { enabled: !!location && !!session },
  );

  const depots = data?.results || [];

  if (!session) {
    return (
      <SectionShell>
        <SectionHeader router={router} />
        <div className="mx-4 py-8 sm:py-10 flex flex-col items-center justify-center border-2 border-dashed border-neutral-300 rounded-lg bg-neutral-50">
          <Store className="w-10 h-10 sm:w-12 sm:h-12 text-neutral-400 mb-3" />
          <h3 className="text-sm sm:text-base font-semibold text-neutral-900 mb-2 text-center">
            Sign In to Browse Markets
          </h3>
          <p className="text-xs text-neutral-600 text-center max-w-xs mb-4 px-2">
            Create an account or sign in to discover nearby markets and order
            fresh products.
          </p>
        </div>
      </SectionShell>
    );
  }

  if (isLoading) {
    return (
      <SectionShell>
        <SectionHeader router={router} />
        <div className="flex gap-3 overflow-hidden px-4">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="shrink-0 w-[calc(100vw-2.5rem)] sm:w-[calc(50%-6px)] lg:w-[calc(33.333%-8px)] h-40 rounded-2xl bg-neutral-200 animate-pulse"
            />
          ))}
        </div>
      </SectionShell>
    );
  }

  if (!depots.length || error) {
    return (
      <SectionShell>
        <SectionHeader router={router} />
        <div className="mx-4 py-8 sm:py-10 flex flex-col items-center justify-center border-2 border-dashed border-neutral-300 rounded-lg bg-neutral-50">
          <MapPin className="w-10 h-10 sm:w-12 sm:h-12 text-neutral-400 mb-3" />
          <h3 className="text-sm sm:text-base font-semibold text-neutral-900 mb-2 text-center">
            No Markets in Your Area
          </h3>
          <p className="text-xs sm:text-sm text-neutral-600 text-center max-w-xs mb-4 px-2">
            We&apos;re currently not operating in your location. Check back soon
            as we expand!
          </p>
          <Button variant="outline" size="sm">
            Change Location
          </Button>
        </div>
      </SectionShell>
    );
  }

  return (
    <SectionShell>
      <SectionHeader router={router} />
      <MarketCarousel depots={depots} router={router} />
    </SectionShell>
  );
}

export default NearbyMarket;
