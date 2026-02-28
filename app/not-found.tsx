"use client";

import { Button } from "@/components/ui/button";
import { Home, Search, ShoppingBag, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-neutral-50 to-white">
      <div className="w-full max-w-2xl text-center space-y-6">
        {/* 404 Illustration */}
        <div className="relative">
          <div className="text-[120px] sm:text-[180px] lg:text-[220px] font-bold text-neutral-200/50 leading-none select-none">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-20 h-20 sm:w-32 sm:h-32 lg:w-40 lg:h-40 rounded-full bg-neutral-200/50 flex items-center justify-center">
              <Search className="w-10 h-10 sm:w-16 sm:h-16 lg:w-20 lg:h-20 text-neutral-500" />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-3 -mt-4 sm:-mt-8">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-bold text-neutral-900">
            Page Not Found
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-neutral-600 max-w-md mx-auto leading-relaxed">
            Oops! The page you&apos;re looking for doesn&apos;t exist. It might
            have been moved or removed.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 sm:pt-4">
          <Link href="/" className="w-full sm:w-auto">
            <Button className="gap-2 w-full sm:min-w-[180px]">
              <Home className="w-4 h-4" />
              Back to Home
            </Button>
          </Link>
          <Link href="/shop" className="w-full sm:w-auto">
            <Button variant="outline" className="gap-2 w-full sm:min-w-[180px]">
              <ShoppingBag className="w-4 h-4" />
              Browse Products
            </Button>
          </Link>
        </div>

        {/* Quick Links */}
        <div className="pt-6 sm:pt-8 border-t border-neutral-200">
          <p className="text-sm text-neutral-500 mb-4">Popular pages:</p>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Link
              href="/shop"
              className="text-sm text-neutral-600 hover:text-primary transition-colors"
            >
              Shop
            </Link>
            <span className="text-neutral-300">•</span>
            <Link
              href="/cart"
              className="text-sm text-neutral-600 hover:text-primary transition-colors"
            >
              Cart
            </Link>
            <span className="text-neutral-300">•</span>
            <Link
              href="/account"
              className="text-sm text-neutral-600 hover:text-primary transition-colors"
            >
              Account
            </Link>
            <span className="text-neutral-300">•</span>
            <Link
              href="/faq"
              className="text-sm text-neutral-600 hover:text-primary transition-colors"
            >
              Help & FAQ
            </Link>
          </div>
        </div>

        {/* Back Button */}
        <button
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-700 transition-colors mx-auto"
        >
          <ArrowLeft className="w-4 h-4" />
          Go back to previous page
        </button>
      </div>
    </div>
  );
}
