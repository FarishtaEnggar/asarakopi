import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import Database from "better-sqlite3";

const root = process.cwd();
const dataDir = path.join(root, "data");
fs.mkdirSync(path.join(dataDir, "uploads"), { recursive: true });

function loadEnv() {
  const file = path.join(root, ".env.local");
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2];
    }
  }
}

loadEnv();

const db = new Database(path.join(dataDir, "asara.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.exec(fs.readFileSync(path.join(root, "lib", "schema.sql"), "utf8"));

const defaults = {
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
const insertSetting = db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)");
for (const [key, value] of Object.entries(defaults)) insertSetting.run(key, value);

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

const email = (process.env.ADMIN_EMAIL || "admin@asarakopi.test").toLowerCase();
const password = process.env.ADMIN_PASSWORD || crypto.randomBytes(12).toString("base64url");
const admin = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();

if (admin) {
  console.log(`Admin sudah ada (tidak diubah). Email: ${email}`);
} else {
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    db.prepare("UPDATE users SET role = 'admin', password_hash = ? WHERE id = ?").run(
      hashPassword(password),
      existing.id,
    );
  } else {
    db.prepare(
      "INSERT INTO users (email, name, password_hash, role, created_at) VALUES (?, ?, ?, 'admin', ?)",
    ).run(email, "Admin Asara", hashPassword(password), new Date().toISOString());
  }
  console.log(`Admin dibuat: ${email} / ${password}`);
}

const productCount = db.prepare("SELECT COUNT(*) as count FROM products").get().count;
if (productCount === 0) {
  const now = new Date().toISOString();
  const info = db
    .prepare(
      "INSERT INTO products (slug, name, description, category, is_active, sort_order, created_at) VALUES (?, ?, ?, ?, 1, 0, ?)",
    )
    .run(
      "asara-kopi-susu",
      "Asara Kopi Susu",
      "Kopi susu botolan homemade dengan rasa seimbang: pahit kopi yang lembut, manis susu yang tidak berlebihan. Diseduh per batch dan dibotolkan manual.",
      "Kopi",
      now,
    );
  db.prepare(
    "INSERT INTO variants (product_id, name, price, stock, is_active, created_at) VALUES (?, ?, ?, ?, 1, ?)",
  ).run(Number(info.lastInsertRowid), "Botol 250 ml", 25000, 40, now);
  console.log("Produk contoh dibuat: Asara Kopi Susu · Botol 250 ml · Rp 25.000 · stok 40");
} else {
  console.log("Produk sudah ada (tidak ditambah).");
}

console.log("Seed selesai. Database: data/asara.db");
