"use client";

import { useEffect } from "react";
import { clearCart } from "@/lib/cart-client";

export function ClearCartOnMount() {
  useEffect(() => {
    clearCart();
  }, []);
  return null;
}
