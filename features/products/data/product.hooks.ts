/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useQuery } from "@tanstack/react-query";
import { productService } from "./product.service";
import { GetProductsParams } from "./product.types";

// Query keys for product operations
export const productQueryKeys = {
  all: ["products"] as const,
  lists: () => [...productQueryKeys.all, "list"] as const,
  list: (filters?: GetProductsParams) =>
    [...productQueryKeys.lists(), { filters }] as const,
  details: () => [...productQueryKeys.all, "details"] as const,
  detail: (id: string) => [...productQueryKeys.details(), id] as const,
};

// Get all products with optional filters
export const useProducts = (params?: GetProductsParams) => {
  return useQuery({
    queryKey: productQueryKeys.list(params),
    queryFn: () => productService.getProducts(params),
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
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

// Search products by name
export const useSearchProducts = (query: string) => {
  return useQuery({
    queryKey: productQueryKeys.list({ search: query }),
    queryFn: () => productService.searchProducts(query),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 15 * 60 * 1000,
    enabled: !!query,
  });
};

// Get perishable products
export const usePerishableProducts = () => {
  return useQuery({
    queryKey: productQueryKeys.list({ is_perishable: true }),
    queryFn: () => productService.getPerishableProducts(),
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
};

// Get non-perishable products
export const useNonPerishableProducts = () => {
  return useQuery({
    queryKey: productQueryKeys.list({ is_perishable: false }),
    queryFn: () => productService.getNonPerishableProducts(),
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
};

// Get products sorted by price (highest first)
export const useProductsSortedByPrice = (descending: boolean = true) => {
  const ordering = descending ? "-base_selling_price" : "base_selling_price";
  return useQuery({
    queryKey: productQueryKeys.list({ ordering }),
    queryFn: () => productService.getProductsSortedByPrice(descending),
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
};
