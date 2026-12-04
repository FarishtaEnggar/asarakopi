import Link from "next/link";
import { ProductMedia } from "./ProductMedia";
import { ArrowRightIcon } from "./icons";
import { formatRupiah } from "@/lib/money";
import type { ProductWithVariants } from "@/lib/catalog";

export function ProductCard({ product }: { product: ProductWithVariants }) {
  const active = product.variants.filter((variant) => variant.is_active === 1);
  const soldOut = product.total_stock <= 0;
  const price =
    product.min_price === product.max_price
      ? formatRupiah(product.min_price)
      : `Mulai ${formatRupiah(product.min_price)}`;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group card overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-caramel/40 hover:shadow-[0_18px_40px_-24px_rgba(75,50,35,0.5)]"
    >
      <div className="relative">
        <ProductMedia
          name={product.name}
          imageId={product.image_id}
          className="aspect-[4/5] w-full"
        />
        <span className="chip absolute left-4 top-4 bg-paper/90 backdrop-blur">
          {product.category}
        </span>
        {soldOut && (
          <span className="absolute right-4 top-4 rounded-full bg-ink/85 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-widest text-cream">
            Habis
          </span>
        )}
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-xl leading-snug text-ink">{product.name}</h3>
            <p className="mt-1 text-xs text-mocha">
              {active.length} varian ·{" "}
              {soldOut ? "Stok habis" : `${product.total_stock} botol tersedia`}
            </p>
          </div>
          <p className="shrink-0 text-sm font-semibold text-coffee">{price}</p>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-line/80 pt-3 text-xs text-mocha">
          <span>Dibuat fresh per batch</span>
          <span className="inline-flex items-center gap-1 font-semibold text-coffee transition group-hover:text-caramel">
            Lihat <ArrowRightIcon className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
