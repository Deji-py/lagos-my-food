import { Button } from "@/components/ui/button";
import { ShoppingBag } from "lucide-react";
import Image from "next/image";
import hero_image from "@/public/hero-image.png";

function HeroSection() {
  return (
    <div className=" w-full   p-2  flex flex-col justify-center items-center ">
      <div className=" relative w-full gap-6 max-w-7xl grid grid-cols-1 lg:grid-cols-2 overflow-hidden rounded-[24px]  bg-[#101010] p-8 pb-0 lg:p-20 ">
        <div>
          <h1 className="text-4xl uppercase font-display font-bold text-white">
            Fresh from the farm. Delivered to{" "}
            <span className="text-[#9CFF6C]"> your door.</span>
          </h1>
          <p className=" text-balance text-white/70 mt-6">
            Shop Lagos markets without leaving home fruits, veggies, and
            essentials at peak freshness.
          </p>
          <Button className="mt-10 h-12 px-6 bg-[#085E30] hover:bg-[#085E30]/80 ">
            Start Shopping <ShoppingBag />
          </Button>
        </div>

        <div className="w-full flex flex-col justify-center  items-center lg:h-full ">
          <Image
            width={400}
            height={400}
            src={hero_image}
            className=" lg:absolute lg:h-[110%] w-auto -top-10 lg:bottom-0"
            alt="image"
          />
        </div>
      </div>
    </div>
  );
}

export default HeroSection;
