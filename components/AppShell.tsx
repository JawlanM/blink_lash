"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { CLIENT_NAV, OWNER_NAV, STAFF_NAV, type NavItem } from "./nav-config";
import { Icon } from "./ui/icons";

type Role = "OWNER" | "STAFF" | "CLIENT";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Brand({ className = "" }: { className?: string }) {
  return (
    <span className={`font-[family-name:var(--font-display)] text-lg font-bold text-brand flex items-center gap-1.5 ${className}`}>
      <Icon name="sparkle" size={18} />
      Blink Lash
    </span>
  );
}

function TopBar({ role, onMenu }: { role: Role; onMenu?: () => void }) {
  const { data: session } = useSession();
  const initial = (session?.user?.name || session?.user?.email || "?").charAt(0).toUpperCase();

  return (
    <header className="flex items-center justify-between px-5 py-4 bg-canvas sticky top-0 z-30 border-b border-black/5 md:px-8">
      <div className="flex items-center gap-3">
        {role === "OWNER" && (
          <button
            aria-label="Open menu"
            onClick={onMenu}
            className="text-brand -ml-1 p-1 md:hidden"
          >
            <Icon name="menu" size={22} />
          </button>
        )}
        <Brand className={role === "OWNER" ? "md:hidden" : ""} />
      </div>
      <button
        onClick={() => signOut({ callbackUrl: "/" })}
        aria-label="Sign out"
        className="w-8 h-8 rounded-full bg-pink-100 text-brand text-sm font-bold flex items-center justify-center"
        title={session?.user?.email ?? "Sign out"}
      >
        {initial}
      </button>
    </header>
  );
}

function NavLink({ item, active, onClick, compact }: { item: NavItem; active: boolean; onClick?: () => void; compact?: boolean }) {
  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
        active ? "bg-pink-100 text-brand" : "text-gray-600 hover:bg-pink-50 hover:text-brand"
      } ${compact ? "" : ""}`}
    >
      <Icon name={item.icon} size={19} />
      {item.label}
    </Link>
  );
}

function BottomNav({ items, pathname }: { items: NavItem[]; pathname: string }) {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-black/5 flex items-stretch">
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-2.5 text-xs font-medium ${
              active ? "text-brand" : "text-gray-400"
            }`}
          >
            <Icon name={item.icon} size={20} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function OwnerDrawer({ open, onClose, pathname }: { open: boolean; onClose: () => void; pathname: string }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex md:hidden" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40" />
      <div
        className="relative bg-white w-64 max-w-[80%] h-full p-4 flex flex-col gap-1"
        onClick={(e) => e.stopPropagation()}
      >
        <Brand className="px-2 py-3 mb-2" />
        {OWNER_NAV.map((item) => (
          <NavLink key={item.href} item={item} active={isActive(pathname, item.href)} onClick={onClose} />
        ))}
      </div>
    </div>
  );
}

function OwnerSidebar({ pathname }: { pathname: string }) {
  return (
    <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 md:left-0 md:z-20 bg-white border-r border-black/5 p-4 gap-1">
      <Brand className="px-2 py-3 mb-2" />
      {OWNER_NAV.map((item) => (
        <NavLink key={item.href} item={item} active={isActive(pathname, item.href)} />
      ))}
    </aside>
  );
}

export default function AppShell({ role: roleProp, children }: { role?: Role; children: React.ReactNode }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { data: session } = useSession();
  const role = roleProp ?? (session?.user?.role as Role | undefined) ?? "CLIENT";

  const navItems = role === "OWNER" ? OWNER_NAV : role === "STAFF" ? STAFF_NAV : CLIENT_NAV;
  const showBottomNav = role !== "OWNER";
  const isOwner = role === "OWNER";

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <TopBar role={role} onMenu={() => setDrawerOpen(true)} />
      {isOwner && (
        <>
          <OwnerDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} pathname={pathname} />
          <OwnerSidebar pathname={pathname} />
        </>
      )}
      <main className={`flex-1 ${showBottomNav ? "pb-20" : "pb-6"} ${isOwner ? "md:pl-64" : ""}`}>
        <div className={isOwner ? "md:max-w-5xl md:mx-auto" : ""}>{children}</div>
      </main>
      {showBottomNav && <BottomNav items={navItems} pathname={pathname} />}
    </div>
  );
}
