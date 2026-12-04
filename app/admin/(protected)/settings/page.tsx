import { getSettings, paymentWindowHours } from "@/lib/settings";
import { saveSettingsAction } from "@/lib/actions/admin";
import { SubmitButton } from "@/components/SubmitButton";

export const metadata = { title: "Pengaturan toko" };

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const settings = getSettings();
  const { saved, error } = await searchParams;

  return (
    <div>
      <p className="eyebrow">Pengaturan</p>
      <h1 className="mt-1.5 font-display text-3xl text-ink">Toko & pembayaran</h1>
      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-mocha">
        Informasi ini tampil di toko, halaman bantuan, dan halaman pesanan pelanggan.
        Perubahan batas pembayaran hanya berlaku untuk pesanan baru.
      </p>

      {saved && (
        <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          Pengaturan disimpan.
        </p>
      )}
      {error && (
        <p className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800">
          {error}
        </p>
      )}

      <form action={saveSettingsAction} className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="font-display text-lg text-ink">Identitas toko</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="field-label" htmlFor="store_name">
                Nama toko
              </label>
              <input
                id="store_name"
                name="store_name"
                required
                defaultValue={settings.store_name}
                className="field"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="tagline">
                Tagline
              </label>
              <input
                id="tagline"
                name="tagline"
                defaultValue={settings.tagline}
                className="field"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="location">
                Lokasi
              </label>
              <input
                id="location"
                name="location"
                defaultValue={settings.location}
                className="field"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="whatsapp">
                  Nomor WhatsApp
                </label>
                <input
                  id="whatsapp"
                  name="whatsapp"
                  inputMode="tel"
                  defaultValue={settings.whatsapp}
                  className="field"
                  placeholder="6281234567890"
                />
                <p className="mt-1 text-[0.68rem] text-mocha">
                  Format internasional, contoh 62812…
                </p>
              </div>
              <div>
                <label className="field-label" htmlFor="instagram">
                  Instagram
                </label>
                <input
                  id="instagram"
                  name="instagram"
                  defaultValue={settings.instagram}
                  className="field"
                  placeholder="asarakopi"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="font-display text-lg text-ink">Pembayaran</h2>
          <div className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="bank_name">
                  Bank
                </label>
                <input
                  id="bank_name"
                  name="bank_name"
                  defaultValue={settings.bank_name}
                  className="field"
                  placeholder="BCA"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="bank_account_number">
                  Nomor rekening
                </label>
                <input
                  id="bank_account_number"
                  name="bank_account_number"
                  defaultValue={settings.bank_account_number}
                  className="field"
                  placeholder="1234567890"
                />
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="bank_account_name">
                Nama pemilik rekening
              </label>
              <input
                id="bank_account_name"
                name="bank_account_name"
                defaultValue={settings.bank_account_name}
                className="field"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="qris_note">
                Info QRIS
              </label>
              <textarea
                id="qris_note"
                name="qris_note"
                rows={3}
                defaultValue={settings.qris_note}
                className="field resize-y"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="payment_window_hours">
                Batas waktu pembayaran (jam)
              </label>
              <input
                id="payment_window_hours"
                name="payment_window_hours"
                type="number"
                min={1}
                max={720}
                required
                defaultValue={paymentWindowHours()}
                className="field"
              />
              <p className="mt-1 text-[0.68rem] text-mocha">
                Dihitung dari saat admin mengonfirmasi ongkir.
              </p>
            </div>
          </div>
        </section>

        <section className="card p-5 lg:col-span-2">
          <h2 className="font-display text-lg text-ink">Catatan pengiriman</h2>
          <textarea
            name="shipping_note"
            rows={3}
            defaultValue={settings.shipping_note}
            className="field mt-3 resize-y"
          />
          <p className="mt-1 text-[0.68rem] text-mocha">
            Tampil di halaman bantuan dan sebagai catatan pada halaman pesanan.
          </p>
        </section>

        <div className="lg:col-span-2">
          <SubmitButton className="btn btn-primary">Simpan pengaturan</SubmitButton>
        </div>
      </form>
    </div>
  );
}
