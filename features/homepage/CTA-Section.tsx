import { Button } from "@/components/ui/button";
import Image from "next/image";
import phone from "@/public/phone.png";

function CTASection() {
  return (
    <div className=" w-full py-8  p-2  flex flex-col justify-center items-center ">
      <div className=" relative w-full gap-6 max-w-7xl h-[80vh] lg:h-fit grid grid-cols-1 lg:grid-cols-2 overflow-hidden rounded-[24px] bg-[hsl(148,71%,15%)] p-8 pb-0 lg:p-20 ">
        <div>
          <h1 className="text-4xl uppercase text-balance font-display font-bold text-white">
            Download my LAGOS FOOD app today
          </h1>
          <p className=" text-white/70 mt-6">
            Over 2 million people trust the lagos food app for their daily money
            moves, download LagosFoodApp today to get started
          </p>

          <div className=" flex items-center gap-4">
            <Button className="mt-10  font-display font-semibold px-8 bg-[#9CFF6C] h-12 text-black hover:bg-[#9CFF6C]/80 ">
              Play Store
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                className=" size-5"
              >
                <path
                  fill="currentColor"
                  d="m3.637 3.434l8.74 8.571l-8.675 8.65a2.1 2.1 0 0 1-.326-.613a2.5 2.5 0 0 1 0-.755V4.567c-.026-.395.065-.79.26-1.133m12.506 4.833l-2.853 2.826L4.653 2.6c.28-.097.58-.124.873-.078c.46.126.899.32 1.302.573l7.816 4.325c.508.273 1.003.56 1.498.847M13.29 12.93l2.839 2.788l-2.058 1.146l-6.279 3.49c-.52.287-1.042.561-1.55.874a1.8 1.8 0 0 1-1.472.195zm7.36-.925a1.92 1.92 0 0 1-.99 1.72l-2.346 1.302l-3.087-3.022l3.1-3.074c.795.443 1.577.886 2.358 1.303a1.89 1.89 0 0 1 .964 1.771"
                />
              </svg>
            </Button>
            <Button className="mt-10 bg-[#9CFF6C] text-black px-8 h-12 hover:bg-[#9CFF6C]/80 ">
              App Store{" "}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                className=" size-6"
              >
                <path
                  fill="currentColor"
                  d="M17.05 20.28c-.98.95-2.05.8-3.08.35c-1.09-.46-2.09-.48-3.24 0c-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8c1.18-.24 2.31-.93 3.57-.84c1.51.12 2.65.72 3.4 1.8c-3.12 1.87-2.38 5.98.48 7.13c-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25c.29 2.58-2.34 4.5-3.74 4.25"
                />
              </svg>
            </Button>
          </div>
        </div>

        <div className="w-full flex flex-col justify-center  items-center lg:h-full ">
          <Image
            width={400}
            height={400}
            src={phone}
            className=" lg:absolute lg:h-[200%] w-auto -top-10 lg:bottom-0"
            alt="image"
          />
        </div>
      </div>
    </div>
  );
}

export default CTASection;
