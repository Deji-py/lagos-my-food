// depots.types.ts
export interface Depot {
  id: string;
  name: string;
  delivery_radius_km: number;
  distance_km: number;
  code: string;
}

export interface DepotsListResponse {
  status: boolean;
  message: string;
  results: Depot[];
}

export interface GetDepotsParams {
  // page?: number;
  // page_size?: number;
  // ordering?: string;
  // search?: string;
  latitude: number;
  longitude: number;
}
