import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { generateAndSendInvoice } from "@/lib/invoice";

const updateSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW"]).optional(),
  depositPaid: z.boolean().optional(),
  markPaid: z.boolean().optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (session?.user?.role !== "OWNER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input." }, { status: 400 });
  }
  const { status, depositPaid, markPaid } = parsed.data;

  const data: { status?: typeof status; depositPaid?: boolean } = {};
  if (status) data.status = status;
  if (depositPaid !== undefined) data.depositPaid = depositPaid;

  if (Object.keys(data).length > 0) {
    await prisma.booking.update({ where: { id }, data });
  }

  if (markPaid) {
    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking || booking.status !== "COMPLETED") {
      return NextResponse.json({ error: "Only completed bookings can be marked as paid." }, { status: 400 });
    }
    if (!booking.paidAt) {
      await prisma.booking.update({ where: { id }, data: { paidAt: new Date() } });
    }
    try {
      await generateAndSendInvoice(id);
    } catch (err) {
      console.error("Failed to generate/send invoice", err);
      return NextResponse.json({ error: "Updated, but the invoice email failed to send." }, { status: 207 });
    }
  }

  const updated = await prisma.booking.findUnique({
    where: { id },
    include: { client: true, service: true, staff: { include: { user: true } }, invoice: true },
  });
  return NextResponse.json(updated);
}
