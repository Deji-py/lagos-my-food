/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useRef, useMemo } from "react";
import {
  useQuery,
  useMutation,
  useQueryClient,
  useQueries,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { cartService } from "./cart.service";
import { AddCartItemRequest, UpdateCartItemRequest } from "./cart.type";
import { useCartStore } from "../state/cart.store";

// Helper function to extract error message from API response
function getErrorMessage(error: any): string {
  // Handle low stock error format
  if (error?.response?.data?.message) {
    const message = error.response.data.message;
    // Try to extract from Django format: "{'quantity': ErrorDetail(string='...')}"
    const match = message.match(/string='([^']+)'/);
    if (match && match[1]) {
      return match[1];
    }
    return message;
  }
  // Handle other error formats
  if (error?.response?.data?.error) {
    return error.response.data.error;
  }
  if (error?.message) {
    return error.message;
  }
  return "An error occurred. Please try again.";
}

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
  const setDepotItems = useCartStore((state) => state.setDepotItems);
  const removeLocalItem = useCartStore((state) => state.removeItemByCartItemId);
  const getItemByProductId = useCartStore((state) => state.getItemByProductId);

  return useMutation({
    mutationFn: (payload: AddCartItemRequest) =>
      cartService.addCartItem(depotId, payload),
    onMutate: async (payload) => {
      // Check if product already exists in cart
      const existingItem = getItemByProductId(depotId, payload.product_id);
      const tempId = `temp-${Date.now()}`;

      // If product doesn't exist, add temp item. If it does, track the previous quantity
      const previousQuantity = existingItem?.quantity || null;

      // Optimistic local update - use metadata from payload if provided, otherwise fallback
      addLocalItem(
        {
          id: existingItem?.id || tempId, // Use existing ID or temp ID
          depotId,
          productId: payload.product_id,
          productName:
            payload.productName || existingItem?.productName || "Loading...",
          sellingPrice:
            payload.sellingPrice || existingItem?.sellingPrice || "0",
          packageSize: payload.packageSize || existingItem?.packageSize || "",
          unit: existingItem?.unit || "",
        },
        payload.quantity,
      );

      // Cancel ongoing queries
      await queryClient.cancelQueries({
        queryKey: cartQueryKeys.list(depotId),
      });

      return {
        payload,
        tempId,
        previousQuantity,
        existingItemId: existingItem?.id,
      };
    },
    onError: (_error, _payload, context: any) => {
      // Rollback: remove temp item or revert to previous quantity
      if (context?.existingItemId) {
        // If item existed before, revert to previous quantity
        if (context?.previousQuantity !== null) {
          useCartStore.setState((state) => ({
            items: state.items.map((item) =>
              item.id === context.existingItemId
                ? { ...item, quantity: context.previousQuantity }
                : item,
            ),
          }));
        }
      } else {
        // If this was a new item (temp), remove it
        removeLocalItem(context?.tempId);
      }

      // Rollback query cache
      queryClient.invalidateQueries({
        queryKey: cartQueryKeys.list(depotId),
      });

      // Show error toast with specific message
      toast.error(getErrorMessage(_error));
    },
    onSuccess: (response) => {
      // Sync local store with server response
      if (response?.items) {
        setDepotItems(
          depotId,
          response.items.map((item: any) => ({
            id: item.id,
            productId: item.product_id,
            productName: item.product_name,
            sellingPrice: item.unit_price,
            packageSize: item.package_size,
            unit: "",
            quantity: item.quantity,
          })),
        );
      }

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
  const updateLocalQuantity = useCartStore(
    (state) => state.updateQuantityByCartItemId,
  );
  const setDepotItems = useCartStore((state) => state.setDepotItems);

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
        cartQueryKeys.list(depotId),
      );

      return { previousData };
    },
    onError: (_error, _payload, context: any) => {
      // Rollback on error
      if (context?.previousData) {
        queryClient.setQueryData(
          cartQueryKeys.list(depotId),
          context.previousData,
        );
      }
      queryClient.invalidateQueries({
        queryKey: cartQueryKeys.list(depotId),
      });
      // Show error toast with specific message
      toast.error(getErrorMessage(_error));
    },
    onSuccess: (response) => {
      // Sync local store with server response
      if (response?.items) {
        setDepotItems(
          depotId,
          response.items.map((item: any) => ({
            id: item.id,
            productId: item.product_id,
            productName: item.product_name,
            sellingPrice: item.unit_price,
            packageSize: item.package_size,
            unit: "",
            quantity: item.quantity,
          })),
        );
      }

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
  const removeLocalItem = useCartStore((state) => state.removeItemByCartItemId);
  const setDepotItems = useCartStore((state) => state.setDepotItems);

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
        cartQueryKeys.list(depotId),
      );

      return { previousData };
    },
    onError: (_error, _cartItemId, context: any) => {
      // Rollback on error
      if (context?.previousData) {
        queryClient.setQueryData(
          cartQueryKeys.list(depotId),
          context.previousData,
        );
      }
      queryClient.invalidateQueries({
        queryKey: cartQueryKeys.list(depotId),
      });
      // Show error toast with specific message
      toast.error(getErrorMessage(_error));
    },
    onSuccess: (response) => {
      // Sync local store with server response
      if (response?.items) {
        setDepotItems(
          depotId,
          response.items.map((item: any) => ({
            id: item.id,
            productId: item.product_id,
            productName: item.product_name,
            sellingPrice: item.unit_price,
            packageSize: item.package_size,
            unit: "",
            quantity: item.quantity,
          })),
        );
      }

      // Refetch to sync with server
      queryClient.invalidateQueries({
        queryKey: cartQueryKeys.list(depotId),
      });
    },
  });
};

