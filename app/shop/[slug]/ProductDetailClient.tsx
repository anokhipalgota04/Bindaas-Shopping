"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Heart, ArrowLeft, MessageSquare, CheckCircle, Sparkles } from "lucide-react";
import Link from "next/link";
import { Product, Review } from "@/types/catalog";
import { AppDispatch, RootState } from "@/store";
import { fetchReviews, submitReview } from "@/store/reviewSlice";
import { useStorefront } from "@/context/StorefrontContext";
import StarRating from "@/components/StarRating";
import ProductVariantSelector from "@/components/ProductVariantSelector";

interface ProductDetailClientProps {
  product: Product;
}

export const ProductDetailClient: React.FC<ProductDetailClientProps> = ({ product }) => {
  const dispatch = useDispatch<AppDispatch>();
  const reviews = useSelector((state: RootState) => state.reviews.reviews);
  const productReviews = useMemo(() => {
    return reviews.filter((r) => r.productId === product.id);
  }, [reviews, product.id]);
  const reviewsStatus = useSelector((state: RootState) => state.reviews.status);
  const { formatPrice, isWishlisted, addToWishlist, removeFromWishlist } = useStorefront();

  // State for variant selection & review form
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0]?.id || "");
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Review Form state
  const [reviewerName, setReviewerName] = useState("");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [formError, setFormError] = useState("");

  // Fetch reviews on mount
  useEffect(() => {
    dispatch(fetchReviews(product.id));
  }, [product.id, dispatch]);

  const selectedVariant = useMemo(() => {
    return product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  }, [selectedVariantId, product.variants]);

  // Wishlist check
  const favorited = isWishlisted(product.id);
  const handleWishlistToggle = () => {
    if (favorited) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product.id);
    }
  };

  // Savings calculation
  const discountInfo = useMemo(() => {
    if (!selectedVariant) return null;
    const { price, compareAtPrice } = selectedVariant;
    if (compareAtPrice && compareAtPrice > price) {
      return {
        percent: Math.round((1 - price / compareAtPrice) * 100),
        savings: compareAtPrice - price,
      };
    }
    return null;
  }, [selectedVariant]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitSuccess(false);

    if (!reviewerName.trim()) {
      setFormError("Please enter your name.");
      return;
    }
    if (!title.trim()) {
      setFormError("Please enter a review title.");
      return;
    }
    if (!body.trim()) {
      setFormError("Please write some review feedback.");
      return;
    }

    try {
      const resultAction = await dispatch(
        submitReview({
          productId: product.id,
          reviewerName,
          rating,
          title,
          body,
        })
      );

      if (submitReview.fulfilled.match(resultAction)) {
        setSubmitSuccess(true);
        // Clear form
        setReviewerName("");
        setRating(5);
        setTitle("");
        setBody("");
        // Refresh reviews list
        dispatch(fetchReviews(product.id));
      } else {
        setFormError(resultAction.payload as string || "Failed to submit review.");
      }
    } catch (err) {
      setFormError((err as Error).message || "Failed to submit review.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-12">
      {/* Back button */}
      <div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-550 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Catalog</span>
        </Link>
      </div>

      {/* Main product info section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
        {/* Left Column: Image Gallery */}
        <div className="flex flex-col gap-4">
          <div className="relative aspect-square w-full bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm">
            <img
              src={product.imageUrls[activeImageIndex] || "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop&q=60"}
              alt={product.name}
              className="object-cover w-full h-full"
            />
            {discountInfo && (
              <span className="absolute bottom-4 left-4 px-3 py-1 text-xs font-bold text-white bg-gradient-to-r from-rose-500 to-pink-500 rounded-lg shadow-lg">
                Save {discountInfo.percent}%
              </span>
            )}
          </div>
          {/* Thumbnails */}
          {product.imageUrls.length > 1 && (
            <div className="flex gap-3">
              {product.imageUrls.map((url, i) => (
                <button
                  key={`thumb-${i}`}
                  onClick={() => setActiveImageIndex(i)}
                  className={`relative w-20 aspect-square rounded-xl overflow-hidden border-2 bg-zinc-50 dark:bg-zinc-900 transition-all
                    ${activeImageIndex === i ? "border-zinc-900 dark:border-white shadow-sm" : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-350"}
                  `}
                >
                  <img src={url} alt={`${product.name} thumbnail ${i}`} className="object-cover w-full h-full" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Details & Actions */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            {/* Brand */}
            <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
              {product.brand}
            </span>
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
                {product.name}
              </h1>

              {/* Wishlist button */}
              <button
                onClick={handleWishlistToggle}
                className={`p-3 rounded-full border shadow-sm transition-all duration-300 hover:scale-105 active:scale-95
                  ${
                    favorited
                      ? "bg-rose-500 border-rose-600 text-white hover:bg-rose-600"
                      : "bg-white border-zinc-200 text-zinc-500 hover:text-rose-500 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-400"
                  }
                `}
                title={favorited ? "Remove from Wishlist" : "Add to Wishlist"}
              >
                <Heart className={`w-5 h-5 ${favorited ? "fill-current" : ""}`} />
              </button>
            </div>

            {/* Condition & Rating Summary */}
            <div className="flex items-center gap-4 mt-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 bg-zinc-100 text-zinc-800 dark:bg-zinc-850 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-750 rounded-lg capitalize">
                Condition: {product.condition}
              </span>
              <div className="flex items-center gap-1">
                <StarRating rating={productReviews.length > 0 ? productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length : 0} />
                <span className="text-xs text-zinc-400 font-medium">({productReviews.length} reviews)</span>
              </div>
            </div>
          </div>

          <div className="border-t border-b border-zinc-150 dark:border-zinc-800 py-5 flex flex-col gap-2">
            {/* Price */}
            <span className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">Current Option Price</span>
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black text-zinc-950 dark:text-white">
                {selectedVariant ? formatPrice(selectedVariant.price) : "N/A"}
              </span>
              {discountInfo && selectedVariant.compareAtPrice && (
                <span className="text-sm text-zinc-400 line-through">
                  {formatPrice(selectedVariant.compareAtPrice)}
                </span>
              )}
            </div>
            {selectedVariant && selectedVariant.stock === 0 && (
              <span className="text-xs text-red-500 font-bold mt-1">Currently Out of Stock</span>
            )}
          </div>

          {/* Product Description */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
              Description
            </span>
            <p className="text-zinc-650 dark:text-zinc-300 text-sm leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Variant Selector */}
          {product.variants.length > 0 && (
            <ProductVariantSelector
              variants={product.variants}
              selectedVariantId={selectedVariantId}
              onSelect={setSelectedVariantId}
            />
          )}
        </div>
      </div>

      {/* Reviews & Submission Form Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 pt-10 border-t border-zinc-200 dark:border-zinc-850">
        {/* Left 2 Columns: Reviews List */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="flex items-center gap-2 border-b border-zinc-150 dark:border-zinc-800 pb-3">
            <MessageSquare className="w-5 h-5 text-zinc-500" />
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Customer Reviews</h2>
          </div>

          {productReviews.length > 0 ? (
            <div className="flex flex-col gap-6 divide-y divide-zinc-100 dark:divide-zinc-800">
              {productReviews.map((review) => (
                <div key={review.id} className="flex flex-col gap-2.5 pt-6 first:pt-0">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex flex-col">
                      <span className="font-bold text-zinc-850 dark:text-zinc-100 text-sm">{review.reviewerName}</span>
                      <span className="text-[10px] text-zinc-400">
                        {new Date(review.createdAt).toLocaleDateString(undefined, { dateStyle: "medium" })}
                      </span>
                    </div>

                    {/* Verified/Unverified Rating Badge */}
                    <div className="flex items-center gap-2">
                      {review.verified ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold border border-emerald-100 dark:border-emerald-900/30">
                          <CheckCircle className="w-3.5 h-3.5" />
                          Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-550 dark:text-zinc-400 text-[10px] font-medium border border-zinc-200 dark:border-zinc-750">
                          Reviewer
                        </span>
                      )}
                      <StarRating rating={review.rating} size="sm" />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <h4 className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">{review.title}</h4>
                    <p className="text-zinc-650 dark:text-zinc-350 text-sm leading-relaxed">{review.body}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-zinc-450 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl bg-zinc-50/30">
              No reviews yet. Be the first to share your experience!
            </div>
          )}
        </div>

        {/* Right 1 Column: Write a Review Form */}
        <div className="flex flex-col gap-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-6 rounded-3xl shadow-sm flex flex-col gap-4">
            <h3 className="font-bold text-zinc-900 dark:text-white text-lg">Write a Review</h3>

            {submitSuccess && (
              <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-250 dark:border-emerald-900/30 p-3.5 rounded-xl text-emerald-700 dark:text-emerald-400 text-xs font-semibold flex items-start gap-2">
                <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Thank you! Your review was submitted successfully. Since it needs verification, it is currently tagged as a standard Reviewer.</span>
              </div>
            )}

            {formError && (
              <div className="bg-red-50 dark:bg-red-950/20 border border-red-250 dark:border-red-900/30 p-3.5 rounded-xl text-red-750 dark:text-red-400 text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleReviewSubmit} className="flex flex-col gap-4">
              {/* Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Your Name</label>
                <input
                  type="text"
                  placeholder="e.g. David K."
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  className="w-full px-3 py-2 text-sm text-black bg-zinc-50 border border-zinc-250 dark:border-zinc-700 dark:bg-zinc-850 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500"
                  required
                />
              </div>

              {/* Interactive Rating */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Rating</label>
                <StarRating rating={rating} interactive onRate={setRating} size="lg" className="py-1" />
              </div>

              {/* Title */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Review Title</label>
                <input
                  type="text"
                  placeholder="e.g. Highly Recommended"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-black px-3 py-2 text-sm bg-zinc-50 border border-zinc-250 dark:border-zinc-700 dark:bg-zinc-850 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500"
                  required
                />
              </div>

              {/* Body */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Review Body</label>
                <textarea
                  placeholder="e.g. The sound quality is amazing, active noise cancelling works really well..."
                  rows={4}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full text-black px-3 py-2 text-sm bg-zinc-50 border border-zinc-250 dark:border-zinc-700 dark:bg-zinc-850 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500 resize-none"
                  required
                ></textarea>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-2.5 bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 font-semibold text-sm rounded-xl transition-all shadow-md active:scale-98 mt-2"
              >
                Submit Review
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailClient;
