import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Card } from "@/components/ui";
import { Icon } from "@/components/ui/icons";
import MyShiftsView from "@/components/MyShiftsView";

const links = [
  { href: "/admin/services", label: "Services", desc: "Add, edit, or remove services" },
  { href: "/admin/staff", label: "Staff", desc: "Manage staff members and availability" },
  { href: "/admin/clients", label: "Clients", desc: "View client list and booking history" },
  { href: "/admin/shifts", label: "Shifts & Bookings", desc: "See all upcoming and past bookings" },
  { href: "/admin/settings", label: "Site Settings", desc: "Edit address, hours, hero text, and more" },
];

export default async function AdminDashboard() {
  const session = await auth();
  if (!session) return null;

  const [totalBookings, completedBookings, noShowCount, dueCount, invoiceAgg, ownerStaffProfile, staffList, reviewStats, completedByStaff] =
    await Promise.all([
      prisma.booking.count(),
      prisma.booking.findMany({ where: { status: "COMPLETED" }, select: { priceAtBooking: true } }),
      prisma.booking.count({ where: { status: "NO_SHOW" } }),
      prisma.booking.count({ where: { status: { in: ["COMPLETED", "NO_SHOW"] } } }),
      prisma.invoice.aggregate({ _sum: { total: true }, _count: true }),
      prisma.staffProfile.findUnique({ where: { userId: session.user.id } }),
      prisma.staffProfile.findMany({ include: { user: true } }),
      prisma.review.groupBy({ by: ["staffId"], _avg: { rating: true }, _count: { rating: true } }),
      prisma.booking.groupBy({ by: ["staffId"], where: { status: "COMPLETED" }, _count: { id: true } }),
    ]);

  const revenue = completedBookings.reduce((sum, b) => sum + Number(b.priceAtBooking), 0);
  const noShowRate = dueCount > 0 ? Math.round((noShowCount / dueCount) * 100) : 0;

  const ranking = staffList
    .map((s) => {
      const review = reviewStats.find((r) => r.staffId === s.id);
      const completed = completedByStaff.find((c) => c.staffId === s.id);
      return {
        id: s.id,
        name: s.user.name || s.user.email,
        avgRating: review?._avg.rating ?? null,
        reviewCount: review?._count.rating ?? 0,
        completedBookings: completed?._count.id ?? 0,
      };
    })
    .sort((a, b) => (b.avgRating ?? -1) - (a.avgRating ?? -1));

  return (
    <div className="px-5 py-8 md:px-8 md:py-10">
      <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-gray-900 mb-6">
        Owner Dashboard
      </h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <Card padded={false} className="p-4">
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Total Bookings</p>
          <p className="text-2xl font-bold text-gray-900">{totalBookings}</p>
        </Card>
        <Card padded={false} className="p-4">
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Revenue (completed)</p>
          <p className="text-2xl font-bold text-brand">${revenue.toFixed(2)}</p>
        </Card>
        <Card padded={false} className="p-4">
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">No-show Rate</p>
          <p className="text-2xl font-bold text-gray-900">{noShowRate}%</p>
        </Card>
        <Card padded={false} className="p-4">
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Invoiced &amp; Paid</p>
          <p className="text-2xl font-bold text-emerald-600">
            ${(invoiceAgg._sum.total ?? 0).toString()}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">{invoiceAgg._count} invoice{invoiceAgg._count === 1 ? "" : "s"}</p>
        </Card>
      </div>

      {ranking.length > 0 && (
        <>
          <h2 className="text-sm font-semibold text-brand uppercase tracking-wide mb-3">Staff Ranking</h2>
          <div className="space-y-2 mb-6">
            {ranking.map((s, i) => (
              <Card key={s.id} padded={false} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-gray-400 w-5">#{i + 1}</span>
                  <div>
                    <p className="font-semibold text-gray-900">{s.name}</p>
                    <p className="text-xs text-gray-500">{s.completedBookings} completed bookings</p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-amber-600 flex items-center gap-1">
                  {s.avgRating ? (
                    <>
                      <Icon name="star" size={14} />
                      {s.avgRating.toFixed(1)}
                    </>
                  ) : (
                    "No reviews yet"
                  )}
                </span>
              </Card>
            ))}
          </div>
        </>
      )}

      <h2 className="text-sm font-semibold text-brand uppercase tracking-wide mb-3">Manage</h2>
      <div className="space-y-3 mb-6">
        {links.map((link) => (
          <Link key={link.href} href={link.href}>
            <Card className="hover:bg-pink-50 transition">
              <h3 className="font-semibold text-gray-900">{link.label}</h3>
              <p className="text-sm text-gray-500 mt-1">{link.desc}</p>
            </Card>
          </Link>
        ))}
      </div>

      {ownerStaffProfile && (
        <>
          <h2 className="text-sm font-semibold text-brand uppercase tracking-wide mb-3">My Shifts</h2>
          <MyShiftsView staffProfileId={ownerStaffProfile.id} />
        </>
      )}
    </div>
  );
}
