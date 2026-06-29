"use client";

import React from "react";
import { Provider } from "react-redux";
import { store } from "@/store";
import { StorefrontProvider } from "@/context/StorefrontContext";

export const Providers: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <Provider store={store}>
      <StorefrontProvider>{children}</StorefrontProvider>
    </Provider>
  );
};

export default Providers;
