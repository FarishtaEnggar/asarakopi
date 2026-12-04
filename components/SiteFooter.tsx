import Link from "next/link";
import { Logo } from "./ui";
import { InstagramIcon, WhatsappIcon } from "./icons";
import type { Settings } from "@/lib/settings";

export function SiteFooter({
  settings,
  whatsappHref,
}: {
  settings: Settings;
  whatsappHref: string;
}) {
  return (
    <footer className="mt-24 bg-coffee text-cream/80">
      <div className="wrap py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <span className="inline-flex items-baseline gap-2 text-cream">
              <span className="font-display text-3xl">Asara</span>
              <span className="text-[0.6rem] font-bold uppercase tracking-[0.32em] text-cream/60">
                Kopi
              </span>
            </span>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/65">
              {settings.tagline}. Kopi botolan homemade dari {settings.location}, dibuat
              per batch dan dikirim ke seluruh Indonesia.
            </p>
            <div className="mt-6 flex items-center gap-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="btn btn-sm border border-cream/25 text-cream hover:bg-cream/10"
              >
                <WhatsappIcon className="h-4 w-4" /> WhatsApp
              </a>
              <a
                href={`https://instagram.com/${settings.instagram}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-sm border border-cream/25 text-cream hover:bg-cream/10"
              >
                <InstagramIcon className="h-4 w-4" /> Instagram
              </a>
            </div>
          </div>

          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.24em] text-cream/45">
              Jelajahi
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link className="transition hover:text-white" href="/products">Kopi</Link></li>
              <li><Link className="transition hover:text-white" href="/#cerita">Cerita Asara</Link></li>
              <li><Link className="transition hover:text-white" href="/bantuan">Bantuan & pengiriman</Link></li>
              <li><Link className="transition hover:text-white" href="/account">Akun saya</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.24em] text-cream/45">
              Toko
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>{settings.location}</li>
              <li>Kirim ke seluruh Indonesia</li>
              <li>Pembayaran transfer / QRIS</li>
              <li className="text-cream/55">Senin–Sabtu, 09.00–18.00</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-cream/15 pt-6 text-xs text-cream/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Asara Kopi. Dibuat dengan asa.</p>
          <div className="flex items-center gap-4">
            <span>Harga dalam Rupiah</span>
            <Link href="/admin" className="transition hover:text-cream">
              Admin toko
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
