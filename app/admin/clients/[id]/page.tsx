import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import BookingList from "@/components/BookingList";

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (session?.user?.role !== "OWNER") return null;

  const { id } = await params;
  const client = await prisma.user.findUnique({ where: { id } });
  if (!client || client.role !== "CLIENT") notFound();

  const bookings = await prisma.booking.findMany({
    where: { clientId: id },
    include: { service: true, staff: { include: { user: true } } },
    orderBy: { startTime: "desc" },
  });

  return (
    <div className="px-5 py-8 md:px-8 md:py-10">
      <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-gray-900 mb-1">
        {client.name || client.email}
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        {client.email}
        {client.phone ? ` · ${client.phone}` : ""}
      </p>

      <h2 className="text-sm font-semibold text-brand uppercase tracking-wide mb-3">Booking History</h2>
      <BookingList bookings={bookings} showStaff emptyMessage="No bookings yet." />
    </div>
  );
}
