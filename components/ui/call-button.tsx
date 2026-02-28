import { Phone } from "lucide-react";
import { Button } from "./button";

interface CallButtonProps {
  phoneNumber: string;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "outline" | "secondary";
  showLabel?: boolean;
}

export function CallButton({
  phoneNumber,
  size = "sm",
  variant = "outline",
  showLabel = false,
}: CallButtonProps) {
  const handleCall = () => {
    // Format phone number for tel: link (remove spaces, dashes, etc.)
    const formattedNumber = phoneNumber.replace(/[^\d+]/g, "");
    window.location.href = `tel:${formattedNumber}`;
  };

  const sizeMap = {
    sm: {
      buttonSize: "sm" as const,
      iconSize: "w-4 h-4",
      className: "h-9 w-9 px-0",
    },
    md: {
      buttonSize: "sm" as const,
      iconSize: "w-5 h-5",
      className: "h-10 w-10 px-0",
    },
    lg: {
      buttonSize: "lg" as const,
      iconSize: "w-6 h-6",
      className: "h-12 w-12 px-0",
    },
  };

  const config = sizeMap[size];

  return (
    <Button
      onClick={handleCall}
      variant={variant}
      size={config.buttonSize}
      className={`${config.className} rounded-lg shrink-0`}
      title={`Call ${phoneNumber}`}
    >
      <Phone className={config.iconSize} />
      {showLabel && <span className="ml-2">Call</span>}
    </Button>
  );
}
