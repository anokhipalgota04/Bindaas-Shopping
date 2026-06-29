import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { CatalogFilters, ProductStatus, ProductCondition } from "@/types/catalog";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const products = db.getProducts();

    // Read filter parameters
    const status = searchParams.get("status") as ProductStatus | "all" | null;
    const category = searchParams.get("category");
    const brand = searchParams.get("brand");
    const search = searchParams.get("search");
    const featuredStr = searchParams.get("featured");
    const condition = searchParams.get("condition") as ProductCondition | "all" | null;
    const minPriceStr = searchParams.get("minPrice");
    const maxPriceStr = searchParams.get("maxPrice");

    // Apply filters matching the DB filtering expectations
    const filteredProducts = products.filter((product) => {
      // 1. Status Filter
      if (status && status !== "all" && product.status !== status) {
        return false;
      }

      // 2. Category Filter
      if (category && product.category.toLowerCase() !== category.toLowerCase()) {
        return false;
      }

      // 3. Brand Filter
      if (brand && product.brand.toLowerCase() !== brand.toLowerCase()) {
        return false;
      }

      // 4. Search Filter (matches name or brand)
      if (search) {
        const query = search.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(query);
        const matchesBrand = product.brand.toLowerCase().includes(query);
        if (!matchesName && !matchesBrand) {
          return false;
        }
      }

      // 5. Featured Filter
      if (featuredStr !== null && featuredStr !== undefined) {
        const featured = featuredStr === "true";
        if (product.featured !== featured) {
          return false;
        }
      }

      // 6. Condition Filter
      if (condition && condition !== "all" && product.condition !== condition) {
        return false;
      }

      // 7. Price Filter (using the minimum variant price of the product)
      if (product.variants && product.variants.length > 0) {
        const minVariantPrice = Math.min(...product.variants.map((v) => v.price));

        if (minPriceStr !== null) {
          const minPrice = parseInt(minPriceStr, 10);
          if (!isNaN(minPrice) && minVariantPrice < minPrice) {
            return false;
          }
        }
        if (maxPriceStr !== null) {
          const maxPrice = parseInt(maxPriceStr, 10);
          if (!isNaN(maxPrice) && minVariantPrice > maxPrice) {
            return false;
          }
        }
      } else {
        if (minPriceStr !== null || maxPriceStr !== null) {
          return false;
        }
      }

      return true;
    });

    const sortedProducts = [...filteredProducts].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json(sortedProducts);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message || "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Perform creation through DB layer which enforces the validation rules
    const newProduct = db.createProduct(body);
    
    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message || "Invalid product data" }, { status: 400 });
  }
}
