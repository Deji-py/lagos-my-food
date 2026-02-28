"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { paymentService } from "./payment.service";
import { getErrorMessage } from "@/lib/error-handler";

// Query keys for payment operations
export const paymentQueryKeys = {
  all: ["payment"] as const,
  transactions: () => [...paymentQueryKeys.all, "transactions"] as const,
  transactionDetail: (id: string) =>
    [...paymentQueryKeys.all, "transaction", id] as const,
};

export const useInitializeOrderPayment = () => {
  return useMutation({
    mutationFn: (orderId: string) =>
      paymentService.initializeOrderPayment(orderId),
    onSuccess: (data) => {
      toast.success(data.message || "Payment initialized");
    },
    onError: (error: any) => {
      const errorMessage = getErrorMessage(
        error,
        "Failed to initialize direct payment",
      );
      toast.error(errorMessage);
    },
  });
};

// Get all payment transactions
export const usePaymentTransactions = (filters?: {
  payment_type?: string;
  status?: string;
}) => {
  return useQuery({
    queryKey: paymentQueryKeys.transactions(),
    queryFn: () => paymentService.getPaymentTransactions(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Get specific payment transaction
export const usePaymentTransactionDetail = (transactionId: string) => {
  return useQuery({
    queryKey: paymentQueryKeys.transactionDetail(transactionId),
    queryFn: () => paymentService.getPaymentTransactionDetail(transactionId),
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    enabled: !!transactionId,
  });
};

// Verify order payment
export const useVerifyOrderPayment = () => {
  return useMutation({
    mutationFn: ({
      orderId,
      reference,
    }: {
      orderId: string;
      reference: string;
    }) => paymentService.verifyOrderPayment(orderId, reference),
    onError: (error: any) => {
      const errorMessage = getErrorMessage(
        error,
        "Failed to verify order payment",
      );
      toast.error(errorMessage);
    },
  });
};
