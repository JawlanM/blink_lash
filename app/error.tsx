"use client";

import { Icon } from "@/components/ui/icons";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen bg-canvas flex flex-col items-center justify-center px-6 text-center">
      <div className="w-14 h-14 rounded-full bg-pink-100 text-brand flex items-center justify-center mb-4">
        <Icon name="alert" size={26} />
      </div>
      <h1 className="font-[family-name:var(--font-display)] text-xl font-bold text-gray-900 mb-2">
        Something went wrong
      </h1>
      <p className="text-sm text-gray-500 mb-6 max-w-xs">
        We hit an unexpected error. Please try again — if it keeps happening, let us know.
      </p>
      <button
        onClick={reset}
        className="bg-brand text-white font-semibold px-6 py-3 rounded-full"
      >
        Try again
      </button>
    </main>
  );
}
