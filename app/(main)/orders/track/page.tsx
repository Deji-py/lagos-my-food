"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Package,
  Truck,
  MapPin,
  Phone,
  Landmark,
  Hash,
  ShoppingBag,
} from "lucide-react";
import { useOrderTracking } from "@/features/orders/data/order.hooks";

const fmt = (amount: number | string) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount));

const STEPS = [
  {
    step: "confirmed",
    label: "Order Confirmed",
    description: "Your order has been received and confirmed",
    icon: CheckCircle2,
  },
  {
    step: "preparing",
    label: "Preparing Items",
    description: "Your items are being carefully packed",
    icon: Package,
  },
  {
    step: "out_for_delivery",
    label: "Out for Delivery",
    description: "Your order is on its way to you",
    icon: Truck,
  },
  {
    step: "delivered",
    label: "Delivered",
    description: "Order successfully delivered",
    icon: CheckCircle2,
  },
];

function OrderTracker({
  orderTracking,
  getStepStatus,
}: {
  orderTracking: any;
  getStepStatus: (step: string) => string;
}) {
  return (
    <div className="flex flex-col gap-0">
      {STEPS.map(({ step, label, description, icon: Icon }, i) => {
        const isDone = getStepStatus(step) === "done";
        const isLast = i === STEPS.length - 1;
        const nextDone =
          i < STEPS.length - 1 && getStepStatus(STEPS[i + 1].step) === "done";

        // Active: this step is done but next is not (or it's the last done step)
        const completedCount = STEPS.filter(
          (s) => getStepStatus(s.step) === "done",
        ).length;
        const isActive =
          isDone && i === completedCount - 1 && !orderTracking.is_delivered;

        const timestamp = isDone
          ? step === "confirmed"
            ? new Date(orderTracking.created_at).toLocaleString("en-US", {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })
            : new Date(orderTracking.status_updated_at).toLocaleString(
                "en-US",
                {
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                },
              )
          : null;

        return (
          <div key={step} className="flex gap-4">
            {/* Dot + connector */}
            <div
              className="flex flex-col items-center"
              style={{ minWidth: 32 }}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 transition-all
                  ${
                    isDone && !isActive
                      ? "bg-lime-500 shadow-sm shadow-lime-200"
                      : isActive
                        ? "bg-white border-2 border-lime-400 shadow-sm"
                        : "bg-neutral-100 border border-neutral-200"
                  }`}
              >
                {isDone && !isActive ? (
                  <CheckCircle2 className="w-4 h-4 text-white" />
                ) : isActive ? (
                  <span className="w-2.5 h-2.5 rounded-full bg-lime-400 animate-pulse block" />
                ) : (
                  <Icon className="w-3.5 h-3.5 text-neutral-400" />
                )}
              </div>
              {!isLast && (
                <div
                  className={`w-0.5 flex-1 min-h-8 my-1 rounded-full transition-all
                    ${isDone ? "bg-lime-400" : "bg-neutral-100"}`}
                />
              )}
            </div>

            {/* Content */}
            <div className={`flex-1 ${isLast ? "pb-0" : "pb-5"}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p
                    className={`text-sm font-semibold leading-snug ${
                      isDone ? "text-neutral-800" : "text-neutral-400"
                    }`}
                  >
                    {label}
                  </p>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      isDone ? "text-neutral-500" : "text-neutral-400"
                    }`}
                  >
                    {description}
                  </p>
                </div>
                {timestamp && (
                  <span className="text-[10px] text-neutral-400 font-mono whitespace-nowrap mt-0.5 shrink-0">
                    {timestamp}
                  </span>
                )}
              </div>
              {isActive && (
                <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200">
                  <Clock className="w-3 h-3 text-amber-500" />
                  <span className="text-[11px] font-semibold text-amber-700">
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

export default function OrderTrackingPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const { data, isLoading, error } = useOrderTracking(orderId || "", !!orderId);
  const orderTracking = data?.data;

  const getStepStatus = (step: string) => {
    if (!orderTracking) return "pending";
    switch (step) {
      case "confirmed":
        return "done";
      case "preparing":
        return orderTracking.is_preparing ||
          orderTracking.is_out_for_delivery ||
          orderTracking.is_delivered
          ? "done"
          : "pending";
      case "out_for_delivery":
        return orderTracking.is_out_for_delivery || orderTracking.is_delivered
          ? "done"
          : "pending";
      case "delivered":
        return orderTracking.is_delivered ? "done" : "pending";
      default:
        return "pending";
    }
  };

  return (
    <div className="min-h-screen py-6 sm:py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* ── Header ── */}
        <div className="mb-6">
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-neutral-700 transition-colors mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Cart
          </Link>
          <h1 className="text-xl font-bold font-display text-neutral-900">
            Track Order
          </h1>
          {orderId && (
            <p className="text-xs text-neutral-400 mt-1 font-mono">
              #{orderId}
            </p>
          )}
        </div>

        {/* ── Loading ── */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-9 h-9 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
            <p className="text-xs text-neutral-400">
              Loading order tracking...
            </p>
          </div>
        ) : /* ── Error ── */
        error ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-neutral-100 shadow-sm text-center px-6">
            <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center mb-4">
              <Package className="w-5 h-5 text-red-400" />
            </div>
            <p className="text-sm font-semibold text-neutral-700 mb-1">
              Failed to load order
            </p>
            <p className="text-xs text-neutral-400">
              {(error as any)?.message ||
                "An error occurred. Please try again."}
            </p>
          </div>
        ) : /* ── No data ── */
        !orderTracking ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-neutral-100 shadow-sm text-center">
            <div className="w-12 h-12 rounded-2xl bg-neutral-50 border border-neutral-100 flex items-center justify-center mb-4">
              <Package className="w-5 h-5 text-neutral-300" />
            </div>
            <p className="text-sm font-semibold text-neutral-700 mb-1">
              No tracking information
            </p>
            <p className="text-xs text-neutral-400">
              We couldn't find tracking details for this order.
            </p>
          </div>
        ) : (
          /* ── Main content ── */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* ── LEFT COLUMN ── */}
            <div className="lg:col-span-7 space-y-4">
              {/* Depot + status card */}
              <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-neutral-50">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-neutral-50 border border-neutral-100 flex items-center justify-center shrink-0">
                      <Package className="w-4 h-4 text-neutral-400" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-neutral-800">
                        {orderTracking.depot.name}
                      </p>
                      <p className="text-[11px] text-neutral-400 mt-0.5">
                        {orderTracking.depot.address}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border bg-blue-50 border-blue-200 text-blue-700">
                      <Truck className="w-3 h-3" />
                      {orderTracking.status.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>

                {orderTracking.tracking_code && (
                  <div className="flex items-center gap-2 px-5 py-3 bg-neutral-50/60 border-b border-neutral-50">
                    <Hash className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                    <p className="text-[11px] text-neutral-500">
                      Tracking code:{" "}
                      <span className="font-mono font-semibold text-neutral-700">
                        {orderTracking.tracking_code}
                      </span>
                    </p>
                  </div>
                )}

                {/* Tracker */}
                <div className="px-5 py-5">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-neutral-400 mb-5">
                    Delivery Progress
                  </p>
                  <OrderTracker
                    orderTracking={orderTracking}
                    getStepStatus={getStepStatus}
                  />
                </div>
              </div>

              {/* Delivery address */}
              <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-neutral-50">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-neutral-400">
                    Delivery Address
                  </p>
                </div>
                <div className="px-5 py-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-3.5 h-3.5 text-neutral-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-neutral-800">
                        {orderTracking.delivery_address.address}
                      </p>
                      <p className="text-[11px] text-neutral-400 mt-0.5">
                        {orderTracking.delivery_address.city},{" "}
                        {orderTracking.delivery_address.state}
                      </p>
                    </div>
                  </div>
                  {orderTracking.delivery_address.landmark && (
                    <div className="flex items-center gap-2.5">
                      <Landmark className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                      <p className="text-[11px] text-neutral-500">
                        {orderTracking.delivery_address.landmark}
                      </p>
                    </div>
                  )}
                  <div className="flex items-center gap-2.5">
                    <Phone className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                    <p className="text-[11px] text-neutral-500">
                      {orderTracking.delivery_address.phone}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ── RIGHT COLUMN ── */}
            <div className="lg:col-span-5 space-y-4">
              {/* Order items */}
              <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-neutral-50">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-neutral-400">
                    Order Items · {orderTracking.order_items.length}
                  </p>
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
                <div className="px-5 py-3.5 border-t border-neutral-100 bg-neutral-50/40 flex items-center justify-between">
                  <span className="text-xs font-semibold text-neutral-500">
                    Order Total
                  </span>
                  <span className="text-sm font-black text-neutral-900">
                    {fmt(
                      orderTracking.order_items.reduce(
                        (sum: number, item: any) => sum + Number(item.subtotal),
                        0,
                      ),
                    )}
                  </span>
                </div>
              </div>

              {/* CTA */}
              <Link href="/shop" className="block">
                <Button className="w-full">Continue Shopping</Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
