import { prisma } from "@/lib/prisma";
import { STUDIO_TIMEZONE, dayOfWeekFromISO, zonedTimeToUtc } from "@/lib/timezone";

export const SLOT_GRANULARITY_MIN = 30;
export const MIN_LEAD_TIME_MIN = 60;

export interface OpenSlot {
  start: Date;
  end: Date;
}

/**
 * Real open time slots for a specific staff member, service, and studio-local
 * calendar date — derived from their weekly Availability minus any existing
 * (non-cancelled) bookings, minus a minimum lead time from now.
 */
export async function getOpenSlots({
  staffId,
  serviceId,
  dateISO,
}: {
  staffId: string;
  serviceId: string;
  dateISO: string;
}): Promise<OpenSlot[]> {
  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service || !service.active) return [];

  const dayOfWeek = dayOfWeekFromISO(dateISO);
  const availabilityRows = await prisma.availability.findMany({
    where: { staffId, dayOfWeek },
  });
  if (availabilityRows.length === 0) return [];

  // Wide enough window to safely catch any booking overlapping this studio-local day.
  const dayStartUtc = zonedTimeToUtc(dateISO, "00:00", STUDIO_TIMEZONE);
  const dayEndUtc = new Date(zonedTimeToUtc(dateISO, "23:59", STUDIO_TIMEZONE).getTime() + 60_000);

  const existingBookings = await prisma.booking.findMany({
    where: {
      staffId,
      status: { not: "CANCELLED" },
      startTime: { lt: dayEndUtc },
      endTime: { gt: dayStartUtc },
    },
    select: { startTime: true, endTime: true },
  });

  const durationMs = service.durationMin * 60_000;
  const earliestStart = new Date(Date.now() + MIN_LEAD_TIME_MIN * 60_000);

  const slots: OpenSlot[] = [];

  for (const row of availabilityRows) {
    const windowStart = zonedTimeToUtc(dateISO, row.startTime, STUDIO_TIMEZONE);
    const windowEnd = zonedTimeToUtc(dateISO, row.endTime, STUDIO_TIMEZONE);

    for (
      let candidateStart = windowStart;
      candidateStart.getTime() + durationMs <= windowEnd.getTime();
      candidateStart = new Date(candidateStart.getTime() + SLOT_GRANULARITY_MIN * 60_000)
    ) {
      const candidateEnd = new Date(candidateStart.getTime() + durationMs);

      if (candidateStart < earliestStart) continue;

      const overlaps = existingBookings.some(
        (b) => candidateStart < b.endTime && candidateEnd > b.startTime
      );
      if (overlaps) continue;

      slots.push({ start: candidateStart, end: candidateEnd });
    }
  }

  return slots.sort((a, b) => a.start.getTime() - b.start.getTime());
}

export interface AvailableStaff {
  staffId: string;
  name: string;
  slotCount: number;
}

/**
 * Which staff members have at least one open slot for the given service and
 * studio-local calendar date. Runs one getOpenSlots check per candidate staff
 * member — fine at this business's scale (a handful of staff).
 */
export async function getAvailableStaffForService({
  serviceId,
  dateISO,
}: {
  serviceId: string;
  dateISO: string;
}): Promise<AvailableStaff[]> {
  const dayOfWeek = dayOfWeekFromISO(dateISO);

  const candidates = await prisma.staffProfile.findMany({
    where: { active: true, availability: { some: { dayOfWeek } } },
    include: { user: true },
  });

  const results: AvailableStaff[] = [];
  for (const staff of candidates) {
    const slots = await getOpenSlots({ staffId: staff.id, serviceId, dateISO });
    if (slots.length > 0) {
      results.push({
        staffId: staff.id,
        name: staff.user.name || staff.user.email,
        slotCount: slots.length,
      });
    }
  }
  return results;
}

/**
 * Studio-local calendar dates within a given month that have at least one
 * active staff member whose weekly Availability pattern covers that
 * day-of-week. Cheap by design — a single query for the set of weekdays
 * with any active-staff coverage, then a local scan over the month — used
 * only to hint which dates on the booking calendar are worth trying. Actual
 * open slots (accounting for existing bookings) are confirmed by
 * getOpenSlots once a specific date is picked.
 */
export async function getAvailableDatesForMonth({
  serviceId,
  year,
  month,
}: {
  serviceId: string;
  year: number;
  month: number; // 1-12
}): Promise<string[]> {
  const service = await prisma.service.findUnique({ where: { id: serviceId }, select: { active: true } });
  if (!service?.active) return [];

  const rows = await prisma.availability.findMany({
    where: { staff: { active: true } },
    select: { dayOfWeek: true },
    distinct: ["dayOfWeek"],
  });
  const daysOfWeek = new Set(rows.map((r) => r.dayOfWeek));
  if (daysOfWeek.size === 0) return [];

  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const dates: string[] = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const dateISO = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    if (daysOfWeek.has(dayOfWeekFromISO(dateISO))) dates.push(dateISO);
  }
  return dates;
}
