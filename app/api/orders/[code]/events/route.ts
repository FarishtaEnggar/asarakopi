import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type OrderSnapshot = {
  id: number;
  user_id: number;
  status: string;
  updated_at: string;
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const session = await getSession();
  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { code } = await params;
  const order = db
    .prepare("SELECT id, user_id, status, updated_at FROM orders WHERE code = ?")
    .get(code) as OrderSnapshot | undefined;

  if (!order) return new Response("Not found", { status: 404 });
  if (session.role !== "admin" && order.user_id !== session.uid) {
    return new Response("Forbidden", { status: 403 });
  }

  const encoder = new TextEncoder();
  let cleanup = () => {};
  let closed = false;

  const stream = new ReadableStream({
    start(controller) {
      const send = (event: string, data: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(
            encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
          );
        } catch {
          cleanup();
        }
      };

      let lastKey = `${order.status}|${order.updated_at}`;
      send("ready", { status: order.status, updatedAt: order.updated_at });

      const poll = setInterval(() => {
        if (closed) return;
        try {
          const row = db
            .prepare("SELECT status, updated_at FROM orders WHERE id = ?")
            .get(order.id) as { status: string; updated_at: string } | undefined;
          if (!row) {
            send("deleted", {});
            cleanup();
            return;
          }
          const key = `${row.status}|${row.updated_at}`;
          if (key !== lastKey) {
            lastKey = key;
            send("order", { status: row.status, updatedAt: row.updated_at });
          }
        } catch {
          send("error", { message: "Gagal membaca status pesanan." });
          cleanup();
        }
      }, 2000);

      const heartbeat = setInterval(() => send("ping", { at: Date.now() }), 20000);

      cleanup = () => {
        if (closed) return;
        closed = true;
        clearInterval(poll);
        clearInterval(heartbeat);
        try {
          controller.close();
        } catch {
          // already closed
        }
      };

      request.signal.addEventListener("abort", cleanup);
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
