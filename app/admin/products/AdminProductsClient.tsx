"use client";

import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { Plus, RotateCcw, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { AppDispatch, RootState } from "@/store";
import { setProducts, deleteProduct, setFilters, clearFilters } from "@/store/catalogSlice";
import { useFilteredProducts } from "@/hooks/useFilteredProducts";
import ProductCard from "@/components/ProductCard";
import CatalogFiltersPanel from "@/components/CatalogFiltersPanel";
import { Product } from "@/types/catalog";

interface AdminProductsClientProps {
  initialProducts: Product[];
}

export const AdminProductsClient: React.FC<AdminProductsClientProps> = ({
  initialProducts,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { filteredProducts, count } = useFilteredProducts();

  // Hydrate Redux with server products
  useEffect(() => {
    dispatch(setProducts(initialProducts));
    dispatch(setFilters({ status: "all" })); // Reset status filter on admin load to see draft/active
  }, [initialProducts, dispatch]);

  const handleEdit = (product: Product) => {
    router.push(`/admin/products/${product.id}/edit`);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this product? This will also cascade delete all reviews for this product.")) {
      try {
        await dispatch(deleteProduct(id)).unwrap();
      } catch (err) {
        alert((err as string) || "Failed to delete product");
      }
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight">
            Inventory Management
          </h1>
          <p className="text-sm text-zinc-550 dark:text-zinc-400 mt-1">
            Displaying {count} of {initialProducts.length} items in the database.
          </p>
        </div>

        {/* Create Product Button */}
        <Link
          href="/admin/create"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 font-semibold text-sm rounded-xl transition-all shadow-md w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>New Product</span>
        </Link>
      </div>

      {/* Admin Filters Panel */}
      <CatalogFiltersPanel mode="admin" />

      {/* Product List Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              variant="admin"
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 border-2 border-dashed border-zinc-200 dark:border-zinc-850 rounded-2xl bg-white dark:bg-zinc-900/20">
          <AlertTriangle className="w-8 h-8 text-zinc-400 mb-2" />
          <span className="text-sm font-semibold text-zinc-555 dark:text-zinc-400 mb-1">
            No products found matching active filters
          </span>
          <button
            onClick={() => dispatch(clearFilters())}
            className="text-xs text-red-500 hover:text-red-650 underline font-bold mt-1"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminProductsClient;
