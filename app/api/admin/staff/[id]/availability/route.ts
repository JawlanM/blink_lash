import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

const availabilitySchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string().regex(HHMM, "Use HH:mm format"),
  endTime: z.string().regex(HHMM, "Use HH:mm format"),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (session?.user?.role !== "OWNER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const parsed = availabilitySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid availability window." }, { status: 400 });
  }
  const { dayOfWeek, startTime, endTime } = parsed.data;

  if (startTime >= endTime) {
    return NextResponse.json({ error: "Start time must be before end time." }, { status: 400 });
  }

  const existing = await prisma.availability.findMany({ where: { staffId: id, dayOfWeek } });
  const overlaps = existing.some((a) => startTime < a.endTime && endTime > a.startTime);
  if (overlaps) {
    return NextResponse.json({ error: "This overlaps with an existing availability window on that day." }, { status: 400 });
  }

  const availability = await prisma.availability.create({
    data: { staffId: id, dayOfWeek, startTime, endTime },
  });
  return NextResponse.json(availability);
}
