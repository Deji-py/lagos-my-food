"use client";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Trash2,
  Plus,
  Minus,
  LogIn,
  ShoppingBag,
  CheckCircle2,
  Clock,
  Truck,
  Zap,
  XCircle,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { buildSecureUrl } from "@/lib/url-encryption";
import { useMutation, useQueryClient, useQueries } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { cartQueryKeys } from "@/features/cart/data/cart.hooks";
import { cartService } from "@/features/cart/data/cart.service";
import { useCartStore } from "@/features/cart/state/cart.store";
import { useDepots } from "@/features/depot-market/data/depot.hooks";
import { useLocationStore } from "@/features/location/state/location.store";
import {
  useOrderTrackings,
  useOrderHistory,
} from "@/features/orders/data/order.hooks";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CallButton } from "@/components/ui/call-button";

function getErrorMessage(error: any): string {
  if (error?.response?.data?.message) {
    const message = error.response.data.message;
    const match = message.match(/string='([^']+)'/);
    if (match && match[1]) return match[1];
    return message;
  }
  if (error?.response?.data?.error) return error.response.data.error;
  if (error?.message) return error.message;
  return "An error occurred. Please try again.";
}

const fmt = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

const STATUS_CFG: Record<
  string,
  { label: string; dot: string; badge: string; text: string; icon: any }
> = {
  delivered: {
    label: "Delivered",
    dot: "bg-green-500",
    badge: "bg-green-100 border-green-200",
    text: "text-green-700",
    icon: CheckCircle2,
  },
  completed: {
    label: "Completed",
    dot: "bg-green-500",
    badge: "bg-green-100 border-green-200",
    text: "text-green-700",
    icon: CheckCircle2,
  },
  processing: {
    label: "Processing",
    dot: "bg-amber-500",
    badge: "bg-amber-100 border-amber-200",
    text: "text-amber-700",
    icon: Clock,
  },
  pending: {
    label: "Pending",
    dot: "bg-blue-500",
    badge: "bg-blue-100 border-blue-200",
    text: "text-blue-700",
    icon: Clock,
  },
  cancelled: {
    label: "Cancelled",
    dot: "bg-red-500",
    badge: "bg-red-100 border-red-200",
    text: "text-red-700",
    icon: XCircle,
  },
};
const getStatus = (s: string) =>
  STATUS_CFG[s] ?? {
    label: "In Transit",
    dot: "bg-blue-500",
    badge: "bg-blue-100 border-blue-200",
    text: "text-blue-700",
    icon: Truck,
  };

