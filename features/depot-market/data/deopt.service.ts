import { DepotsListResponse } from "./depot.type";
import { authAxios } from "@/features/auth/data/auth.interceptor";
import {
  ProductsListResponse,
  GetProductsParams,
} from "@/features/products/data/product.types";

export const createDepotsService = () => {
  return {
    // Get nearby depots by latitude and longitude
    getNearbyDepots: async (
      latitude: number,
      longitude: number,
    ): Promise<DepotsListResponse> => {
      const response = await authAxios.get("/depot/nearby-depots/", {
        params: { latitude, longitude },
      });
      return response.data;
    },

    // Get nearby depots products by location
    getNearbyDepotsProducts: async (
      latitude: number,
      longitude: number,
      params?: GetProductsParams,
    ): Promise<ProductsListResponse> => {
      const response = await authAxios.get(
        "/commerce/nearby-depots-products/",
        {
          params: { latitude, longitude, ...params },
        },
      );
      return response.data;
    },
  };
};

export const depotsService = createDepotsService();
