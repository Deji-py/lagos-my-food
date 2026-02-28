"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface StoredLocation {
  latitude: number;
  longitude: number;
  address: string | null;
  source: "geolocation" | "search" | "default";
  updatedAt: string;
}

interface LocationStoreState {
  location: StoredLocation | null;
  setLocation: (location: StoredLocation) => void;
  clearLocation: () => void;
}

export const useLocationStore = create<LocationStoreState>()(
  persist(
    (set) => ({
      location: null,
      setLocation: (location: StoredLocation) => set({ location }),
      clearLocation: () => set({ location: null }),
    }),
    {
      name: "location-store",
    },
  ),
);
