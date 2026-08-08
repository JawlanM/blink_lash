"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface ServiceOption {
  id: string;
  name: string;
}

export default function QuickBookForm({ services }: { services: ServiceOption[] }) {
  const router = useRouter();
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/book?service=${serviceId}`);
  };

  return (
    <form onSubmit={handleSubmit}>
      <label className="block text-sm text-gray-600 mb-1">Service</label>
      <select
        value={serviceId}
        onChange={(e) => setServiceId(e.target.value)}
        className="w-full bg-pink-50 rounded-full px-4 py-3 mb-4 text-gray-800"
      >
        {services.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
      <button
        type="submit"
        className="w-full bg-brand text-white font-semibold py-3.5 rounded-full flex items-center justify-center gap-2"
      >
        Check Availability <span>→</span>
      </button>
    </form>
  );
}
