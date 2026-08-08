import { formatBookingTime } from "@/lib/timezone";

export function escapeHtml(str: string): string {
  return str.replace(/[&<>"']/g, (c) => {
    switch (c) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

function emailShell(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#FBF5F5;">
    <div style="max-width:480px;margin:0 auto;padding:32px 24px;font-family:Arial,Helvetica,sans-serif;">
      <p style="font-size:20px;font-weight:700;color:#8B2E4A;margin:0 0 24px;">&#10024; Blink Lash</p>
      <div style="background:#ffffff;border-radius:24px;padding:24px;color:#1f2937;">
        <h1 style="font-size:18px;margin:0 0 12px;color:#111827;">${escapeHtml(title)}</h1>
        ${bodyHtml}
      </div>
      <p style="font-size:12px;color:#9ca3af;margin-top:24px;text-align:center;">Blink Lash &middot; This is an automated message.</p>
    </div>
  </body>
</html>`;
}

function detailRow(label: string, value: string): string {
  return `<tr><td style="color:#6b7280;padding:4px 0;font-size:14px;">${escapeHtml(label)}</td><td style="text-align:right;font-weight:600;font-size:14px;">${escapeHtml(value)}</td></tr>`;
}

interface BookingEmailData {
  serviceName: string;
  startTime: Date;
  staffName: string;
  clientName: string;
  notes?: string | null;
}

export function bookingConfirmationEmail(data: BookingEmailData): string {
  return emailShell(
    "Your appointment is confirmed",
    `
      <p style="margin:0 0 16px;font-size:14px;">Hi ${escapeHtml(data.clientName)}, your booking is confirmed:</p>
      <table style="width:100%;border-collapse:collapse;">
        ${detailRow("Service", data.serviceName)}
        ${detailRow("With", data.staffName)}
        ${detailRow("When", formatBookingTime(data.startTime))}
      </table>
      ${
        data.notes
          ? `<p style="margin:16px 0 0;color:#6b7280;font-size:13px;">Notes: ${escapeHtml(data.notes)}</p>`
          : ""
      }
      <p style="margin:20px 0 0;font-size:13px;color:#6b7280;">Need to cancel or reschedule? Sign in and manage it from your appointments page.</p>
    `
  );
}

export function staffInviteEmail({ name }: { name: string }): string {
  return emailShell(
    "You've been added to the team",
    `
      <p style="margin:0 0 16px;font-size:14px;">Hi ${escapeHtml(name)}, you've been added as a staff member at Blink Lash.</p>
      <p style="margin:0;font-size:14px;">Sign in any time with this email address to view your shifts — no password needed, we'll email you a magic link.</p>
    `
  );
}

interface InvoiceEmailData {
  invoiceNumber: string;
  clientName: string;
  serviceName: string;
  staffName: string;
  startTime: Date;
  subtotal: string;
  gstAmount: string;
  total: string;
}

export function invoiceEmailTemplate(data: InvoiceEmailData): string {
  return emailShell(
    `Invoice ${data.invoiceNumber}`,
    `
      <table style="width:100%;border-collapse:collapse;">
        ${detailRow("Client", data.clientName)}
        ${detailRow("Service", data.serviceName)}
        ${detailRow("With", data.staffName)}
        ${detailRow("Date", formatBookingTime(data.startTime))}
      </table>
      <hr style="border:none;border-top:1px solid #f3f4f6;margin:16px 0;" />
      <table style="width:100%;border-collapse:collapse;">
        ${detailRow("Subtotal", `$${data.subtotal}`)}
        ${detailRow("GST (10%)", `$${data.gstAmount}`)}
      </table>
      <table style="width:100%;border-collapse:collapse;margin-top:8px;">
        <tr>
          <td style="font-weight:700;font-size:15px;">Total</td>
          <td style="text-align:right;font-weight:700;font-size:15px;">$${escapeHtml(data.total)}</td>
        </tr>
      </table>
    `
  );
}

export function bookingReminderEmail(data: BookingEmailData): string {
  return emailShell(
    "See you tomorrow!",
    `
      <p style="margin:0 0 16px;font-size:14px;">Hi ${escapeHtml(data.clientName)}, just a reminder about your upcoming appointment:</p>
      <table style="width:100%;border-collapse:collapse;">
        ${detailRow("Service", data.serviceName)}
        ${detailRow("With", data.staffName)}
        ${detailRow("When", formatBookingTime(data.startTime))}
      </table>
      <p style="margin:20px 0 0;font-size:13px;color:#6b7280;">Need to cancel or reschedule? Sign in and manage it from your appointments page.</p>
    `
  );
}

export function bookingCancellationEmail(data: BookingEmailData): string {
  return emailShell(
    "Your appointment has been cancelled",
    `
      <p style="margin:0 0 16px;font-size:14px;">Hi ${escapeHtml(data.clientName)}, this booking has been cancelled:</p>
      <table style="width:100%;border-collapse:collapse;">
        ${detailRow("Service", data.serviceName)}
        ${detailRow("With", data.staffName)}
        ${detailRow("Was", formatBookingTime(data.startTime))}
      </table>
      <p style="margin:20px 0 0;font-size:13px;color:#6b7280;">Feel free to book a new time whenever you're ready.</p>
    `
  );
}

export function staffNewBookingEmail(data: BookingEmailData): string {
  return emailShell(
    "New booking received",
    `
      <p style="margin:0 0 16px;font-size:14px;">You have a new booking:</p>
      <table style="width:100%;border-collapse:collapse;">
        ${detailRow("Client", data.clientName)}
        ${detailRow("Service", data.serviceName)}
        ${detailRow("When", formatBookingTime(data.startTime))}
      </table>
      ${
        data.notes
          ? `<p style="margin:16px 0 0;color:#6b7280;font-size:13px;">Client notes: ${escapeHtml(data.notes)}</p>`
          : ""
      }
    `
  );
}

export function staffBookingCancelledEmail(data: BookingEmailData): string {
  return emailShell(
    "A booking was cancelled",
    `
      <p style="margin:0 0 16px;font-size:14px;">This booking on your schedule was cancelled by the client:</p>
      <table style="width:100%;border-collapse:collapse;">
        ${detailRow("Client", data.clientName)}
        ${detailRow("Service", data.serviceName)}
        ${detailRow("Was", formatBookingTime(data.startTime))}
      </table>
    `
  );
}
