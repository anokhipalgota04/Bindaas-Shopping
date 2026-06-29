import React from "react";
import { db } from "@/lib/db";
import ShopClient from "./ShopClient";

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function Page({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
  const initialCategory = resolvedSearchParams.category as string | undefined;

  // Retrieve products directly via Server Component database access
  const allProducts = db.getProducts();
  const activeProducts = allProducts.filter((p) => p.status === "active");

  return (
    <ShopClient
      initialProducts={activeProducts}
      initialCategory={initialCategory}
    />
  );
}
