"use client";

import Link from "next/link";
import { useState } from "react";
import { addToCart } from "@/lib/cart-client";
import { formatRupiah } from "@/lib/money";
import { MinusIcon, PlusIcon, CheckIcon } from "./icons";

type Variant = {
  id: number;
  name: string;
  price: number;
  stock: number;
};

export function AddToCartForm({
  productName,
  productSlug,
  variants,
  imageId,
  whatsappHref,
}: {
  productName: string;
  productSlug: string;
  variants: Variant[];
  imageId: string | null;
  whatsappHref: string;
}) {
  const firstAvailable = variants.find((variant) => variant.stock > 0) ?? variants[0];
  const [selectedId, setSelectedId] = useState<number | undefined>(firstAvailable?.id);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const selected = variants.find((variant) => variant.id === selectedId);
  const soldOut = !selected || selected.stock <= 0;
  const maxQty = selected ? Math.max(1, Math.min(20, selected.stock)) : 1;

  function handleAdd() {
    if (!selected || selected.stock <= 0) return;
    addToCart({
      variantId: selected.id,
      productSlug,
      productName,
      variantName: selected.name,
      price: selected.price,
      qty,
      imageId,
    });
    setAdded(true);
  }

  return (
    <div className="mt-8">
      <div>
        <p className="field-label">Varian</p>
        <div className="flex flex-wrap gap-2">
          {variants.map((variant) => {
            const out = variant.stock <= 0;
            const active = variant.id === selectedId;
            return (
              <button
                key={variant.id}
                type="button"
                disabled={out}
                onClick={() => {
                  setSelectedId(variant.id);
                  setQty(1);
                  setAdded(false);
                }}
                className={`rounded-xl border px-4 py-2.5 text-left text-sm transition ${
                  active
                    ? "border-coffee bg-coffee text-cream"
                    : "border-line bg-paper text-coffee hover:border-caramel/60"
                } ${out ? "cursor-not-allowed opacity-40" : ""}`}
              >
                <span className="block font-semibold">{variant.name}</span>
                <span className={`text-xs ${active ? "text-cream/70" : "text-mocha"}`}>
                  {formatRupiah(variant.price)}
                  {out ? " · habis" : ""}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <div>
          <p className="field-label">Jumlah</p>
          <div className="inline-flex items-center rounded-xl border border-line bg-paper">
            <button
              type="button"
              onClick={() => setQty((value) => Math.max(1, value - 1))}
              className="grid h-11 w-11 place-items-center text-coffee transition hover:text-caramel disabled:opacity-30"
              disabled={soldOut || qty <= 1}
              aria-label="Kurangi jumlah"
            >
              <MinusIcon className="h-4 w-4" />
            </button>
            <span className="w-10 text-center text-sm font-semibold text-ink">{qty}</span>
            <button
              type="button"
              onClick={() => setQty((value) => Math.min(maxQty, value + 1))}
              className="grid h-11 w-11 place-items-center text-coffee transition hover:text-caramel disabled:opacity-30"
              disabled={soldOut || qty >= maxQty}
              aria-label="Tambah jumlah"
            >
              <PlusIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
        {selected && (
          <div className="pt-6 text-sm text-mocha">
            Stok tersedia:{" "}
            <span className="font-semibold text-coffee">{selected.stock} botol</span>
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handleAdd}
          disabled={soldOut}
          className="btn btn-primary flex-1"
        >
          {soldOut ? "Stok habis" : `Tambah ke keranjang · ${formatRupiah((selected?.price ?? 0) * qty)}`}
        </button>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noreferrer"
          className="btn btn-outline"
        >
          Tanya produk
        </a>
      </div>

      {added && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-900">
          <span className="inline-flex items-center gap-2">
            <CheckIcon className="h-4 w-4" /> Ditambahkan ke keranjang.
          </span>
          <Link href="/cart" className="font-semibold underline underline-offset-4">
            Lihat keranjang
          </Link>
        </div>
      )}
    </div>
  );
}
