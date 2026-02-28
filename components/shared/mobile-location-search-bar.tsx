"use client";
import { useState, useRef, useEffect } from "react";
import { MapPin } from "lucide-react";
import { LocationSelectionDialog } from "./location-selection-dialog";
import { useLocationStore } from "@/features/location/state/location.store";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { requestBrowserLocation, reverseGeocode } from "@/lib/location";

export function MobileLocationSearchBar() {
  const [showLocationDialog, setShowLocationDialog] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const session = useAuthStore((state) => state.session);
  const location = useLocationStore((state) => state.location);
  const setLocation = useLocationStore((state) => state.setLocation);
  const googleMapsKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const hasRequestedLocation = useRef(false);
  const lastScrollY = useRef(0);

  const locationLabel = location?.address || "Select your location";

  const handleOpenLocationDialog = async () => {
    if (!location) {
      const result = await requestBrowserLocation();
      if (result.coords) {
        const coords = result.coords;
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
      const result = await requestBrowserLocation();
      if (!result.coords) {
        return;
      }

      const coords = result.coords;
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

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY <= 10) {
        setIsVisible(true);
        lastScrollY.current = currentScrollY;
        return;
      }

      const scrollDelta = currentScrollY - lastScrollY.current;

      if (scrollDelta > 6 && currentScrollY > 80) {
        setIsVisible(false);
      } else if (scrollDelta < -6) {
        setIsVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Only show on mobile and when authenticated
  if (!session) {
    return null;
  }

  return (
    <>
      <div
        className={`md:hidden bg-white border-b border-neutral-200 sticky top-14 z-40 transition-transform duration-300 ${
          isVisible ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <button
            onClick={handleOpenLocationDialog}
            className="flex items-center gap-2 w-full px-3 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-white transition-colors"
          >
            <MapPin className="w-4 h-4 flex-none text-primary" />
            <span className="text-xs sm:text-sm font-medium text-neutral-700 truncate">
              {locationLabel}
            </span>
          </button>
        </div>
      </div>
      <LocationSelectionDialog
        open={showLocationDialog}
        onOpenChange={setShowLocationDialog}
      />
    </>
  );
}
