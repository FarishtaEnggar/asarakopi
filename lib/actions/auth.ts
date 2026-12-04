"use server";

import { redirect } from "next/navigation";
import { db, nowIso } from "@/lib/db";
import {
  clearLoginFailures,
  clearSession,
  getCurrentUser,
  hashPassword,
  loginThrottled,
  recordLoginFailure,
  setSession,
  verifyPassword,
} from "@/lib/auth";

import { type AuthState } from "@/lib/action-state";

function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/account";
}

function clean(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function registerAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const name = clean(formData.get("name"));
  const email = clean(formData.get("email")).toLowerCase();
  const password = clean(formData.get("password"));
  const confirm = clean(formData.get("confirm"));
  const next = safeNext(formData.get("next"));

  if (name.length < 2) return { error: "Nama minimal 2 karakter." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Alamat email tidak valid." };
  }
  if (email.length > 254) return { error: "Alamat email terlalu panjang." };
  if (password.length < 8) return { error: "Kata sandi minimal 8 karakter." };
  if (password.length > 200) return { error: "Kata sandi terlalu panjang." };
  if (password !== confirm) return { error: "Konfirmasi kata sandi tidak sama." };

  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) return { error: "Email ini sudah terdaftar. Silakan masuk." };

  const info = db
    .prepare(
      "INSERT INTO users (email, name, password_hash, role, created_at) VALUES (?, ?, ?, 'customer', ?)",
    )
    .run(email, name, hashPassword(password), nowIso());

  await setSession({ id: Number(info.lastInsertRowid), role: "customer" });
  redirect(next);
}

export async function loginAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = clean(formData.get("email")).toLowerCase();
  const password = clean(formData.get("password"));
  const next = safeNext(formData.get("next"));

  if (!email || !password) return { error: "Email dan kata sandi wajib diisi." };
  if (password.length > 200 || email.length > 254) {
    return { error: "Email atau kata sandi tidak valid." };
  }
  if (loginThrottled(email)) {
    return { error: "Terlalu banyak percobaan. Coba lagi dalam 10 menit." };
  }

  const user = db
    .prepare("SELECT id, role, password_hash FROM users WHERE email = ?")
    .get(email) as { id: number; role: "customer" | "admin"; password_hash: string } | undefined;

  if (!user || !verifyPassword(password, user.password_hash)) {
    recordLoginFailure(email);
    return { error: "Email atau kata sandi salah." };
  }

  clearLoginFailures(email);
  await setSession({ id: user.id, role: user.role });
  redirect(next);
}

export async function adminLoginAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = clean(formData.get("email")).toLowerCase();
  const password = clean(formData.get("password"));

  if (!email || !password) return { error: "Email dan kata sandi wajib diisi." };
  if (password.length > 200 || email.length > 254) {
    return { error: "Email atau kata sandi tidak valid." };
  }
  if (loginThrottled(`admin:${email}`)) {
    return { error: "Terlalu banyak percobaan. Coba lagi dalam 10 menit." };
  }

  const user = db
    .prepare("SELECT id, role, password_hash FROM users WHERE email = ?")
    .get(email) as { id: number; role: string; password_hash: string } | undefined;

  if (!user || !verifyPassword(password, user.password_hash)) {
    recordLoginFailure(`admin:${email}`);
    return { error: "Email atau kata sandi salah." };
  }
  if (user.role !== "admin") {
    recordLoginFailure(`admin:${email}`);
    return { error: "Akun ini bukan akun admin." };
  }

  clearLoginFailures(`admin:${email}`);
  await setSession({ id: user.id, role: "admin" });
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect("/");
}

export async function updateProfileAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");

  const name = clean(formData.get("name"));
  if (name.length < 2) redirect("/account?error=Nama+minimal+2+karakter");

  db.prepare(
    `UPDATE users SET name = ?, phone = ?, address_line = ?, city = ?, province = ?, postal_code = ? WHERE id = ?`,
  ).run(
    name,
    clean(formData.get("phone")) || null,
    clean(formData.get("address_line")) || null,
    clean(formData.get("city")) || null,
    clean(formData.get("province")) || null,
    clean(formData.get("postal_code")) || null,
    user.id,
  );

  redirect("/account?saved=1");
}
