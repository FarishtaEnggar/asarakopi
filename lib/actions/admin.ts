"use server";

import fs from "node:fs";
import path from "node:path";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db, nowIso, UPLOADS_PATH, type OrderRow } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { saveUploadAsync } from "@/lib/files";
import { restoreStock } from "@/lib/orders";
import { paymentWindowHours, saveSettings } from "@/lib/settings";
import { uniqueSlug } from "@/lib/catalog";

function clean(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value.trim() : "";
}

function int(value: FormDataEntryValue | null, fallback = 0): number {
  const num = Number(clean(value));
  return Number.isFinite(num) ? Math.floor(num) : fallback;
}

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

function removeStoredFile(fileId: string | null | undefined): void {
  if (!fileId) return;
  try {
    const target = path.join(UPLOADS_PATH, path.basename(fileId));
    if (fs.existsSync(target)) fs.unlinkSync(target);
    db.prepare("DELETE FROM files WHERE id = ?").run(fileId);
  } catch {
    // best effort cleanup
  }
}

/* ---------------- PRODUCTS ---------------- */

type ParsedVariant = {
  id: number;
  name: string;
  price: number;
  stock: number;
};

function parseVariants(formData: FormData): ParsedVariant[] {
  const ids = formData.getAll("variant_id").map((value) => Number(value) || 0);
  const names = formData.getAll("variant_name").map((value) => String(value).trim());
  const prices = formData.getAll("variant_price").map((value) => Number(value) || 0);
  const stocks = formData.getAll("variant_stock").map((value) => Number(value) || 0);

  const variants: ParsedVariant[] = [];
  for (let index = 0; index < names.length; index += 1) {
    const name = names[index] ?? "";
    if (!name) continue;
    variants.push({
      id: ids[index] ?? 0,
      name,
      price: Math.max(0, Math.floor(prices[index] ?? 0)),
      stock: Math.max(0, Math.floor(stocks[index] ?? 0)),
    });
  }
  return variants;
}

export async function createProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const name = clean(formData.get("name"));
  const description = clean(formData.get("description"));
  const category = clean(formData.get("category")) || "Kopi";
  const sortOrder = int(formData.get("sort_order"));
  const isActive = formData.get("is_active") === "on" ? 1 : 0;
  const variants = parseVariants(formData);

  if (name.length < 2) fail("/admin/products/new", "Nama produk minimal 2 karakter.");
  if (variants.length === 0) fail("/admin/products/new", "Tambahkan minimal satu varian.");
  if (variants.some((variant) => variant.price <= 0)) {
    fail("/admin/products/new", "Harga setiap varian harus lebih dari 0.");
  }

  let imageId: string | null = null;
  const image = formData.get("image");
  if (image instanceof File && image.size > 0) {
    try {
      const saved = await saveUploadAsync(image, "product");
      imageId = saved.id;
    } catch (error) {
      fail(
        "/admin/products/new",
        error instanceof Error ? error.message : "Gagal mengunggah gambar.",
      );
    }
  }

  const slug = uniqueSlug(clean(formData.get("slug")) || name);
  const now = nowIso();

  const tx = db.transaction(() => {
    const info = db
      .prepare(
        `INSERT INTO products (slug, name, description, image_id, category, is_active, sort_order, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(slug, name, description, imageId, category, isActive, sortOrder, now);
    const productId = Number(info.lastInsertRowid);
    const insert = db.prepare(
      "INSERT INTO variants (product_id, name, price, stock, is_active, created_at) VALUES (?, ?, ?, ?, 1, ?)",
    );
    for (const variant of variants) {
      insert.run(productId, variant.name, variant.price, variant.stock, now);
    }
  });
  tx();

  revalidatePath("/");
  revalidatePath("/products");
  redirect("/admin/products?saved=1");
}

export async function updateProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = int(formData.get("id"));
  const product = db.prepare("SELECT * FROM products WHERE id = ?").get(id) as
    | { id: number; image_id: string | null }
    | undefined;
  if (!product) fail("/admin/products", "Produk tidak ditemukan.");

  const path = `/admin/products/${id}`;
  const name = clean(formData.get("name"));
  const description = clean(formData.get("description"));
  const category = clean(formData.get("category")) || "Kopi";
  const sortOrder = int(formData.get("sort_order"));
  const isActive = formData.get("is_active") === "on" ? 1 : 0;
  const variants = parseVariants(formData);

  if (name.length < 2) fail(path, "Nama produk minimal 2 karakter.");
  if (variants.length === 0) fail(path, "Sisakan minimal satu varian.");
  if (variants.some((variant) => variant.price <= 0)) {
    fail(path, "Harga setiap varian harus lebih dari 0.");
  }

  let imageId = product.image_id;
  const image = formData.get("image");
  if (image instanceof File && image.size > 0) {
    try {
      const saved = await saveUploadAsync(image, "product");
      imageId = saved.id;
    } catch (error) {
      fail(path, error instanceof Error ? error.message : "Gagal mengunggah gambar.");
    }
  }
  if (formData.get("remove_image") === "on") {
    removeStoredFile(imageId);
    imageId = null;
  }

  const slug = uniqueSlug(clean(formData.get("slug")) || name, id);
  const now = nowIso();

  const tx = db.transaction(() => {
    db.prepare(
      `UPDATE products SET slug = ?, name = ?, description = ?, image_id = ?, category = ?,
       is_active = ?, sort_order = ? WHERE id = ?`,
    ).run(slug, name, description, imageId, category, isActive, sortOrder, id);

    const keptIds: number[] = [];
    const update = db.prepare(
      "UPDATE variants SET name = ?, price = ?, stock = ? WHERE id = ? AND product_id = ?",
    );
    const insert = db.prepare(
      "INSERT INTO variants (product_id, name, price, stock, is_active, created_at) VALUES (?, ?, ?, ?, 1, ?)",
    );

    for (const variant of variants) {
      if (variant.id > 0 && db.prepare("SELECT 1 FROM variants WHERE id = ? AND product_id = ?").get(variant.id, id)) {
        update.run(variant.name, variant.price, variant.stock, variant.id, id);
        keptIds.push(variant.id);
      } else {
        const info = insert.run(id, variant.name, variant.price, variant.stock, now);
        keptIds.push(Number(info.lastInsertRowid));
      }
    }

    if (keptIds.length > 0) {
      const placeholders = keptIds.map(() => "?").join(",");
      db.prepare(
        `DELETE FROM variants WHERE product_id = ? AND id NOT IN (${placeholders})`,
      ).run(id, ...keptIds);
    } else {
      db.prepare("DELETE FROM variants WHERE product_id = ?").run(id);
    }
  });
  tx();

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${slug}`);
  revalidatePath(`/admin/products/${id}`);
  redirect(`/admin/products/${id}?saved=1`);
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = int(formData.get("id"));
  const product = db.prepare("SELECT image_id FROM products WHERE id = ?").get(id) as
    | { image_id: string | null }
    | undefined;
  if (product) {
    if (product.image_id) removeStoredFile(product.image_id);
    db.prepare("DELETE FROM products WHERE id = ?").run(id);
  }
  revalidatePath("/");
  revalidatePath("/products");
  redirect("/admin/products?deleted=1");
}

export async function toggleProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = int(formData.get("id"));
  const next = formData.get("next") === "1" ? 1 : 0;
  db.prepare("UPDATE products SET is_active = ? WHERE id = ?").run(next, id);
  revalidatePath("/");
  revalidatePath("/products");
  redirect("/admin/products?saved=1");
}

