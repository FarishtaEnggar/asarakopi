import Link from "next/link";
import { CheckoutForm } from "@/components/CheckoutForm";
import { requireUser } from "@/lib/auth";
import { paymentWindowHours } from "@/lib/settings";

export const metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");

  return (
    <div className="wrap py-10 lg:py-14">
      <p className="eyebrow">Checkout</p>
      <h1 className="mt-2 font-display text-4xl text-ink">Selesaikan pesanan</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-mocha">
        Masuk sebagai <strong className="font-semibold text-coffee">{user.email}</strong>.
        Periksa alamat, lalu buat pesanan. Admin akan mengonfirmasi ongkir sebelum
        pembayaran.
      </p>

      <div className="mt-8">
        <CheckoutForm
          defaults={{
            name: user.name,
            phone: user.phone ?? "",
            addressLine: user.address_line ?? "",
            city: user.city ?? "",
            province: user.province ?? "",
            postalCode: user.postal_code ?? "",
          }}
        />
      </div>

      <p className="mt-8 text-xs text-mocha">
        Butuh bantuan?{" "}
        <Link href="/bantuan" className="link-underline font-semibold text-caramel">
          Baca panduan pemesanan
        </Link>{" "}
        atau hubungi admin via WhatsApp. Batas bayar saat ini {paymentWindowHours()} jam
        setelah total dikonfirmasi.
      </p>
      <p className="mt-1 text-xs text-mocha">
        Total produk di atas belum termasuk ongkir.
      </p>
    </div>
  );
}
