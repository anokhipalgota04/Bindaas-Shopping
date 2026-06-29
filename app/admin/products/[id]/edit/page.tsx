"use client";

import React, { useState, useEffect, use } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, AlertCircle, FileText, Check } from "lucide-react";
import Link from "next/link";
import { AppDispatch, RootState } from "@/store";
import { editProduct } from "@/store/catalogSlice";
import { useProductForm } from "@/hooks/useProductForm";
import VariantFormRow from "@/components/VariantFormRow";
import { Product, ProductStatus } from "@/types/catalog";
import { useStorefront } from "@/context/StorefrontContext";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function Page({ params }: PageProps) {
  // Unwrap the dynamic route parameter Promise (React 19 style)
  const { id } = use(params);

  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const allProducts = useSelector((state: RootState) => state.catalog.products);
  const { currency } = useStorefront();
  const currencySymbol = {
    USD: "$",
    EUR: "€",
    GBP: "£",
    INR: "₹",
  }[currency] || "$";

  // States
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load product from Redux store or fetch from API
  useEffect(() => {
    const loadProduct = async () => {
      setIsLoading(true);
      const foundProduct = allProducts.find((p) => p.id === id);

      if (foundProduct) {
        setProduct(foundProduct);
        setIsLoading(false);
      } else {
        // Fallback: Fetch directly from endpoint
        try {
          const res = await fetch(`/api/products/${id}`);
          if (res.ok) {
            const data = await res.json();
            setProduct(data);
          } else {
            setSubmitError("Failed to locate product in catalog database.");
          }
        } catch (err) {
          setSubmitError((err as Error).message || "Failed to locate product.");
        } finally {
          setIsLoading(false);
        }
      }
    };

    loadProduct();
  }, [id, allProducts]);

  const {
    values,
    handleChange,
    errors,
    handleSubmit,
    addVariant,
    updateVariant,
    removeVariant,
  } = useProductForm(product || undefined);

  // Auto-generate slug when name changes ONLY if product slug was empty (though it shouldn't be for editing)
  useEffect(() => {
    if (values.name && !values.slug) {
      const generatedSlug = values.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
      handleChange("slug", generatedSlug);
    }
  }, [values.name, values.slug, handleChange]);

  const onFormSubmit = async (formData: typeof values) => {
    // This is called by helper trigger buttons that set status first
    setSubmitError("");
    setIsSubmitting(true);

    try {
      const EXCHANGE_RATES: Record<string, number> = {
        USD: 1.0,
        EUR: 0.92,
        GBP: 0.79,
        INR: 83.5,
      };
      const rate = EXCHANGE_RATES[currency] || 1.0;

      const cleanedData = {
        ...formData,
        tags: Array.isArray(formData.tags)
          ? formData.tags
          : String(formData.tags).split(",").map((t) => t.trim()).filter(Boolean),
        imageUrls: Array.isArray(formData.imageUrls)
          ? formData.imageUrls
          : String(formData.imageUrls).split(",").map((url) => url.trim()).filter(Boolean),
        variants: formData.variants.map((v) => {
          const rawPrice = v.price || 0;
          const rawComparePrice = v.compareAtPrice;

          return {
            id: v.id || "",
            label: v.label || "",
            sku: v.sku || "",
            price: Math.round(rawPrice / rate),
            compareAtPrice: rawComparePrice !== undefined && rawComparePrice !== null
              ? Math.round(rawComparePrice / rate)
              : undefined,
            stock: v.stock || 0,
            attributes: v.attributes || {},
          };
        }) as import("@/types/catalog").ProductVariant[],
      };

      const resultAction = await dispatch(editProduct({ id, data: cleanedData }));

      if (editProduct.fulfilled.match(resultAction)) {
        router.push("/admin/products");
      } else {
        setSubmitError(resultAction.payload as string || "Failed to update product.");
      }
    } catch (err) {
      setSubmitError((err as Error).message || "Failed to update product.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleActionSubmit = (status: ProductStatus) => {
    handleChange("status", status);
    // Submit form after updating status in values
    // We construct a temporary submission event mapping to values with updated status
    const submissionValues = {
      ...values,
      status,
    };
    onFormSubmit(submissionValues);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <div className="w-8 h-8 border-4 border-zinc-900 border-t-transparent dark:border-white rounded-full animate-spin"></div>
        <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">Loading Product Profile...</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="p-2 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-850 rounded-xl text-zinc-500 dark:text-zinc-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
              Edit Product Details
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Edit inventory details and configure specific SKUs.
            </p>
          </div>
        </div>
      </div>

      {submitError && (
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-250 dark:border-red-900/30 p-4 rounded-xl text-red-750 dark:text-red-400 text-sm flex items-start gap-2">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Main Form */}
      <div className="flex flex-col gap-6">
        {/* Section 1: General Info */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-6 rounded-2xl shadow-sm flex flex-col gap-4">
          <h2 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 uppercase tracking-widest border-b border-zinc-100 dark:border-zinc-800 pb-2">
            General Info
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Product Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Product Name *</label>
              <input
                type="text"
                placeholder="e.g. Chronos Watch"
                value={values.name}
                onChange={(e) => handleChange("name", e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-zinc-50 border border-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500"
                required
              />
              {errors.name && <span className="text-xs text-red-500 font-semibold">{errors.name}</span>}
            </div>

            {/* Slug */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Slug (URL Path) *</label>
              <input
                type="text"
                placeholder="chronos-watch"
                value={values.slug}
                onChange={(e) => handleChange("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                className="w-full px-3.5 py-2 text-sm bg-zinc-50 border border-zinc-255 dark:border-zinc-700 dark:bg-zinc-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500 font-mono"
                required
              />
            </div>

            {/* Brand */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Brand *</label>
              <input
                type="text"
                placeholder="e.g. Chronos"
                value={values.brand}
                onChange={(e) => handleChange("brand", e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-zinc-50 border border-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500"
                required
              />
              {errors.brand && <span className="text-xs text-red-500 font-semibold">{errors.brand}</span>}
            </div>

            {/* Category */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Category *</label>
              <input
                type="text"
                placeholder="e.g. Wearables"
                value={values.category}
                onChange={(e) => handleChange("category", e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-zinc-50 border border-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500"
                required
              />
              {errors.category && <span className="text-xs text-red-500 font-semibold">{errors.category}</span>}
            </div>
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Description</label>
            <textarea
              placeholder="Provide a detailed description of features, materials, and size..."
              rows={4}
              value={values.description}
              onChange={(e) => handleChange("description", e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-zinc-50 border border-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500 resize-none"
            ></textarea>
          </div>
        </div>

        {/* Section 2: Details & Media */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-6 rounded-2xl shadow-sm flex flex-col gap-4">
          <h2 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 uppercase tracking-widest border-b border-zinc-100 dark:border-zinc-800 pb-2">
            Details & Media
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Condition */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Condition *</label>
              <select
                value={values.condition}
                onChange={(e) => handleChange("condition", e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-zinc-50 border border-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500"
              >
                <option value="new">New</option>
                <option value="refurbished">Refurbished</option>
                <option value="used">Used</option>
              </select>
            </div>

            {/* Status Select */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Product Status *</label>
              <select
                value={values.status}
                onChange={(e) => handleChange("status", e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-zinc-50 border border-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500"
              >
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="discontinued">Discontinued</option>
              </select>
            </div>

            {/* Comma separated Image URLs */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Image URLs (comma-separated)</label>
              <input
                type="text"
                placeholder="https://image1.jpg, https://image2.jpg"
                value={values.imageUrls}
                onChange={(e) => handleChange("imageUrls", e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-zinc-50 border border-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500"
              />
            </div>

            {/* Comma separated Tags */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Tags (comma-separated)</label>
              <input
                type="text"
                placeholder="wearables, smart, sport"
                value={values.tags}
                onChange={(e) => handleChange("tags", e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-zinc-50 border border-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500"
              />
            </div>
          </div>

          {/* Featured Toggle Checkbox */}
          <div className="flex items-center gap-2 mt-2">
            <input
              type="checkbox"
              id="featured"
              checked={values.featured}
              onChange={(e) => handleChange("featured", e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-500 dark:bg-zinc-800"
            />
            <label htmlFor="featured" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer">
              Feature this product on storefront home hero section
            </label>
          </div>
        </div>

        {/* Section 3: Variants Table Editor */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-6 rounded-2xl shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
            <h2 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 uppercase tracking-widest">
              Product Variants *
            </h2>
            <button
              type="button"
              onClick={addVariant}
              className="flex items-center gap-1 text-xs font-bold text-zinc-950 dark:text-white px-2.5 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 rounded-lg transition-all"
            >
              Add Variant
            </button>
          </div>

          {errors.variants && <span className="text-xs text-red-500 font-semibold">{errors.variants}</span>}

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm min-w-[600px]">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 font-bold text-xs uppercase tracking-wider">
                  <th className="p-3">Option Label *</th>
                  <th className="p-3">SKU Code *</th>
                  <th className="p-3">Price ({currencySymbol}) *</th>
                  <th className="p-3">Compare At ({currencySymbol})</th>
                  <th className="p-3">Stock *</th>
                  <th className="p-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {values.variants.map((v, i) => (
                  <VariantFormRow
                    key={`variant-row-${i}`}
                    variant={v}
                    index={i}
                    onChange={updateVariant}
                    onRemove={removeVariant}
                    canRemove={values.variants.length > 1}
                  />
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-1">
            {Object.entries(errors).map(([key, value]) => {
              if (key.startsWith("variant_")) {
                return (
                  <div key={key} className="text-xs text-red-500 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    <span>Row {parseInt(key.split("_")[1], 10) + 1}: {value}</span>
                  </div>
                );
              }
              return null;
            })}
          </div>
        </div>

        {/* Submit actions (Save as Draft vs Publish) */}
        <div className="flex items-center justify-between mt-4">
          <Link
            href="/admin/products"
            className="px-5 py-2.5 bg-white border border-zinc-200 text-zinc-700 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-300 rounded-xl text-sm font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-850 transition-colors"
          >
            Cancel
          </Link>

          <div className="flex items-center gap-3">
            {/* Save as Draft Button */}
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleActionSubmit("draft")}
              className="flex items-center gap-1.5 px-5 py-2.5 bg-white text-black  rounded-xl text-sm font-semibold transition-all"
            >
              <FileText className="w-4 h-4" />
              <span>Save as Draft</span>
            </button>

            {/* Discontinue Button */}
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleActionSubmit("discontinued")}
              className="flex items-center gap-1.5 px-5 py-2.5 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/20 dark:text-rose-300 dark:hover:bg-rose-900/30 rounded-xl text-sm font-semibold transition-all border border-rose-250/35"
            >
              <AlertCircle className="w-4 h-4" />
              <span>Discontinue</span>
            </button>

            {/* Publish Button */}
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleActionSubmit("active")}
              className="flex items-center gap-1.5 px-6 py-2.5 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-100 rounded-xl text-sm font-semibold transition-all shadow-md"
            >
              <Check className="w-4 h-4" />
              <span>{isSubmitting ? "Saving..." : "Publish Catalog"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
