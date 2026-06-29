"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Search, RotateCcw, SlidersHorizontal } from "lucide-react";
import { RootState, AppDispatch } from "@/store";
import { setFilters, clearFilters } from "@/store/catalogSlice";
import { useFilteredProducts } from "@/hooks/useFilteredProducts";
import { ProductCondition, ProductStatus } from "@/types/catalog";
import { useStorefront } from "@/context/StorefrontContext";

interface CatalogFiltersPanelProps {
  mode: "storefront" | "admin";
  className?: string;
}

export const CatalogFiltersPanel: React.FC<CatalogFiltersPanelProps> = ({
  mode,
  className = "",
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const currentFilters = useSelector((state: RootState) => state.catalog.filters);
  const { categories, brands } = useFilteredProducts();
  const { currency } = useStorefront();

  const EXCHANGE_RATES: Record<string, number> = {
    USD: 1.0,
    EUR: 0.92,
    GBP: 0.79,
    INR: 83.5,
  };
  const rate = EXCHANGE_RATES[currency] || 1.0;
  const currencySymbol = {
    USD: "$",
    EUR: "€",
    GBP: "£",
    INR: "₹",
  }[currency] || "$";

  // Local state for debounced search and prices
  const [localSearch, setLocalSearch] = useState(currentFilters.search);
  const [localMinPrice, setLocalMinPrice] = useState(
    currentFilters.minPrice !== null 
      ? Math.round( (currentFilters.minPrice / 100) * rate ).toString() 
      : ""
  );
  const [localMaxPrice, setLocalMaxPrice] = useState(
    currentFilters.maxPrice !== null 
      ? Math.round( (currentFilters.maxPrice / 100) * rate ).toString() 
      : ""
  );

  // Sync local states if current filters change (e.g. on clear)
  useEffect(() => {
    setLocalSearch(currentFilters.search);
  }, [currentFilters.search]);

  useEffect(() => {
    setLocalMinPrice(
      currentFilters.minPrice !== null 
        ? Math.round( (currentFilters.minPrice / 100) * rate ).toString() 
        : ""
    );
  }, [currentFilters.minPrice, rate]);

  useEffect(() => {
    setLocalMaxPrice(
      currentFilters.maxPrice !== null 
        ? Math.round( (currentFilters.maxPrice / 100) * rate ).toString() 
        : ""
    );
  }, [currentFilters.maxPrice, rate]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch !== currentFilters.search) {
        dispatch(setFilters({ search: localSearch }));
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [localSearch, dispatch, currentFilters.search]);

  // Active filter count
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (currentFilters.search) count++;
    if (currentFilters.category) count++;
    if (currentFilters.brand) count++;
    if (currentFilters.condition !== "all") count++;
    if (currentFilters.minPrice !== null) count++;
    if (currentFilters.maxPrice !== null) count++;

    if (mode === "admin") {
      if (currentFilters.status !== "all") count++;
      if (currentFilters.featured !== null) count++;
    }
    return count;
  }, [currentFilters, mode]);

  const handleMinPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLocalMinPrice(val);
    if (val === "") {
      dispatch(setFilters({ minPrice: null }));
    } else {
      const enteredVal = parseFloat(val);
      const centsInUsd = Math.round( (enteredVal / rate) * 100 );
      dispatch(setFilters({ minPrice: isNaN(centsInUsd) ? null : centsInUsd }));
    }
  };

  const handleMaxPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLocalMaxPrice(val);
    if (val === "") {
      dispatch(setFilters({ maxPrice: null }));
    } else {
      const enteredVal = parseFloat(val);
      const centsInUsd = Math.round( (enteredVal / rate) * 100 );
      dispatch(setFilters({ maxPrice: isNaN(centsInUsd) ? null : centsInUsd }));
    }
  };

  const handleClear = () => {
    dispatch(clearFilters());
    setLocalSearch("");
    setLocalMinPrice("");
    setLocalMaxPrice("");
  };

  return (
    <div className={`p-5 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl shadow-sm ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center gap-2 font-semibold text-zinc-800 dark:text-zinc-200">
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filters</span>
          {activeFiltersCount > 0 && (
            <span className="flex items-center justify-center w-5 h-5 text-xs text-white bg-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 rounded-full font-bold">
              {activeFiltersCount}
            </span>
          )}
        </div>
        {activeFiltersCount > 0 && (
          <button
            onClick={handleClear}
            className="flex items-center gap-1 text-xs font-semibold text-red-500 hover:text-red-600 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {/* Grid of Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Search */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Search Products</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search by name or brand..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm bg-zinc-50 border border-zinc-250 dark:border-zinc-700 dark:bg-zinc-800/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500 dark:text-zinc-200"
            />
          </div>
        </div>

        {/* Category */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Category</label>
          <select
            value={currentFilters.category}
            onChange={(e) => dispatch(setFilters({ category: e.target.value }))}
            className="w-full px-3 py-2 text-sm bg-zinc-50 border border-zinc-250 dark:border-zinc-700 dark:bg-zinc-800/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500 dark:text-zinc-200"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Brand */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Brand</label>
          <select
            value={currentFilters.brand}
            onChange={(e) => dispatch(setFilters({ brand: e.target.value }))}
            className="w-full px-3 py-2 text-sm bg-zinc-50 border border-zinc-250 dark:border-zinc-700 dark:bg-zinc-800/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500 dark:text-zinc-200"
          >
            <option value="">All Brands</option>
            {brands.map((br) => (
              <option key={br} value={br}>
                {br}
              </option>
            ))}
          </select>
        </div>

        {/* Price Range */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Price Range ({currency})</label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400 text-xs">{currencySymbol}</span>
              <input
                type="number"
                placeholder="Min"
                value={localMinPrice}
                onChange={handleMinPriceChange}
                className="w-full pl-6 pr-2 py-2 text-sm bg-zinc-50 border border-zinc-250 dark:border-zinc-700 dark:bg-zinc-800/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500 dark:text-zinc-200"
              />
            </div>
            <span className="text-zinc-400 text-xs">to</span>
            <div className="relative flex-1">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400 text-xs">{currencySymbol}</span>
              <input
                type="number"
                placeholder="Max"
                value={localMaxPrice}
                onChange={handleMaxPriceChange}
                className="w-full pl-6 pr-2 py-2 text-sm bg-zinc-50 border border-zinc-250 dark:border-zinc-700 dark:bg-zinc-800/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500 dark:text-zinc-200"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
        {/* Condition Filter */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Condition</label>
          <div className="flex flex-wrap gap-4 items-center h-full">
            {(["all", "new", "refurbished", "used"] as const).map((cond) => (
              <label key={cond} className="inline-flex items-center text-sm text-zinc-700 dark:text-zinc-300 cursor-pointer capitalize">
                <input
                  type="radio"
                  name="condition"
                  value={cond}
                  checked={currentFilters.condition === cond}
                  onChange={() => dispatch(setFilters({ condition: cond }))}
                  className="mr-1.5 h-4 w-4 text-zinc-900 border-zinc-300 focus:ring-zinc-500 dark:bg-zinc-850 dark:border-zinc-650"
                />
                <span>{cond}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Admin Specific Filters */}
        {mode === "admin" && (
          <div className="grid grid-cols-2 gap-4">
            {/* Status */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Product Status</label>
              <select
                value={currentFilters.status}
                onChange={(e) => dispatch(setFilters({ status: e.target.value as ProductStatus | "all" }))}
                className="w-full px-3 py-2 text-sm bg-zinc-50 border border-zinc-250 dark:border-zinc-700 dark:bg-zinc-800/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500 dark:text-zinc-200"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="discontinued">Discontinued</option>
              </select>
            </div>

            {/* Featured */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Featured</label>
              <select
                value={currentFilters.featured === null ? "all" : String(currentFilters.featured)}
                onChange={(e) => {
                  const val = e.target.value;
                  const featured = val === "all" ? null : val === "true";
                  dispatch(setFilters({ featured }));
                }}
                className="w-full px-3 py-2 text-sm bg-zinc-50 border border-zinc-250 dark:border-zinc-700 dark:bg-zinc-800/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500 dark:text-zinc-200"
              >
                <option value="all">All Products</option>
                <option value="true">Featured Only</option>
                <option value="false">Non-Featured Only</option>
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CatalogFiltersPanel;
