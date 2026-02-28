"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Loader2,
  ArrowLeft,
  MapPin,
  LogIn,
  ChevronRight,
  ShieldPlus,
  ShoppingBag,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { extractSecureId, buildSecureUrl } from "@/lib/url-encryption";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { useCartItems } from "@/features/cart/data/cart.hooks";
import { useCheckoutSummary } from "@/features/cart/data/checkout.hooks";
import { DeliveryAddressDialog } from "@/components/checkout/delivery-address-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useDeliveryAddresses } from "@/features/profile/data/delivery-address.hooks";
import { DeliveryAddress } from "@/features/profile/data/delivery-address.types";
import { cartService } from "@/features/cart/data/cart.service";

const fmt = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

export default function CheckoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showDeliveryAddressDialog, setShowDeliveryAddressDialog] =
    useState(false);
  const [selectedDeliveryAddress, setSelectedDeliveryAddress] =
    useState<DeliveryAddress | null>(null);
  const [isSettingAddress, setIsSettingAddress] = useState(false);

  const session = useAuthStore((state) => state.session);

  // Get depot ID from URL params only (server-driven)
  let depotIdParam = "";

  try {
    depotIdParam = extractSecureId(
      Object.fromEntries(searchParams.entries()),
      "depotId",
    );
  } catch (error) {
    console.error("Invalid depot ID:", error);
  }

  // If no depotId in URL, redirect to cart
  useEffect(() => {
    if (!depotIdParam) {
      router.push("/cart");
    }
  }, [depotIdParam, router]);

  // Fetch delivery addresses and set default
  const { data: addressesData } = useDeliveryAddresses();

  const defaultAddress = addressesData?.find((addr: any) => addr.is_default);

  // Set default delivery address when loaded
  useEffect(() => {
    if (defaultAddress && !selectedDeliveryAddress) {
      setSelectedDeliveryAddress(defaultAddress);
    }
  }, [defaultAddress, selectedDeliveryAddress]);

  const [formData, setFormData] = useState({
    email: session?.user?.email || "",
    phone: session?.user?.phone_number || "",
    firstName: session?.user?.full_name?.split(" ")[0] || "",
    lastName: session?.user?.full_name?.split(" ").slice(1).join(" ") || "",
    notes: "",
  });

  // ── Fetch cart items from server for this depot - READ ONLY ──
  const { data: cartData, isLoading: isLoadingCart } =
    useCartItems(depotIdParam);

  // ── Fetch checkout summary to get discount info ──
  const { data: checkoutSummary } = useCheckoutSummary(depotIdParam);
  const discountPercentage = checkoutSummary?.data?.discount_percentage || 0;
  const discountAmount =
    parseFloat(String(checkoutSummary?.data?.discount_amount || "0")) || 0;
  const finalAmount =
    parseFloat(String(checkoutSummary?.data?.final_amount || "0")) || 0;

  // Properly extract cart items from response structure { data: { items: [...] } }
  const cartItems = cartData?.data?.items || [];

  // ── Totals from cart items ──
  const subtotal = cartItems.reduce(
    (sum: number, item: any) => sum + (parseFloat(item.subtotal || "0") || 0),
    0,
  );
  const shippingCost = subtotal > 50000 ? 0 : 2500;
  const tax = subtotal * 0.075;
  const total = finalAmount > 0 ? finalAmount : subtotal - discountAmount;

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePlaceOrder = async () => {
    if (!depotIdParam || cartItems.length === 0) return;
    if (!selectedDeliveryAddress) return;

    try {
      setIsSettingAddress(true);
      await cartService.updateCartAddress(
        depotIdParam,
        selectedDeliveryAddress.id,
      );
      router.push(buildSecureUrl("/payment", depotIdParam, "depotId"));
    } catch (error) {
      console.error("Failed to update cart address:", error);
    } finally {
      setIsSettingAddress(false);
    }
  };

  // ── Unauthenticated ──
  if (!session) {
    return (
      <div className="w-full min-h-fit py-20 flex items-center justify-center p-4">
        <div className="w-full flex flex-col justify-center items-center max-w-md">
          <Avatar className="size-16 shrink-0 border border-white/20">
            <AvatarImage src="https://api.dicebear.com/9.x/thumbs/png" />
            <AvatarFallback className="text-xs font-semibold">U</AvatarFallback>
          </Avatar>
          <div className="text-center mt-6 w-full space-y-4 mb-8">
            <h1 className="text-2xl lg:text-xl font-display font-semibold text-neutral-900">
              Authentication Required
            </h1>
            <p className="text-sm text-balance text-neutral-600 leading-relaxed">
              You need to be signed in to place an order and complete your
              purchase.
            </p>
          </div>
          <div className="space-y-3 w-full mb-8 bg-neutral-50 rounded-xl p-6 border border-neutral-200/50">
            {[
              "Securely place and confirm your order",
              "Save your delivery address for faster checkout",
              "Track your order status in real time",
            ].map((text) => (
              <div key={text} className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                  <div className="w-2 h-2 rounded-full bg-primary" />
                </div>
                <p className="text-sm text-neutral-700">{text}</p>
              </div>
            ))}
          </div>
          <div className="space-y-3 w-full">
            <Link href="/login" className="block">
              <Button className="w-full gap-2 text-base font-semibold">
                <LogIn className="w-4 h-4" />
                Sign In to Your Account
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-neutral-200" />
              <p className="text-xs text-neutral-500 font-medium">OR</p>
              <div className="flex-1 h-px bg-neutral-200" />
            </div>
            <Link href="/signup" className="block">
              <Button
                variant="outline"
                className="w-full gap-2 text-base font-semibold border-neutral-300"
              >
                Create New Account
              </Button>
            </Link>
          </div>
          <p className="text-xs text-neutral-500 text-center mt-6">
            Your order details are encrypted and secure throughout the checkout
            process.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-6 sm:py-8">
      <div className="max-w-5xl mx-auto px-4">
        {/* Header */}
        <div className="mb-6">
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-800 transition-colors mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Cart
          </Link>
          {/* Breadcrumb steps */}
          <div className="flex items-center gap-1.5 text-xs text-neutral-400 mb-3">
            <span className="text-neutral-400">Cart</span>
            <ChevronRight className="w-3 h-3" />
            <span className="font-semibold text-neutral-800">Checkout</span>
            <ChevronRight className="w-3 h-3" />
            <span>Confirmation</span>
          </div>
          <h1 className="text-xl font-semibold font-display text-neutral-900">
            Checkout
          </h1>
        </div>

        {/* ── Subscription Discount Banner ── */}
        {discountAmount > 0 && discountPercentage > 0 && (
          <div className="flex items-start gap-3 bg-orange-50 border border-orange-200 rounded-2xl px-4 py-3.5 mb-6">
            <div className="w-7 h-7 rounded-full bg-orange-100 border border-orange-300 flex items-center justify-center shrink-0 mt-0.5">
              <Zap className="w-3.5 h-3.5 text-orange-600" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold text-orange-900">
                Subscription Discount Applied
              </p>
              <p className="text-xs text-orange-700 mt-0.5 leading-relaxed">
                You're saving{" "}
                <span className="font-semibold">{fmt(discountAmount)}</span>{" "}
                with your {discountPercentage}% subscription discount
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* ── Left: Delivery + Order Items ── */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {/* Delivery Address */}
            <Card className="p-4 ">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] uppercase tracking-wider font-semibold text-neutral-400">
                      Delivery Address
                    </p>
                    {selectedDeliveryAddress ? (
                      <>
                        <p className="text-xs text-neutral-500 mt-0.5 line-clamp-1">
                          {selectedDeliveryAddress.address}
                        </p>
                      </>
                    ) : (
                      <p className="text-sm font-semibold text-red-600 mt-0.5">
                        No address selected
                      </p>
                    )}
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDeliveryAddressDialog(true)}
                  className="text-xs h-8 cursor-pointer shrink-0"
                >
                  {selectedDeliveryAddress ? "Change" : "Select"}
                </Button>
              </div>
            </Card>

            {/* Order items — same data binding as cart */}
            <Card className="overflow-hidden gap-0!  py-2">
              <div className="px-4 py-3 border-b border-neutral-50">
                <h2 className="text-sm font-semibold text-neutral-900">
                  Order Items
                  {cartItems.length > 0 && (
                    <span className="ml-1.5 text-xs font-normal text-neutral-400">
                      ({cartItems.length})
                    </span>
                  )}
                </h2>
              </div>

              {isLoadingCart ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-5 h-5 animate-spin text-neutral-300" />
                </div>
              ) : cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 px-6 text-center">
                  <p className="text-sm text-neutral-500 mb-3">
                    Your cart is empty
                  </p>
                  <Link href="/shop">
                    <Button>Continue Shopping</Button>
                  </Link>
                </div>
              ) : (
                <ul className="divide-y ">
                  {cartItems.map((item: any) => (
                    <li
                      key={item.id}
                      className="flex items-center gap-3 px-4 py-2"
                    >
                      {/* Image placeholder */}
                      <div className="shrink-0 w-10 h-10 rounded-lg bg-neutral-100 border border-neutral-200/80 flex items-center justify-center">
                        <ShoppingBag className="w-4 h-4 text-neutral-300" />
                      </div>

                      {/* Info — using same fields as cart */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-neutral-800 truncate leading-snug">
                          {item.product_name}
                        </p>
                        {item.package_size && (
                          <p className="text-xs text-neutral-400 mt-0.5 truncate">
                            {item.package_size}
                          </p>
                        )}
                        <p className="text-xs text-neutral-400 mt-0.5">
                          Qty: {item.quantity} ·{" "}
                          {fmt(parseFloat(item.unit_price || "0"))} / unit
                        </p>
                      </div>

                      {/* Subtotal */}
                      <div className="shrink-0 text-right">
                        <p className="text-sm font-bold text-neutral-900">
                          {fmt(parseFloat(item.subtotal || "0"))}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            {/* Delivery form */}
            <Card className=" p-4 sm:p-5">
              <h2 className="text-sm font-semibold text-neutral-900 mb-4">
                Delivery Information
              </h2>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label
                      htmlFor="firstName"
                      className="text-xs text-neutral-600"
                    >
                      First Name
                    </Label>
                    <Input
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className="h-9 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label
                      htmlFor="lastName"
                      className="text-xs text-neutral-600"
                    >
                      Last Name
                    </Label>
                    <Input
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className="h-9 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="email" className="text-xs text-neutral-600">
                      Email
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="h-9 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="phone" className="text-xs text-neutral-600">
                      Phone
                    </Label>
                    <Input
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="h-9 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="notes" className="text-xs text-neutral-600">
                    Special Instructions{" "}
                    <span className="text-neutral-400 font-normal">
                      (Optional)
                    </span>
                  </Label>
                  <textarea
                    id="notes"
                    name="notes"
                    placeholder="Any special instructions for delivery..."
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-input rounded-md text-sm bg-background resize-none focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1"
                  />
                </div>
              </div>
            </Card>
          </div>

          {/* ── Right: Order Summary ── */}
          <div>
            <Card className=" sticky top-24 p-5">
              <h2 className="text-sm font-semibold text-neutral-900 mb-4">
                Order Summary
              </h2>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-neutral-500">
                  <span>Subtotal</span>
                  <span className="text-neutral-800 font-medium">
                    {fmt(subtotal)}
                  </span>
                </div>
                {/* <div className="flex justify-between text-neutral-500">
                  <span>Shipping</span>
                  <span
                    className={
                      shippingCost === 0
                        ? "text-green-600 font-semibold"
                        : "text-neutral-800 font-medium"
                    }
                  >
                    {shippingCost === 0 ? "Free" : fmt(shippingCost)}
                  </span>
                </div> */}
                {/* {shippingCost > 0 && (
                  <p className="text-[10px] text-neutral-400">
                    Free shipping on orders above {fmt(50000)}
                  </p>
                )} */}
                {/* <div className="flex justify-between text-neutral-500">
                  <span>Tax (7.5%)</span>
                  <span className="text-neutral-800 font-medium">{fmt(tax)}</span>
                </div> */}
                {discountAmount > 0 && (
                  <div className="flex justify-between text-neutral-500">
                    <span>Discount</span>
                    <span className="text-emerald-600 font-semibold">
                      -{fmt(discountAmount)}
                    </span>
                  </div>
                )}
                <div className="pt-3 mt-1 border-t border-neutral-100 flex justify-between items-baseline">
                  <span className="font-semibold text-neutral-900">Total</span>
                  <span className="text-lg font-bold text-neutral-900">
                    {fmt(total)}
                  </span>
                </div>
              </div>

              <div className="mt-5 space-y-2">
                <Button
                  onClick={handlePlaceOrder}
                  disabled={
                    isSettingAddress ||
                    cartItems.length === 0 ||
                    !depotIdParam ||
                    !selectedDeliveryAddress
                  }
                  className="w-full font-semibold cursor-pointer h-10"
                >
                  {isSettingAddress ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing…
                    </>
                  ) : (
                    "Proceed to Payment"
                  )}
                </Button>

                {!selectedDeliveryAddress && cartItems.length > 0 && (
                  <p className="text-[11px] text-red-400 text-center">
                    Please select a delivery address to continue
                  </p>
                )}

                <Link href="/cart" className="block">
                  <Button
                    variant="secondary"
                    className="w-full text-neutral-500 hover:text-neutral-700 cursor-pointer text-sm"
                  >
                    Back to Cart
                  </Button>
                </Link>
              </div>

              {/* Security note */}
              <div className=" flex items-center justify-center text-neutral-400 gap-2">
                <ShieldPlus className=" size-3" />
                <p className="text-[10px] text-center  leading-relaxed">
                  Your payment details are encrypted and secure
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>

      <DeliveryAddressDialog
        open={showDeliveryAddressDialog}
        onOpenChange={setShowDeliveryAddressDialog}
        selectedAddressId={selectedDeliveryAddress?.id}
        onSelectAddress={setSelectedDeliveryAddress}
      />
    </div>
  );
}
