"use client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/features/auth/state/auth.store";
import {
  useInitializeWalletFunding,
  useWalletDetails,
} from "../data/wallet.hooks";

function WalletCard() {
  const session = useAuthStore((state) => state.session);
  const { data: walletDetails, isLoading, error } = useWalletDetails();
  const { mutate: initializeFunding, isPending: isFundingPending } =
    useInitializeWalletFunding();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [fundAmount, setFundAmount] = useState("");

  const wallet = walletDetails?.data;

  const userEmail = session?.user?.email || "";
  const userName = session?.user?.full_name || "User";
  const userInitials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  // DiceBear avatar URL with PNG format
  const avatarUrl = `https://api.dicebear.com/9.x/dylan/png?seed=${encodeURIComponent(
    userEmail,
  )}&scale=80`;

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  const handleFundWallet = () => {
    if (!fundAmount || parseFloat(fundAmount) <= 0) {
      return;
    }

    // Convert Naira to kobo (multiply by 100)
    const amountInKobo = Math.round(parseFloat(fundAmount));

    // const callback_url = `${window.location.origin}/payment/verify`;
    // Get current origin for callback URL
    const callbackUrl = `${
      typeof window !== "undefined" ? window.location.origin : ""
    }/payment/verify`;

    initializeFunding(
      { amount: amountInKobo, callback_url: callbackUrl },
      {
        onSuccess: (data) => {
          // Redirect to Paystack checkout
          if (data.data?.authorization_url) {
            window.location.href = data.data.authorization_url;
          }
        },
      },
    );
  };

  return (
    <Card className="w-full relative rounded-2xl lg:rounded-3xl bg-linear-to-br from-[#1a1a1a] to-[#131313] p-4 sm:p-5 lg:p-6 border-white/10">
      {/* Background SVG */}
      <svg
        className="absolute top-0 right-0 w-40 h-40 sm:w-48 sm:h-48 opacity-20 pointer-events-none"
        width="387"
        height="273"
        viewBox="0 0 387 273"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          opacity="0.5"
          d="M55.2671 81.6888C91.4721 93.618 155.557 136.72 139.701 147.862C110.374 168.47 -45.4198 -59.7733 17.2122 -77.6671C79.8442 -95.5609 217.001 110.724 221.758 242.058C226.514 373.391 28.7076 236.318 139.701 12.139C250.695 -212.04 264.173 109.711 247.92 157.653C231.668 205.594 206.694 262.652 169.036 267.716C131.377 272.781 150.008 99.9199 385.869 1.67287"
          stroke="#C3BCC9"
          strokeOpacity="0.43"
          strokeWidth="5"
        />
      </svg>

      <CardHeader className="w-full relative z-10 p-0">
        {/* Header Section */}
        <div className="flex items-center justify-between gap-3 mb-4">
          {/* User Info */}
          <div className="flex items-center gap-3 flex-1">
            {isLoading ? (
              <Skeleton className="w-10 h-10 rounded-full" />
            ) : (
              <Avatar className="w-10 h-10 shrink-0 border border-white/20">
                <AvatarImage src={avatarUrl}></AvatarImage>
                <AvatarFallback className="text-xs font-semibold">
                  {userInitials}
                </AvatarFallback>
              </Avatar>
            )}

            <div className="min-w-0">
              {isLoading ? (
                <>
                  <Skeleton className="h-3 w-20 mb-1" />
                  <Skeleton className="h-3 w-24" />
                </>
              ) : (
                <>
                  <p className="text-xs text-white/60 truncate">
                    {getGreeting()}
                  </p>
                  <p className="text-xs lg:text-sm text-white font-semibold truncate">
                    {userName}
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Fund Wallet Button */}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger
              render={
                <Button className="bg-white hover:bg-white/80 text-black text-xs font-semibold shrink-0 gap-1">
                  <Plus className="w-3 h-3" />
                  <span>Fund Wallet</span>
                </Button>
              }
            />
            <DialogContent className="sm:max-w-[400px]">
              <DialogHeader>
                <DialogTitle>Fund Wallet</DialogTitle>
                <DialogDescription>
                  Enter the amount in Naira (₦) you want to add to your wallet
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">₦</span>
                  <Input
                    type="number"
                    placeholder="Enter amount"
                    value={fundAmount}
                    onChange={(e) => setFundAmount(e.target.value)}
                    min="1"
                    step="100"
                    disabled={isFundingPending}
                  />
                </div>
                <Button
                  onClick={handleFundWallet}
                  disabled={
                    isFundingPending ||
                    !fundAmount ||
                    parseFloat(fundAmount) <= 0
                  }
                  className="w-full"
                >
                  {isFundingPending ? "Processing..." : "Continue to Payment"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Balance Section */}
        <div className="space-y-3">
          {isLoading ? (
            <>
              <div>
                <Skeleton className="h-3 w-32 mb-2" />
                <Skeleton className="h-8 w-40" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Skeleton className="h-16 rounded-lg" />
                <Skeleton className="h-16 rounded-lg" />
              </div>
            </>
          ) : error ? (
            <p className="text-xs text-red-400">Failed to load wallet</p>
          ) : wallet ? (
            <>
              <div>
                <p className="text-xs text-white/60">Wallet Balance</p>
                <p className="text-2xl sm:text-3xl font-display font-bold text-white mt-1">
                  ₦
                  {parseFloat(wallet.balance).toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="bg-white/5 backdrop-blur-sm rounded-lg p-3 border border-white/10">
                  <p className="text-xs text-white/60">Deposited</p>
                  <p className="text-sm font-semibold text-white/90 mt-1">
                    ₦
                    {parseFloat(wallet.total_deposited).toLocaleString(
                      "en-US",
                      {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      },
                    )}
                  </p>
                </div>
                <div className="bg-white/5 backdrop-blur-sm rounded-lg p-3 border border-white/10">
                  <p className="text-xs text-white/60">Spent</p>
                  <p className="text-sm font-semibold text-white/90 mt-1">
                    ₦
                    {parseFloat(wallet.total_spent).toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </CardHeader>
    </Card>
  );
}

export default WalletCard;
