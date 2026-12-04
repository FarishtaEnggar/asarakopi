import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getFile, readFileBytes } from "@/lib/files";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  const file = getFile(name);
  if (!file) {
    return NextResponse.json({ error: "Berkas tidak ditemukan." }, { status: 404 });
  }

  if (file.kind !== "product") {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Tidak diizinkan." }, { status: 401 });
    }
    if (session.role !== "admin") {
      const owns = db
        .prepare(
          `SELECT 1 FROM payment_proofs p
           JOIN orders o ON o.id = p.order_id
           WHERE p.file_id = ? AND o.user_id = ?`,
        )
        .get(name, session.uid);
      if (!owns) {
        return NextResponse.json({ error: "Tidak diizinkan." }, { status: 403 });
      }
    }
  }

  const bytes = readFileBytes(name);
  if (!bytes) {
    return NextResponse.json({ error: "Berkas tidak ditemukan." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      "Content-Type": file.mime,
      "Content-Length": String(bytes.length),
      "Cache-Control":
        file.kind === "product"
          ? "public, max-age=86400, immutable"
          : "private, no-store",
      "Content-Disposition": `inline; filename="${file.id.replace(/[^a-zA-Z0-9._-]/g, "")}"`,
    },
  });
}
