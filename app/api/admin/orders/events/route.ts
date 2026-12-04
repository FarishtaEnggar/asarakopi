import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return new Response("Unauthorized", { status: 401 });
  }

  const encoder = new TextEncoder();
  let cleanup = () => {};
  let closed = false;

  const snapshot = () =>
    db
      .prepare(
        "SELECT COUNT(*) AS count, COALESCE(MAX(updated_at), '') AS latest FROM orders",
      )
      .get() as { count: number; latest: string };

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

      let data = snapshot();
      let lastKey = `${data.count}|${data.latest}`;
      send("ready", data);

      const poll = setInterval(() => {
        if (closed) return;
        try {
          data = snapshot();
          const key = `${data.count}|${data.latest}`;
          if (key !== lastKey) {
            lastKey = key;
            send("orders", data);
          }
        } catch {
          send("error", { message: "Gagal membaca daftar pesanan." });
          cleanup();
        }
      }, 3000);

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
