/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useQuery } from "@tanstack/react-query";
import { commerceService } from "./commerce.service";
import { GetDepotProductsParams } from "./commerce.types";
import { useAuthStore } from "@/features/auth/state/auth.store";

// Query keys for commerce operations
export const commerceQueryKeys = {
  all: ["commerce"] as const,
  products: () => [...commerceQueryKeys.all, "products"] as const,
  depotProducts: (depotId: string) =>
    [...commerceQueryKeys.products(), "depot", depotId] as const,
  depotProductsList: (depotId: string, filters?: GetDepotProductsParams) =>
    [...commerceQueryKeys.depotProducts(depotId), { filters }] as const,
  productDetail: (depotId: string, productId: string) =>
    [...commerceQueryKeys.depotProducts(depotId), "detail", productId] as const,
  filters: () => [...commerceQueryKeys.all, "filters"] as const,
  search: (query: string) =>
    [...commerceQueryKeys.products(), "search", query] as const,
};

// Get all products for a specific depot
export const useDepotProducts = (
  depotId: string,
  params?: GetDepotProductsParams,
  options?: Record<string, any>,
) => {
  const session = useAuthStore((state) => state.session);

  return useQuery({
    queryKey: commerceQueryKeys.depotProductsList(depotId, params),
    queryFn: () => commerceService.getDepotProducts(depotId, params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes
    enabled: !!depotId && !!session?.access,
    ...options,
  });
};

// Get product detail from a specific depot
export const useDepotProductDetail = (depotId: string, productId: string) => {
  const session = useAuthStore((state) => state.session);

  return useQuery({
    queryKey: commerceQueryKeys.productDetail(depotId, productId),
    queryFn: () => commerceService.getDepotProductDetail(depotId, productId),
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000,
    enabled: !!depotId && !!productId && !!session?.access,
  });
};

// Get available filters
export const useProductFilters = () => {
  const session = useAuthStore((state) => state.session);

  return useQuery({
    queryKey: commerceQueryKeys.filters(),
    queryFn: () => commerceService.getProductFilters(),
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 60 * 60 * 1000, // 60 minutes
    enabled: !!session?.access,
  });
};

// Search depot products
export const useSearchDepotProducts = (
  query: string,
  params?: GetDepotProductsParams,
) => {
  const session = useAuthStore((state) => state.session);

  return useQuery({
    queryKey: commerceQueryKeys.search(query),
    queryFn: () => commerceService.searchDepotProducts(query, params),
    staleTime: 3 * 60 * 1000, // 3 minutes
    gcTime: 10 * 60 * 1000,
    enabled: !!query && !!session?.access,
  });
};
