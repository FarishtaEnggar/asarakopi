import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { getSettings } from "@/lib/settings";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdmin();
  const settings = getSettings();

  return (
    <div className="min-h-dvh bg-cream lg:flex">
      <aside className="flex flex-col bg-coffee px-4 py-4 lg:sticky lg:top-0 lg:h-dvh lg:w-60 lg:shrink-0 lg:px-4 lg:py-6">
        <div className="flex items-center justify-between gap-3">
          <Link href="/admin" className="flex items-baseline gap-2 text-cream">
            <span className="font-display text-xl leading-none">Asara</span>
            <span className="text-[0.55rem] font-bold uppercase tracking-[0.25em] text-cream/50">
              Admin
            </span>
          </Link>
          <Link
            href="/"
            target="_blank"
            className="rounded-md border border-cream/20 px-2 py-1 text-[0.62rem] font-semibold text-cream/70 transition hover:text-cream"
          >
            Lihat toko
          </Link>
        </div>

        <div className="mt-4 lg:mt-8">
          <AdminNav />
        </div>

        <div className="mt-auto hidden border-t border-cream/10 pt-4 lg:block">
          <p className="truncate text-xs font-semibold text-cream/80">{user.name}</p>
          <p className="truncate text-[0.68rem] text-cream/40">{settings.store_name}</p>
          <form action={logoutAction} className="mt-3">
            <button
              type="submit"
              className="w-full rounded-lg border border-cream/15 px-3 py-1.5 text-left text-xs font-medium text-cream/70 transition hover:bg-cream/10 hover:text-cream"
            >
              Keluar
            </button>
          </form>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-paper px-4 py-2.5 lg:hidden">
          <p className="truncate text-xs font-semibold text-coffee">{user.name}</p>
          <form action={logoutAction}>
            <button type="submit" className="text-xs font-semibold text-mocha">
              Keluar
            </button>
          </form>
        </div>
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
