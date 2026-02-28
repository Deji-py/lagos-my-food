"use client";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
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
  Search as SearchIcon,
  ArrowLeft,
  Store,
  SlidersHorizontal,
  RotateCcw,
  X,
  MapPin,
  Package,
} from "lucide-react";
import { useRouter, useParams } from "next/navigation";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { useDepotProducts } from "@/features/depot-market/data/commerce.hooks";
import { useDepots } from "@/features/depot-market/data/depot.hooks";
import { useLocationStore } from "@/features/location/state/location.store";
import { DepotProduct } from "@/features/depot-market/data/commerce.types";
import ProductsCard from "@/features/products/ui/product-card";
import { Slider } from "@/components/ui/slider";
import UnAuthenticatedFallback from "@/components/shared/unauthenticated-fallback";

function DepotMarketPage() {
  const router = useRouter();
  const params = useParams();
  const depotId = params.depotId as string;
  const session = useAuthStore((state) => state.session);
  const location = useLocationStore((state) => state.location);

  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500000]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const pageSize = 12;
  const maxPrice = 500000;

  const { data: productsData, isLoading: isLoadingProducts } = useDepotProducts(
    depotId,
    {
      page: currentPage,
      page_size: pageSize,
      search: searchQuery || undefined,
    },
  );

  console.log(productsData, "producst");

  const { data: depotsData } = useDepots(
    { latitude: location?.latitude || 0, longitude: location?.longitude || 0 },
    { enabled: !!location?.latitude && !!location?.longitude },
  );

  const products = (productsData?.results as DepotProduct[]) || [];
  const totalCount = productsData?.count || 0;
  const totalPages = Math.ceil(totalCount / pageSize);

  const depotInfo = useMemo(() => {
    if (!depotsData?.results) return null;
    const result = depotsData.results;
    if (Array.isArray(result)) return result.find((d: any) => d.id === depotId);
    return null;
  }, [depotsData, depotId]);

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
    setPriceRange([0, maxPrice]);
    setCurrentPage(1);
  };

  const activeFilterCount =
    selectedCategories.length +
    (priceRange[0] > 0 || priceRange[1] < maxPrice ? 1 : 0) +
    (searchQuery ? 1 : 0);

  // ── Unauthenticated ──
  if (!session?.access) {
    return <UnAuthenticatedFallback />;
  }

  const FilterPanel = () => (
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
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="pl-8 pr-8 h-9 text-sm border-neutral-200 bg-neutral-50 focus:bg-white rounded-lg"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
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

  return (
    <div className="min-h-screen ">
      {/* ── Hero Banner ── */}
      <div className="relative overflow-hidden bg-[#0D1F0F] min-h-[180px] sm:min-h-[210px]">
        {/* Blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-16 -left-16 w-64 h-64 rounded-full bg-[#BBFF99]/8 blur-3xl" />
          <div className="absolute top-0 right-1/4 w-40 h-40 rounded-full bg-primary/12 blur-2xl" />
          <div className="absolute -bottom-8 right-12 w-48 h-48 rounded-full bg-amber-500/8 blur-3xl" />
        </div>

        {/* Diagonal texture */}
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage: `repeating-linear-gradient(-45deg, #fff 0px, #fff 1px, transparent 1px, transparent 12px)`,
          }}
        />

        {/* Decorative store icon */}
        <div className="absolute right-8 top-1/2 -translate-y-1/2 opacity-[0.06] hidden sm:block">
          <Store className="w-40 h-40 text-white" />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          {/* Back */}
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 text-xs text-white/50 hover:text-white/80 transition-colors mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>

          <div className="flex items-end justify-between gap-4">
            <div>
              {/* Market badge */}
              <div className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-sm border border-white/15 rounded-full px-3 py-1 mb-3">
                <Store className="w-3 h-3 text-[#BBFF99]" />
                <span className="text-[10px] uppercase tracking-wider font-semibold text-white/70">
                  Market
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-white leading-tight tracking-tight">
                {depotInfo?.name || (
                  <span className="text-white/40 italic text-xl">
                    Loading market…
                  </span>
                )}
              </h1>

              {depotInfo?.code && (
                <div className="flex items-center gap-3 mt-2">
                  <span className="font-mono text-xs bg-white/10 text-white/60 px-2 py-0.5 rounded">
                    {depotInfo.code}
                  </span>
                  {location?.address && (
                    <span className="flex items-center gap-1 text-xs text-white/40">
                      <MapPin className="w-3 h-3" />
                      {location.address}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="shrink-0 text-right hidden sm:block">
              <p className="text-2xl font-bold text-white">{totalCount}</p>
              <p className="text-[10px] text-white/40 uppercase tracking-wider">
                Products
              </p>
            </div>
          </div>
        </div>
      </div>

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
              <FilterPanel />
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
              <FilterPanel />
            </div>
          </aside>

          {/* ── Products ── */}
          <div className="lg:col-span-3 space-y-5">
            {isLoadingProducts ? (
              <div className="flex flex-col items-center justify-center min-h-80 gap-3">
                <div className="w-10 h-10 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                <p className="text-sm text-neutral-400">
                  Loading products from {depotInfo?.name || "this market"}…
                </p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center min-h-80 gap-3 bg-white rounded-2xl border border-dashed border-neutral-200 p-10">
                <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center">
                  <Package className="w-5 h-5 text-neutral-400" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-neutral-700">
                    {products.length === 0
                      ? "No products in this market"
                      : "No products match your filters"}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">
                    {products.length > 0
                      ? "Try adjusting or resetting your filters"
                      : "Check back soon — stock updates regularly"}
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
                    <ProductsCard
                      key={product.id}
                      product={product as any}
                      depotId={depotId}
                    />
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
    </div>
  );
}

export default DepotMarketPage;
