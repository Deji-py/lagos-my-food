import { authAxios } from "@/features/auth/data/auth.interceptor";
import {
  OrderTrackingResponse,
  OrderTrackingsListResponse,
  OrderHistoryResponse,
} from "./order.type";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://lagos-my-food.onrender.com/api/v1";

export const createOrderService = () => {
  return {
    // Get all order trackings
    getOrderTrackings: async (): Promise<OrderTrackingsListResponse> => {
      const response = await authAxios.get(
        `${API_BASE_URL}/commerce/orders/tracking/`,
      );
      return response.data;
    },

    // Get single order tracking by order ID
    getOrderTracking: async (
      orderId: string,
    ): Promise<OrderTrackingResponse> => {
      const response = await authAxios.get(
        `${API_BASE_URL}/commerce/orders/${orderId}/tracking/`,
      );
      return response.data;
    },

    // Get order history
    getOrderHistory: async (): Promise<OrderHistoryResponse> => {
      const response = await authAxios.get(`${API_BASE_URL}/commerce/orders/`);
      return response.data;
    },
  };
};

export const orderService = createOrderService();
