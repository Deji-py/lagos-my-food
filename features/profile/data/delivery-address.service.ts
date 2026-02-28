import { authAxios } from "@/features/auth/data/auth.interceptor";
import {
  CreateDeliveryAddressRequest,
  DeliveryAddressListResponse,
  DeliveryAddressResponse,
  UpdateDeliveryAddressRequest,
} from "./delivery-address.types";

export const createDeliveryAddressService = () => {
  return {
    // Get all delivery addresses
    getDeliveryAddresses: async (): Promise<DeliveryAddressListResponse> => {
      const response = await authAxios.get("/commerce/delivery-addresses/");
      return response.data;
    },

    // Get specific delivery address
    getDeliveryAddress: async (
      addressId: string,
    ): Promise<DeliveryAddressResponse> => {
      const response = await authAxios.get(
        `/commerce/delivery-addresses/${addressId}/`,
      );
      return response.data;
    },

    // Create new delivery address
    createDeliveryAddress: async (
      payload: CreateDeliveryAddressRequest,
    ): Promise<DeliveryAddressResponse> => {
      const response = await authAxios.post(
        "/commerce/delivery-addresses/",
        payload,
      );
      return response.data;
    },

    // Update delivery address
    updateDeliveryAddress: async (
      addressId: string,
      payload: UpdateDeliveryAddressRequest,
    ): Promise<DeliveryAddressResponse> => {
      const response = await authAxios.patch(
        `/commerce/delivery-address/${addressId}/`,
        payload,
      );
      return response.data;
    },

    // Delete delivery address
    deleteDeliveryAddress: async (addressId: string): Promise<void> => {
      await authAxios.delete(`/commerce/delivery-address/${addressId}/`);
    },
  };
};

export const deliveryAddressService = createDeliveryAddressService();
