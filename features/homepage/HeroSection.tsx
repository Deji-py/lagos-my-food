"use client";
import { Button } from "@/components/ui/button";
import { ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";

const slides = [
  {
    title: "Fresh from the farm. Delivered to",
    highlight: "your door.",
    description:
      "Shop Lagos markets without leaving home — fruits, veggies, and essentials at peak freshness.",
    image:
      "https://images.unsplash.com/photo-1488459716781-31db52582fe9?q=80&w=2000",
    alt: "Lagos Market Scene",
  },
  {
    title: "Quality products from",
    highlight: "Mile 12 Market.",
    description:
      "Experience the vibrant variety of Nigeria's largest food market delivered to your doorstep.",
    image:
      "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?q=80&w=2000",
    alt: "Fresh Produce Market",
  },
  {
    title: "Sourced directly from",
    highlight: "local farmers.",
    description:
      "Supporting Nigerian agriculture while bringing you the freshest produce every day.",
    image:
      "https://images.unsplash.com/photo-1625419301434-e6f9f0587b7c?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    alt: "Nigerian Farm Market",
  },
  {
    title: "Your neighborhood market,",
    highlight: "now online.",
    description:
      "Browse thousands of products from trusted vendors across Lagos markets, all delivered fresh daily.",
    image:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=2000",
    alt: "Market Shopping",
  },
];

function HeroSection() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
        setIsAnimating(false);
      }, 500);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const currentContent = slides[currentSlide];

  return (
    <div className="w-full px-2 py-4 md:py-6 flex flex-col justify-center items-center">
      <div className="relative w-full max-w-7xl overflow-hidden rounded-xl sm:rounded-[24px] md:rounded-[24px] bg-[#101010] p-6 sm:p-6 md:p-8 md:px-12 h-fit lg:h-auto grid grid-cols-1 md:grid-cols-2 gap-0 md:gap-6">
        {/* Animated Background Images */}
        {slides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentSlide ? "opacity-90" : "opacity-0"
            }`}
          >
            <Image
              src={slide.image}
              alt={slide.alt}
              fill
              className="object-cover "
              priority={index === 0}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#101010] via-[#101010]/95 to-[#101010]/20" />
          </div>
        ))}

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center">
          <h1 className="text-xl sm:text-2xl text-balance md:text-3xl lg:text-4xl uppercase font-extrabold text-white overflow-hidden leading-tight">
            <span
              className={`block transition-all duration-700 ${
                isAnimating
                  ? "translate-y-[-100%] opacity-0"
                  : "translate-y-0 opacity-100"
              }`}
            >
              {currentContent.title}{" "}
              <span className="text-[#9CFF6C]">{currentContent.highlight}</span>
            </span>
          </h1>

          <p
            className={`text-xs sm:text-sm text-balance md:text-base text-white/70 mt-2 sm:mt-3 md:mt-4 transition-all duration-700 delay-100 leading-relaxed ${
              isAnimating
                ? "translate-y-[-20px] opacity-0"
                : "translate-y-0 opacity-100"
            }`}
          >
            {currentContent.description}
          </p>

          <Link href={"/shop"}>
            <Button
              className={`mt-3 sm:mt-4 md:mt-6 h-9 sm:h-10 md:h-11 px-3 sm:px-4 md:px-5 text-xs sm:text-sm bg-[#085E30] hover:bg-[#085E30]/80 transition-all duration-700 delay-200 w-fit ${
                isAnimating
                  ? "translate-y-[-20px] opacity-0"
                  : "translate-y-0 opacity-100"
              }`}
            >
              Start Shopping{" "}
              <ShoppingBag className="ml-2 w-4 h-4 sm:w-5 sm:h-5" />
            </Button>
          </Link>

          {/* Carousel Indicators */}
          <div className="flex gap-2 mt-6 sm:mt-8 md:mt-10">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setIsAnimating(true);
                  setTimeout(() => {
                    setCurrentSlide(index);
                    setIsAnimating(false);
                  }, 500);
                }}
                className={`h-0.5 sm:h-1 rounded-full transition-all duration-500 ${
                  index === currentSlide
                    ? "w-6 sm:w-8 bg-[#9CFF6C]"
                    : "w-3 sm:w-4 bg-white/30 hover:bg-white/50"
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeroSection;
