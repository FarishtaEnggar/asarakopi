import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Masuk" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect("/account");
  const { next } = await searchParams;

  return (
    <div className="wrap flex min-h-[70vh] items-center justify-center py-14">
      <div className="w-full max-w-md">
        <div className="card px-6 py-8 sm:px-8">
          <p className="eyebrow">Selamat datang kembali</p>
          <h1 className="mt-2 font-display text-3xl text-ink">Masuk ke akunmu</h1>
          <p className="mt-2 text-sm leading-relaxed text-mocha">
            Lihat status pesanan, simpan alamat, dan lanjutkan belanja dengan cepat.
          </p>
          <AuthForm mode="login" next={next?.startsWith("/") ? next : "/account"} />
        </div>
        <p className="mt-5 text-center text-xs text-mocha">
          <Link href="/" className="link-underline">
            Kembali ke beranda
          </Link>
        </p>
      </div>
    </div>
  );
}
