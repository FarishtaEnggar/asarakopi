"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { BASE_PATH } from "@/lib/base-path";

export function AdminLiveRefresh() {
  const router = useRouter();
  const timer = useRef<number | null>(null);
  const lastKey = useRef("");

  useEffect(() => {
    const source = new EventSource(`${BASE_PATH}/api/admin/orders/events`);

    const onOrders = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data) as { count?: number; latest?: string };
        const key = `${data.count ?? ""}|${data.latest ?? ""}`;
        if (!lastKey.current) {
          lastKey.current = key;
          return;
        }
        if (key === lastKey.current) return;
        lastKey.current = key;
        if (timer.current) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => router.refresh(), 800);
      } catch {
        // ignore malformed events
      }
    };

    const onReady = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data) as { count?: number; latest?: string };
        lastKey.current = `${data.count ?? ""}|${data.latest ?? ""}`;
      } catch {
        // ignore malformed events
      }
    };

    source.addEventListener("ready", onReady as EventListener);
    source.addEventListener("orders", onOrders as EventListener);

    return () => {
      source.removeEventListener("ready", onReady as EventListener);
      source.removeEventListener("orders", onOrders as EventListener);
      source.close();
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [router]);

  return null;
}
