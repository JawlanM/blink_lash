import AppShell from "@/components/AppShell";

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return <AppShell role="STAFF">{children}</AppShell>;
}
