import axiosInstance from "@/lib/axios";
import {
  GetProductsParams,
  ProductsListResponse,
  Product,
} from "./product.types";
import { authAxios } from "@/features/auth/data/auth.interceptor";

export const createProductService = () => {
  return {
    // Get all products with optional filters
    getProducts: async (
      params?: GetProductsParams,
    ): Promise<ProductsListResponse> => {
      const response = await axiosInstance.get("/products/products/", {
        params,
      });
      return response.data;
    },

    // Search products by name
    searchProducts: async (query: string): Promise<ProductsListResponse> => {
      const response = await axiosInstance.get("/products/products/", {
        params: { search: query },
      });
      return response.data;
    },

    // get public products with optional filters
    getPublicProducts: async (
      params?: GetProductsParams,
    ): Promise<ProductsListResponse> => {
      const response = await axiosInstance.get("/products/products/", {
        params,
      });
      return response.data;
    },

    getProductById: async (productId: string): Promise<Product> => {
      const response = await axiosInstance.get(
        `/products/products/${productId}/`,
      );
      return response.data;
    },

    getNearbyDepotsProducts: async (
      latitude: number,
      longitude: number,
    ): Promise<ProductsListResponse> => {
      const response = await authAxios.get(
        "/commerce/nearby-depots-products/",
        {
          params: { latitude, longitude },
        },
      );
      return response.data;
    },
  };
};

export const productService = createProductService();
