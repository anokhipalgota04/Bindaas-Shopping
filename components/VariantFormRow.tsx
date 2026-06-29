"use client";

import React from "react";
import { Trash2 } from "lucide-react";
import { ProductVariant } from "@/types/catalog";
import { useStorefront } from "@/context/StorefrontContext";

interface VariantFormRowProps {
  variant: Partial<ProductVariant>;
  index: number;
  onChange: (index: number, field: keyof ProductVariant, value: string | number | undefined) => void;
  onRemove: (index: number) => void;
  canRemove: boolean;
  className?: string;
}

export const VariantFormRow: React.FC<VariantFormRowProps> = ({
  variant,
  index,
  onChange,
  onRemove,
  canRemove,
  className = "",
}) => {
  const { currency } = useStorefront();
  const currencySymbol = {
    USD: "$",
    EUR: "€",
    GBP: "£",
    INR: "₹",
  }[currency] || "$";

  // Convert cents from data model to decimal for user input
  const displayPrice = variant.price !== undefined && variant.price !== null ? (variant.price / 100).toString() : "";
  const displayComparePrice = variant.compareAtPrice !== undefined && variant.compareAtPrice !== null ? (variant.compareAtPrice / 100).toString() : "";

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === "") {
      onChange(index, "price", undefined);
    } else {
      const cents = Math.round(parseFloat(val) * 100);
      onChange(index, "price", isNaN(cents) ? undefined : cents);
    }
  };

  const handleComparePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === "") {
      onChange(index, "compareAtPrice", undefined);
    } else {
      const cents = Math.round(parseFloat(val) * 100);
      onChange(index, "compareAtPrice", isNaN(cents) ? undefined : cents);
    }
  };

  const handleNumberChange = (field: keyof ProductVariant, valStr: string) => {
    if (valStr === "") {
      onChange(index, field, undefined);
    } else {
      const val = parseInt(valStr, 10);
      onChange(index, field, isNaN(val) ? undefined : val);
    }
  };

  return (
    <tr className={`border-b border-zinc-100 dark:border-zinc-800 transition-colors hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 ${className}`}>
      {/* Variant Label */}
      <td className="p-3">
        <input
          type="text"
          placeholder="e.g. Large / Red"
          value={variant.label || ""}
          onChange={(e) => onChange(index, "label", e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500"
          required
        />
      </td>

      {/* SKU */}
      <td className="p-3">
        <input
          type="text"
          placeholder="e.g. APX-SKU-1"
          value={variant.sku || ""}
          onChange={(e) => onChange(index, "sku", e.target.value.toUpperCase())}
          className="w-full px-3 py-2 text-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500 font-mono"
          required
        />
      </td>

      {/* Price */}
      <td className="p-3">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-sm">{currencySymbol}</span>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={displayPrice}
            onChange={handlePriceChange}
            className="w-full pl-7 pr-3 py-2 text-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500"
            required
          />
        </div>
      </td>

      {/* Compare At Price */}
      <td className="p-3">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-sm">{currencySymbol}</span>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="None"
            value={displayComparePrice}
            onChange={handleComparePriceChange}
            className="w-full pl-7 pr-3 py-2 text-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500"
          />
        </div>
      </td>

      {/* Stock */}
      <td className="p-3">
        <input
          type="number"
          min="0"
          placeholder="0"
          value={variant.stock !== undefined && variant.stock !== null ? String(variant.stock) : ""}
          onChange={(e) => handleNumberChange("stock", e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500"
          required
        />
      </td>

      {/* Actions */}
      <td className="p-3 text-center">
        <button
          type="button"
          disabled={!canRemove}
          onClick={() => onRemove(index)}
          className={`p-2 rounded-lg transition-all duration-200 ${
            canRemove
              ? "text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
              : "text-zinc-300 dark:text-zinc-700 cursor-not-allowed"
          }`}
          title={canRemove ? "Remove Variant" : "At least one variant must remain"}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </td>
    </tr>
  );
};

export default VariantFormRow;
