"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BASE_PATH } from "@/lib/base-path";

export function OrderLiveRefresh({
  code,
  initialUpdatedAt,
}: {
  code: string;
  initialUpdatedAt: string;
}) {
  const router = useRouter();
  const lastUpdated = useRef(initialUpdatedAt);
  const [notice, setNotice] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const source = new EventSource(
      `${BASE_PATH}/api/orders/${encodeURIComponent(code)}/events`,
    );

    const onOrder = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data) as { updatedAt?: string };
        if (data.updatedAt && data.updatedAt !== lastUpdated.current) {
          lastUpdated.current = data.updatedAt;
          setNotice(true);
          router.refresh();
          if (timer.current) window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setNotice(false), 5000);
        }
      } catch {
        // ignore malformed events
      }
    };

    source.addEventListener("order", onOrder as EventListener);

    return () => {
      source.removeEventListener("order", onOrder as EventListener);
      source.close();
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [code, router]);

  if (!notice) return null;

  return (
    <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm text-sky-900">
      <span>Status pesanan diperbarui otomatis.</span>
      <button
        type="button"
        onClick={() => setNotice(false)}
        className="text-xs font-semibold underline underline-offset-4"
      >
        Tutup
      </button>
    </div>
  );
}
