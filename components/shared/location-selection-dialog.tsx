"use client";
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Loader2,
  MapPin,
  Search,
  X,
  Navigation,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  createDefaultLocation,
  requestBrowserLocation,
  reverseGeocode,
} from "@/lib/location";
import { useLocationStore } from "@/features/location/state/location.store";

interface LocationSelectionDialogProps {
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

interface SearchHistory {
  address: string;
  lat: number;
  lng: number;
  timestamp: number;
}

export function LocationSelectionDialog({
  open,
  onOpenChange,
}: LocationSelectionDialogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isRequestingLocation, setIsRequestingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [pendingLocationKey, setPendingLocationKey] = useState<string | null>(
    null,
  );
  const [isSelectingPlace, setIsSelectingPlace] = useState(false);
  const [searchHistory, setSearchHistory] = useState<SearchHistory[]>([]);

  const location = useLocationStore((state) => state.location);
  const setLocation = useLocationStore((state) => state.setLocation);

  const googleMapsKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load search history from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("locationSearchHistory");
      if (saved) {
        try {
          setSearchHistory(JSON.parse(saved));
        } catch (e) {
          setSearchHistory([]);
        }
      }
    }
  }, []);

  // Save search history to localStorage
  const saveSearchHistory = (history: SearchHistory[]) => {
    setSearchHistory(history);
    if (typeof window !== "undefined") {
      localStorage.setItem("locationSearchHistory", JSON.stringify(history));
    }
  };

  // Add location to search history
  const addToHistory = (address: string, lat: number, lng: number) => {
    const newItem: SearchHistory = {
      address,
      lat,
      lng,
      timestamp: Date.now(),
    };

    const updated = [
      newItem,
      ...searchHistory.filter(
        (item) => !(item.lat === lat && item.lng === lng),
      ),
    ].slice(0, 5);

    saveSearchHistory(updated);
  };

  // Delete item from history
  const deleteFromHistory = (lat: number, lng: number) => {
    const updated = searchHistory.filter(
      (item) => !(item.lat === lat && item.lng === lng),
    );
    saveSearchHistory(updated);
  };

  // Clear all history
  const clearHistory = () => {
    saveSearchHistory([]);
  };

  const locationKey = location
    ? `${location.latitude},${location.longitude}`
    : null;

  const defaultLocation = useMemo(() => createDefaultLocation(), []);

  // Reset on close
  useEffect(() => {
    if (open) return;
    setSearchQuery("");
    setSuggestions([]);
    setPendingLocationKey(null);
    setLocationError(null);
  }, [open]);

  // Close dialog after location is set
  useEffect(() => {
    if (
      !pendingLocationKey ||
      !locationKey ||
      pendingLocationKey !== locationKey
    )
      return;
    // Close dialog after location has been set
    onOpenChange(false);
    setPendingLocationKey(null);
  }, [locationKey, onOpenChange, pendingLocationKey]);

  // ── New Places API autocomplete via REST ──
  // Uses the Places API (New) Autocomplete endpoint which doesn't require
  // loading the Maps JS SDK at all — just a fetch call.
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
              // Bias toward Nigeria using a bounding rectangle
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

  // ── Get place details by placeId via REST ──
  const fetchPlaceDetails = useCallback(
    async (
      placeId: string,
    ): Promise<{ lat: number; lng: number; address: string } | null> => {
      if (!googleMapsKey) return null;
      try {
        const res = await fetch(
          `https://places.googleapis.com/v1/places/${placeId}`,
          {
            headers: {
              "X-Goog-Api-Key": googleMapsKey,
              "X-Goog-FieldMask": "location,formattedAddress,displayName",
            },
          },
        );
        if (!res.ok) return null;
        const data = await res.json();
        return {
          lat: data.location?.latitude,
          lng: data.location?.longitude,
          address: data.formattedAddress || data.displayName?.text || "",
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

    const key = `${details.lat},${details.lng}`;
    setPendingLocationKey(key);

    // Add to search history
    addToHistory(details.address || displayText, details.lat, details.lng);

    setLocation({
      latitude: details.lat,
      longitude: details.lng,
      address: details.address || displayText,
      source: "search",
      updatedAt: new Date().toISOString(),
    });
  };

  const handleUseCurrentLocation = async () => {
    setIsRequestingLocation(true);
    setLocationError(null);

    const result = await requestBrowserLocation();
    if (result.error) {
      setLocationError(result.error);
      setIsRequestingLocation(false);
      return;
    }

    const coords = result.coords!;

    const geocodeResult = await reverseGeocode(
      coords.latitude,
      coords.longitude,
      googleMapsKey,
    );
    const key = `${coords.latitude},${coords.longitude}`;

    // Add to search history
    addToHistory(
      geocodeResult?.address || "Current Location",
      coords.latitude,
      coords.longitude,
    );

    setPendingLocationKey(key);
    setLocation({
      latitude: coords.latitude,
      longitude: coords.longitude,
      address: geocodeResult?.address || null,
      source: "geolocation",
      updatedAt: new Date().toISOString(),
    });
    setIsRequestingLocation(false);
  };

  const handleUseDefaultLocation = async () => {
    const geocodeResult = await reverseGeocode(
      defaultLocation.latitude,
      defaultLocation.longitude,
      googleMapsKey,
    );
    const key = `${defaultLocation.latitude},${defaultLocation.longitude}`;

    // Add to search history
    addToHistory(
      geocodeResult?.address || "Lagos Island, Lagos",
      defaultLocation.latitude,
      defaultLocation.longitude,
    );

    setPendingLocationKey(key);
    setLocation({
      ...defaultLocation,
      address: geocodeResult?.address || null,
      updatedAt: new Date().toISOString(),
    });
  };

  const isLoading = isRequestingLocation || isSelectingPlace;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-1.5rem)] max-w-xl! rounded-2xl p-0 gap-0 overflow-hidden">
        {/* Header */}
        <DialogHeader className="px-5 pt-5 pb-4 border-b border-neutral-100">
          <DialogTitle className="flex items-center gap-2 text-base font-semibold text-neutral-900">
            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
              <MapPin className="w-3.5 h-3.5 text-primary" />
            </div>
            Select Your Location
          </DialogTitle>
          <DialogDescription className="text-xs text-neutral-500 mt-1">
            Search an address or use your current location
          </DialogDescription>
        </DialogHeader>

        <div className="px-5 py-4 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Search input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" />
            <Input
              placeholder="Search address, street, or area..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-9 h-10 text-sm rounded-xl border-neutral-200 bg-neutral-50 focus:bg-white"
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

          {/* Quick actions */}
          <div className="space-y-2">
            <Button
              variant="outline"
              className="w-full justify-start gap-3 h-14  rounded-none border-transparent border-b-neutral-200 hover:bg-muted text-left"
              onClick={handleUseCurrentLocation}
              disabled={isLoading}
            >
              {isRequestingLocation ? (
                <Loader2 className="w-4 h-4 animate-spin text-primary shrink-0" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                  <Navigation className="w-3.5 h-3.5 text-blue-500" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-neutral-800">
                  Use current location
                </p>
                {location?.address && (
                  <p className="text-xs text-neutral-400 truncate mt-0.5">
                    {location.address}
                  </p>
                )}
              </div>
              <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
            </Button>

            <Button
              variant="outline"
              className="w-full justify-start gap-3 h-14  rounded-none border-transparent border-b-neutral-200 hover:bg-muted text-left"
              onClick={handleUseDefaultLocation}
              disabled={isLoading}
            >
              <div className="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                <MapPin className="w-3.5 h-3.5 text-orange-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-neutral-800">
                  Use test location
                </p>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Lagos Island, Lagos
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-neutral-500 shrink-0" />
            </Button>
          </div>

          {/* Error */}
          {locationError && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200">
              <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                <AlertCircle className="w-4 h-4 text-red-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-red-800 mb-1">
                  Location Access Required
                </p>
                <p className="text-xs text-red-700 leading-relaxed">
                  {locationError}
                </p>
              </div>
              <button
                onClick={() => setLocationError(null)}
                className="shrink-0 p-1 hover:bg-red-100 rounded-md transition-colors"
              >
                <X className="w-3.5 h-3.5 text-red-500" />
              </button>
            </div>
          )}

          {/* Search History */}
          {searchHistory.length > 0 &&
            !searchQuery &&
            suggestions.length === 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-neutral-500">
                    Recent Searches
                  </p>
                  <button
                    onClick={clearHistory}
                    className="text-[10px] text-neutral-400 hover:text-neutral-600 transition-colors"
                  >
                    Clear All
                  </button>
                </div>
                <div className="space-y-1">
                  {searchHistory.map((item) => (
                    <button
                      key={`${item.lat},${item.lng}`}
                      onClick={() => {
                        setLocation({
                          latitude: item.lat,
                          longitude: item.lng,
                          address: item.address,
                          source: "search",
                          updatedAt: new Date().toISOString(),
                        });
                        setPendingLocationKey(`${item.lat},${item.lng}`);
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-neutral-50 transition-colors text-left group"
                    >
                      <div className="w-7 h-7 rounded-full bg-neutral-100 group-hover:bg-neutral-200 flex items-center justify-center shrink-0 transition-colors">
                        <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-neutral-700 truncate">
                          {item.address}
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteFromHistory(item.lat, item.lng);
                        }}
                        className="text-neutral-400 hover:text-neutral-600 transition-colors shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </button>
                  ))}
                </div>
              </div>
            )}

          {/* Empty Search History State */}
          {searchHistory.length === 0 &&
            !searchQuery &&
            suggestions.length === 0 && (
              <div className="flex flex-col items-center justify-center py-8">
                <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center mb-3">
                  <MapPin className="w-5 h-5 text-neutral-400" />
                </div>
                <p className="text-sm font-medium text-neutral-700 mb-1">
                  No search history yet
                </p>
                <p className="text-xs text-neutral-500 text-center max-w-xs">
                  Search for a location or use current location to get started
                </p>
              </div>
            )}

          {/* Search results */}
          {isSearching && (
            <div className="flex items-center gap-2 py-2 text-xs text-neutral-500">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Searching addresses…
            </div>
          )}

          {isSelectingPlace && (
            <div className="flex items-center gap-2 py-2 text-xs text-neutral-500">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Getting location details…
            </div>
          )}

          {suggestions.length > 0 && !isSelectingPlace && (
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-wider font-semibold text-neutral-500 px-1 mb-2">
                Results
              </p>
              {suggestions.map((s) => {
                const { placeId, text, structuredFormat } = s.placePrediction;
                const main = structuredFormat?.mainText?.text || text.text;
                const secondary = structuredFormat?.secondaryText?.text;
                return (
                  <button
                    key={placeId}
                    onClick={() => handleSelectSuggestion(s)}
                    className="w-full flex items-center gap-3 cursor-pointer px-3 py-2.5 rounded-xl hover:bg-neutral-50 transition-colors text-left group"
                  >
                    <div className="w-7 h-7 rounded-full bg-neutral-100 group-hover:bg-primary/10 flex items-center justify-center shrink-0 transition-colors">
                      <MapPin className="w-3.5 h-3.5 text-neutral-500 group-hover:text-primary transition-colors" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-800 truncate">
                        {main}
                      </p>
                      {secondary && (
                        <p className="text-xs text-neutral-500 truncate mt-0.5">
                          {secondary}
                        </p>
                      )}
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-neutral-500 shrink-0 transition-colors" />
                  </button>
                );
              })}
            </div>
          )}

          {searchQuery.length >= 2 &&
            !isSearching &&
            !isSelectingPlace &&
            suggestions.length === 0 && (
              <div className="text-center py-6">
                <div className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-3">
                  <Search className="w-4 h-4 text-neutral-500" />
                </div>
                <p className="text-sm text-neutral-500">No addresses found</p>
                <p className="text-xs text-neutral-500 mt-1">
                  Try a different search term
                </p>
              </div>
            )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
