"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy } from "lucide-react";
import { useState } from "react";
import { useVirtualAccountDetails } from "@/features/wallet/data/wallet.hooks";
import { Spinner } from "@/components/ui/spinner";

function AccountDetailsCard() {
  const [copied, setCopied] = useState("");

  // Fetch virtual account details
  const {
    data: virtualAccountDetail,
    isLoading,
    error,
  } = useVirtualAccountDetails();

  const virtualAccount = virtualAccountDetail?.data;

  const handleCopy = (text: string, field: string) => {
    if (!text || text === "-") return;

    // Use modern Clipboard API
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          setCopied(field);
          setTimeout(() => setCopied(""), 2000);
        })
        .catch(() => {
          // If clipboard access fails, show a message to user
          console.warn("Clipboard access denied or unavailable");
        });
    } else {
      // Fallback: show message if browser doesn't support Clipboard API
      console.warn("Clipboard API not available in this browser");
    }
  };

  const details = [
    {
      label: "Acct Number",
      value: virtualAccount?.account_number || "-",
      field: "acctNumber",
    },
    {
      label: "Account Name",
      value: virtualAccount?.account_name || "-",
      field: "acctName",
    },
    {
      label: "Bank",
      value: virtualAccount?.bank_name || "-",
      field: "bank",
    },
  ];

  return (
    <Card className="w-full border ring-3 ring-muted max-w-2xl rounded-2xl">
      <CardContent>
        {isLoading ? (
          <div className="flex items-center text-muted-foreground justify-center py-8">
            <Spinner />
            <span className="ml-2 text-xs text-neutral-500">
              Loading account details...
            </span>
          </div>
        ) : error ? (
          <div className="py-8 text-center">
            <p className="text-sm text-red-600">
              Failed to load account details
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              Please try again later
            </p>
          </div>
        ) : !virtualAccount?.is_active ? (
          <div className="py-8 text-center">
            <p className="text-sm text-amber-600">
              Virtual account is inactive
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              Please contact support
            </p>
          </div>
        ) : (
          <div>
            {details.map((detail) => (
              <div
                key={detail.field}
                className="flex items-center justify-between group hover:bg-neutral-50 p-2 rounded-lg transition-colors cursor-pointer"
                onClick={() => handleCopy(detail.value, detail.field)}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-neutral-500 mb-0.5">
                    {detail.label}:
                  </p>
                  <p className="text-sm font-medium text-neutral-900 truncate">
                    {detail.value}
                  </p>
                </div>
                {detail.value !== "-" && (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 rounded-md bg-neutral-50 hover:bg-neutral-200 opacity-0 group-hover:opacity-100 transition-opacity ml-2 flex-shrink-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy(detail.value, detail.field);
                      }}
                    >
                      <Copy className="w-3.5 h-3.5 text-neutral-500" />
                    </Button>
                    {copied === detail.field && (
                      <span className="ml-2 text-xs text-green-600 font-semibold flex-shrink-0">
                        ✓
                      </span>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default AccountDetailsCard;
