"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, Calendar, Textarea, useToast } from "@/components/ui";
import { getAvailableDatesAction, getAvailableStaffAction, getOpenSlotsAction, createBooking } from "./actions";
import type { AvailableStaff } from "@/lib/availability";

interface ServiceOption {
  id: string;
  name: string;
  durationMin: number;
  price: string;
}

type Step = "service" | "date" | "staff" | "slot" | "notes";
const STEPS: Step[] = ["service", "date", "staff", "slot", "notes"];

function addDaysISO(dateISO: string, days: number): string {
  const [y, m, d] = dateISO.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

function formatSlotTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-AU", {
    timeZone: "Australia/Melbourne",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function BookingWizard({
  services,
  initialServiceId,
  minDateISO,
}: {
  services: ServiceOption[];
  initialServiceId?: string;
  minDateISO: string;
}) {
  const router = useRouter();
  const { show } = useToast();
  const [isPending, startTransition] = useTransition();

  const validInitialService = services.some((s) => s.id === initialServiceId) ? initialServiceId : undefined;
  const [step, setStep] = useState<Step>(validInitialService ? "date" : "service");
  const [serviceId, setServiceId] = useState<string>(validInitialService ?? "");
  const [dateISO, setDateISO] = useState<string>(minDateISO);
  const [availableDates, setAvailableDates] = useState<Set<string>>(new Set());
  const [datesLoading, setDatesLoading] = useState(false);
  const [staffOptions, setStaffOptions] = useState<AvailableStaff[]>([]);
  const [staffId, setStaffId] = useState<string | null>(null);
  const [slots, setSlots] = useState<{ start: string; end: string }[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const maxDateISO = useMemo(() => addDaysISO(minDateISO, 60), [minDateISO]);
  const selectedService = services.find((s) => s.id === serviceId);
  const selectedStaff = staffOptions.find((s) => s.staffId === staffId);
  const stepIndex = STEPS.indexOf(step);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setError(null);
  }, [step]);

  const loadAvailableDates = async (year: number, month: number) => {
    if (!serviceId) return;
    setDatesLoading(true);
    try {
      const dates = await getAvailableDatesAction(serviceId, year, month);
      setAvailableDates(new Set(dates));
    } finally {
      setDatesLoading(false);
    }
  };

  const loadStaff = async () => {
    setLoading(true);
    setError(null);
    try {
      const options = await getAvailableStaffAction(serviceId, dateISO);
      setStaffOptions(options);
      if (options.length === 0) {
        setError("No availability on that date. Please try another day.");
      } else {
        setStep("staff");
      }
    } finally {
      setLoading(false);
    }
  };

  const loadSlots = async (chosenStaffId: string) => {
    setLoading(true);
    setError(null);
    try {
      const openSlots = await getOpenSlotsAction(chosenStaffId, serviceId, dateISO);
      setSlots(openSlots);
      setStaffId(chosenStaffId);
      setStep("slot");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    if (!staffId || !selectedSlot) return;
    setSubmitting(true);
    setError(null);
    startTransition(async () => {
      const result = await createBooking({ serviceId, staffId, startTime: selectedSlot, notes: notes || undefined });
      setSubmitting(false);
      if (result.success) {
        show("Booking confirmed! See you soon.", "success");
        router.push("/client");
      } else {
        setError(result.error);
        if (result.error.toLowerCase().includes("slot")) {
          // Slot went stale — refresh options and send them back to pick again.
          loadSlots(staffId);
        }
      }
    });
  };

  return (
    <div>
      <div className="flex items-center gap-1.5 mb-6">
        {STEPS.map((s, i) => (
          <span
            key={s}
            className={`h-1.5 flex-1 rounded-full ${i <= stepIndex ? "bg-brand" : "bg-pink-100"}`}
          />
        ))}
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 text-sm rounded-2xl px-4 py-3 mb-4">{error}</div>
      )}

      {step === "service" && (
        <div>
          <h2 className="font-semibold text-gray-900 mb-3">Choose a service</h2>
          <div className="space-y-3">
            {services.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  setServiceId(s.id);
                  setStep("date");
                }}
                className="w-full text-left bg-white rounded-2xl p-4 flex items-center justify-between hover:bg-pink-50"
              >
                <div>
                  <p className="font-semibold text-gray-900">{s.name}</p>
                  <p className="text-sm text-gray-500">{s.durationMin} min</p>
                </div>
                <span className="text-brand font-bold">${s.price}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === "date" && selectedService && (
        <div>
          <h2 className="font-semibold text-gray-900 mb-1">Pick a date</h2>
          <p className="text-sm text-gray-500 mb-4">{selectedService.name}</p>
          <div className="bg-white rounded-2xl p-4 mb-5">
            <Calendar
              value={dateISO}
              onChange={setDateISO}
              minDateISO={minDateISO}
              maxDateISO={maxDateISO}
              availableDates={availableDates}
              loading={datesLoading}
              onVisibleMonthChange={(year, month) => loadAvailableDates(year, month)}
            />
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" fullWidth onClick={() => setStep("service")}>
              Back
            </Button>
            <Button fullWidth loading={loading} onClick={loadStaff}>
              Check Availability
            </Button>
          </div>
        </div>
      )}

      {step === "staff" && (
        <div>
          <h2 className="font-semibold text-gray-900 mb-3">Choose your artist</h2>
          <div className="space-y-3 mb-5">
            {staffOptions.map((s) => (
              <button
                key={s.staffId}
                onClick={() => loadSlots(s.staffId)}
                disabled={loading}
                className="w-full text-left bg-white rounded-2xl p-4 flex items-center justify-between hover:bg-pink-50 disabled:opacity-60"
              >
                <p className="font-semibold text-gray-900">{s.name}</p>
                <span className="text-sm text-gray-500">{s.slotCount} slots open</span>
              </button>
            ))}
          </div>
          <Button variant="secondary" fullWidth onClick={() => setStep("date")}>
            Back
          </Button>
        </div>
      )}

      {step === "slot" && (
        <div>
          <h2 className="font-semibold text-gray-900 mb-1">Choose a time</h2>
          <p className="text-sm text-gray-500 mb-4">{selectedStaff?.name}</p>
          {slots.length === 0 ? (
            <p className="text-sm text-gray-500 mb-5">No open times left for that day.</p>
          ) : (
            <div className="grid grid-cols-3 gap-2 mb-5">
              {slots.map((slot) => (
                <button
                  key={slot.start}
                  onClick={() => {
                    setSelectedSlot(slot.start);
                    setStep("notes");
                  }}
                  className="bg-white rounded-xl py-2.5 text-sm font-medium text-gray-800 hover:bg-pink-100"
                >
                  {formatSlotTime(slot.start)}
                </button>
              ))}
            </div>
          )}
          <Button variant="secondary" fullWidth onClick={() => setStep("staff")}>
            Back
          </Button>
        </div>
      )}

      {step === "notes" && selectedService && selectedSlot && (
        <div>
          <h2 className="font-semibold text-gray-900 mb-3">Confirm your booking</h2>
          <div className="bg-white rounded-2xl p-4 mb-4 space-y-1.5 text-sm">
            <p className="flex justify-between">
              <span className="text-gray-500">Service</span>
              <span className="font-semibold text-gray-900">{selectedService.name}</span>
            </p>
            <p className="flex justify-between">
              <span className="text-gray-500">With</span>
              <span className="font-semibold text-gray-900">{selectedStaff?.name}</span>
            </p>
            <p className="flex justify-between">
              <span className="text-gray-500">When</span>
              <span className="font-semibold text-gray-900">
                {new Date(selectedSlot).toLocaleString("en-AU", {
                  timeZone: "Australia/Melbourne",
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </span>
            </p>
            <p className="flex justify-between">
              <span className="text-gray-500">Price</span>
              <span className="font-semibold text-brand">${selectedService.price}</span>
            </p>
          </div>
          <Textarea
            label="Notes for your artist (optional)"
            placeholder="Allergies, preferences, anything we should know..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
          />
          <div className="flex gap-3 mt-2">
            <Button variant="secondary" fullWidth onClick={() => setStep("slot")}>
              Back
            </Button>
            <Button fullWidth loading={submitting || isPending} onClick={handleConfirm}>
              Confirm Booking
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
