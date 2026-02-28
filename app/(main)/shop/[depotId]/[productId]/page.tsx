"use client";

import { useRouter, useParams } from "next/navigation";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, ArrowLeft, ShoppingCart, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { useDepotProductDetail } from "@/features/depot-market/data/commerce.hooks";
import { useAddCartItem } from "@/features/cart/data/cart.hooks";

export default function ProductDetailPage() {
  const router = useRouter();
  const params = useParams();
  const depotId = params.depotId as string;
  const productId = params.productId as string;

  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const selectedDepotId = useAuthStore((state) => state.selectedDepotId);

  // Use selected depot or params depot
  const activeDepotId = selectedDepotId || depotId;

  // Fetch product detail
  const {
    data: product,
    isLoading,
    error,
  } = useDepotProductDetail(activeDepotId, productId);

  // Cart mutation
  const { mutate: addToCart, isPending: isAddCartPending } =
    useAddCartItem(activeDepotId);

  const price = useMemo(() => {
    if (!product) return 0;
    return parseFloat(product.selling_price || "0");
  }, [product]);

  const formattedPrice = useMemo(() => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(price);
  }, [price]);

  const totalPrice = useMemo(() => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(price * quantity);
  }, [price, quantity]);

  const handleAddToCart = () => {
    if (!product || !activeDepotId) return;

    setIsAddingToCart(true);
    addToCart(
      {
        product_id: product.product.id,
        quantity: quantity,
      },
      {
        onSuccess: () => {
          setIsAddingToCart(false);
          // Show success toast
          setQuantity(1);
        },
        onError: () => {
          setIsAddingToCart(false);
        },
      },
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-neutral-400" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
        <Card className="p-8 max-w-md">
          <h1 className="text-xl font-semibold text-neutral-900 mb-4">
            Product Not Found
          </h1>
          <p className="text-neutral-600 mb-6">
            Sorry, we couldn't find this product. Please try again.
          </p>
          <Button onClick={() => router.back()} className="w-full">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Back Navigation */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-primary hover:text-primary/80 mb-6 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Product Image Section */}
          <div className="bg-white rounded-lg border overflow-hidden">
            <div className="relative w-full aspect-square bg-gradient-to-br from-neutral-200 to-neutral-100 flex items-center justify-center">
              <div className="text-center px-6">
                <p className="text-neutral-500 font-medium">
                  {product.product_name}
                </p>
              </div>
            </div>
          </div>

          {/* Product Details Section */}
          <div className="space-y-6">
            {/* Breadcrumb */}
            <div>
              <span className="text-sm text-neutral-500">
                {product.category_name}
              </span>
            </div>

            {/* Product Name & Details */}
            <div>
              <h1 className="text-3xl font-bold text-neutral-900 mb-4">
                {product.product_name}
              </h1>

              {/* Depot Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-neutral-700">
                  <span className="font-semibold">Available at:</span>{" "}
                  {product.depot.name}
                </p>
                <p className="text-sm text-neutral-600">{product.depot.code}</p>
              </div>
            </div>

            {/* Pricing */}
            <div>
              <p className="text-4xl font-bold text-neutral-900">
                {formattedPrice}
              </p>
              <p className="text-sm text-neutral-600 mt-2">
                per {product.package_size.display_name}
              </p>
            </div>

            {/* Availability */}
            <div className="flex items-center gap-4">
              <div>
                <p className="text-sm text-neutral-600">In Stock</p>
                <p className="text-lg font-semibold text-green-600">
                  {product.available_for_sale} units
                </p>
              </div>
              {product.available_for_sale < 5 &&
                product.available_for_sale > 0 && (
                  <div className="bg-red-50 text-red-700 px-3 py-1 rounded text-sm font-medium">
                    Low Stock
                  </div>
                )}
            </div>

            {/* Package Details */}
            <Card className="p-4 bg-neutral-50 border">
              <h3 className="font-semibold text-neutral-900 mb-3">Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-neutral-600">Package Size:</span>
                  <span className="font-medium">
                    {product.package_size.size_value} {product.unit_measure}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-600">Category:</span>
                  <span className="font-medium">{product.category_name}</span>
                </div>
                {product.batch_number && (
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Batch:</span>
                    <span className="font-medium">{product.batch_number}</span>
                  </div>
                )}
                {product.production_date && (
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Produced:</span>
                    <span className="font-medium">
                      {new Date(product.production_date).toLocaleDateString()}
                    </span>
                  </div>
                )}
                {product.expiry_date && (
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Expires:</span>
                    <span className="font-medium">
                      {new Date(product.expiry_date).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </Card>

            {/* Quantity Selector */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-neutral-900">
                Quantity
              </label>
              <div className="flex items-center gap-3 bg-white border rounded-lg p-2 w-fit">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  className="p-2 hover:bg-neutral-100 disabled:opacity-50 rounded transition"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center font-semibold">
                  {quantity}
                </span>
                <button
                  onClick={() =>
                    setQuantity(
                      Math.min(product.available_for_sale, quantity + 1),
                    )
                  }
                  disabled={quantity >= product.available_for_sale}
                  className="p-2 hover:bg-neutral-100 disabled:opacity-50 rounded transition"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Total Price */}
            <Card className="p-4 bg-green-50 border-green-200">
              <div className="flex justify-between items-center">
                <span className="text-neutral-700">Total Price:</span>
                <span className="text-2xl font-bold text-green-600">
                  {totalPrice}
                </span>
              </div>
            </Card>

            {/* Add to Cart Button */}
            <Button
              onClick={handleAddToCart}
              disabled={
                isAddCartPending ||
                product.available_for_sale === 0 ||
                !activeDepotId
              }
              className="w-full bg-green-600 hover:bg-green-700 text-white py-6 text-lg"
            >
              {isAddCartPending ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Adding to Cart...
                </>
              ) : product.available_for_sale === 0 ? (
                "Out of Stock"
              ) : (
                <>
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Add to Cart
                </>
              )}
            </Button>

            {/* Continue Shopping Link */}
            <Link href="/shop">
              <Button variant="outline" className="w-full">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
