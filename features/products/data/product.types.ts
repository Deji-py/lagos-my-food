// product.types.ts
export interface Product {
  id: string;
  product_name: string;
  category: string;
  image_url: string | null;
  base_selling_price: string;
  unit: string;
  unit_symbol: string;
  unit_measure?: string;
  package_sizes: string[];
  is_perishable: boolean;
  storage_condition?: string;
  packing_type: string;
  created_at?: string;
}

// Nearby depot product with depot information
export interface NearbyDepotProduct {
  id: string;
  product_name: string;
  category_name: string;
  image_url: string | null;
  selling_price: string;
  unit_measure: string;
  package_size_display: string;
  available_for_sale: number;
  quantity_available: number;
  status: string;
  batch_number: string | null;
  production_date: string | null;
  expiry_date: string | null;
  total_weight_kg: string;
  depot: {
    id: string;
    name: string;
    code: string;
    location: any;
    distance_km: number;
  };
}

// Standalone/Inventory product (no depot nesting)
export interface InventoryProduct {
  id: string;
  product_name: string;
  category_name: string;
  image_url: string;
  selling_price: string;
  unit_measure: string;
  package_size_display: string;
  available_for_sale: number;
  quantity_available: number;
  status: string;
  batch_number: string | null;
  production_date: string | null;
  expiry_date: string | null;
  total_weight_kg: string;
}

export interface ProductsListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Product[] | NearbyDepotProduct[];
}

export interface GetProductsParams {
  search?: string;
  ordering?: string;
  is_perishable?: boolean;
  page?: number;
  page_size?: number;
  longitude?: number;
  latitude?: number;
}
