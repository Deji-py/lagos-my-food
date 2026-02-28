"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CreditCard,
  Wallet,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useWalletTransactions } from "@/features/wallet/data/wallet.hooks";
import { usePaymentTransactions } from "@/features/payment/data/payment.hooks";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/features/auth/state/auth.store";
import UnAuthenticatedFallback from "@/components/shared/unauthenticated-fallback";

const fmt = (amount: number | string) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount));

const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const fmtTime = (d: string) =>
  new Date(d).toLocaleTimeString("en-NG", {
    hour: "2-digit",
    minute: "2-digit",
  });

type TransactionType = "all" | "wallet" | "payment";
type TransactionStatus = "all" | "completed" | "success" | "pending" | "failed";

// Group transactions by date
function groupByDate(transactions: any[]) {
  const groups: Record<string, any[]> = {};
  for (const tx of transactions) {
    const key = fmtDate(tx.created_at);
    if (!groups[key]) groups[key] = [];
    groups[key].push(tx);
  }
  return groups;
}

const STATUS_CONFIG: Record<
  string,
  { label: string; bg: string; text: string; icon: React.ReactNode }
> = {
  success: {
    label: "Success",
    bg: "bg-green-100",
    text: "text-green-700",
    icon: <CheckCircle2 className="w-3 h-3" />,
  },
  completed: {
    label: "Completed",
    bg: "bg-green-100",
    text: "text-green-700",
    icon: <CheckCircle2 className="w-3 h-3" />,
  },
  pending: {
    label: "Pending",
    bg: "bg-amber-100",
    text: "text-amber-700",
    icon: <Clock className="w-3 h-3" />,
  },
  failed: {
    label: "Failed",
    bg: "bg-red-100",
    text: "text-red-600",
    icon: <XCircle className="w-3 h-3" />,
  },
};

function getStatus(code: string | undefined) {
  return (
    STATUS_CONFIG[code?.toLowerCase() || ""] || {
      label: code || "Unknown",
      bg: "bg-neutral-100",
      text: "text-neutral-500",
      icon: null,
    }
  );
}

