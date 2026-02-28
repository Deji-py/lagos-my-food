"use client";
import { Button } from "@/components/ui/button";
import ProductsCard from "./product-card";
import {
  useNearbyDepotsProducts,
  usePublicProducts,
} from "../data/product.hooks";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { useLocationStore } from "@/features/location/state/location.store";
import Link from "next/link";
import { useState } from "react";
import { LocationSelectionDialog } from "@/components/shared/location-selection-dialog";

function ProductSkeleton() {
  return (
    <div className="border border-neutral-200 rounded-lg  overflow-hidden flex flex-col w-full font-body h-full bg-white animate-pulse">
      {/* Image Skeleton */}
      <div className="relative w-full aspect-video overflow-hidden  bg-linear-to-r from-neutral-200 via-neutral-100 to-neutral-200  shrink-0" />

      {/* Content Skeleton */}
      <div className="flex flex-col flex-1 p-2.5 sm:p-3 gap-2 sm:gap-2.5">
        {/* Category & Title */}
        <div className="min-h-0 space-y-2">
          <div className="h-3  bg-linear-to-r from-neutral-200 via-neutral-100 to-neutral-200 rounded w-20" />
          <div className="h-4  bg-linear-to-r from-neutral-200 via-neutral-100 to-neutral-200 rounded" />
          <div className="h-4  bg-linear-to-r from-neutral-200 via-neutral-100 to-neutral-200 rounded w-3/4" />
        </div>

        {/* Button Skeleton */}
        <div className="mt-auto pt-1">
          <div className="h-8 sm:h-9  bg-linear-to-r from-neutral-200 via-neutral-100 to-neutral-200 rounded w-full" />
        </div>
      </div>
    </div>
  );
}

function NearbyProducts() {
  const [showLocationDialog, setShowLocationDialog] = useState(false);

  // Authentication and location state
  const session = useAuthStore((state) => state.session);
  const location = useLocationStore((state) => state.location);

  // Call all hooks unconditionally (MUST be before any conditional returns)
  // Fetch nearby depot products for authenticated users
  const { data: nearbyProductsData, isLoading: isLoadingNearby } =
    useNearbyDepotsProducts(
      {
        latitude: location?.latitude as number,
        longitude: location?.longitude as number,
        page_size: 30,
      },
      {
        enabled: !!session && !!location?.latitude && !!location?.longitude,
      },
    );

  // Fetch public products for non-authenticated users
  const { data: publicProductsData, isLoading: isLoadingPublic } =
    usePublicProducts({ page_size: 5 }, { enabled: !session });

  // For authenticated users without a location, hide the entire section
  if (session && !location) {
    return null;
  }

  // Determine which data to use
  const isLoading = session ? isLoadingNearby : isLoadingPublic;

  const nearbyProducts = nearbyProductsData?.results || [];
  const publicProducts = publicProductsData?.results || [];
  const products = session ? nearbyProducts : publicProducts;

  console.log(products);

  // If loading, show skeleton
  if (isLoading) {
    return (
      <div className="w-full mt-8">
        <div className="px-4 mx-auto max-w-7xl">
          <div className="pb-4 flex items-end justify-between">
            <div>
              <h2 className="text-sm lg:text-base font-medium font-display text-neutral-900">
                {session ? "Products Nearby" : "Nearby Products"}
              </h2>
            </div>
            <Link href="/shop">
              <Button className="py-0! h-4" variant="link">
                View All
              </Button>
            </Link>
          </div>
          <div className="w-full grid gap-3 sm:gap-4 sm:px-2 lg:px-0 md:gap-2 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {[...Array(10)].map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // If no products after loading, hide the entire section
  if (products.length === 0) {
    return null;
  }

  // Show products
  return (
    <>
      <div className="w-full mt-8">
        <div className="px-2 mx-auto max-w-7xl">
          <div className="pb-4 flex items-end justify-between">
            <div>
              <h2 className="text-sm lg:text-base font-medium font-display text-neutral-900">
                {session ? "Products Nearby" : "Nearby Products"}
              </h2>
            </div>
            <Link href="/shop">
              <Button className="py-0! h-4" variant="link">
                View All
              </Button>
            </Link>
          </div>
          <div className="w-full grid gap-2 sm:gap-4 sm:px-2 lg:px-0 md:gap-2 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {products.map((product) => (
              <ProductsCard key={product.id} product={product as any} />
            ))}
          </div>
          {/* Continue Shopping Button */}
          <div className="flex justify-center mt-8">
            <Link href="/shop">
              <Button>View All Products</Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Location Selection Dialog */}
      <LocationSelectionDialog
        open={showLocationDialog}
        onOpenChange={setShowLocationDialog}
      />
    </>
  );
}

export default NearbyProducts;
