import { Button } from "@/components/ui/button";
import MarketCard from "./market-card";

function NearbyMarket() {
  return (
    <div className=" flex flex-col pt-8 justify-center items-center">
      <div className=" w-full  max-w-7xl">
        <div className=" pb-4 px-2 pl-4 flex items-end justify-between">
          <div>
            <h2 className=" text-sm lg:text-base font-medium font-display text-gray-900">
              Nearby Markets
            </h2>
          </div>

          <Button className={"py-0! h-4"} variant={"link"}>
            Vew All
          </Button>
        </div>
        <div className=" px-2 flex overflow-x-auto items-start lg:gap-4 gap-2 ">
          <MarketCard />
          <MarketCard />
          <MarketCard />
        </div>
      </div>
    </div>
  );
}

export default NearbyMarket;
