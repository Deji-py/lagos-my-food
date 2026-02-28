/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import { ArrowLeft, ArrowRight } from "lucide-react";
import CategoryCard from "./category-card";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/effect-fade";

function LatestCategory() {
  // Ref to access the Swiper instance directly
  const swiperRef = useRef<any>(null); // 'any' is fine here, or import SwiperType from 'swiper/types' if needed

  // Sample data - replace with your actual data
  const categories = [
    { id: 1, name: "All" },
    { id: 2, name: "Vegetables" },
    { id: 3, name: "Grains" },
    { id: 4, name: "Tuber" },
    { id: 5, name: "Fruits" },
    { id: 6, name: "Fruits" },
    { id: 7, name: "Fruits" },
    { id: 8, name: "Fruits" },
    { id: 9, name: "Fruits" },
    { id: 10, name: "Fruits" },
    { id: 11, name: "All" },
    { id: 21, name: "Vegetables" },
    { id: 31, name: "Grains" },
    { id: 41, name: "Tuber" },
    { id: 51, name: "Fruits" },
    { id: 61, name: "Fruits" },
    { id: 71, name: "Fruits" },
    { id: 18, name: "Fruits" },
    { id: 91, name: "Fruits" },
    { id: 110, name: "Fruits" },
  ];

  return (
    <div className="w-full flex flex-col justify-center items-center  lg:py-8 sm:py-0">
      <div className="w-full lg:px-0 px-2 relative overflow-hidden max-w-7xl">
        {/* Header */}
        <div className="flex pl-2 pr-2 items-end justify-between pb-4">
          <div>
            <h2 className=" text-sm lg:text-base font-medium font-display text-neutral-900">
              Categories
            </h2>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              className="h-9 w-9 sm:h-10 sm:w-10 rounded-full  bg-muted cursor-pointer hover:text-primary cursor-pointer  hover:bg-neutral-100 flex items-center justify-center transition-colors"
              onClick={() => swiperRef.current?.slidePrev()}
              aria-label="Previous"
            >
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              className="h-9 w-9 sm:h-10 sm:w-10 rounded-full  bg-muted cursor-pointer hover:text-primary cursor-pointer  hover:bg-neutral-100 flex items-center justify-center transition-colors"
              onClick={() => swiperRef.current?.slideNext()}
              aria-label="Next"
            >
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>
        <div className=" bg-linear-to-l from-background to-transparent absolute h-full right-0 z-2 w-[20%]"></div>

        {/* Carousel */}
        <Swiper
          modules={[Navigation]} // Keep module imported if you might use built-in navigation elsewhere
          slidesPerView={2}
          spaceBetween={10}
          breakpoints={{
            480: {
              slidesPerView: 3,
              spaceBetween: 10,
            },
            640: {
              slidesPerView: 4,
              spaceBetween: 10,
            },
            768: {
              slidesPerView: 5,
              spaceBetween: 10,
            },
            1024: {
              slidesPerView: 6,
              spaceBetween: 10,
            },
            1280: {
              slidesPerView: 7,
              spaceBetween: 10,
            },
          }}
          onSwiper={(swiper) => {
            swiperRef.current = swiper; // Store the instance for button access
          }}
          className="w-full"
        >
          {/* add gradient fade effect */}
          {categories.map((category) => (
            <SwiperSlide
              key={category.id}
              className="flex w-34! justify-center"
            >
              <CategoryCard category={category.name} />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
}

export default LatestCategory;
