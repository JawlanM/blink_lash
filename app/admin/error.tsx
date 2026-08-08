"use client";

import { Icon } from "@/components/ui/icons";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="px-5 py-16 flex flex-col items-center text-center">
      <div className="w-14 h-14 rounded-full bg-pink-100 text-brand flex items-center justify-center mb-4">
        <Icon name="alert" size={26} />
      </div>
      <h1 className="font-[family-name:var(--font-display)] text-lg font-bold text-gray-900 mb-2">
        This section hit an error
      </h1>
      <p className="text-sm text-gray-500 mb-6 max-w-xs">Try again, or head back to the dashboard.</p>
      <button onClick={reset} className="bg-brand text-white font-semibold px-6 py-3 rounded-full">
        Try again
      </button>
    </div>
  );
}
