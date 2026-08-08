import { prisma } from "@/lib/prisma";
import { StatusBadge } from "@/components/ui/Badge";
import { formatBookingTime } from "@/lib/timezone";
import BookingActions from "@/app/staff/BookingActions";

export default async function MyShiftsView({ staffProfileId }: { staffProfileId: string }) {
  const now = new Date();

  const upcoming = await prisma.booking.findMany({
    where: { staffId: staffProfileId, startTime: { gte: now } },
    include: { client: true, service: true },
    orderBy: { startTime: "asc" },
  });

  const past = await prisma.booking.findMany({
    where: { staffId: staffProfileId, startTime: { lt: now } },
    include: { client: true, service: true },
    orderBy: { startTime: "desc" },
    take: 20,
  });

  return (
    <div>
      <h2 className="text-sm font-semibold text-brand uppercase tracking-wide mb-3">Upcoming</h2>
      <div className="space-y-3 mb-8">
        {upcoming.length === 0 && <p className="text-sm text-gray-500">No upcoming bookings.</p>}
        {upcoming.map((b) => (
          <div key={b.id} className="bg-white rounded-2xl p-4">
            <p className="font-semibold text-gray-900">{b.service.name}</p>
            <p className="text-sm text-gray-500">
              {b.client.name || b.client.email} · {formatBookingTime(b.startTime)}
            </p>
            <StatusBadge status={b.status} />
          </div>
        ))}
      </div>

      <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">Past</h2>
      <div className="space-y-3">
        {past.length === 0 && <p className="text-sm text-gray-500">No past bookings yet.</p>}
        {past.map((b) => (
          <div key={b.id} className="bg-white rounded-2xl p-4 opacity-90">
            <p className="font-semibold text-gray-900">{b.service.name}</p>
            <p className="text-sm text-gray-500">
              {b.client.name || b.client.email} · {formatBookingTime(b.startTime)}
            </p>
            <div className="mt-1">
              <StatusBadge status={b.status} />
            </div>
            {b.status === "COMPLETED" && (
              <p className="text-xs text-gray-400 mt-1">{b.paidAt ? "Paid" : "Not yet marked paid"}</p>
            )}
            <BookingActions
              bookingId={b.id}
              canFinalize={b.status === "PENDING" || b.status === "CONFIRMED"}
              canMarkPaid={b.status === "COMPLETED" && !b.paidAt}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
