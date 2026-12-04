import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { hashPassword } from "./password";

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(process.cwd(), "data");
const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

const SCHEMA = fs.readFileSync(path.join(process.cwd(), "lib", "schema.sql"), "utf8");

export const DEFAULT_SETTINGS: Record<string, string> = {
  store_name: "Asara Kopi",
  tagline: "Dari Asa Jadi Rasa",
  whatsapp: "6281234567890",
  instagram: "asarakopi",
  location: "Serua, Ciputat",
  bank_name: "BCA",
  bank_account_number: "1234567890",
  bank_account_name: "Asara Kopi",
  qris_note:
    "QRIS tersedia. Hubungi kami via WhatsApp untuk meminta kode QRIS sebelum membayar.",
  payment_window_hours: "24",
  shipping_note:
    "Ongkir dikonfirmasi admin setelah pesanan masuk. Kami mengirim ke seluruh Indonesia.",
};

type GlobalDb = typeof globalThis & { __asaraDb?: Database.Database };

function ensureBootstrapAdmin(db: Database.Database): void {
  const existingAdmin = db
    .prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1")
    .get();
  if (existingAdmin) return;

  const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!email || password.length < 8) return;

  const now = new Date().toISOString();
  const existingUser = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get(email) as { id: number } | undefined;

  if (existingUser) {
    db.prepare(
      "UPDATE users SET role = 'admin', password_hash = ? WHERE id = ?",
    ).run(hashPassword(password), existingUser.id);
  } else {
    db.prepare(
      "INSERT INTO users (email, name, password_hash, role, created_at) VALUES (?, 'Admin', ?, 'admin', ?)",
    ).run(email, hashPassword(password), now);
  }
  console.log(`[bootstrap] Akun admin dibuat untuk ${email}`);
}

function openDatabase(): Database.Database {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const db = new Database(path.join(DATA_DIR, "asara.db"));
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(SCHEMA);

  const insertSetting = db.prepare(
    "INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)",
  );
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    insertSetting.run(key, value);
  }
  ensureBootstrapAdmin(db);
  return db;
}

const globalDb = globalThis as GlobalDb;
export const db: Database.Database =
  globalDb.__asaraDb ?? (globalDb.__asaraDb = openDatabase());

export const UPLOADS_PATH = UPLOAD_DIR;

export function nowIso(): string {
  return new Date().toISOString();
}

export type UserRow = {
  id: number;
  email: string;
  name: string;
  phone: string | null;
  role: "customer" | "admin";
  address_line: string | null;
  city: string | null;
  province: string | null;
  postal_code: string | null;
  created_at: string;
};

export type ProductRow = {
  id: number;
  slug: string;
  name: string;
  description: string;
  image_id: string | null;
  category: string;
  is_active: number;
  sort_order: number;
  created_at: string;
};

export type VariantRow = {
  id: number;
  product_id: number;
  name: string;
  price: number;
  stock: number;
  is_active: number;
  created_at: string;
};

export type OrderRow = {
  id: number;
  code: string;
  user_id: number;
  status: string;
  subtotal: number;
  shipping_cost: number;
  total: number;
  courier: string | null;
  tracking_number: string | null;
  note: string | null;
  admin_note: string | null;
  ship_name: string;
  ship_phone: string;
  ship_address: string;
  payment_due_at: string | null;
  created_at: string;
  updated_at: string;
};

export type OrderItemRow = {
  id: number;
  order_id: number;
  variant_id: number | null;
  product_name: string;
  variant_name: string;
  price: number;
  qty: number;
};

export type PaymentProofRow = {
  id: number;
  order_id: number;
  file_id: string;
  note: string | null;
  status: "pending" | "verified" | "rejected";
  created_at: string;
};