/* ---------------- ORDERS ---------------- */

function getOrder(id: number): OrderRow | null {
  return (db.prepare("SELECT * FROM orders WHERE id = ?").get(id) as OrderRow | undefined) ?? null;
}

export async function setShippingAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = int(formData.get("id"));
  const order = getOrder(id);
  if (!order) fail("/admin/orders", "Pesanan tidak ditemukan.");
  if (!["awaiting_shipping", "awaiting_payment"].includes(order.status)) {
    fail(`/admin/orders/${id}`, "Ongkir hanya bisa diubah sebelum pembayaran.");
  }

  const path = `/admin/orders/${id}`;
  const courier = clean(formData.get("courier"));
  const cost = int(formData.get("shipping_cost"), -1);
  const adminNote = clean(formData.get("admin_note")).slice(0, 300);

  if (courier.length < 2) fail(path, "Nama kurir wajib diisi.");
  if (cost < 0 || cost > 5_000_000) fail(path, "Biaya ongkir tidak valid.");

  const now = new Date();
  const due = new Date(now.getTime() + paymentWindowHours() * 60 * 60 * 1000).toISOString();

  db.prepare(
    `UPDATE orders SET courier = ?, shipping_cost = ?, total = subtotal + ?,
     status = 'awaiting_payment', payment_due_at = ?, admin_note = ?, updated_at = ?
     WHERE id = ?`,
  ).run(courier, cost, cost, due, adminNote || null, now.toISOString(), id);

  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/orders");
  redirect(`${path}?saved=1`);
}

export async function verifyPaymentAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = int(formData.get("id"));
  const order = getOrder(id);
  if (!order) fail("/admin/orders", "Pesanan tidak ditemukan.");
  if (order.status !== "awaiting_verification") {
    fail(`/admin/orders/${id}`, "Pesanan tidak sedang menunggu verifikasi.");
  }

  const proof = db
    .prepare("SELECT id FROM payment_proofs WHERE order_id = ? ORDER BY id DESC LIMIT 1")
    .get(id) as { id: number } | undefined;
  if (!proof) fail(`/admin/orders/${id}`, "Belum ada bukti pembayaran.");

  const now = nowIso();
  const tx = db.transaction(() => {
    db.prepare("UPDATE payment_proofs SET status = 'verified' WHERE id = ?").run(proof.id);
    db.prepare(
      "UPDATE orders SET status = 'paid', admin_note = NULL, updated_at = ? WHERE id = ?",
    ).run(now, id);
  });
  tx();

  revalidatePath(`/admin/orders/${id}`);
  redirect(`/admin/orders/${id}?verified=1`);
}