export default function TransactionsPage() {
  const [transactionType, setTransactionType] =
    useState<TransactionType>("all");
  const [status, setStatus] = useState<TransactionStatus>("all");
  const session = useAuthStore((state) => state.session);

  const { data: walletData, isLoading: isLoadingWallet } =
    useWalletTransactions();
  const { data: paymentData, isLoading: isLoadingPayment } =
    usePaymentTransactions();

  const isAuthenticated = !!session;

  // Process wallet transactions
  const walletTransactions = useMemo(() => {
    const getArr = (data: any) => {
      if (!data) return [];
      return Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data)
          ? data
          : [];
    };

    return getArr(walletData).map((t: any) => ({
      ...t,
      source: "wallet",
      display_type:
        t.transaction_type_display ||
        (t.transaction_type === "payment"
          ? "Wallet Payment"
          : "Wallet Deposit"),
      status_code: t.status,
      amount_value: parseFloat(t.amount || "0"),
      is_credit: t.transaction_type === "deposit",
    }));
  }, [walletData]);

  // Process payment transactions
  const paymentTransactions = useMemo(() => {
    const getArr = (data: any) => {
      if (!data) return [];
      return Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data)
          ? data
          : [];
    };

    return getArr(paymentData).map((t: any) => ({
      ...t,
      source: "payment",
      display_type: t.payment_type_display || "Direct Payment",
      status_code: t.status || t.status_display,
      amount_value: parseFloat(t.amount || "0"),
      is_credit: false,
    }));
  }, [paymentData]);

  // Get filtered transactions based on selected tab
  const getFilteredTransactions = (type: TransactionType) => {
    let txs: any[] = [];

    if (type === "all") {
      txs = [...walletTransactions, ...paymentTransactions];
    } else if (type === "wallet") {
      txs = walletTransactions;
    } else if (type === "payment") {
      txs = paymentTransactions;
    }

    const sorted = txs.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );

    if (status !== "all") {
      return sorted.filter(
        (t) => t.status_code?.toLowerCase() === status.toLowerCase(),
      );
    }

    return sorted;
  };

  const combinedTransactions = getFilteredTransactions(transactionType);

  const isLoading = isLoadingWallet || isLoadingPayment;
  const grouped = useMemo(
    () => groupByDate(combinedTransactions),
    [combinedTransactions],
  );

  // Summary stats
  const stats = useMemo(() => {
    const all = combinedTransactions;
    const credits = all
      .filter((t) => t.is_credit)
      .reduce((s: number, t: any) => s + t.amount_value, 0);
    const debits = all
      .filter((t) => !t.is_credit)
      .reduce((s: number, t: any) => s + t.amount_value, 0);
    return { total: all.length, credits, debits };
  }, [combinedTransactions]);

  if (!isAuthenticated) {
    return <UnAuthenticatedFallback />;
  }

  return (
    <div className="min-h-screen ">
      {/* ── Hero ── */}
      <div className="relative overflow-hidden bg-[#0D1F0F]">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-12 -left-12 w-56 h-56 rounded-full bg-[#BBFF99]/8 blur-3xl" />
          <div className="absolute bottom-0 right-1/3 w-40 h-40 rounded-full bg-primary/10 blur-2xl" />
        </div>
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `repeating-linear-gradient(-45deg, #fff 0px, #fff 1px, transparent 1px, transparent 12px)`,
          }}
        />

        <div className="relative z-10 max-w-5xl mx-auto px-4 py-8 sm:py-10">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-white/40 hover:text-white/70 transition-colors mb-5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </Link>

          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-[10px] uppercase tracking-widest font-semibold text-[#BBFF99]/70 mb-1.5">
                History
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
                Transactions
              </h1>
              <p className="mt-1.5 text-xs text-white/40">
                Your wallet and payment history
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-white/40 shrink-0">
              <span className="font-bold text-white text-lg">
                {stats.total}
              </span>
              <span>records</span>
            </div>
          </div>

          {/* Summary cards */}
          {!isLoading && stats.total > 0 && (
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/8 border border-white/10 rounded-xl px-4 py-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-3.5 h-3.5 text-green-400" />
                </div>
                <div>
                  <p className="text-[10px] text-white/40 uppercase tracking-wider">
                    Total In
                  </p>
                  <p className="text-sm font-bold text-white">
                    {fmt(stats.credits)}
                  </p>
                </div>
              </div>
              <div className="bg-white/8 border border-white/10 rounded-xl px-4 py-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center shrink-0">
                  <TrendingDown className="w-3.5 h-3.5 text-red-400" />
                </div>
                <div>
                  <p className="text-[10px] text-white/40 uppercase tracking-wider">
                    Total Out
                  </p>
                  <p className="text-sm font-bold text-white">
                    {fmt(stats.debits)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
        {/* ── Tabs ── */}
        <div className="flex items-center gap-1 bg-white border border-neutral-100 shadow-sm rounded-xl p-1 sm:w-fit w-full">
          {[
            { id: "all", label: "All", icon: CreditCard },
            { id: "wallet", label: "Wallet", icon: Wallet },
            { id: "payment", label: "Payments", icon: TrendingDown },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTransactionType(id as TransactionType)}
              className={`px-4 py-2 flex-1 shrink-0 sm:flex-none cursor-pointer rounded-lg text-xs font-semibold transition-all duration-150 flex items-center gap-2
                ${
                  transactionType === id
                    ? "bg-neutral-900 text-white"
                    : "text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50"
                }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        <div className="mt-5">
          {/* Status Filter */}
          <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm px-4 py-3.5 flex items-center gap-3 mb-5">
            <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider shrink-0">
              Status Filter
            </p>
            <Select
              value={status}
              onValueChange={(v) => setStatus(v as TransactionStatus)}
            >
              <SelectTrigger className="h-8 text-xs rounded-lg border-neutral-200 w-auto min-w-32 ml-auto">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="success">Success</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
            {status !== "all" && (
              <button
                onClick={() => setStatus("all")}
                className="text-[11px] font-medium text-neutral-400 hover:text-red-500 transition-colors"
              >
                Reset
              </button>
            )}
          </div>

          {/* ── Content ── */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="w-9 h-9 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
              <p className="text-xs text-neutral-400">Loading transactions…</p>
            </div>
          ) : combinedTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center bg-white rounded-2xl border border-neutral-100 shadow-sm">
              <div className="w-14 h-14 rounded-2xl bg-neutral-50 border border-neutral-100 flex items-center justify-center mb-4">
                <CreditCard className="w-6 h-6 text-neutral-300" />
              </div>
              <p className="text-sm font-semibold text-neutral-700 mb-1">
                No transactions found
              </p>
              <p className="text-xs text-neutral-400">
                Your{" "}
                {transactionType === "wallet"
                  ? "wallet"
                  : transactionType === "payment"
                    ? "payment"
                    : "transaction"}{" "}
                history will appear here
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {Object.entries(grouped).map(([date, txs]) => (
                <div key={date}>
                  {/* Date label */}
                  <p className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 mb-2 px-1">
                    {date}
                  </p>

                  <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden divide-y divide-neutral-50">
                    {txs.map((tx: any, idx: number) => {
                      const statusCfg = getStatus(tx.status_code);
                      const orderId = tx.related_order_id || tx.order_id;

                      return (
                        <div
                          key={`${tx.source}-${tx.id}-${idx}`}
                          className="flex items-center gap-4 px-4 py-3.5 hover:bg-neutral-50/50 transition-colors"
                        >
                          {/* Icon */}
                          <div
                            className={cn(
                              "w-9 h-9 rounded-full flex items-center justify-center shrink-0",
                              tx.source === "wallet"
                                ? "bg-[#BBFF99]/50"
                                : "bg-blue-100",
                            )}
                          >
                            {tx.source === "wallet" ? (
                              <Wallet className="w-4 h-4 text-green-700" />
                            ) : (
                              <CreditCard className="w-4 h-4 text-blue-500" />
                            )}
                          </div>

                          {/* Details */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-semibold text-neutral-800 truncate">
                                {tx.display_type}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                              <span className="text-[10px] text-neutral-400">
                                {fmtTime(tx.created_at)}
                              </span>
                              {orderId && (
                                <>
                                  <span className="text-neutral-200">·</span>
                                  <span className="text-[10px] text-neutral-400 font-mono">
                                    #{orderId.slice(0, 8)}
                                  </span>
                                </>
                              )}
                              {tx.source === "wallet" && tx.new_balance && (
                                <>
                                  <span className="text-neutral-200">·</span>
                                  <span className="text-[10px] text-neutral-400">
                                    Bal:{" "}
                                    {fmt(parseFloat(tx.new_balance || "0"))}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Status + Amount */}
                          <div className="text-right shrink-0 space-y-1">
                            <p
                              className={cn(
                                "text-sm font-bold",
                                tx.is_credit
                                  ? "text-green-600"
                                  : "text-neutral-800",
                              )}
                            >
                              {tx.is_credit ? "+" : "−"}
                              {fmt(tx.amount_value)}
                            </p>
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full",
                                statusCfg.bg,
                                statusCfg.text,
                              )}
                            >
                              {statusCfg.icon}
                              {statusCfg.label}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
