"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { LayoutGrid, List, RotateCcw } from "lucide-react";
import { AppDispatch, RootState } from "@/store";
import { setProducts, setFilters, clearFilters } from "@/store/catalogSlice";
import { useFilteredProducts } from "@/hooks/useFilteredProducts";
import { useStorefront } from "@/context/StorefrontContext";
import ProductCard from "@/components/ProductCard";
import CatalogFiltersPanel from "@/components/CatalogFiltersPanel";
import { Product } from "@/types/catalog";

interface ShopClientProps {
  initialProducts: Product[];
  initialCategory?: string;
}

export const ShopClient: React.FC<ShopClientProps> = ({
  initialProducts,
  initialCategory,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { viewMode, setViewMode } = useStorefront();
  const { filteredProducts, count } = useFilteredProducts();
  const currentFilters = useSelector((state: RootState) => state.catalog.filters);

  // Hydrate Redux with server products and set category if present in URL
  useEffect(() => {
    dispatch(setProducts(initialProducts));
    dispatch(setFilters({ status: "active" })); // Ensure active only

    if (initialCategory) {
      dispatch(setFilters({ category: initialCategory }));
    }
  }, [initialProducts, initialCategory, dispatch]);

  const handleClearFilters = () => {
    dispatch(clearFilters());
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
      {/* Page Title & View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight">
            Explore All Products
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Showing {count} of {initialProducts.length} items
          </p>
        </div>

        {/* Grid vs List View Mode Toggles */}
        <div className="flex items-center gap-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-1.5 rounded-2xl w-fit self-end sm:self-auto shadow-sm">
          <button
            onClick={() => setViewMode("grid")}
            className={`p-2 rounded-xl transition-all ${
              viewMode === "grid"
                ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                : "text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            }`}
            title="Grid View"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`p-2 rounded-xl transition-all ${
              viewMode === "list"
                ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                : "text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            }`}
            title="List View"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Catalog Filters Panel */}
      <CatalogFiltersPanel mode="storefront" />

      {/* Product Listings Grid/List */}
      {filteredProducts.length > 0 ? (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
              : "flex flex-col gap-6"
          }
        >
          {filteredProducts.map((product) => {
            const lowestPriceVariant = product.variants.reduce((prev, curr) => (prev.price < curr.price ? prev : curr), product.variants[0]);
            const discountPercent = lowestPriceVariant?.compareAtPrice && lowestPriceVariant.compareAtPrice > lowestPriceVariant.price
              ? Math.round((1 - lowestPriceVariant.price / lowestPriceVariant.compareAtPrice) * 100)
              : null;
            const primaryImage = product.imageUrls[0] || "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop&q=60";

            if (viewMode === "list") {
              // Custom list row view for premium feel
              return (
                <Link
                  key={product.id}
                  href={`/shop/${product.slug}`}
                  className="flex flex-col md:flex-row gap-6 p-4 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl hover:shadow-md hover:border-zinc-250 dark:hover:border-zinc-700 transition-all group"
                >
                  <div className="relative w-full md:w-48 aspect-video md:aspect-square rounded-2xl overflow-hidden bg-zinc-50 dark:bg-zinc-950 shrink-0">
                    <img
                      src={primaryImage}
                      alt={product.name}
                      className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                    />
                    {discountPercent && (
                      <span className="absolute bottom-3 left-3 px-2 py-0.5 text-[10px] font-bold text-white bg-rose-500 rounded-md">
                        -{discountPercent}%
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col justify-between flex-1 py-1 gap-2">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{product.brand}</span>
                      <h3 className="font-bold text-zinc-850 dark:text-zinc-100 text-lg group-hover:text-zinc-950 dark:group-hover:text-white transition-colors">{product.name}</h3>
                      <p className="text-zinc-500 dark:text-zinc-400 text-sm line-clamp-2 mt-1">{product.description}</p>
                    </div>

                    <div className="flex items-center justify-between mt-4 md:mt-0">
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-black text-zinc-900 dark:text-zinc-50">
                          {lowestPriceVariant ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(lowestPriceVariant.price / 100) : "N/A"}
                        </span>
                        {lowestPriceVariant?.compareAtPrice && lowestPriceVariant.compareAtPrice > lowestPriceVariant.price && (
                          <span className="text-xs text-zinc-400 line-through">
                            {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(lowestPriceVariant.compareAtPrice / 100)}
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-semibold px-4 py-2 border border-zinc-200 dark:border-zinc-700 rounded-xl group-hover:bg-zinc-900 dark:group-hover:bg-zinc-100 group-hover:text-white dark:group-hover:text-zinc-900 group-hover:border-transparent transition-all">
                        View Product
                      </span>
                    </div>
                  </div>
                </Link>
              );
            }

            return <ProductCard key={product.id} product={product} variant="storefront" />;
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl bg-white dark:bg-zinc-900/20">
          <span className="text-sm font-semibold text-zinc-550 dark:text-zinc-400 mb-1">No products found matching filters</span>
          <button
            onClick={handleClearFilters}
            className="text-xs text-red-500 hover:text-red-600 font-bold transition-all underline"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default ShopClient;
