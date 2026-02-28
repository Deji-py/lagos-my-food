import { authAxios } from "@/features/auth/data/auth.interceptor";
import {
  WalletDetailsResponse,
  WalletTransactionsResponse,
  PayWithWalletRequest,
  PayWithWalletResponse,
  InitializeWalletFundingRequest,
  InitializeWalletFundingResponse,
  VerifyWalletFundingRequest,
  VerifyWalletFundingResponse,
  VirtualAccountResponse,
} from "./wallet.types";

// Wallet service using function closure pattern
export const createWalletService = () => {
  return {
    // Get wallet details
    getWalletDetails: async (): Promise<WalletDetailsResponse> => {
      const response = await authAxios.get("/wallet/wallet/");
      return response.data;
    },

    // Get wallet transactions
    getWalletTransactions: async (): Promise<WalletTransactionsResponse> => {
      const response = await authAxios.get("/wallet/wallet/transactions/");
      return response.data;
    },

    // Pay with wallet
    payWithWallet: async (
      payload: PayWithWalletRequest,
    ): Promise<PayWithWalletResponse> => {
      const response = await authAxios.post(
        "/wallet/orders/pay-with-wallet/",
        payload,
      );
      return response.data;
    },

    // Initialize wallet funding
    initializeWalletFunding: async (
      payload: InitializeWalletFundingRequest,
    ): Promise<InitializeWalletFundingResponse> => {
      const response = await authAxios.post(
        "/payment/wallet/initialize/",
        payload,
      );
      return response.data;
    },

    // Verify wallet funding
    verifyWalletFunding: async (
      payload: VerifyWalletFundingRequest,
    ): Promise<VerifyWalletFundingResponse> => {
      const response = await authAxios.post("/payment/wallet/verify/", payload);
      return response.data;
    },

    // Get virtual account details
    getVirtualAccountDetails: async (): Promise<VirtualAccountResponse> => {
      const response = await authAxios.get("/payment/virtual-account/");
      return response.data;
    },
  };
};

export const walletService = createWalletService();
