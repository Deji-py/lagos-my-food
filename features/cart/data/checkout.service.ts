import { authAxios } from "@/features/auth/data/auth.interceptor";

export interface CheckoutSummaryItem {
  id: string;
  product_id: string;
  product_name: string;
  package_size: string;
  quantity: number;
  unit_price: string;
  subtotal: string;
}

export interface CheckoutSummaryResponse {
  status?: boolean;
  message?: string;
  ready_for_payment?: boolean;
  data?: {
    id?: string; // Order ID
    depot_id?: string;
    status?: string;
    delivery_address_id?: string;
    total_amount?: string | number;
    discount_percentage?: number | null;
    discount_amount?: string | number;
    final_amount?: string | number;
    total_items?: number;
    is_paid?: boolean;
    items?: CheckoutSummaryItem[];
  };
}

export const createCheckoutService = () => {
  return {
    // Get checkout summary
    checkout: async (depotId: string): Promise<CheckoutSummaryResponse> => {
      const response = await authAxios.get(
        `/commerce/depots/${depotId}/cart/checkout`,
      );
      return response.data;
    },
  };
};

export const checkoutService = createCheckoutService();
