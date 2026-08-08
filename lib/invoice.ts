import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { invoiceEmailTemplate } from "@/lib/email-templates";

const GST_RATE = 0.1;

/**
 * Generates (or returns the existing) invoice for a booking and emails it to
 * the configured owner inbox. Idempotent per booking — a second call for the
 * same booking returns the already-issued invoice instead of double-sending.
 */
export async function generateAndSendInvoice(bookingId: string) {
  const existing = await prisma.invoice.findUnique({ where: { bookingId } });
  if (existing) return existing;

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { client: true, service: true, staff: { include: { user: true } } },
  });
  if (!booking) throw new Error("Booking not found");

  const subtotal = booking.priceAtBooking;
  const gstAmount = subtotal.mul(GST_RATE);
  const total = subtotal.add(gstAmount);
  const sentTo = process.env.OWNER_INVOICE_EMAIL || "hello@blinklash.org";
  const year = new Date().getFullYear();

  const invoice = await prisma.$transaction(async (tx) => {
    const settings = await tx.siteSettings.update({
      where: { id: "singleton" },
      data: { nextInvoiceNumber: { increment: 1 } },
      select: { nextInvoiceNumber: true },
    });
    const invoiceNumber = `INV-${year}-${String(settings.nextInvoiceNumber - 1).padStart(6, "0")}`;

    return tx.invoice.create({
      data: { bookingId, invoiceNumber, subtotal, gstAmount, total, sentTo },
    });
  });

  await sendEmail({
    to: sentTo,
    subject: `Invoice ${invoice.invoiceNumber} — Blink Lash`,
    html: invoiceEmailTemplate({
      invoiceNumber: invoice.invoiceNumber,
      clientName: booking.client.name || booking.client.email,
      serviceName: booking.service.name,
      staffName: booking.staff?.user.name || booking.staff?.user.email || "—",
      startTime: booking.startTime,
      subtotal: subtotal.toFixed(2),
      gstAmount: gstAmount.toFixed(2),
      total: total.toFixed(2),
    }),
  });

  return invoice;
}
