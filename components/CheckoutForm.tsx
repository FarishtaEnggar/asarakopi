"use client";

import Link from "next/link";
import { useActionState } from "react";
import { createOrderAction } from "@/lib/actions/orders";
import type { CheckoutState } from "@/lib/action-state";
import { useCart } from "@/lib/cart-client";
import { formatRupiah } from "@/lib/money";
import { ArrowRightIcon } from "./icons";

type Defaults = {
  name: string;
  phone: string;
  addressLine: string;
  city: string;
  province: string;
  postalCode: string;
};

const initial: CheckoutState = {};

export function CheckoutForm({ defaults }: { defaults: Defaults }) {
  const { items, subtotal, ready } = useCart();
  const [state, formAction, pending] = useActionState(createOrderAction, initial);

  if (!ready) {
    return <div className="card h-72 animate-pulse bg-paper/60" aria-hidden="true" />;
  }

  if (items.length === 0) {
    return (
      <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
        <span className="text-3xl">🧺</span>
        <h2 className="font-display text-2xl text-ink">Belum ada yang bisa di-checkout</h2>
        <p className="max-w-sm text-sm text-mocha">
          Keranjangmu kosong. Pilih kopi dulu, lalu kembali ke halaman ini.
        </p>
        <Link href="/products" className="btn btn-primary mt-2">
          Lihat menu
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
      <input
        type="hidden"
        name="items"
        value={JSON.stringify(
          items.map((item) => ({ variantId: item.variantId, qty: item.qty })),
        )}
      />

      <div className="space-y-6">
        {state.error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {state.error}
          </p>
        )}

        <section className="card p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-ink">Alamat pengiriman</h2>
            <span className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-mocha">
              Dikirim ke seluruh Indonesia
            </span>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="ship_name">
                Nama penerima
              </label>
              <input
                id="ship_name"
                name="ship_name"
                required
                minLength={2}
                defaultValue={defaults.name}
                className="field"
                placeholder="Nama lengkap"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="ship_phone">
                Nomor WhatsApp
              </label>
              <input
                id="ship_phone"
                name="ship_phone"
                required
                inputMode="tel"
                defaultValue={defaults.phone}
                className="field"
                placeholder="08xxxxxxxxxx"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="address_line">
                Alamat lengkap
              </label>
              <textarea
                id="address_line"
                name="address_line"
                required
                minLength={8}
                rows={3}
                defaultValue={defaults.addressLine}
                className="field resize-y"
                placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="city">
                Kota / kabupaten
              </label>
              <input
                id="city"
                name="city"
                required
                defaultValue={defaults.city}
                className="field"
                placeholder="Contoh: Tangerang Selatan"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="province">
                Provinsi
              </label>
              <input
                id="province"
                name="province"
                required
                defaultValue={defaults.province}
                className="field"
                placeholder="Contoh: Banten"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="postal_code">
                Kode pos
              </label>
              <input
                id="postal_code"
                name="postal_code"
                required
                inputMode="numeric"
                pattern="[0-9]{4,6}"
                defaultValue={defaults.postalCode}
                className="field"
                placeholder="15414"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-mocha">
                <input
                  type="checkbox"
                  name="save_address"
                  defaultChecked
                  className="h-4 w-4 accent-[#4b3223]"
                />
                Simpan sebagai alamat utama
              </label>
            </div>
          </div>

          <div className="mt-4">
            <label className="field-label" htmlFor="note">
              Catatan untuk admin (opsional)
            </label>
            <textarea
              id="note"
              name="note"
              rows={2}
              maxLength={500}
              className="field resize-y"
              placeholder="Contoh: tolong kirim setelah jam 15.00"
            />
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-paper/60 px-5 py-4 text-xs leading-relaxed text-mocha">
          <strong className="font-semibold text-coffee">Setelah pesanan dibuat:</strong>{" "}
          admin menghitung ongkir, lalu kamu akan melihat total pembayaran dan bisa
          mengunggah bukti transfer atau QRIS di halaman pesanan.
        </section>
      </div>

      <aside className="card h-fit p-5 lg:sticky lg:top-24">
        <h2 className="font-display text-xl text-ink">Ringkasan pesanan</h2>
        <ul className="mt-4 space-y-3">
          {items.map((item) => (
            <li key={item.variantId} className="flex justify-between gap-3 text-sm">
              <div>
                <p className="font-medium text-coffee">{item.productName}</p>
                <p className="text-xs text-mocha">
                  {item.variantName} × {item.qty}
                </p>
              </div>
              <p className="shrink-0 font-medium text-coffee">
                {formatRupiah(item.price * item.qty)}
              </p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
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

        <button type="submit" className="btn btn-primary mt-5 w-full" disabled={pending}>
          {pending ? "Membuat pesanan…" : "Buat pesanan"}
          {!pending && <ArrowRightIcon className="h-4 w-4" />}
        </button>
        <p className="mt-3 text-center text-[0.7rem] leading-relaxed text-mocha">
          Belum ada pembayaran yang ditagihkan sekarang.
        </p>
      </aside>
    </form>
  );
}
