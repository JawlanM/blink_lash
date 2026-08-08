"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getAvailableDatesForMonth, getAvailableStaffForService, getOpenSlots, MIN_LEAD_TIME_MIN } from "@/lib/availability";
import { checkRateLimit } from "@/lib/rateLimit";
import { sendEmail } from "@/lib/email";
import { bookingConfirmationEmail, staffNewBookingEmail } from "@/lib/email-templates";
import { createBookingSchema } from "./schema";

export async function getAvailableStaffAction(serviceId: string, dateISO: string) {
  const session = await auth();
  if (!session?.user?.id) return [];
  return getAvailableStaffForService({ serviceId, dateISO });
}

export async function getAvailableDatesAction(serviceId: string, year: number, month: number) {
  const session = await auth();
  if (!session?.user?.id) return [];
  if (!serviceId) return [];
  return getAvailableDatesForMonth({ serviceId, year, month });
}

export async function getOpenSlotsAction(staffId: string, serviceId: string, dateISO: string) {
  const session = await auth();
  if (!session?.user?.id) return [];
  const slots = await getOpenSlots({ staffId, serviceId, dateISO });
  return slots.map((s) => ({ start: s.start.toISOString(), end: s.end.toISOString() }));
}

type CreateBookingResult = { success: true; bookingId: string } | { success: false; error: string };

export async function createBooking(input: unknown): Promise<CreateBookingResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Please sign in to book." };
  }

  const parsed = createBookingSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid booking details. Please try again." };
  }
  const { serviceId, staffId, startTime, notes } = parsed.data;

  const rate = checkRateLimit(`book:${session.user.id}`, 5, 10 * 60_000);
  if (!rate.ok) {
    return { success: false, error: "Too many booking attempts. Please wait a few minutes and try again." };
  }

  if (startTime.getTime() < Date.now() + MIN_LEAD_TIME_MIN * 60_000) {
    return { success: false, error: "Please choose a later time." };
  }

  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service || !service.active) {
    return { success: false, error: "This service is not available." };
  }

  const staff = await prisma.staffProfile.findUnique({ where: { id: staffId } });
  if (!staff) {
    return { success: false, error: "Selected staff member is not available." };
  }

  const endTime = new Date(startTime.getTime() + service.durationMin * 60_000);

  try {
    const booking = await prisma.$transaction(
      async (tx) => {
        const conflict = await tx.booking.findFirst({
          where: {
            staffId,
            status: { not: "CANCELLED" },
            startTime: { lt: endTime },
            endTime: { gt: startTime },
          },
        });
        if (conflict) throw new Error("SLOT_TAKEN");

        const selfConflict = await tx.booking.findFirst({
          where: {
            clientId: session.user.id,
            status: { not: "CANCELLED" },
            startTime: { lt: endTime },
            endTime: { gt: startTime },
          },
        });
        if (selfConflict) throw new Error("SELF_CONFLICT");

        return tx.booking.create({
          data: {
            clientId: session.user.id,
            staffId,
            serviceId,
            startTime,
            endTime,
            notes: notes || null,
            status: "PENDING",
            priceAtBooking: service.price,
          },
          include: { client: true, service: true, staff: { include: { user: true } } },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );

    const emailData = {
      serviceName: booking.service.name,
      startTime: booking.startTime,
      staffName: booking.staff?.user.name || booking.staff?.user.email || "our team",
      clientName: booking.client.name || booking.client.email,
      notes: booking.notes,
    };

    await sendEmail({
      to: booking.client.email,
      subject: "Your Blink Lash booking is confirmed",
      html: bookingConfirmationEmail(emailData),
    }).catch((err) => console.error("Failed to send booking confirmation email", err));

    if (booking.staff) {
      await sendEmail({
        to: booking.staff.user.email,
        subject: "New booking — Blink Lash",
        html: staffNewBookingEmail(emailData),
      }).catch((err) => console.error("Failed to send staff notice email", err));
    }

    revalidatePath("/client");
    revalidatePath("/staff");

    return { success: true, bookingId: booking.id };
  } catch (e) {
    if (e instanceof Error && e.message === "SLOT_TAKEN") {
      return { success: false, error: "That time was just booked by someone else. Please pick another slot." };
    }
    if (e instanceof Error && e.message === "SELF_CONFLICT") {
      return { success: false, error: "You already have another appointment at that time." };
    }
    if (typeof e === "object" && e !== null && "code" in e && e.code === "P2034") {
      return { success: false, error: "That slot is being booked right now — please try again." };
    }
    console.error("createBooking failed", e);
    return { success: false, error: "Something went wrong. Please try again." };
  }
}
