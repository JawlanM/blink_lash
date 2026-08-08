"use client";

import { useState, useTransition } from "react";
import { Button, BottomSheet, Textarea, useToast, useConfirm } from "@/components/ui";
import StarRating from "@/components/StarRating";
import { cancelBooking, submitReview } from "./actions";

interface Props {
  bookingId: string;
  canCancel: boolean;
  canReview: boolean;
}

export default function BookingActions({ bookingId, canCancel, canReview }: Props) {
  const { show } = useToast();
  const confirm = useConfirm();
  const [isPending, startTransition] = useTransition();
  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!canCancel && !canReview) return null;

  const handleCancel = async () => {
    const ok = await confirm({
      title: "Cancel this booking?",
      message: "This can't be undone — you'll need to book a new time if you change your mind.",
      confirmLabel: "Cancel booking",
      danger: true,
    });
    if (!ok) return;
    startTransition(async () => {
      const result = await cancelBooking(bookingId);
      show(result.success ? "Booking cancelled." : result.error, result.success ? "success" : "error");
    });
  };

  const handleSubmitReview = async () => {
    setSubmitting(true);
    const result = await submitReview({ bookingId, rating, comment: comment || undefined });
    setSubmitting(false);
    if (result.success) {
      show("Thanks for your feedback!", "success");
      setReviewOpen(false);
    } else {
      show(result.error, "error");
    }
  };

  return (
    <div className="flex gap-2 mt-2">
      {canCancel && (
        <Button variant="danger" size="sm" onClick={handleCancel} loading={isPending}>
          Cancel
        </Button>
      )}
      {canReview && (
        <Button variant="secondary" size="sm" onClick={() => setReviewOpen(true)}>
          Leave a Review
        </Button>
      )}

      <BottomSheet open={reviewOpen} onClose={() => setReviewOpen(false)} title="Rate your experience">
        <div className="mb-4">
          <StarRating value={rating} onChange={setRating} />
        </div>
        <Textarea
          label="Comments (optional)"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          placeholder="Tell us how it went..."
        />
        <Button fullWidth loading={submitting} onClick={handleSubmitReview} className="mt-2">
          Submit Review
        </Button>
      </BottomSheet>
    </div>
  );
}
