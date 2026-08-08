"use client";

import { useTransition } from "react";
import { Button, useToast, useConfirm } from "@/components/ui";
import { markBookingStatus, markPaidAndInvoice } from "./actions";

interface Props {
  bookingId: string;
  canFinalize: boolean;
  canMarkPaid: boolean;
}

export default function BookingActions({ bookingId, canFinalize, canMarkPaid }: Props) {
  const { show } = useToast();
  const confirm = useConfirm();
  const [isPending, startTransition] = useTransition();

  if (!canFinalize && !canMarkPaid) return null;

  const handleFinalize = (status: "COMPLETED" | "NO_SHOW") => {
    startTransition(async () => {
      if (status === "NO_SHOW") {
        const ok = await confirm({
          title: "Mark as no-show?",
          message: "This confirms the client did not attend this appointment.",
          confirmLabel: "Mark no-show",
          danger: true,
        });
        if (!ok) return;
      }
      const result = await markBookingStatus(bookingId, status);
      show(
        result.success ? (status === "COMPLETED" ? "Marked as completed." : "Marked as no-show.") : result.error,
        result.success ? "success" : "error"
      );
    });
  };

  const handleMarkPaid = () => {
    startTransition(async () => {
      const result = await markPaidAndInvoice(bookingId);
      show(result.success ? "Marked as paid — invoice sent." : result.error, result.success ? "success" : "error");
    });
  };

  return (
    <div className="flex gap-2 mt-2 flex-wrap">
      {canFinalize && (
        <>
          <Button size="sm" onClick={() => handleFinalize("COMPLETED")} loading={isPending}>
            Mark Completed
          </Button>
          <Button variant="danger" size="sm" onClick={() => handleFinalize("NO_SHOW")} loading={isPending}>
            No-show
          </Button>
        </>
      )}
      {canMarkPaid && (
        <Button variant="secondary" size="sm" onClick={handleMarkPaid} loading={isPending}>
          Mark Paid & Send Invoice
        </Button>
      )}
    </div>
  );
}
