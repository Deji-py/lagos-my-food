// MarketCard.tsx

import { Depot } from "../data/depot.type";

interface MarketCardProps {
  depot: Depot;
  onClick?: () => void;
}

function MarketCard({ depot, onClick }: MarketCardProps) {
  const distanceKm =
    typeof depot.distance_km === "number" ? depot.distance_km : null;
  const radiusKm =
    typeof depot.delivery_radius_km === "number"
      ? depot.delivery_radius_km
      : null;

  return (
    <div
      onClick={onClick}
      className="group relative p-5 w-full rounded-2xl cursor-pointer
        bg-white border border-gray-100 shadow-sm
        overflow-hidden"
    >
      {/* Abstract elements — no blobs, just geometry */}
      <div className="pointer-events-none absolute inset-0">
        {/* Concentric arcs top-right */}
        <svg
          className="absolute top-0 right-0 w-28 h-28 opacity-[0.38]"
          viewBox="0 0 112 112"
          fill="none"
        >
          <circle cx="112" cy="0" r="45" stroke="#22c55e" strokeWidth="2" />
          <circle cx="112" cy="0" r="65" stroke="#84cc16" strokeWidth="1.5" />
          <circle cx="112" cy="0" r="88" stroke="#84cc16" strokeWidth="1" />
        </svg>
        {/* Diagonal dashes bottom-left */}
        <svg
          className="absolute bottom-0 left-0 w-20 h-20 opacity-[0.22]"
          viewBox="0 0 80 80"
          fill="none"
        >
          <line
            x1="0"
            y1="80"
            x2="80"
            y2="0"
            stroke="#22c55e"
            strokeWidth="1.5"
            strokeDasharray="4 6"
          />
          <line
            x1="-12"
            y1="80"
            x2="68"
            y2="0"
            stroke="#84cc16"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <line
            x1="12"
            y1="80"
            x2="92"
            y2="0"
            stroke="#84cc16"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
        </svg>
      </div>

      {/* Header */}
      <div className="relative flex items-start gap-3">
        <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-[#BBFF99]/40 border border-[#BBFF99]/60 flex items-center justify-center">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            className="text-emerald-700"
          >
            <path
              d="M3 9.5L5.5 4h13L21 9.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M3 9.5h18v1.5a3 3 0 0 1-3 3v0a3 3 0 0 1-3-3 3 3 0 0 1-3 3 3 3 0 0 1-3-3 3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V9.5Z"
              fill="currentColor"
              fillOpacity="0.2"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M5 14.5V20h6v-4h2v4h6v-5.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm text-gray-800 leading-snug truncate">
            {depot.name.split(" ")[0]} Market
          </h3>
          <p className="text-[10px] text-emerald-600 font-bold mt-0.5 tracking-widest uppercase">
            {depot.code}
          </p>
        </div>

        <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all duration-200 text-emerald-600">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
            <path
              d="M7 17L17 7M17 7H7M17 7V17"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* Stats */}
      <div className="relative mt-4 flex gap-2">
        <div className="flex-1 rounded-xl bg-gray-50 border border-gray-100 px-3 py-2">
          <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold">
            Distance
          </p>
          <p className="text-sm font-bold text-gray-800 mt-0.5">
            {distanceKm !== null ? distanceKm.toFixed(1) : "--"}{" "}
            <span className="text-xs font-normal text-gray-400">km</span>
          </p>
        </div>
        <div className="flex-1 rounded-xl bg-gray-50 border border-gray-100 px-3 py-2">
          <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold">
            Radius
          </p>
          <p className="text-sm font-bold text-gray-800 mt-0.5">
            {radiusKm !== null ? radiusKm : "--"}{" "}
            <span className="text-xs font-normal text-gray-400">km</span>
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="relative mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#BBFF99] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="text-[10px] uppercase tracking-widest text-emerald-600 font-semibold">
            Open now
          </span>
        </div>
        <span className="text-[11px] font-bold text-gray-400 group-hover:text-emerald-600 transition-colors duration-200">
          Explore →
        </span>
      </div>
    </div>
  );
}

export default MarketCard;
