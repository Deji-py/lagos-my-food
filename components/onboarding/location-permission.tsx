"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MapPin, Check } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useLocationStore } from "@/features/location/state/location.store";
import { requestBrowserLocation, reverseGeocode } from "@/lib/location";

interface LocationPermissionProps {
  onComplete?: () => void;
  onSkip?: () => void;
  isLoading?: boolean;
}

export function LocationPermission({
  onComplete,
  onSkip,
  isLoading = false,
}: LocationPermissionProps) {
  const [locationEnabled, setLocationEnabled] = useState(false);
  const setLocation = useLocationStore((state) => state.setLocation);
  const googleMapsKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  const handleEnableLocation = async () => {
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
        address: geocodeResult?.address || null,
        source: "geolocation",
        updatedAt: new Date().toISOString(),
      });
    }

    setLocationEnabled(true);
    setTimeout(() => onComplete?.(), 500);
  };

  const handleSkip = () => {
    // Mark onboarding as complete without location
    localStorage.setItem("locationSkipped", "true");
    if (onSkip) {
      onSkip();
    } else {
      setLocationEnabled(true);
      setTimeout(() => onComplete?.(), 500);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-semibold text-foreground">
            Enable Location Access
          </h2>
          <p className="text-sm text-muted-foreground">
            Help us deliver your orders faster by sharing your location
          </p>
        </div>

        <Card className="bg-primary/5 border-primary/20">
          <CardContent>
            <div className="flex gap-4 items-center">
              <div className="shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-primary/20">
                  <MapPin className="h-6 w-6 text-primary" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-medium text-foreground mb-1">
                  Better Delivery Experience
                </h3>
                <p className="text-xs text-muted-foreground">
                  We use your location to show nearby restaurants and estimate
                  delivery times accurately.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {locationEnabled && (
          <Card className="bg-green-50 border-green-200">
            <CardContent>
              <div className="flex items-center  gap-2">
                <Check className="w-5 h-5 text-green-600" />
                <p className="text-sm font-medium text-green-900">
                  Location access enabled
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="space-y-3">
          <Button
            onClick={handleEnableLocation}
            disabled={locationEnabled || isLoading}
            className="w-full"
          >
            {locationEnabled
              ? "Location Enabled ✓"
              : isLoading
                ? "Processing..."
                : "Enable Location"}
          </Button>

          <Button
            variant="outline"
            onClick={handleSkip}
            disabled={locationEnabled || isLoading}
            className="w-full"
          >
            Skip for Now
          </Button>
        </div>

        <p className="text-xs text-center text-muted-foreground">
          You can change this anytime in your settings
        </p>
      </div>
    </div>
  );
}
