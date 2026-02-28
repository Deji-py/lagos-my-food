"use client";
import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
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
  MapPin,
  Search as SearchIcon,
  SlidersHorizontal,
  X,
  RotateCcw,
} from "lucide-react";
import Image from "next/image";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { useLocationStore } from "@/features/location/state/location.store";
import { useNearbyDepotsProducts } from "@/features/products/data/product.hooks";
import { NearbyDepotProduct } from "@/features/products/data/product.types";
import ProductsCard from "@/features/products/ui/product-card";
import { Slider } from "@/components/ui/slider";
import NearbyMarket from "@/features/depot-market/ui/nearby-market";
import SubscriptionAdCard from "@/components/shared/subscriptionadcard";
import UnAuthenticatedFallback from "@/components/shared/unauthenticated-fallback";
import { useRouter } from "next/navigation";

// Curated free food images from Unsplash (stable URLs)
const FOOD_IMAGES = [
  {
    src: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=280&h=280&fit=crop&auto=format",
    alt: "Fresh vegetables",
    style: "top-4 right-[12%] w-32 h-32 rotate-6",
  },
  {
    src: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=240&h=240&fit=crop&auto=format",
    alt: "Colorful fruits",
    style: "top-8 right-[32%] w-24 h-24 -rotate-3",
  },
  {
    src: "https://images.unsplash.com/photo-1553546895-531931aa1aa8?w=300&h=300&fit=crop&auto=format",
    alt: "Fresh tomatoes",
    style: "bottom-4 right-[8%] w-28 h-28 rotate-12",
  },
  {
    src: "https://images.unsplash.com/photo-1518977822534-7049a61ee0c2?w=220&h=220&fit=crop&auto=format",
    alt: "Peppers",
    style: "bottom-2 right-[28%] w-20 h-20 -rotate-6",
  },
  {
    src: "https://images.unsplash.com/photo-1609501676725-7186f017a4b7?w=260&h=260&fit=crop&auto=format",
    alt: "Yams",
    style:
      "top-1/2 -translate-y-1/2 right-[48%] w-16 h-16 rotate-3 hidden xl:block",
  },
];

interface FilterPanelProps {
  pendingSearch: string;
  setPendingSearch: (value: string) => void;
  categories: string[];
  selectedCategories: string[];
  toggleCategory: (category: string) => void;
  setCurrentPage: (page: number) => void;
  priceRange: [number, number];
  setPriceRange: (range: [number, number]) => void;
  maxPrice: number;
  handleResetFilters: () => void;
  activeFilterCount: number;
}

