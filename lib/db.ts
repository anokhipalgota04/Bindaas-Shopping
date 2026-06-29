// lib/db.ts
import fs from "fs";
import path from "path";
import { Product, Review, ProductStatus, ProductCondition } from "@/types/catalog";
import { initialProducts, initialReviews } from "./mockData";

// Define the file path for database persistence
const DB_FILE_PATH = path.join(process.cwd(), "lib", "db.json");

interface DatabaseSchema {
  products: Product[];
  reviews: Review[];
}

// In-memory fallback database for serverless environments (like Vercel)
let inMemoryDb: DatabaseSchema = {
  products: [...initialProducts],
  reviews: [...initialReviews],
};

// Check if we can write to the filesystem
let useFilesystem = true;

function loadData(): DatabaseSchema {
  if (!useFilesystem) {
    return inMemoryDb;
  }

  try {
    if (fs.existsSync(DB_FILE_PATH)) {
      const dataStr = fs.readFileSync(DB_FILE_PATH, "utf-8");
      const parsed = JSON.parse(dataStr) as DatabaseSchema;
      // Initialize in-memory cache as well
      inMemoryDb = parsed;
      return parsed;
    } else {
      // Create seed file
      const initialDb: DatabaseSchema = {
        products: initialProducts,
        reviews: initialReviews,
      };
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(initialDb, null, 2), "utf-8");
      inMemoryDb = initialDb;
      return initialDb;
    }
  } catch (error) {
    console.warn("Database filesystem load failed, falling back to in-memory store:", error);
    useFilesystem = false;
    return inMemoryDb;
  }
}

function saveData(data: DatabaseSchema) {
  inMemoryDb = data;
  if (!useFilesystem) return;

  try {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.warn("Database filesystem save failed, switching to in-memory store:", error);
    useFilesystem = false;
  }
}

// Helper to generate a URL-safe unique slug
function generateUniqueSlug(name: string, products: Product[], excludeProductId?: string): string {
  let baseSlug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-") // replace non-alphanumeric with hyphen
    .replace(/(^-|-$)+/g, "");  // trim hyphens

  if (!baseSlug) {
    baseSlug = "product";
  }

  let slug = baseSlug;
  let counter = 1;

  while (products.some((p) => p.slug === slug && p.id !== excludeProductId)) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
}

