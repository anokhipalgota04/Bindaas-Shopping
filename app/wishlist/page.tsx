"use client";

import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Heart, ShoppingBag, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { RootState, AppDispatch } from "@/store";
import { fetchProducts } from "@/store/catalogSlice";
import { useStorefront } from "@/context/StorefrontContext";
import ProductCard from "@/components/ProductCard";

export default function WishlistPage() {
  const dispatch = useDispatch<AppDispatch>();
  const products = useSelector((state: RootState) => state.catalog.products);
  const productsStatus = useSelector((state: RootState) => state.catalog.status);
  const { wishlist } = useStorefront();

  // Load products if not already loaded, to ensure we can map names/images
  useEffect(() => {
    if (products.length === 0 && productsStatus === "idle") {
      dispatch(fetchProducts({ status: "active" }));
    }
  }, [products.length, productsStatus, dispatch]);

  // Filter products by wishlisted IDs
  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id) && p.status === "active");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1 text-sm font-semibold text-zinc-550 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Continue Shopping</span>
        </Link>
        <div className="flex items-center gap-2.5 mt-2">
          <Heart className="w-8 h-8 text-rose-500 fill-rose-500" />
          <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
            My Wishlist
          </h1>
          <span className="px-2.5 py-0.5 text-xs font-bold bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300 rounded-lg">
            {wishlistedProducts.length} {wishlistedProducts.length === 1 ? "item" : "items"}
          </span>
        </div>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Your saved items are kept safe in your browser preferences.
        </p>
      </div>

      {/* Grid List */}
      {wishlistedProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {wishlistedProducts.map((product) => (
            <ProductCard key={product.id} product={product} variant="storefront" />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl bg-white dark:bg-zinc-900/10 text-center max-w-md mx-auto w-full gap-4">
          <div className="p-4 bg-rose-50 dark:bg-rose-950/20 text-rose-500 rounded-full border border-rose-100 dark:border-rose-900/30">
            <Heart className="w-10 h-10" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Your wishlist is empty</h2>
            <p className="text-xs text-zinc-550 dark:text-zinc-450 mt-1 max-w-[280px] mx-auto">
              Browse the catalog and tap the heart icon on products you like to save them here.
            </p>
          </div>
          <Link
            href="/shop"
            className="flex items-center gap-1.5 px-6 py-2.5 bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 font-semibold text-sm rounded-xl transition-all shadow-md active:scale-95 mt-2"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Browse Products</span>
          </Link>
        </div>
      )}
    </div>
  );
}
