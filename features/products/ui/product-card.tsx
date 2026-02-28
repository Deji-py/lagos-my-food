/* eslint-disable @typescript-eslint/no-explicit-any */
// ProductsCard.tsx
"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Plus, Minus } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";
import {
  Product,
  NearbyDepotProduct,
  InventoryProduct,
} from "../data/product.types";
import { DepotProduct } from "@/features/depot-market/data/commerce.types";
import { ProductDetailDialog } from "./product-detail-dialog";
import { AuthRequiredDialog } from "@/components/shared/auth-required-dialog";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { useDepots } from "@/features/depot-market/data/depot.hooks";
import { useLocationStore } from "@/features/location/state/location.store";
import {
  useAddCartItem,
  useDeleteCartItem,
  useUpdateCartItem,
  useCartItems,
} from "@/features/cart/data/cart.hooks";

interface ProductsCardProps {
  product: Product | NearbyDepotProduct | DepotProduct | InventoryProduct;
  depotId?: string;
}

// Type guard to check if product is NearbyDepotProduct
function isNearbyDepotProduct(
  product: Product | NearbyDepotProduct | DepotProduct | InventoryProduct,
): product is NearbyDepotProduct {
  return (
    "depot" in product &&
    "selling_price" in product &&
    "package_size_display" in product
  );
}

// Type guard to check if product is DepotProduct
function isDepotProduct(
  product: Product | NearbyDepotProduct | DepotProduct | InventoryProduct,
): product is DepotProduct {
  return (
    "depot" in product &&
    "selling_price" in product &&
    "package_size" in product &&
    typeof (product as any).package_size === "object"
  );
}

// Type guard to check if product is InventoryProduct (standalone product)
function isInventoryProduct(
  product: Product | NearbyDepotProduct | DepotProduct | InventoryProduct,
): product is InventoryProduct {
  return (
    !("depot" in product) &&
    "selling_price" in product &&
    "package_size_display" in product &&
    "available_for_sale" in product
  );
}

