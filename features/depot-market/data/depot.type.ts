// depots.types.ts
export interface Depot {
  id: string;
  code: string;
  name: string;
  description: string;
  address: string;
  state: string;
  lga: string;
  landmark: string;
  latitude: string;
  longitude: string;
  delivery_radius_km: string;
  delivery_zone: string | null;
  service_areas: string[];
  phone: string;
  alternate_phone: string;
  email: string;
  manager: string;
  status: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface DepotsListResponse {
  status: boolean;
  message: string;
  data: Depot[];
}

export interface GetDepotsParams {
  page?: number;
  page_size?: number;
  ordering?: string;
  search?: string;
}
