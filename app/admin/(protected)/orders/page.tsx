import Link from "next/link";
import { listOrdersAdmin, statusInfo, ORDER_STATUS } from "@/lib/orders";
import { formatDate, formatRupiah } from "@/lib/money";
import { StatusBadge } from "@/components/ui";
import { AdminLiveRefresh } from "@/components/AdminLiveRefresh";

export const metadata = { title: "Pesanan admin" };

const TABS = [
  { key: "all", label: "Semua" },
  { key: "awaiting_shipping", label: "Konfirmasi ongkir" },
  { key: "awaiting_payment", label: "Menunggu bayar" },
  { key: "awaiting_verification", label: "Verifikasi" },
  { key: "payment_rejected", label: "Ditolak" },
  { key: "paid", label: "Terbayar" },
  { key: "processing", label: "Diproses" },
  { key: "shipped", label: "Dikirim" },
  { key: "completed", label: "Selesai" },
  { key: "cancelled", label: "Batal / kedaluwarsa" },
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { status = "all", q = "" } = await searchParams;
  const all = listOrdersAdmin();
  const query = q.trim().toLowerCase();

  const filtered = all.filter((order) => {
    const matchesStatus =
      status === "all"
        ? true
        : status === "cancelled"
          ? ["cancelled", "expired"].includes(order.status)
          : order.status === status;
    const matchesQuery =
      !query ||
      order.code.toLowerCase().includes(query) ||
      order.ship_name.toLowerCase().includes(query) ||
      order.ship_phone.includes(query);
    return matchesStatus && matchesQuery;
  });

  return (
    <div>
      <AdminLiveRefresh />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Penjualan</p>
          <h1 className="mt-1.5 font-display text-3xl text-ink">Pesanan</h1>
          <p className="mt-1 text-sm text-mocha">
            Konfirmasi ongkir, verifikasi pembayaran, dan kirim pesanan.
          </p>
        </div>
        <form className="flex items-center gap-2">
          <input type="hidden" name="status" value={status} />
          <input
            name="q"
            defaultValue={q}
            className="field h-9 w-52 py-1.5 text-sm"
            placeholder="Cari kode / nama / WA"
          />
          <button type="submit" className="btn btn-outline btn-sm">
            Cari
          </button>
        </form>
      </div>

      <div className="mt-5 flex gap-1.5 overflow-x-auto pb-1">
        {TABS.map((tab) => {
          const active = tab.key === status;
          return (
            <Link
              key={tab.key}
              href={`/admin/orders?status=${tab.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-coffee bg-coffee text-cream"
                  : "border-line bg-paper text-coffee hover:border-caramel/50"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="card mt-5 px-6 py-14 text-center">
          <p className="font-display text-xl text-ink">Tidak ada pesanan</p>
          <p className="mt-1.5 text-sm text-mocha">
            Pesanan yang masuk akan muncul di sini secara otomatis.
          </p>
        </div>
      ) : (
        <div className="card mt-5 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line bg-cream/50 text-[0.65rem] uppercase tracking-[0.12em] text-mocha">
              <tr>
                <th className="px-4 py-3 font-bold">Pesanan</th>
                <th className="px-4 py-3 font-bold">Pelanggan</th>
                <th className="px-4 py-3 font-bold">Tanggal</th>
                <th className="px-4 py-3 font-bold">Total</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 text-right font-bold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((order) => {
                const info = statusInfo(order.status);
                return (
                  <tr key={order.id} className="transition hover:bg-cream/40">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-coffee">{order.code}</p>
                      <p className="text-[0.68rem] text-mocha">
                        {order.courier ?? "kurir belum diatur"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-coffee">{order.ship_name}</p>
                      <p className="text-[0.68rem] text-mocha">{order.ship_phone}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-mocha">
                      {formatDate(order.created_at)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-ink">
                      {formatRupiah(order.total)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge label={info.short} tone={info.tone} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="btn btn-outline btn-sm"
                      >
                        Buka
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-4 text-[0.7rem] text-mocha">
        {filtered.length} dari {all.length} pesanan ditampilkan.{" "}
        {Object.entries(ORDER_STATUS).length} status tersedia.
      </p>
    </div>
  );
}
