"use client";
import { Button } from "@/components/ui/button";
import ProductsCard from "./product-card";
import { useProducts } from "../data/product.hooks";

function ProductSkeleton() {
  return (
    <div className="border border-gray-200 rounded-lg sm:rounded-xl flex flex-col w-full font-body h-full bg-white animate-pulse">
      {/* Image Skeleton */}
      <div className="relative w-full aspect-video overflow-hidden rounded-lg sm:rounded-xl bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 flex-shrink-0" />

      {/* Content Skeleton */}
      <div className="flex flex-col flex-1 p-2.5 sm:p-3 gap-2 sm:gap-2.5">
        {/* Category & Title */}
        <div className="min-h-0 space-y-2">
          <div className="h-3 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded w-20" />
          <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded" />
          <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded w-3/4" />
        </div>

        {/* Rating Skeleton */}
        <div className="flex items-center gap-1">
          <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded w-16" />
        </div>

        {/* Price Skeleton */}
        <div className="pt-1 space-y-2">
          <div className="h-5 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded w-32" />
        </div>

        {/* Stock Info Skeleton */}
        <div className="h-3 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded w-24" />

        {/* Button Skeleton */}
        <div className="mt-auto pt-1">
          <div className="h-8 sm:h-9 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded w-full" />
        </div>
      </div>
    </div>
  );
}

function NearbyProducts() {
  const { data, isLoading, error } = useProducts();

  console.log(data);

  const products = data?.results || [];

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="w-full grid gap-3 sm:gap-4 sm:px-2 lg:px-0 md:gap-2 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {[...Array(10)].map((_, i) => (
            <ProductSkeleton key={i} />
          ))}
        </div>
      );
    }

    if (error) {
      return (
        <div className="w-full">
          <div className="text-center py-12 text-red-500">
            Failed to load products
          </div>
        </div>
      );
    }

    if (products.length === 0) {
      return (
        <div className="w-full">
          <div className="text-center py-12 text-muted-foreground">
            No products available
          </div>
        </div>
      );
    }

    return (
      <div className="w-full grid gap-3 sm:gap-4 sm:px-2 lg:px-0 md:gap-2 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {products.map((product) => (
          <ProductsCard key={product.id} product={product} />
        ))}
      </div>
    );
  };

  return (
    <div className="w-full bg-white mt-8">
      <div className="px-2 sm:px-0 mx-auto max-w-7xl">
        <div className="pb-4 flex items-end justify-between">
          <div>
            <h2 className="text-sm lg:text-base font-medium font-display text-gray-900">
              Nearby Products
            </h2>
          </div>
          <Button className="py-0! h-4" variant="link">
            View All
          </Button>
        </div>
        {renderContent()}
      </div>
    </div>
  );
}

export default NearbyProducts;
