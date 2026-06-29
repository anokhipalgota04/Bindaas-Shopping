"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type CurrencyType = "USD" | "EUR" | "GBP" | "INR";

export interface StorefrontContextValue {
  currency: CurrencyType;
  setCurrency: (c: CurrencyType) => void;
  formatPrice: (cents: number) => string;
  viewMode: "grid" | "list";
  setViewMode: (m: "grid" | "list") => void;
  wishlist: string[];
  addToWishlist: (id: string) => void;
  removeFromWishlist: (id: string) => void;
  isWishlisted: (id: string) => boolean;
}

const StorefrontContext = createContext<StorefrontContextValue | undefined>(undefined);

const EXCHANGE_RATES: Record<CurrencyType, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.79,
  INR: 83.5,
};

const CURRENCY_LOCALE: Record<CurrencyType, string> = {
  USD: "en-US",
  EUR: "fr-FR",
  GBP: "en-GB",
  INR: "en-IN",
};

export const StorefrontProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<CurrencyType>("USD");
  const [viewMode, setViewModeState] = useState<"grid" | "list">("grid");
  const [wishlist, setWishlistState] = useState<string[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load initial preferences from localStorage (after mounting to prevent SSR hydration mismatch)
  useEffect(() => {
    try {
      const savedCurrency = localStorage.getItem("storefront_currency") as CurrencyType;
      if (savedCurrency && ["USD", "EUR", "GBP", "INR"].includes(savedCurrency)) {
        setCurrencyState(savedCurrency);
      }

      const savedViewMode = localStorage.getItem("storefront_viewMode") as "grid" | "list";
      if (savedViewMode && ["grid", "list"].includes(savedViewMode)) {
        setViewModeState(savedViewMode);
      }

      const savedWishlist = localStorage.getItem("storefront_wishlist");
      if (savedWishlist) {
        setWishlistState(JSON.parse(savedWishlist));
      }
    } catch (e) {
      console.error("Failed to load storefront preferences from localStorage", e);
    }
    setIsHydrated(true);
  }, []);

  const setCurrency = (c: CurrencyType) => {
    setCurrencyState(c);
    if (typeof window !== "undefined") {
      localStorage.setItem("storefront_currency", c);
    }
  };

  const setViewMode = (m: "grid" | "list") => {
    setViewModeState(m);
    if (typeof window !== "undefined") {
      localStorage.setItem("storefront_viewMode", m);
    }
  };

  const addToWishlist = (id: string) => {
    setWishlistState((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      if (typeof window !== "undefined") {
        localStorage.setItem("storefront_wishlist", JSON.stringify(next));
      }
      return next;
    });
  };

  const removeFromWishlist = (id: string) => {
    setWishlistState((prev) => {
      const next = prev.filter((item) => item !== id);
      if (typeof window !== "undefined") {
        localStorage.setItem("storefront_wishlist", JSON.stringify(next));
      }
      return next;
    });
  };

  const isWishlisted = (id: string) => {
    return wishlist.includes(id);
  };

  const formatPrice = (cents: number): string => {
    const usdValue = cents / 100;
    const rate = EXCHANGE_RATES[currency];
    const convertedValue = usdValue * rate;

    // Use standard Intl.NumberFormat
    return new Intl.NumberFormat(CURRENCY_LOCALE[currency], {
      style: "currency",
      currency: currency,
    }).format(convertedValue);
  };

  // Avoid rendering with unhydrated client state to prevent hydration errors
  return (
    <StorefrontContext.Provider
      value={{
        currency,
        setCurrency,
        formatPrice,
        viewMode,
        setViewMode,
        wishlist,
        addToWishlist,
        removeFromWishlist,
        isWishlisted,
      }}
    >
      {children}
    </StorefrontContext.Provider>
  );
};

export const useStorefront = () => {
  const context = useContext(StorefrontContext);
  if (context === undefined) {
    throw new Error("useStorefront must be used within a StorefrontProvider");
  }
  return context;
};
