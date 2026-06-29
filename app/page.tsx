import React from "react";
import Link from "next/link";
import { ArrowRight, ShieldAlert, Sparkles, Laptop, Smartphone, Headphones, Armchair, Keyboard } from "lucide-react";
import { db } from "@/lib/db";
import ProductCard from "@/components/ProductCard";
import StorefrontHydration from "@/components/StorefrontHydration";

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

const CATEGORY_ICONS: Record<string, any> = {
  laptops: Laptop,
  wearables: Smartphone,
  audio: Headphones,
  furniture: Armchair,
  peripherals: Keyboard,
};

export default async function Page({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
  const error = resolvedSearchParams.error;

  // Retrieve products directly via Server Component database access
  const allProducts = db.getProducts();
  const activeProducts = allProducts.filter((p) => p.status === "active");
  const featuredProducts = activeProducts.filter((p) => p.featured).slice(0, 3);

  // Extract categories
  const categories = Array.from(new Set(activeProducts.map((p) => p.category).filter(Boolean)));

  return (
    <div className="flex-1 flex flex-col pb-16">
      {/* Hydrate Redux Store with active products */}
      <StorefrontHydration products={activeProducts} />

      {/* Access Denied Warning Toast */}
      {error === "admin_only" && (
        <div className="bg-rose-500/10 border-b border-rose-500/30 text-rose-600 dark:text-rose-450 dark:bg-rose-950/20 py-3.5 px-4 text-center text-sm font-semibold flex items-center justify-center gap-2">
          <ShieldAlert className="w-4 h-4 animate-bounce" />
          <span>Access Denied: You must do Admin Login</span>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-zinc-100 to-zinc-50 dark:from-zinc-900/40 dark:to-zinc-950 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col gap-10">
          <div className="max-w-2xl flex flex-col gap-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 rounded-full w-fit">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Curated Innovation</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight leading-tight">
              Hardware designed for <br />
              <span className="bg-gradient-to-r from-zinc-700 via-zinc-900 to-zinc-650 dark:from-zinc-200 dark:via-zinc-100 dark:to-zinc-400 bg-clip-text text-transparent">
                the modern workspace
              </span>
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400 text-base leading-relaxed">
              Explore our premium collection of ultralight laptops, advanced wearable health trackers, and posture-supporting ergonomic tools.
            </p>
          </div>

          {/* Featured Cards */}
          {featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredProducts.map((product) => (
                <div key={product.id} className="relative group">
                  <ProductCard product={product} variant="storefront" />
                  <div className="absolute top-4 left-4 pointer-events-none z-10">
                    <span className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-zinc-900 bg-white/95 rounded-lg shadow-md border border-zinc-100 dark:bg-zinc-900/90 dark:text-zinc-200 dark:border-zinc-800 uppercase tracking-widest">
                      <Sparkles className="w-3 h-3 text-amber-500 fill-amber-500" />
                      Featured
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-zinc-400">No featured products found.</div>
          )}
        </div>
      </section>

      {/* Category Strip */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-12">
        <h2 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-4">
          Browse by Category
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/shop"
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white border border-zinc-200 hover:border-zinc-300 dark:bg-zinc-900 dark:border-zinc-850 dark:hover:border-zinc-700 font-semibold text-sm transition-all"
          >
            <span>All Products</span>
            <ArrowRight className="w-4 h-4 text-zinc-400" />
          </Link>
          {categories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.toLowerCase()] || Sparkles;
            return (
              <Link
                key={cat}
                href={`/shop?category=${encodeURIComponent(cat)}`}
                className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white border border-zinc-200 hover:border-zinc-300 dark:bg-zinc-900 dark:border-zinc-850 dark:hover:border-zinc-700 font-semibold text-sm transition-all capitalize"
              >
                <Icon className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                <span>{cat}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Shop All Section */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-16 flex flex-col gap-6">
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-850 pb-4">
          <h2 className="text-2xl font-bold text-zinc-850 dark:text-zinc-100">
            Shop All Catalog
          </h2>
          <Link
            href="/shop"
            className="flex items-center gap-1.5 text-sm font-semibold text-zinc-650 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors"
          >
            <span>View Full Shop</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {activeProducts.map((product) => (
            <ProductCard key={product.id} product={product} variant="storefront" />
          ))}
        </div>
      </section>
    </div>
  );
}
