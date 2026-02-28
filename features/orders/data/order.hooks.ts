import { useQuery } from "@tanstack/react-query";
import { orderService } from "./order.service";

export const orderQueryKeys = {
  all: ["orders"] as const,
  lists: () => [...orderQueryKeys.all, "list"] as const,
  list: () => [...orderQueryKeys.lists()] as const,
  details: () => [...orderQueryKeys.all, "detail"] as const,
  detail: (orderId: string) => [...orderQueryKeys.details(), orderId] as const,
};

// Hook to get all order trackings
export const useOrderTrackings = () => {
  return useQuery({
    queryKey: orderQueryKeys.list(),
    queryFn: () => orderService.getOrderTrackings(),
    staleTime: 30 * 1000, // 30 seconds
  });
};

// Hook to get single order tracking
export const useOrderTracking = (orderId: string, enabled = true) => {
  return useQuery({
    queryKey: orderQueryKeys.detail(orderId),
    queryFn: () => orderService.getOrderTracking(orderId),
    enabled: enabled && !!orderId,
    staleTime: 10 * 1000, // 10 seconds for real-time updates
  });
};
// Hook to get order history
export const useOrderHistory = () => {
  return useQuery({
    queryKey: [...orderQueryKeys.all, "history"],
    queryFn: () => orderService.getOrderHistory(),
    staleTime: 30 * 1000, // 30 seconds
  });
};
