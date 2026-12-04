import { db, nowIso, type OrderItemRow, type OrderRow, type PaymentProofRow } from "./db";

export const ORDER_STATUS = {
  awaiting_shipping: {
    label: "Menunggu konfirmasi ongkir",
    short: "Konfirmasi ongkir",
    tone: "amber",
    hint: "Kami sedang menghitung ongkir dan memilih kurir untuk pesanan Anda.",
  },
  awaiting_payment: {
    label: "Menunggu pembayaran",
    short: "Menunggu bayar",
    tone: "amber",
    hint: "Total sudah final. Silakan bayar sebelum batas waktu, lalu unggah bukti.",
  },
  awaiting_verification: {
    label: "Menunggu verifikasi pembayaran",
    short: "Verifikasi",
    tone: "blue",
    hint: "Bukti pembayaran sudah diterima dan sedang diperiksa admin.",
  },
  payment_rejected: {
    label: "Bukti pembayaran perlu diperbaiki",
    short: "Perlu diperbaiki",
    tone: "red",
    hint: "Bukti pembayaran belum bisa diverifikasi. Silakan unggah ulang.",
  },
  paid: {
    label: "Pembayaran terverifikasi",
    short: "Terbayar",
    tone: "green",
    hint: "Pembayaran sudah dikonfirmasi. Pesanan akan segera diproses.",
  },
  processing: {
    label: "Sedang diproses",
    short: "Diproses",
    tone: "green",
    hint: "Kopi Anda sedang disiapkan.",
  },
  shipped: {
    label: "Dikirim",
    short: "Dikirim",
    tone: "blue",
    hint: "Pesanan sedang dalam perjalanan. Setelah diterima, konfirmasi di halaman pesanan agar status menjadi selesai.",
  },
  completed: {
    label: "Selesai",
    short: "Selesai",
    tone: "neutral",
    hint: "Pesanan sudah dikonfirmasi diterima. Terima kasih sudah memesan.",
  },
  cancelled: {
    label: "Dibatalkan",
    short: "Dibatalkan",
    tone: "red",
    hint: "Pesanan ini dibatalkan.",
  },
  expired: {
    label: "Kedaluwarsa",
    short: "Kedaluwarsa",
    tone: "red",
    hint: "Batas waktu pembayaran terlewat.",
  },
} as const;

export type OrderStatus = keyof typeof ORDER_STATUS;

export function statusInfo(status: string) {
  return (
    ORDER_STATUS[status as OrderStatus] ?? {
      label: status,
      short: status,
      tone: "neutral",
      hint: "",
    }
  );
}

export function isOrderStatus(value: string): value is OrderStatus {
  return value in ORDER_STATUS;
}

export function generateOrderCode(): string {
  const now = new Date();
  const y = String(now.getFullYear()).slice(2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ASK-${y}${m}${d}-${rand}`;
}

export function restoreStock(orderId: number): void {
  const items = db
    .prepare("SELECT variant_id, qty FROM order_items WHERE order_id = ?")
    .all(orderId) as { variant_id: number | null; qty: number }[];
  const update = db.prepare("UPDATE variants SET stock = stock + ? WHERE id = ?");
  for (const item of items) {
    if (item.variant_id) update.run(item.qty, item.variant_id);
  }
}

export function expireOverdueOrders(): void {
  const now = nowIso();
  const overdue = db
    .prepare(
      "SELECT id FROM orders WHERE status = 'awaiting_payment' AND payment_due_at IS NOT NULL AND payment_due_at < ?",
    )
    .all(now) as { id: number }[];
  if (overdue.length === 0) return;

  const mark = db.prepare(
    "UPDATE orders SET status = 'expired', updated_at = ? WHERE id = ? AND status = 'awaiting_payment'",
  );
  const tx = db.transaction((ids: { id: number }[]) => {
    for (const { id } of ids) {
      restoreStock(id);
      mark.run(nowIso(), id);
    }
  });
  tx(overdue);
}

export type OrderFull = {
  order: OrderRow;
  items: OrderItemRow[];
  proofs: PaymentProofRow[];
  customer: { id: number; name: string; email: string; phone: string | null };
};

export function getOrderFull(orderId: number): OrderFull | null {
  expireOverdueOrders();
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as
    | OrderRow
    | undefined;
  if (!order) return null;
  const items = db
    .prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id")
    .all(orderId) as OrderItemRow[];
  const proofs = db
    .prepare("SELECT * FROM payment_proofs WHERE order_id = ? ORDER BY id DESC")
    .all(orderId) as PaymentProofRow[];
  const customer = db
    .prepare("SELECT id, name, email, phone FROM users WHERE id = ?")
    .get(order.user_id) as OrderFull["customer"];
  return { order, items, proofs, customer };
}

export function getOrderByCode(code: string): OrderFull | null {
  const row = db.prepare("SELECT id FROM orders WHERE code = ?").get(code) as
    | { id: number }
    | undefined;
  return row ? getOrderFull(row.id) : null;
}

export function listOrdersForUser(userId: number): OrderRow[] {
  expireOverdueOrders();
  return db
    .prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC")
    .all(userId) as OrderRow[];
}

export function listOrdersAdmin(status?: string): OrderRow[] {
  expireOverdueOrders();
  if (status && isOrderStatus(status)) {
    return db
      .prepare("SELECT * FROM orders WHERE status = ? ORDER BY id DESC")
      .all(status) as OrderRow[];
  }
  return db.prepare("SELECT * FROM orders ORDER BY id DESC").all() as OrderRow[];
}

export function orderStatusCounts(): Record<string, number> {
  expireOverdueOrders();
  const rows = db
    .prepare("SELECT status, COUNT(*) as count FROM orders GROUP BY status")
    .all() as { status: string; count: number }[];
  const counts: Record<string, number> = {};
  for (const row of rows) counts[row.status] = row.count;
  return counts;
}

export function latestProof(orderId: number): PaymentProofRow | null {
  return (
    (db
      .prepare("SELECT * FROM payment_proofs WHERE order_id = ? ORDER BY id DESC LIMIT 1")
      .get(orderId) as PaymentProofRow | undefined) ?? null
  );
}

export const OPEN_STATUSES: OrderStatus[] = [
  "awaiting_shipping",
  "awaiting_payment",
  "awaiting_verification",
  "payment_rejected",
  "paid",
  "processing",
  "shipped",
];

export function isOpenStatus(status: string): boolean {
  return (OPEN_STATUSES as string[]).includes(status);
}
