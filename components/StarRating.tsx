"use client";

import { Icon } from "@/components/ui/icons";

export default function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          className={n <= value ? "text-amber-500" : "text-gray-300"}
        >
          <Icon name={n <= value ? "star" : "starOutline"} size={26} />
        </button>
      ))}
    </div>
  );
}
