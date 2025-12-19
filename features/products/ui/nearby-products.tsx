"use client";

import { Button } from "@/components/ui/button";
import ProductsCard from "./product-card";
import { ShoppingBag } from "lucide-react";
import { useProducts } from "../data/product.hooks";

function NearbyProducts() {
  const { data, isLoading, error } = useProducts();

  console.log(data);

  const products = data?.results || [];

  if (isLoading) {
    return (
      <div className="flex flex-col p-2 mt-8 justify-center items-center">
        <div className="max-w-7xl w-full">
          <div className="pl-4 pr-2 flex items-end pb-4 justify-between w-full">
            <div>
              <h2 className="text-sm lg:text-base font-medium font-display text-gray-900">
                Nearby Products
              </h2>
            </div>
            <Button>
              Explore <ShoppingBag />
            </Button>
          </div>
          <div className="text-center py-8 text-muted-foreground">
            Loading products...
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col p-2 mt-8 justify-center items-center">
        <div className="max-w-7xl w-full">
          <div className="pl-4 pr-2 flex items-end pb-4 justify-between w-full">
            <div>
              <h2 className="text-sm lg:text-base font-medium font-display text-gray-900">
                Nearby Products
              </h2>
            </div>
            <Button>
              Explore <ShoppingBag />
            </Button>
          </div>
          <div className="text-center py-8 text-red-500">
            Failed to load products
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col p-2 mt-8 justify-center items-center">
      <div className="max-w-7xl w-full">
        <div className="pl-4 pr-2 flex items-end pb-4 justify-between w-full">
          <div>
            <h2 className="text-sm lg:text-base font-medium font-display text-gray-900">
              Nearby Products
            </h2>
          </div>

          <Button>
            Explore <ShoppingBag />
          </Button>
        </div>
        <div className="w-full gap-2 items-center grid grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {products.map((product) => (
            <ProductsCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default NearbyProducts;
