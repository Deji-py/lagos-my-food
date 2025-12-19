import axiosInstance from "@/lib/axios";
import {
  GetProductsParams,
  ProductsListResponse,
  Product,
} from "./product.types";

export const createProductService = () => {
  return {
    // Get all products with optional filters
    getProducts: async (
      params?: GetProductsParams
    ): Promise<ProductsListResponse> => {
      const response = await axiosInstance.get("/products/products/", {
        params,
      });
      return response.data;
    },

    // Get product by ID
    getProductById: async (productId: string): Promise<Product> => {
      const response = await axiosInstance.get(
        `/products/products/${productId}/`
      );
      return response.data;
    },

    // Search products by name
    searchProducts: async (query: string): Promise<ProductsListResponse> => {
      const response = await axiosInstance.get("/products/products/", {
        params: { search: query },
      });
      return response.data;
    },

    // Get perishable products only
    getPerishableProducts: async (): Promise<ProductsListResponse> => {
      const response = await axiosInstance.get("/products/products/", {
        params: { is_perishable: true },
      });
      return response.data;
    },

    // Get non-perishable products only
    getNonPerishableProducts: async (): Promise<ProductsListResponse> => {
      const response = await axiosInstance.get("/products/products/", {
        params: { is_perishable: false },
      });
      return response.data;
    },

    // Get products sorted by price (highest first)
    getProductsSortedByPrice: async (
      descending: boolean = true
    ): Promise<ProductsListResponse> => {
      const ordering = descending
        ? "-base_selling_price"
        : "base_selling_price";
      const response = await axiosInstance.get("/products/products/", {
        params: { ordering },
      });
      return response.data;
    },
  };
};

export const productService = createProductService();
