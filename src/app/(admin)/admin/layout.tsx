import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "@/app/globals.css";

import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/actions/admin";
import { site } from "@/config/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: `Panel — ${site.name}`,
  robots: { index: false, follow: false },
};

const links = [
  { href: "/admin", label: "Reservas" },
  { href: "/admin/calendar", label: "Calendario" },
  { href: "/admin/vehicles", label: "Vehículos" },
  { href: "/admin/tours", label: "Excursiones" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <html lang="es" className={inter.variable}>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-800">
        {user && (
          <header className="border-b border-slate-200 bg-white">
            <div className="container-page flex h-16 items-center justify-between gap-4">
              <div className="flex items-center gap-6">
                <Link href="/admin" className="text-sm font-bold text-sea-900">
                  {site.name} · Panel
                </Link>
                <nav className="hidden gap-1 sm:flex">
                  {links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-sea-800"
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href="/es"
                  target="_blank"
                  className="hidden text-sm text-slate-500 hover:text-sea-700 sm:block"
                >
                  Ver sitio ↗
                </Link>
                <form action={signOut}>
                  <button
                    type="submit"
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
                  >
                    Salir
                  </button>
                </form>
              </div>
            </div>

            <nav className="flex gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2 sm:hidden">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </header>
        )}

        <main>{children}</main>
      </body>
    </html>
  );
}
