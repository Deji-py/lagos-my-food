"use client";

import {
  useVirtualAccountDetails,
  useWalletDetails,
} from "../data/wallet.hooks";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2 } from "lucide-react";

interface WalletSetupFormProps {
  onContinue?: () => void;
  onSkip?: () => void;
}

export function WalletSetupForm({ onContinue, onSkip }: WalletSetupFormProps) {
  const {
    data: virtualAccountData,
    isLoading: isLoadingVirtualAccount,
    error: virtualAccountError,
  } = useVirtualAccountDetails();

  const {
    data: walletData,
    isLoading: isLoadingWallet,
    error: walletError,
  } = useWalletDetails();

  const virtualAccount = virtualAccountData?.data;
  const wallet = walletData?.data;

  const isLoading = isLoadingVirtualAccount || isLoadingWallet;
  const hasError = virtualAccountError || walletError;

  return (
    <div className="w-full max-w-md">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-semibold text-foreground">
            Your Wallet is Ready
          </h2>
          <p className="text-sm text-muted-foreground">
            Your virtual account has been created. You can now fund your wallet
            or proceed to shopping.
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : hasError ? (
          <Card className="bg-destructive/10 border-destructive/20">
            <CardContent className="pt-6">
              <p className="text-sm text-destructive">
                Unable to load wallet details. Please try again.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {/* Virtual Account Card */}
            {virtualAccount && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Virtual Account</CardTitle>
                  <CardDescription>
                    Fund your wallet using this account
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">
                      Account Number
                    </p>
                    <p className="font-mono font-semibold text-sm">
                      {virtualAccount.account_number}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">
                      Account Name
                    </p>
                    <p className="text-sm">{virtualAccount.account_name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Bank</p>
                    <p className="text-sm">{virtualAccount.bank_name}</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Wallet Balance Card */}
            {wallet && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Wallet Balance</CardTitle>
                  <CardDescription>
                    Available funds in your wallet
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-primary">
                    ₦{parseFloat(wallet.balance || "0").toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Total Deposited: ₦
                    {parseFloat(wallet.total_deposited || "0").toLocaleString()}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* How to Fund Instructions */}
            <Card className="bg-primary/5 border-primary/20">
              <CardHeader>
                <CardTitle className="text-base">
                  How to Fund Your Wallet
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                  <li>Transfer funds to the virtual account above</li>
                  <li>Use your bank's mobile app or visit your bank</li>
                  <li>Your wallet will be updated automatically</li>
                  <li>Start shopping and enjoy our services</li>
                </ol>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="space-y-3">
          <Button onClick={onContinue} disabled={isLoading} className="w-full">
            {isLoading ? "Loading..." : "Continue Shopping"}
          </Button>
        </div>

        {onSkip && (
          <Button
            variant="secondary"
            onClick={onSkip}
            disabled={isLoading}
            className="w-full"
          >
            Skip for Now
          </Button>
        )}

        <div className="text-center">
          <a href="/" className="text-sm text-primary hover:underline">
            ← Back to home
          </a>
        </div>
      </div>
    </div>
  );
}
