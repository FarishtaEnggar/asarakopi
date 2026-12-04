import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { ArrowLeftIcon } from "@/components/icons";
import { SectionHeading } from "@/components/ui";
import { getActiveProducts } from "@/lib/catalog";

export const metadata = { title: "Kopi" };

export default async function ProductsPage() {
  const products = getActiveProducts();

  return (
    <div className="wrap py-12 lg:py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-mocha transition hover:text-caramel"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" /> Beranda
      </Link>

      <div className="mt-6">
        <SectionHeading
          eyebrow="Menu Asara"
          title="Pilih kopimu"
          description="Semua kopi dibuat per batch setelah pesanan masuk. Stok diperbarui langsung oleh admin, jadi yang tampil di sini adalah yang benar-benar tersedia."
        />
      </div>

      <div className="mt-10">
        {products.length === 0 ? (
          <div className="card px-6 py-16 text-center">
            <p className="font-display text-2xl text-ink">Belum ada kopi di menu</p>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-mocha">
              Admin belum menambahkan produk. Tambahkan lewat halaman admin, lalu produk
              akan muncul di sini.
            </p>
            <Link href="/admin" className="btn btn-outline btn-sm mt-6">
              Buka admin
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      <div className="mt-12 rounded-2xl border border-line bg-paper/60 px-6 py-5 text-sm leading-relaxed text-mocha">
        <strong className="font-semibold text-coffee">Catatan pengiriman.</strong> Ongkir
        tidak dihitung otomatis. Setelah checkout, admin akan mengonfirmasi kurir dan
        biaya kirim sebelum kamu membayar.
      </div>
    </div>
  );
}
