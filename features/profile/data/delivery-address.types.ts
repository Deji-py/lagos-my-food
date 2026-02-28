export interface DeliveryAddress {
  id: string;
  user?: string;
  address: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  phone: string;
  landmark: string;
  is_default: boolean;
  created_at?: string;
  updated_at?: string;
}

export type DeliveryAddressListResponse = DeliveryAddress[];

export interface CreateDeliveryAddressRequest {
  address: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  phone: string;
  landmark: string;
  is_default?: boolean;
}

export interface UpdateDeliveryAddressRequest {
  phone?: string;
  landmark?: string;
  is_default?: boolean;
}

export interface DeliveryAddressResponse {
  status: boolean;
  message: string;
  data: DeliveryAddress;
}
