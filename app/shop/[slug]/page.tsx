import React from "react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { db } from "@/lib/db";
import ProductDetailClient from "./ProductDetailClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = db.getProductBySlug(slug);

  if (!product || product.status !== "active") {
    return {
      title: "Product Not Found | Apex Catalog",
    };
  }

  return {
    title: `${product.name} | Apex Catalog`,
    description: product.description.substring(0, 160),
  };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const product = db.getProductBySlug(slug);

  // Return standard Next.js 404 page if not found or is not active
  if (!product || product.status !== "active") {
    notFound();
  }

  return <ProductDetailClient product={product} />;
}
