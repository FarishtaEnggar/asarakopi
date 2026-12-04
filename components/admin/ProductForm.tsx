"use client";

import Link from "next/link";
import { useState } from "react";
import { createProductAction, updateProductAction } from "@/lib/actions/admin";
import { SubmitButton } from "@/components/SubmitButton";
import { fileUrl } from "@/lib/base-path";
import { PlusIcon, TrashIcon } from "@/components/icons";

type VariantInput = {
  key: string;
  id: number;
  name: string;
  price: number | "";
  stock: number | "";
};

type ProductInput = {
  id: number;
  name: string;
  slug: string;
  category: string;
  description: string;
  image_id: string | null;
  sort_order: number;
  is_active: number;
  variants: { id: number; name: string; price: number; stock: number }[];
};

let counter = 0;
function keyFor(): string {
  counter += 1;
  return `row-${counter}`;
}

export function ProductForm({
  product,
  error,
}: {
  product?: ProductInput;
  error?: string;
}) {
  const isEdit = Boolean(product);
  const [rows, setRows] = useState<VariantInput[]>(() => {
    if (product && product.variants.length > 0) {
      return product.variants.map((variant) => ({
        key: keyFor(),
        id: variant.id,
        name: variant.name,
        price: variant.price,
        stock: variant.stock,
      }));
    }
    return [{ key: keyFor(), id: 0, name: "", price: "", stock: "" }];
  });

  function updateRow(key: string, field: keyof VariantInput, value: string) {
    setRows((current) =>
      current.map((row) =>
        row.key === key
          ? {
              ...row,
              [field]:
                field === "name" ? value : value === "" ? "" : Number(value),
            }
          : row,
      ),
    );
  }

  return (
    <form action={isEdit ? updateProductAction : createProductAction} className="mt-6">
      {product && <input type="hidden" name="id" value={product.id} />}

      {error && (
        <p className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-5">
          <section className="card p-5">
            <h2 className="font-display text-lg text-ink">Informasi produk</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="field-label" htmlFor="name">
                  Nama produk *
                </label>
                <input
                  id="name"
                  name="name"
                  required
                  minLength={2}
                  defaultValue={product?.name}
                  className="field"
                  placeholder="Contoh: Asara Kopi Susu"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="field-label" htmlFor="slug">
                    Slug URL
                  </label>
                  <input
                    id="slug"
                    name="slug"
                    defaultValue={product?.slug}
                    className="field"
                    placeholder="otomatis dari nama"
                  />
                  <p className="mt-1 text-[0.68rem] text-mocha">
                    Kosongkan untuk dibuat otomatis.
                  </p>
                </div>
                <div>
                  <label className="field-label" htmlFor="category">
                    Kategori
                  </label>
                  <input
                    id="category"
                    name="category"
                    defaultValue={product?.category ?? "Kopi"}
                    className="field"
                    placeholder="Kopi"
                  />
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="description">
                  Deskripsi
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={5}
                  defaultValue={product?.description}
                  className="field resize-y"
                  placeholder="Ceritakan rasa, bahan, dan cara penyajiannya."
                />
              </div>
            </div>
          </section>

          <section className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg text-ink">Varian & harga</h2>
              <button
                type="button"
                onClick={() =>
                  setRows((current) => [
                    ...current,
                    { key: keyFor(), id: 0, name: "", price: "", stock: "" },
                  ])
                }
                className="btn btn-outline btn-sm"
              >
                <PlusIcon className="h-3.5 w-3.5" /> Varian
              </button>
            </div>
            <p className="mt-1 text-xs text-mocha">
              Stok 0 berarti varian tampil sebagai habis dan tidak bisa dibeli.
            </p>

            <div className="mt-4 space-y-3">
              {rows.map((row, index) => (
                <div key={row.key} className="rounded-xl border border-line bg-cream/40 p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-mocha">
                      Varian {index + 1}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setRows((current) =>
                          current.length === 1
                            ? current
                            : current.filter((item) => item.key !== row.key),
                        )
                      }
                      disabled={rows.length === 1}
                      className="text-mocha transition hover:text-danger disabled:opacity-30"
                      aria-label="Hapus varian"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-2 grid gap-3 sm:grid-cols-[1.4fr_0.8fr_0.7fr]">
                    <div>
                      <label className="field-label">Nama varian *</label>
                      <input
                        name="variant_name"
                        required
                        value={row.name}
                        onChange={(event) => updateRow(row.key, "name", event.target.value)}
                        className="field"
                        placeholder="Botol 250 ml"
                      />
                      <input type="hidden" name="variant_id" value={row.id} />
                    </div>
                    <div>
                      <label className="field-label">Harga (Rp) *</label>
                      <input
                        name="variant_price"
                        type="number"
                        min={1}
                        step={1}
                        required
                        value={row.price}
                        onChange={(event) => updateRow(row.key, "price", event.target.value)}
                        className="field"
                        placeholder="25000"
                      />
                    </div>
                    <div>
                      <label className="field-label">Stok *</label>
                      <input
                        name="variant_stock"
                        type="number"
                        min={0}
                        step={1}
                        required
                        value={row.stock}
                        onChange={(event) => updateRow(row.key, "stock", event.target.value)}
                        className="field"
                        placeholder="50"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="card p-5">
            <h2 className="font-display text-lg text-ink">Status</h2>
            <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-lg border border-line bg-cream/40 px-3 py-2.5">
              <input
                type="checkbox"
                name="is_active"
                defaultChecked={product ? product.is_active === 1 : true}
                className="mt-0.5 h-4 w-4 accent-[#4b3223]"
              />
              <span>
                <span className="block text-sm font-semibold text-coffee">Tampilkan di toko</span>
                <span className="text-[0.7rem] text-mocha">
                  Matikan untuk menyembunyikan tanpa menghapus.
                </span>
              </span>
            </label>
            <div className="mt-4">
              <label className="field-label" htmlFor="sort_order">
                Urutan tampil
              </label>
              <input
                id="sort_order"
                name="sort_order"
                type="number"
                defaultValue={product?.sort_order ?? 0}
                className="field"
              />
              <p className="mt-1 text-[0.68rem] text-mocha">
                Angka kecil tampil lebih dulu.
              </p>
            </div>
          </section>

          <section className="card p-5">
            <h2 className="font-display text-lg text-ink">Foto produk</h2>
            <p className="mt-1 text-[0.7rem] leading-relaxed text-mocha">
              JPG, PNG, atau WEBP maksimal 8 MB. Disarankan foto botol dengan latar terang.
            </p>
            {product?.image_id && (
              <div className="mt-3 overflow-hidden rounded-lg border border-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={fileUrl(product.image_id)}
                  alt={product.name}
                  className="h-36 w-full object-cover"
                />
                <label className="flex items-center gap-2 border-t border-line px-3 py-2 text-xs text-mocha">
                  <input type="checkbox" name="remove_image" className="h-3.5 w-3.5" />
                  Hapus foto ini
                </label>
              </div>
            )}
            <input
              type="file"
              name="image"
              accept="image/jpeg,image/png,image/webp"
              className="field mt-3 cursor-pointer text-xs file:mr-3 file:rounded-md file:border-0 file:bg-coffee file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-cream"
            />
          </section>

          <div className="flex flex-col gap-2">
            <SubmitButton className="btn btn-primary w-full">
              {isEdit ? "Simpan perubahan" : "Buat produk"}
            </SubmitButton>
            <Link href="/admin/products" className="btn btn-ghost w-full">
              Batal
            </Link>
          </div>
        </div>
      </div>
    </form>
  );
}
