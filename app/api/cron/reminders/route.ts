import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { bookingReminderEmail } from "@/lib/email-templates";

const REMINDER_WINDOW_START_HOURS = 24;
const REMINDER_WINDOW_END_HOURS = 26;

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (!process.env.CRON_SECRET || authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const windowStart = new Date(now.getTime() + REMINDER_WINDOW_START_HOURS * 60 * 60_000);
  const windowEnd = new Date(now.getTime() + REMINDER_WINDOW_END_HOURS * 60 * 60_000);

  const bookings = await prisma.booking.findMany({
    where: {
      status: { in: ["PENDING", "CONFIRMED"] },
      reminderSentAt: null,
      startTime: { gte: windowStart, lte: windowEnd },
    },
    include: { client: true, service: true, staff: { include: { user: true } } },
  });

  let sent = 0;
  for (const booking of bookings) {
    try {
      await sendEmail({
        to: booking.client.email,
        subject: "Reminder: your Blink Lash appointment is tomorrow",
        html: bookingReminderEmail({
          serviceName: booking.service.name,
          startTime: booking.startTime,
          staffName: booking.staff?.user.name || booking.staff?.user.email || "our team",
          clientName: booking.client.name || booking.client.email,
        }),
      });
      await prisma.booking.update({ where: { id: booking.id }, data: { reminderSentAt: new Date() } });
      sent++;
    } catch (err) {
      console.error(`Failed to send reminder for booking ${booking.id}`, err);
    }
  }

  return NextResponse.json({ checked: bookings.length, sent });
}
