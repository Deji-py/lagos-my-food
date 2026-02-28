import { authAxios } from "@/features/auth/data/auth.interceptor";
import {
  AddCartItemRequest,
  UpdateCartItemRequest,
  CartItemsResponse,
  CartItem,
} from "./cart.type";

export const createCartService = () => {
  return {
    // Update cart delivery address
    updateCartAddress: async (
      depotId: string,
      deliveryAddressId: string,
    ): Promise<void> => {
      await authAxios.patch(`/commerce/depots/${depotId}/cart/`, {
        delivery_address_id: deliveryAddressId,
      });
    },
    // Add item to cart
    addCartItem: async (
      depotId: string,
      payload: AddCartItemRequest,
    ): Promise<CartItemsResponse> => {
      const response = await authAxios.post(
        `/commerce/depots/${depotId}/cart/items/`,
        payload,
      );
      return response.data;
    },

    // Get all cart items for a depot
    getCartItems: async (depotId: string): Promise<CartItemsResponse> => {
      const response = await authAxios.get(
        `/commerce/depots/${depotId}/cart/items/`,
      );
      return response.data;
    },

    // Get specific cart item
    getCartItem: async (
      depotId: string,
      cartItemId: string,
    ): Promise<CartItem> => {
      const response = await authAxios.get(
        `/commerce/depots/${depotId}/cart/items/${cartItemId}/`,
      );
      return response.data;
    },

    // Update cart item quantity
    updateCartItem: async (
      depotId: string,
      cartItemId: string,
      payload: UpdateCartItemRequest,
    ): Promise<CartItemsResponse> => {
      const response = await authAxios.patch(
        `/commerce/depots/${depotId}/cart/items/${cartItemId}/`,
        payload,
      );
      return response.data;
    },

    // Delete cart item
    deleteCartItem: async (
      depotId: string,
      cartItemId: string,
    ): Promise<CartItemsResponse> => {
      const response = await authAxios.delete(
        `/commerce/depots/${depotId}/cart/items/${cartItemId}/`,
      );
      return response.data;
    },
  };
};

export const cartService = createCartService();