export const db = {
  // --- PRODUCTS CRUD ---

  getProducts(): Product[] {
    const data = loadData();
    // Return sorted by createdAt descending
    return [...data.products].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  getProductById(id: string): Product | undefined {
    const data = loadData();
    return data.products.find((p) => p.id === id);
  },

  getProductBySlug(slug: string): Product | undefined {
    const data = loadData();
    return data.products.find((p) => p.slug === slug);
  },

  createProduct(productInput: Omit<Product, "id" | "slug" | "createdAt" | "updatedAt">): Product {
    const data = loadData();

    // Validations
    if (!productInput.name || productInput.name.trim().length < 3) {
      throw new Error("Product name must be at least 3 characters long.");
    }
    if (!productInput.brand || productInput.brand.trim() === "") {
      throw new Error("Product brand is required.");
    }
    if (!productInput.variants || productInput.variants.length === 0) {
      throw new Error("Product must have at least one variant.");
    }

    // Validate variants
    const skus = new Set<string>();
    // Fetch all existing SKUs to ensure global uniqueness
    data.products.forEach((p) => p.variants.forEach((v) => skus.add(v.sku.toUpperCase())));

    productInput.variants.forEach((variant, index) => {
      if (!variant.label || variant.label.trim() === "") {
        throw new Error(`Variant at index ${index} must have a label.`);
      }
      if (!variant.sku || variant.sku.trim() === "") {
        throw new Error(`Variant at index ${index} must have a SKU.`);
      }
      if (!/^[A-Z0-9-]+$/.test(variant.sku.toUpperCase())) {
        throw new Error(`Variant SKU '${variant.sku}' must contain only uppercase alphanumeric characters and hyphens.`);
      }
      if (skus.has(variant.sku.toUpperCase())) {
        throw new Error(`Variant SKU '${variant.sku}' is already in use by another product.`);
      }
      skus.add(variant.sku.toUpperCase());

      if (variant.price <= 0) {
        throw new Error(`Variant '${variant.label}' price must be greater than 0.`);
      }
      if (variant.compareAtPrice !== undefined && variant.compareAtPrice !== null && variant.compareAtPrice <= variant.price) {
        throw new Error(`Variant '${variant.label}' compare-at price must be greater than its current price.`);
      }
      if (variant.stock < 0) {
        throw new Error(`Variant '${variant.label}' stock cannot be negative.`);
      }
    });

    const newId = "p_" + Math.random().toString(36).substr(2, 9);
    const slug = generateUniqueSlug(productInput.name, data.products);
    const now = new Date().toISOString();

    // Map variant IDs to make sure they are unique too
    const variantsWithIds = productInput.variants.map((v, i) => ({
      ...v,
      id: v.id || `v_${newId}_${i}_` + Math.random().toString(36).substr(2, 5),
      sku: v.sku.toUpperCase(),
    }));

    const newProduct: Product = {
      ...productInput,
      id: newId,
      slug,
      variants: variantsWithIds,
      createdAt: now,
      updatedAt: now,
    };

    data.products.push(newProduct);
    saveData(data);

    return newProduct;
  },

  updateProduct(id: string, productUpdate: Partial<Omit<Product, "id" | "createdAt" | "updatedAt">>): Product {
    const data = loadData();
    const productIndex = data.products.findIndex((p) => p.id === id);

    if (productIndex === -1) {
      throw new Error(`Product with ID ${id} not found.`);
    }

    const existingProduct = data.products[productIndex];

    // Name validations
    if (productUpdate.name !== undefined) {
      if (productUpdate.name.trim().length < 3) {
        throw new Error("Product name must be at least 3 characters long.");
      }
    }
    // Brand validations
    if (productUpdate.brand !== undefined && productUpdate.brand.trim() === "") {
      throw new Error("Product brand is required.");
    }
    // Variants validations
    if (productUpdate.variants !== undefined) {
      if (productUpdate.variants.length === 0) {
        throw new Error("Product must have at least one variant.");
      }

      // Check SKUs uniqueness
      const globalSkus = new Set<string>();
      // Collect SKUs from other products
      data.products.forEach((p) => {
        if (p.id !== id) {
          p.variants.forEach((v) => globalSkus.add(v.sku.toUpperCase()));
        }
      });

      // Verify local SKU uniqueness in updated variants
      const currentSkus = new Set<string>();
      productUpdate.variants.forEach((v, index) => {
        if (!v.sku || v.sku.trim() === "") {
          throw new Error(`Variant at index ${index} must have a SKU.`);
        }
        if (!/^[A-Z0-9-]+$/.test(v.sku.toUpperCase())) {
          throw new Error(`Variant SKU '${v.sku}' must contain only uppercase alphanumeric characters and hyphens.`);
        }
        
        const upperSku = v.sku.toUpperCase();
        if (globalSkus.has(upperSku) || currentSkus.has(upperSku)) {
          throw new Error(`Variant SKU '${v.sku}' is already in use.`);
        }
        currentSkus.add(upperSku);

        if (v.price <= 0) {
          throw new Error(`Variant '${v.label}' price must be greater than 0.`);
        }
        if (v.compareAtPrice !== undefined && v.compareAtPrice !== null && v.compareAtPrice <= v.price) {
          throw new Error(`Variant '${v.label}' compare-at price must be greater than its current price.`);
        }
        if (v.stock < 0) {
          throw new Error(`Variant '${v.label}' stock cannot be negative.`);
        }
      });
    }

    const now = new Date().toISOString();
    let slug = existingProduct.slug;

    if (productUpdate.name && productUpdate.name !== existingProduct.name) {
      slug = generateUniqueSlug(productUpdate.name, data.products, id);
    }

    // Process variants IDs
    let updatedVariants = existingProduct.variants;
    if (productUpdate.variants) {
      updatedVariants = productUpdate.variants.map((v, i) => ({
        ...v,
        id: v.id || `v_${id}_${i}_` + Math.random().toString(36).substr(2, 5),
        sku: v.sku.toUpperCase(),
      }));
    }

    const updatedProduct: Product = {
      ...existingProduct,
      ...productUpdate,
      slug,
      variants: updatedVariants,
      updatedAt: now,
    };

    data.products[productIndex] = updatedProduct;
    saveData(data);

    return updatedProduct;
  },

  deleteProduct(id: string): boolean {
    const data = loadData();
    const productExists = data.products.some((p) => p.id === id);

    if (!productExists) {
      throw new Error(`Product with ID ${id} not found.`);
    }

    // Cascade delete reviews
    data.products = data.products.filter((p) => p.id !== id);
    data.reviews = data.reviews.filter((r) => r.productId !== id);
    
    saveData(data);
    return true;
  },

  // --- REVIEWS CRUD ---

  getReviews(productId: string): Review[] {
    const data = loadData();
    // Return reviews matching product, sorted newest first
    return data.reviews
      .filter((r) => r.productId === productId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  createReview(reviewInput: Omit<Review, "id" | "createdAt" | "verified">): Review {
    const data = loadData();

    // Check if product exists and is active
    const product = data.products.find((p) => p.id === reviewInput.productId);
    if (!product) {
      throw new Error(`Product with ID ${reviewInput.productId} not found.`);
    }
    if (product.status !== "active") {
      throw new Error("Cannot add a review for a non-active product.");
    }

    // Validation
    if (!reviewInput.reviewerName || reviewInput.reviewerName.trim() === "") {
      throw new Error("Reviewer name is required.");
    }
    if (!reviewInput.rating || reviewInput.rating < 1 || reviewInput.rating > 5 || !Number.isInteger(reviewInput.rating)) {
      throw new Error("Rating must be an integer between 1 and 5.");
    }
    if (!reviewInput.title || reviewInput.title.trim() === "") {
      throw new Error("Review title is required.");
    }
    if (!reviewInput.body || reviewInput.body.trim() === "") {
      throw new Error("Review body is required.");
    }

    const newId = "r_" + Math.random().toString(36).substr(2, 9);
    const now = new Date().toISOString();

    const newReview: Review = {
      ...reviewInput,
      id: newId,
      verified: false, // Default is false as per constraints
      createdAt: now,
    };

    data.reviews.push(newReview);
    saveData(data);

    return newReview;
  },

  deleteReview(id: string): boolean {
    const data = loadData();
    const reviewIndex = data.reviews.findIndex((r) => r.id === id);

    if (reviewIndex === -1) {
      throw new Error(`Review with ID ${id} not found.`);
    }

    data.reviews.splice(reviewIndex, 1);
    saveData(data);
    return true;
  },
};
