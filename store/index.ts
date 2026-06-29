import { configureStore } from "@reduxjs/toolkit";
import catalogReducer from "./catalogSlice";
import reviewsReducer from "./reviewSlice";

export const store = configureStore({
  reducer: {
    catalog: catalogReducer,
    reviews: reviewsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;
