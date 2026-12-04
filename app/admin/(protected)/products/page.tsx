import Link from "next/link";
import { getAllProducts } from "@/lib/catalog";
import { deleteProductAction, toggleProductAction } from "@/lib/actions/admin";
import { formatRupiah } from "@/lib/money";
import { ProductMedia } from "@/components/ProductMedia";
import { StatusBadge } from "@/components/ui";
import { ConfirmSubmit } from "@/components/ConfirmSubmit";
import { ArrowRightIcon } from "@/components/icons";

export const metadata = { title: "Produk admin" };

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string }>;
}) {
  const products = getAllProducts();
  const flags = await searchParams;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Katalog</p>
          <h1 className="mt-1.5 font-display text-3xl text-ink">Produk & varian</h1>
          <p className="mt-1 text-sm text-mocha">
            Tambah kopi baru, atur harga, stok, foto, dan ketersediaan.
          </p>
        </div>
        <Link href="/admin/products/new" className="btn btn-primary btn-sm">
          + Tambah produk
        </Link>
      </div>

      {flags.saved && (
        <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          Perubahan produk disimpan.
        </p>
      )}
      {flags.deleted && (
        <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          Produk dihapus.
        </p>
      )}

      {products.length === 0 ? (
        <div className="card mt-6 px-6 py-14 text-center">
          <p className="font-display text-2xl text-ink">Belum ada produk</p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-mocha">
            Tambahkan produk pertama—misalnya kopi susu botol 250 ml—lalu atur varian dan
            stoknya.
          </p>
          <Link href="/admin/products/new" className="btn btn-primary mt-5">
            Tambah produk pertama
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {products.map((product) => (
            <div
              key={product.id}
              className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
            >
              <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-line">
                <ProductMedia
                  name={product.name}
                  imageId={product.image_id}
                  className="h-full w-full"
                  bottleClassName="h-[85%]"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="font-display text-lg text-ink hover:text-caramel"
                  >
                    {product.name}
                  </Link>
                  <StatusBadge
                    label={product.is_active ? "Tampil" : "Disembunyikan"}
                    tone={product.is_active ? "green" : "neutral"}
                  />
                  {product.total_stock <= 0 && <StatusBadge label="Habis" tone="red" />}
                </div>
                <p className="mt-0.5 text-xs text-mocha">
                  {product.variants.length} varian · {product.total_stock} botol ·{" "}
                  {formatRupiah(product.min_price)}
                  {product.max_price !== product.min_price
                    ? ` – ${formatRupiah(product.max_price)}`
                    : ""}
                </p>
                <p className="mt-1 text-[0.68rem] text-mocha/70">/{product.slug}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/admin/products/${product.id}`} className="btn btn-outline btn-sm">
                  Edit
                </Link>
                <form action={toggleProductAction}>
                  <input type="hidden" name="id" value={product.id} />
                  <input type="hidden" name="next" value={product.is_active ? "0" : "1"} />
                  <button type="submit" className="btn btn-ghost btn-sm">
                    {product.is_active ? "Sembunyikan" : "Tampilkan"}
                  </button>
                </form>
                <form action={deleteProductAction}>
                  <input type="hidden" name="id" value={product.id} />
                  <ConfirmSubmit
                    className="btn btn-ghost btn-sm text-danger hover:bg-red-50"
                    message={`Hapus ${product.name}? Produk dan variannya akan hilang.`}
                  >
                    Hapus
                  </ConfirmSubmit>
                </form>
                <Link
                  href={`/products/${product.slug}`}
                  target="_blank"
                  className="btn btn-ghost btn-sm"
                  aria-label="Lihat di toko"
                >
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
