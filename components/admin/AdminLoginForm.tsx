"use client";

import { useActionState } from "react";
import { adminLoginAction } from "@/lib/actions/auth";
import type { AuthState } from "@/lib/action-state";

const initial: AuthState = {};

export function AdminLoginForm() {
  const [state, formAction, pending] = useActionState(adminLoginAction, initial);

  return (
    <form action={formAction} className="mt-7 space-y-4">
      {state.error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.error}
        </p>
      )}
      <div>
        <label className="field-label" htmlFor="email">
          Email admin
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="field"
          placeholder="admin@asarakopi.test"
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
          required
          autoComplete="current-password"
          className="field"
          placeholder="Kata sandi admin"
        />
      </div>
      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? "Memeriksa…" : "Masuk ke panel admin"}
      </button>
    </form>
  );
}
