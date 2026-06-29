import { useState, useEffect, useCallback } from "react";
import { Product, ProductVariant, ProductStatus, ProductCondition } from "@/types/catalog";
import { useStorefront } from "@/context/StorefrontContext";

const createBlankVariant = (): Partial<ProductVariant> => ({
  id: "",
  label: "",
  sku: "",
  price: 0,
  compareAtPrice: undefined,
  stock: 0,
  attributes: {},
});

const defaultFormValues = {
  name: "",
  slug: "",
  brand: "",
  category: "",
  description: "",
  tags: [] as string[],
  status: "active" as ProductStatus,
  condition: "new" as ProductCondition,
  imageUrls: [] as string[],
  featured: false,
  variants: [createBlankVariant()],
};

export const useProductForm = (initialValues?: Partial<Product>) => {
  const { currency } = useStorefront();
  const EXCHANGE_RATES: Record<string, number> = {
    USD: 1.0,
    EUR: 0.92,
    GBP: 0.79,
    INR: 83.5,
  };
  const rate = EXCHANGE_RATES[currency] || 1.0;
  const toActiveCents = (usdCents: number) => Math.round(usdCents * rate);

  const [values, setValues] = useState<typeof defaultFormValues>(() => {
    if (initialValues) {
      return {
        name: initialValues.name || "",
        slug: initialValues.slug || "",
        brand: initialValues.brand || "",
        category: initialValues.category || "",
        description: initialValues.description || "",
        tags: initialValues.tags || [],
        status: initialValues.status || "active",
        condition: initialValues.condition || "new",
        imageUrls: initialValues.imageUrls || [],
        featured: !!initialValues.featured,
        variants: initialValues.variants && initialValues.variants.length > 0 
          ? initialValues.variants.map(v => ({
              ...v,
              price: toActiveCents(v.price),
              compareAtPrice: v.compareAtPrice !== undefined && v.compareAtPrice !== null
                ? toActiveCents(v.compareAtPrice)
                : undefined,
            }))
          : [createBlankVariant()],
      };
    }
    return defaultFormValues;
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDirty, setIsDirty] = useState(false);

  // Sync initial values if they arrive late (e.g. from an API fetch)
  useEffect(() => {
    if (initialValues) {
      setValues({
        name: initialValues.name || "",
        slug: initialValues.slug || "",
        brand: initialValues.brand || "",
        category: initialValues.category || "",
        description: initialValues.description || "",
        tags: initialValues.tags || [],
        status: initialValues.status || "active",
        condition: initialValues.condition || "new",
        imageUrls: initialValues.imageUrls || [],
        featured: !!initialValues.featured,
        variants: initialValues.variants && initialValues.variants.length > 0
          ? initialValues.variants.map(v => ({
              ...v,
              price: toActiveCents(v.price),
              compareAtPrice: v.compareAtPrice !== undefined && v.compareAtPrice !== null
                ? toActiveCents(v.compareAtPrice)
                : undefined,
            }))
          : [createBlankVariant()],
      });
      setIsDirty(false);
      setErrors({});
    }
  }, [initialValues, rate]);

  const handleChange = useCallback((field: string, value: string | string[] | boolean | Partial<ProductVariant>[]) => {
    setValues((prev) => ({
      ...prev,
      [field]: value,
    }));
    setIsDirty(true);
    // Clear field-specific error
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const addVariant = useCallback(() => {
    setValues((prev) => ({
      ...prev,
      variants: [...prev.variants, createBlankVariant()],
    }));
    setIsDirty(true);
  }, []);

  const updateVariant = useCallback((index: number, field: keyof ProductVariant, value: string | number | undefined | Record<string, string>) => {
    setValues((prev) => {
      const updatedVariants = [...prev.variants];
      
      // Update attributes specifically if needed, or normal field
      if (field === "attributes") {
        updatedVariants[index] = {
          ...updatedVariants[index],
          attributes: value as Record<string, string>,
        };
      } else {
        updatedVariants[index] = {
          ...updatedVariants[index],
          [field]: value,
        };
      }

      return {
        ...prev,
        variants: updatedVariants,
      };
    });
    setIsDirty(true);
  }, []);

  const removeVariant = useCallback((index: number) => {
    setValues((prev) => {
      if (prev.variants.length <= 1) return prev; // At least 1 must remain
      const updatedVariants = prev.variants.filter((_, i) => i !== index);
      return {
        ...prev,
        variants: updatedVariants,
      };
    });
    setIsDirty(true);
  }, []);

  const validate = useCallback(() => {
    const newErrors: Record<string, string> = {};

    if (!values.name || values.name.trim().length < 3) {
      newErrors.name = "Product name must be at least 3 characters.";
    }

    if (!values.brand || values.brand.trim() === "") {
      newErrors.brand = "Brand is required.";
    }

    if (!values.category || values.category.trim() === "") {
      newErrors.category = "Category is required.";
    }

    if (!values.variants || values.variants.length === 0) {
      newErrors.variants = "At least one variant is required.";
    } else {
      values.variants.forEach((variant, index) => {
        if (!variant.sku || variant.sku.trim() === "") {
          newErrors[`variant_${index}_sku`] = "SKU is required.";
        } else if (!/^[A-Z0-9-]+$/i.test(variant.sku)) {
          newErrors[`variant_${index}_sku`] = "SKU must contain only letters, numbers, and hyphens.";
        }

        if (variant.price === undefined || variant.price === null || variant.price <= 0) {
          newErrors[`variant_${index}_price`] = "Price must be greater than 0.";
        }

        if (
          variant.compareAtPrice !== undefined &&
          variant.compareAtPrice !== null &&
          Number(variant.compareAtPrice) <= Number(variant.price)
        ) {
          newErrors[`variant_${index}_compareAtPrice`] = "Compare-at price must be greater than normal price.";
        }

        if (variant.stock === undefined || variant.stock === null || variant.stock < 0) {
          newErrors[`variant_${index}_stock`] = "Stock cannot be negative.";
        }
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [values]);

  const handleSubmit = useCallback((onSubmit: (data: typeof values) => void) => {
    return (e?: React.FormEvent) => {
      if (e) {
        e.preventDefault();
      }
      if (validate()) {
        onSubmit(values);
      }
    };
  }, [values, validate]);

  const reset = useCallback(() => {
    if (initialValues) {
      setValues({
        name: initialValues.name || "",
        slug: initialValues.slug || "",
        brand: initialValues.brand || "",
        category: initialValues.category || "",
        description: initialValues.description || "",
        tags: initialValues.tags || [],
        status: initialValues.status || "active",
        condition: initialValues.condition || "new",
        imageUrls: initialValues.imageUrls || [],
        featured: !!initialValues.featured,
        variants: initialValues.variants && initialValues.variants.length > 0
          ? initialValues.variants.map(v => ({ ...v }))
          : [createBlankVariant()],
      });
    } else {
      setValues(defaultFormValues);
    }
    setErrors({});
    setIsDirty(false);
  }, [initialValues]);

  return {
    values,
    handleChange,
    errors,
    handleSubmit,
    reset,
    isDirty,
    addVariant,
    updateVariant,
    removeVariant,
  };
};

export default useProductForm;
