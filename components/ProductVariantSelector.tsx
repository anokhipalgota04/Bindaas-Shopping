"use client";

import React from "react";
import { ProductVariant } from "@/types/catalog";
import { useStorefront } from "@/context/StorefrontContext";

interface ProductVariantSelectorProps {
  variants: ProductVariant[];
  selectedVariantId: string;
  onSelect: (variantId: string) => void;
  className?: string;
}

export const ProductVariantSelector: React.FC<ProductVariantSelectorProps> = ({
  variants,
  selectedVariantId,
  onSelect,
  className = "",
}) => {
  const { formatPrice } = useStorefront();

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        Select Option
      </label>
      <div className="flex flex-wrap gap-2">
        {variants.map((v) => {
          const isSelected = v.id === selectedVariantId;
          const isOutOfStock = v.stock === 0;

          return (
            <div key={v.id} className="relative group">
              <button
                type="button"
                disabled={isOutOfStock && !isSelected} // Prevent click only if out of stock and not selected
                onClick={() => onSelect(v.id)}
                className={`px-4 py-2 text-sm font-medium rounded-xl border transition-all duration-200 flex flex-col items-start gap-0.5
                  ${
                    isSelected
                      ? "bg-zinc-900 border-zinc-950 text-white dark:bg-zinc-100 dark:border-zinc-50 dark:text-zinc-900 shadow-md ring-2 ring-zinc-500 ring-offset-2 dark:ring-offset-zinc-900"
                      : "bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-700/80"
                  }
                  ${isOutOfStock ? "opacity-50 cursor-not-allowed border-dashed" : ""}
                `}
              >
                <span>{v.label}</span>
                <span className={`text-xs ${isSelected ? "text-zinc-300 dark:text-zinc-600" : "text-zinc-500 dark:text-zinc-400"}`}>
                  {formatPrice(v.price)} {isOutOfStock && "(Out of Stock)"}
                </span>
              </button>

              {/* Custom Tooltip for Out-of-Stock Variants */}
              {isOutOfStock && (
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2.5 py-1 text-xs text-white bg-zinc-950 rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 shadow-xl whitespace-nowrap z-20 border border-zinc-800">
                  Out of Stock
                  {/* Tooltip Arrow */}
                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-width-4 border-solid border-t-zinc-950 border-x-transparent border-b-transparent"></div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProductVariantSelector;
