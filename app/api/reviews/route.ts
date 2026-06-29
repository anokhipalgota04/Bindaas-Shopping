import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const productId = searchParams.get("productId");

    if (!productId) {
      return NextResponse.json({ error: "productId parameter is required" }, { status: 400 });
    }

    const reviews = db.getReviews(productId);
    return NextResponse.json(reviews);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message || "Failed to fetch reviews" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId } = body;

    if (!productId) {
      return NextResponse.json({ error: "productId is required" }, { status: 400 });
    }

    const product = db.getProductById(productId);
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 400 });
    }
    if (product.status !== "active") {
      return NextResponse.json({ error: "Cannot review a non-active product" }, { status: 400 });
    }
    
    // Create review in DB (handles validation of rating range, required fields)
    const newReview = db.createReview(body);
    
    return NextResponse.json(newReview, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message || "Invalid review data" }, { status: 400 });
  }
}
