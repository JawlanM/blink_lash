import Link from "next/link";
import { Icon } from "@/components/ui/icons";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-canvas flex flex-col items-center justify-center px-6 text-center">
      <div className="w-14 h-14 rounded-full bg-pink-100 text-brand flex items-center justify-center mb-4">
        <Icon name="search" size={26} />
      </div>
      <h1 className="font-[family-name:var(--font-display)] text-xl font-bold text-gray-900 mb-2">
        Page not found
      </h1>
      <p className="text-sm text-gray-500 mb-6 max-w-xs">
        We couldn&apos;t find what you were looking for.
      </p>
      <Link href="/" className="bg-brand text-white font-semibold px-6 py-3 rounded-full">
        Back to home
      </Link>
    </main>
  );
}
