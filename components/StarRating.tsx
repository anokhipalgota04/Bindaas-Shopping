"use client";

import React, { useState } from "react";
import { Star, StarHalf } from "lucide-react";

interface StarRatingProps {
  rating: number; // 0-5, supports decimals
  reviewCount?: number;
  interactive?: boolean;
  onRate?: (rating: number) => void;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  reviewCount,
  interactive = false,
  onRate,
  size = "md",
  className = "",
}) => {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const starSizeClass = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
  }[size];

  const currentRating = hoverRating !== null ? hoverRating : rating;

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      const isFull = currentRating >= i;
      const isHalf = !isFull && currentRating >= i - 0.5;

      const starKey = `star-${i}`;

      const starIcon = (
        <span key={starKey} className="relative">
          {isFull ? (
            <Star className={`${starSizeClass} fill-amber-400 text-amber-400`} />
          ) : isHalf ? (
            <span className="relative inline-block">
              {/* Background empty star */}
              <Star className={`${starSizeClass} text-zinc-300 fill-zinc-200 dark:text-zinc-600 dark:fill-zinc-700`} />
              {/* Overlay half star */}
              <span className="absolute top-0 left-0 w-1/2 overflow-hidden">
                <Star className={`${starSizeClass} fill-amber-400 text-amber-400`} />
              </span>
            </span>
          ) : (
            <Star className={`${starSizeClass} text-zinc-300 fill-zinc-200 dark:text-zinc-600 dark:fill-zinc-700`} />
          )}
        </span>
      );

      if (interactive && onRate) {
        stars.push(
          <button
            key={starKey}
            type="button"
            className="focus:outline-none transition-transform hover:scale-110 active:scale-95"
            onClick={() => onRate(i)}
            onMouseEnter={() => setHoverRating(i)}
            onMouseLeave={() => setHoverRating(null)}
          >
            {starIcon}
          </button>
        );
      } else {
        stars.push(starIcon);
      }
    }
    return stars;
  };

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <div className="flex items-center">{renderStars()}</div>
      {reviewCount !== undefined && (
        <span className="text-sm text-zinc-500 dark:text-zinc-400">
          ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
        </span>
      )}
    </div>
  );
};

export default StarRating;
