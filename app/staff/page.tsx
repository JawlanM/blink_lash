import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import MyShiftsView from "@/components/MyShiftsView";

export default async function StaffDashboard() {
  const session = await auth();
  if (!session) return null;

  const staffProfile = await prisma.staffProfile.findUnique({
    where: { userId: session.user.id },
  });

  if (!staffProfile) {
    return (
      <div className="px-5 py-8">
        <p className="text-gray-600">No staff profile found for your account yet. Ask the owner to set one up.</p>
      </div>
    );
  }

  return (
    <div className="px-5 py-8">
      <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-gray-900 mb-6">
        My Shifts
      </h1>
      <MyShiftsView staffProfileId={staffProfile.id} />
    </div>
  );
}
