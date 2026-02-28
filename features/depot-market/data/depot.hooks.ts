"use client";
import { useQuery } from "@tanstack/react-query";
import { GetDepotsParams } from "./depot.type";
import { nearbyDepotService } from "./depot.service";

// Query keys for depots operations
export const depotsQueryKeys = {
  all: ["depots"] as const,
  lists: () => [...depotsQueryKeys.all, "list"] as const,
  list: (filters?: GetDepotsParams) =>
    [...depotsQueryKeys.lists(), { filters }] as const,
};

// Get all depots with optional filters
export const useDepots = (
  params?: GetDepotsParams,
  options?: { enabled: boolean },
) => {
  return useQuery({
    queryKey: depotsQueryKeys.list(params),
    queryFn: () =>
      nearbyDepotService.getNearbyDepots(params!.latitude, params!.longitude),
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    enabled: options?.enabled || true,
  });
};
