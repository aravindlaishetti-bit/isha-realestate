"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Building2,
  CalendarCheck2,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Users,
  Settings,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/properties", label: "Properties", icon: Building2 },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/enquiries", label: "Enquiries & Leads", icon: MessageSquare },
  { href: "/admin/site-visits", label: "Site Visits", icon: CalendarCheck2 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
] as const;

export function AdminShell({
  children,
  userEmail,
}: {
  children: React.ReactNode;
  userEmail: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isActive = (href: string) => {
    if (href === "/admin/dashboard") {
      return pathname === "/admin/dashboard" || pathname === "/admin";
    }
    if (href === "/admin/properties") {
      return (
        pathname === "/admin/properties" ||
        (pathname.startsWith("/admin/properties/") &&
          pathname !== "/admin/properties/new")
      );
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const logout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
      setLoggingOut(false);
    }
  };

  const nav = (
    <nav className="flex flex-col gap-2" aria-label="Admin navigation">
      {NAV.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              "group flex min-h-12 items-center gap-3 rounded-md border px-4 py-3 text-[0.84rem] font-medium tracking-[0.01em] transition-all",
              active
                ? "border-white/10 bg-white/10 text-white shadow-sm"
                : "border-transparent text-white/65 hover:bg-white/[0.06] hover:text-white"
            )}
          >
            <Icon
              className={cn(
                "h-[18px] w-[18px] shrink-0",
                active ? "text-gold" : "text-white/55 group-hover:text-gold"
              )}
              aria-hidden="true"
            />
            <span>{item.label}</span>
            {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-gold" />}
          </Link>
        );
      })}
    </nav>
  );

  const accountFooter = (
    <div className="border-t border-white/10 p-4">
      <p className="mb-2 text-[0.56rem] font-semibold uppercase tracking-[0.14em] text-white/40">
        Signed in as
      </p>

      <div className="mb-3 flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.05] p-2">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-semibold text-gold">
          {userEmail.charAt(0).toUpperCase()}
        </div>
        <p className="min-w-0 break-all text-[0.65rem] leading-4 text-white/75">
          {userEmail}
        </p>
      </div>

      <button
        type="button"
        onClick={logout}
        disabled={loggingOut}
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-red-400/20 bg-red-600 px-4 py-3 text-[0.76rem] font-bold uppercase tracking-[0.12em] text-white shadow-sm transition-all hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
        {loggingOut ? "Signing out..." : "Logout"}
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface lg:flex">
      <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 flex-col border-r border-white/10 bg-navy text-white lg:flex xl:w-[280px]">
        <div className="border-b border-white/10 px-6 py-7">
          <Link
            href="/"
            className="inline-flex items-center gap-3"
            aria-label="ISHA REALESTATE home"
          >
            <Image
              src="/images/isha-logo.png"
              alt="ISHA REALESTATE Admin"
              width={1089}
              height={1089}
              className="h-16 w-16 object-contain"
            />
            <span className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-white/65">
              Admin
            </span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-4 px-3 text-[0.63rem] font-semibold uppercase tracking-[0.18em] text-white/35">
            Workspace
          </p>
          {nav}
        </div>

        {accountFooter}
      </aside>

      <div className="fixed left-0 right-0 top-0 z-40 flex h-16 items-center justify-between border-b border-white/10 bg-navy px-4 text-white lg:hidden">
        <Link href="/admin/dashboard" className="inline-flex items-center gap-2" aria-label="ISHA REALESTATE Admin Dashboard">
          <Image
            src="/images/isha-logo.png"
            alt="ISHA REALESTATE"
            width={1089}
            height={1089}
            className="h-11 w-11 object-contain"
          />
          <span className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-white/65">
            Admin
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-11 w-11 items-center justify-center text-white"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="absolute bottom-0 left-0 top-16 flex w-[min(320px,85vw)] flex-col border-r border-white/10 bg-navy"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex-1 overflow-y-auto px-4 py-6">
              <p className="mb-4 px-3 text-[0.63rem] font-semibold uppercase tracking-[0.18em] text-white/35">
                Workspace
              </p>
              {nav}
            </div>
            {accountFooter}
          </div>
        </div>
      )}

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="hidden h-16 items-center border-b border-line bg-white px-8 lg:flex">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-muted">
            ISHA REALESTATE Management
          </p>
        </header>

        <main className="flex-1 p-5 pt-20 sm:p-7 sm:pt-20 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}




