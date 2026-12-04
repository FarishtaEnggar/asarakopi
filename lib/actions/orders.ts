"use server";

import { redirect } from "next/navigation";
import { db, nowIso } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { generateOrderCode, restoreStock } from "@/lib/orders";
import { saveUploadAsync } from "@/lib/files";

import { type CheckoutState, type ProofState } from "@/lib/action-state";

function clean(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value.trim() : "";
}

type CartPayloadItem = { variantId?: unknown; qty?: unknown };

export async function createOrderAction(
  _prev: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sesi berakhir. Silakan masuk lagi lalu ulangi checkout." };

  let payload: CartPayloadItem[] = [];
  try {
    const parsed = JSON.parse(String(formData.get("items") ?? "[]"));
    if (Array.isArray(parsed)) payload = parsed;
  } catch {
    return { error: "Keranjang tidak terbaca. Coba muat ulang halaman." };
  }

  const wanted = new Map<number, number>();
  for (const row of payload) {
    const variantId = Number(row?.variantId);
    const qty = Number(row?.qty);
    if (!Number.isInteger(variantId) || variantId <= 0) continue;
    if (!Number.isFinite(qty) || qty <= 0) continue;
    wanted.set(variantId, Math.min(50, Math.floor(qty)));
  }
  if (wanted.size === 0) return { error: "Keranjang masih kosong." };

  const shipName = clean(formData.get("ship_name"));
  const shipPhone = clean(formData.get("ship_phone"));
  const addressLine = clean(formData.get("address_line"));
  const city = clean(formData.get("city"));
  const province = clean(formData.get("province"));
  const postal = clean(formData.get("postal_code"));
  const note = clean(formData.get("note")).slice(0, 500);
  const saveAddress = formData.get("save_address") === "on";

  if (shipName.length < 2) return { error: "Nama penerima wajib diisi." };
  if (!/^[0-9+\-\s]{8,20}$/.test(shipPhone)) {
    return { error: "Nomor WhatsApp tidak valid (contoh: 08123456789)." };
  }
  if (addressLine.length < 8) return { error: "Alamat lengkap minimal 8 karakter." };
  if (!city || !province) return { error: "Kota dan provinsi wajib diisi." };
  if (!/^[0-9]{4,6}$/.test(postal)) return { error: "Kode pos tidak valid." };

  const lines: {
    variantId: number;
    qty: number;
    price: number;
    productName: string;
    variantName: string;
    stock: number;
  }[] = [];

  for (const [variantId, qty] of wanted) {
    const row = db
      .prepare(
        `SELECT v.id, v.price, v.stock, v.name as variant_name, v.is_active as variant_active,
                p.name as product_name, p.is_active as product_active
         FROM variants v JOIN products p ON p.id = v.product_id
         WHERE v.id = ?`,
      )
      .get(variantId) as
      | {
          id: number;
          price: number;
          stock: number;
          variant_name: string;
          variant_active: number;
          product_name: string;
          product_active: number;
        }
      | undefined;

    if (!row || row.variant_active !== 1 || row.product_active !== 1) {
      return { error: "Salah satu produk di keranjang sudah tidak tersedia." };
    }
    if (row.stock < qty) {
      return {
        error: `Stok ${row.product_name} — ${row.variant_name} tinggal ${row.stock}. Kurangi jumlahnya dulu.`,
      };
    }
    lines.push({
      variantId: row.id,
      qty,
      price: row.price,
      productName: row.product_name,
      variantName: row.variant_name,
      stock: row.stock,
    });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const shipAddress = `${addressLine}\n${city}, ${province} ${postal}`;
  const code = generateOrderCode();
  const now = nowIso();

  try {
    const tx = db.transaction(() => {
      const info = db
        .prepare(
          `INSERT INTO orders (
            code, user_id, status, subtotal, shipping_cost, total,
            note, ship_name, ship_phone, ship_address, created_at, updated_at
          ) VALUES (?, ?, 'awaiting_shipping', ?, 0, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          code,
          user.id,
          subtotal,
          subtotal,
          note || null,
          shipName,
          shipPhone,
          shipAddress,
          now,
          now,
        );
      const orderId = Number(info.lastInsertRowid);

      const insertItem = db.prepare(
        `INSERT INTO order_items (order_id, variant_id, product_name, variant_name, price, qty)
         VALUES (?, ?, ?, ?, ?, ?)`,
      );
      const decrease = db.prepare(
        "UPDATE variants SET stock = stock - ? WHERE id = ? AND stock >= ?",
      );

      for (const line of lines) {
        insertItem.run(
          orderId,
          line.variantId,
          line.productName,
          line.variantName,
          line.price,
          line.qty,
        );
        const result = decrease.run(line.qty, line.variantId, line.qty);
        if (result.changes !== 1) {
          throw new Error(
            `Stok ${line.productName} — ${line.variantName} baru saja habis.`,
          );
        }
      }

      if (saveAddress) {
        db.prepare(
          "UPDATE users SET phone = ?, address_line = ?, city = ?, province = ?, postal_code = ? WHERE id = ?",
        ).run(shipPhone, addressLine, city, province, postal, user.id);
      }
    });
    tx();
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Pesanan gagal dibuat. Coba lagi.",
    };
  }

  redirect(`/account/orders/${code}?created=1`);
}

export async function uploadProofAction(
  _prev: ProofState,
  formData: FormData,
): Promise<ProofState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sesi berakhir. Silakan masuk lagi." };

  const code = clean(formData.get("code"));
  const order = db
    .prepare("SELECT id, user_id, status FROM orders WHERE code = ?")
    .get(code) as { id: number; user_id: number; status: string } | undefined;

  if (!order || order.user_id !== user.id) return { error: "Pesanan tidak ditemukan." };
  if (!["awaiting_payment", "payment_rejected"].includes(order.status)) {
    return { error: "Pesanan ini tidak sedang menunggu bukti pembayaran." };
  }

  const file = formData.get("proof");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Pilih berkas bukti pembayaran terlebih dahulu." };
  }

  try {
    const saved = await saveUploadAsync(file, "proof");
    const now = nowIso();
    const tx = db.transaction(() => {
      db.prepare(
        "INSERT INTO payment_proofs (order_id, file_id, note, status, created_at) VALUES (?, ?, ?, 'pending', ?)",
      ).run(order.id, saved.id, clean(formData.get("note")).slice(0, 300) || null, now);
      db.prepare(
        "UPDATE orders SET status = 'awaiting_verification', admin_note = NULL, updated_at = ? WHERE id = ?",
      ).run(now, order.id);
    });
    tx();
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Bukti gagal diunggah. Coba lagi.",
    };
  }

  redirect(`/account/orders/${code}?uploaded=1`);
}

export async function completeMyOrderAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const code = clean(formData.get("code"));
  const order = db
    .prepare("SELECT id, user_id, status FROM orders WHERE code = ?")
    .get(code) as { id: number; user_id: number; status: string } | undefined;

  if (!order || order.user_id !== user.id) redirect("/account");

  if (order.status === "shipped") {
    db.prepare(
      "UPDATE orders SET status = 'completed', updated_at = ? WHERE id = ? AND status = 'shipped'",
    ).run(nowIso(), order.id);
  }

  redirect(`/account/orders/${code}?completed=1`);
}

export async function cancelMyOrderAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const code = clean(formData.get("code"));
  const order = db
    .prepare("SELECT id, user_id, status FROM orders WHERE code = ?")
    .get(code) as { id: number; user_id: number; status: string } | undefined;

  if (!order || order.user_id !== user.id) redirect("/account");

  const cancellable = [
    "awaiting_shipping",
    "awaiting_payment",
    "awaiting_verification",
    "payment_rejected",
  ];
  if (cancellable.includes(order.status)) {
    const now = nowIso();
    const tx = db.transaction(() => {
      restoreStock(order.id);
      db.prepare(
        "UPDATE orders SET status = 'cancelled', admin_note = ?, updated_at = ? WHERE id = ?",
      ).run("Dibatalkan oleh pelanggan.", now, order.id);
    });
    tx();
  }

  redirect(`/account/orders/${code}?cancelled=1`);
}
