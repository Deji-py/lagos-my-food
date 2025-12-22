/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { cartService } from "./cart.service";
import { AddCartItemRequest, UpdateCartItemRequest } from "./cart.type";
import { useCartStore } from "../state/cart.store";

// Query keys for cart operations
export const cartQueryKeys = {
  all: ["cart"] as const,
  lists: () => [...cartQueryKeys.all, "list"] as const,
  list: (depotId: string) => [...cartQueryKeys.lists(), depotId] as const,
  details: () => [...cartQueryKeys.all, "details"] as const,
  detail: (depotId: string, cartItemId: string) =>
    [...cartQueryKeys.details(), depotId, cartItemId] as const,
};

// Get all cart items for a depot
export const useCartItems = (depotId: string) => {
  return useQuery({
    queryKey: cartQueryKeys.list(depotId),
    queryFn: () => cartService.getCartItems(depotId),
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    enabled: !!depotId,
  });
};

// Get specific cart item
export const useCartItem = (depotId: string, cartItemId: string) => {
  return useQuery({
    queryKey: cartQueryKeys.detail(depotId, cartItemId),
    queryFn: () => cartService.getCartItem(depotId, cartItemId),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000,
    enabled: !!depotId && !!cartItemId,
  });
};

// Add item to cart with optimistic update
export const useAddCartItem = (depotId: string) => {
  const queryClient = useQueryClient();
  const addLocalItem = useCartStore((state) => state.addItem);

  return useMutation({
    mutationFn: (payload: AddCartItemRequest) =>
      cartService.addCartItem(depotId, payload),
    onMutate: async (payload) => {
      // Optimistic local update
      addLocalItem(
        {
          id: `temp-${Date.now()}`,
          depotId,
          productId: payload.product_id,
          productName: "Loading...",
          sellingPrice: "0",
          packageSize: "",
          unit: "",
        },
        payload.quantity
      );

      // Cancel ongoing queries
      await queryClient.cancelQueries({
        queryKey: cartQueryKeys.list(depotId),
      });

      return { payload };
    },
    onError: (_error, _payload, context: any) => {
      // Rollback on error
      if (context) {
        queryClient.invalidateQueries({
          queryKey: cartQueryKeys.list(depotId),
        });
      }
    },
    onSuccess: () => {
      // Refetch cart items to sync with server
      queryClient.invalidateQueries({
        queryKey: cartQueryKeys.list(depotId),
      });
    },
  });
};

// Update cart item with optimistic update
export const useUpdateCartItem = (depotId: string, cartItemId: string) => {
  const queryClient = useQueryClient();
  const updateLocalQuantity = useCartStore((state) => state.updateQuantity);

  return useMutation({
    mutationFn: (payload: UpdateCartItemRequest) =>
      cartService.updateCartItem(depotId, cartItemId, payload),
    onMutate: async (payload) => {
      // Optimistic local update
      updateLocalQuantity(cartItemId, payload.quantity);

      // Cancel ongoing queries
      await queryClient.cancelQueries({
        queryKey: cartQueryKeys.list(depotId),
      });

      // Get previous data
      const previousData = queryClient.getQueryData(
        cartQueryKeys.list(depotId)
      );

      return { previousData };
    },
    onError: (_error, _payload, context: any) => {
      // Rollback on error
      if (context?.previousData) {
        queryClient.setQueryData(
          cartQueryKeys.list(depotId),
          context.previousData
        );
      }
      queryClient.invalidateQueries({
        queryKey: cartQueryKeys.list(depotId),
      });
    },
    onSuccess: () => {
      // Refetch to sync with server
      queryClient.invalidateQueries({
        queryKey: cartQueryKeys.list(depotId),
      });
    },
  });
};

// Delete cart item with optimistic update
export const useDeleteCartItem = (depotId: string) => {
  const queryClient = useQueryClient();
  const removeLocalItem = useCartStore((state) => state.removeItem);

  return useMutation({
    mutationFn: (cartItemId: string) =>
      cartService.deleteCartItem(depotId, cartItemId),
    onMutate: async (cartItemId) => {
      // Optimistic local update
      removeLocalItem(cartItemId);

      // Cancel ongoing queries
      await queryClient.cancelQueries({
        queryKey: cartQueryKeys.list(depotId),
      });

      // Get previous data
      const previousData = queryClient.getQueryData(
        cartQueryKeys.list(depotId)
      );

      return { previousData };
    },
    onError: (_error, _cartItemId, context: any) => {
      // Rollback on error
      if (context?.previousData) {
        queryClient.setQueryData(
          cartQueryKeys.list(depotId),
          context.previousData
        );
      }
      queryClient.invalidateQueries({
        queryKey: cartQueryKeys.list(depotId),
      });
    },
    onSuccess: () => {
      // Refetch to sync with server
      queryClient.invalidateQueries({
        queryKey: cartQueryKeys.list(depotId),
      });
    },
  });
};
