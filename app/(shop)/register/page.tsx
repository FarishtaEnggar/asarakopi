import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Daftar" };

export default async function RegisterPage({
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
          <p className="eyebrow">Bergabung dengan Asara</p>
          <h1 className="mt-2 font-display text-3xl text-ink">Buat akun</h1>
          <p className="mt-2 text-sm leading-relaxed text-mocha">
            Cukup email dan kata sandi. Alamat pengiriman bisa disimpan setelahnya.
          </p>
          <AuthForm mode="register" next={next?.startsWith("/") ? next : "/account"} />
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
