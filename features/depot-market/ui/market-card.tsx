import { Star } from "lucide-react";

function MarketiingCard() {
  return (
    <div className=" relative p-4 min-w-sm w-full rounded-lg bg-[#F0E8D080] ">
      <div>
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M19.9959 10.6211V19C19.9959 20.1046 19.1009 21 17.9969 21H6.00306C4.89906 21 4.00408 20.1046 4.00408 19V10.6211M7.5023 8.75L8.00204 3M7.5023 8.75C7.5023 11.6518 12 11.6518 12 8.75M7.5023 8.75C7.5023 11.9258 2.34736 11.2707 3.06933 8.50173L4.11399 4.49516C4.34361 3.6145 5.13856 3 6.04823 3H17.9518C18.8614 3 19.6564 3.6145 19.886 4.49516L20.9307 8.50173C21.6526 11.2707 16.4977 11.9258 16.4977 8.75M12 8.75V3M12 8.75C12 11.6518 16.4977 11.6518 16.4977 8.75M16.4977 8.75L15.998 3"
            stroke="#1E1E1E"
            stroke-opacity="0.7"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <h3 className="font-semibold mt-3">Mushin Market</h3>
      </div>
      <div className=" flex   items-center justify-between">
        <div className=" flex text-muted-foreground mt-1 items-center  gap-4 text-xs">
          <p>2.5km away</p>
          <div className=" flex gap-1 items-center">
            <Star className=" w-3 h-3 stroke-amber-600 fill-orange-500" />
            <span> 4.6</span>
          </div>
        </div>
        <a href="#" className=" underline text-xs text-primary">
          Explore Market
        </a>
      </div>
    </div>
  );
}

export default MarketiingCard;
