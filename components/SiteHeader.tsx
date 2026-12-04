"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/cart-client";
import { Logo } from "./ui";
import {
  BagIcon,
  CloseIcon,
  MenuIcon,
  UserIcon,
  WhatsappIcon,
} from "./icons";

type HeaderUser = { name: string; role: string } | null;

export function SiteHeader({
  user,
  whatsappHref,
  storeName,
}: {
  user: HeaderUser;
  whatsappHref: string;
  storeName: string;
}) {
  const { count, ready } = useCart();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const links = [
    { href: "/products", label: "Kopi" },
    { href: "/#cerita", label: "Cerita" },
    { href: "/bantuan", label: "Bantuan" },
  ];

  const firstName = user?.name.split(" ")[0];

  return (
    <>
      <div className="bg-coffee text-cream">
        <div className="wrap flex h-9 items-center justify-between gap-4 text-[0.68rem] font-medium tracking-wide">
          <p className="truncate">
            {storeName} · Dari Asa Jadi Rasa
          </p>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="flex shrink-0 items-center gap-1.5 text-cream/85 transition hover:text-white"
          >
            <WhatsappIcon className="h-3.5 w-3.5" />
            Bantuan via WhatsApp
          </a>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-line/70 bg-cream/90 backdrop-blur-md">
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <Link href="/" aria-label={`${storeName} — beranda`} className="shrink-0">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-coffee md:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`transition hover:text-caramel ${
                  pathname === link.href ? "text-caramel" : ""
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <Link
              href={user ? "/account" : "/login"}
              className="btn btn-ghost btn-sm"
              aria-label={user ? "Akun saya" : "Masuk"}
            >
              <UserIcon className="h-[18px] w-[18px]" />
              <span className="hidden lg:inline">{firstName ?? "Masuk"}</span>
            </Link>

            <Link href="/cart" className="btn btn-ghost btn-sm relative" aria-label="Keranjang">
              <BagIcon className="h-[18px] w-[18px]" />
              {ready && count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-caramel px-1 text-[0.6rem] font-bold text-white">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </Link>

            <Link href="/products" className="btn btn-primary btn-sm hidden sm:inline-flex">
              Pesan sekarang
            </Link>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="btn btn-ghost btn-sm md:hidden"
              aria-expanded={open}
              aria-label={open ? "Tutup menu" : "Buka menu"}
            >
              {open ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="border-t border-line/70 bg-paper md:hidden">
            <nav className="wrap flex flex-col py-3">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-2 py-3 text-sm font-medium text-coffee hover:bg-cream"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href={user ? "/account" : "/login"}
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-3 text-sm font-medium text-coffee hover:bg-cream"
              >
                {user ? "Akun saya" : "Masuk / Daftar"}
              </Link>
              <Link
                href="/products"
                onClick={() => setOpen(false)}
                className="btn btn-primary mt-2"
              >
                Pesan sekarang
              </Link>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
