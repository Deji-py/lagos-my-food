"use client";
import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination";
import {
  LogIn,
  MapPin,
  Search as SearchIcon,
  X,
  ArrowLeft,
  Store,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { useLocationStore } from "@/features/location/state/location.store";
import { useDepots } from "@/features/depot-market/data/depot.hooks";
import MarketCard from "@/features/depot-market/ui/market-card";

function NearbyDepotsPage() {
  const router = useRouter();
  const session = useAuthStore((state) => state.session);
  const location = useLocationStore((state) => state.location);

  const [searchQuery, setSearchQuery] = useState("");
  const [pendingSearch, setPendingSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Fetch all nearby depots
  const {
    data: depotsData,
    isLoading,
    error,
  } = useDepots(
    {
      latitude: location?.latitude || 0,
      longitude: location?.longitude || 0,
    },
    { enabled: !!location && !!session },
  );

  const allDepots = depotsData?.results || [];

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(pendingSearch);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [pendingSearch]);

  // Filter depots by search query
  const filteredDepots = useMemo(() => {
    if (!searchQuery.trim()) {
      return allDepots;
    }

    return allDepots.filter(
      (depot) =>
        depot.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        depot.code.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [allDepots, searchQuery]);

  // Pagination logic
  const totalPages = Math.ceil(filteredDepots.length / itemsPerPage);
  const paginatedDepots = filteredDepots.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const handleClearSearch = () => {
    setSearchQuery("");
    setPendingSearch("");
    setCurrentPage(1);
  };

  // Show login prompt if not authenticated
  if (!session) {
    return (
      <div className="min-h-screen px-4 py-8">
        <div className="w-full max-w-7xl mx-auto">
          {/* Back button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="flex items-center gap-2 mb-8 text-neutral-600 hover:text-neutral-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>

          {/* Page title */}
          <div className="mb-8 text-center sm:text-start">
            <h1 className="text-xl sm:text-3xl font-bold font-display text-neutral-900 mb-2">
              Nearby Markets
            </h1>
            <p className="text-neutral-600">Browse all markets in your area</p>
          </div>

          {/* Auth required message */}
          <Empty>
            <EmptyMedia>
              <LogIn className="w-12 h-12 text-neutral-400" />
            </EmptyMedia>
            <EmptyHeader>Sign In Required</EmptyHeader>
            <EmptyTitle>See All Nearby Markets</EmptyTitle>
            <EmptyDescription>
              Create an account or sign in to discover all nearby markets and
              order fresh products.
            </EmptyDescription>
            <Button
              onClick={() => router.push("/login")}
              className="mt-6 bg-orange-500 hover:bg-orange-600 text-white"
            >
              Sign In Now
            </Button>
          </Empty>
        </div>
      </div>
    );
  }

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen  px-4 py-8">
        <div className="w-full max-w-7xl mx-auto">
          {/* Back button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="flex items-center gap-2 mb-8 text-neutral-600 hover:text-neutral-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>

          {/* Page title */}
          <div className="mb-8 text-center sm:text-start">
            <h1 className="text-xl sm:text-3xl font-bold font-display text-neutral-900 mb-2">
              Nearby Markets
            </h1>
            <p className="text-neutral-600">Browse all markets in your area</p>
          </div>

          {/* Loading skeleton grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="h-48 rounded-2xl bg-neutral-200 animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (error || !allDepots.length) {
    return (
      <div className="min-h-screen  px-4 py-8">
        <div className="w-full max-w-7xl mx-auto">
          {/* Back button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="flex items-center gap-2 mb-8 text-neutral-600 hover:text-neutral-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>

          {/* Page title */}
          <div className="mb-8 text-center sm:text-start">
            <h1 className="text-xl sm:text-3xl font-bold font-display text-neutral-900 mb-2">
              Nearby Markets
            </h1>
            <p className="text-neutral-600">Browse all markets in your area</p>
          </div>

          {/* Empty state */}
          <Empty>
            <EmptyMedia>
              <MapPin className="w-12 h-12 text-neutral-400" />
            </EmptyMedia>
            <EmptyHeader>No Markets Found</EmptyHeader>
            <EmptyTitle>No markets in your area</EmptyTitle>
            <EmptyDescription>
              We&apos;re currently not operating in your location. Check back
              soon as we expand!
            </EmptyDescription>
            <Button
              onClick={() => router.push("/onboarding/location")}
              variant="outline"
              className="mt-6"
            >
              Change Location
            </Button>
          </Empty>
        </div>
      </div>
    );
  }

  // Main content
  return (
    <div className="min-h-screen  px-4 py-8">
      <div className="w-full max-w-7xl mx-auto">
        {/* Back button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="flex items-center gap-2 mb-8 text-neutral-600 hover:text-neutral-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>

        {/* Page header */}
        <div className="mb-8 text-center sm:text-start">
          <h1 className="text-xl sm:text-3xl font-bold font-display text-neutral-900 mb-2">
            Nearby Markets
          </h1>
          <p className="text-neutral-600">
            Showing {filteredDepots.length} market
            {filteredDepots.length !== 1 ? "s" : ""} in your area
          </p>
        </div>

        {/* Search bar */}
        <div className="mb-8 text-center sm:text-start">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <Input
              placeholder="Search markets by name or code..."
              value={pendingSearch}
              onChange={(e) => setPendingSearch(e.target.value)}
              className="pl-10 pr-10 py-2.5 rounded-lg border border-neutral-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
            />
            {pendingSearch && (
              <button
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Results info */}
        {searchQuery && (
          <div className="mb-6 text-sm text-neutral-600">
            Found {filteredDepots.length} market
            {filteredDepots.length !== 1 ? "s" : ""} matching "{searchQuery}"
          </div>
        )}

        {/* Markets grid */}
        {filteredDepots.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
              {paginatedDepots.map((depot) => (
                <div
                  key={depot.id}
                  onClick={() => router.push(`/shop/${depot.id}`)}
                  className="cursor-pointer"
                >
                  <MarketCard depot={depot} />
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center mb-8">
                <Pagination>
                  <PaginationContent>
                    {currentPage > 1 && (
                      <PaginationItem>
                        <PaginationPrevious
                          onClick={() =>
                            setCurrentPage((prev) => Math.max(prev - 1, 1))
                          }
                          className="cursor-pointer"
                        />
                      </PaginationItem>
                    )}

                    {/* Page numbers with ellipsis */}
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (pageNum) => {
                        const isCurrentPage = pageNum === currentPage;
                        const isNearCurrent =
                          Math.abs(pageNum - currentPage) <= 1;
                        const isFirstOrLast =
                          pageNum === 1 || pageNum === totalPages;

                        if (!isNearCurrent && !isFirstOrLast) {
                          return null;
                        }

                        if (
                          pageNum > 1 &&
                          pageNum < totalPages &&
                          !isNearCurrent &&
                          isFirstOrLast
                        ) {
                          const prevPage =
                            pageNum === 2
                              ? 1
                              : Array.from(
                                  { length: totalPages },
                                  (_, i) => i + 1,
                                ).find((p) => p < pageNum && p > currentPage);

                          if (prevPage && prevPage !== pageNum - 1) {
                            return (
                              <PaginationItem key={`ellipsis-${pageNum}`}>
                                <PaginationEllipsis />
                              </PaginationItem>
                            );
                          }
                        }

                        return (
                          <PaginationItem key={pageNum}>
                            <PaginationLink
                              isActive={isCurrentPage}
                              onClick={() => setCurrentPage(pageNum)}
                              className="cursor-pointer"
                            >
                              {pageNum}
                            </PaginationLink>
                          </PaginationItem>
                        );
                      },
                    )}

                    {currentPage < totalPages && (
                      <PaginationItem>
                        <PaginationNext
                          onClick={() =>
                            setCurrentPage((prev) =>
                              Math.min(prev + 1, totalPages),
                            )
                          }
                          className="cursor-pointer"
                        />
                      </PaginationItem>
                    )}
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </>
        ) : (
          /* No results message */
          <Empty>
            <EmptyMedia>
              <Store className="w-12 h-12 text-neutral-400" />
            </EmptyMedia>
            <EmptyHeader>No Markets Found</EmptyHeader>
            <EmptyTitle>No markets match your search</EmptyTitle>
            <EmptyDescription>
              Try adjusting your search terms or location
            </EmptyDescription>
            <Button
              onClick={handleClearSearch}
              variant="outline"
              className="mt-6"
            >
              Clear Search
            </Button>
          </Empty>
        )}
      </div>
    </div>
  );
}

export default NearbyDepotsPage;
