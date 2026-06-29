// types/catalog.ts
export type ProductStatus = "active" | "draft" | "discontinued";
export type ProductCondition = "new" | "refurbished" | "used";

export interface ProductVariant {
  id: string;
  label: string; // e.g., "Large / Red"
  sku: string; // globally unique
  price: number; // in cents
  compareAtPrice?: number; // original price, in cents
  stock: number;
  attributes: Record<string, string>; // e.g., { size: "L", color: "Red" }
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  brand: string;
  category: string;
  tags: string[];
  status: ProductStatus;
  condition: ProductCondition;
  variants: ProductVariant[]; // must have at least 1
  imageUrls: string[];
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  productId: string;
  reviewerName: string;
  rating: number; // 1–5 integer
  title: string;
  body: string;
  verified: boolean;
  createdAt: string;
}

export interface CatalogFilters {
  status: ProductStatus | "all";
  category: string;
  brand: string;
  search: string;
  featured: boolean | null;
  condition: ProductCondition | "all";
  minPrice: number | null; // in cents
  maxPrice: number | null;
}

export interface CatalogStats {
  totalProducts: number;
  activeProducts: number;
  draftProducts: number;
  featuredProducts: number;
  totalVariants: number;
  averagePrice: number; // mean of all variant prices, in cents
  byCategory: Record<string, number>;
  topRatedProducts: Product[]; // top 5 by average review rating
}
