"use client";

import { useActionState } from "react";
import { uploadProofAction } from "@/lib/actions/orders";
import type { ProofState } from "@/lib/action-state";
import { UploadIcon } from "./icons";

const initial: ProofState = {};

export function UploadProofForm({ code }: { code: string }) {
  const [state, formAction, pending] = useActionState(uploadProofAction, initial);

  return (
    <form action={formAction} className="mt-4 space-y-3">
      <input type="hidden" name="code" value={code} />
      {state.error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
          {state.error}
        </p>
      )}
      <div>
        <label className="field-label" htmlFor="proof">
          Bukti pembayaran
        </label>
        <input
          id="proof"
          name="proof"
          type="file"
          required
          accept="image/jpeg,image/png,image/webp,application/pdf"
          className="field cursor-pointer text-xs file:mr-3 file:rounded-md file:border-0 file:bg-coffee file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-cream"
        />
        <p className="mt-1.5 text-[0.7rem] text-mocha">
          JPG, PNG, WEBP, atau PDF. Maksimal 8 MB.
        </p>
      </div>
      <div>
        <label className="field-label" htmlFor="proof_note">
          Catatan (opsional)
        </label>
        <input
          id="proof_note"
          name="note"
          maxLength={300}
          className="field text-sm"
          placeholder="Contoh: transfer dari BCA a.n. nama pengirim"
        />
      </div>
      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        <UploadIcon className="h-4 w-4" />
        {pending ? "Mengunggah…" : "Kirim bukti pembayaran"}
      </button>
    </form>
  );
}
