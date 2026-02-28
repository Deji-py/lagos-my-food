import { authAxios } from "@/features/auth/data/auth.interceptor";
import {
  InitializeOrderPaymentResponse,
  PaymentTransactionsResponse,
  PaymentTransactionDetailResponse,
  VerifyOrderPaymentResponse,
} from "./payment.types";

export const createPaymentService = () => {
  return {
    initializeOrderPayment: async (
      orderId: string,
    ): Promise<InitializeOrderPaymentResponse> => {
      const response = await authAxios.post(
        `/payment/orders/${orderId}/initialize/`,
      );
      return response.data;
    },

    // Get all payment transactions with optional filters
    getPaymentTransactions: async (filters?: {
      payment_type?: string;
      status?: string;
    }): Promise<PaymentTransactionsResponse> => {
      const params = new URLSearchParams();
      if (filters?.payment_type) {
        params.append("payment_type", filters.payment_type);
      }
      if (filters?.status) {
        params.append("status", filters.status);
      }

      const queryString = params.toString();
      const url = `/payment/transactions/${queryString ? "?" + queryString : ""}`;
      const response = await authAxios.get(url);
      return response.data;
    },

    // Get specific payment transaction by ID
    getPaymentTransactionDetail: async (
      transactionId: string,
    ): Promise<PaymentTransactionDetailResponse> => {
      const response = await authAxios.get(
        `/payment/transactions/${transactionId}/`,
      );
      return response.data;
    },

    // Verify order payment status
    verifyOrderPayment: async (
      orderId: string,
      reference: string,
    ): Promise<VerifyOrderPaymentResponse> => {
      const response = await authAxios.get(
        `/payment/orders/${orderId}/verify/`,
        { params: { reference } },
      );
      return response.data;
    },
  };
};

export const paymentService = createPaymentService();
