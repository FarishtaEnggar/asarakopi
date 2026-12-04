import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import Database from "better-sqlite3";

const BASE = process.env.SMOKE_BASE || "http://localhost:3100";
const PREFIX = process.env.SMOKE_BASE_PATH || "";
const root = process.cwd();
const db = new Database(path.join(root, "data", "asara.db"));
db.pragma("foreign_keys = ON");

function env(key) {
  const file = path.join(root, ".env.local");
  const lines = fs.existsSync(file) ? fs.readFileSync(file, "utf8").split(/\r?\n/) : [];
  for (const line of lines) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match && match[1] === key) return match[2];
  }
  return process.env[key];
}

const secret = env("AUTH_SECRET") || "asara-local-dev-secret-change-me-before-deploy";

function tokenFor(user) {
  const payload = {
    uid: user.id,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + 600,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${sig}`;
}

const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  — ${detail}` : ""}`);
}

async function get(pathname, userId) {
  const user = userId ? db.prepare("SELECT id, role FROM users WHERE id = ?").get(userId) : null;
  const headers = {};
  if (user) headers.cookie = `asara_session=${tokenFor(user)}`;
  const path = pathname === "/" ? `${PREFIX}` : `${PREFIX}${pathname}`;
  const response = await fetch(`${BASE}${path || "/"}`, { headers, redirect: "manual" });
  const text = await response.text();
  return { status: response.status, text, location: response.headers.get("location") };
}

async function readSse(pathname, userId) {
  const user = userId ? db.prepare("SELECT id, role FROM users WHERE id = ?").get(userId) : null;
  const headers = {};
  if (user) headers.cookie = `asara_session=${tokenFor(user)}`;
  const controller = new AbortController();
  const response = await fetch(`${BASE}${PREFIX}${pathname}`, {
    headers,
    signal: controller.signal,
  });
  let text = "";
  if (response.body) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    const timeout = setTimeout(() => controller.abort(), 4000);
    try {
      const chunk = await reader.read();
      if (chunk.value) text = decoder.decode(chunk.value);
    } catch {
      // aborted after first chunk
    } finally {
      clearTimeout(timeout);
      controller.abort();
    }
  }
  return {
    status: response.status,
    contentType: response.headers.get("content-type") || "",
    text,
  };
}

function insertUser(email, role = "customer") {
  const now = new Date().toISOString();
  const salt = crypto.randomBytes(8).toString("hex");
  const hash = `scrypt$${salt}$${crypto.scryptSync("SmokeTest123!", salt, 64).toString("hex")}`;
  const info = db
    .prepare(
      "INSERT INTO users (email, name, password_hash, role, phone, address_line, city, province, postal_code, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .run(
      email,
      "Smoke Customer",
      hash,
      role,
      "081234567890",
      "Jl. Smoke No. 1",
      "Tangerang Selatan",
      "Banten",
      "15414",
      now,
    );
  return Number(info.lastInsertRowid);
}

const stamp = Date.now();
const customerId = insertUser(`smoke-${stamp}@test.local`);
const admin = db.prepare("SELECT id, role FROM users WHERE role = 'admin' LIMIT 1").get();
check("Akun admin tersedia", Boolean(admin), admin ? admin.email ?? String(admin.id) : "jalankan npm run seed");

const product = db
  .prepare("SELECT p.id, p.slug, p.name, v.id as variant_id, v.price, v.stock FROM products p JOIN variants v ON v.product_id = p.id WHERE p.is_active = 1 LIMIT 1")
  .get();
check("Produk aktif tersedia", Boolean(product), product?.name);

/* ---------- public pages ---------- */
const home = await get("/");
check("GET / 200", home.status === 200, String(home.status));
check("Beranda memuat identitas", home.text.includes("Asara") && home.text.includes("Dari Asa Jadi Rasa"));

const cssMatch = home.text.match(/href="([^"]+\.css)"/);
if (cssMatch) {
  const cssResponse = await fetch(`${BASE}${cssMatch[1]}`);
  const css = await cssResponse.text();
  check("CSS Tailwind termuat", cssResponse.status === 200 && css.includes("--color-coffee") && css.includes(".btn"));
} else {
  check("CSS Tailwind termuat", false, "link CSS tidak ditemukan");
}

for (const page of ["/products", `/products/${product.slug}`, "/bantuan", "/cart", "/login", "/register", "/admin/login"]) {
  const response = await get(page);
  check(`GET ${page} 200`, response.status === 200, String(response.status));
}

const adminAnon = await get("/admin");
check(" /admin tanpa sesi dialihkan", adminAnon.status >= 300 && adminAnon.status < 400 && String(adminAnon.location).includes("/admin/login"));

const accountAnon = await get("/account");
check("/account tanpa sesi dialihkan", accountAnon.status >= 300 && accountAnon.status < 400 && String(accountAnon.location).includes("/login"));

/* ---------- authenticated pages ---------- */
const account = await get("/account", customerId);
check("GET /account dengan sesi 200", account.status === 200 && account.text.includes("Smoke Customer"), String(account.status));

const adminHome = await get("/admin", admin.id);
check("GET /admin dengan admin 200", adminHome.status === 200 && adminHome.text.includes("Ringkasan toko"), String(adminHome.status));

const adminCustomer = await get("/admin", customerId);
check("/admin menolak pelanggan", adminCustomer.status >= 300 && adminCustomer.status < 400 && String(adminCustomer.location).includes("/admin/login"));

const settingsPage = await get("/admin/settings", admin.id);
check("GET /admin/settings 200", settingsPage.status === 200 && settingsPage.text.includes("Pengaturan") && settingsPage.text.includes("pembayaran"));

/* ---------- order + expiry ---------- */
const now = new Date().toISOString();
const code = `SMOKE-${stamp}`;
const variant = db.prepare("SELECT id, price, stock FROM variants WHERE id = ?").get(product.variant_id);
const orderInfo = db
  .prepare(
    "INSERT INTO orders (code, user_id, status, subtotal, total, ship_name, ship_phone, ship_address, created_at, updated_at) VALUES (?, ?, 'awaiting_shipping', ?, ?, ?, ?, ?, ?, ?)",
  )
  .run(code, customerId, variant.price, variant.price, "Smoke Customer", "081234567890", "Jl. Smoke No. 1\nTangerang Selatan, Banten 15414", now, now);
const orderId = Number(orderInfo.lastInsertRowid);
db.prepare(
  "INSERT INTO order_items (order_id, variant_id, product_name, variant_name, price, qty) VALUES (?, ?, ?, ?, ?, 1)",
).run(orderId, variant.id, product.name, "Smoke", variant.price);
db.prepare("UPDATE variants SET stock = stock - 1 WHERE id = ?").run(variant.id);

const orderPage = await get(`/account/orders/${code}`, customerId);
check("Halaman pesanan pelanggan 200", orderPage.status === 200 && orderPage.text.includes(code) && orderPage.text.includes("Menunggu konfirmasi ongkir"));

const adminOrderPage = await get(`/admin/orders/${orderId}`, admin.id);
check("Halaman pesanan admin 200", adminOrderPage.status === 200 && adminOrderPage.text.includes(code) && adminOrderPage.text.includes("Simpan ongkir"));

const otherCustomerId = insertUser(`smoke-other-${stamp}@test.local`);
const foreignOrder = await get(`/account/orders/${code}`, otherCustomerId);
check("Pesanan pelanggan lain tidak bisa dibuka", foreignOrder.status === 404, String(foreignOrder.status));

/* ---------- realtime SSE ---------- */
const sseOrderAnon = await fetch(`${BASE}${PREFIX}/api/orders/${code}/events`);
check("SSE pesanan tanpa sesi ditolak", sseOrderAnon.status === 401, String(sseOrderAnon.status));

const sseOrder = await readSse(`/api/orders/${code}/events`, customerId);
check(
  "SSE pesanan mengirim event ready",
  sseOrder.status === 200 &&
    sseOrder.contentType.includes("text/event-stream") &&
    sseOrder.text.includes("event: ready"),
  `${sseOrder.status} ${sseOrder.contentType}`,
);

const sseOther = await readSse(`/api/orders/${code}/events`, otherCustomerId);
check("SSE pesanan pelanggan lain ditolak", sseOther.status === 403, String(sseOther.status));

const sseAdminAnon = await fetch(`${BASE}${PREFIX}/api/admin/orders/events`);
check("SSE admin tanpa sesi ditolak", sseAdminAnon.status === 401, String(sseAdminAnon.status));

const sseAdminCustomer = await readSse("/api/admin/orders/events", customerId);
check("SSE admin menolak pelanggan", sseAdminCustomer.status === 401, String(sseAdminCustomer.status));

const sseAdmin = await readSse("/api/admin/orders/events", admin.id);
check(
  "SSE admin mengirim event ready",
  sseAdmin.status === 200 &&
    sseAdmin.contentType.includes("text/event-stream") &&
    sseAdmin.text.includes("event: ready"),
  `${sseAdmin.status} ${sseAdmin.contentType}`,
);

/* expiry: past due, should become expired and stock restored */
db.prepare(
  "UPDATE orders SET status = 'awaiting_payment', payment_due_at = ?, total = subtotal + 10000, shipping_cost = 10000 WHERE id = ?",
).run(new Date(Date.now() - 60_000).toISOString(), orderId);
const afterExpiry = await get("/account", customerId);
const expiredRow = db.prepare("SELECT status FROM orders WHERE id = ?").get(orderId);
check(
  "Pesanan lewat batas menjadi kedaluwarsa",
  expiredRow.status === "expired" && afterExpiry.text.includes("Kedaluwarsa"),
  expiredRow.status,
);
const restoredStock = db.prepare("SELECT stock FROM variants WHERE id = ?").get(variant.id);
check("Stok dikembalikan saat kedaluwarsa", restoredStock.stock === variant.stock, `${restoredStock.stock}/${variant.stock}`);

/* ---------- file authorization ---------- */
const fileName = `smoke-${stamp}.txt`;
db.prepare("INSERT INTO files (id, mime, size, kind, created_at) VALUES (?, 'image/png', 4, 'proof', ?)").run(fileName, now);
fs.writeFileSync(path.join(root, "data", "uploads", fileName), "test");
db.prepare(
  "INSERT INTO payment_proofs (order_id, file_id, note, status, created_at) VALUES (?, ?, 'smoke', 'pending', ?)",
).run(orderId, fileName, now);

const fileAnon = await fetch(`${BASE}${PREFIX}/api/files/${fileName}`);
check("Bukti tanpa sesi ditolak", fileAnon.status === 401, String(fileAnon.status));

const foreignFile = await fetch(`${BASE}${PREFIX}/api/files/${fileName}`, {
  headers: { cookie: `asara_session=${tokenFor({ id: otherCustomerId, role: "customer" })}` },
});
check("Bukti milik pelanggan lain ditolak", foreignFile.status === 403, String(foreignFile.status));

const ownerFile = await fetch(`${BASE}${PREFIX}/api/files/${fileName}`, {
  headers: { cookie: `asara_session=${tokenFor({ id: customerId, role: "customer" })}` },
});
check("Pemilik bisa membuka bukti", ownerFile.status === 200, String(ownerFile.status));

const adminFile = await fetch(`${BASE}${PREFIX}/api/files/${fileName}`, {
  headers: { cookie: `asara_session=${tokenFor(admin)}` },
});
check("Admin bisa membuka bukti", adminFile.status === 200, String(adminFile.status));

const missingFile = await fetch(`${BASE}${PREFIX}/api/files/tidak-ada.png`);
check("Berkas tidak ada 404", missingFile.status === 404, String(missingFile.status));

/* ---------- cleanup ---------- */
db.prepare("DELETE FROM payment_proofs WHERE order_id = ?").run(orderId);
db.prepare("DELETE FROM order_items WHERE order_id = ?").run(orderId);
db.prepare("DELETE FROM orders WHERE id = ?").run(orderId);
db.prepare("DELETE FROM files WHERE id = ?").run(fileName);
db.prepare("DELETE FROM users WHERE id IN (?, ?)").run(customerId, otherCustomerId);
const proofPath = path.join(root, "data", "uploads", fileName);
if (fs.existsSync(proofPath)) fs.unlinkSync(proofPath);

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} pemeriksaan lulus.`);
db.close();
process.exit(failed.length === 0 ? 0 : 1);
