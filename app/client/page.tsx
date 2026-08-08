import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { StatusBadge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/icons";
import { formatBookingTime } from "@/lib/timezone";
import BookingActions from "./BookingActions";

export default async function ClientDashboard() {
  const session = await auth();
  if (!session) return null;

  const now = new Date();

  const upcoming = await prisma.booking.findMany({
    where: { clientId: session.user.id, startTime: { gte: now } },
    include: { service: true, staff: { include: { user: true } } },
    orderBy: { startTime: "asc" },
  });

  const past = await prisma.booking.findMany({
    where: { clientId: session.user.id, startTime: { lt: now } },
    include: { service: true, staff: { include: { user: true } }, review: true },
    orderBy: { startTime: "desc" },
    take: 20,
  });

  return (
    <div className="px-5 py-8">
      <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-gray-900 mb-6">
        My Appointments
      </h1>

      <h2 className="text-sm font-semibold text-brand uppercase tracking-wide mb-3">Upcoming</h2>
      <div className="space-y-3 mb-8">
        {upcoming.length === 0 && (
          <div className="bg-white rounded-2xl p-4">
            <p className="text-sm text-gray-500 mb-3">No upcoming appointments. Ready to book one?</p>
            <Link
              href="/book"
              className="inline-block bg-brand text-white text-sm font-semibold px-4 py-2 rounded-full"
            >
              Book Now
            </Link>
          </div>
        )}
        {upcoming.map((b) => (
          <div key={b.id} className="bg-white rounded-2xl p-4">
            <p className="font-semibold text-gray-900">{b.service.name}</p>
            <p className="text-sm text-gray-500">
              {formatBookingTime(b.startTime)}
              {b.staff?.user?.name ? ` · with ${b.staff.user.name}` : ""}
            </p>
            <div className="mt-1">
              <StatusBadge status={b.status} />
            </div>
            <BookingActions
              bookingId={b.id}
              canCancel={b.status === "PENDING" || b.status === "CONFIRMED"}
              canReview={false}
            />
          </div>
        ))}
      </div>

      <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">Past</h2>
      <div className="space-y-3">
        {past.length === 0 && <p className="text-sm text-gray-500">No past appointments yet.</p>}
        {past.map((b) => (
          <div key={b.id} className="bg-white rounded-2xl p-4 opacity-90">
            <p className="font-semibold text-gray-900">{b.service.name}</p>
            <p className="text-sm text-gray-500">{formatBookingTime(b.startTime)}</p>
            <div className="mt-1">
              <StatusBadge status={b.status} />
            </div>
            {b.status === "COMPLETED" && b.review && (
              <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                <Icon name="star" size={12} />
                You rated this {b.review.rating}/5
              </p>
            )}
            <BookingActions bookingId={b.id} canCancel={false} canReview={b.status === "COMPLETED" && !b.review} />
          </div>
        ))}
      </div>
    </div>
  );
}
