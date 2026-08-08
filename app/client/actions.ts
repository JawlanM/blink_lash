"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { bookingCancellationEmail, staffBookingCancelledEmail } from "@/lib/email-templates";

const CANCEL_CUTOFF_HOURS = 24;

type ActionResult = { success: true } | { success: false; error: string };

export async function cancelBooking(bookingId: string): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Please sign in." };

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { client: true, service: true, staff: { include: { user: true } } },
  });
  if (!booking || booking.clientId !== session.user.id) {
    return { success: false, error: "Booking not found." };
  }
  if (booking.status === "CANCELLED") {
    return { success: false, error: "This booking is already cancelled." };
  }
  if (booking.status === "COMPLETED" || booking.status === "NO_SHOW") {
    return { success: false, error: "This booking can no longer be cancelled." };
  }

  const hoursUntil = (booking.startTime.getTime() - Date.now()) / (60 * 60 * 1000);
  if (hoursUntil < CANCEL_CUTOFF_HOURS) {
    return {
      success: false,
      error: `Cancellations must be made at least ${CANCEL_CUTOFF_HOURS} hours in advance. Please contact us directly.`,
    };
  }

  await prisma.booking.update({ where: { id: bookingId }, data: { status: "CANCELLED" } });

  const emailData = {
    serviceName: booking.service.name,
    startTime: booking.startTime,
    staffName: booking.staff?.user.name || booking.staff?.user.email || "our team",
    clientName: booking.client.name || booking.client.email,
  };

  await sendEmail({
    to: booking.client.email,
    subject: "Your Blink Lash booking was cancelled",
    html: bookingCancellationEmail(emailData),
  }).catch((err) => console.error("Failed to send cancellation email", err));

  if (booking.staff) {
    await sendEmail({
      to: booking.staff.user.email,
      subject: "Booking cancelled — Blink Lash",
      html: staffBookingCancelledEmail(emailData),
    }).catch((err) => console.error("Failed to send staff cancellation notice", err));
  }

  revalidatePath("/client");
  revalidatePath("/staff");
  revalidatePath("/admin");
  return { success: true };
}

const reviewSchema = z.object({
  bookingId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(500).optional(),
});

export async function submitReview(input: unknown): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Please sign in." };

  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Please provide a rating between 1 and 5." };
  const { bookingId, rating, comment } = parsed.data;

  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking || booking.clientId !== session.user.id) {
    return { success: false, error: "Booking not found." };
  }
  if (booking.status !== "COMPLETED") {
    return { success: false, error: "You can only review completed appointments." };
  }
  if (!booking.staffId) {
    return { success: false, error: "This booking has no assigned staff to review." };
  }

  try {
    await prisma.review.create({
      data: { bookingId, staffId: booking.staffId, clientId: session.user.id, rating, comment: comment || null },
    });
  } catch (e) {
    if (typeof e === "object" && e !== null && "code" in e && e.code === "P2002") {
      return { success: false, error: "You already reviewed this appointment." };
    }
    throw e;
  }

  revalidatePath("/client");
  return { success: true };
}
