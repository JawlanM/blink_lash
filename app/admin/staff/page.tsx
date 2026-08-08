"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Card, Input, Textarea, BottomSheet, useToast } from "@/components/ui";

interface StaffRow {
  id: string;
  active: boolean;
  user: { name: string | null; email: string };
  availability: { id: string }[];
  _count: { bookings: number; reviews: number };
}

export default function StaffAdmin() {
  const { show } = useToast();
  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () => fetch("/api/admin/staff").then((r) => r.json()).then(setStaff);

  useEffect(() => {
    load();
  }, []);

  const invite = async () => {
    setSaving(true);
    const res = await fetch("/api/admin/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name: name || undefined, bio: bio || undefined }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      show(data.error || "Failed to invite staff.", "error");
      return;
    }
    show("Staff member added.", "success");
    setInviteOpen(false);
    setEmail("");
    setName("");
    setBio("");
    load();
  };

  return (
    <div className="px-5 py-8 md:px-8 md:py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-gray-900">Staff</h1>
        <Button size="sm" onClick={() => setInviteOpen(true)}>
          + Invite Staff
        </Button>
      </div>

      <div className="space-y-3">
        {staff.length === 0 && <p className="text-sm text-gray-500">No staff members yet.</p>}
        {staff.map((s) => (
          <Link key={s.id} href={`/admin/staff/${s.id}`}>
            <Card padded={false} className="p-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-900">{s.user.name || s.user.email}</p>
                <p className="text-sm text-gray-500">
                  {s.availability.length} availability windows · {s._count.bookings} bookings
                </p>
              </div>
              {!s.active && <span className="text-xs text-gray-400">Inactive</span>}
            </Card>
          </Link>
        ))}
      </div>

      <BottomSheet open={inviteOpen} onClose={() => setInviteOpen(false)} title="Invite Staff Member">
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="artist@email.com"
        />
        <Input label="Name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
        <Textarea label="Bio (optional)" value={bio} onChange={(e) => setBio(e.target.value)} rows={2} />
        <Button fullWidth loading={saving} onClick={invite} disabled={!email}>
          Send Invite
        </Button>
      </BottomSheet>
    </div>
  );
}
