/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deliveryAddressService } from "./delivery-address.service";
import {
  CreateDeliveryAddressRequest,
  UpdateDeliveryAddressRequest,
} from "./delivery-address.types";

// Helper function to extract error message from API response
function getErrorMessage(error: any): string {
  if (error?.response?.data?.message) {
    const message = error.response.data.message;
    const match = message.match(/string='([^']+)'/);
    if (match && match[1]) {
      return match[1];
    }
    return message;
  }
  if (error?.response?.data?.error) {
    return error.response.data.error;
  }
  if (error?.message) {
    return error.message;
  }
  return "An error occurred. Please try again.";
}

// Query keys for delivery address operations
export const deliveryAddressQueryKeys = {
  all: ["deliveryAddress"] as const,
  lists: () => [...deliveryAddressQueryKeys.all, "list"] as const,
  list: () => [...deliveryAddressQueryKeys.lists()] as const,
  details: () => [...deliveryAddressQueryKeys.all, "details"] as const,
  detail: (addressId: string) =>
    [...deliveryAddressQueryKeys.details(), addressId] as const,
};

// Get all delivery addresses
export const useDeliveryAddresses = () => {
  return useQuery({
    queryKey: deliveryAddressQueryKeys.list(),
    queryFn: () => deliveryAddressService.getDeliveryAddresses(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Get specific delivery address
export const useDeliveryAddress = (addressId: string) => {
  return useQuery({
    queryKey: deliveryAddressQueryKeys.detail(addressId),
    queryFn: () => deliveryAddressService.getDeliveryAddress(addressId),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    enabled: !!addressId,
  });
};

// Create delivery address
export const useCreateDeliveryAddress = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateDeliveryAddressRequest) =>
      deliveryAddressService.createDeliveryAddress(payload),
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: deliveryAddressQueryKeys.list(),
      });
      toast.success("Delivery address added successfully");
    },
  });
};

// Update delivery address
export const useUpdateDeliveryAddress = (addressId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateDeliveryAddressRequest) =>
      deliveryAddressService.updateDeliveryAddress(addressId, payload),
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: deliveryAddressQueryKeys.list(),
      });
      queryClient.invalidateQueries({
        queryKey: deliveryAddressQueryKeys.detail(addressId),
      });
      toast.success("Delivery address updated successfully");
    },
  });
};

// Delete delivery address
export const useDeleteDeliveryAddress = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (addressId: string) =>
      deliveryAddressService.deleteDeliveryAddress(addressId),
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: deliveryAddressQueryKeys.list(),
      });
      toast.success("Delivery address deleted successfully");
    },
  });
};
