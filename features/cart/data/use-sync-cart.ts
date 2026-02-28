/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { useCartStore } from "../state/cart.store";
import { cartService } from "./cart.service";
import { cartQueryKeys } from "./cart.hooks";

/**
 * Hook to continuously sync local cart store with server state
 * Runs automatically without requiring user action
 * Detects orphaned items or quantity mismatches and syncs with server
 * Only runs when user is authenticated
 */
export const useSyncCartWithServer = () => {
  const session = useAuthStore((state) => state.session);
  const localCartItems = useCartStore((state) => state.items);
  const setDepotItems = useCartStore((state) => state.setDepotItems);

  // Get unique depot IDs from local store
  const depotIds = useMemo(
    () => Array.from(new Set(localCartItems.map((item) => item.depotId))),
    [localCartItems],
  );

  // Fetch cart items from API for each depot
  const cartQueries = useQueries({
    queries: depotIds.map((depotId) => ({
      queryKey: cartQueryKeys.list(depotId),
      queryFn: () => cartService.getCartItems(depotId),
      staleTime: 2 * 60 * 1000, // 2 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
      enabled: !!depotId && !!session,
      refetchOnWindowFocus: true,
      refetchOnMount: true,
    })),
  });

  const isLoadingCart = cartQueries.some((query) => query.isLoading);

  // Collect all items from API responses
  const allCartItems = useMemo(() => {
    return cartQueries.flatMap((query, index) => {
      const depotId = depotIds[index];
      if (query.data?.data?.items) {
        return query.data.data.items.map((item: any) => ({
          id: item.id,
          productId: item.product_id,
          productName: item.product_name,
          sellingPrice: item.unit_price,
          packageSize: item.package_size,
          unit: "",
          quantity: item.quantity,
          depotId,
        }));
      }
      return [];
    });
  }, [cartQueries, depotIds]);

  // Sync local store with server state
  useEffect(() => {
    // Only sync when authentication is ready and queries are done loading
    if (!session || isLoadingCart || cartQueries.length === 0) return;

    // Check if there are differences between server and local store
    const serverItemIds = new Set(allCartItems.map((item) => item.id));
    const localItemIds = new Set(localCartItems.map((item) => item.id));

    // If local store has items that server doesn't have, sync from server
    const hasOrphanItems = Array.from(localItemIds).some(
      (id) => !serverItemIds.has(id),
    );

    // If items have different quantities, sync from server
    const hasDifferentQuantities = allCartItems.some((serverItem) => {
      const localItem = localCartItems.find(
        (item) => item.id === serverItem.id,
      );
      return localItem && localItem.quantity !== serverItem.quantity;
    });

    if (hasOrphanItems || hasDifferentQuantities) {
      // Sync each depot's items from server
      depotIds.forEach((depotId) => {
        const depotServerItems = allCartItems.filter(
          (item) => item.depotId === depotId,
        );
        setDepotItems(
          depotId,
          depotServerItems.map(({ depotId, ...item }) => item),
        );
      });
    }
  }, [
    allCartItems,
    isLoadingCart,
    cartQueries.length,
    depotIds,
    localCartItems,
    setDepotItems,
    session,
  ]);
};
