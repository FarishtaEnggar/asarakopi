import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { db, nowIso, UPLOADS_PATH } from "./db";

const MAX_SIZE = 8 * 1024 * 1024;
const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

export type SavedFile = { id: string; mime: string; size: number };

/** Writes the uploaded bytes to disk and records the file. */
export async function saveUploadAsync(
  file: File,
  kind: "product" | "proof",
): Promise<SavedFile> {
  const mime = file.type;
  const ext = ALLOWED[mime];
  if (!ext) throw new Error("Format berkas harus JPG, PNG, WEBP, atau PDF.");
  if (file.size <= 0) throw new Error("Berkas kosong.");
  if (file.size > MAX_SIZE) throw new Error("Ukuran berkas maksimal 8 MB.");

  const id = `${crypto.randomBytes(16).toString("hex")}.${ext}`;
  fs.mkdirSync(UPLOADS_PATH, { recursive: true });
  const bytes = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(path.join(/* turbopackIgnore: true */ UPLOADS_PATH, id), bytes);

  db.prepare("INSERT INTO files (id, mime, size, kind, created_at) VALUES (?, ?, ?, ?, ?)").run(
    id,
    mime,
    file.size,
    kind,
    nowIso(),
  );
  return { id, mime, size: file.size };
}

export function getFile(id: string) {
  return db.prepare("SELECT * FROM files WHERE id = ?").get(id) as
    | { id: string; mime: string; size: number; kind: string; created_at: string }
    | undefined;
}

export function readFileBytes(id: string): Buffer | null {
  const safe = path.basename(id);
  const target = path.join(UPLOADS_PATH, safe);
  if (!fs.existsSync(target)) return null;
  return fs.readFileSync(target);
}
