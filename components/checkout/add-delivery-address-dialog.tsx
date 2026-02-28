"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  MapPin,
  Navigation,
  Search,
  X,
  Loader2,
  ChevronRight,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateDeliveryAddress } from "@/features/profile/data/delivery-address.hooks";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { requestBrowserLocation, reverseGeocode } from "@/lib/location";

interface AddDeliveryAddressDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface PlaceSuggestion {
  placePrediction: {
    placeId: string;
    text: { text: string };
    structuredFormat?: {
      mainText: { text: string };
      secondaryText?: { text: string };
    };
  };
}

export function AddDeliveryAddressDialog({
  open,
  onOpenChange,
}: AddDeliveryAddressDialogProps) {
  const session = useAuthStore((state) => state.session);
  const googleMapsKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  const [step, setStep] = useState<"search" | "details">("search");
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [isSelectingPlace, setIsSelectingPlace] = useState(false);

  const [selectedLocation, setSelectedLocation] = useState<{
    latitude: number;
    longitude: number;
    address: string;
    city: string;
    state: string;
  } | null>(null);

  const [formData, setFormData] = useState({
    phone: session?.user?.phone_number || "",
    landmark: "",
  });

  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { mutate: createAddress, isPending: isCreating } =
    useCreateDeliveryAddress();

  // Reset on close
  useEffect(() => {
    if (!open) {
      setStep("search");
      setSearchQuery("");
      setSuggestions([]);
      setSelectedLocation(null);
      setFormData({
        phone: session?.user?.phone_number || "",
        landmark: "",
      });
    }
  }, [open, session]);

  // Fetch autocomplete suggestions
  const fetchSuggestions = useCallback(
    async (input: string) => {
      if (!googleMapsKey || input.trim().length < 2) {
        setSuggestions([]);
        return;
      }

      setIsSearching(true);
      try {
        const res = await fetch(
          `https://places.googleapis.com/v1/places:autocomplete`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Goog-Api-Key": googleMapsKey,
            },
            body: JSON.stringify({
              input,
              locationBias: {
                rectangle: {
                  low: { latitude: 4.2, longitude: 2.7 },
                  high: { latitude: 13.9, longitude: 14.7 },
                },
              },
              includedRegionCodes: ["ng"],
            }),
          },
        );

        if (!res.ok) {
          setSuggestions([]);
          return;
        }

        const data = await res.json();
        setSuggestions(data.suggestions ?? []);
      } catch {
        setSuggestions([]);
      } finally {
        setIsSearching(false);
      }
    },
    [googleMapsKey],
  );

  // Debounced search
  useEffect(() => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    if (searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    searchTimerRef.current = setTimeout(() => {
      void fetchSuggestions(searchQuery);
    }, 350);
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    };
  }, [searchQuery, fetchSuggestions]);

  // Fetch place details by placeId
  const fetchPlaceDetails = useCallback(
    async (
      placeId: string,
    ): Promise<{
      lat: number;
      lng: number;
      address: string;
      city: string;
      state: string;
    } | null> => {
      if (!googleMapsKey) return null;
      try {
        const res = await fetch(
          `https://places.googleapis.com/v1/places/${placeId}`,
          {
            headers: {
              "X-Goog-Api-Key": googleMapsKey,
              "X-Goog-FieldMask":
                "location,formattedAddress,displayName,addressComponents",
            },
          },
        );
        if (!res.ok) return null;
        const data = await res.json();

        // Extract city and state from address components
        let city = "";
        let state = "";

        if (data.addressComponents) {
          for (const component of data.addressComponents) {
            const types = component.types || [];
            if (
              types.includes("locality") ||
              types.includes("administrative_area_level_2")
            ) {
              city = component.longText || component.shortText || "";
            }
            if (types.includes("administrative_area_level_1")) {
              state = component.longText || component.shortText || "";
            }
          }
        }

        return {
          lat: data.location?.latitude,
          lng: data.location?.longitude,
          address: data.formattedAddress || data.displayName?.text || "",
          city,
          state,
        };
      } catch {
        return null;
      }
    },
    [googleMapsKey],
  );

  const handleSelectSuggestion = async (suggestion: PlaceSuggestion) => {
    const { placeId, text, structuredFormat } = suggestion.placePrediction;
    const displayText = structuredFormat?.mainText?.text || text.text;

    setIsSelectingPlace(true);
    setSuggestions([]);
    setSearchQuery(displayText);

    const details = await fetchPlaceDetails(placeId);
    setIsSelectingPlace(false);

    if (!details) return;

    setSelectedLocation({
      latitude: details.lat,
      longitude: details.lng,
      address: details.address || displayText,
      city: details.city,
      state: details.state,
    });
    setStep("details");
  };

  const handleUseCurrentLocation = async () => {
    setIsDetectingLocation(true);

    const coords = await requestBrowserLocation();
    if (!coords) {
      setIsDetectingLocation(false);
      return;
    }

    const geocodeResult = await reverseGeocode(
      coords.latitude,
      coords.longitude,
      googleMapsKey,
    );

    setSelectedLocation({
      latitude: coords.latitude,
      longitude: coords.longitude,
      address:
        geocodeResult?.address || `${coords.latitude}, ${coords.longitude}`,
      city: geocodeResult?.city || "",
      state: geocodeResult?.state || "",
    });
    setStep("details");
    setIsDetectingLocation(false);
  };

  const handleSaveAddress = () => {
    if (!selectedLocation || !formData.phone || !formData.landmark) return;

    createAddress(
      {
        address: selectedLocation.address,
        city: selectedLocation.city,
        state: selectedLocation.state,
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
        phone: formData.phone,
        landmark: formData.landmark,
        is_default: false,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      },
    );
  };

  const isLoading = isDetectingLocation || isSelectingPlace;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-1.5rem)] max-w-xl! rounded-2xl p-0 gap-0 overflow-hidden">
        {/* Header */}
        <DialogHeader className="px-5 pt-5 pb-4 border-b border-neutral-100">
          <DialogTitle className="flex items-center gap-2 text-base font-semibold text-neutral-900">
            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
              <MapPin className="w-3.5 h-3.5 text-primary" />
            </div>
            Add Delivery Address
          </DialogTitle>
          <DialogDescription className="text-xs text-neutral-500 mt-1">
            {step === "search"
              ? "Search for your address or use current location"
              : "Enter additional details for this address"}
          </DialogDescription>
        </DialogHeader>

        <div className="px-5 py-4 space-y-4 max-h-[70vh] overflow-y-auto">
          {step === "search" ? (
            /* Step 1: Search Location */
            <>
              {/* Search input */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" />
                <Input
                  placeholder="Search address, street, or area..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-9 h-10 text-sm rounded-xl border-neutral-200 bg-neutral-50 focus:bg-white"
                  autoFocus
                />
                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setSuggestions([]);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Use current location */}
              <Button
                onClick={handleUseCurrentLocation}
                disabled={isLoading}
                variant="outline"
                className="w-full justify-start gap-3 h-12 rounded-xl border-neutral-200 hover:bg-neutral-50 text-left"
              >
                {isDetectingLocation ? (
                  <Loader2 className="w-4 h-4 text-primary shrink-0 animate-spin" />
                ) : (
                  <Navigation className="w-4 h-4 text-primary shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-neutral-900">
                    {isDetectingLocation
                      ? "Detecting location..."
                      : "Use Current Location"}
                  </p>
                  <p className="text-xs text-neutral-500">
                    We'll detect your GPS coordinates
                  </p>
                </div>
              </Button>

              {/* Suggestions */}
              {isSearching && (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-5 h-5 animate-spin text-neutral-300" />
                </div>
              )}

              {!isSearching && suggestions.length > 0 && (
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-neutral-500 px-1 mb-2">
                    Suggestions
                  </p>
                  {suggestions.map((suggestion) => {
                    const { placeId, text, structuredFormat } =
                      suggestion.placePrediction;
                    const mainText =
                      structuredFormat?.mainText?.text || text.text;
                    const secondaryText =
                      structuredFormat?.secondaryText?.text || "";

                    return (
                      <button
                        key={placeId}
                        onClick={() => handleSelectSuggestion(suggestion)}
                        disabled={isSelectingPlace}
                        className="w-full flex items-center cursor-pointer gap-3 p-3 rounded-lg hover:bg-neutral-50 transition-colors text-left group"
                      >
                        <MapPin className="w-4 h-4 text-neutral-400 group-hover:text-primary shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-neutral-900 truncate">
                            {mainText}
                          </p>
                          {secondaryText && (
                            <p className="text-xs text-neutral-500 truncate">
                              {secondaryText}
                            </p>
                          )}
                        </div>
                        <ChevronRight className="w-4 h-4 text-neutral-300 group-hover:text-neutral-500 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              )}

              {!isSearching &&
                searchQuery.trim().length >= 2 &&
                suggestions.length === 0 && (
                  <div className="text-center py-8">
                    <MapPin className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
                    <p className="text-sm text-neutral-500">
                      No results found for "{searchQuery}"
                    </p>
                  </div>
                )}
            </>
          ) : (
            /* Step 2: Address Details Form */
            <>
              {/* Selected location display */}
              <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-blue-900">
                      Selected Location
                    </p>
                    <p className="text-xs text-blue-700 mt-1">
                      {selectedLocation?.address}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setStep("search")}
                    className="h-auto p-1 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-100"
                  >
                    Change
                  </Button>
                </div>
              </div>

              {/* Form fields */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="landmark"
                    className="text-xs text-neutral-600"
                  >
                    Landmark / Title <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="landmark"
                    placeholder="e.g., Home, Office, Opposite Shoprite"
                    value={formData.landmark}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        landmark: e.target.value,
                      }))
                    }
                    className="h-10 text-sm"
                  />
                  <p className="text-xs text-neutral-500">
                    This helps you identify the address later
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="phone" className="text-xs text-neutral-600">
                    Phone Number <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+234..."
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                    className="h-10 text-sm"
                  />
                  <p className="text-xs text-neutral-500">
                    For delivery coordination
                  </p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2 pt-2">
                <Button
                  onClick={handleSaveAddress}
                  disabled={isCreating || !formData.phone || !formData.landmark}
                  className="flex-1 h-10"
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Address"
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setStep("search")}
                  disabled={isCreating}
                  className="px-6 h-10"
                >
                  Back
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
