"use client";

import { useQuery } from "@tanstack/react-query";
import { checkoutService } from "./checkout.service";

export const checkoutQueryKeys = {
  all: ["checkout"] as const,
  summary: (depotId: string) => [...checkoutQueryKeys.all, depotId] as const,
};

// Checkout summary query
export const useCheckoutSummary = (depotId: string) => {
  return useQuery({
    queryKey: checkoutQueryKeys.summary(depotId),
    queryFn: () => checkoutService.checkout(depotId),
    enabled: !!depotId,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};
