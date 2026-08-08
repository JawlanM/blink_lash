import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { todayISOInTz } from "@/lib/timezone";
import BookingWizard from "./BookingWizard";

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const session = await auth();
  const { service } = await searchParams;

  if (!session?.user) {
    const callbackUrl = `/book${service ? `?service=${service}` : ""}`;
    redirect(`/auth/signin?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  const services = await prisma.service.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
  });

  if (services.length === 0) {
    return (
      <div className="px-5 py-8">
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-gray-900 mb-4">
          Book an Appointment
        </h1>
        <p className="text-sm text-gray-500">No services are available to book right now. Please check back soon.</p>
      </div>
    );
  }

  return (
    <div className="px-5 py-8">
      <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-gray-900 mb-6">
        Book an Appointment
      </h1>
      <BookingWizard
        services={services.map((s) => ({
          id: s.id,
          name: s.name,
          durationMin: s.durationMin,
          price: s.price.toString(),
        }))}
        initialServiceId={service}
        minDateISO={todayISOInTz()}
      />
    </div>
  );
}
