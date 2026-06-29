import React from "react";
import { LayoutDashboard, ShieldCheck, Tag, ShoppingBag, DollarSign, Award, Layers } from "lucide-react";
import { db } from "@/lib/db";
import StarRating from "@/components/StarRating";
import MeanPriceText from "@/components/admin/MeanPriceText";

export default async function Page() {
  const products = db.getProducts();
  // Safe review fetch:
  const allReviews = products.flatMap(p => db.getReviews(p.id));

  // Counts
  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.status === "active").length;
  const draftProducts = products.filter((p) => p.status === "draft").length;
  const featuredProducts = products.filter((p) => p.featured).length;

  // Variants count & prices
  let totalVariants = 0;
  let totalPriceSum = 0;
  products.forEach((p) => {
    totalVariants += p.variants.length;
    p.variants.forEach((v) => {
      totalPriceSum += v.price;
    });
  });
  const averagePriceCents = totalVariants > 0 ? totalPriceSum / totalVariants : 0;

  // Group by category
  const byCategory: Record<string, number> = {};
  products.forEach((p) => {
    const cat = p.category || "Uncategorized";
    byCategory[cat] = (byCategory[cat] || 0) + 1;
  });

  // Calculate average rating per product to find top rated
  const productRatingMap: Record<string, { sum: number; count: number }> = {};
  allReviews.forEach((review) => {
    if (!productRatingMap[review.productId]) {
      productRatingMap[review.productId] = { sum: 0, count: 0 };
    }
    productRatingMap[review.productId].sum += review.rating;
    productRatingMap[review.productId].count += 1;
  });

  const productsWithRatings = products
    .map((product) => {
      const stats = productRatingMap[product.id];
      const averageRating = stats && stats.count > 0 ? stats.sum / stats.count : 0;
      const reviewCount = stats ? stats.count : 0;
      return { product, averageRating, reviewCount };
    })
    .filter((item) => item.reviewCount > 0);

  const topRatedProducts = [...productsWithRatings]
    .sort((a, b) => b.averageRating - a.averageRating)
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight flex items-center gap-2">
          <LayoutDashboard className="w-8 h-8" />
          <span>Dashboard Overview</span>
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Catalog analytics and aggregate metrics.
        </p>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Products */}
        <div className="bg-white dark:bg-zinc-900 p-6 border border-zinc-150 dark:border-zinc-800 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Total Products</span>
            <span className="text-3xl font-black text-zinc-900 dark:text-white">{totalProducts}</span>
          </div>
          <div className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl text-zinc-700 dark:text-zinc-350">
            <ShoppingBag className="w-5 h-5" />
          </div>
        </div>

        {/* Active vs Draft */}
        <div className="bg-white dark:bg-zinc-900 p-6 border border-zinc-150 dark:border-zinc-800 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Active / Draft</span>
            <span className="text-3xl font-black text-zinc-900 dark:text-white">
              {activeProducts} <span className="text-sm font-medium text-zinc-450 dark:text-zinc-500">/ {draftProducts}</span>
            </span>
          </div>
          <div className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl text-zinc-700 dark:text-zinc-350">
            <Tag className="w-5 h-5" />
          </div>
        </div>

        {/* Total Variants */}
        <div className="bg-white dark:bg-zinc-900 p-6 border border-zinc-150 dark:border-zinc-800 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Total SKUs</span>
            <span className="text-3xl font-black text-zinc-900 dark:text-white">{totalVariants}</span>
          </div>
          <div className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl text-zinc-700 dark:text-zinc-350">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        {/* Average Price */}
        <div className="bg-white dark:bg-zinc-900 p-6 border border-zinc-150 dark:border-zinc-800 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Mean SKU Price</span>
            <span className="text-2xl font-black text-zinc-900 dark:text-white">
              <MeanPriceText cents={Math.round(averagePriceCents)} />
            </span>
          </div>
          <div className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl text-zinc-700 dark:text-zinc-350">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Category Breakdown list */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-6 rounded-2xl shadow-sm flex flex-col gap-4">
          <h2 className="font-bold text-zinc-900 dark:text-white text-lg">Category Distribution</h2>
          <div className="flex flex-col gap-4 mt-2">
            {Object.entries(byCategory).map(([cat, val]) => {
              const percentage = totalProducts > 0 ? (val / totalProducts) * 100 : 0;
              return (
                <div key={cat} className="flex flex-col gap-1">
                  <div className="flex justify-between items-center text-xs font-semibold text-zinc-650 dark:text-zinc-350">
                    <span className="capitalize">{cat}</span>
                    <span>{val} ({Math.round(percentage)}%)</span>
                  </div>
                  <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-zinc-900 dark:bg-white h-full rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
            {Object.keys(byCategory).length === 0 && (
              <div className="text-center py-8 text-zinc-450 text-xs">No products in inventory.</div>
            )}
          </div>
        </div>

        {/* Top Rated Products table */}
        <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-6 rounded-2xl shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-zinc-900 dark:text-white text-lg flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <span>Top Rated Products</span>
            </h2>
            <span className="text-xs text-zinc-450">Top 5 by Review Rating</span>
          </div>

          <div className="overflow-x-auto mt-2">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 font-bold text-xs uppercase tracking-wider">
                  <th className="py-2.5">Product</th>
                  <th className="py-2.5">Category</th>
                  <th className="py-2.5 text-center">Reviews</th>
                  <th className="py-2.5 text-right">Avg Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {topRatedProducts.map(({ product, averageRating, reviewCount }) => (
                  <tr key={product.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20 transition-colors">
                    <td className="py-3 font-semibold text-zinc-850 dark:text-zinc-100">
                      {product.name}
                    </td>
                    <td className="py-3 text-zinc-500 dark:text-zinc-400 capitalize">
                      {product.category}
                    </td>
                    <td className="py-3 text-center font-medium text-zinc-650 dark:text-zinc-350">
                      {reviewCount}
                    </td>
                    <td className="py-3">
                      <div className="flex items-center justify-end gap-1.5 font-bold text-zinc-900 dark:text-white">
                        <span>{averageRating.toFixed(1)}</span>
                        <StarRating rating={averageRating} size="sm" />
                      </div>
                    </td>
                  </tr>
                ))}
                {topRatedProducts.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center py-8 text-zinc-450 text-xs">
                      No products have reviews yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
