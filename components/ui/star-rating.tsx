"use client";
import { useState } from "react";
import { Star } from "lucide-react";

interface StarRatingProps {
  rating?: number;
  maxRating?: number;
  onRatingChange?: (rating: number) => void;
  readOnly?: boolean;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  showCount?: boolean;
  reviewCount?: number;
  color?: string;
  hoverColor?: string;
}

function StarRating({
  rating = 0,
  maxRating = 5,
  onRatingChange,
  readOnly = false,
  size = "md",
  showLabel = false,
  showCount = false,
  reviewCount = 0,
  color = "#FFD700",
  hoverColor = "#FFC700",
}: StarRatingProps) {
  const [hoverRating, setHoverRating] = useState(0);

  const sizeClasses = {
    sm: "w-4 h-4 sm:w-4 sm:h-4",
    md: "w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7",
    lg: "w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10",
  };

  const labelSizeClasses = {
    sm: "text-xs sm:text-sm",
    md: "text-sm sm:text-base",
    lg: "text-base sm:text-lg",
  };

  const currentRating = hoverRating || rating;

  const handleStarClick = (starValue: number) => {
    if (!readOnly && onRatingChange) {
      onRatingChange(starValue);
    }
  };

  const handleStarHover = (starValue: number) => {
    if (!readOnly) {
      setHoverRating(starValue);
    }
  };

  const handleMouseLeave = () => {
    setHoverRating(0);
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Star Rating Container */}
      <div className="flex items-center gap-1 ">
        {/* Stars */}
        <div className="flex gap-0.5 sm:gap-1">
          {Array.from({ length: maxRating }, (_, index) => {
            const starValue = index + 1;
            const isFilled = starValue <= currentRating;

            return (
              <button
                key={starValue}
                onClick={() => handleStarClick(starValue)}
                onMouseEnter={() => handleStarHover(starValue)}
                onMouseLeave={handleMouseLeave}
                disabled={readOnly}
                className={`transition-all duration-200 ${sizeClasses[size]} ${
                  readOnly ? "cursor-default" : "cursor-pointer hover:scale-110"
                }`}
                aria-label={`Rate ${starValue} out of ${maxRating}`}
              >
                <Star
                  className={`w-full h-full transition-colors duration-200 ${
                    isFilled
                      ? "fill-current text-orange-400"
                      : "text-neutral-300 dark:text-neutral-600"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Rating Number Display */}
        {showLabel && (
          <span
            className={`font-semibold  text-muted-foreground dark:text-neutral-300 ml-1 sm:ml-2 ${labelSizeClasses[size]}`}
          >
            {currentRating.toFixed(1)}
          </span>
        )}
      </div>

      {/* Review Count */}
      {showCount && reviewCount > 0 && (
        <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
          ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
        </p>
      )}
    </div>
  );
}

export default StarRating;