// Updates local store immediately, syncs to server after debounce
export const useUpdateCartItemWithDebounce = (
  depotId: string,
  cartItemId: string,
  onError?: (quantity: number) => void,
) => {
  const updateLocalQuantity = useCartStore(
    (state) => state.updateQuantityByCartItemId,
  );
  const removeLocalItem = useCartStore((state) => state.removeItemByCartItemId);
  const getItem = useCartStore((state) => state.getItemByCartItemId);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastSuccessfulQuantityRef = useRef<number | null>(null);
  const quantityBeforeUpdateRef = useRef<number | null>(null);

  // Initialize lastSuccessfulQuantity on mount with current item's quantity
  useEffect(() => {
    const item = getItem(cartItemId);
    if (item) {
      lastSuccessfulQuantityRef.current = item.quantity;
    }
  }, [cartItemId, getItem]);

  const mutation = useMutation({
    mutationFn: (quantity: number) =>
      cartService.updateCartItem(depotId, cartItemId, { quantity }),
    onSuccess: (response) => {
      // Update last successful quantity from the response items
      if (response?.items) {
        const updatedItem = response.items.find(
          (item: any) => item.id === cartItemId,
        );
        if (updatedItem) {
          lastSuccessfulQuantityRef.current = updatedItem.quantity;
        }
      } else {
        // Fallback to current store item quantity
        const item = getItem(cartItemId);
        if (item) {
          lastSuccessfulQuantityRef.current = item.quantity;
        }
      }
      toast.success("Cart updated");
    },
    onError: (error) => {
      // Rollback to last successful quantity
      const rolledBackQuantity = lastSuccessfulQuantityRef.current;
      if (rolledBackQuantity !== null) {
        // If rolled back quantity is 0 or less, remove item from cart
        if (rolledBackQuantity <= 0) {
          removeLocalItem(cartItemId);
        } else {
          // Otherwise update to rolled back quantity
          updateLocalQuantity(cartItemId, rolledBackQuantity);
        }
        // Notify parent component about error with rolled-back quantity
        if (onError) {
          onError(rolledBackQuantity);
        }
      }
      // Show error toast with specific message
      toast.error(getErrorMessage(error));
    },
  });

  const updateWithDebounce = (newQuantity: number) => {
    // Store the quantity before update for rollback
    const item = getItem(cartItemId);
    quantityBeforeUpdateRef.current =
      item?.quantity || lastSuccessfulQuantityRef.current || 0;

    // Update local store immediately for instant UI feedback
    if (newQuantity <= 0) {
      // Remove item if quantity is 0 or less
      removeLocalItem(cartItemId);
    } else {
      updateLocalQuantity(cartItemId, newQuantity);
    }

    // Clear existing debounce timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Set new debounce timer
    debounceTimerRef.current = setTimeout(() => {
      // Only call API if quantity changed from last successful
      if (newQuantity !== lastSuccessfulQuantityRef.current) {
        mutation.mutate(newQuantity);
      }
    }, 500);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  return {
    updateWithDebounce,
    isPending: mutation.isPending,
  };
};
// Get cart item count from SERVER across all depots (for badge - source of truth)
export const useServerCartItemCount = (depotIds: string[]) => {
  const queryClient = useQueryClient();

  const cartQueries = useQueries({
    queries: depotIds.map((depotId) => ({
      queryKey: cartQueryKeys.list(depotId),
      queryFn: () => cartService.getCartItems(depotId),
      staleTime: 2 * 60 * 1000, // 2 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
      enabled: !!depotId,
    })),
  });

  // Sum TOTAL QUANTITY across all items in all depots from server
  const totalItemsFromServer = useMemo(() => {
    return cartQueries.reduce((sum, query) => {
      if (query.data?.data?.items) {
        return (
          sum +
          query.data.data.items.reduce(
            (itemSum: number, item: any) => itemSum + item.quantity,
            0,
          )
        );
      }
      return sum;
    }, 0);
  }, [cartQueries]);

  const isLoading = cartQueries.some((q) => q.isLoading);

  return { totalItemsFromServer, isLoading };
};
