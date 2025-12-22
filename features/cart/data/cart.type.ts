// cart.types.ts
export interface AddCartItemRequest {
  product_id: string;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export interface CartItem {
  id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  selling_price: string;
  package_size: string;
  unit: string;
}

export interface CartItemsResponse {
  items: CartItem[];
  total_price: number;
  total_items: number;
}
