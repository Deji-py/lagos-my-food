import { DepotsListResponse } from "./depot.type";
import { authAxios } from "@/features/auth/data/auth.interceptor";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://lagos-my-food.onrender.com/api/v1";

export const createNearbyDepotService = () => {
  return {
    getNearbyDepots: async (
      latitude: number,
      longitude: number,
    ): Promise<DepotsListResponse> => {
      const response = await authAxios.get(
        `${API_BASE_URL}/commerce/nearby-depots/`,
        {
          params: { latitude, longitude },
        },
      );
      return response.data;
    },
  };
};

export const nearbyDepotService = createNearbyDepotService();
