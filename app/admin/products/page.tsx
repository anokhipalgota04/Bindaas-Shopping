import React from "react";
import { db } from "@/lib/db";
import AdminProductsClient from "./AdminProductsClient";

export const dynamic = "force-dynamic";

export default async function Page() {
  // Retrieve products directly via Server Component database access
  const allProducts = db.getProducts();

  return <AdminProductsClient initialProducts={allProducts} />;
}
