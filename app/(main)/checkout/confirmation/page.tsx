"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { extractSecureId } from "@/lib/url-encryption";
import {
  CheckCircle2,
  Clock,
  Truck,
  ArrowRight,
  Zap,
  ShoppingBag,
  ChevronRight,
  Package,
  MapPin,
  Hash,
} from "lucide-react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { useOrderTracking } from "@/features/orders/data/order.hooks";
import { Button } from "@/components/ui/button";

const STATUS_CFG: Record<
  string,
  { label: string; badge: string; text: string; icon: any }
> = {
  delivered: {
    label: "Delivered",
    badge: "bg-lime-100 border-lime-200",
    text: "text-lime-700",
    icon: CheckCircle2,
  },
  completed: {
    label: "Completed",
    badge: "bg-lime-100 border-lime-200",
    text: "text-lime-700",
    icon: CheckCircle2,
  },
  preparing: {
    label: "Preparing",
    badge: "bg-amber-100 border-amber-200",
    text: "text-amber-700",
    icon: Clock,
  },
  out_for_delivery: {
    label: "Out for Delivery",
    badge: "bg-blue-100 border-blue-200",
    text: "text-blue-700",
    icon: Truck,
  },
};

const getStatus = (s: string) =>
  STATUS_CFG[s] ?? {
    label: "In Progress",
    badge: "bg-blue-100 border-blue-200",
    text: "text-blue-700",
    icon: Clock,
  };

const STEPS = [
  {
    key: "confirmed",
    label: "Order Confirmed",
    description: "We've received your order",
  },
  {
    key: "preparing",
    label: "Preparing Items",
    description: "Your items are being packed",
  },
  {
    key: "out_for_delivery",
    label: "Out for Delivery",
    description: "On the way to you",
  },
  {
    key: "delivered",
    label: "Delivered",
    description: "Order successfully delivered",
  },
];

