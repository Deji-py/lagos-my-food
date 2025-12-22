/* eslint-disable @typescript-eslint/no-explicit-any */
// ProductsCard.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import StarRating from "@/components/ui/star-rating";
import { ShoppingCart, Plus, Minus } from "lucide-react";
import Image from "next/image";
import { Product } from "../data/product.types";
import {
  useAddCartItem,
  useUpdateCartItem,
  useDeleteCartItem,
} from "@/features/cart/data/cart.hooks";

interface ProductsCardProps {
  product: Product;
  depotId?: string;
}

function ProductsCard({
  product,
  depotId = "e69548ce-0a37-4e72-a7a4-9f83e6620ffc",
}: ProductsCardProps) {
  const price = parseFloat(product.base_selling_price);

  // Local state for count and cartItemId
  const [count, setCount] = useState(0);
  const [cartItemId, setCartItemId] = useState<string | null>(null);

  // Use cart hooks for API operations
  const { mutate: addToCart } = useAddCartItem(depotId);
  const { mutate: updateCart } = useUpdateCartItem(depotId, cartItemId || "");
  const { mutate: deleteCart } = useDeleteCartItem(depotId);

  const handleAdd = () => {
    if (count === 0) {
      // Optimistically update local state
      setCount(1);

      // Add new item to cart via API
      addToCart(
        {
          product_id: "984983fc-e90d-4885-bacf-d54fbc083376", //product.id,
          quantity: 1,
        },
        {
          onSuccess: (data: any) => {
            // Store the cart item ID for future updates
            setCartItemId(data.id);
          },
          onError: () => {
            // Revert on error
            setCount(0);
          },
        }
      );
    } else {
      // Optimistically update local state
      setCount(count + 1);

      // Increment quantity via API
      updateCart(
        {
          quantity: count + 1,
        },
        {
          onError: () => {
            // Revert on error
            setCount(count);
          },
        }
      );
    }
  };

  const handleRemove = () => {
    if (count > 1) {
      // Optimistically update local state
      setCount(count - 1);

      // Decrement quantity via API
      updateCart(
        {
          quantity: count - 1,
        },
        {
          onError: () => {
            // Revert on error
            setCount(count);
          },
        }
      );
    } else if (count === 1 && cartItemId) {
      // Optimistically update local state
      setCount(0);

      // Remove item completely via API
      deleteCart(cartItemId, {
        onSuccess: () => {
          setCartItemId(null);
        },
        onError: () => {
          // Revert on error
          setCount(1);
        },
      });
    }
  };

  return (
    <div className="border border-gray-200 rounded-lg sm:rounded-xl flex flex-col w-full font-body h-full bg-white hover:shadow-md transition-shadow duration-200">
      {/* Image Container */}
      <div className="relative w-full aspect-video overflow-hidden rounded-t-lg sm:rounded-t-xl bg-muted flex-shrink-0">
        <Image
          src={
            product.image_url ||
            "https://ucarecdn.com/016d30cd-5968-4803-8dbb-42852a46b378/image3.png"
          }
          alt={product.product_name}
          fill
          className="object-cover hover:scale-105 transition-transform duration-200"
          sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
        />
      </div>

      {/* Content Container */}
      <div className="flex flex-col flex-1 p-2.5 sm:p-3 gap-2 sm:gap-2.5">
        {/* Category & Title */}
        <div className="min-h-0">
          <span className="text-xs sm:text-xs text-muted-foreground line-clamp-1">
            {product.category}
          </span>
          <h3 className="font-display font-semibold text-xs sm:text-sm line-clamp-2 leading-tight">
            {product.product_name}
          </h3>
        </div>

        {/* Rating */}
        <div className="flex items-center">
          <StarRating showLabel size="sm" rating={4.3} readOnly />
        </div>

        {/* Price */}
        <div className="pt-1">
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm sm:text-base font-bold font-display">
              ₦{price.toLocaleString()}
            </span>
            <span className="text-xs text-muted-foreground line-through">
              ₦{(price * 2).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-auto pt-1">
          {count === 0 ? (
            <Button
              onClick={handleAdd}
              className="h-8 sm:h-9 bg-[#131313] hover:bg-[#2b2b2b] text-white font-medium text-xs sm:text-sm w-full gap-1.5"
              size="sm"
            >
              Add <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </Button>
          ) : (
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
              <Button
                onClick={handleRemove}
                className="h-6 w-6 sm:h-7 sm:w-7 p-0 bg-white hover:bg-gray-200 text-[#131313] rounded-md"
                size="sm"
              >
                <Minus className="w-3 h-3" />
              </Button>
              <span className="flex-1 text-center text-xs sm:text-sm font-semibold min-w-6">
                {count}
              </span>
              <Button
                onClick={handleAdd}
                className="h-6 w-6 sm:h-7 sm:w-7 p-0 bg-[#131313] hover:bg-[#2b2b2b] text-white rounded-md"
                size="sm"
              >
                <Plus className="w-3 h-3" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductsCard;
