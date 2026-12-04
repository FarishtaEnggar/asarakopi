"use client";

import Link from "next/link";
import { ProductMedia } from "@/components/ProductMedia";
import { ArrowRightIcon, MinusIcon, PlusIcon, TrashIcon } from "@/components/icons";
import { removeItem, updateQty, useCart } from "@/lib/cart-client";
import { formatRupiah } from "@/lib/money";

export function CartView() {
  const { items, subtotal, ready } = useCart();

  if (!ready) {
    return <div className="card h-64 animate-pulse bg-paper/60" aria-hidden="true" />;
  }

  if (items.length === 0) {
    return (
      <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
        <span className="text-3xl">☕</span>
        <h2 className="font-display text-2xl text-ink">Keranjang masih kosong</h2>
        <p className="max-w-sm text-sm leading-relaxed text-mocha">
          Pilih kopi favoritmu dulu, lalu kembali ke sini untuk menyelesaikan pesanan.
        </p>
        <Link href="/products" className="btn btn-primary mt-3">
          Lihat menu kopi <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.variantId} className="card flex gap-4 p-4">
            <Link
              href={`/products/${item.productSlug}`}
              className="h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-line"
            >
              <ProductMedia
                name={item.productName}
                imageId={item.imageId}
                className="h-full w-full"
                bottleClassName="h-[85%]"
              />
            </Link>

            <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <Link
                  href={`/products/${item.productSlug}`}
                  className="font-display text-lg leading-snug text-ink hover:text-caramel"
                >
                  {item.productName}
                </Link>
                <p className="mt-0.5 text-xs text-mocha">{item.variantName}</p>
                <p className="mt-1 text-sm font-semibold text-coffee">
                  {formatRupiah(item.price)}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="inline-flex items-center rounded-lg border border-line bg-paper">
                  <button
                    type="button"
                    onClick={() => updateQty(item.variantId, item.qty - 1)}
                    className="grid h-9 w-9 place-items-center text-coffee hover:text-caramel"
                    aria-label="Kurangi jumlah"
                  >
                    <MinusIcon className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.variantId, item.qty + 1)}
                    className="grid h-9 w-9 place-items-center text-coffee hover:text-caramel"
                    aria-label="Tambah jumlah"
                  >
                    <PlusIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="w-24 text-right text-sm font-semibold text-ink">
                  {formatRupiah(item.price * item.qty)}
                </p>
                <button
                  type="button"
                  onClick={() => removeItem(item.variantId)}
                  className="text-mocha transition hover:text-danger"
                  aria-label={`Hapus ${item.productName}`}
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 px-1 text-xs font-semibold uppercase tracking-[0.14em] text-mocha hover:text-caramel"
        >
          ← Lanjut pilih kopi
        </Link>
      </div>

      <aside className="card h-fit p-5 lg:sticky lg:top-24">
        <h2 className="font-display text-xl text-ink">Ringkasan</h2>
        <dl className="mt-4 space-y-2.5 text-sm">
          <div className="flex justify-between text-mocha">
            <dt>Subtotal</dt>
            <dd className="font-medium text-coffee">{formatRupiah(subtotal)}</dd>
          </div>
          <div className="flex justify-between text-mocha">
            <dt>Ongkir</dt>
            <dd className="text-xs">Dikonfirmasi admin</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-3 text-base font-semibold text-ink">
            <dt>Total sementara</dt>
            <dd>{formatRupiah(subtotal)}</dd>
          </div>
        </dl>
        <Link href="/checkout" className="btn btn-primary mt-5 w-full">
          Lanjut ke checkout <ArrowRightIcon className="h-4 w-4" />
        </Link>
        <p className="mt-3 text-center text-[0.7rem] leading-relaxed text-mocha">
          Total final akan muncul setelah admin mengonfirmasi ongkir.
        </p>
      </aside>
    </div>
  );
}
