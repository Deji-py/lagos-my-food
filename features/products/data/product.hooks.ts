/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useQuery } from "@tanstack/react-query";
import { productService } from "./product.service";
import { GetProductsParams } from "./product.types";
import { depotsService } from "@/features/depot-market/data/deopt.service";

// Query keys for product operations
export const productQueryKeys = {
  all: ["products"] as const,
  lists: () => [...productQueryKeys.all, "list"] as const,
  list: (filters?: GetProductsParams) =>
    [...productQueryKeys.lists(), { filters }] as const,
  details: () => [...productQueryKeys.all, "details"] as const,
  detail: (id: string) => [...productQueryKeys.details(), id] as const,
  publicLists: () => [...productQueryKeys.all, "public"] as const,
  nearbyDepots: (params?: GetProductsParams) =>
    [...productQueryKeys.all, "nearby", { ...params }] as const,
};

// Get nearby depot products by location
export const useNearbyDepotsProducts = (
  params?: GetProductsParams,
  options?: Record<string, any>,
) => {
  return useQuery({
    queryKey: productQueryKeys.nearbyDepots(params),
    queryFn: () =>
      depotsService.getNearbyDepotsProducts(
        params?.latitude!,
        params?.longitude!,
        params,
      ),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    enabled:
      typeof params?.latitude === "number" &&
      typeof params?.longitude === "number",
    ...options,
  });
};

// fetch all public products with optional filters
export const usePublicProducts = (
  params?: GetProductsParams,
  options?: Record<string, any>,
) => {
  return useQuery({
    queryKey: productQueryKeys.publicLists(),
    queryFn: () => productService.getPublicProducts(params),
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    ...options,
  });
};

// Get single product by ID
export const useProductById = (productId: string) => {
  return useQuery({
    queryKey: productQueryKeys.detail(productId),
    queryFn: () => productService.getProductById(productId),
    staleTime: 15 * 60 * 1000, // 15 minutes
    gcTime: 30 * 60 * 1000,
    enabled: !!productId,
  });
};
