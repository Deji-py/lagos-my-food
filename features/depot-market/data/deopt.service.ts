import { Depot, DepotsListResponse, GetDepotsParams } from "./depot.type";
import { authAxios } from "@/features/auth/data/auth.interceptor";

export const createDepotsService = () => {
  return {
    // Get all depots
    getDepots: async (
      params?: GetDepotsParams
    ): Promise<DepotsListResponse> => {
      const response = await authAxios.get("/depot/depots/", {
        params,
      });
      return response.data;
    },

    // Get specific depot by ID
    getDepotById: async (depotId: string): Promise<Depot> => {
      const response = await authAxios.get(`/depot/depots/${depotId}/`);
      return response.data;
    },

    // Search depots by name or address
    searchDepots: async (
      query: string,
      params?: GetDepotsParams
    ): Promise<DepotsListResponse> => {
      const response = await authAxios.get("/depot/depots/", {
        params: { ...params, search: query },
      });
      return response.data;
    },
  };
};

export const depotsService = createDepotsService();
