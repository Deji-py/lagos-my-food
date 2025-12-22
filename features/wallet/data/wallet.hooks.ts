/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { walletService } from "./wallet.service";
import { PayWithWalletRequest, PayWithWalletResponse } from "./wallet.types";
import { toast } from "sonner";

// Query keys for wallet operations
export const walletQueryKeys = {
  all: ["wallet"] as const,
  details: () => [...walletQueryKeys.all, "details"] as const,
  transactions: () => [...walletQueryKeys.all, "transactions"] as const,
  virtualAccount: () => [...walletQueryKeys.all, "virtualAccount"] as const,
};

// Get wallet details hook
export const useWalletDetails = () => {
  return useQuery({
    queryKey: walletQueryKeys.details(),
    queryFn: () => walletService.getWalletDetails(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
  });
};

// Get wallet transactions hook
export const useWalletTransactions = () => {
  return useQuery({
    queryKey: walletQueryKeys.transactions(),
    queryFn: () => walletService.getWalletTransactions(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Get virtual account details hook
export const useVirtualAccountDetails = () => {
  return useQuery({
    queryKey: walletQueryKeys.virtualAccount(),
    queryFn: () => walletService.getVirtualAccountDetails(),
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
};

// Pay with wallet hook
export const usePayWithWallet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: PayWithWalletRequest) => {
      const response = await walletService.payWithWallet(payload);
      return response as PayWithWalletResponse;
    },
    onSuccess: (data) => {
      // Invalidate wallet details to refetch updated balance
      queryClient.invalidateQueries({
        queryKey: walletQueryKeys.details(),
      });

      // Invalidate transactions to show new transaction
      queryClient.invalidateQueries({
        queryKey: walletQueryKeys.transactions(),
      });

      toast.success(data.message);
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        "Payment failed";

      // Handle specific error codes
      if (error?.response?.status === 402) {
        toast.error("Insufficient wallet balance");
      } else if (error?.response?.status === 404) {
        toast.error("Order not found");
      } else if (error?.response?.status === 409) {
        toast.error("Order already paid");
      } else if (error?.response?.status === 403) {
        toast.error("This order does not belong to you");
      } else {
        toast.error(errorMessage);
      }
    },
  });
};

// Refetch wallet details hook (for manual refresh)
export const useRefreshWalletDetails = () => {
  const queryClient = useQueryClient();

  return {
    refetch: () => {
      return queryClient.invalidateQueries({
        queryKey: walletQueryKeys.details(),
      });
    },
  };
};

// Refetch wallet transactions hook (for manual refresh)
export const useRefreshWalletTransactions = () => {
  const queryClient = useQueryClient();

  return {
    refetch: () => {
      return queryClient.invalidateQueries({
        queryKey: walletQueryKeys.transactions(),
      });
    },
  };
};

// Refetch virtual account details hook (for manual refresh)
export const useRefreshVirtualAccountDetails = () => {
  const queryClient = useQueryClient();

  return {
    refetch: () => {
      return queryClient.invalidateQueries({
        queryKey: walletQueryKeys.virtualAccount(),
      });
    },
  };
};

// Initialize wallet funding hook
export const useInitializeWalletFunding = () => {
  return useMutation({
    mutationFn: async (payload: { amount: number; callback_url: string }) => {
      const response = await walletService.initializeWalletFunding(payload);
      return response as any;
    },
    onSuccess: (data) => {
      toast.success(data.message);
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        "Failed to initialize wallet funding";

      toast.error(errorMessage);
    },
  });
};

// Verify wallet funding hook
export const useVerifyWalletFunding = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reference: string) => {
      const response = await walletService.verifyWalletFunding({ reference });
      return response as any;
    },
    onSuccess: (data) => {
      // Invalidate wallet details to refetch updated balance
      queryClient.invalidateQueries({
        queryKey: walletQueryKeys.details(),
      });

      // Invalidate transactions to show new transaction
      queryClient.invalidateQueries({
        queryKey: walletQueryKeys.transactions(),
      });

      toast.success(data.message);
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        "Failed to verify wallet funding";

      toast.error(errorMessage);
    },
  });
};
