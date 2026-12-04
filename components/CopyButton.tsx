"use client";

import { useState } from "react";

export function CopyButton({ value, label = "Salin" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1600);
        } catch {
          setCopied(false);
        }
      }}
      className="rounded-md border border-line bg-paper px-2 py-1 text-[0.65rem] font-semibold text-coffee transition hover:border-caramel/60"
    >
      {copied ? "Tersalin" : label}
    </button>
  );
}
