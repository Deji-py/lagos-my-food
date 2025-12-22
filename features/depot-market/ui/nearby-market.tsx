"use client";

import { Button } from "@/components/ui/button";
import MarketCard from "./market-card";
import { useDepots } from "../data/depot.hooks";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { MapPin, Store } from "lucide-react";

function NearbyMarket() {
  const { data, isLoading, error } = useDepots();
  const session = useAuthStore((state) => state.session);

  const depots = data?.data || [];

  // No session state
  if (!session) {
    return (
      <div className="flex flex-col pt-8 justify-center items-center">
        <div className="w-full max-w-7xl px-2 sm:px-4">
          <div className="pb-4 flex items-end justify-between">
            <h2 className="text-sm sm:text-base lg:text-base font-medium font-display text-gray-900">
              Nearby Markets
            </h2>
            <Button className="py-0! h-4" variant="link">
              View All
            </Button>
          </div>
          <div className="py-8 sm:py-10 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
            <Store className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400 mb-3" />
            <h3 className="text-sm sm:text-base font-semibold text-gray-900 mb-2 text-center">
              Sign In to Browse Markets
            </h3>
            <p className="text-xs  text-gray-600 text-center max-w-xs mb-4 px-2">
              Create an account or sign in to discover nearby markets and order
              fresh products.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex flex-col pt-8 justify-center items-center">
        <div className="w-full max-w-7xl px-2 sm:px-4">
          <div className="pb-4 flex items-end justify-between">
            <h2 className="text-sm sm:text-base lg:text-base font-medium font-display text-gray-900">
              Nearby Markets
            </h2>
            <Button className="py-0! h-4" variant="link">
              View All
            </Button>
          </div>
          <div className="h-32 sm:h-40 w-full rounded-lg bg-gray-200 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!depots || depots.length === 0 || error) {
    return (
      <div className="flex flex-col pt-8 justify-center items-center">
        <div className="w-full max-w-7xl px-2 sm:px-4">
          <div className="pb-4 flex items-end justify-between">
            <h2 className="text-sm sm:text-base lg:text-base font-medium font-display text-gray-900">
              Nearby Markets
            </h2>
            <Button className="py-0! h-4" variant="link">
              View All
            </Button>
          </div>
          <div className="py-8 sm:py-10 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
            <MapPin className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400 mb-3" />
            <h3 className="text-sm sm:text-base font-semibold text-gray-900 mb-2 text-center">
              No Markets in Your Area
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 text-center max-w-xs mb-4 px-2">
              We&apos;re currently not operating in your location. Check back
              soon as we expand!
            </p>
            <Button variant="outline" size="sm">
              Change Location
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col pt-8 justify-center items-center">
      <div className="w-full max-w-7xl px-2 sm:px-0">
        <div className="pb-4 flex items-end justify-between">
          <h2 className="text-sm sm:text-base lg:text-base font-medium font-display text-gray-900">
            Nearby Markets
          </h2>
          <Button className="py-0! h-4" variant="link">
            View All
          </Button>
        </div>

        {/* Carousel */}
        <Swiper
          modules={[Pagination]}
          spaceBetween={16}
          slidesPerView={1}
          breakpoints={{
            640: { slidesPerView: 2, spaceBetween: 12 },
            1024: { slidesPerView: 3, spaceBetween: 16 },
          }}
          pagination={{
            clickable: true,
            dynamicBullets: true,
          }}
          className="market-carousel"
        >
          {depots.map((depot) => (
            <SwiperSlide key={depot.id}>
              <MarketCard depot={depot} />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      <style jsx>{`
        :global(.market-carousel .swiper-pagination) {
          position: relative;
          margin-top: 16px;
          bottom: auto;
        }

        :global(.market-carousel .swiper-pagination-bullet) {
          width: 8px;
          height: 8px;
          background: #d1d5db;
          opacity: 1;
          transition: all 0.3s ease;
        }

        :global(.market-carousel .swiper-pagination-bullet-active) {
          width: 24px;
          background: #1e1e1e;
          border-radius: 4px;
        }

        :global(
            .market-carousel
              .swiper-pagination-horizontal.swiper-pagination-bullets
          ) {
          gap: 8px;
        }
      `}</style>
    </div>
  );
}

export default NearbyMarket;
