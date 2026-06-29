import { useMemo } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/store";
import { CatalogStats, Product } from "@/types/catalog";

export const useCatalogStats = (): CatalogStats => {
  const products = useSelector((state: RootState) => state.catalog.products);
  const reviews = useSelector((state: RootState) => state.reviews.reviews);

  return useMemo(() => {
    const totalProducts = products.length;
    const activeProducts = products.filter((p) => p.status === "active").length;
    const draftProducts = products.filter((p) => p.status === "draft").length;
    const featuredProducts = products.filter((p) => p.featured).length;

    // Calculate total variants and variant price stats
    let totalVariants = 0;
    let totalPriceSum = 0;

    products.forEach((product) => {
      totalVariants += product.variants.length;
      product.variants.forEach((v) => {
        totalPriceSum += v.price;
      });
    });

    const averagePrice = totalVariants > 0 ? Math.round(totalPriceSum / totalVariants) : 0;

    // Group by category
    const byCategory: Record<string, number> = {};
    products.forEach((product) => {
      const cat = product.category || "Uncategorized";
      byCategory[cat] = (byCategory[cat] || 0) + 1;
    });

    // Calculate average rating per product
    // Map productId -> { sum: number, count: number }
    const productRatingMap: Record<string, { sum: number; count: number }> = {};
    reviews.forEach((review) => {
      if (!productRatingMap[review.productId]) {
        productRatingMap[review.productId] = { sum: 0, count: 0 };
      }
      productRatingMap[review.productId].sum += review.rating;
      productRatingMap[review.productId].count += 1;
    });

    // Calculate average ratings and map back to products
    const productsWithRatings = products
      .map((product) => {
        const stats = productRatingMap[product.id];
        const averageRating = stats && stats.count > 0 ? stats.sum / stats.count : 0;
        const reviewCount = stats ? stats.count : 0;
        return { product, averageRating, reviewCount };
      })
      // Only include products that actually have reviews and status is active
      .filter((item) => item.reviewCount > 0 && item.product.status === "active");

    // Sort by average rating descending, then take top 5
    const sortedTopProducts = [...productsWithRatings]
      .sort((a, b) => b.averageRating - a.averageRating)
      .slice(0, 5)
      .map((item) => item.product);

    return {
      totalProducts,
      activeProducts,
      draftProducts,
      featuredProducts,
      totalVariants,
      averagePrice,
      byCategory,
      topRatedProducts: reviews.length > 0 ? sortedTopProducts : [],
    };
  }, [products, reviews]);
};
export default useCatalogStats;
