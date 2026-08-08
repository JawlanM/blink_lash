"use client";

import { useEffect, useState } from "react";
import { Icon } from "./icons";

const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];
const MONTH_LABELS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function toISO(year: number, month: number, day: number) {
  return `${year}-${pad(month)}-${pad(day)}`;
}

function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function firstWeekday(year: number, month: number) {
  return new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
}

interface CalendarProps {
  value: string;
  onChange: (dateISO: string) => void;
  minDateISO: string;
  maxDateISO: string;
  availableDates: Set<string>;
  loading?: boolean;
  onVisibleMonthChange?: (year: number, month: number) => void;
}

export default function Calendar({
  value,
  onChange,
  minDateISO,
  maxDateISO,
  availableDates,
  loading = false,
  onVisibleMonthChange,
}: CalendarProps) {
  const [minY, minM] = minDateISO.split("-").map(Number);
  const [maxY, maxM] = maxDateISO.split("-").map(Number);
  const [selY, selM] = value.split("-").map(Number);

  const [viewYear, setViewYear] = useState(selY);
  const [viewMonth, setViewMonth] = useState(selM);

  useEffect(() => {
    onVisibleMonthChange?.(viewYear, viewMonth);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewYear, viewMonth]);

  const canGoPrev = viewYear > minY || (viewYear === minY && viewMonth > minM);
  const canGoNext = viewYear < maxY || (viewYear === maxY && viewMonth < maxM);

  const goPrev = () => {
    if (!canGoPrev) return;
    if (viewMonth === 1) {
      setViewYear(viewYear - 1);
      setViewMonth(12);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const goNext = () => {
    if (!canGoNext) return;
    if (viewMonth === 12) {
      setViewYear(viewYear + 1);
      setViewMonth(1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  const totalDays = daysInMonth(viewYear, viewMonth);
  const leadBlanks = firstWeekday(viewYear, viewMonth);
  const cells: (number | null)[] = [
    ...Array(leadBlanks).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={goPrev}
          disabled={!canGoPrev}
          aria-label="Previous month"
          className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 disabled:opacity-30 hover:bg-pink-50 disabled:hover:bg-transparent"
        >
          <Icon name="chevronLeft" size={18} />
        </button>
        <p className="text-sm font-semibold text-gray-900">
          {MONTH_LABELS[viewMonth - 1]} {viewYear}
        </p>
        <button
          type="button"
          onClick={goNext}
          disabled={!canGoNext}
          aria-label="Next month"
          className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 disabled:opacity-30 hover:bg-pink-50 disabled:hover:bg-transparent"
        >
          <Icon name="chevronRight" size={18} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-y-1 mb-1">
        {WEEKDAY_LABELS.map((d, i) => (
          <div key={i} className="text-center text-[11px] font-medium text-gray-400 py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((day, i) => {
          if (day === null) return <div key={`blank-${i}`} />;
          const dateISO = toISO(viewYear, viewMonth, day);
          const disabled = dateISO < minDateISO || dateISO > maxDateISO;
          const isAvailable = availableDates.has(dateISO);
          const isSelected = dateISO === value;
          return (
            <div key={dateISO} className="flex items-center justify-center">
              <button
                type="button"
                disabled={disabled}
                onClick={() => onChange(dateISO)}
                aria-current={isSelected ? "date" : undefined}
                className={[
                  "w-9 h-9 rounded-full text-sm font-medium flex items-center justify-center transition-colors",
                  disabled
                    ? "text-gray-300 cursor-not-allowed"
                    : isSelected
                      ? "bg-brand text-white"
                      : isAvailable
                        ? "bg-accent/10 text-accent font-semibold hover:bg-accent/20"
                        : "text-gray-700 hover:bg-pink-50",
                ].join(" ")}
              >
                {day}
              </button>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-1.5 mt-4 text-xs text-gray-400">
        <span className="w-2.5 h-2.5 rounded-full bg-accent/10 border border-accent/30 inline-block" />
        {loading ? "Checking availability…" : "Dates with availability"}
      </div>
    </div>
  );
}
