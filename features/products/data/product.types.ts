// product.types.ts
export interface Product {
  id: string;
  product_name: string;
  category: string;
  image_url: string | null;
  base_selling_price: string;
  unit_measure: string;
  package_sizes: string[];
  is_perishable: boolean;
  storage_condition: string;
  packing_type: string;
  created_at: string;
}

export interface ProductsListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Product[];
}

export interface GetProductsParams {
  search?: string;
  ordering?: string;
  is_perishable?: boolean;
  page?: number;
  page_size?: number;
}
