import { DEFAULT_LAT, DEFAULT_LONG } from "./constant";
import type { StoredLocation } from "@/features/location/state/location.store";

export const createDefaultLocation = (): StoredLocation => ({
  latitude: DEFAULT_LAT,
  longitude: DEFAULT_LONG,
  address: null,
  source: "default",
  updatedAt: new Date().toISOString(),
});

/**
 * Request browser geolocation with improved error handling
 * Attempts to get location and provides detailed error messages
 */
export const requestBrowserLocation = () =>
  new Promise<
    | { coords: GeolocationCoordinates; error?: never }
    | { coords?: never; error: string }
  >((resolve) => {
    // Check if geolocation is supported
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      resolve({ error: "Geolocation is not supported by your browser" });
      return;
    }

    // Attempt to get current position with high accuracy
    navigator.geolocation.getCurrentPosition(
      // Success callback
      (position) => {
        console.log("✅ Location retrieved successfully");
        resolve({ coords: position.coords });
      },
      // Error callback with detailed handling
      (error) => {
        let errorMessage = "Unable to get your location";
        let shouldPromptPermission = false;

        console.warn("📍 Geolocation error:", error.code, error.message);

        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage =
              "Location permission denied. Please enable location access in your browser settings.";
            shouldPromptPermission = true;
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage =
              "Location information is unavailable. Please ensure location services are enabled on your device.";
            break;
          case error.TIMEOUT:
            errorMessage =
              "Location request timed out. Please try again or enable location services.";
            break;
          default:
            errorMessage =
              "Unable to determine your location. Please try again.";
        }

        // If permission was denied, provide actionable guidance
        if (shouldPromptPermission) {
          errorMessage +=
            "\n\nTo fix: Settings → Site permissions → Location → Allow";
        }

        resolve({ error: errorMessage });
      },
      // Options: request high accuracy, set timeout, and don't use cached position
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0, // Don't use cached position
      },
    );
  });

/**
 * Reverse geocode via our own Next.js API route (/api/geocode).
 * The route proxies to Nominatim server-side, avoiding CORS entirely.
 * No API key needed.
 */
export const reverseGeocode = async (
  latitude: number,
  longitude: number,
  _apiKey?: string,
): Promise<{ address: string; city: string; state: string } | null> => {
  try {
    const res = await fetch(`/api/geocode?lat=${latitude}&lng=${longitude}`);

    if (!res.ok) {
      console.error("Geocoding route error:", res.status);
      return null;
    }

    const data = await res.json();

    if (data.error) {
      console.error("Geocoding failed:", data.error);
      return null;
    }

    return {
      address: data.address ?? "",
      city: data.city ?? "",
      state: data.state ?? "",
    };
  } catch (err) {
    console.error("Geocoding error:", err);
    return null;
  }
};
