import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Masuk admin" };

export default async function AdminLoginPage() {
  const user = await getCurrentUser();
  if (user?.role === "admin") redirect("/admin");

  return (
    <div className="flex min-h-dvh items-center justify-center bg-coffee px-5 py-12">
      <div className="w-full max-w-md">
        <div className="text-center">
          <span className="inline-flex items-baseline gap-2 text-cream">
            <span className="font-display text-3xl">Asara</span>
            <span className="text-[0.6rem] font-bold uppercase tracking-[0.32em] text-cream/60">
              Kopi
            </span>
          </span>
          <p className="mt-1 text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-cream/40">
            Panel admin
          </p>
        </div>
        <div className="card mt-7 px-6 py-8 sm:px-8">
          <h1 className="font-display text-2xl text-ink">Masuk sebagai admin</h1>
          <p className="mt-1.5 text-xs leading-relaxed text-mocha">
            Kelola produk, konfirmasi ongkir, verifikasi pembayaran, dan kirim pesanan.
          </p>
          <AdminLoginForm />
        </div>
        <p className="mt-5 text-center text-xs text-cream/50">
          <Link href="/" className="hover:text-cream">
            ← Kembali ke toko
          </Link>
        </p>
      </div>
    </div>
  );
}
