import Link from "next/link";
import { CoffeeBottle } from "@/components/CoffeeBottle";
import { ProductCard } from "@/components/ProductCard";
import { ArrowRightIcon, WhatsappIcon } from "@/components/icons";
import { SectionHeading } from "@/components/ui";
import { getActiveProducts } from "@/lib/catalog";
import { formatRupiah } from "@/lib/money";
import { getSettings, whatsappLink } from "@/lib/settings";

export default async function HomePage() {
  const products = getActiveProducts();
  const settings = getSettings();
  const helpHref = whatsappLink(
    settings,
    "Halo Asara Kopi, saya ingin bertanya sebelum memesan.",
  );
  const featured = products[0];

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-gradient-to-br from-sand/80 to-transparent blur-2xl"
        />
        <div className="wrap relative grid items-center gap-12 pb-16 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-24 lg:pt-20">
          <div>
            <p className="eyebrow flex items-center gap-3">
              <span className="h-px w-8 bg-caramel/60" />
              {settings.tagline}
            </p>
            <h1 className="mt-5 text-balance text-[2.6rem] leading-[1.05] text-ink sm:text-6xl">
              Kopi botolan,
              <br />
              diseduh dari <em className="italic text-caramel">asa</em>.
            </h1>
            <p className="mt-6 max-w-md text-pretty text-[0.98rem] leading-relaxed text-mocha">
              Kopi susu homemade yang dibuat per batch di {settings.location}. Bahan
              pilihan, tanpa buru-buru—lalu dikirim ke seluruh Indonesia.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/products" className="btn btn-primary">
                Pesan sekarang <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link href="#cerita" className="btn btn-outline">
                Kenali Asara
              </Link>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
              <div>
                <dt className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-mocha/80">
                  Dibuat
                </dt>
                <dd className="mt-1 text-sm font-semibold text-coffee">Per batch</dd>
              </div>
              <div className="border-l border-line pl-4">
                <dt className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-mocha/80">
                  Pengiriman
                </dt>
                <dd className="mt-1 text-sm font-semibold text-coffee">Seluruh Indonesia</dd>
              </div>
              <div className="border-l border-line pl-4">
                <dt className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-mocha/80">
                  Basis
                </dt>
                <dd className="mt-1 text-sm font-semibold text-coffee">
                  {settings.location}
                </dd>
              </div>
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="relative overflow-hidden rounded-[2.75rem] border border-line bg-[radial-gradient(circle_at_50%_18%,#fffaf2_0%,#f0e4d2_48%,#dfc9a9_100%)] px-6 pb-10 pt-14">
              <div className="absolute inset-x-8 top-6 flex items-center justify-between text-[0.6rem] font-bold uppercase tracking-[0.28em] text-mocha/65">
                <span>Homemade</span>
                <span>Bottled coffee</span>
              </div>
              <CoffeeBottle className="mx-auto h-[24rem] w-auto animate-floaty drop-shadow-[0_28px_36px_rgba(75,50,35,0.28)] sm:h-[28rem]" />
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-coffee/10 to-transparent" />
            </div>

            <div className="card absolute -left-3 bottom-8 hidden px-4 py-3 shadow-[0_16px_30px_-20px_rgba(75,50,35,0.6)] sm:block">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-caramel">
                Mulai dari
              </p>
              <p className="font-display text-lg text-ink">
                {featured ? formatRupiah(featured.min_price) : "Rp 25.000"}
              </p>
            </div>

            <div className="card absolute -right-2 top-12 hidden rotate-3 px-4 py-2.5 sm:block">
              <p className="text-[0.65rem] font-semibold text-coffee">
                ☕ Fresh from {settings.location.split(",")[0]}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="overflow-hidden border-y border-line bg-cream-deep/60 py-3.5">
        <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap text-[0.66rem] font-bold uppercase tracking-[0.3em] text-coffee/55">
          {Array.from({ length: 2 }).map((_, group) => (
            <span key={group} className="flex items-center gap-8">
              <span>Dari Asa Jadi Rasa</span>
              <span className="text-caramel">✦</span>
              <span>Homemade bottled coffee</span>
              <span className="text-caramel">✦</span>
              <span>Dibuat per batch</span>
              <span className="text-caramel">✦</span>
              <span>Kirim seluruh Indonesia</span>
              <span className="text-caramel">✦</span>
              <span>Serua, Ciputat</span>
              <span className="text-caramel">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* PRODUK */}
      <section className="wrap py-20 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Menu"
            title="Kopi yang sedang tersedia"
            description="Setiap botol dibuat dengan takaran yang sama, dari batch yang sama. Pilih varian favoritmu, kami siapkan setelah pesanan masuk."
          />
          <Link
            href="/products"
            className="btn btn-outline btn-sm"
          >
            Lihat semua <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10">
          {products.length === 0 ? (
            <div className="card px-6 py-12 text-center">
              <p className="font-display text-xl text-ink">Menu sedang disiapkan</p>
              <p className="mt-2 text-sm text-mocha">
                Admin belum menambahkan produk. Silakan cek kembali sebentar lagi.
              </p>
            </div>
          ) : products.length === 1 ? (
            <div className="mx-auto max-w-md">
              <ProductCard product={products[0]} />
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* NILAI */}
      <section className="border-y border-line bg-paper/60">
        <div className="wrap grid gap-8 py-12 sm:grid-cols-3">
          {[
            {
              title: "Homemade, bukan massal",
              body: "Diseduh dan dibotolkan dalam batch kecil supaya rasa tetap konsisten.",
            },
            {
              title: "Bahan yang jelas",
              body: "Kopi, susu, dan gula dengan takaran yang kami uji sendiri di dapur.",
            },
            {
              title: "Dikirim dengan hati",
              body: "Dikemas aman untuk perjalanan. Ongkir dikonfirmasi admin setelah checkout.",
            },
          ].map((item, index) => (
            <div key={item.title} className="flex gap-4">
              <span className="font-display text-2xl text-caramel/70">
                0{index + 1}
              </span>
              <div>
                <h3 className="font-display text-lg text-ink">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-mocha">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CARA PESAN */}
      <section className="wrap py-20 lg:py-24">
        <SectionHeading
          align="center"
          eyebrow="Cara pesan"
          title="Tiga langkah, kopi di tangan"
          description="Pesan kapan saja—tidak perlu menunggu jadwal batch. Semua pesanan tercatat di website."
        />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Pilih kopi",
              body: "Tentukan varian dan jumlah botol, lalu masukkan ke keranjang.",
            },
            {
              step: "02",
              title: "Checkout & konfirmasi ongkir",
              body: "Isi alamat. Admin menghitung ongkir dan mengirim total pembayaran.",
            },
            {
              step: "03",
              title: "Bayar & terima",
              body: "Transfer atau QRIS, unggah bukti, lalu kami proses dan kirim.",
            },
          ].map((item) => (
            <div key={item.step} className="card relative p-6">
              <span className="font-display text-4xl text-sand">{item.step}</span>
              <h3 className="mt-3 font-display text-xl text-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mocha">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CERITA */}
      <section id="cerita" className="scroll-mt-24 border-y border-line bg-cream-deep/40">
        <div className="wrap grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-24">
          <div className="relative">
            <div className="overflow-hidden rounded-[2.5rem] border border-line bg-gradient-to-br from-paper to-sand/70 px-8 pb-10 pt-12">
              <p className="eyebrow">Sejak awal</p>
              <p className="mt-4 font-display text-3xl leading-snug text-coffee sm:text-4xl">
                “Dari asa,
                <br />
                jadi rasa.”
              </p>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-mocha">
                Asara lahir dari kebiasaan kecil: menyeduh kopi untuk orang terdekat,
                lalu ingin membagikannya lebih luas. Nama Asara diambil dari asa—harapan
                yang sederhana, yaitu secangkir kopi yang bisa dinikmati siapa saja.
              </p>
              <div className="mt-8 flex items-center gap-3">
                <span className="h-px w-10 bg-caramel/50" />
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-mocha">
                  {settings.location}
                </span>
              </div>
              <CoffeeBottle className="pointer-events-none absolute -bottom-16 -right-10 h-56 rotate-12 opacity-25" />
            </div>
          </div>

          <div>
            <SectionHeading
              eyebrow="Cerita kami"
              title="Dibuat oleh tangan, untuk momen kecil"
              description="Kami tidak membuat kopi dalam jumlah besar. Setiap batch disiapkan setelah pesanan masuk, supaya yang sampai di tanganmu masih segar dan terasa seperti buatan rumah."
            />
            <ul className="mt-8 space-y-4">
              {[
                "Dibotolkan manual, satu per satu.",
                "Tanpa pengawet tambahan; simpan di kulkas.",
                "Batch kecil, kualitas yang sama tiap kali.",
                "Dikirim ke seluruh Indonesia lewat kurir pilihan admin.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-coffee">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-caramel" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/bantuan" className="btn btn-outline btn-sm">
                Baca info pengiriman
              </Link>
              <a
                href={`https://instagram.com/${settings.instagram}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost btn-sm"
              >
                @{settings.instagram}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="wrap py-20">
        <div className="relative overflow-hidden rounded-[2.25rem] bg-coffee px-7 py-12 text-cream sm:px-12">
          <div
            aria-hidden="true"
            className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-cream/10"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-32 -left-16 h-72 w-72 rounded-full bg-caramel/20 blur-2xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.26em] text-cream/55">
                Ada pertanyaan?
              </p>
              <h2 className="mt-3 text-balance font-display text-3xl leading-tight text-cream sm:text-4xl">
                Kami siap bantu sebelum kamu memesan.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-cream/65">
                Tanya soal rasa, ukuran, atau pengiriman ke kotamu—balasan langsung
                dari admin Asara.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={helpHref} target="_blank" rel="noreferrer" className="btn btn-caramel">
                <WhatsappIcon className="h-4 w-4" /> Chat WhatsApp
              </a>
              <Link
                href="/products"
                className="btn border border-cream/25 text-cream hover:bg-cream/10"
              >
                Pesan sekarang
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
