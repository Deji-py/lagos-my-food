/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Product,
  NearbyDepotProduct,
  InventoryProduct,
} from "../data/product.types";
import { DepotProduct } from "@/features/depot-market/data/commerce.types";
import {
  ShoppingCart,
  Plus,
  Minus,
  MapPin,
  Package,
  Tag,
  Layers,
} from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { AuthRequiredDialog } from "@/components/shared/auth-required-dialog";
import {
  useAddCartItem,
  useUpdateCartItem,
  useDeleteCartItem,
} from "@/features/cart/data/cart.hooks";

interface ProductDetailDialogProps {
  product:
    | Product
    | NearbyDepotProduct
    | DepotProduct
    | InventoryProduct
    | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  depotId?: string;
}

function isNearbyDepotProduct(
  product: Product | NearbyDepotProduct | DepotProduct | InventoryProduct,
): product is NearbyDepotProduct {
  return (
    "depot" in product &&
    "selling_price" in product &&
    "package_size_display" in product
  );
}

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

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <div className="mt-0.5 text-neutral-400 shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wider font-semibold text-neutral-400">
          {label}
        </p>
        <p className="text-sm font-medium text-neutral-800 mt-0.5 leading-snug">
          {value}
        </p>
      </div>
    </div>
  );
}

