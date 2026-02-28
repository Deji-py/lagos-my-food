"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { subscriptionService } from "./subscription.service";
import { SubscribeRequest } from "./subscription.types";

// Query keys for subscription operations
export const subscriptionQueryKeys = {
  all: ["subscription"] as const,
  plans: () => [...subscriptionQueryKeys.all, "plans"] as const,
  mySubscription: () =>
    [...subscriptionQueryKeys.all, "my-subscription"] as const,
};

// Get subscription plans
export const useSubscriptionPlans = () => {
  return useQuery({
    queryKey: subscriptionQueryKeys.plans(),
    queryFn: () => subscriptionService.getPlans(),
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
};

// Subscribe to a plan
export const useSubscribe = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SubscribeRequest) =>
      subscriptionService.subscribe(payload),
    onSuccess: (response) => {
      // Invalidate my subscription query
      queryClient.invalidateQueries({
        queryKey: subscriptionQueryKeys.mySubscription(),
      });
    },
    onError: (error: any) => {
      const errorData = error?.response?.data;

      // Handle subscription validation errors
      if (errorData?.errors) {
        const errors = errorData.errors;

        // Extract specific error information
        const mainMessage =
          errors.message?.[0] || errorData.message || "Subscription error";
        const currentPlan = errors.current_plan?.[0];
        const expiresOn = errors.expires_on?.[0];

        // Build detailed error message
        let fullMessage = mainMessage;

        if (currentPlan && expiresOn) {
          fullMessage += `\n\nCurrent Plan: ${currentPlan}\nExpires: ${expiresOn}`;
        }

        toast.info(fullMessage, {
          duration: 5000,
          richColors: true,
        });
      } else {
        const message =
          error?.response?.data?.message ||
          error?.message ||
          "Failed to initialize subscription";
        toast.error(message);
      }
    },
  });
};

// Get my active subscription
export const useMySubscription = () => {
  return useQuery({
    queryKey: subscriptionQueryKeys.mySubscription(),
    queryFn: () => subscriptionService.getMySubscription(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: (failureCount, error: any) => {
      // Don't retry on 404 (no subscription)
      if (error?.response?.status === 404) {
        return false;
      }
      return failureCount < 2;
    },
  });
};
