import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartForm } from "@/components/AddToCartForm";
import { ProductMedia } from "@/components/ProductMedia";
import { ArrowLeftIcon, TruckIcon } from "@/components/icons";
import { StatusBadge } from "@/components/ui";
import { getProductBySlug } from "@/lib/catalog";
import { formatRupiah } from "@/lib/money";
import { getSettings, whatsappLink } from "@/lib/settings";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  return { title: product?.name ?? "Produk" };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product || product.is_active !== 1) notFound();

  const settings = getSettings();
  const variants = product.variants.filter((variant) => variant.is_active === 1);
  const soldOut = product.total_stock <= 0;
  const helpHref = whatsappLink(
    settings,
    `Halo Asara Kopi, saya ingin bertanya tentang ${product.name}.`,
  );

  return (
    <div className="wrap py-10 lg:py-14">
      <Link
        href="/products"
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-mocha transition hover:text-caramel"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" /> Semua kopi
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
        <div className="self-start overflow-hidden rounded-[2rem] border border-line">
          <ProductMedia
            name={product.name}
            imageId={product.image_id}
            className="aspect-[4/5] w-full sm:aspect-[5/5]"
            bottleClassName="h-[80%]"
          />
        </div>

        <div className="self-center">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip">{product.category}</span>
            {soldOut ? (
              <StatusBadge label="Stok habis" tone="red" />
            ) : (
              <StatusBadge label="Tersedia" tone="green" />
            )}
          </div>

          <h1 className="mt-4 text-balance font-display text-4xl leading-tight text-ink sm:text-5xl">
            {product.name}
          </h1>
          <p className="mt-3 text-sm text-mocha">
            {variants.length > 1
              ? `${variants.length} pilihan varian · `
              : ""}
            {variants.length > 0
              ? variants.map((variant) => variant.name).join(" / ")
              : "Belum ada varian"}
          </p>

          <p className="mt-6 whitespace-pre-line text-pretty leading-relaxed text-coffee/85">
            {product.description ||
              "Kopi botolan homemade Asara, dibuat per batch dengan bahan pilihan."}
          </p>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="font-display text-3xl text-ink">
              {formatRupiah(product.min_price)}
            </span>
            {!soldOut && (
              <span className="text-xs text-mocha">/ botol</span>
            )}
          </div>

          {variants.length > 0 ? (
            <AddToCartForm
              productName={product.name}
              productSlug={product.slug}
              imageId={product.image_id}
              variants={variants.map((variant) => ({
                id: variant.id,
                name: variant.name,
                price: variant.price,
                stock: variant.stock,
              }))}
              whatsappHref={helpHref}
            />
          ) : (
            <p className="mt-6 rounded-xl border border-line bg-paper px-4 py-3 text-sm text-mocha">
              Produk ini belum memiliki varian aktif. Silakan hubungi admin.
            </p>
          )}

          <div className="mt-8 grid gap-3 border-t border-line pt-6 text-sm sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <TruckIcon className="mt-0.5 h-5 w-5 text-caramel" />
              <div>
                <p className="font-semibold text-coffee">Ongkir dikonfirmasi admin</p>
                <p className="mt-0.5 text-xs leading-relaxed text-mocha">
                  Kami kirim ke seluruh Indonesia setelah pembayaran terverifikasi.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 text-lg leading-none">🧊</span>
              <div>
                <p className="font-semibold text-coffee">Simpan di kulkas</p>
                <p className="mt-0.5 text-xs leading-relaxed text-mocha">
                  Nikmati dingin. Tanpa pengawet tambahan, sebaiknya habiskan cepat.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
