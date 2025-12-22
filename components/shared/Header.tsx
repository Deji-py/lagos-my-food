/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useState } from "react";
import {
  Menu,
  X,
  MapPin,
  ArrowRight,
  ShoppingBag,
  ChevronDown,
  LogOut,
  Settings,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import logo from "@/public/logo.png";
import { Button } from "../ui/button";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useLogout } from "@/features/auth/data/auth.hooks";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { Separator } from "../ui/separator";
import { useCartStore } from "@/features/cart/state/cart.store";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const router = useRouter();

  const session = useAuthStore((state) => state.session);

  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  // Get total items from cart store
  const getTotalItems = useCartStore((state) => state.getTotalItems);
  const totalCartItems = getTotalItems();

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
    userEmail
  )}`;

  const handleLogout = () => {
    logout(undefined, {
      onSuccess: () => {
        router.push("/login");
      },
    });
  };

  const handleSettings = () => {
    setIsPopoverOpen(false);
    router.push("/settings");
  };

  return (
    <div className="w-full sticky top-0 z-50">
      {/* Top Banner */}
      <div className="bg-[#BBFF99] backdrop-blur-3xl px-4 py-2">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2 text-sm">
          <div className="text-gray-900 hidden lg:block">
            Need help? Call us{" "}
            <span className="font-semibold">+2347098854789</span>
          </div>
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
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-white sticky border-b border-neutral-200 z-50">
        <div className="max-w-7xl mx-auto px-4 py-1 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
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
            <nav className="hidden md:flex items-center gap-8">
              <Link
                href="/"
                className="text-neutral-700 hover:text-primary text-sm font-medium"
              >
                Home
              </Link>
              <a
                href="#"
                className="text-neutral-700 hover:text-primary text-sm font-medium"
              >
                Shop
              </a>
              <a
                href="/account"
                className="text-neutral-700 hover:text-primary text-sm font-medium"
              >
                Account
              </a>
              <a
                href="#"
                className="text-neutral-700 hover:text-primary text-sm font-medium"
              >
                Settings
              </a>
            </nav>

            {/* Right Section */}
            <div className="flex items-center gap-3 sm:gap-4">
              {/* Location Button */}
              <button className="hidden justify-start bg-muted sm:flex items-center gap-2 px-2 w-60 py-2 rounded-full hover:bg-neutral-100 transition">
                <MapPin className="w-4 h-4 text-neutral-600" />
                <span className="text-xs sm:text-sm text-neutral-700">
                  Change Location
                </span>
              </button>

              {/* Cart Icon */}
              <button className="relative p-2 text-neutral-600 hover:text-primary">
                <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" />
                <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {totalCartItems}
                </span>
              </button>

              {/* Authenticated User Avatar or Login Button */}
              {isAuthenticated ? (
                <div className="flex items-center gap-3">
                  <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                    <PopoverTrigger>
                      <button className="flex items-center gap-1 p-1 rounded-lg hover:bg-neutral-100 transition">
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
                      </button>
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-48 ">
                      <div className="hidden sm:flex flex-col items-start">
                        <p className="text-sm font-medium text-neutral-900">
                          {userName}
                        </p>
                        <p className="text-xs text-neutral-500">{userEmail}</p>
                      </div>
                      <Separator />
                      <div className="flex flex-col ">
                        <button
                          onClick={handleSettings}
                          className="flex items-center gap-3  py-2 rounded-lg hover:bg-neutral-100 transition text-left text-xs text-neutral-700 font-medium"
                        >
                          <Settings className="w-4 h-4" />
                          Settings
                        </button>
                        <button
                          onClick={handleLogout}
                          disabled={isLoggingOut}
                          className="flex items-center gap-3  py-2 rounded-lg hover:bg-red-50 transition text-left text-xs text-red-600 font-medium disabled:opacity-50"
                        >
                          <LogOut className="w-4 h-4" />
                          {isLoggingOut ? "Logging out..." : "Logout"}
                        </button>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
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
                className="md:hidden p-2"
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
                className="md:hidden overflow-hidden border-t border-neutral-200"
              >
                <div className="pt-4 pb-4 flex flex-col gap-3">
                  <motion.a
                    href="/"
                    custom={0}
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    className="text-neutral-700 hover:text-primary text-sm font-medium block px-4"
                  >
                    Home
                  </motion.a>
                  <motion.a
                    href="#"
                    custom={1}
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    className="text-gray-700 hover:text-primary text-sm font-medium block px-4"
                  >
                    Shop
                  </motion.a>
                  <motion.a
                    href="/account"
                    custom={2}
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    className="text-gray-700 hover:text-primary text-sm font-medium block px-4"
                  >
                    Account
                  </motion.a>
                  <motion.a
                    href="#"
                    custom={3}
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    className="text-gray-700 hover:text-primary text-sm font-medium block px-4"
                  >
                    Settings
                  </motion.a>
                  <motion.button
                    custom={4}
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition w-full"
                  >
                    <MapPin className="w-4 h-4 text-gray-600" />
                    <span className="text-sm text-gray-700">
                      Change Location
                    </span>
                  </motion.button>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </header>
    </div>
  );
}
