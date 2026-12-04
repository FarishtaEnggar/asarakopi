import { db, DEFAULT_SETTINGS } from "./db";

export type Settings = Record<string, string>;

export function getSettings(): Settings {
  const rows = db.prepare("SELECT key, value FROM settings").all() as {
    key: string;
    value: string;
  }[];
  const settings = { ...DEFAULT_SETTINGS };
  for (const row of rows) settings[row.key] = row.value;
  return settings;
}

export function getSetting(key: string): string {
  return getSettings()[key] ?? DEFAULT_SETTINGS[key] ?? "";
}

export function saveSettings(values: Record<string, string>): void {
  const upsert = db.prepare(
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
  );
  const allowed = new Set(Object.keys(DEFAULT_SETTINGS));
  const tx = db.transaction((entries: [string, string][]) => {
    for (const [key, value] of entries) {
      if (allowed.has(key)) upsert.run(key, value);
    }
  });
  tx(Object.entries(values));
}

export function paymentWindowHours(): number {
  const hours = Number(getSetting("payment_window_hours"));
  return Number.isFinite(hours) && hours >= 1 && hours <= 720 ? Math.floor(hours) : 24;
}

export function whatsappLink(settings: Record<string, string>, message?: string): string {
  const phone = (settings.whatsapp || "").replace(/[^0-9]/g, "");
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${phone}${text}`;
}
