// MarketCard.tsx

import { Depot } from "../data/depot.type";

interface MarketCardProps {
  depot: Depot;
}

function MarketCard({ depot }: MarketCardProps) {
  return (
    <div className="relative p-4 min-w-sm w-full rounded-lg bg-[#F0E8D080]  transition-shadow duration-200">
      {/* Header with Icon and Name */}
      <div>
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="text-orange-600"
        >
          <path
            d="M19.9959 10.6211V19C19.9959 20.1046 19.1009 21 17.9969 21H6.00306C4.89906 21 4.00408 20.1046 4.00408 19V10.6211M7.5023 8.75L8.00204 3M7.5023 8.75C7.5023 11.6518 12 11.6518 12 8.75M7.5023 8.75C7.5023 11.9258 2.34736 11.2707 3.06933 8.50173L4.11399 4.49516C4.34361 3.6145 5.13856 3 6.04823 3H17.9518C18.8614 3 19.6564 3.6145 19.886 4.49516L20.9307 8.50173C21.6526 11.2707 16.4977 11.9258 16.4977 8.75M12 8.75V3M12 8.75C12 11.6518 16.4977 11.6518 16.4977 8.75M16.4977 8.75L15.998 3"
            stroke="currentColor"
            strokeOpacity="0.7"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <h3 className="font-semibold mt-2 text-sm text-gray-800">
          {depot.name.split(" ")[0]} Market
        </h3>
        <p className="text-xs text-gray-600 mt-0.5">{depot.code}</p>
      </div>

      {/* Service Areas - Compact */}
      <div className="mt-2">
        <div className="flex flex-wrap gap-1">
          {depot.service_areas.slice(0, 2).map((area, idx) => (
            <span
              key={idx}
              className="px-1.5 py-0.5 bg-white/60 rounded text-xs text-gray-700"
            >
              {area}
            </span>
          ))}
          {depot.service_areas.length > 2 && (
            <span className="text-gray-600 text-xs">
              +{depot.service_areas.length - 2}
            </span>
          )}
        </div>
      </div>

      {/* Footer - Compact */}
      <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-300/20">
        <span className="text-xs text-gray-700 font-medium">
          {depot.delivery_radius_km}km radius
        </span>
        <a
          href="#"
          className="text-xs text-gray-600 hover:text-gray-800 underline"
        >
          Explore
        </a>
      </div>
    </div>
  );
}

export default MarketCard;