function ProductsCard({ product, depotId }: ProductsCardProps) {
  // Determine product type

  const isNearbyProduct = isNearbyDepotProduct(product);
  const isDepot = isDepotProduct(product);
  const isInventory = isInventoryProduct(product);

  // Extract depot ID from product or use provided depotId
  const actualDepotId =
    isNearbyProduct || isDepot ? (product as any).depot.id : depotId || "";

  const location = useLocationStore((state) => state.location);
  const shouldResolveDepotName =
    !isNearbyProduct && !isDepot && !!actualDepotId;
  const { data: depotsData } = useDepots(
    { latitude: location?.latitude || 0, longitude: location?.longitude || 0 },
    {
      enabled:
        shouldResolveDepotName && !!location?.latitude && !!location?.longitude,
    },
  );
  const resolvedDepotName = useMemo(() => {
    if (isNearbyProduct || isDepot) {
      return (product as any).depot?.name as string | undefined;
    }
    if (!actualDepotId || !Array.isArray(depotsData?.results)) return undefined;
    const depot = depotsData.results.find((d: any) => d.id === actualDepotId);
    return depot?.name as string | undefined;
  }, [actualDepotId, depotsData, isDepot, isNearbyProduct, product]);

  // Normalize product data
  const productName = product.product_name;
  const category = (product as any).category_name || (product as any).category;
  const imageUrl = (product as any).image_url;
  const price = parseFloat(
    isNearbyProduct || isDepot || isInventory
      ? (product as any).selling_price
      : (product as any).base_selling_price,
  );

  const old_selling_price = parseFloat(
    isNearbyProduct || isDepot || isInventory
      ? (product as any).old_selling_price
      : (product as any).base_selling_price * 2,
  );

  const unitMeasure = (product as any).unit_measure || (product as any).unit;
  const packageInfo =
    isNearbyProduct || isInventory
      ? (product as NearbyDepotProduct | InventoryProduct).package_size_display
      : isDepot
        ? ((product as DepotProduct).package_size as any).display_name
        : undefined;

  // Local state
  const [count, setCount] = useState(0);
  const prevCountRef = useRef(0);
  const [cartItemId, setCartItemId] = useState<string | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [showAuthDialog, setShowAuthDialog] = useState(false);

  const session = useAuthStore((state) => state.session);
  const setSelectedDepotId = useAuthStore((state) => state.setSelectedDepotId);
  const isAuthenticated = !!session;

  // Fetch server cart data for this depot (source of truth)
  const { data: cartData } = useCartItems(actualDepotId);

  // Sync product quantity from server cart data
  useEffect(() => {
    if (!cartData?.data?.items) return;

    const cartItem = cartData.data.items.find(
      (item: any) => item.product_id === product.id,
    );

    if (cartItem) {
      setCount(cartItem.quantity);
      setCartItemId(cartItem.id);
    } else {
      // Product not in cart
      setCount(0);
      setCartItemId(null);
    }
  }, [cartData?.data?.items, product.id]);

  // Cart hooks for authenticated operations
  const { mutate: addToCart } = useAddCartItem(actualDepotId);
  const { mutate: deleteCart } = useDeleteCartItem(actualDepotId);
  const { mutate: updateCartQuantity, isPending: isUpdatingQuantity } =
    useUpdateCartItem(actualDepotId, cartItemId || "");

  const handleCardClick = () => {
    if (!isAuthenticated) {
      setShowAuthDialog(true);
      return;
    }
    setShowDetailDialog(true);
  };

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      setShowAuthDialog(true);
      return;
    }
    if (!actualDepotId) {
      toast.error("Depot not found for this product.");
      return;
    }

    // For initial add (count === 0), validate availability immediately
    if (count === 0) {
      // Check stock availability for nearby products
      if (isNearbyProduct && product.available_for_sale <= 0) {
        return;
      }

      setCount(1);
      // Initial add requires API call to get cart item ID
      addToCart(
        {
          product_id: product.id,
          quantity: 1,
          productName,
          sellingPrice: price.toString(),
          packageSize: packageInfo,
        },
        {
          onSuccess: (data: any) => {
            setSelectedDepotId(actualDepotId);
            // Find the cart item that matches the product we just added
            const addedItem = data?.data?.items?.find(
              (item: any) => item.product_id === product.id,
            );

            if (addedItem) {
              setCartItemId(addedItem.id);
            }
          },
          onError: () => {
            setCount(0);
          },
        },
      );
    } else if (cartItemId) {
      // For quantity increase, send request immediately (no debounce)
      const newQuantity = count + 1;
      prevCountRef.current = count; // Store previous count for rollback
      setCount(newQuantity);
      updateCartQuantity(
        { quantity: newQuantity },
        {
          onError: () => {
            // Rollback to previous count on error
            setCount(prevCountRef.current);
          },
        },
      );
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!actualDepotId) {
      toast.error("Depot not found for this product.");
      return;
    }
    if (count > 1 && cartItemId) {
      // Quantity decrease: send request immediately
      const newQuantity = count - 1;
      prevCountRef.current = count; // Store previous count for rollback
      setCount(newQuantity);
      updateCartQuantity(
        { quantity: newQuantity },
        {
          onError: () => {
            // Rollback to previous count on error
            setCount(prevCountRef.current);
          },
        },
      );
    } else if (count === 1 && cartItemId) {
      // Complete removal: call API to delete from cart
      setCount(0);
      deleteCart(cartItemId, {
        onSuccess: () => {
          setCartItemId(null);
        },
        onError: () => {
          setCount(1);
        },
      });
    }
  };

  return (
    <>
      <div
        onClick={handleCardClick}
        className="border border-neutral-200 cursor-pointer rounded-lg sm:rounded-xl flex flex-col w-full font-body h-full bg-white transition-shadow duration-200"
      >
        {/* Image Container */}
        <div className="relative w-full aspect-video overflow-hidden rounded-t-lg sm:rounded-t-xl bg-muted shrink-0">
          <Image
            src={
              imageUrl ||
              "https://ucarecdn.com/016d30cd-5968-4803-8dbb-42852a46b378/image3.png"
            }
            alt={productName}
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
              {category}
            </span>
            <h3 className="font-display font-semibold text-xs sm:text-sm line-clamp-2 leading-tight">
              {productName}
            </h3>
          </div>

          {/* Product Details */}
          <div className="text-xs text-neutral-600 space-y-1">
            {/* Unit and Package Info */}
            {(unitMeasure || packageInfo) && (
              <p className="font-medium">
                {unitMeasure}
                {packageInfo && (
                  <>
                    {", "}
                    <span className="text-neutral-500">
                      {isNearbyProduct ? "Size:" : "Packing:"}
                    </span>{" "}
                    <span className="text-primary">{packageInfo}</span>
                  </>
                )}
              </p>
            )}

            {/* Depot Info */}
            {resolvedDepotName && (
              <p className="text-xs">
                <span className="text-neutral-500">Depot:</span>{" "}
                <span className="font-medium text-neutral-700">
                  {resolvedDepotName}
                </span>
              </p>
            )}

            {/* Available stock for nearby products */}
            {isNearbyProduct && product.available_for_sale > 0 && (
              <p className="text-xs">
                <span className="text-neutral-500">Available:</span>{" "}
                <span className="font-semibold text-green-600">
                  {product.available_for_sale} in stock
                </span>
              </p>
            )}

            {/* Available stock for inventory products */}
            {isInventory &&
              (product as InventoryProduct).available_for_sale > 0 && (
                <p className="text-xs">
                  <span className="text-neutral-500">Available:</span>{" "}
                  <span className="font-semibold text-green-600">
                    {(product as InventoryProduct).available_for_sale} in stock
                  </span>
                </p>
              )}
          </div>

          {/* Price */}
          <div className="pt-1">
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm sm:text-base font-bold font-display">
                ₦{price.toLocaleString()}
              </span>
              <span className="text-xs text-muted-foreground line-through">
                ₦{old_selling_price.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Action Button */}
          <div className="mt-auto pt-1">
            {!isAuthenticated ? (
              <Button
                variant={"outline"}
                onClick={handleAdd}
                className="h-8 sm:h-9 bg-transparent  text-muted-foreground  font-medium text-xs sm:text-sm w-full gap-1.5"
                size="sm"
              >
                Add <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </Button>
            ) : count === 0 ? (
              <Button
                variant={"outline"}
                onClick={handleAdd}
                className="h-8 sm:h-9 bg-transparent  text-muted-foreground  font-medium text-xs sm:text-sm w-full gap-1.5"
                size="sm"
              >
                Add <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </Button>
            ) : (
              <div className="flex items-center gap-1 bg-neutral-100 rounded-lg p-1">
                <Button
                  onClick={handleRemove}
                  disabled={isUpdatingQuantity || !cartItemId}
                  className="h-6 w-6 sm:h-7 sm:w-7 p-0 bg-white hover:bg-neutral-200 text-[#131313] rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
                  size="sm"
                >
                  <Minus className="w-3 h-3" />
                </Button>
                <span className="flex-1 text-center text-xs sm:text-sm font-semibold min-w-6">
                  {count}
                </span>
                <Button
                  onClick={handleAdd}
                  disabled={isUpdatingQuantity || !cartItemId}
                  className="h-6 w-6 sm:h-7 sm:w-7 p-0 bg-[#131313] hover:bg-[#2b2b2b] text-white rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
                  size="sm"
                >
                  <Plus className="w-3 h-3" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <ProductDetailDialog
        product={showDetailDialog ? product : null}
        open={showDetailDialog}
        onOpenChange={setShowDetailDialog}
        depotId={actualDepotId}
      />

      <AuthRequiredDialog
        open={showAuthDialog}
        onOpenChange={setShowAuthDialog}
      />
    </>
  );
}

export default ProductsCard;
