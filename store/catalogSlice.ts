import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { Product, CatalogFilters } from "@/types/catalog";

export interface CatalogState {
  products: Product[];
  filters: CatalogFilters;
  selectedProduct: Product | null;
  adminMode: boolean;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialFilters: CatalogFilters = {
  status: "all",
  category: "",
  brand: "",
  search: "",
  featured: null,
  condition: "all",
  minPrice: null,
  maxPrice: null,
};

const initialState: CatalogState = {
  products: [],
  filters: initialFilters,
  selectedProduct: null,
  adminMode: false,
  status: "idle",
  error: null,
};

// Async Thunks
export const fetchProducts = createAsyncThunk(
  "catalog/fetchProducts",
  async (filters: Partial<CatalogFilters> | undefined, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, val]) => {
          if (val !== null && val !== undefined && val !== "" && val !== "all") {
            queryParams.append(key, String(val));
          }
        });
      }

      const res = await fetch(`/api/products?${queryParams.toString()}`);
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to fetch products");
      }
      return (await res.json()) as Product[];
    } catch (err) {
      return rejectWithValue((err as Error).message || "Failed to fetch products");
    }
  }
);

export const createProduct = createAsyncThunk(
  "catalog/createProduct",
  async (productData: Omit<Product, "id" | "slug" | "createdAt" | "updatedAt">, { rejectWithValue }) => {
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(productData),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to create product");
      }
      return (await res.json()) as Product;
    } catch (err) {
      return rejectWithValue((err as Error).message || "Failed to create product");
    }
  }
);

export const editProduct = createAsyncThunk(
  "catalog/editProduct",
  async ({ id, data }: { id: string; data: Partial<Product> }, { rejectWithValue }) => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to update product");
      }
      return (await res.json()) as Product;
    } catch (err) {
      return rejectWithValue((err as Error).message || "Failed to update product");
    }
  }
);

export const deleteProduct = createAsyncThunk(
  "catalog/deleteProduct",
  async (id: string, { rejectWithValue }) => {
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to delete product");
      }
      return id;
    } catch (err) {
      return rejectWithValue((err as Error).message || "Failed to delete product");
    }
  }
);

const catalogSlice = createSlice({
  name: "catalog",
  initialState,
  reducers: {
    setProducts: (state, action: PayloadAction<Product[]>) => {
      state.products = action.payload;
    },
    addProduct: (state, action: PayloadAction<Product>) => {
      state.products.unshift(action.payload);
    },
    updateProduct: (state, action: PayloadAction<Product>) => {
      const index = state.products.findIndex((p) => p.id === action.payload.id);
      if (index !== -1) {
        state.products[index] = action.payload;
      }
      if (state.selectedProduct?.id === action.payload.id) {
        state.selectedProduct = action.payload;
      }
    },
    removeProduct: (state, action: PayloadAction<string>) => {
      state.products = state.products.filter((p) => p.id !== action.payload);
      if (state.selectedProduct?.id === action.payload) {
        state.selectedProduct = null;
      }
    },
    setFilters: (state, action: PayloadAction<Partial<CatalogFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {
        ...initialFilters,
      };
    },
    setSelectedProduct: (state, action: PayloadAction<Product | null>) => {
      state.selectedProduct = action.payload;
    },
    setAdminMode: (state, action: PayloadAction<boolean>) => {
      state.adminMode = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Products
      .addCase(fetchProducts.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.products = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })
      // Create Product
      .addCase(createProduct.fulfilled, (state, action) => {
        state.products.unshift(action.payload);
      })
      // Edit Product
      .addCase(editProduct.fulfilled, (state, action) => {
        const index = state.products.findIndex((p) => p.id === action.payload.id);
        if (index !== -1) {
          state.products[index] = action.payload;
        }
        if (state.selectedProduct?.id === action.payload.id) {
          state.selectedProduct = action.payload;
        }
      })
      // Delete Product
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter((p) => p.id !== action.payload);
        if (state.selectedProduct?.id === action.payload) {
          state.selectedProduct = null;
        }
      });
  },
});

export const {
  setProducts,
  addProduct,
  updateProduct,
  removeProduct,
  setFilters,
  clearFilters,
  setSelectedProduct,
  setAdminMode,
} = catalogSlice.actions;

export default catalogSlice.reducer;
