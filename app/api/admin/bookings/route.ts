import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { STUDIO_TIMEZONE, zonedTimeToUtc } from "@/lib/timezone";

const RESULT_LIMIT = 100;

export async function GET(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "OWNER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const status = url.searchParams.get("status");
  const staffId = url.searchParams.get("staffId");
  const date = url.searchParams.get("date");

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (staffId) where.staffId = staffId;
  if (date) {
    where.startTime = {
      gte: zonedTimeToUtc(date, "00:00", STUDIO_TIMEZONE),
      lte: zonedTimeToUtc(date, "23:59", STUDIO_TIMEZONE),
    };
  }

  const bookings = await prisma.booking.findMany({
    where,
    include: { client: true, service: true, staff: { include: { user: true } }, invoice: true },
    orderBy: { startTime: "desc" },
    take: RESULT_LIMIT,
  });

  return NextResponse.json({ bookings, limited: bookings.length === RESULT_LIMIT });
}
