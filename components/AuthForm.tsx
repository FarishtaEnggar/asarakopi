"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, registerAction } from "@/lib/actions/auth";
import type { AuthState } from "@/lib/action-state";

const initial: AuthState = {};

export function AuthForm({
  mode,
  next,
}: {
  mode: "login" | "register";
  next: string;
}) {
  const action = mode === "login" ? loginAction : registerAction;
  const [state, formAction, pending] = useActionState(action, initial);

  return (
    <form action={formAction} className="mt-8 space-y-4">
      <input type="hidden" name="next" value={next} />

      {state.error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.error}
        </p>
      )}

      {mode === "register" && (
        <div>
          <label className="field-label" htmlFor="name">
            Nama lengkap
          </label>
          <input
            id="name"
            name="name"
            autoComplete="name"
            required
            minLength={2}
            className="field"
            placeholder="Nama kamu"
          />
        </div>
      )}

      <div>
        <label className="field-label" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="field"
          placeholder="nama@email.com"
        />
      </div>

      <div>
        <label className="field-label" htmlFor="password">
          Kata sandi
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          required
          minLength={8}
          className="field"
          placeholder={mode === "register" ? "Minimal 8 karakter" : "Kata sandi"}
        />
      </div>

      {mode === "register" && (
        <div>
          <label className="field-label" htmlFor="confirm">
            Ulangi kata sandi
          </label>
          <input
            id="confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            className="field"
            placeholder="Ulangi kata sandi"
          />
        </div>
      )}

      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending
          ? "Memproses…"
          : mode === "login"
            ? "Masuk"
            : "Buat akun"}
      </button>

      <p className="pt-1 text-center text-sm text-mocha">
        {mode === "login" ? (
          <>
            Belum punya akun?{" "}
            <Link
              href={`/register?next=${encodeURIComponent(next)}`}
              className="font-semibold text-caramel link-underline"
            >
              Daftar
            </Link>
          </>
        ) : (
          <>
            Sudah punya akun?{" "}
            <Link
              href={`/login?next=${encodeURIComponent(next)}`}
              className="font-semibold text-caramel link-underline"
            >
              Masuk
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
