import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db, type UserRow } from "./db";
import { hashPassword, verifyPassword } from "./password";

export { hashPassword, verifyPassword };

const COOKIE_NAME = "asara_session";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

const AUTH_SECRET =
  process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16
    ? process.env.AUTH_SECRET
    : "asara-local-dev-secret-change-me-before-deploy";

export type SessionPayload = {
  uid: number;
  role: "customer" | "admin";
  exp: number;
};

/* ---------- password ---------- */

/* ---------- signed session token ---------- */

function sign(data: string): string {
  return crypto.createHmac("sha256", AUTH_SECRET).update(data).digest("base64url");
}

export function createToken(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function readToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  const expected = sign(body);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as SessionPayload;
    if (!payload?.uid || !payload?.exp || payload.exp < Date.now() / 1000) return null;
    return payload;
  } catch {
    return null;
  }
}

/* ---------- session helpers ---------- */

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  return readToken(store.get(COOKIE_NAME)?.value);
}

export async function setSession(user: Pick<UserRow, "id" | "role">): Promise<void> {
  const token = createToken({
    uid: user.id,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS,
  });
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getCurrentUser(): Promise<UserRow | null> {
  const session = await getSession();
  if (!session) return null;
  const user = db
    .prepare("SELECT id, email, name, phone, role, address_line, city, province, postal_code, created_at FROM users WHERE id = ?")
    .get(session.uid) as UserRow | undefined;
  return user ?? null;
}

export async function requireUser(nextPath = "/"): Promise<UserRow> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return user;
}

export async function requireAdmin(nextPath = "/admin"): Promise<UserRow> {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    redirect(`/admin/login?next=${encodeURIComponent(nextPath)}`);
  }
  return user;
}

export function isAdmin(user: UserRow | null): boolean {
  return user?.role === "admin";
}

/* ---------- simple login throttle ---------- */

const attempts = new Map<string, { count: number; resetAt: number }>();

export function loginThrottled(key: string): boolean {
  const entry = attempts.get(key);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    attempts.delete(key);
    return false;
  }
  return entry.count >= 6;
}

export function recordLoginFailure(key: string): void {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now > entry.resetAt) {
    attempts.set(key, { count: 1, resetAt: now + 10 * 60 * 1000 });
  } else {
    entry.count += 1;
  }
}

export function clearLoginFailures(key: string): void {
  attempts.delete(key);
}
