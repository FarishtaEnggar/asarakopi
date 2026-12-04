import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderFull, statusInfo } from "@/lib/orders";
import { formatDate, formatRupiah } from "@/lib/money";
import { StatusBadge } from "@/components/ui";
import { ArrowLeftIcon } from "@/components/icons";
import { CopyButton } from "@/components/CopyButton";
import { fileUrl } from "@/lib/base-path";
import { SubmitButton } from "@/components/SubmitButton";
import { ConfirmSubmit } from "@/components/ConfirmSubmit";
import {
  cancelOrderAdminAction,
  markProcessingAction,
  markShippedAction,
  rejectPaymentAction,
  setShippingAction,
  verifyPaymentAction,
} from "@/lib/actions/admin";

export const metadata = { title: "Detail pesanan admin" };

function waHref(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, "");
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}`;
}

export default async function AdminOrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    saved?: string;
    verified?: string;
    rejected?: string;
    cancelled?: string;
  }>;
}) {
  const { id } = await params;
  const data = getOrderFull(Number(id));
  if (!data) notFound();
  const { order, items, proofs, customer } = data;
  const flags = await searchParams;
  const info = statusInfo(order.status);
  const canCancel = [
    "awaiting_shipping",
    "awaiting_payment",
    "awaiting_verification",
    "payment_rejected",
    "paid",
  ].includes(order.status);

  return (
    <div>
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-mocha hover:text-caramel"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" /> Pesanan
      </Link>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-3xl text-ink">{order.code}</h1>
            <StatusBadge label={info.label} tone={info.tone} />
          </div>
          <p className="mt-1 text-xs text-mocha">Dibuat {formatDate(order.created_at)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={waHref(order.ship_phone)}
            target="_blank"
            rel="noreferrer"
            className="btn btn-outline btn-sm"
          >
            WhatsApp pelanggan
          </a>
          <Link href={`/account/orders/${order.code}`} target="_blank" className="btn btn-ghost btn-sm">
            Lihat sebagai pelanggan
          </Link>
        </div>
      </div>

      {flags.saved && (
        <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          Pesanan diperbarui.
        </p>
      )}
      {flags.verified && (
        <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          Pembayaran diverifikasi. Pesanan siap diproses.
        </p>
      )}
      {flags.rejected && (
        <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900">
          Bukti ditolak. Pelanggan diminta mengunggah ulang.
        </p>
      )}
      {flags.cancelled && (
        <p className="mt-5 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm text-coffee">
          Pesanan dibatalkan dan stok dikembalikan.
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="space-y-5">
          {/* AKSI */}
          <section className="card p-5">
            <h2 className="font-display text-lg text-ink">Tindakan</h2>
            <p className="mt-1 text-xs leading-relaxed text-mocha">{info.hint}</p>

            {(order.status === "awaiting_shipping" || order.status === "awaiting_payment") && (
              <form action={setShippingAction} className="mt-4">
                <input type="hidden" name="id" value={order.id} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="field-label" htmlFor="courier">
                      Kurir / layanan
                    </label>
                    <input
                      id="courier"
                      name="courier"
                      required
                      defaultValue={order.courier ?? ""}
                      className="field"
                      placeholder="JNE REG / J&T / SiCepat"
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="shipping_cost">
                      Ongkir (Rp)
                    </label>
                    <input
                      id="shipping_cost"
                      name="shipping_cost"
                      type="number"
                      min={0}
                      step={500}
                      required
                      defaultValue={order.shipping_cost || ""}
                      className="field"
                      placeholder="18000"
                    />
                  </div>
                </div>
                <div className="mt-3">
                  <label className="field-label" htmlFor="admin_note">
                    Catatan untuk pelanggan (opsional)
                  </label>
                  <input
                    id="admin_note"
                    name="admin_note"
                    defaultValue={order.admin_note ?? ""}
                    className="field"
                    placeholder="Contoh: ongkir untuk berat 1 kg"
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-cream/60 px-3 py-2 text-xs text-mocha">
                  <span>
                    Subtotal {formatRupiah(order.subtotal)} + ongkir ={" "}
                    <strong className="text-coffee">total baru (dihitung otomatis)</strong>
                  </span>
                  <span>Batas bayar mengikuti pengaturan toko</span>
                </div>
                <SubmitButton className="btn btn-primary mt-4">
                  Simpan ongkir & minta pembayaran
                </SubmitButton>
              </form>
            )}

            {order.status === "awaiting_verification" && (
              <div className="mt-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  {proofs.map((proof) => (
                    <div key={proof.id} className="rounded-xl border border-line bg-cream/40 p-2">
                      {proof.file_id.endsWith(".pdf") ? (
                        <a
                          href={fileUrl(proof.file_id)}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-outline btn-sm w-full"
                        >
                          Buka PDF bukti
                        </a>
                      ) : (
                        <a href={fileUrl(proof.file_id)} target="_blank" rel="noreferrer">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={fileUrl(proof.file_id)}
                            alt="Bukti pembayaran"
                            className="h-52 w-full rounded-lg object-contain"
                          />
                        </a>
                      )}
                      <p className="mt-2 px-1 text-[0.65rem] text-mocha">
                        {formatDate(proof.created_at)} · {proof.note || "tanpa catatan"}
                      </p>
                    </div>
                  ))}
                </div>

                <form action={verifyPaymentAction} className="mt-4">
                  <input type="hidden" name="id" value={order.id} />
                  <SubmitButton className="btn btn-primary w-full">
                    Verifikasi pembayaran · {formatRupiah(order.total)}
                  </SubmitButton>
                </form>

                <form action={rejectPaymentAction} className="mt-3 rounded-xl border border-line p-3">
                  <input type="hidden" name="id" value={order.id} />
                  <label className="field-label" htmlFor="reject_note">
                    Tolak bukti & minta unggah ulang
                  </label>
                  <input
                    id="reject_note"
                    name="admin_note"
                    required
                    minLength={3}
                    className="field"
                    placeholder="Contoh: nominal transfer tidak sesuai"
                  />
                  <SubmitButton
                    className="btn btn-outline btn-sm mt-2 text-danger"
                    pendingLabel="Menolak…"
                  >
                    Tolak bukti
                  </SubmitButton>
                </form>
              </div>
            )}

            {order.status === "paid" && (
              <form action={markProcessingAction} className="mt-4">
                <input type="hidden" name="id" value={order.id} />
                <SubmitButton className="btn btn-primary">
                  Mulai proses pesanan
                </SubmitButton>
              </form>
            )}

            {order.status === "processing" && (
              <form action={markShippedAction} className="mt-4">
                <input type="hidden" name="id" value={order.id} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="field-label" htmlFor="ship_courier">
                      Kurir
                    </label>
                    <input
                      id="ship_courier"
                      name="courier"
                      required
                      defaultValue={order.courier ?? ""}
                      className="field"
                      placeholder="JNE REG"
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="tracking_number">
                      Nomor resi
                    </label>
                    <input
                      id="tracking_number"
                      name="tracking_number"
                      required
                      minLength={3}
                      className="field"
                      placeholder="CGK123456789"
                    />
                  </div>
                </div>
                <SubmitButton className="btn btn-primary mt-4">Tandai dikirim</SubmitButton>
              </form>
            )}

            {order.status === "shipped" && (
              <div className="mt-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm leading-relaxed text-sky-900">
                Menunggu pelanggan mengonfirmasi bahwa pesanan sudah diterima.
                Status akan berubah menjadi <strong>Selesai</strong> dari halaman
                pesanan pelanggan.
              </div>
            )}

            {["cancelled", "expired", "completed"].includes(order.status) && (
              <p className="mt-3 rounded-lg bg-cream/60 px-3 py-2 text-xs text-mocha">
                Tidak ada tindakan lanjutan untuk status ini.
              </p>
            )}

            {canCancel && (
              <form action={cancelOrderAdminAction} className="mt-4 border-t border-line pt-4">
                <input type="hidden" name="id" value={order.id} />
                <div className="flex flex-wrap items-end gap-3">
                  <div className="min-w-52 flex-1">
                    <label className="field-label" htmlFor="cancel_note">
                      Batalkan pesanan
                    </label>
                    <input
                      id="cancel_note"
                      name="admin_note"
                      className="field"
                      placeholder="Alasan pembatalan (opsional)"
                    />
                  </div>
                  <ConfirmSubmit
                    className="btn btn-outline btn-sm text-danger"
                    message="Batalkan pesanan ini? Stok akan dikembalikan."
                  >
                    Batalkan
                  </ConfirmSubmit>
                </div>
              </form>
            )}
          </section>

          {/* ITEM */}
          <section className="card p-5">
            <h2 className="font-display text-lg text-ink">Item pesanan</h2>
            <ul className="mt-3 divide-y divide-line">
              {items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div>
                    <p className="font-medium text-coffee">{item.product_name}</p>
                    <p className="text-xs text-mocha">
                      {item.variant_name} × {item.qty}
                    </p>
                  </div>
                  <p className="font-semibold text-ink">
                    {formatRupiah(item.price * item.qty)}
                  </p>
                </li>
              ))}
            </ul>
            {order.note && (
              <p className="mt-3 rounded-lg bg-cream/60 px-3 py-2 text-xs text-mocha">
                Catatan pelanggan: {order.note}
              </p>
            )}
          </section>

          {/* BUKTI */}
          <section className="card p-5">
            <h2 className="font-display text-lg text-ink">Bukti pembayaran</h2>
            {proofs.length === 0 ? (
              <p className="mt-2 text-xs text-mocha">Belum ada bukti yang diunggah.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {proofs.map((proof) => (
                  <li
                    key={proof.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-line px-3 py-2 text-xs"
                  >
                    <span className="text-mocha">
                      {formatDate(proof.created_at)} · {proof.status}
                      {proof.note ? ` · ${proof.note}` : ""}
                    </span>
                    <a
                      href={fileUrl(proof.file_id)}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-caramel"
                    >
                      Lihat
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <h2 className="font-display text-lg text-ink">Pelanggan</h2>
            <p className="mt-2 text-sm font-semibold text-coffee">{order.ship_name}</p>
            <p className="text-xs text-mocha">{customer.name}</p>
            <p className="text-xs text-mocha">{customer.email}</p>
            <p className="mt-1 text-xs text-mocha">{order.ship_phone}</p>
            <p className="mt-3 whitespace-pre-line border-t border-line pt-3 text-xs leading-relaxed text-mocha">
              {order.ship_address}
            </p>
          </div>

          <div className="card p-5">
            <h2 className="font-display text-lg text-ink">Pembayaran</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between text-mocha">
                <dt>Subtotal</dt>
                <dd className="font-medium text-coffee">{formatRupiah(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-mocha">
                <dt>Ongkir</dt>
                <dd className="font-medium text-coffee">
                  {formatRupiah(order.shipping_cost)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 font-semibold text-ink">
                <dt>Total</dt>
                <dd>{formatRupiah(order.total)}</dd>
              </div>
            </dl>
            <div className="mt-3 space-y-1 border-t border-line pt-3 text-[0.7rem] text-mocha">
              <p>Kurir: {order.courier ?? "-"}</p>
              <p>Resi: {order.tracking_number ?? "-"}</p>
              <p>Batas bayar: {formatDate(order.payment_due_at)}</p>
            </div>
            {order.admin_note && (
              <p className="mt-3 rounded-lg bg-cream/70 px-3 py-2 text-[0.7rem] leading-relaxed text-mocha">
                Catatan admin: {order.admin_note}
              </p>
            )}
          </div>

          <div className="card p-5">
            <p className="eyebrow">Kontak</p>
            <p className="mt-2 break-all text-xs text-mocha">{customer.email}</p>
            <div className="mt-2 flex items-center gap-2">
              <span className="font-mono text-xs text-coffee">{order.ship_phone}</span>
              <CopyButton value={order.ship_phone} />
            </div>
            <a href={waHref(order.ship_phone)} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm mt-3 w-full">
              Chat pelanggan
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
