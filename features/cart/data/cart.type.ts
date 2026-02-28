// cart.types.ts
export interface AddCartItemRequest {
  product_id: string;
  quantity: number;
  productName?: string;
  sellingPrice?: string;
  packageSize?: string;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export interface PackageSize {
  value: number;
  unit: string;
  display_name: string;
}

export interface DepotProductData {
  id: string;
  product_name: string;
  category: string;
  selling_price: string;
  cost_price?: string;
  available_quantity: number;
  batch?: string;
  production_date?: string;
  expiry_date?: string;
  package_size?: PackageSize;
}

export interface CartItem {
  id: string;
  product_id: string;
  quantity: number;
  product?: DepotProductData;
}

type CartItemType = {
  items: CartItem[];
  total_price: number;
  total_items: number;
};

export interface CartItemsResponse {
  data: CartItemType;
  items: CartItem[];
}