export function ProductDetailDialog({
  product,
  open,
  onOpenChange,
  depotId,
}: ProductDetailDialogProps) {
  const [count, setCount] = useState(0);
  const prevCountRef = useRef(0);
  const [cartItemId, setCartItemId] = useState<string | null>(null);
  const [showAuthDialog, setShowAuthDialog] = useState(false);

  const session = useAuthStore((state) => state.session);
  const setSelectedDepotId = useAuthStore((state) => state.setSelectedDepotId);
  const isAuthenticated = !!session;

  const isNearbyProduct = product ? isNearbyDepotProduct(product) : false;
  const isDepotProductType = product ? isDepotProduct(product) : false;
  const isInventoryProductType = product ? isInventoryProduct(product) : false;
  const actualDepotId =
    product && (isNearbyProduct || isDepotProductType)
      ? (product as any).depot.id
      : depotId || "";

  const { mutate: addToCart, isPending: isAddingToCart } =
    useAddCartItem(actualDepotId);
  const { mutate: updateCartQuantity, isPending: isUpdatingQuantity } =
    useUpdateCartItem(actualDepotId, cartItemId || "");
  const { mutate: deleteCart } = useDeleteCartItem(actualDepotId);

  if (!product) return null;

  const price = parseFloat(
    isNearbyProduct || isDepotProductType || isInventoryProductType
      ? (product as any).selling_price
      : (product as Product).base_selling_price,
  );
  const productName = product.product_name;
  const category =
    (product as any).category_name || (product as Product).category;
  const imageUrl = (product as any).image_url;
  const packageInfo =
    isNearbyProduct || isInventoryProductType
      ? (product as NearbyDepotProduct | InventoryProduct).package_size_display
      : isDepotProductType
        ? ((product as DepotProduct).package_size as any).display_name
        : undefined;

  const handleAdd = () => {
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
      // Check stock availability for nearby products and inventory products
      if (
        (isNearbyProduct || isInventoryProductType) &&
        (product as NearbyDepotProduct | InventoryProduct).available_for_sale <=
          0
      ) {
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
          onError: () => setCount(0),
        },
      );
    } else {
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

  const handleRemove = () => {
    if (!actualDepotId) {
      toast.error("Depot not found for this product.");
      return;
    }
    if (count > 1) {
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

  const handleClose = () => {
    setCount(0);
    setCartItemId(null);
    onOpenChange(false);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="p-0 gap-0 overflow-hidden w-[calc(100vw-1.5rem)]! max-w-lg! rounded-2xl border border-neutral-100 shadow-2xl sm:w-full">
          {/* ── Image banner ── */}
          <div className="relative w-full aspect-video sm:aspect-16/8 bg-neutral-50 shrink-0">
            <Image
              src={
                imageUrl ||
                "https://ucarecdn.com/016d30cd-5968-4803-8dbb-42852a46b378/image3.png"
              }
              alt={productName}
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent" />

            {/* Category pill */}
            <div className="absolute top-3 left-3">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-white/90 text-neutral-700 shadow-sm">
                <Tag className="w-2.5 h-2.5" />
                {category}
              </span>
            </div>

            {/* Perishable badge */}
            {!isNearbyProduct && (product as Product).is_perishable && (
              <div className="absolute top-3 right-3">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-orange-100 text-orange-600 shadow-sm">
                  ⚠️ Perishable
                </span>
              </div>
            )}

            {/* Product name */}
            <div className="absolute bottom-3 left-3 right-3">
              <DialogHeader>
                <DialogTitle className="text-white text-base sm:text-lg font-bold leading-snug drop-shadow">
                  {productName}
                </DialogTitle>
              </DialogHeader>
            </div>
          </div>

          {/* ── Body ── */}
          <div className="flex flex-col gap-4 p-4 sm:p-5">
            {/* Info grid */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              {isNearbyProduct ? (
                <InfoRow
                  icon={<Package className="w-3.5 h-3.5" />}
                  label="Unit"
                  value={(product as NearbyDepotProduct).unit_measure}
                />
              ) : isInventoryProductType ? (
                <InfoRow
                  icon={<Package className="w-3.5 h-3.5" />}
                  label="Unit"
                  value={(product as InventoryProduct).unit_measure}
                />
              ) : (
                ((product as Product).unit ||
                  (product as Product).unit_symbol) && (
                  <InfoRow
                    icon={<Package className="w-3.5 h-3.5" />}
                    label="Unit"
                    value={`${(product as Product).unit ?? ""}${(product as Product).unit_symbol ? ` (${(product as Product).unit_symbol})` : ""}`}
                  />
                )
              )}

              {isNearbyProduct ? (
                <InfoRow
                  icon={<Layers className="w-3.5 h-3.5" />}
                  label="Package"
                  value={(product as NearbyDepotProduct).package_size_display}
                />
              ) : isInventoryProductType ? (
                <InfoRow
                  icon={<Layers className="w-3.5 h-3.5" />}
                  label="Package"
                  value={(product as InventoryProduct).package_size_display}
                />
              ) : (
                (product as Product).packing_type && (
                  <InfoRow
                    icon={<Layers className="w-3.5 h-3.5" />}
                    label="Packing"
                    value={(product as Product).packing_type!}
                  />
                )
              )}

              {isNearbyProduct && (
                <InfoRow
                  icon={<ShoppingCart className="w-3.5 h-3.5" />}
                  label="In Stock"
                  value={
                    <span className="text-green-600">
                      {(product as NearbyDepotProduct).available_for_sale} units
                    </span>
                  }
                />
              )}

              {isInventoryProductType && (
                <InfoRow
                  icon={<ShoppingCart className="w-3.5 h-3.5" />}
                  label="In Stock"
                  value={
                    <span className="text-green-600">
                      {(product as InventoryProduct).available_for_sale} units
                    </span>
                  }
                />
              )}

              {isNearbyProduct && (
                <InfoRow
                  icon={<MapPin className="w-3.5 h-3.5" />}
                  label="Location"
                  value={
                    <>
                      {(product as NearbyDepotProduct).depot.name}
                      <span className="text-neutral-400 font-normal ml-1">
                        ·{" "}
                        {(
                          product as NearbyDepotProduct
                        ).depot.distance_km.toFixed(1)}{" "}
                        km
                      </span>
                    </>
                  }
                />
              )}

              {/* {isInventoryProductType &&
                (product as InventoryProduct).production_date && (
                  <InfoRow
                    icon={<Package className="w-3.5 h-3.5" />}
                    label="Production Date"
                    value={new Date(
                      (product as InventoryProduct).production_date!,
                    ).toLocaleDateString()}
                  />
                )} */}

              {isInventoryProductType &&
                (product as InventoryProduct).expiry_date && (
                  <InfoRow
                    icon={<Package className="w-3.5 h-3.5" />}
                    label="Expiry Date"
                    value={new Date(
                      (product as InventoryProduct).expiry_date!,
                    ).toLocaleDateString()}
                  />
                )}

              {isInventoryProductType &&
                (product as InventoryProduct).batch_number && (
                  <InfoRow
                    icon={<Tag className="w-3.5 h-3.5" />}
                    label="Batch Number"
                    value={(product as InventoryProduct).batch_number!}
                  />
                )}

              {/* {isInventoryProductType && (product as InventoryProduct).total_weight_kg && (
                <InfoRow
                  icon={<Package className="w-3.5 h-3.5" />}
                  label="Total Weight"
                  value={`${(product as InventoryProduct).total_weight_kg} kg`}
                />
              )} */}

              {isInventoryProductType &&
                (product as InventoryProduct).status && (
                  <InfoRow
                    icon={<Package className="w-3.5 h-3.5" />}
                    label="Status"
                    value={
                      <span
                        className={
                          (product as InventoryProduct).status === "active"
                            ? "text-green-600 capitalize"
                            : "text-neutral-600 capitalize"
                        }
                      >
                        {(product as InventoryProduct).status}
                      </span>
                    }
                  />
                )}

              {!isNearbyProduct &&
                !isInventoryProductType &&
                (product as Product).package_sizes?.length > 0 && (
                  <InfoRow
                    icon={<Layers className="w-3.5 h-3.5" />}
                    label="Sizes"
                    value={(product as Product).package_sizes.join(", ")}
                  />
                )}
            </div>

            {/* ── Price + CTA ── */}
            <div className="mt-1 pt-4 border-t border-neutral-100 flex items-center justify-between gap-3">
              {/* Price */}
              <div>
                <p className="text-[10px] uppercase tracking-wider font-semibold text-neutral-400 mb-0.5">
                  Price
                </p>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold text-neutral-900">
                    ₦{price.toLocaleString()}
                  </span>
                  <span className="text-xs text-neutral-400 line-through">
                    ₦{(price * 2).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Cart control */}
              {count === 0 ? (
                <Button
                  onClick={handleAdd}
                  disabled={isAddingToCart}
                  className="shrink-0 h-10 px-5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white text-sm font-semibold gap-2 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  {isAddingToCart ? "Adding…" : "Add to Cart"}
                </Button>
              ) : (
                <div className="shrink-0 flex items-center gap-1 bg-neutral-100 rounded-xl p-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleRemove}
                    disabled={isUpdatingQuantity}
                    className="h-8 w-8 rounded-full bg-white shadow-sm hover:bg-neutral-50 text-neutral-700 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </Button>
                  <span className="w-8 text-center text-sm font-bold text-neutral-900">
                    {count}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleAdd}
                    disabled={isUpdatingQuantity}
                    className="h-8 w-8 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AuthRequiredDialog
        open={showAuthDialog}
        onOpenChange={setShowAuthDialog}
      />
    </>
  );
}
