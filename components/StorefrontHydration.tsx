"use client";

import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setProducts } from "@/store/catalogSlice";
import { Product } from "@/types/catalog";

interface StorefrontHydrationProps {
  products: Product[];
}

export const StorefrontHydration: React.FC<StorefrontHydrationProps> = ({ products }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(setProducts(products));
  }, [products, dispatch]);

  return null;
};

export default StorefrontHydration;