// Vertical step tracker for ongoing orders
function OrderTracker({
  steps,
}: {
  steps: { name: string; completed: boolean; timestamp?: string | null }[];
}) {
  const completedCount = steps.filter((s) => s.completed).length;
  const activeIdx =
    completedCount < steps.length ? completedCount : steps.length - 1;

  return (
    <div className="relative flex flex-col gap-0">
      {steps.map((step, i) => {
        const isCompleted = step.completed;
        const isActive = i === activeIdx && !isCompleted;
        const isLast = i === steps.length - 1;

        return (
          <div key={i} className="flex gap-4">
            {/* Left: dot + connector */}
            <div
              className="flex flex-col items-center"
              style={{ minWidth: 28 }}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 transition-all
                  ${
                    isCompleted
                      ? "bg-lime-500 shadow-sm shadow-lime-200"
                      : isActive
                        ? "bg-white border-2 border-lime-400 shadow-sm"
                        : "bg-neutral-100 border border-neutral-200"
                  }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-white" />
                ) : isActive ? (
                  <span className="w-2.5 h-2.5 rounded-full bg-lime-400 animate-pulse block" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-neutral-300 block" />
                )}
              </div>
              {!isLast && (
                <div
                  className={`w-0.5 flex-1 min-h-6 my-0.5 rounded-full transition-all
                    ${isCompleted ? "bg-lime-400" : "bg-neutral-100"}`}
                />
              )}
            </div>

            {/* Right: label + timestamp */}
            <div className={`pb-4 ${isLast ? "pb-0" : ""}`}>
              <p
                className={`text-sm font-semibold leading-snug ${
                  isCompleted
                    ? "text-neutral-800"
                    : isActive
                      ? "text-neutral-700"
                      : "text-neutral-400"
                }`}
              >
                {step.name}
              </p>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                {step.timestamp ?? (isActive ? "In progress…" : "Pending")}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function CartPage() {
  const [activeTab, setActiveTab] = useState<"cart" | "ongoing" | "history">(
    "cart",
  );
  const queryClient = useQueryClient();
  const session = useAuthStore((s) => s.session);
  const location = useLocationStore((s) => s.location);
  const setDepotItems = useCartStore((s) => s.setDepotItems);

  const { data: depotsData } = useDepots(
    { latitude: location?.latitude || 0, longitude: location?.longitude || 0 },
    { enabled: !!location?.latitude && !!location?.longitude },
  );

  const { data: orderTrackingsData, isLoading: isLoadingOrders } =
    useOrderTrackings();

  const { data: orderHistoryData, isLoading: isLoadingOrderHistory } =
    useOrderHistory();

  const depotIds = useMemo(() => {
    const results = depotsData?.results;
    return Array.isArray(results) ? results.map((d: any) => d.id) : [];
  }, [depotsData]);

  const cartQueries = useQueries({
    queries: depotIds.map((depotId) => ({
      queryKey: cartQueryKeys.list(depotId),
      queryFn: () => cartService.getCartItems(depotId),
      staleTime: 2 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      enabled: !!depotId && !!session,
    })),
  });

  const depotNameById = useMemo(() => {
    const map = new Map<string, string>();
    const results = depotsData?.results;
    if (Array.isArray(results))
      results.forEach((d: any) => map.set(d.id, d.name));
    return map;
  }, [depotsData]);

  const allCartItems = useMemo(() => {
    return cartQueries.flatMap((query, index) => {
      const depotId = depotIds[index];
      if (query.data?.data?.items) {
        return query.data.data.items.map((item: any) => ({
          id: item.id,
          productId: item.product_id,
          productName: item.product_name,
          sellingPrice: item.unit_price,
          packageSize: item.package_size,
          unit: "",
          quantity: item.quantity,
          depotId,
        }));
      }
      return [];
    });
  }, [cartQueries, depotIds]);

  const groupedCart = useMemo(
    () =>
      depotIds
        .map((depotId) => ({
          depotId,
          items: allCartItems
            .filter((i) => i.depotId === depotId)
            .sort((a, b) => a.id.localeCompare(b.id)),
        }))
        .filter((g) => g.items.length > 0),
    [allCartItems, depotIds],
  );

  const ongoingOrders = useMemo(() => {
    if (!orderTrackingsData?.data) return [];
    return orderTrackingsData.data
      .filter((tracking) => !tracking.is_delivered)
      .map((tracking) => {
        const total = (tracking.order_items || []).reduce(
          (sum, item) => sum + parseFloat(item.subtotal || "0"),
          0,
        );
        return {
          id: tracking.order_id,
          date: new Date(tracking.created_at).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          total: new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            maximumFractionDigits: 0,
          }).format(total),
          status: tracking.status,
          depot: tracking.depot?.name || "Unknown Depot",
          depotDetails: tracking.depot || null,
          items: tracking.order_items?.length || 0,
          tracking_code: tracking.tracking_code,
          steps: [
            {
              name: "Order Confirmed",
              completed: true,
              timestamp: new Date(tracking.created_at).toLocaleString("en-US", {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              }),
            },
            {
              name: "Out for Delivery",
              completed: tracking.is_out_for_delivery || tracking.is_delivered,
              timestamp: tracking.is_out_for_delivery
                ? new Date(tracking.status_updated_at).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })
                : null,
            },
            {
              name: "Delivered",
              completed: tracking.is_delivered,
              timestamp: tracking.is_delivered
                ? new Date(tracking.status_updated_at).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })
                : null,
            },
          ],
        };
      });
  }, [orderTrackingsData]);

  const completedOrders = useMemo(() => {
    if (!orderTrackingsData?.data) return [];
    return orderTrackingsData.data
      .filter((tracking) => tracking.is_delivered)
      .map((tracking) => {
        const total = (tracking.order_items || []).reduce(
          (sum, item) => sum + parseFloat(item.subtotal || "0"),
          0,
        );
        return {
          id: tracking.order_id,
          date: new Date(tracking.created_at).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          total: new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            maximumFractionDigits: 0,
          }).format(total),
          status: tracking.status,
          depot: tracking.depot?.name || "Unknown Depot",
          depotDetails: tracking.depot || null,
          items: tracking.order_items?.length || 0,
          tracking_code: tracking.tracking_code,
          created_at: tracking.created_at,
          order_items: tracking.order_items,
        };
      });
  }, [orderTrackingsData]);

  const isLoadingCart =
    cartQueries.length === 0 ||
    (cartQueries.some((q) => q.isLoading) && allCartItems.length === 0);

  const { mutate: deleteFromCart, isPending: isDeletingItem } = useMutation({
    mutationFn: ({
      depotId,
      cartItemId,
    }: {
      depotId: string;
      cartItemId: string;
    }) => cartService.deleteCartItem(depotId, cartItemId),
    onMutate: async (variables) => {
      await queryClient.cancelQueries({
        queryKey: cartQueryKeys.list(variables.depotId),
      });
      const previousData = queryClient.getQueryData(
        cartQueryKeys.list(variables.depotId),
      );
      if (previousData) {
        queryClient.setQueryData(
          cartQueryKeys.list(variables.depotId),
          (old: any) => ({
            ...old,
            data: {
              ...old.data,
              items: old.data.items.filter(
                (i: any) => i.id !== variables.cartItemId,
              ),
            },
          }),
        );
      }
      return { previousData, variables };
    },
    onError: (error, variables, context: any) => {
      if (context?.previousData)
        queryClient.setQueryData(
          cartQueryKeys.list(variables.depotId),
          context.previousData,
        );
      toast.error(getErrorMessage(error));
    },
    onSuccess: (response, variables) => {
      if (response?.data?.items) {
        queryClient.setQueryData(cartQueryKeys.list(variables.depotId), {
          data: response.data,
        });
        setDepotItems(
          variables.depotId,
          response.data.items.map((item: any) => ({
            id: item.id,
            productId: item.product_id,
            productName: item.product_name,
            sellingPrice: item.unit_price,
            packageSize: item.package_size,
            unit: "",
            quantity: item.quantity,
          })),
        );
      }
      toast.success("Item removed from cart");
    },
  });

  const { mutate: updateQuantity, isPending: isUpdatingQuantity } = useMutation(
    {
      mutationFn: ({
        depotId,
        cartItemId,
        quantity,
      }: {
        depotId: string;
        cartItemId: string;
        quantity: number;
      }) => cartService.updateCartItem(depotId, cartItemId, { quantity }),
      onMutate: async (variables) => {
        await queryClient.cancelQueries({
          queryKey: cartQueryKeys.list(variables.depotId),
        });
        const previousData = queryClient.getQueryData(
          cartQueryKeys.list(variables.depotId),
        );
        if (previousData) {
          queryClient.setQueryData(
            cartQueryKeys.list(variables.depotId),
            (old: any) => ({
              ...old,
              data: {
                ...old.data,
                items: old.data.items.map((i: any) =>
                  i.id === variables.cartItemId
                    ? { ...i, quantity: variables.quantity }
                    : i,
                ),
              },
            }),
          );
        }
        return { previousData, variables };
      },
      onError: (error, variables, context: any) => {
        if (context?.previousData)
          queryClient.setQueryData(
            cartQueryKeys.list(variables.depotId),
            context.previousData,
          );
        toast.error(getErrorMessage(error));
      },
      onSuccess: (response, variables) => {
        if (response?.data?.items) {
          queryClient.setQueryData(cartQueryKeys.list(variables.depotId), {
            data: response.data,
          });
          setDepotItems(
            variables.depotId,
            response.data.items.map((item: any) => ({
              id: item.id,
              productId: item.product_id,
              productName: item.product_name,
              sellingPrice: item.unit_price,
              packageSize: item.package_size,
              unit: "",
              quantity: item.quantity,
            })),
          );
        }
        toast.success("Cart updated");
      },
    },
  );

  const { mutate: deleteOrder, isPending: isDeletingOrder } = useMutation({
    mutationFn: (depotId: string) =>
      Promise.all(
        allCartItems
          .filter((item) => item.depotId === depotId)
          .map((item) => cartService.deleteCartItem(depotId, item.id)),
      ),
    onMutate: async (depotId) => {
      await queryClient.cancelQueries({
        queryKey: cartQueryKeys.list(depotId),
      });
      const previousData = queryClient.getQueryData(
        cartQueryKeys.list(depotId),
      );
      if (previousData) {
        queryClient.setQueryData(cartQueryKeys.list(depotId), (old: any) => ({
          ...old,
          data: { ...old.data, items: [] },
        }));
      }
      return { previousData, depotId };
    },
    onError: (error, depotId, context: any) => {
      if (context?.previousData)
        queryClient.setQueryData(
          cartQueryKeys.list(depotId),
          context.previousData,
        );
      toast.error(getErrorMessage(error));
    },
    onSuccess: (_, depotId) => {
      queryClient.setQueryData(cartQueryKeys.list(depotId), {
        data: { items: [] },
      });
      setDepotItems(depotId, []);
      toast.success("Order removed from cart");
    },
  });

  const handleRemoveItem = (depotId: string, cartItemId: string) =>
    deleteFromCart({ depotId, cartItemId });
  const handleUpdateQuantity = (
    depotId: string,
    cartItemId: string,
    newQuantity: number,
  ) => {
    if (newQuantity < 1) return;
    updateQuantity({ depotId, cartItemId, quantity: newQuantity });
  };
  const handleDeleteOrder = (depotId: string) => deleteOrder(depotId);

  // ── Unauthenticated ──
  if (!session) {
    return (
      <div className="flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm text-center">
          <Avatar className="w-14 h-14 mx-auto mb-5 border border-neutral-200">
            <AvatarImage src="https://api.dicebear.com/9.x/thumbs/png" />
            <AvatarFallback className="text-xs font-semibold bg-neutral-100">
              U
            </AvatarFallback>
          </Avatar>
          <h1 className="text-lg font-bold font-display text-neutral-900 mb-1.5">
            Sign in to view your cart
          </h1>
          <p className="text-sm text-neutral-500 px-6 mb-6 leading-relaxed">
            Access your saved items, track orders, and checkout securely.
          </p>
          <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-4 mb-6 text-left space-y-2.5">
            {[
              "View and manage your saved cart items",
              "Track quantities and update your order",
              "Proceed to checkout with ease",
            ].map((text) => (
              <div key={text} className="flex items-start gap-2.5">
                <div className="w-4 h-4 rounded-full bg-[#BBFF99]/40 border border-[#BBFF99]/60 flex items-center justify-center shrink-0 mt-0.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-lime-600" />
                </div>
                <p className="text-xs text-neutral-600">{text}</p>
              </div>
            ))}
          </div>
          <div className="space-y-2">
            <Link href="/login" className="block">
              <Button className={"w-full"}>
                <LogIn className="w-3.5 h-3.5" />
                Sign In to Your Account
              </Button>
            </Link>
            <div className="flex items-center gap-3 py-1">
              <div className="flex-1 h-px bg-neutral-100" />
              <p className="text-[10px] text-neutral-400 font-semibold uppercase tracking-wider">
                or
              </p>
              <div className="flex-1 h-px bg-neutral-100" />
            </div>
            <Link href="/signup" className="block">
              <Button className={"w-full"} variant={"outline"}>
                Create New Account
              </Button>
            </Link>
          </div>
          <p className="text-[11px] text-neutral-400 mt-5">
            Your cart is saved securely and will be ready when you sign in.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-6 sm:py-8">
      <div className="max-w-5xl mx-auto px-4">
        {/* ── Header ── */}
        <div className="mb-6">
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-neutral-700 transition-colors mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Shopping
          </Link>

          {/* Tab bar */}
          <div className="flex items-center gap-1 bg-white border border-neutral-100 shadow-sm rounded-xl p-1 sm:w-fit w-full">
            {[
              { id: "cart", label: "My Cart", icon: ShoppingBag },
              { id: "ongoing", label: "Ongoing", icon: Truck },
              { id: "history", label: "History", icon: Clock },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() =>
                  setActiveTab(id as "cart" | "ongoing" | "history")
                }
                className={`px-4 py-2 flex-1 justify-center shrink-0 sm:flex-none cursor-pointer rounded-lg text-xs font-semibold transition-all duration-150 flex items-center gap-2
                  ${
                    activeTab === id
                      ? "bg-neutral-900 text-white"
                      : "text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50"
                  }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* ══════════════════════════════════════════
            ONGOING ORDERS TAB
        ══════════════════════════════════════════ */}
        {activeTab === "ongoing" ? (
          <div className="space-y-4">
            {/* Info banner */}
            <div className="flex items-start gap-3 bg-white border border-neutral-100 shadow-sm rounded-2xl px-4 py-3.5">
              <div className="w-7 h-7 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 mt-0.5">
                <Zap className="w-3.5 h-3.5 text-blue-500" />
              </div>
              <div>
                <p className="text-xs font-semibold text-neutral-800">
                  Active Orders
                </p>
                <p className="text-xs text-neutral-400 mt-0.5 leading-relaxed">
                  Track real-time updates on your current orders
                </p>
              </div>
            </div>

            {isLoadingOrders ? (
              <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-neutral-100 shadow-sm">
                <div className="w-9 h-9 rounded-full border-2 border-primary/20 border-t-primary animate-spin mb-3" />
                <p className="text-xs text-neutral-400">Loading orders...</p>
              </div>
            ) : ongoingOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-neutral-100 shadow-sm text-center">
                <div className="w-12 h-12 rounded-2xl bg-neutral-50 border border-neutral-100 flex items-center justify-center mb-4">
                  <Truck className="w-5 h-5 text-neutral-300" />
                </div>
                <p className="text-sm font-semibold text-neutral-700 mb-1">
                  No ongoing orders
                </p>
                <p className="text-xs text-neutral-400 mb-5">
                  Once you place an order, it will appear here
                </p>
              </div>
            ) : (
              ongoingOrders.map((order) => {
                const cfg = getStatus(order.status);
                const StatusIcon = cfg.icon;
                const completedSteps = order.steps.filter(
                  (s) => s.completed,
                ).length;

                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden"
                  >
                    {/* Order header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-neutral-50">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-neutral-50 border border-neutral-100 flex items-center justify-center shrink-0">
                          <ShoppingBag className="w-4 h-4 text-neutral-400" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-neutral-800 font-mono tracking-wide">
                            #{order.id.slice(0, 8).toUpperCase()}
                          </p>
                          <p className="text-[11px] text-neutral-400 mt-0.5">
                            {order.date} · {order.depot}
                          </p>
                        </div>
                        <Link
                          href={`/orders/track?orderId=${order.id}`}
                          className="sm:block ml-6 hidden"
                        >
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full h-10 lg:h-8 lg:w-fit text-xs gap-1.5"
                          >
                            View Details
                            <ChevronRight className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                      </div>

                      <div className="flex sm:flex-col flex-row sm:items-end items-center gap-2 sm:gap-1">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${cfg.badge} ${cfg.text}`}
                        >
                          <StatusIcon className="w-3 h-3" />
                          {cfg.label}
                        </span>
                        <span className="text-[11px] font-bold text-neutral-800">
                          {order.total}
                        </span>
                      </div>
                    </div>

                    {/* Body: tracker + summary side by side on md+ */}
                    <div className="flex flex-col divide-y md:flex-row md:divide-x divide-neutral-300 divide-dashed">
                      {/* Left: tracker */}
                      <div className="flex-1 px-5 py-5">
                        <p className="text-[10px] uppercase tracking-widest font-bold text-neutral-400 mb-4">
                          Delivery Progress · {completedSteps}/
                          {order.steps.length} steps
                        </p>
                        <OrderTracker steps={order.steps} />
                      </div>

                      {/* Right: meta + CTA */}
                      <div className="md:w-52 px-5 py-5 flex flex-col justify-between gap-4">
                        <div className="space-y-3">
                          {order.depotDetails && (
                            <div>
                              <p className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold mb-0.5">
                                Depot
                              </p>
                              <p className="text-xs font-semibold text-neutral-700">
                                {order.depotDetails.name}
                              </p>
                              <p className="text-[11px] text-neutral-500 mt-0.5">
                                {order.depotDetails.code}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <p className="text-[11px] text-neutral-500 flex-1">
                                  {order.depotDetails.phone}
                                </p>
                                <CallButton
                                  phoneNumber={order.depotDetails.phone}
                                  size="sm"
                                  variant="outline"
                                />
                              </div>
                              <p className="text-[11px] text-neutral-500 mt-0.5">
                                {order.depotDetails.address}
                              </p>
                            </div>
                          )}
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold mb-0.5">
                              Items
                            </p>
                            <p className="text-xs font-semibold text-neutral-700">
                              {order.items} item{order.items !== 1 ? "s" : ""}
                            </p>
                          </div>
                          {order.tracking_code && (
                            <div>
                              <p className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold mb-0.5">
                                Tracking Code
                              </p>
                              <p className="text-xs font-mono font-semibold text-neutral-700">
                                {order.tracking_code}
                              </p>
                            </div>
                          )}
                        </div>

                        <Link
                          href={`/orders/track?orderId=${order.id}`}
                          className="block sm:hidden"
                        >
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full h-10 lg:h-8 lg:w-fit text-xs gap-1.5"
                          >
                            View Details
                            <ChevronRight className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : /* ══════════════════════════════════════════
            HISTORY TAB
        ══════════════════════════════════════════ */
        activeTab === "history" ? (
          <div className="space-y-4">
            {/* Info banner */}
            <div className="flex items-start gap-3 bg-white border border-neutral-100 shadow-sm rounded-2xl px-4 py-3.5">
              <div className="w-7 h-7 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0 mt-0.5">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-neutral-800">
                  Order History
                </p>
                <p className="text-xs text-neutral-400 mt-0.5 leading-relaxed">
                  View all your past and completed orders
                </p>
              </div>
            </div>

            {isLoadingOrders ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <div className="w-9 h-9 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                <p className="text-xs text-neutral-400">
                  Loading order history...
                </p>
              </div>
            ) : completedOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-neutral-100 shadow-sm text-center">
                <div className="w-12 h-12 rounded-2xl bg-neutral-50 border border-neutral-100 flex items-center justify-center mb-4">
                  <ShoppingBag className="w-5 h-5 text-neutral-300" />
                </div>
                <p className="text-sm font-semibold text-neutral-700 mb-1">
                  No order history
                </p>
                <p className="text-xs text-neutral-400 mb-5">
                  Your completed orders will appear here
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {completedOrders.map((order) => {
                  const cfg = getStatus(order.status);
                  const StatusIcon = cfg.icon;

                  // Format date from ISO string
                  const orderDate = new Date(order.created_at);
                  const formattedDate = orderDate.toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  });

                  // Total is already formatted
                  const formattedTotal = order.total;

                  return (
                    <div
                      key={order.id}
                      className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden"
                    >
                      {/* Header row */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-neutral-50">
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-xl bg-neutral-50 border border-neutral-100 flex items-center justify-center shrink-0">
                            <ShoppingBag className="w-4 h-4 text-neutral-400" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-neutral-800 font-mono tracking-wide">
                              #{order.id.slice(0, 8).toUpperCase()}
                            </p>
                            <p className="text-[11px] text-neutral-400 mt-0.5">
                              {order.date} · {order.depot}
                            </p>
                          </div>
                        </div>

                        <div className="flex sm:flex-col flex-row sm:items-end items-center gap-2 sm:gap-1">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${cfg.badge} ${cfg.text}`}
                          >
                            <StatusIcon className="w-3 h-3" />
                            {cfg.label}
                          </span>
                          <span className="text-[11px] font-bold text-neutral-800">
                            {formattedTotal}
                          </span>
                        </div>
                      </div>

                      {/* Order meta: items, total */}

                      <div className=" flex items-center justify-between">
                        <div className="flex flex-wrap items-center gap-6 px-5 py-3.5 border-b border-neutral-50 bg-neutral-50/40">
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold">
                              Items
                            </p>
                            <p className="text-xs font-bold text-neutral-800 mt-0.5">
                              {order.items} item
                              {order.items !== 1 ? "s" : ""}
                            </p>
                          </div>
                          <div className="w-px h-6 bg-neutral-200 hidden sm:block" />
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold">
                              Total
                            </p>
                            <p className="text-xs font-bold text-neutral-800 mt-0.5">
                              {formattedTotal}
                            </p>
                          </div>
                          <div className="w-px h-6 bg-neutral-200 hidden sm:block" />
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold">
                              {order.status === "cancelled"
                                ? "Cancelled On"
                                : "Ordered On"}
                            </p>
                            <p className="text-xs font-bold text-neutral-800 mt-0.5">
                              {formattedDate.split(", ")[0]}
                            </p>
                          </div>
                        </div>

                        {/* View Details btn */}

                        <Link
                          href={`/orders/track?orderId=${order.id}`}
                          className="block px-5 py-3.5"
                        >
                          <Button size={"sm"} variant={"outline"}>
                            View Details
                          </Button>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* ══════════════════════════════════════════
            CART TAB — UNTOUCHED
        ══════════════════════════════════════════ */
          <div className="space-y-8">
            {isLoadingCart ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <div className="w-8 h-8 rounded-full border-2 border-neutral-100 border-t-neutral-400 animate-spin" />
                <p className="text-xs text-neutral-400">Loading your cart…</p>
              </div>
            ) : groupedCart.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-neutral-100 shadow-sm text-center">
                <div className="w-12 h-12 rounded-2xl bg-neutral-100 border border-neutral-100 flex items-center justify-center mb-4">
                  <ShoppingBag className="w-5 h-5 text-neutral-500" />
                </div>
                <p className="text-sm font-semibold text-neutral-700 mb-1">
                  Your cart is empty
                </p>
                <p className="text-xs text-neutral-400 mb-5">
                  Add items from the shop to get started
                </p>
                <Link href="/shop">
                  <Button variant={"outline"}>Continue Shopping</Button>
                </Link>
              </div>
            ) : (
              groupedCart.map((group) => {
                const subtotal = group.items.reduce((sum, item) => {
                  return (
                    sum + parseFloat(item.sellingPrice || "0") * item.quantity
                  );
                }, 0);
                const depotName = depotNameById.get(group.depotId);

                return (
                  <div key={group.depotId} className="space-y-3">
                    {/* Depot label */}
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400">
                          Depot
                        </p>
                        <h2 className="text-sm font-bold text-neutral-800 mt-0.5">
                          {depotName || `Depot ${group.depotId.slice(0, 8)}`}
                        </h2>
                      </div>
                      <span className="text-xs text-neutral-400">
                        {group.items.length} item
                        {group.items.length === 1 ? "" : "s"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
                      {/* ── Item list ── */}
                      <div className="col-span-1 h-fit lg:col-span-8 bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden flex flex-col">
                        <ul className="divide-y divide-neutral-50 flex-1">
                          {group.items.map((item) => {
                            const itemSubtotal =
                              parseFloat(item.sellingPrice || "0") *
                              item.quantity;
                            return (
                              <li
                                key={item.id}
                                className="flex items-center gap-3 px-4 py-3.5 hover:bg-neutral-50/40 transition-colors"
                              >
                                {/* Thumbnail */}
                                <div className="shrink-0 hidden sm:flex w-11 sm:h-11 rounded-xl bg-neutral-100 border border-neutral-200 items-center justify-center">
                                  <ShoppingBag className="w-4.5 h-4.5 text-neutral-400" />
                                </div>

                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-semibold text-neutral-800 truncate leading-snug">
                                    {item.productName}
                                  </p>
                                  {item.packageSize && (
                                    <p className="text-[11px] text-neutral-400 mt-0.5">
                                      {item.packageSize}
                                    </p>
                                  )}
                                  <p className="text-[11px] text-neutral-400 mt-0.5">
                                    {fmt(parseFloat(item.sellingPrice || "0"))}{" "}
                                    / unit
                                  </p>
                                </div>

                                {/* Qty control */}
                                <div className="shrink-0 flex items-center gap-1 bg-neutral-100 rounded-lg p-0.5">
                                  <button
                                    onClick={() =>
                                      handleUpdateQuantity(
                                        group.depotId,
                                        item.id,
                                        item.quantity - 1,
                                      )
                                    }
                                    disabled={
                                      isUpdatingQuantity || item.quantity <= 1
                                    }
                                    className="h-7 w-7 rounded-md bg-white border border-neutral-200 flex items-center justify-center text-neutral-600 hover:bg-neutral-50 disabled:opacity-40 transition-colors cursor-pointer"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="w-7 text-center text-xs font-bold text-neutral-800">
                                    {item.quantity}
                                  </span>
                                  <button
                                    onClick={() =>
                                      handleUpdateQuantity(
                                        group.depotId,
                                        item.id,
                                        item.quantity + 1,
                                      )
                                    }
                                    disabled={isUpdatingQuantity}
                                    className="h-7 w-7 rounded-md bg-neutral-800 hover:bg-neutral-700 text-white flex items-center justify-center disabled:opacity-40 transition-colors cursor-pointer"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>

                                {/* Amount + remove */}
                                <div className="shrink-0 text-right min-w-18">
                                  <p className="text-sm font-bold text-neutral-900">
                                    {fmt(itemSubtotal)}
                                  </p>
                                  <button
                                    onClick={() =>
                                      handleRemoveItem(group.depotId, item.id)
                                    }
                                    disabled={isDeletingItem}
                                    className="mt-1 inline-flex items-center gap-1 text-[11px] text-neutral-400 hover:text-neutral-500 transition-colors disabled:opacity-40 cursor-pointer"
                                  >
                                    <Trash2 className="w-2.5 h-2.5" />
                                    Remove
                                  </button>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>

                      {/* ── Summary ── */}
                      <div className="col-span-1 lg:col-span-4 bg-white rounded-2xl border border-neutral-100 shadow-sm p-5 h-fit">
                        <p className="text-xs uppercase tracking-widest font-bold text-neutral-400 mb-4">
                          Order Summary
                        </p>

                        <div className="space-y-2.5 text-sm mb-4">
                          <div className="flex justify-between">
                            <span className="text-neutral-400 text-sm">
                              Subtotal
                            </span>
                            <span className="text-neutral-800 font-semibold text-sm">
                              {fmt(subtotal)}
                            </span>
                          </div>
                          <div className="pt-3 border-t border-neutral-100 flex justify-between items-baseline">
                            <span className="font-bold text-neutral-900">
                              Total
                            </span>
                            <span className="text-xl font-black text-neutral-900">
                              {fmt(subtotal)}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Link
                            href={buildSecureUrl(
                              "/checkout",
                              group.depotId,
                              "depotId",
                            )}
                            className="block"
                          >
                            <Button className={"w-full"}>
                              Checkout {depotName ? `· ${depotName}` : ""}
                            </Button>
                          </Link>
                          <Button
                            variant={"secondary"}
                            className={"w-full"}
                            onClick={() => handleDeleteOrder(group.depotId)}
                            disabled={isDeletingOrder || isDeletingItem}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete Order
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
