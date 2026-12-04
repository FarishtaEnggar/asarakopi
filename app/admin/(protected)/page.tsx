import Link from "next/link";
import { getAllProducts } from "@/lib/catalog";
import { listOrdersAdmin, orderStatusCounts, statusInfo } from "@/lib/orders";
import { formatDate, formatRupiah } from "@/lib/money";
import { StatusBadge } from "@/components/ui";
import { ArrowRightIcon, WhatsappIcon } from "@/components/icons";
import { whatsappLink, getSettings } from "@/lib/settings";
import { AdminLiveRefresh } from "@/components/AdminLiveRefresh";

export const metadata = { title: "Ringkasan admin" };

export default async function AdminDashboardPage() {
  const counts = orderStatusCounts();
  const orders = listOrdersAdmin();
  const recent = orders.slice(0, 6);
  const products = getAllProducts();
  const settings = getSettings();

  const needAction =
    (counts.awaiting_shipping ?? 0) +
    (counts.awaiting_verification ?? 0) +
    (counts.payment_rejected ?? 0);

  const lowStock = products
    .flatMap((product) =>
      product.variants
        .filter((variant) => variant.is_active === 1 && variant.stock <= 5)
        .map((variant) => ({ product, variant })),
    )
    .slice(0, 6);

  const stats = [
    {
      label: "Perlu tindakan",
      value: needAction,
      hint: "Konfirmasi ongkir atau verifikasi bukti",
      href: "/admin/orders",
      accent: true,
    },
    {
      label: "Menunggu pembayaran",
      value: counts.awaiting_payment ?? 0,
      hint: "Pelanggan belum mengunggah bukti",
      href: "/admin/orders?status=awaiting_payment",
    },
    {
      label: "Sedang diproses",
      value: (counts.paid ?? 0) + (counts.processing ?? 0),
      hint: "Siap disiapkan dan dikirim",
      href: "/admin/orders?status=processing",
    },
    {
      label: "Selesai",
      value: counts.completed ?? 0,
      hint: "Total pesanan yang tuntas",
      href: "/admin/orders?status=completed",
    },
  ];

  return (
    <div>
      <AdminLiveRefresh />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1 className="mt-1.5 font-display text-3xl text-ink">Ringkasan toko</h1>
          <p className="mt-1 text-sm text-mocha">
            Semua pesanan dan produk Asara Kopi dalam satu tempat.
          </p>
        </div>
        <a
          href={whatsappLink(settings, "Halo, saya admin Asara Kopi.")}
          target="_blank"
          rel="noreferrer"
          className="btn btn-outline btn-sm"
        >
          <WhatsappIcon className="h-4 w-4" /> WhatsApp toko
        </a>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className={`card p-5 transition hover:border-caramel/40 ${
              stat.accent ? "border-caramel/40 bg-caramel/[0.06]" : ""
            }`}
          >
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-mocha">
              {stat.label}
            </p>
            <p className="mt-2 font-display text-4xl text-ink">{stat.value}</p>
            <p className="mt-1 text-[0.7rem] leading-relaxed text-mocha">{stat.hint}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.4fr_0.6fr]">
        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-ink">Pesanan terbaru</h2>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-caramel"
            >
              Semua pesanan <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="card mt-3 px-5 py-10 text-center text-sm text-mocha">
              Belum ada pesanan masuk.
            </div>
          ) : (
            <div className="card mt-3 overflow-hidden">
              <ul className="divide-y divide-line">
                {recent.map((order) => {
                  const info = statusInfo(order.status);
                  return (
                    <li key={order.id}>
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition hover:bg-cream/50"
                      >
                        <div>
                          <p className="text-sm font-semibold text-coffee">{order.code}</p>
                          <p className="mt-0.5 text-[0.7rem] text-mocha">
                            {order.ship_name} · {formatDate(order.created_at)}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <StatusBadge label={info.short} tone={info.tone} />
                          <span className="text-sm font-semibold text-ink">
                            {formatRupiah(order.total)}
                          </span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>

        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-ink">Stok menipis</h2>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-caramel"
            >
              Kelola
            </Link>
          </div>

          {lowStock.length === 0 ? (
            <div className="card mt-3 px-5 py-8 text-center text-xs leading-relaxed text-mocha">
              Semua varian punya stok di atas 5 botol.
            </div>
          ) : (
            <ul className="card mt-3 divide-y divide-line">
              {lowStock.map(({ product, variant }) => (
                <li
                  key={variant.id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-coffee">{product.name}</p>
                    <p className="text-[0.7rem] text-mocha">{variant.name}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[0.65rem] font-bold ${
                      variant.stock <= 0
                        ? "bg-red-100 text-red-800"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {variant.stock} botol
                  </span>
                </li>
              ))}
            </ul>
          )}

          <Link href="/admin/products/new" className="btn btn-outline btn-sm mt-4 w-full">
            + Tambah produk
          </Link>
        </section>
      </div>
    </div>
  );
}
