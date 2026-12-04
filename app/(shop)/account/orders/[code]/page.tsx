import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getOrderByCode, statusInfo } from "@/lib/orders";
import { getSettings, whatsappLink } from "@/lib/settings";
import { formatDate, formatRupiah } from "@/lib/money";
import { StatusBadge } from "@/components/ui";
import { ArrowLeftIcon, CheckIcon, TruckIcon, WhatsappIcon } from "@/components/icons";
import { CopyButton } from "@/components/CopyButton";
import { UploadProofForm } from "@/components/UploadProofForm";
import { ConfirmSubmit } from "@/components/ConfirmSubmit";
import { ClearCartOnMount } from "@/components/ClearCartOnMount";
import { OrderLiveRefresh } from "@/components/OrderLiveRefresh";
import { cancelMyOrderAction, completeMyOrderAction } from "@/lib/actions/orders";
import { fileUrl } from "@/lib/base-path";

export const metadata = { title: "Detail pesanan" };

const STEPS = ["Pesanan dibuat", "Ongkir & total", "Pembayaran", "Diproses", "Dikirim", "Selesai"];

function stepIndex(status: string): number {
  switch (status) {
    case "awaiting_shipping":
      return 0;
    case "awaiting_payment":
    case "payment_rejected":
      return 1;
    case "awaiting_verification":
      return 2;
    case "paid":
    case "processing":
      return 3;
    case "shipped":
      return 4;
    case "completed":
      return 5;
    default:
      return -1;
  }
}

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{
    created?: string;
    uploaded?: string;
    cancelled?: string;
    completed?: string;
  }>;
}) {
  const { code } = await params;
  const user = await requireUser(`/account/orders/${code}`);
  const data = getOrderByCode(code);
  if (!data || (data.order.user_id !== user.id && user.role !== "admin")) notFound();

  const { order, items, proofs } = data;
  const flags = await searchParams;
  const settings = getSettings();
  const info = statusInfo(order.status);
  const current = stepIndex(order.status);
  const cancelled = ["cancelled", "expired"].includes(order.status);
  const isOwner = order.user_id === user.id;
  const canUpload =
    isOwner && ["awaiting_payment", "payment_rejected"].includes(order.status);
  const canCancel =
    isOwner &&
    ["awaiting_shipping", "awaiting_payment", "awaiting_verification", "payment_rejected"].includes(
      order.status,
    );
  const canComplete = isOwner && order.status === "shipped";
  const helpHref = whatsappLink(
    settings,
    `Halo Asara Kopi, saya ingin menanyakan pesanan ${order.code}.`,
  );
  const latestProof = proofs[0];
  const isPaid = ["paid", "processing", "shipped", "completed"].includes(order.status);

  return (
    <div className="wrap py-10 lg:py-14">
      {flags.created && <ClearCartOnMount />}

      <Link
        href="/account"
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-mocha transition hover:text-caramel"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" /> Pesanan saya
      </Link>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl text-ink">{order.code}</h1>
            <StatusBadge label={info.label} tone={info.tone} />
          </div>
          <p className="mt-1.5 text-xs text-mocha">Dibuat {formatDate(order.created_at)}</p>
        </div>
        <a href={helpHref} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
          <WhatsappIcon className="h-4 w-4" /> Tanya admin
        </a>
      </div>

      <OrderLiveRefresh code={order.code} initialUpdatedAt={order.updated_at} />

      {flags.created && (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <strong>Pesanan berhasil dibuat.</strong> Admin akan mengonfirmasi ongkir, lalu
          total pembayaran muncul di halaman ini.
        </div>
      )}
      {flags.uploaded && (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          Bukti pembayaran sudah dikirim. Kami akan memverifikasinya.
        </div>
      )}
      {flags.cancelled && (
        <div className="mt-6 rounded-xl border border-line bg-paper px-4 py-3 text-sm text-coffee">
          Pesanan sudah dibatalkan.
        </div>
      )}
      {flags.completed && (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          Terima kasih! Pesanan sudah dikonfirmasi diterima dan ditandai selesai.
        </div>
      )}

      {!cancelled ? (
        <div className="mt-8 rounded-2xl border border-line bg-paper/70 p-5">
          <div className="flex items-center justify-between gap-2">
            {STEPS.map((step, index) => (
              <div key={step} className="flex flex-1 flex-col items-center gap-2 text-center">
                <div
                  className={`grid h-7 w-7 place-items-center rounded-full border text-[0.65rem] font-bold ${
                    index < current
                      ? "border-olive bg-olive text-white"
                      : index === current
                        ? "border-caramel bg-caramel text-white"
                        : "border-line bg-cream text-mocha"
                  }`}
                >
                  {index < current ? <CheckIcon className="h-3.5 w-3.5" /> : index + 1}
                </div>
                <span
                  className={`hidden text-[0.62rem] font-semibold uppercase tracking-[0.08em] sm:block ${
                    index <= current ? "text-coffee" : "text-mocha/60"
                  }`}
                >
                  {step}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-4 border-t border-line pt-3 text-center text-xs leading-relaxed text-mocha">
            {info.hint}
          </p>
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50/60 px-5 py-4 text-sm text-red-800">
          {info.hint} {order.admin_note ?? ""}
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-6">
          {/* PEMBAYARAN */}
          <section className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl text-ink">Pembayaran</h2>
              {order.status === "awaiting_payment" && order.payment_due_at && (
                <span className="text-xs font-semibold text-caramel">
                  Bayar sebelum {formatDate(order.payment_due_at)}
                </span>
              )}
            </div>

            {order.status === "awaiting_shipping" && (
              <div className="mt-3 space-y-2 text-sm leading-relaxed text-mocha">
                <p>
                  Pesanan sudah kami terima. Admin sedang menghitung ongkir dan memilih
                  kurir. Total pembayaran akan muncul di sini.
                </p>
                <p className="text-xs">
                  Ongkir dikonfirmasi manual agar sesuai dengan layanan kurir yang benar-benar
                  tersedia untuk alamatmu.
                </p>
              </div>
            )}

            {(order.status === "awaiting_payment" ||
              order.status === "payment_rejected" ||
              order.status === "awaiting_verification") && (
              <div className="mt-4">
                <div className="rounded-xl border border-line bg-cream/60 p-4">
                  <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-mocha">
                    Total yang harus dibayar
                  </p>
                  <p className="mt-1 font-display text-2xl text-ink">
                    {formatRupiah(order.total)}
                  </p>
                  {order.status === "payment_rejected" && order.admin_note && (
                    <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-800">
                      Catatan admin: {order.admin_note}
                    </p>
                  )}
                  <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                    <div className="rounded-lg bg-paper px-3 py-2.5">
                      <p className="text-[0.62rem] font-semibold uppercase tracking-wider text-mocha">
                        {settings.bank_name}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="font-mono text-sm font-semibold tracking-wide text-ink">
                          {settings.bank_account_number}
                        </p>
                        <CopyButton value={settings.bank_account_number} />
                      </div>
                      <p className="mt-0.5 text-xs text-mocha">{settings.bank_account_name}</p>
                    </div>
                    <div className="rounded-lg bg-paper px-3 py-2.5">
                      <p className="text-[0.62rem] font-semibold uppercase tracking-wider text-mocha">
                        QRIS
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-mocha">
                        {settings.qris_note}
                      </p>
                    </div>
                  </div>
                </div>

                {canUpload ? (
                  <UploadProofForm code={order.code} />
                ) : (
                  <p className="mt-4 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2.5 text-xs leading-relaxed text-sky-900">
                    Bukti pembayaran sudah diterima. Admin akan memverifikasi, lalu status
                    pesanan berubah menjadi terbayar.
                  </p>
                )}
              </div>
            )}

            {isPaid && (
              <div className="mt-3 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                <CheckIcon className="mt-0.5 h-4 w-4" />
                <div>
                  <p className="font-semibold">Pembayaran terverifikasi.</p>
                  <p className="mt-0.5 text-xs leading-relaxed">
                    Total {formatRupiah(order.total)} sudah kami terima. Terima kasih!
                  </p>
                </div>
              </div>
            )}

            {order.status === "cancelled" && (
              <p className="mt-3 text-sm text-mocha">
                Pesanan dibatalkan, jadi tidak ada pembayaran yang perlu dilakukan.
              </p>
            )}
            {order.status === "expired" && (
              <p className="mt-3 text-sm text-mocha">
                Batas waktu pembayaran terlewat sehingga pesanan otomatis kedaluwarsa.
              </p>
            )}
          </section>

          {/* ITEM */}
          <section className="card p-5 sm:p-6">
            <h2 className="font-display text-xl text-ink">Item pesanan</h2>
            <ul className="mt-4 divide-y divide-line/80">
              {items.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-coffee">{item.product_name}</p>
                    <p className="mt-0.5 text-xs text-mocha">
                      {item.variant_name} × {item.qty}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-ink">
                    {formatRupiah(item.price * item.qty)}
                  </p>
                </li>
              ))}
            </ul>
            {order.note && (
              <p className="mt-3 rounded-lg bg-cream/60 px-3 py-2 text-xs leading-relaxed text-mocha">
                Catatanmu: {order.note}
              </p>
            )}
          </section>

          {/* PENGIRIMAN */}
          <section className="card p-5 sm:p-6">
            <h2 className="font-display text-xl text-ink">Pengiriman</h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="field-label">Penerima</p>
                <p className="text-sm font-medium text-coffee">{order.ship_name}</p>
                <p className="mt-0.5 text-sm text-mocha">{order.ship_phone}</p>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-mocha">
                  {order.ship_address}
                </p>
              </div>
              <div>
                <p className="field-label">Kurir</p>
                <p className="text-sm font-medium text-coffee">
                  {order.courier ?? "Menunggu konfirmasi admin"}
                </p>
                {order.tracking_number && (
                  <>
                    <p className="field-label mt-4">Nomor resi</p>
                    <div className="flex items-center gap-2">
                      <p className="font-mono text-sm font-semibold text-ink">
                        {order.tracking_number}
                      </p>
                      <CopyButton value={order.tracking_number} />
                    </div>
                  </>
                )}
                <div className="mt-4 flex items-center gap-2 text-xs text-mocha">
                  <TruckIcon className="h-4 w-4 text-caramel" />
                  Dikirim setelah pembayaran terverifikasi.
                </div>
              </div>
            </div>
          </section>

          {canComplete && (
            <section className="card border-caramel/40 bg-caramel/[0.05] p-5 sm:p-6">
              <p className="eyebrow">Konfirmasi penerimaan</p>
              <h2 className="mt-2 font-display text-xl text-ink">
                Sudah menerima pesanan?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-mocha">
                Jika kopi sudah sampai dan sesuai, tekan tombol di bawah. Status pesanan
                akan berubah menjadi <strong className="text-coffee">Selesai</strong>.
              </p>
              <form action={completeMyOrderAction} className="mt-4">
                <input type="hidden" name="code" value={order.code} />
                <ConfirmSubmit
                  className="btn btn-primary w-full"
                  message="Konfirmasi bahwa pesanan sudah diterima dan selesai?"
                >
                  Saya sudah menerima pesanan
                </ConfirmSubmit>
              </form>
            </section>
          )}

          {proofs.length > 0 && (
            <section className="card p-5 sm:p-6">
              <h2 className="font-display text-xl text-ink">Riwayat bukti pembayaran</h2>
              <ul className="mt-4 space-y-3">
                {proofs.map((proof) => (
                  <li
                    key={proof.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-line bg-cream/40 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-coffee">
                        Diunggah {formatDate(proof.created_at)}
                      </p>
                      <p className="truncate text-[0.7rem] text-mocha">
                        {proof.note || "Tanpa catatan"} ·{" "}
                        {proof.status === "verified"
                          ? "Diterima"
                          : proof.status === "rejected"
                            ? "Ditolak"
                            : "Menunggu verifikasi"}
                      </p>
                    </div>
                    <a
                      href={fileUrl(proof.file_id)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline btn-sm shrink-0"
                    >
                      Lihat
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="space-y-4">
          <div className="card h-fit p-5 lg:sticky lg:top-24">
            <h2 className="font-display text-lg text-ink">Ringkasan</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-mocha">
                <dt>Subtotal</dt>
                <dd className="font-medium text-coffee">{formatRupiah(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-mocha">
                <dt>Ongkir</dt>
                <dd className="font-medium text-coffee">
                  {order.status === "awaiting_shipping"
                    ? "Dikonfirmasi admin"
                    : formatRupiah(order.shipping_cost)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base font-semibold text-ink">
                <dt>Total</dt>
                <dd>
                  {order.status === "awaiting_shipping"
                    ? formatRupiah(order.subtotal)
                    : formatRupiah(order.total)}
                </dd>
              </div>
            </dl>

            {canCancel && (
              <form action={cancelMyOrderAction} className="mt-4">
                <input type="hidden" name="code" value={order.code} />
                <ConfirmSubmit
                  className="btn btn-ghost btn-sm w-full text-danger hover:bg-red-50"
                  message="Batalkan pesanan ini? Stok akan dikembalikan."
                >
                  Batalkan pesanan
                </ConfirmSubmit>
              </form>
            )}

            <p className="mt-4 border-t border-line pt-3 text-[0.7rem] leading-relaxed text-mocha">
              Simpan halaman ini untuk melihat pembaruan status. Kamu juga bisa menemukannya
              di menu Akun.
            </p>
          </div>

          {latestProof && order.status === "awaiting_verification" && (
            <div className="card p-4 text-xs leading-relaxed text-mocha">
              Bukti terakhir diunggah {formatDate(latestProof.created_at)} dan sedang
              diperiksa.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
