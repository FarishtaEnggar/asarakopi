import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";
import { getProductById } from "@/lib/catalog";
import { ArrowLeftIcon } from "@/components/icons";

export const metadata = { title: "Edit produk" };

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const { id } = await params;
  const product = getProductById(Number(id));
  if (!product) notFound();
  const { error, saved } = await searchParams;

  return (
    <div>
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-mocha hover:text-caramel"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" /> Produk
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-ink">{product.name}</h1>
          <p className="mt-1 text-sm text-mocha">Edit detail, varian, stok, dan foto.</p>
        </div>
        <Link
          href={`/products/${product.slug}`}
          target="_blank"
          className="btn btn-outline btn-sm"
        >
          Lihat di toko
        </Link>
      </div>

      {saved && (
        <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          Produk berhasil diperbarui.
        </p>
      )}

      <ProductForm
        error={error}
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          category: product.category,
          description: product.description,
          image_id: product.image_id,
          sort_order: product.sort_order,
          is_active: product.is_active,
          variants: product.variants.map((variant) => ({
            id: variant.id,
            name: variant.name,
            price: variant.price,
            stock: variant.stock,
          })),
        }}
      />
    </div>
  );
}