function OrderTracker({ orderTracking }: { orderTracking: any }) {
  const getStepStatus = (key: string) => {
    switch (key) {
      case "confirmed":
        return true;
      case "preparing":
        return (
          orderTracking.is_preparing ||
          orderTracking.is_out_for_delivery ||
          orderTracking.is_delivered
        );
      case "out_for_delivery":
        return orderTracking.is_out_for_delivery || orderTracking.is_delivered;
      case "delivered":
        return orderTracking.is_delivered;
      default:
        return false;
    }
  };

  const completedCount = STEPS.filter((s) => getStepStatus(s.key)).length;

  return (
    <div className="flex flex-col gap-0">
      {STEPS.map(({ key, label, description }, i) => {
        const isDone = getStepStatus(key);
        const isLast = i === STEPS.length - 1;
        const isActive =
          isDone && i === completedCount - 1 && !orderTracking.is_delivered;

        return (
          <div key={key} className="flex gap-4">
            <div
              className="flex flex-col items-center"
              style={{ minWidth: 28 }}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 transition-all
                  ${
                    isDone && !isActive
                      ? "bg-lime-500 shadow-sm shadow-lime-200"
                      : isActive
                        ? "bg-white border-2 border-lime-400 shadow-sm"
                        : "bg-neutral-100 border border-neutral-200"
                  }`}
              >
                {isDone && !isActive ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                ) : isActive ? (
                  <span className="w-2.5 h-2.5 rounded-full bg-lime-400 animate-pulse block" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-neutral-300 block" />
                )}
              </div>
              {!isLast && (
                <div
                  className={`w-px flex-1 min-h-6 my-0.5 rounded-full transition-all ${
                    isDone ? "bg-lime-400" : "bg-neutral-100"
                  }`}
                />
              )}
            </div>
            <div className={`flex-1 ${isLast ? "pb-0" : "pb-4"}`}>
              <p
                className={`text-sm font-semibold leading-snug ${isDone ? "text-neutral-800" : "text-neutral-400"}`}
              >
                {label}
              </p>
              <p
                className={`text-[11px] mt-0.5 ${isDone ? "text-neutral-500" : "text-neutral-400"}`}
              >
                {description}
              </p>
              {isActive && (
                <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-200">
                  <Clock className="w-3 h-3 text-amber-500" />
                  <span className="text-[10px] font-semibold text-amber-700">
                    In progress
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

const fmt = (amount: number | string) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount));

export default function CheckoutConfirmationPage() {
  const searchParams = useSearchParams();
  let orderId = "";

  try {
    orderId = extractSecureId(
      Object.fromEntries(searchParams.entries()),
      "orderId",
    );
  } catch (error) {
    console.error("Invalid order ID:", error);
  }

  const { data, isLoading, error } = useOrderTracking(orderId || "", !!orderId);
  const orderTracking = data?.data;

  console.log(data, "traking data");

  useEffect(() => {
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.55 } });
  }, []);

  const orderTotal =
    orderTracking?.order_items?.reduce(
      (sum: number, item: any) => sum + Number(item.subtotal || 0),
      0,
    ) ?? 0;

  return (
    <div className="min-h-screen py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 space-y-6">
        {/* ── Success hero ── */}
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden">
          {/* Green accent bar */}
          <div className="h-1 w-full bg-gradient-to-r from-lime-400 to-lime-500" />

          <div className="flex flex-col sm:flex-row sm:items-center gap-5 px-6 py-6">
            {/* Icon */}
            <div className="w-14 h-14 rounded-2xl bg-lime-50 border border-lime-200 flex items-center justify-center shrink-0">
              <CheckCircle2
                className="w-7 h-7 text-lime-600"
                strokeWidth={1.75}
              />
            </div>

            <div className="flex-1">
              <p className="text-[10px] uppercase tracking-widest font-bold text-lime-600 mb-1">
                Payment Successful
              </p>
              <h1 className="text-xl font-bold text-neutral-900 leading-tight">
                Order Confirmed!
              </h1>
              <p className="text-sm text-neutral-500 mt-1">
                {orderId
                  ? `Your order #${orderId.slice(0, 8)} has been placed and is being processed.`
                  : "Your order has been confirmed and is being processed."}
              </p>
            </div>

            {/* Action buttons — right aligned on desktop */}
            <div className="flex gap-2 sm:flex-col sm:items-end shrink-0">
              <Link href="/shop">
                <Button className="gap-1.5 text-xs">
                  Continue Shopping
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
              <Link href="/cart?tab=ongoing">
                <Button variant="outline" className="gap-1.5 text-xs">
                  <Zap className="w-3.5 h-3.5" />
                  View Orders
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* ── Loading / error ── */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 bg-white rounded-2xl border border-neutral-100 shadow-sm">
            <div className="w-9 h-9 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
            <p className="text-xs text-neutral-400">Loading order details...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-12 bg-white rounded-2xl border border-neutral-100 shadow-sm text-center px-6">
            <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center mb-4">
              <Package className="w-5 h-5 text-red-400" />
            </div>
            <p className="text-sm font-semibold text-neutral-700 mb-1">
              Couldn't load order details
            </p>
            <p className="text-xs text-neutral-400">
              {(error as any)?.message || "An error occurred"}
            </p>
          </div>
        ) : orderTracking ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* ── LEFT: tracker + depot ── */}
            <div className="lg:col-span-7 space-y-4">
              {/* Tracking card */}
              <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-50">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-neutral-50 border border-neutral-100 flex items-center justify-center shrink-0">
                      <Truck className="w-3.5 h-3.5 text-neutral-400" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-neutral-800">
                        Delivery Tracking
                      </p>
                      <p className="text-[11px] text-neutral-400 mt-0.5">
                        {orderTracking.depot?.name}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${getStatus(orderTracking.status).badge} ${getStatus(orderTracking.status).text}`}
                  >
                    {getStatus(orderTracking.status).label}
                  </span>
                </div>

                <div className="px-5 py-5">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-neutral-400 mb-5">
                    Progress
                  </p>
                  <OrderTracker orderTracking={orderTracking} />
                </div>

                {orderTracking.tracking_code && (
                  <div className="flex items-center gap-2 px-5 py-3 bg-neutral-50 border-t border-neutral-100">
                    <Hash className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                    <p className="text-[11px] text-neutral-500">
                      Tracking code:{" "}
                      <span className="font-mono font-semibold text-neutral-700">
                        {orderTracking.tracking_code}
                      </span>
                    </p>
                  </div>
                )}
              </div>

              {/* Delivery address */}
              {orderTracking.delivery_address && (
                <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-neutral-50">
                    <p className="text-[10px] uppercase tracking-widest font-bold text-neutral-400">
                      Delivery Address
                    </p>
                  </div>
                  <div className="px-5 py-4 flex items-start gap-2.5">
                    <MapPin className="w-3.5 h-3.5 text-neutral-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-neutral-800">
                        {orderTracking.delivery_address.address}
                      </p>
                      <p className="text-[11px] text-neutral-400 mt-0.5">
                        {orderTracking.delivery_address.city},{" "}
                        {orderTracking.delivery_address.state}
                      </p>
                      {orderTracking.delivery_address.landmark && (
                        <p className="text-[11px] text-neutral-400 mt-0.5">
                          Landmark: {orderTracking.delivery_address.landmark}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ── RIGHT: order items + total ── */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-neutral-50 flex items-center justify-between">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-neutral-400">
                    Order Items
                  </p>
                  <span className="text-[10px] font-semibold text-neutral-400">
                    {orderTracking.order_items.length} item
                    {orderTracking.order_items.length !== 1 ? "s" : ""}
                  </span>
                </div>

                <ul className="divide-y divide-neutral-50">
                  {orderTracking.order_items.map((item: any) => (
                    <li
                      key={item.id}
                      className="flex items-center gap-3 px-5 py-3.5"
                    >
                      <div className="w-8 h-8 rounded-lg bg-neutral-100 border border-neutral-200 flex items-center justify-center shrink-0">
                        <ShoppingBag className="w-3.5 h-3.5 text-neutral-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-neutral-800 truncate">
                          {item.product_name}
                        </p>
                        <p className="text-[11px] text-neutral-400 mt-0.5">
                          {item.package_size} · qty {item.quantity}
                        </p>
                      </div>
                      <p className="text-xs font-bold text-neutral-900 shrink-0">
                        {fmt(item.subtotal)}
                      </p>
                    </li>
                  ))}
                </ul>

                {/* Total */}
                <div className="px-5 py-4 border-t border-neutral-100 bg-neutral-50/40 flex items-center justify-between">
                  <span className="text-xs font-semibold text-neutral-500">
                    Order Total
                  </span>
                  <span className="text-base font-black text-neutral-900">
                    {fmt(orderTotal)}
                  </span>
                </div>

                {/* View details CTA */}
                <div className="px-5 pb-5 pt-1">
                  <Link
                    href={`/orders/track?orderId=${orderTracking.order_id}`}
                    className="block"
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full text-xs gap-1.5"
                    >
                      Full Order Details
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
