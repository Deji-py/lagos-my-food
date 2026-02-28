"use client";
import { ReactNode, useState } from "react";
import { useParams, usePathname } from "next/navigation";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { useSyncCartWithServer } from "@/features/cart/data/use-sync-cart";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Smartphone } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PhoneVerificationForm } from "@/features/wallet/ui/phone-verification-form";
import { MobileLocationSearchBar } from "@/components/shared/mobile-location-search-bar";

function MainLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const params = useParams<{ depotId?: string }>();
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const session = useAuthStore((state) => state.session);
  const phoneVerified = useAuthStore((state) => state.phoneVerified);
  const [showPhoneDialog, setShowPhoneDialog] = useState(false);

  const isHomePage = pathname === "/";
  const isShopPage = pathname === "/shop";
  const isDepotSpecificPage =
    pathname.startsWith("/shop/") && Boolean(params?.depotId);
  const shouldShowMobileLocationBar =
    isHomePage || isShopPage || isDepotSpecificPage;

  // Sync cart with server continuously when authenticated
  useSyncCartWithServer();

  const handlePhoneVerificationSuccess = () => {
    setShowPhoneDialog(false);
  };

  // Show loading state while store is hydrating
  if (!isInitialized) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]" />
      </div>
    );
  }

  return (
    <>
      <Header />
      {shouldShowMobileLocationBar && <MobileLocationSearchBar />}
      {session && !phoneVerified && (
        <Alert className="border-orange-200 bg-orange-50 rounded-none relative overflow-hidden">
          {/* Decorative elements on the right */}
          <div className="absolute right-0 top-0 w-32 h-full pointer-events-none opacity-40">
            <div className="absolute top-4 right-4 w-16 h-16 bg-orange-200 rounded-full opacity-30"></div>
            <div className="absolute bottom-4 right-8 w-12 h-12 bg-orange-100 rounded-full opacity-20"></div>
            <div className="absolute top-1/2 right-2 w-20 h-1 bg-orange-300 opacity-25"></div>
          </div>

          <div className="relative z-10 flex items-center gap-3">
            <Smartphone className="h-5 w-5 text-orange-600 shrink-0" />
            <div className="flex-1">
              <AlertTitle className="text-orange-900">
                Wallet Setup Required
              </AlertTitle>
              <AlertDescription className="text-orange-800">
                Please{" "}
                <button
                  onClick={() => setShowPhoneDialog(true)}
                  className="underline font-semibold hover:text-orange-900 cursor-pointer"
                >
                  complete your wallet setup
                </button>{" "}
                to start shopping and making payments.
              </AlertDescription>
            </div>
          </div>
        </Alert>
      )}

      <Dialog open={showPhoneDialog} onOpenChange={setShowPhoneDialog}>
        <DialogContent className="max-w-md!">
          <DialogHeader>
            <DialogTitle className={"sr-only"}>
              Verify Your Phone Number
            </DialogTitle>
          </DialogHeader>
          <PhoneVerificationForm onSuccess={handlePhoneVerificationSuccess} />
        </DialogContent>
      </Dialog>

      {children}
      <Footer />
    </>
  );
}

export default MainLayout;
