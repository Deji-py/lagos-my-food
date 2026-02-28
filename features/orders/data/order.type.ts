// Order Types
export interface DeliveryAddress {
  id: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  landmark: string;
}

export interface Depot {
  id: string;
  name: string;
  code: string;
  phone: string;
  address: string;
}

export interface OrderItem {
  id: string;
  product_id: string;
  product_name: string;
  package_size: string;
  quantity: number;
  unit_price: string;
  subtotal: string;
}

export type OrderStatus =
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface OrderTracking {
  id: string;
  order_id: string;
  depot: Depot;
  status: OrderStatus;
  tracking_code: string | null;
  created_at: string;
  status_updated_at: string;
  delivery_address: DeliveryAddress;
  order_items: OrderItem[];
  is_preparing: boolean;
  is_out_for_delivery: boolean;
  is_delivered: boolean;
}

export interface OrderTrackingResponse {
  status: boolean;
  message: string;
  data: OrderTracking;
}

export interface OrderTrackingsListResponse {
  status: boolean;
  message: string;
  data: OrderTracking[];
  count: number;
}

// Order History Types
export type OrderHistoryStatus =
  | "completed"
  | "processing"
  | "cancelled"
  | "pending";

export interface OrderHistory {
  id: string;
  depot_id: string;
  status: OrderHistoryStatus;
  total_amount: string;
  total_items: number;
  is_paid: boolean;
  ordered_date: string;
}

export interface OrderHistoryResponse {
  status: boolean;
  message: string;
  data: OrderHistory[];
}
