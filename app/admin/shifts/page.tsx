"use client";

import { useEffect, useState } from "react";
import { Button, Card, useToast } from "@/components/ui";
import { StatusBadge, STATUS_LABELS } from "@/components/ui/Badge";
import { formatBookingTime } from "@/lib/timezone";

interface BookingRow {
  id: string;
  startTime: string;
  endTime: string;
  status: keyof typeof STATUS_LABELS;
  depositPaid: boolean;
  paidAt: string | null;
  service: { name: string };
  client: { name: string | null; email: string };
  staff: { id: string; user: { name: string | null; email: string } } | null;
  invoice: { invoiceNumber: string; total: string } | null;
}

interface StaffOption {
  id: string;
  user: { name: string | null; email: string };
}

const STATUS_OPTIONS = Object.keys(STATUS_LABELS) as (keyof typeof STATUS_LABELS)[];
const NEEDS_ATTENTION_HOURS = 24;

function needsAttention(b: BookingRow): boolean {
  const hoursPast = (Date.now() - new Date(b.endTime).getTime()) / (60 * 60 * 1000);
  return hoursPast > NEEDS_ATTENTION_HOURS && (b.status === "PENDING" || b.status === "CONFIRMED");
}

export default function ShiftsAdmin() {
  const { show } = useToast();
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [staffOptions, setStaffOptions] = useState<StaffOption[]>([]);
  const [limited, setLimited] = useState(false);
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [staffFilter, setStaffFilter] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/staff")
      .then((r) => r.json())
      .then(setStaffOptions);
  }, []);

  const load = () => {
    const params = new URLSearchParams();
    if (dateFilter) params.set("date", dateFilter);
    if (statusFilter) params.set("status", statusFilter);
    if (staffFilter) params.set("staffId", staffFilter);
    fetch(`/api/admin/bookings?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        setBookings(data.bookings);
        setLimited(data.limited);
      });
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateFilter, statusFilter, staffFilter]);

  const patch = async (id: string, body: Record<string, unknown>) => {
    setBusyId(id);
    const res = await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setBusyId(null);
    if (!res.ok && res.status !== 207) {
      show(data.error || "Failed to update booking.", "error");
      return;
    }
    if (res.status === 207) show(data.error, "error");
    else show("Updated.", "success");
    load();
  };

  return (
    <div className="px-5 py-8 md:px-8 md:py-10">
      <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-gray-900 mb-6">
        Shifts &amp; Bookings
      </h1>

      <div className="flex gap-3 mb-6 overflow-x-auto">
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="bg-pink-50 rounded-full px-4 py-2.5 text-sm shrink-0"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-pink-50 rounded-full px-4 py-2.5 text-sm shrink-0"
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <select
          value={staffFilter}
          onChange={(e) => setStaffFilter(e.target.value)}
          className="bg-pink-50 rounded-full px-4 py-2.5 text-sm shrink-0"
        >
          <option value="">All staff</option>
          {staffOptions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.user.name || s.user.email}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {bookings.length === 0 && <p className="text-sm text-gray-500">No bookings match these filters.</p>}
        {bookings.map((b) => (
          <Card key={b.id} padded={false} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-gray-900">{b.service.name}</p>
                <p className="text-sm text-gray-500">
                  {b.client.name || b.client.email} · {formatBookingTime(new Date(b.startTime))}
                  {b.staff?.user ? ` · with ${b.staff.user.name || b.staff.user.email}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {needsAttention(b) && (
                  <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                    Needs attention
                  </span>
                )}
                <StatusBadge status={b.status} />
              </div>
            </div>

            {b.invoice && (
              <p className="text-xs text-gray-400 mt-1">
                Invoice {b.invoice.invoiceNumber} · ${b.invoice.total}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 mt-3">
              <select
                value={b.status}
                disabled={busyId === b.id}
                onChange={(e) => patch(b.id, { status: e.target.value })}
                className="bg-pink-50 rounded-full px-3 py-1.5 text-xs"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
              <button
                onClick={() => patch(b.id, { depositPaid: !b.depositPaid })}
                disabled={busyId === b.id}
                className={`text-xs font-medium px-3 py-1.5 rounded-full ${
                  b.depositPaid ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-600"
                }`}
              >
                Deposit {b.depositPaid ? "Paid" : "Unpaid"}
              </button>
              {b.status === "COMPLETED" && !b.paidAt && (
                <Button size="sm" variant="secondary" loading={busyId === b.id} onClick={() => patch(b.id, { markPaid: true })}>
                  Mark Paid &amp; Send Invoice
                </Button>
              )}
              {b.paidAt && <span className="text-xs text-emerald-600 font-medium">Paid &amp; invoiced</span>}
            </div>
          </Card>
        ))}
      </div>

      {limited && (
        <p className="text-xs text-gray-400 mt-4 text-center">
          Showing the most recent 100 results — narrow with filters to see more specific bookings.
        </p>
      )}
    </div>
  );
}
