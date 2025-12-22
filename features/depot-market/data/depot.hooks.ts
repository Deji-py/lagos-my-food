"use client";

import { useQuery } from "@tanstack/react-query";
import { GetDepotsParams } from "./depot.type";
import { depotsService } from "./deopt.service";

// Query keys for depots operations
export const depotsQueryKeys = {
  all: ["depots"] as const,
  lists: () => [...depotsQueryKeys.all, "list"] as const,
  list: (filters?: GetDepotsParams) =>
    [...depotsQueryKeys.lists(), { filters }] as const,
  details: () => [...depotsQueryKeys.all, "details"] as const,
  detail: (id: string) => [...depotsQueryKeys.details(), id] as const,
};

// Get all depots with optional filters
export const useDepots = (params?: GetDepotsParams) => {
  return useQuery({
    queryKey: depotsQueryKeys.list(params),
    queryFn: () => depotsService.getDepots(params),
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
};

// Get single depot by ID
export const useDepotById = (depotId: string) => {
  return useQuery({
    queryKey: depotsQueryKeys.detail(depotId),
    queryFn: () => depotsService.getDepotById(depotId),
    staleTime: 15 * 60 * 1000, // 15 minutes
    gcTime: 30 * 60 * 1000,
    enabled: !!depotId,
  });
};

// Search depots by name or address
export const useSearchDepots = (query: string, params?: GetDepotsParams) => {
  return useQuery({
    queryKey: depotsQueryKeys.list({ ...params, search: query }),
    queryFn: () => depotsService.searchDepots(query, params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 15 * 60 * 1000,
    enabled: !!query,
  });
};
