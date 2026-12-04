import Link from "next/link";
import { getSettings, whatsappLink } from "@/lib/settings";
import { SectionHeading } from "@/components/ui";
import { WhatsappIcon, InstagramIcon, TruckIcon, UploadIcon } from "@/components/icons";

export const metadata = { title: "Bantuan" };

const FAQS = [
  {
    q: "Bagaimana cara memesan?",
    a: "Pilih kopi di halaman menu, masukkan ke keranjang, lalu checkout. Pesanan tersimpan di akunmu dan bisa dipantau di menu Akun.",
  },
  {
    q: "Kenapa ongkir belum muncul saat checkout?",
    a: "Kami mengonfirmasi ongkir secara manual agar sesuai dengan kurir dan layanan yang tersedia untuk alamatmu. Setelah admin menghitung, total pembayaran muncul di halaman pesanan.",
  },
  {
    q: "Bagaimana cara membayar?",
    a: "Transfer ke rekening toko atau QRIS. Detail rekening selalu ditampilkan di halaman pesanan setelah ongkir dikonfirmasi. Setelah membayar, unggah bukti pembayaran di website.",
  },
  {
    q: "Berapa lama batas waktu pembayaran?",
    a: "Batas waktu diatur admin dan ditampilkan di halaman pesanan. Jika terlewat, pesanan otomatis kedaluwarsa dan stok dikembalikan.",
  },
  {
    q: "Apakah bisa dikirim ke seluruh Indonesia?",
    a: "Ya. Kurir dipilih admin berdasarkan alamat tujuan. Nomor resi akan muncul di halaman pesanan setelah dikirim.",
  },
  {
    q: "Apakah bisa membatalkan pesanan?",
    a: "Bisa selama pembayaran belum diverifikasi. Buka halaman pesanan lalu tekan Batalkan pesanan. Stok otomatis dikembalikan.",
  },
  {
    q: "Bagaimana menyimpan kopi?",
    a: "Simpan di kulkas dan nikmati dingin. Tanpa pengawet tambahan, sebaiknya diminum dalam beberapa hari setelah diterima.",
  },
];

export default async function HelpPage() {
  const settings = getSettings();
  const helpHref = whatsappLink(settings, "Halo Asara Kopi, saya butuh bantuan.");
  const igHref = `https://instagram.com/${settings.instagram}`;

  return (
    <div className="wrap py-12 lg:py-16">
      <SectionHeading
        eyebrow="Bantuan"
        title="Semua yang perlu kamu tahu"
        description="Pemesanan, pembayaran, dan pengiriman Asara Kopi. Kalau masih ada yang belum jelas, admin siap membantu lewat WhatsApp."
      />

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        <a href={helpHref} target="_blank" rel="noreferrer" className="card p-5 transition hover:border-caramel/40">
          <WhatsappIcon className="h-5 w-5 text-caramel" />
          <h2 className="mt-3 font-display text-lg text-ink">WhatsApp</h2>
          <p className="mt-1 text-xs leading-relaxed text-mocha">
            Tanya stok, rasa, atau pengiriman ke kotamu. Balasan langsung dari admin.
          </p>
        </a>
        <a href={igHref} target="_blank" rel="noreferrer" className="card p-5 transition hover:border-caramel/40">
          <InstagramIcon className="h-5 w-5 text-caramel" />
          <h2 className="mt-3 font-display text-lg text-ink">Instagram</h2>
          <p className="mt-1 text-xs leading-relaxed text-mocha">
            Lihat keseharian Asara dan update batch terbaru di @{settings.instagram}.
          </p>
        </a>
        <Link href="/account" className="card p-5 transition hover:border-caramel/40">
          <TruckIcon className="h-5 w-5 text-caramel" />
          <h2 className="mt-3 font-display text-lg text-ink">Lacak pesanan</h2>
          <p className="mt-1 text-xs leading-relaxed text-mocha">
            Status, bukti pembayaran, dan nomor resi ada di menu Akun.
          </p>
        </Link>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
        <div>
          <h2 className="font-display text-2xl text-ink">Pertanyaan yang sering muncul</h2>
          <div className="mt-5 divide-y divide-line border-y border-line">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-coffee">
                  {faq.q}
                  <span className="text-caramel transition group-open:rotate-45">＋</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-mocha">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <p className="eyebrow">Pembayaran</p>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs text-mocha">Bank</dt>
                <dd className="font-semibold text-coffee">{settings.bank_name}</dd>
              </div>
              <div>
                <dt className="text-xs text-mocha">Nomor rekening</dt>
                <dd className="font-mono font-semibold text-coffee">
                  {settings.bank_account_number}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-mocha">Atas nama</dt>
                <dd className="font-semibold text-coffee">{settings.bank_account_name}</dd>
              </div>
              <div>
                <dt className="text-xs text-mocha">QRIS</dt>
                <dd className="leading-relaxed text-mocha">{settings.qris_note}</dd>
              </div>
            </dl>
          </div>

          <div className="card p-5">
            <p className="eyebrow">Pengiriman</p>
            <p className="mt-3 text-sm leading-relaxed text-mocha">{settings.shipping_note}</p>
            <p className="mt-3 flex items-center gap-2 text-xs text-mocha">
              <UploadIcon className="h-4 w-4 text-caramel" />
              Bukti pembayaran diunggah di halaman pesanan.
            </p>
          </div>

          <div className="card p-5">
            <p className="eyebrow">Lokasi</p>
            <p className="mt-3 text-sm font-medium text-coffee">{settings.location}</p>
            <p className="mt-1 text-xs leading-relaxed text-mocha">
              Pengambilan langsung bisa diatur lewat WhatsApp, tergantung ketersediaan admin.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
