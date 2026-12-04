"use client";

import { useEffect, useState } from "react";

export type CartItem = {
  variantId: number;
  productSlug: string;
  productName: string;
  variantName: string;
  price: number;
  qty: number;
  imageId?: string | null;
};

const KEY = "asara_cart_v1";
const EVENT = "asara:cart";

export function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        item &&
        typeof item.variantId === "number" &&
        typeof item.price === "number" &&
        typeof item.qty === "number" &&
        item.qty > 0,
    );
  } catch {
    return [];
  }
}

export function writeCart(items: CartItem[]): void {
  window.localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(EVENT));
}

export function addToCart(item: CartItem): void {
  const items = readCart();
  const existing = items.find((row) => row.variantId === item.variantId);
  if (existing) {
    existing.qty = Math.min(99, existing.qty + item.qty);
    existing.price = item.price;
  } else {
    items.push({ ...item, qty: Math.min(99, item.qty) });
  }
  writeCart(items);
}

export function updateQty(variantId: number, qty: number): void {
  const items = readCart()
    .map((row) => (row.variantId === variantId ? { ...row, qty } : row))
    .filter((row) => row.qty > 0);
  writeCart(items);
}

export function removeItem(variantId: number): void {
  writeCart(readCart().filter((row) => row.variantId !== variantId));
}

export function clearCart(): void {
  writeCart([]);
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      setItems(readCart());
      setReady(true);
    };
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  return { items, count, subtotal, ready };
}
