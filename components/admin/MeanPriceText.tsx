"use client";

import React from "react";
import { useStorefront } from "@/context/StorefrontContext";

interface MeanPriceTextProps {
  cents: number;
}

export const MeanPriceText: React.FC<MeanPriceTextProps> = ({ cents }) => {
  const { formatPrice } = useStorefront();
  return <span>{formatPrice(cents)}</span>;
};

export default MeanPriceText;
