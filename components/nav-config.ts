import type { IconName } from "./ui/icons";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
}

export const CLIENT_NAV: NavItem[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/book", label: "Book", icon: "sparkle" },
  { href: "/client", label: "Appointments", icon: "calendar" },
];

export const STAFF_NAV: NavItem[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/staff", label: "Shifts", icon: "calendar" },
];

export const OWNER_NAV: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: "dashboard" },
  { href: "/admin/services", label: "Services", icon: "services" },
  { href: "/admin/staff", label: "Staff", icon: "staff" },
  { href: "/admin/clients", label: "Clients", icon: "clients" },
  { href: "/admin/shifts", label: "Shifts & Bookings", icon: "shifts" },
  { href: "/admin/settings", label: "Site Settings", icon: "settings" },
  { href: "/", label: "View Site", icon: "globe" },
];
