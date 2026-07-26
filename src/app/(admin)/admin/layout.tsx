import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "@/app/globals.css";

import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/actions/admin";
import { site } from "@/config/site";
import { AdminNav } from "@/components/admin/nav";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: `Panel — ${site.name}`, template: `%s · Panel` },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Contador de pendientes en la navegación: es el número que dice si hay algo
  // que atender sin tener que entrar a mirar.
  const { count } = user
    ? await supabase
        .from("bookings")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending")
    : { count: 0 };

  return (
    <html lang="es" className={inter.variable}>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-800">
        {user && (
          <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
            <div className="container-page flex h-16 items-center justify-between gap-4">
              <div className="flex items-center gap-6">
                <Link href="/admin" className="text-sm font-bold text-sea-900">
                  {site.name} · Panel
                </Link>
                <AdminNav pendingCount={count ?? 0} variant="desktop" />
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

            <AdminNav pendingCount={count ?? 0} variant="mobile" />
          </header>
        )}

        <main>{children}</main>
      </body>
    </html>
  );
}
