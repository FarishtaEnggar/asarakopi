import { getCurrentUser } from "@/lib/auth";
import { getSettings, whatsappLink } from "@/lib/settings";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const dynamic = "force-dynamic";

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, settings] = await Promise.all([getCurrentUser(), Promise.resolve(getSettings())]);
  const helpHref = whatsappLink(
    settings,
    "Halo Asara Kopi, saya ingin bertanya tentang produk.",
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader
        user={user ? { name: user.name, role: user.role } : null}
        whatsappHref={helpHref}
        storeName={settings.store_name}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} whatsappHref={helpHref} />
    </div>
  );
}
