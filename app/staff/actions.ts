"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { generateAndSendInvoice } from "@/lib/invoice";

type ActionResult = { success: true } | { success: false; error: string };

export async function markBookingStatus(
  bookingId: string,
  status: "COMPLETED" | "NO_SHOW"
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Please sign in." };

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { staff: true },
  });
  if (!booking) return { success: false, error: "Booking not found." };

  const isAssignedStaff = booking.staff?.userId === session.user.id;
  const isOwner = session.user.role === "OWNER";
  if (!isAssignedStaff && !isOwner) {
    return { success: false, error: "You are not authorized to update this booking." };
  }

  if (booking.status === "CANCELLED") {
    return { success: false, error: "This booking was cancelled." };
  }
  if (booking.status === "COMPLETED" || booking.status === "NO_SHOW") {
    return { success: false, error: "This booking has already been finalized." };
  }
  if (booking.endTime.getTime() > Date.now()) {
    return { success: false, error: "You can only update a booking after its scheduled time has passed." };
  }

  await prisma.booking.update({ where: { id: bookingId }, data: { status } });

  revalidatePath("/staff");
  revalidatePath("/client");
  revalidatePath("/admin");
  return { success: true };
}

export async function markPaidAndInvoice(bookingId: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Please sign in." };

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { staff: true },
  });
  if (!booking) return { success: false, error: "Booking not found." };

  const isAssignedStaff = booking.staff?.userId === session.user.id;
  const isOwner = session.user.role === "OWNER";
  if (!isAssignedStaff && !isOwner) {
    return { success: false, error: "You are not authorized to update this booking." };
  }
  if (booking.status !== "COMPLETED") {
    return { success: false, error: "Only completed bookings can be marked as paid." };
  }

  if (!booking.paidAt) {
    await prisma.booking.update({ where: { id: bookingId }, data: { paidAt: new Date() } });
  }

  try {
    await generateAndSendInvoice(bookingId);
  } catch (err) {
    console.error("Failed to generate/send invoice", err);
    return { success: false, error: "Marked as paid, but the invoice email failed to send." };
  }

  revalidatePath("/staff");
  revalidatePath("/admin");
  return { success: true };
}
