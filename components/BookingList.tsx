import Card from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { formatBookingTime } from "@/lib/timezone";

type BookingStatus = "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED" | "NO_SHOW";

export interface BookingListItem {
  id: string;
  service: { name: string };
  startTime: Date | string;
  status: BookingStatus;
  client?: { name: string | null; email: string };
  staff?: { user: { name: string | null; email: string } } | null;
}

interface BookingListProps<T extends BookingListItem> {
  bookings: T[];
  showClient?: boolean;
  showStaff?: boolean;
  emptyMessage: string;
  renderActions?: (booking: T) => React.ReactNode;
  renderExtra?: (booking: T) => React.ReactNode;
}

export default function BookingList<T extends BookingListItem>({
  bookings,
  showClient,
  showStaff,
  emptyMessage,
  renderActions,
  renderExtra,
}: BookingListProps<T>) {
  if (bookings.length === 0) {
    return <p className="text-sm text-gray-500">{emptyMessage}</p>;
  }

  return (
    <div className="space-y-3">
      {bookings.map((b) => (
        <Card key={b.id} padded={false} className="p-4">
          <p className="font-semibold text-gray-900">{b.service.name}</p>
          <p className="text-sm text-gray-500">
            {showClient && b.client ? `${b.client.name || b.client.email} · ` : ""}
            {formatBookingTime(new Date(b.startTime))}
            {showStaff && b.staff?.user ? ` · with ${b.staff.user.name || b.staff.user.email}` : ""}
          </p>
          <div className="mt-1 flex items-center gap-2">
            <StatusBadge status={b.status} />
          </div>
          {renderExtra?.(b)}
          {renderActions?.(b)}
        </Card>
      ))}
    </div>
  );
}
