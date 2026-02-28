import { authAxios } from "@/features/auth/data/auth.interceptor";
import {
  SubscriptionPlansResponse,
  SubscribeRequest,
  SubscribeResponse,
  ActiveSubscriptionResponse,
} from "./subscription.types";

export const createSubscriptionService = () => {
  return {
    // Get all subscription plans
    getPlans: async (): Promise<SubscriptionPlansResponse> => {
      const response = await authAxios.get("/subscription/plans/");
      return response.data;
    },

    // Initialize subscription payment
    subscribe: async (
      payload: SubscribeRequest,
    ): Promise<SubscribeResponse> => {
      const response = await authAxios.post(
        "/subscription/subscribe/",
        payload,
      );
      return response.data;
    },

    // Get active subscription
    getMySubscription: async (): Promise<ActiveSubscriptionResponse> => {
      const response = await authAxios.get("/subscription/my-subscription/");
      return response.data;
    },
  };
};

export const subscriptionService = createSubscriptionService();
