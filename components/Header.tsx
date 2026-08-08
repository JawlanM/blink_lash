"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Icon } from "@/components/ui/icons";

export default function Header() {
  const [open, setOpen] = useState(false);
  const { data: session } = useSession();

  return (
    <header className="flex items-center justify-between px-5 py-4 bg-canvas sticky top-0 z-20 relative">
      <span className="font-[family-name:var(--font-display)] text-xl font-bold text-brand flex items-center gap-1.5">
        <Icon name="sparkle" size={18} />
        Blink Lash
      </span>
      <button aria-label="Menu" onClick={() => setOpen(!open)} className="text-brand">
        <Icon name="menu" size={24} />
      </button>

      {open && (
        <div className="absolute top-full right-5 mt-2 bg-white rounded-2xl shadow-lg py-2 w-48 z-30">
          {session ? (
            <>
              <Link href="/dashboard" className="block px-4 py-2 text-sm text-gray-700 hover:bg-pink-50">
                Dashboard
              </Link>
              <button
                onClick={() => signOut()}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-pink-50"
              >
                Sign out
              </button>
            </>
          ) : (
            <Link href="/auth/signin" className="block px-4 py-2 text-sm text-gray-700 hover:bg-pink-50">
              Login
            </Link>
          )}
        </div>
      )}
    </header>
  );
}