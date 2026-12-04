import { db, type ProductRow, type VariantRow } from "./db";

export type ProductWithVariants = ProductRow & {
  variants: VariantRow[];
  min_price: number;
  max_price: number;
  total_stock: number;
};

export function getActiveProducts(): ProductWithVariants[] {
  const products = db
    .prepare("SELECT * FROM products WHERE is_active = 1 ORDER BY sort_order, id")
    .all() as ProductRow[];
  return products.map(attachVariants);
}

export function getAllProducts(): ProductWithVariants[] {
  const products = db
    .prepare("SELECT * FROM products ORDER BY sort_order, id")
    .all() as ProductRow[];
  return products.map(attachVariants);
}

export function attachVariants(product: ProductRow): ProductWithVariants {
  const variants = db
    .prepare("SELECT * FROM variants WHERE product_id = ? ORDER BY id")
    .all(product.id) as VariantRow[];
  const active = variants.filter((v) => v.is_active === 1);
  const prices = active.map((v) => v.price);
  return {
    ...product,
    variants,
    min_price: prices.length ? Math.min(...prices) : 0,
    max_price: prices.length ? Math.max(...prices) : 0,
    total_stock: active.reduce((sum, v) => sum + Math.max(0, v.stock), 0),
  };
}

export function getProductBySlug(slug: string): ProductWithVariants | null {
  const product = db.prepare("SELECT * FROM products WHERE slug = ?").get(slug) as
    | ProductRow
    | undefined;
  return product ? attachVariants(product) : null;
}

export function getProductById(id: number): ProductWithVariants | null {
  const product = db.prepare("SELECT * FROM products WHERE id = ?").get(id) as
    | ProductRow
    | undefined;
  return product ? attachVariants(product) : null;
}

export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function uniqueSlug(base: string, ignoreId?: number): string {
  const root = slugify(base) || `produk-${Date.now()}`;
  let candidate = root;
  let n = 2;
  while (true) {
    const row = db
      .prepare("SELECT id FROM products WHERE slug = ? AND id IS NOT ?")
      .get(candidate, ignoreId ?? null) as { id: number } | undefined;
    if (!row) return candidate;
    candidate = `${root}-${n++}`;
  }
}
