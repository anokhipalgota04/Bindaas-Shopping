"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useSelector, useDispatch } from "react-redux";
import { Heart, Edit3, Trash2, Star, CheckCircle } from "lucide-react";
import { Product } from "@/types/catalog";
import { useStorefront } from "@/context/StorefrontContext";
import { RootState, AppDispatch } from "@/store";
import { editProduct } from "@/store/catalogSlice";
import { StarRating } from "./StarRating";

interface ProductCardProps {
  product: Product;
  variant: "storefront" | "admin";
  onEdit?: (product: Product) => void;
  onDelete?: (id: string) => void;
  className?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  variant,
  onEdit,
  onDelete,
  className = "",
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const reviews = useSelector((state: RootState) => state.reviews.reviews);
  const { formatPrice, isWishlisted, addToWishlist, removeFromWishlist } = useStorefront();

  // Find reviews for this product
  const productReviews = useMemo(() => {
    return reviews.filter((r) => r.productId === product.id);
  }, [reviews, product.id]);

  // Compute average rating
  const averageRating = useMemo(() => {
    if (productReviews.length === 0) return 0;
    const sum = productReviews.reduce((acc, curr) => acc + curr.rating, 0);
    return parseFloat((sum / productReviews.length).toFixed(1));
  }, [productReviews]);

  // Find variant with the lowest price
  const lowestPriceVariant = useMemo(() => {
    if (!product.variants || product.variants.length === 0) return null;
    return product.variants.reduce((prev, curr) => (prev.price < curr.price ? prev : curr), product.variants[0]);
  }, [product.variants]);

  // Calculate discount percentage
  const discountInfo = useMemo(() => {
    if (!lowestPriceVariant) return null;
    const { price, compareAtPrice } = lowestPriceVariant;
    if (compareAtPrice && compareAtPrice > price) {
      const discountPercent = Math.round((1 - price / compareAtPrice) * 100);
      return { discountPercent, savings: compareAtPrice - price };
    }
    return null;
  }, [lowestPriceVariant]);