export async function rejectPaymentAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = int(formData.get("id"));
  const order = getOrder(id);
  if (!order) fail("/admin/orders", "Pesanan tidak ditemukan.");
  if (order.status !== "awaiting_verification") {
    fail(`/admin/orders/${id}`, "Pesanan tidak sedang menunggu verifikasi.");
  }

  const note = clean(formData.get("admin_note")).slice(0, 300);
  if (note.length < 3) fail(`/admin/orders/${id}`, "Tulis alasan penolakan bukti.");

  const now = nowIso();
  const tx = db.transaction(() => {
    db.prepare(
      "UPDATE payment_proofs SET status = 'rejected' WHERE order_id = ? AND status = 'pending'",
    ).run(id);
    db.prepare(
      "UPDATE orders SET status = 'payment_rejected', admin_note = ?, updated_at = ? WHERE id = ?",
    ).run(note, now, id);
  });
  tx();

  revalidatePath(`/admin/orders/${id}`);
  redirect(`/admin/orders/${id}?rejected=1`);
}

export async function markProcessingAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = int(formData.get("id"));
  const order = getOrder(id);
  if (!order) fail("/admin/orders", "Pesanan tidak ditemukan.");
  if (order.status !== "paid") fail(`/admin/orders/${id}`, "Pesanan belum terbayar.");
  db.prepare("UPDATE orders SET status = 'processing', updated_at = ? WHERE id = ?").run(
    nowIso(),
    id,
  );
  revalidatePath(`/admin/orders/${id}`);
  redirect(`/admin/orders/${id}?saved=1`);
}

export async function markShippedAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = int(formData.get("id"));
  const order = getOrder(id);
  if (!order) fail("/admin/orders", "Pesanan tidak ditemukan.");
  if (!["processing", "paid"].includes(order.status)) {
    fail(`/admin/orders/${id}`, "Pesanan belum siap dikirim.");
  }

  const path = `/admin/orders/${id}`;
  const courier = clean(formData.get("courier")) || order.courier || "";
  const tracking = clean(formData.get("tracking_number"));
  if (courier.length < 2) fail(path, "Nama kurir wajib diisi.");
  if (tracking.length < 3) fail(path, "Nomor resi wajib diisi.");

  db.prepare(
    `UPDATE orders SET status = 'shipped', courier = ?, tracking_number = ?, updated_at = ? WHERE id = ?`,
  ).run(courier, tracking, nowIso(), id);

  revalidatePath(`/admin/orders/${id}`);
  redirect(`${path}?saved=1`);
}

export async function markCompletedAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = int(formData.get("id"));
  const order = getOrder(id);
  if (!order) fail("/admin/orders", "Pesanan tidak ditemukan.");
  if (order.status !== "shipped") fail(`/admin/orders/${id}`, "Pesanan belum dikirim.");
  db.prepare("UPDATE orders SET status = 'completed', updated_at = ? WHERE id = ?").run(
    nowIso(),
    id,
  );
  revalidatePath(`/admin/orders/${id}`);
  redirect(`/admin/orders/${id}?saved=1`);
}

export async function cancelOrderAdminAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = int(formData.get("id"));
  const order = getOrder(id);
  if (!order) fail("/admin/orders", "Pesanan tidak ditemukan.");
  if (!["awaiting_shipping", "awaiting_payment", "awaiting_verification", "payment_rejected", "paid"].includes(order.status)) {
    fail(`/admin/orders/${id}`, "Pesanan ini tidak bisa dibatalkan.");
  }

  const note = clean(formData.get("admin_note")).slice(0, 300) || "Dibatalkan oleh admin.";
  const now = nowIso();
  const tx = db.transaction(() => {
    restoreStock(id);
    db.prepare(
      "UPDATE orders SET status = 'cancelled', admin_note = ?, updated_at = ? WHERE id = ?",
    ).run(note, now, id);
  });
  tx();

  revalidatePath(`/admin/orders/${id}`);
  redirect(`/admin/orders/${id}?cancelled=1`);
}

/* ---------------- SETTINGS ---------------- */

export async function saveSettingsAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const hours = int(formData.get("payment_window_hours"), 0);
  if (hours < 1 || hours > 720) {
    fail("/admin/settings", "Batas pembayaran harus 1–720 jam.");
  }

  saveSettings({
    store_name: clean(formData.get("store_name")) || "Asara Kopi",
    tagline: clean(formData.get("tagline")),
    whatsapp: clean(formData.get("whatsapp")).replace(/[^0-9]/g, ""),
    instagram: clean(formData.get("instagram")).replace(/^@/, ""),
    location: clean(formData.get("location")),
    bank_name: clean(formData.get("bank_name")),
    bank_account_number: clean(formData.get("bank_account_number")),
    bank_account_name: clean(formData.get("bank_account_name")),
    qris_note: clean(formData.get("qris_note")),
    payment_window_hours: String(hours),
    shipping_note: clean(formData.get("shipping_note")),
  });

  revalidatePath("/");
  revalidatePath("/bantuan");
  redirect("/admin/settings?saved=1");
}

