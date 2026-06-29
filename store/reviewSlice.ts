import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { Review } from "@/types/catalog";

export interface ReviewState {
  reviews: Review[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: ReviewState = {
  reviews: [],
  status: "idle",
  error: null,
};

// Async Thunks
export const fetchReviews = createAsyncThunk(
  "reviews/fetchReviews",
  async (productId: string, { rejectWithValue }) => {
    try {
      const res = await fetch(`/api/reviews?productId=${productId}`);
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to fetch reviews");
      }
      return (await res.json()) as Review[];
    } catch (err) {
      return rejectWithValue((err as Error).message || "Failed to fetch reviews");
    }
  }
);

export const submitReview = createAsyncThunk(
  "reviews/submitReview",
  async (reviewData: Omit<Review, "id" | "createdAt" | "verified">, { rejectWithValue }) => {
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reviewData),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to submit review");
      }
      return (await res.json()) as Review;
    } catch (err) {
      return rejectWithValue((err as Error).message || "Failed to submit review");
    }
  }
);

export const deleteReview = createAsyncThunk(
  "reviews/deleteReview",
  async (id: string, { rejectWithValue }) => {
    try {
      const res = await fetch(`/api/reviews/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to delete review");
      }
      return id;
    } catch (err) {
      return rejectWithValue((err as Error).message || "Failed to delete review");
    }
  }
);

const reviewSlice = createSlice({
  name: "reviews",
  initialState,
  reducers: {
    setReviews: (state, action: PayloadAction<Review[]>) => {
      state.reviews = action.payload;
    },
    addReview: (state, action: PayloadAction<Review>) => {
      state.reviews.unshift(action.payload);
    },
    removeReview: (state, action: PayloadAction<string>) => {
      state.reviews = state.reviews.filter((r) => r.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Reviews
      .addCase(fetchReviews.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchReviews.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.reviews = action.payload;
      })
      .addCase(fetchReviews.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })
      // Submit Review
      .addCase(submitReview.fulfilled, (state, action) => {
        state.reviews.unshift(action.payload);
      })
      // Delete Review
      .addCase(deleteReview.fulfilled, (state, action) => {
        state.reviews = state.reviews.filter((r) => r.id !== action.payload);
      });
  },
});

export const { setReviews, addReview, removeReview } = reviewSlice.actions;

export default reviewSlice.reducer;
