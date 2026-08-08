"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, Input } from "@/components/ui";

interface ClientRow {
  id: string;
  name: string | null;
  email: string;
  createdAt: string;
  _count: { bookingsAsClient: number };
}

export default function ClientsAdmin() {
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      fetch(`/api/admin/clients?q=${encodeURIComponent(q)}`, { signal: controller.signal })
        .then((r) => r.json())
        .then(setClients)
        .catch(() => {});
    }, 200);
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [q]);

  return (
    <div className="px-5 py-8 md:px-8 md:py-10">
      <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-gray-900 mb-6">Clients</h1>

      <Input placeholder="Search by name or email..." value={q} onChange={(e) => setQ(e.target.value)} />

      <div className="space-y-3">
        {clients.length === 0 && <p className="text-sm text-gray-500">No clients found.</p>}
        {clients.map((c) => (
          <Link key={c.id} href={`/admin/clients/${c.id}`}>
            <Card padded={false} className="p-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-900">{c.name || c.email}</p>
                <p className="text-sm text-gray-500">{c.email}</p>
              </div>
              <span className="text-xs text-gray-400">{c._count.bookingsAsClient} bookings</span>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
