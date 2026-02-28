/* eslint-disable @typescript-eslint/no-explicit-any */
import { authAxios } from "@/features/auth/data/auth.interceptor";
import {
  DepotProductsResponse,
  GetDepotProductsParams,
  FilterResponse,
} from "./commerce.types";

export const createCommerceService = () => {
  return {
    // Get all products for a specific depot
    getDepotProducts: async (
      depotId: string,
      params?: GetDepotProductsParams,
    ): Promise<DepotProductsResponse> => {
      const response = await authAxios.get(
        `/commerce/depots/${depotId}/products/`,
        {
          params,
        },
      );
      return response.data;
    },

    // Get product details from a specific depot
    getDepotProductDetail: async (
      depotId: string,
      productId: string,
    ): Promise<any> => {
      const response = await authAxios.get(
        `/commerce/depot/${depotId}/product/${productId}/`,
      );
      return response.data;
    },

    // Get available filters for products
    getProductFilters: async (): Promise<FilterResponse> => {
      const response = await authAxios.get("/commerce/products/filters/");
      return response.data;
    },

    // Search across all depot products
    searchDepotProducts: async (
      query: string,
      params?: GetDepotProductsParams,
    ): Promise<DepotProductsResponse> => {
      const response = await authAxios.get("/commerce/depots/search/", {
        params: { ...params, search: query },
      });
      return response.data;
    },
  };
};

export const commerceService = createCommerceService();