function FilterPanel({
  pendingSearch,
  setPendingSearch,
  categories,
  selectedCategories,
  toggleCategory,
  setCurrentPage,
  priceRange,
  setPriceRange,
  maxPrice,
  handleResetFilters,
  activeFilterCount,
}: FilterPanelProps) {
  return (
    <div className="space-y-5">
      {/* Search */}
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Search
        </Label>
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400 pointer-events-none" />
          <Input
            placeholder="Find products…"
            value={pendingSearch}
            onChange={(e) => setPendingSearch(e.target.value)}
            className="pl-8 h-9 text-sm border-neutral-200 bg-neutral-50 focus:bg-white rounded-lg"
          />
          {pendingSearch && (
            <button
              onClick={() => setPendingSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Categories */}
      <div className="space-y-2 pt-4 border-t border-neutral-100">
        <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Categories
        </Label>
        <div className="space-y-2 mt-2">
          {categories.length > 0 ? (
            categories.map((cat) => (
              <div key={cat} className="flex items-center gap-2.5">
                <Checkbox
                  id={cat}
                  checked={selectedCategories.includes(cat)}
                  onCheckedChange={() => {
                    toggleCategory(cat);
                    setCurrentPage(1);
                  }}
                  className="rounded"
                />
                <label
                  htmlFor={cat}
                  className="text-sm text-neutral-700 cursor-pointer leading-none"
                >
                  {cat}
                </label>
              </div>
            ))
          ) : (
            <p className="text-xs text-neutral-400 italic">No categories yet</p>
          )}
        </div>
      </div>

      {/* Price */}
      <div className="space-y-3 pt-4 border-t border-neutral-100">
        <Label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Price Range (₦)
        </Label>
        <Slider
          value={priceRange}
          onValueChange={(v) => {
            if (Array.isArray(v)) {
              setPriceRange([v[0], v[1]]);
              setCurrentPage(1);
            }
          }}
          min={0}
          max={maxPrice}
          step={1000}
          className="w-full"
        />
        <div className="flex justify-between text-xs font-semibold text-neutral-700">
          <span className="bg-neutral-100 px-2 py-1 rounded-md">
            ₦{priceRange[0].toLocaleString()}
          </span>
          <span className="bg-neutral-100 px-2 py-1 rounded-md">
            ₦{priceRange[1].toLocaleString()}
          </span>
        </div>
      </div>

      {/* Reset */}
      {activeFilterCount > 0 && (
        <button
          onClick={handleResetFilters}
          className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 font-medium pt-2 transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          Reset all filters
        </button>
      )}
    </div>
  );
}

function ShopPage() {
  const session = useAuthStore((state) => state.session);
  const location = useLocationStore((state) => state.location);

  const router = useRouter();

  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [pendingSearch, setPendingSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500000]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const pageSize = 12;
  const maxPrice = 500000;

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(pendingSearch);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [pendingSearch]);

  const { data: productsData, isLoading: isLoadingProducts } =
    useNearbyDepotsProducts(
      {
        latitude: location?.latitude,
        longitude: location?.longitude,
        search: searchQuery || undefined,
        page: currentPage,
        page_size: pageSize,
      },
      {
        enabled:
          !!session?.access && !!location?.latitude && !!location?.longitude,
      },
    );

  const products = (productsData?.results as NearbyDepotProduct[]) || [];
  const totalCount = productsData?.count || 0;
  const totalPages = Math.ceil(totalCount / pageSize);

  const categories = useMemo(() => {
    const cats = new Set(products.map((p) => p.category_name));
    return Array.from(cats).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(product.category_name)
      )
        return false;
      const price = parseFloat(product.selling_price);
      if (price < priceRange[0] || price > priceRange[1]) return false;
      return true;
    });
  }, [products, selectedCategories, priceRange]);

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category],
    );
  };

  const handleResetFilters = () => {
    setSelectedCategories([]);
    setSearchQuery("");
    setPendingSearch("");
    setPriceRange([0, maxPrice]);
    setCurrentPage(1);
  };

  const activeFilterCount =
    selectedCategories.length +
    (priceRange[0] > 0 || priceRange[1] < maxPrice ? 1 : 0) +
    (searchQuery ? 1 : 0);

  // ── Not logged in ──
  if (!session?.access) {
    return <UnAuthenticatedFallback />;
  }

  // ── No location ──
  if (!location?.latitude || !location?.longitude) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-neutral-50">
        <Empty className="border-0 bg-white shadow-lg max-w-md">
          <EmptyHeader>
            <EmptyMedia
              variant="icon"
              className="bg-orange-100 text-orange-600"
            >
              <MapPin className="w-6 h-6" />
            </EmptyMedia>
            <EmptyTitle className="text-2xl font-bold text-neutral-900">
              Location Required
            </EmptyTitle>
            <EmptyDescription className="text-neutral-600">
              Please set your location to see nearby products and depots.
            </EmptyDescription>
          </EmptyHeader>
          <Button
            onClick={() => router.push("/onboarding/location")}
            className="w-full h-11 gap-2"
          >
            <MapPin className="w-4 h-4" /> Set Location
          </Button>
        </Empty>
      </div>
    );
  }

  return (
    <div className="min-h-screen ">
      {/* ── Hero Banner ── */}
      <div className="relative overflow-hidden bg-[#0D1F0F] min-h-[220px] sm:min-h-[260px]">
        {/* Organic blob shapes */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-[#BBFF99]/10 blur-3xl" />
          <div className="absolute top-0 left-1/3 w-48 h-48 rounded-full bg-primary/15 blur-2xl" />
          <div className="absolute -bottom-10 right-1/4 w-56 h-56 rounded-full bg-[#FF9900]/10 blur-3xl" />
        </div>

        {/* Diagonal texture lines */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `repeating-linear-gradient(
              -45deg,
              #fff 0px,
              #fff 1px,
              transparent 1px,
              transparent 12px
            )`,
          }}
        />

        {/* Floating food images */}
        <div className="absolute inset-0 pointer-events-none hidden sm:block">
          {FOOD_IMAGES.map((img, i) => (
            <div
              key={i}
              className={`absolute ${img.style} overflow-hidden rounded-2xl shadow-2xl ring-2 ring-white/10`}
              style={{ opacity: 0.75 }}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                className="object-cover"
                sizes="160px"
              />
              {/* Overlay tint */}
              <div className="absolute inset-0 bg-[#0D1F0F]/20" />
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="max-w-xl">
            {/* Location pill */}
            <div className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-sm border border-white/15 rounded-full px-3 py-1 mb-4">
              <MapPin className="w-3 h-3 text-[#BBFF99]" />
              <span className="text-xs text-white/80 font-medium truncate max-w-[220px]">
                {location?.address || "Your area"}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight tracking-tight">
              Fresh from the{" "}
              <span className="text-[#BBFF99]" style={{ fontStyle: "italic" }}>
                market
              </span>
            </h1>
            <p className="mt-2 text-sm text-white/60 max-w-sm leading-relaxed">
              Browse produce from trusted depots near you — farm-fresh,
              delivered fast.
            </p>

            {/* Quick stats */}
            <div className="flex items-center gap-4 mt-5">
              <div className="text-center">
                <p className="text-lg font-bold text-white">{totalCount}</p>
                <p className="text-[10px] text-white/50 uppercase tracking-wider">
                  Products
                </p>
              </div>
              <div className="w-px h-8 bg-white/10" />
              <div className="text-center">
                <p className="text-lg font-bold text-white">
                  {categories.length}
                </p>
                <p className="text-[10px] text-white/50 uppercase tracking-wider">
                  Categories
                </p>
              </div>
              <div className="w-px h-8 bg-white/10" />
              <div className="text-center">
                <p className="text-lg font-bold text-[#BBFF99]">Fresh</p>
                <p className="text-[10px] text-white/50 uppercase tracking-wider">
                  Daily
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* ── Nearby Markets ── */}
      <NearbyMarket />
      {/* ── Main Content ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
        {/* Mobile filter bar */}
        <div className="flex items-center gap-3 mb-5 lg:hidden">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400 pointer-events-none" />
            <Input
              placeholder="Search products…"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-8 h-9 text-sm bg-white border-neutral-200 rounded-xl"
            />
          </div>
          <button
            onClick={() => setShowMobileFilters(true)}
            className="relative flex items-center gap-1.5 bg-white border border-neutral-200 rounded-xl px-3 h-9 text-sm font-medium text-neutral-700 hover:border-neutral-300 transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
            {activeFilterCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Mobile filter drawer */}
        {showMobileFilters && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setShowMobileFilters(false)}
            />
            <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl p-5 max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-sm font-semibold text-neutral-900">
                  Filters
                </h3>
                <button onClick={() => setShowMobileFilters(false)}>
                  <X className="w-4 h-4 text-neutral-500" />
                </button>
              </div>
              <FilterPanel
                pendingSearch={pendingSearch}
                setPendingSearch={setPendingSearch}
                categories={categories}
                selectedCategories={selectedCategories}
                toggleCategory={toggleCategory}
                setCurrentPage={setCurrentPage}
                priceRange={priceRange}
                setPriceRange={setPriceRange}
                maxPrice={maxPrice}
                handleResetFilters={handleResetFilters}
                activeFilterCount={activeFilterCount}
              />
              <Button
                className="w-full mt-5 h-10"
                onClick={() => setShowMobileFilters(false)}
              >
                Show {filteredProducts.length} results
              </Button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* ── Sidebar ── */}
          <aside className="hidden lg:block lg:col-span-1">
            <div className="bg-white rounded-2xl border border-neutral-100 p-5 sticky top-24 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-sm font-semibold text-neutral-900 flex items-center gap-2">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-neutral-400" />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="bg-primary/10 text-primary text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                      {activeFilterCount}
                    </span>
                  )}
                </h2>
              </div>
              <FilterPanel
                pendingSearch={pendingSearch}
                setPendingSearch={setPendingSearch}
                categories={categories}
                selectedCategories={selectedCategories}
                toggleCategory={toggleCategory}
                setCurrentPage={setCurrentPage}
                priceRange={priceRange}
                setPriceRange={setPriceRange}
                maxPrice={maxPrice}
                handleResetFilters={handleResetFilters}
                activeFilterCount={activeFilterCount}
              />
            </div>
          </aside>

          {/* ── Products ── */}
          <div className="lg:col-span-3 space-y-5">
            {isLoadingProducts ? (
              <div className="flex flex-col items-center justify-center min-h-80 gap-3">
                <div className="w-10 h-10 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                <p className="text-sm text-neutral-500">Loading products…</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center min-h-80 gap-3 bg-white rounded-2xl border border-dashed border-neutral-200 p-10">
                <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center">
                  <SearchIcon className="w-5 h-5 text-neutral-400" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-neutral-700">
                    {products.length === 0
                      ? "No products in your area yet"
                      : "No products match your filters"}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">
                    {products.length > 0
                      ? "Try adjusting or resetting your filters"
                      : "Check back soon or try a different location"}
                  </p>
                </div>
                {activeFilterCount > 0 && (
                  <button
                    onClick={handleResetFilters}
                    className="text-xs text-primary font-medium hover:underline"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Results bar */}
                <div className="flex items-center justify-between">
                  <p className="text-xs text-neutral-500">
                    <span className="font-semibold text-neutral-800">
                      {filteredProducts.length}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-neutral-800">
                      {totalCount}
                    </span>{" "}
                    products
                  </p>
                  {activeFilterCount > 0 && (
                    <button
                      onClick={handleResetFilters}
                      className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 font-medium"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Clear filters
                    </button>
                  )}
                </div>

                {/* Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                  {filteredProducts.map((product) => (
                    <ProductsCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center pt-4">
                    <Pagination>
                      <PaginationContent className="gap-1">
                        <PaginationItem>
                          <PaginationPrevious
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              if (currentPage > 1) {
                                setCurrentPage(currentPage - 1);
                                window.scrollTo({ top: 0, behavior: "smooth" });
                              }
                            }}
                            className={
                              currentPage === 1
                                ? "pointer-events-none opacity-40"
                                : ""
                            }
                          />
                        </PaginationItem>
                        {Array.from(
                          { length: totalPages },
                          (_, i) => i + 1,
                        ).map((page) => {
                          const show =
                            page === 1 ||
                            page === totalPages ||
                            (page >= currentPage - 1 &&
                              page <= currentPage + 1);
                          if (!show && page !== 2 && page !== totalPages - 1)
                            return null;
                          if (
                            page === 2 &&
                            currentPage > 3 &&
                            page !== totalPages - 1
                          )
                            return (
                              <PaginationItem key="e1">
                                <PaginationEllipsis />
                              </PaginationItem>
                            );
                          if (
                            page === totalPages - 1 &&
                            currentPage < totalPages - 2 &&
                            page !== 2
                          )
                            return (
                              <PaginationItem key="e2">
                                <PaginationEllipsis />
                              </PaginationItem>
                            );
                          return (
                            <PaginationItem key={page}>
                              <PaginationLink
                                href="#"
                                isActive={page === currentPage}
                                onClick={(e) => {
                                  e.preventDefault();
                                  setCurrentPage(page);
                                  window.scrollTo({
                                    top: 0,
                                    behavior: "smooth",
                                  });
                                }}
                              >
                                {page}
                              </PaginationLink>
                            </PaginationItem>
                          );
                        })}
                        <PaginationItem>
                          <PaginationNext
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              if (currentPage < totalPages) {
                                setCurrentPage(currentPage + 1);
                                window.scrollTo({ top: 0, behavior: "smooth" });
                              }
                            }}
                            className={
                              currentPage === totalPages
                                ? "pointer-events-none opacity-40"
                                : ""
                            }
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <SubscriptionAdCard />
    </div>
  );
}

export default ShopPage;
