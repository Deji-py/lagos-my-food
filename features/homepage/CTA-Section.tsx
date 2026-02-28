import { Button } from "@/components/ui/button";
import Image from "next/image";
import phone from "@/public/phone.png";

function CTASection() {
  return (
    <div className="w-full py-8 p-2 flex flex-col justify-center items-center">
      <div className="relative w-full gap-6 max-w-7xl h-200 lg:h-fit grid grid-cols-1 lg:grid-cols-2 overflow-hidden rounded-[24px] bg-[hsl(151,100%,6%)] p-8 lg:p-14">
        {/* Abstract background decorations */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/5" />
          <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full bg-white/5" />
          <div className="absolute top-8 right-32 w-16 h-16 rounded-full border border-white/10" />
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
        </div>

        {/* Left content */}
        <div className="relative z-10 flex flex-col justify-center">
          {/* Badge */}
          <div className="inline-flex w-fit items-center gap-2 bg-white/20   rounded-full px-3 py-1 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            <span className="text-white/80 text-xs font-medium tracking-wide uppercase">
              Now on Mobile
            </span>
          </div>

          <h1 className="text-2xl lg:text-3xl uppercase text-balance font-display font-bold text-white leading-tight">
            Download the{" "}
            <span className=" text-[hsl(100,100%,70%)]"> Lagos Food App</span>{" "}
            Today
          </h1>

          <p className="text-white/60 mt-3 text-sm leading-relaxed">
            Trusted by 2M+ users for daily grocery and food orders. Fresh
            produce, real-time tracking, and exclusive deals — right in your
            pocket.
          </p>

          {/* Stats row */}
          <div className="flex items-center gap-5 mt-5">
            {[
              { value: "2M+", label: "Users" },
              { value: "4.8★", label: "Rating" },
              { value: "50k+", label: "Daily Orders" },
            ].map((stat, i, arr) => (
              <div key={stat.label} className="flex items-center gap-5">
                <div>
                  <p className="text-white font-bold text-base font-display">
                    {stat.value}
                  </p>
                  <p className="text-white/40 text-xs">{stat.label}</p>
                </div>
                {i < arr.length - 1 && <div className="w-px h-6 bg-white/20" />}
              </div>
            ))}
          </div>

          <div className="flex flex-col lg:flex-row items-center gap-3 mt-6">
            <Button className=" w-full lg:w-fit font-display font-semibold px-6 bg-white text-black hover:text-white hover:bg-neutral-900/50  backdrop-blur-2xl h-12 text-sm">
              Play Store
              <svg
                className="size-4 ml-1.5"
                height="500px"
                width="200px"
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 511.999 511.999"
                fill="#000000"
              >
                <g>
                  <path
                    style={{ fill: "#32BBFF" }}
                    d="M382.369,175.623C322.891,142.356,227.427,88.937,79.355,6.028C69.372-0.565,57.886-1.429,47.962,1.93l254.05,254.05L382.369,175.623z"
                  ></path>
                  <path
                    style={{ fill: "#32BBFF" }}
                    d="M47.962,1.93c-1.86,0.63-3.67,1.39-5.401,2.308C31.602,10.166,23.549,21.573,23.549,36v439.96c0,14.427,8.052,25.834,19.012,31.761c1.728,0.917,3.537,1.68,5.395,2.314L302.012,255.98L47.962,1.93z"
                  ></path>
                  <path
                    style={{ fill: "#2C9FD9" }}
                    d="M302.012,255.98L47.956,510.035c9.927,3.384,21.413,2.586,31.399-4.103c143.598-80.41,237.986-133.196,298.152-166.746c1.675-0.941,3.316-1.861,4.938-2.772L302.012,255.98z"
                  ></path>
                </g>
                <path
                  style={{ fill: "#2C9FD9" }}
                  d="M23.549,255.98v219.98c0,14.427,8.052,25.834,19.012,31.761c1.728,0.917,3.537,1.68,5.395,2.314L302.012,255.98H23.549z"
                ></path>
                <path
                  style={{ fill: "#29CC5E" }}
                  d="M79.355,6.028C67.5-1.8,53.52-1.577,42.561,4.239l255.595,255.596l84.212-84.212C322.891,142.356,227.427,88.937,79.355,6.028z"
                ></path>
                <path
                  style={{ fill: "#D93F21" }}
                  d="M298.158,252.126L42.561,507.721c10.96,5.815,24.939,6.151,36.794-1.789c143.598-80.41,237.986-133.196,298.152-166.746c1.675-0.941,3.316-1.861,4.938-2.772L298.158,252.126z"
                ></path>
                <path
                  style={{ fill: "#FFD500" }}
                  d="M488.45,255.98c0-12.19-6.151-24.492-18.342-31.314c0,0-22.799-12.721-92.682-51.809l-83.123,83.123l83.204,83.205c69.116-38.807,92.6-51.892,92.6-51.892C482.299,280.472,488.45,268.17,488.45,255.98z"
                ></path>
                <path
                  style={{ fill: "#FFAA00" }}
                  d="M470.108,287.294c12.191-6.822,18.342-19.124,18.342-31.314H294.303l83.204,83.205C446.624,300.379,470.108,287.294,470.108,287.294z"
                ></path>
              </svg>
            </Button>
            <Button className=" w-full lg:w-fit font-display font-semibold px-6 bg-white text-black hover:text-white hover:bg-neutral-900/60 backdrop-blur-2xl h-12 text-sm">
              App Store
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                className="size-5 ml-1"
              >
                <path
                  fill="currentColor"
                  d="M17.05 20.28c-.98.95-2.05.8-3.08.35c-1.09-.46-2.09-.48-3.24 0c-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8c1.18-.24 2.31-.93 3.57-.84c1.51.12 2.65.72 3.4 1.8c-3.12 1.87-2.38 5.98.48 7.13c-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25c.29 2.58-2.34 4.5-3.74 4.25"
                />
              </svg>
            </Button>
          </div>

          <p className="text-white/30 text-center lg:text-start text-xs mt-4">
            Free to download · No hidden charges
          </p>
        </div>

        {/* Right — phone image */}
        <div className="relative z-10 h-full  flex justify-center items-end ">
          <div className="absolute  w-90 h-90 rounded-full bg-green-400/10 blur-3xl bottom-0" />
          <Image
            width={1000}
            height={1000}
            src={phone}
            className="lg:absolute -bottom-60  z-10 w-xs object-contain drop-shadow-2xl"
            alt="Lagos Food App on mobile"
          />
        </div>
      </div>
    </div>
  );
}

export default CTASection;
