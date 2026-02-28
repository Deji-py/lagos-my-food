// Commerce types for depot products and filtering
export interface PackageSize {
  id: string;
  size_value: string;
  unit: string;
  display_name: string;
}

export interface DepotInfo {
  id: string;
  name: string;
  code: string;
}

export interface ProductBase {
  id: string;
  product_name: string;
}

export interface DepotProduct {
  id: string;
  depot: DepotInfo;
  product: ProductBase;
  product_name: string;
  category_name: string;
  package_size: PackageSize;
  unit_measure: string;
  selling_price: string;
  quantity_available: number;
  quantity_reserved: number;
  available_for_sale: number;
  total_weight_kg: string;
  batch_number: string | null;
  production_date: string | null;
  expiry_date: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface DepotProductsResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: DepotProduct[];
}

export interface GetDepotProductsParams {
  page?: number;
  page_size?: number;
  search?: string;
  category?: string;
  ordering?: string;
}

export interface Category {
  name: string;
  count: number;
}

export interface FilterResponse {
  categories: Category[];
  price_range: {
    min: string;
    max: string;
  };
}
