import Link from "next/link";
import { ProductForm } from "@/components/admin/ProductForm";
import { ArrowLeftIcon } from "@/components/icons";

export const metadata = { title: "Produk baru" };

export default async function NewProductPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div>
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-mocha hover:text-caramel"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" /> Produk
      </Link>
      <h1 className="mt-3 font-display text-3xl text-ink">Tambah produk</h1>
      <p className="mt-1 text-sm text-mocha">
        Buat produk baru beserta varian, harga, dan stok awalnya.
      </p>
      <ProductForm error={error} />
    </div>
  );
}
