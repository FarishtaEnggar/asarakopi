import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { updateProfileAction, logoutAction } from "@/lib/actions/auth";
import { listOrdersForUser, statusInfo } from "@/lib/orders";
import { formatDate, formatRupiah } from "@/lib/money";
import { StatusBadge } from "@/components/ui";
import { ArrowRightIcon } from "@/components/icons";

export const metadata = { title: "Akun saya" };

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const user = await requireUser("/account");
  const orders = listOrdersForUser(user.id);
  const { saved, error } = await searchParams;

  return (
    <div className="wrap py-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Akun</p>
          <h1 className="mt-2 font-display text-4xl text-ink">
            Halo, {user.name.split(" ")[0]}
          </h1>
          <p className="mt-2 text-sm text-mocha">
            {user.email} · bergabung {formatDate(user.created_at)}
          </p>
        </div>
        <form action={logoutAction}>
          <button type="submit" className="btn btn-outline btn-sm">
            Keluar
          </button>
        </form>
      </div>

      {saved && (
        <p className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          Profil dan alamat berhasil disimpan.
        </p>
      )}
      {error && (
        <p className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="card h-fit p-5 sm:p-6">
          <h2 className="font-display text-xl text-ink">Profil & alamat utama</h2>
          <p className="mt-1 text-xs leading-relaxed text-mocha">
            Alamat ini otomatis terisi saat checkout. Kamu tetap bisa mengubahnya untuk
            pesanan tertentu.
          </p>
          <form action={updateProfileAction} className="mt-5 space-y-4">
            <div>
              <label className="field-label" htmlFor="name">
                Nama lengkap
              </label>
              <input
                id="name"
                name="name"
                required
                minLength={2}
                defaultValue={user.name}
                className="field"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="phone">
                Nomor WhatsApp
              </label>
              <input
                id="phone"
                name="phone"
                inputMode="tel"
                defaultValue={user.phone ?? ""}
                className="field"
                placeholder="08xxxxxxxxxx"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="address_line">
                Alamat lengkap
              </label>
              <textarea
                id="address_line"
                name="address_line"
                rows={3}
                defaultValue={user.address_line ?? ""}
                className="field resize-y"
                placeholder="Jalan, nomor rumah, RT/RW, kelurahan, kecamatan"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="city">
                  Kota / kabupaten
                </label>
                <input
                  id="city"
                  name="city"
                  defaultValue={user.city ?? ""}
                  className="field"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="province">
                  Provinsi
                </label>
                <input
                  id="province"
                  name="province"
                  defaultValue={user.province ?? ""}
                  className="field"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="postal_code">
                  Kode pos
                </label>
                <input
                  id="postal_code"
                  name="postal_code"
                  inputMode="numeric"
                  pattern="[0-9]{4,6}"
                  defaultValue={user.postal_code ?? ""}
                  className="field"
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary w-full">
              Simpan perubahan
            </button>
          </form>
        </section>

        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-ink">Pesanan saya</h2>
            <span className="text-xs text-mocha">{orders.length} pesanan</span>
          </div>

          {orders.length === 0 ? (
            <div className="card mt-4 px-6 py-12 text-center">
              <p className="font-display text-xl text-ink">Belum ada pesanan</p>
              <p className="mt-2 text-sm text-mocha">
                Setelah memesan, status dan bukti pembayaran bisa dilihat di sini.
              </p>
              <Link href="/products" className="btn btn-primary mt-4">
                Mulai belanja
              </Link>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {orders.map((order) => {
                const info = statusInfo(order.status);
                return (
                  <li key={order.id}>
                    <Link
                      href={`/account/orders/${order.code}`}
                      className="card flex flex-wrap items-center justify-between gap-4 p-5 transition hover:border-caramel/40 hover:shadow-sm"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-coffee">{order.code}</p>
                          <StatusBadge label={info.label} tone={info.tone} />
                        </div>
                        <p className="mt-1 text-xs text-mocha">
                          {formatDate(order.created_at)}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-sm font-semibold text-ink">
                            {formatRupiah(order.total)}
                          </p>
                          <p className="text-[0.68rem] text-mocha">
                            {order.status === "awaiting_shipping"
                              ? "Belum termasuk ongkir"
                              : "Total pesanan"}
                          </p>
                        </div>
                        <ArrowRightIcon className="h-4 w-4 text-mocha" />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
