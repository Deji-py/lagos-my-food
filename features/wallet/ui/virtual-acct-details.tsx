import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy } from "lucide-react";
import { useState } from "react";

function AccountDetailsCard() {
  const [copied, setCopied] = useState("");

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopied(field);
    setTimeout(() => setCopied(""), 2000);
  };

  const details = [
    { label: "Acct Number", value: "-", field: "acctNumber" },
    { label: "Account Name", value: "-", field: "acctName" },
    { label: "Bank", value: "-", field: "bank" },
  ];

  return (
    <Card className="w-full border ring-3 ring-muted  max-w-2xl rounded-2xl ">
      <CardContent>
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
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default AccountDetailsCard;
