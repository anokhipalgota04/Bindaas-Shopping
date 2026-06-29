"use client";

import React, { useEffect } from "react";
import { AlertCircle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to console
    console.error("Shop boundary error catch:", error);
  }, [error]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center py-16 px-4 max-w-md mx-auto text-center gap-6">
      <div className="p-4 bg-rose-50 dark:bg-rose-950/20 text-rose-500 rounded-full border border-rose-100 dark:border-rose-900/30">
        <AlertCircle className="w-10 h-10 animate-bounce" />
      </div>
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Failed to load shop</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">
          {error.message || "An unexpected error occurred while loading the catalog. Please try reloading."}
        </p>
      </div>
      <button
        onClick={() => reset()}
        className="px-6 py-2.5 bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 font-semibold text-sm rounded-xl transition-all shadow-md active:scale-95"
      >
        Try Again
      </button>
    </div>
  );
}
