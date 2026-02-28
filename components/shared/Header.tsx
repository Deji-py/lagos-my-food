/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useEffect, useRef, useState, useMemo } from "react";
import {
  Menu,
  X,
  MapPin,
  ArrowRight,
  ShoppingBag,
  ChevronDown,
  LogOut,
  Settings,
  Wallet,
  History,
  HelpCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import logo from "@/public/logo.png";
import { Button } from "../ui/button";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout } from "@/features/auth/data/auth.hooks";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { useServerCartItemCount } from "@/features/cart/data/cart.hooks";
import { useWalletDetails } from "@/features/wallet/data/wallet.hooks";
import { useDepots } from "@/features/depot-market/data/depot.hooks";
import { LocationSelectionDialog } from "./location-selection-dialog";
import { useLocationStore } from "@/features/location/state/location.store";
import { requestBrowserLocation, reverseGeocode } from "@/lib/location";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showLocationDialog, setShowLocationDialog] = useState(false);
  const [showBanner, setShowBanner] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const session = useAuthStore((state) => state.session);

  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  const location = useLocationStore((state) => state.location);
  const setLocation = useLocationStore((state) => state.setLocation);
  const googleMapsKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const hasRequestedLocation = useRef(false);

  // Fetch available depots for this location
  const { data: depotsData } = useDepots(
    { latitude: location?.latitude || 0, longitude: location?.longitude || 0 },
    { enabled: !!location?.latitude && !!location?.longitude && !!session },
  );

  // Get depot IDs from server
  const depotIds = useMemo(() => {
    const results = depotsData?.results;
    return Array.isArray(results) ? results.map((depot: any) => depot.id) : [];
  }, [depotsData]);

  // Fetch cart item count from SERVER (source of truth)
  const { totalItemsFromServer } = useServerCartItemCount(depotIds);

  // Use server count as the source of truth for the badge
  const totalCartItems = totalItemsFromServer;

  // Fetch wallet details
  const { data: walletDetails, isLoading: isLoadingWallet } =
    useWalletDetails();

  const locationLabel = location?.address || "Change Location";

  const walletBalance = parseFloat(walletDetails?.data?.balance || "0");
  const fmt = (amount: number) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(amount);

  // Helper function to check if a link is active
  const isActiveLink = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(href);
  };

  const menuVariants = {
    hidden: {
      opacity: 0,
      height: 0,
      transition: {
        duration: 0.3,
        ease: "easeInOut",
      },
    },
    visible: {
      opacity: 1,
      height: "auto",
      transition: {
        duration: 0.3,
        ease: "easeInOut",
      },
    },
  };

  const itemVariants = {
    hidden: {
      opacity: 0,
      x: -20,
    },
    visible: (i: any) => ({
      opacity: 1,
      x: 0,
      transition: {
        delay: i * 0.05,
        duration: 0.3,
      },
    }),
  };

  const isAuthenticated = !!session;
  const userEmail = session?.user?.email || "";
  const userName = session?.user?.full_name || "User";

  // DiceBear avatar URL with dylan-9.x style and email as seed
  const avatarUrl = `https://api.dicebear.com/9.x/dylan/png?seed=${encodeURIComponent(
    userEmail,
  )}`;

  const handleLogout = () => {
    logout(undefined, {
      onSuccess: () => {
        router.push("/login");
      },
    });
  };

  const handleOpenLocationDialog = async () => {
    if (!location) {
      const coords = await requestBrowserLocation();
      if (coords) {
        const geocodeResult = await reverseGeocode(
          coords.latitude,
          coords.longitude,
          googleMapsKey,
        );

        setLocation({
          latitude: coords.latitude,
          longitude: coords.longitude,
          address: geocodeResult?.address || "",
          source: "geolocation",
          updatedAt: new Date().toISOString(),
        });
      }
    }

    setShowLocationDialog(true);
  };

  const geocodeCurrentAddress = async () => {
    if (!location) return null;

    const geocodeResult = await reverseGeocode(
      location?.latitude as number,
      location?.longitude as number,
      googleMapsKey,
    );

    setLocation({
      latitude: location?.latitude as number,
      longitude: location?.longitude as number,
      address: geocodeResult?.address || "",
      source: "geolocation",
      updatedAt: new Date().toISOString(),
    });
  };

  useEffect(() => {
    if (location || hasRequestedLocation.current) {
      void geocodeCurrentAddress();
      return;
    }

    hasRequestedLocation.current = true;

    const requestInitialLocation = async () => {
      const coords = await requestBrowserLocation();
      if (!coords) {
        return;
      }

      const geocodeResult = await reverseGeocode(
        coords.latitude,
        coords.longitude,
        googleMapsKey,
      );

      setLocation({
        latitude: coords.latitude,
        longitude: coords.longitude,
        address: geocodeResult?.address || "",
        source: "geolocation",
        updatedAt: new Date().toISOString(),
      });
    };

    void requestInitialLocation();
  }, []);

  return (
    <>
      {/* Top Banner - Dismissible */}
      {showBanner && (
        <div className="bg-[#BBFF99] backdrop-blur-3xl px-4 h-auto">
          <div className="max-w-7xl mx-auto flex flex-row justify-center lg:justify-between items-center gap-2 text-sm min-h-10 py-2">
            <div className="text-neutral-900 hidden lg:block">
              Need help? Call us{" "}
              <span className="font-semibold">+2347098854789</span>
            </div>
            <div className="flex items-center gap-4 flex-1 lg:flex-none justify-between lg:justify-start">
              <div className="flex items-center gap-4">
                <span className="text-[hsl(148,71%,15%)] font-semibold">
                  Follow us on
                </span>
                <div className="flex gap-2">
                  <a
                    href="#"
                    className="text-[hsl(148,71%,15%)] hover:text-primary"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                    >
                      <path
                        fill="currentColor"
                        d="M12 2.04c-5.5 0-10 4.49-10 10.02c0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89c1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02"
                      />
                    </svg>
                  </a>
                  <a
                    href="#"
                    className="text-[hsl(148,71%,15%)] hover:text-primary"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                    >
                      <g fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 16a4 4 0 1 0 0-8a4 4 0 0 0 0 8"
                        />
                        <path d="M3 16V8a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5Z" />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="m17.5 6.51l.01-.011"
                        />
                      </g>
                    </svg>
                  </a>
                  <a
                    href="#"
                    className="text-[hsl(148,71%,15%)] hover:text-primary"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                    >
                      <path
                        fill="currentColor"
                        d="M22 5.8a8.5 8.5 0 0 1-2.36.64a4.13 4.13 0 0 0 1.81-2.27a8.2 8.2 0 0 1-2.61 1a4.1 4.1 0 0 0-7 3.74a11.64 11.64 0 0 1-8.45-4.29a4.16 4.16 0 0 0-.55 2.07a4.09 4.09 0 0 0 1.82 3.41a4.05 4.05 0 0 1-1.86-.51v.05a4.1 4.1 0 0 0 3.3 4a4 4 0 0 1-1.1.17a5 5 0 0 1-.77-.07a4.11 4.11 0 0 0 3.83 2.84A8.22 8.22 0 0 1 3 18.34a8 8 0 0 1-1-.06a11.57 11.57 0 0 0 6.29 1.85A11.59 11.59 0 0 0 20 8.45v-.53a8.4 8.4 0 0 0 2-2.12"
                      />
                    </svg>
                  </a>
                </div>
              </div>
              <button
                onClick={() => setShowBanner(false)}
                className="text-[hsl(148,71%,15%)] hover:text-neutral-900 transition-colors shrink-0 p-1 rounded-md hover:bg-white/50"
                title="Close banner"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Header */}
      <header className="bg-white sticky top-0 border-b border-neutral-200 z-50 py-1 ">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 h-full">
          <div className="flex items-center justify-between h-12">
            {/* Logo */}
            <div className="shrink-0">
              <div className="flex items-center gap-2">
                <Link href="/" className="flex col-span-9 flex-col gap-4">
                  <div className="flex justify-center gap-2 md:justify-start">
                    <Image
                      src={logo}
                      alt="my-lagos-food-app"
                      width={600}
                      className="w-28"
                      height={600}
                    />
                  </div>
                </Link>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-8">
              <Link
                href="/"
                className={`text-sm font-medium transition-colors ${
                  isActiveLink("/")
                    ? "text-primary border-b-2 border-primary pb-1"
                    : "text-neutral-700 hover:text-primary"
                }`}
              >
                Home
              </Link>
              <Link
                href="/shop"
                className={`text-sm font-medium transition-colors ${
                  isActiveLink("/shop")
                    ? "text-primary border-b-2 border-primary pb-1"
                    : "text-neutral-700 hover:text-primary"
                }`}
              >
                Shop
              </Link>
              <Link
                href="/account"
                className={`text-sm font-medium transition-colors ${
                  isActiveLink("/account")
                    ? "text-primary border-b-2 border-primary pb-1"
                    : "text-neutral-700 hover:text-primary"
                }`}
              >
                Account
              </Link>
              <Link
                href="/transactions"
                className={`text-sm font-medium transition-colors ${
                  isActiveLink("/transactions")
                    ? "text-primary border-b-2 border-primary pb-1"
                    : "text-neutral-700 hover:text-primary"
                }`}
              >
                Transactions
              </Link>
              <Link
                href="/subscription"
                className={`text-sm font-medium transition-colors ${
                  isActiveLink("/subscription") ||
                  isActiveLink("/my-subscription")
                    ? "text-primary border-b-2 border-primary pb-1"
                    : "text-neutral-700 hover:text-primary"
                }`}
              >
                Subscriptions
              </Link>
            </nav>

            {/* Right Section */}
            <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
              {/* Location Button */}
              <button
                onClick={isAuthenticated ? handleOpenLocationDialog : undefined}
                className="hidden justify-start cursor-pointer border bg-muted sm:flex items-center gap-2 px-2 md:w-48 lg:w-60 py-2 rounded-full hover:bg-neutral-100 transition"
              >
                <MapPin className="w-4 h-4 flex-none text-primary" />
                <span className="text-xs  sm:text-sm text-neutral-700 truncate">
                  {isAuthenticated ? locationLabel : "Sign in Required..."}
                </span>
              </button>

              {/* Wallet Balance Badge */}
              {isAuthenticated && (
                <Link href="/account">
                  <button className="hidden sm:flex border border-primary/50 border-dashed cursor-pointer items-center gap-2 px-3 py-2 bg-lime-100 hover:bg-lime-200 rounded-full transition">
                    <Wallet className="w-4 h-4 text-lime-600" />
                    <span className="text-xs font-semibold text-lime-700">
                      {isLoadingWallet ? "..." : fmt(walletBalance)}
                    </span>
                  </button>
                </Link>
              )}

              {/* Cart Icon */}
              <Link href="/cart">
                <button className="relative p-2 cursor-pointer text-neutral-600 hover:text-primary transition">
                  <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" />
                  {isAuthenticated && totalCartItems >= 1 && (
                    <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {totalCartItems}
                    </span>
                  )}
                </button>
              </Link>

              {/* Authenticated User Avatar or Login Button */}
              {isAuthenticated ? (
                <DropdownMenu>
                  <DropdownMenuTrigger className="flex items-center gap-1 p-1 rounded-lg hover:bg-neutral-100 transition">
                    <div className="w-8 h-8 rounded-full border-2 border-primary overflow-hidden">
                      <Image
                        src={avatarUrl}
                        alt={userName}
                        width={40}
                        height={40}
                        className="w-full h-full"
                      />
                    </div>
                    <ChevronDown className="w-4 h-4 text-neutral-600" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-1.5 py-1 text-xs font-medium text-muted-foreground flex flex-col">
                      <span className="text-sm font-medium text-neutral-900">
                        {userName}
                      </span>
                      <span className="text-xs line-clamp-1 truncate text-neutral-500 font-normal">
                        {userEmail}
                      </span>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => router.push("/transactions")}
                      className="cursor-pointer"
                    >
                      <History className="w-4 h-4 mr-2" />
                      Transactions
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => router.push("/settings")}
                      className="cursor-pointer"
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Settings
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => router.push("/faq")}
                      className="cursor-pointer"
                    >
                      <HelpCircle className="w-4 h-4 mr-2" />
                      Help & FAQ
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => handleLogout()}
                      disabled={isLoggingOut}
                      className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      {isLoggingOut ? "Logging out..." : "Logout"}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link href="/login">
                  <Button>
                    Login
                    <ArrowRight />
                  </Button>
                </Link>
              )}

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden p-2"
              >
                {isMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          <AnimatePresence>
            {isMenuOpen && (
              <motion.nav
                initial="hidden"
                animate="visible"
                exit="hidden"
                variants={menuVariants as any}
                className="lg:hidden overflow-hidden border-t border-neutral-200"
              >
                <div className="pt-4 pb-4 flex flex-col gap-3">
                  <motion.a
                    href="/"
                    custom={0}
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    className={`text-sm font-medium block px-4 transition-colors ${
                      isActiveLink("/")
                        ? "text-primary"
                        : "text-neutral-700 hover:text-primary"
                    }`}
                  >
                    Home
                  </motion.a>
                  <motion.a
                    href="/shop"
                    custom={1}
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    className={`text-sm font-medium block px-4 transition-colors ${
                      isActiveLink("/shop")
                        ? "text-primary"
                        : "text-neutral-700 hover:text-primary"
                    }`}
                  >
                    Shop
                  </motion.a>
                  <motion.a
                    href="/account"
                    custom={2}
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    className={`text-sm font-medium block px-4 transition-colors ${
                      isActiveLink("/account")
                        ? "text-primary"
                        : "text-neutral-700 hover:text-primary"
                    }`}
                  >
                    Account
                  </motion.a>
                  <motion.a
                    href="/transactions"
                    custom={3}
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    className={`text-sm font-medium block px-4 transition-colors ${
                      isActiveLink("/transactions")
                        ? "text-primary"
                        : "text-neutral-700 hover:text-primary"
                    }`}
                  >
                    Transactions
                  </motion.a>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </header>
      <LocationSelectionDialog
        open={showLocationDialog}
        onOpenChange={setShowLocationDialog}
      />
    </>
  );
}
