"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Button, Card, Textarea, useToast, useConfirm } from "@/components/ui";
import { Icon } from "@/components/ui/icons";

const DAY_LABELS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface AvailabilityWindow {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

interface StaffDetail {
  id: string;
  bio: string | null;
  active: boolean;
  user: { name: string | null; email: string };
  availability: AvailabilityWindow[];
}

export default function StaffDetailPage() {
  const params = useParams<{ id: string }>();
  const { show } = useToast();
  const confirm = useConfirm();
  const [staff, setStaff] = useState<StaffDetail | null>(null);
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [openDay, setOpenDay] = useState<number | null>(null);
  const [newStart, setNewStart] = useState("09:00");
  const [newEnd, setNewEnd] = useState("17:00");
  const [addingAvailability, setAddingAvailability] = useState(false);

  const load = async () => {
    const res = await fetch("/api/admin/staff");
    const all: StaffDetail[] = await res.json();
    const found = all.find((s) => s.id === params.id) ?? null;
    setStaff(found);
    if (found) setBio(found.bio || "");
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  const saveBio = async () => {
    setSaving(true);
    await fetch(`/api/admin/staff/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bio }),
    });
    setSaving(false);
    show("Saved.", "success");
    load();
  };

  const toggleActive = async () => {
    if (!staff) return;
    await fetch(`/api/admin/staff/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !staff.active }),
    });
    load();
  };

  const openAddForm = (day: number) => {
    setOpenDay(day);
    setNewStart("09:00");
    setNewEnd("17:00");
  };

  const addAvailability = async (day: number) => {
    setAddingAvailability(true);
    const res = await fetch(`/api/admin/staff/${params.id}/availability`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dayOfWeek: day, startTime: newStart, endTime: newEnd }),
    });
    const data = await res.json();
    setAddingAvailability(false);
    if (!res.ok) {
      show(data.error, "error");
      return;
    }
    setOpenDay(null);
    load();
  };

  const removeAvailability = async (availId: string) => {
    const ok = await confirm({ title: "Remove this availability window?", danger: true, confirmLabel: "Remove" });
    if (!ok) return;
    await fetch(`/api/admin/staff/${params.id}/availability/${availId}`, { method: "DELETE" });
    load();
  };

  if (!staff) return <p className="px-5 py-8 text-sm text-gray-500">Loading…</p>;

  return (
    <div className="px-5 py-8 md:px-8 md:py-10">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-gray-900 mb-1">
            {staff.user.name || staff.user.email}
          </h1>
          <p className="text-sm text-gray-500">{staff.user.email}</p>
        </div>
        <span
          className={`shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full ${
            staff.active ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"
          }`}
        >
          {staff.active ? "Active" : "Inactive"}
        </span>
      </div>

      <Card padded={false} className="p-4 mb-4 flex items-center justify-between">
        <span className="text-sm text-gray-600">
          {staff.active ? "Visible to clients when booking" : "Hidden from booking flow"}
        </span>
        <Button size="sm" variant={staff.active ? "danger" : "primary"} onClick={toggleActive}>
          {staff.active ? "Deactivate" : "Reactivate"}
        </Button>
      </Card>

      <Card padded={false} className="p-4 mb-6">
        <Textarea label="Bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} />
        <Button size="sm" loading={saving} onClick={saveBio}>
          Save Bio
        </Button>
      </Card>

      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-brand uppercase tracking-wide">Weekly Availability</h2>
        <p className="text-xs text-gray-400">Recurring schedule, applies every week</p>
      </div>

      <Card padded={false} className="divide-y divide-gray-100 mb-6">
        {DAY_LABELS.map((label, day) => {
          const windows = staff.availability
            .filter((a) => a.dayOfWeek === day)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
          const isOpen = openDay === day;

          return (
            <div key={day} className="p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-gray-900 w-24 shrink-0">{label}</p>
                <div className="flex-1 flex flex-wrap gap-2">
                  {windows.length === 0 && !isOpen && (
                    <span className="text-sm text-gray-400">Not scheduled</span>
                  )}
                  {windows.map((w) => (
                    <span
                      key={w.id}
                      className="inline-flex items-center gap-1.5 bg-pink-50 text-brand text-xs font-medium px-3 py-1.5 rounded-full"
                    >
                      {w.startTime}–{w.endTime}
                      <button
                        onClick={() => removeAvailability(w.id)}
                        aria-label="Remove window"
                        className="text-brand/60 hover:text-brand"
                      >
                        <Icon name="close" size={12} />
                      </button>
                    </span>
                  ))}
                </div>
                {!isOpen && (
                  <button
                    onClick={() => openAddForm(day)}
                    aria-label={`Add availability on ${label}`}
                    className="shrink-0 w-7 h-7 rounded-full bg-pink-50 text-brand flex items-center justify-center hover:bg-pink-100"
                  >
                    <Icon name="plus" size={15} />
                  </button>
                )}
              </div>

              {isOpen && (
                <div className="flex items-center gap-2 mt-3">
                  <input
                    type="time"
                    value={newStart}
                    onChange={(e) => setNewStart(e.target.value)}
                    className="flex-1 bg-pink-50 rounded-full px-3 py-2 text-sm"
                  />
                  <span className="text-gray-400 text-sm">to</span>
                  <input
                    type="time"
                    value={newEnd}
                    onChange={(e) => setNewEnd(e.target.value)}
                    className="flex-1 bg-pink-50 rounded-full px-3 py-2 text-sm"
                  />
                  <Button size="sm" loading={addingAvailability} onClick={() => addAvailability(day)}>
                    Add
                  </Button>
                  <button
                    onClick={() => setOpenDay(null)}
                    aria-label="Cancel"
                    className="w-8 h-8 rounded-full text-gray-400 hover:bg-gray-100 flex items-center justify-center shrink-0"
                  >
                    <Icon name="close" size={14} />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </Card>
    </div>
  );
}
