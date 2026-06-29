import { useMemo } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/store";
import { Product } from "@/types/catalog";

export const useFilteredProducts = () => {
  const allProducts = useSelector((state: RootState) => state.catalog.products);
  const filters = useSelector((state: RootState) => state.catalog.filters);

  // Derive unique categories and brands from the full un-filtered product array
  const categories = useMemo(() => {
    const set = new Set<string>();
    allProducts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set).sort();
  }, [allProducts]);

  const brands = useMemo(() => {
    const set = new Set<string>();
    allProducts.forEach((p) => {
      if (p.brand) set.add(p.brand);
    });
    return Array.from(set).sort();
  }, [allProducts]);

  const filteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      // 1. Status Filter
      if (filters.status !== "all" && product.status !== filters.status) {
        return false;
      }

      // 2. Category Filter
      if (filters.category && product.category.toLowerCase() !== filters.category.toLowerCase()) {
        return false;
      }

      // 3. Brand Filter
      if (filters.brand && product.brand.toLowerCase() !== filters.brand.toLowerCase()) {
        return false;
      }

      // 4. Search Filter (matches name or brand)
      if (filters.search) {
        const query = filters.search.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(query);
        const matchesBrand = product.brand.toLowerCase().includes(query);
        if (!matchesName && !matchesBrand) {
          return false;
        }
      }

      // 5. Featured Filter
      if (filters.featured !== null && product.featured !== filters.featured) {
        return false;
      }

      // 6. Condition Filter
      if (filters.condition !== "all" && product.condition !== filters.condition) {
        return false;
      }

      // 7. Price Filter (using the minimum variant price of the product)
      if (product.variants && product.variants.length > 0) {
        const minVariantPrice = Math.min(...product.variants.map((v) => v.price));

        if (filters.minPrice !== null && minVariantPrice < filters.minPrice) {
          return false;
        }
        if (filters.maxPrice !== null && minVariantPrice > filters.maxPrice) {
          return false;
        }
      } else {
        // Product has no variants, so filter it out if price range filters are active
        if (filters.minPrice !== null || filters.maxPrice !== null) {
          return false;
        }
      }

      return true;
    });
  }, [allProducts, filters]);

  return {
    filteredProducts,
    count: filteredProducts.length,
    categories,
    brands,
  };
};

export default useFilteredProducts;