  // Wishlist actions
  const favorited = isWishlisted(product.id);
  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (favorited) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product.id);
    }
  };

  // Toggle featured status (admin option)
  const handleFeaturedToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(editProduct({ id: product.id, data: { featured: e.target.checked } }));
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onEdit) onEdit(product);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onDelete) onDelete(product.id);
  };

  // Get status color coding
  const statusColor = {
    active: "bg-emerald-50 text-emerald-700 border-emerald-250 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30",
    draft: "bg-amber-50 text-amber-700 border-amber-250 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30",
    discontinued: "bg-rose-50 text-rose-700 border-rose-250 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30",
  }[product.status];

  const primaryImage = product.imageUrls[0] || "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop&q=60";

  if (variant === "storefront") {
    return (
      <Link href={`/shop/${product.slug}`} className={`group flex flex-col h-full bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl overflow-hidden hover:shadow-xl hover:border-zinc-250 dark:hover:border-zinc-700 transition-all duration-300 ${className}`}>
        {/* Product Image Area */}
        <div className="relative aspect-square w-full bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
          <img
            src={primaryImage}
            alt={product.name}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />

          {/* Heart/Wishlist Button */}
          <button
            type="button"
            onClick={handleWishlistToggle}
            className={`absolute top-4 right-4 p-2.5 rounded-full border shadow-sm backdrop-blur-md transition-all duration-300 hover:scale-110 active:scale-90 z-10
              ${
                favorited
                  ? "bg-rose-500 border-rose-600 text-white hover:bg-rose-600"
                  : "bg-white/90 border-zinc-200 text-zinc-600 hover:text-rose-500 dark:bg-zinc-900/90 dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-rose-400"
              }
            `}
          >
            <Heart className={`w-4 h-4 ${favorited ? "fill-current" : ""}`} />
          </button>

          {/* Discount Badge */}
          {discountInfo && (
            <span className="absolute bottom-4 left-4 px-2.5 py-1 text-xs font-bold text-white bg-gradient-to-r from-rose-500 to-pink-500 rounded-lg shadow-lg z-10">
              Save {discountInfo.discountPercent}%
            </span>
          )}

          {/* Condition Badge (if Refurbished / Used) */}
          {product.condition !== "new" && (
            <span className="absolute top-4 left-4 px-2.5 py-1 text-xs font-semibold text-zinc-800 bg-white/90 border border-zinc-200 rounded-lg backdrop-blur-md dark:text-zinc-200 dark:bg-zinc-900/90 dark:border-zinc-800 z-10 capitalize">
              {product.condition}
            </span>
          )}
        </div>

        {/* Content Area */}
        <div className="flex flex-col flex-1 p-5 gap-3">
          {/* Brand */}
          <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
            {product.brand}
          </span>

          {/* Name */}
          <h3 className="font-semibold text-zinc-800 dark:text-zinc-150 line-clamp-1 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">
            {product.name}
          </h3>

          {/* Star Rating */}
          <div className="flex items-center gap-1">
            <StarRating rating={averageRating} size="sm" />
            <span className="text-xs text-zinc-400 dark:text-zinc-500 font-medium ml-0.5">
              ({productReviews.length})
            </span>
          </div>

          {/* Price & Cart CTA */}
          <div className="flex items-center justify-between mt-auto pt-2">
            <div className="flex flex-col">
              <span className="text-xs text-zinc-400 dark:text-zinc-500">From</span>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                  {lowestPriceVariant ? formatPrice(lowestPriceVariant.price) : "N/A"}
                </span>
                {discountInfo && lowestPriceVariant?.compareAtPrice && (
                  <span className="text-xs text-zinc-400 line-through">
                    {formatPrice(lowestPriceVariant.compareAtPrice)}
                  </span>
                )}
              </div>
            </div>

            <span className="text-xs font-semibold px-3 py-1.5 border border-zinc-200 dark:border-zinc-700 rounded-xl group-hover:bg-zinc-900 dark:group-hover:bg-zinc-100 group-hover:text-white dark:group-hover:text-zinc-900 group-hover:border-transparent transition-all duration-300">
              View Detail
            </span>
          </div>
        </div>
      </Link>
    );
  }

  // ADMIN LAYOUT CARD
  return (
    <div className={`group flex flex-col h-full bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-2xl overflow-hidden hover:shadow-md transition-all ${className}`}>
      {/* Header Info / Image */}
      <div className="relative aspect-video w-full bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
        <img
          src={primaryImage}
          alt={product.name}
          className="object-cover w-full h-full"
        />

        {/* Status Badge */}
        <span className={`absolute top-3 left-3 px-2.5 py-0.5 text-xs font-semibold rounded-full border capitalize ${statusColor}`}>
          {product.status}
        </span>
      </div>

      <div className="flex flex-col flex-1 p-4 gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-xs text-zinc-400 dark:text-zinc-500 font-mono uppercase tracking-wider">{product.brand}</span>
            <h4 className="font-semibold text-zinc-800 dark:text-zinc-200 line-clamp-1">{product.name}</h4>
          </div>
        </div>

        {/* Variants details */}
        <div className="flex justify-between items-center text-xs text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-800/40 p-2 rounded-lg">
          <span>{product.variants.length} variant(s)</span>
          <span className="font-semibold text-zinc-700 dark:text-zinc-300">
            Min: {lowestPriceVariant ? formatPrice(lowestPriceVariant.price) : "N/A"}
          </span>
        </div>

        {/* Admin Controls */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-zinc-100 dark:border-zinc-800">
          {/* Featured Toggle Checkbox */}
          <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={product.featured}
              onChange={handleFeaturedToggle}
              className="rounded border-zinc-300 text-zinc-900 focus:ring-zinc-500 dark:bg-zinc-800 dark:border-zinc-700 h-4 w-4"
            />
            <span>Featured</span>
          </label>

          {/* Edit/Delete Button Group */}
          <div className="flex items-center gap-1">
            {onEdit && (
              <button
                type="button"
                onClick={handleEditClick}
                className="p-1.5 text-zinc-650 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-850 rounded-lg transition-all"
                title="Edit Product"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={handleDeleteClick}
                className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 dark:hover:text-red-400 rounded-lg transition-all"
                title="Delete Product"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
