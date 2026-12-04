import { CartView } from "@/components/CartView";

export const metadata = { title: "Keranjang" };

export default function CartPage() {
  return (
    <div className="wrap py-10 lg:py-14">
      <p className="eyebrow">Keranjang</p>
      <h1 className="mt-2 font-display text-4xl text-ink">Pesananmu</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-mocha">
        Periksa jumlah dan varian sebelum melanjutkan. Ongkir dihitung admin setelah
        checkout.
      </p>
      <div className="mt-8">
        <CartView />
      </div>
    </div>
  );
}
