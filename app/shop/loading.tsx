import React from "react";

export default function Loading() {
  const skeletons = Array.from({ length: 8 });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8 animate-pulse">
      {/* Title Skeleton */}
      <div className="flex flex-col gap-2">
        <div className="h-8 w-64 bg-zinc-200 dark:bg-zinc-800 rounded-xl"></div>
        <div className="h-4 w-32 bg-zinc-100 dark:bg-zinc-900 rounded-lg"></div>
      </div>

      {/* Filter Panel Skeleton */}
      <div className="h-32 w-full bg-zinc-100 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-850 rounded-2xl"></div>

      {/* Grid of Skeleton Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {skeletons.map((_, i) => (
          <div
            key={`skeleton-${i}`}
            className="flex flex-col border border-zinc-200/60 dark:border-zinc-900 rounded-3xl overflow-hidden bg-white dark:bg-zinc-900/50 p-4 gap-4"
          >
            {/* Image Placeholder */}
            <div className="aspect-square w-full bg-zinc-200 dark:bg-zinc-800 rounded-2xl"></div>
            {/* Details */}
            <div className="h-3 w-16 bg-zinc-100 dark:bg-zinc-800 rounded-md"></div>
            <div className="h-4 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded-md"></div>
            <div className="h-3 w-24 bg-zinc-150 dark:bg-zinc-800 rounded-md"></div>
            {/* Price Row */}
            <div className="flex items-center justify-between mt-4">
              <div className="h-5 w-20 bg-zinc-200 dark:bg-zinc-800 rounded-md"></div>
              <div className="h-8 w-24 bg-zinc-150 dark:bg-zinc-800 rounded-xl"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
