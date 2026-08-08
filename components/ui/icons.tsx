import { SVGProps } from "react";

export type IconName =
  | "home"
  | "sparkle"
  | "calendar"
  | "dashboard"
  | "services"
  | "staff"
  | "clients"
  | "shifts"
  | "settings"
  | "globe"
  | "location"
  | "clock"
  | "phone"
  | "camera"
  | "facebook"
  | "shield"
  | "star"
  | "starOutline"
  | "heart"
  | "chevronLeft"
  | "chevronRight"
  | "arrowRight"
  | "menu"
  | "close"
  | "alert"
  | "search"
  | "check"
  | "plus"
  | "trash";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Base({ size = 20, children, ...props }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

const paths: Record<IconName, React.ReactNode> = {
  home: (
    <>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.5 9.5V20a1 1 0 0 0 1 1H9a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1h2.5a1 1 0 0 0 1-1V9.5" />
    </>
  ),
  sparkle: (
    <>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
    </>
  ),
  dashboard: (
    <>
      <rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1.5" />
      <rect x="13" y="3.5" width="7.5" height="4.5" rx="1.5" />
      <rect x="13" y="10.5" width="7.5" height="10" rx="1.5" />
      <rect x="3.5" y="13.5" width="7.5" height="7" rx="1.5" />
    </>
  ),
  services: (
    <>
      <path d="M12 3c-3 3-4 5.5-4 8a4 4 0 0 0 8 0c0-2.5-1-5-4-8Z" />
      <path d="M9 19h6M10.5 21h3" />
    </>
  ),
  staff: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 20c1-3.5 4-5.5 7.5-5.5s6.5 2 7.5 5.5" />
    </>
  ),
  clients: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M2.5 19.5c.8-3 3.3-5 6.5-5s5.7 2 6.5 5" />
      <circle cx="17" cy="8.5" r="2.3" />
      <path d="M16 11.2c1.8.4 3.3 1.8 4 3.9" />
    </>
  ),
  shifts: (
    <>
      <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
      <path d="M8.5 14.5l2 2 4.5-4.5" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82A1.65 1.65 0 0 0 3 13.51H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1v0Z" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.2 2.3 3.4 5.3 3.4 8.5s-1.2 6.2-3.4 8.5c-2.2-2.3-3.4-5.3-3.4-8.5S9.8 5.8 12 3.5Z" />
    </>
  ),
  location: (
    <>
      <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.3" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  phone: (
    <path d="M6.6 3.5h3l1.4 4.4-2 1.6a11.5 11.5 0 0 0 5.5 5.5l1.6-2 4.4 1.4v3a1.6 1.6 0 0 1-1.7 1.6A16.8 16.8 0 0 1 5 5.2a1.6 1.6 0 0 1 1.6-1.7Z" />
  ),
  camera: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2.5" />
      <path d="M8.5 7 10 4.3h4L15.5 7" />
      <circle cx="12" cy="13.3" r="3.4" />
    </>
  ),
  facebook: <path d="M14.5 21v-7.2h2.4l.4-2.8h-2.8v-1.8c0-.8.2-1.4 1.4-1.4h1.5V5.3c-.3 0-1.1-.1-2.1-.1-2.1 0-3.6 1.3-3.6 3.6v2.2H9.3v2.8h2.4V21h2.8Z" />,
  shield: <path d="M12 3l7 3v5.5c0 4.5-3 7.9-7 9.5-4-1.6-7-5-7-9.5V6l7-3Z" />,
  star: <path d="M12 3.5l2.6 5.4 5.9.6-4.4 4 1.2 5.8L12 16.4l-5.3 2.9 1.2-5.8-4.4-4 5.9-.6L12 3.5Z" fill="currentColor" stroke="none" />,
  starOutline: <path d="M12 3.5l2.6 5.4 5.9.6-4.4 4 1.2 5.8L12 16.4l-5.3 2.9 1.2-5.8-4.4-4 5.9-.6L12 3.5Z" />,
  heart: <path d="M12 20.5s-7.5-4.6-9.8-9.4C.6 7.6 2.4 4 6 4c2 0 3.5 1.1 4.5 2.5C11.5 5.1 13 4 15 4c3.6 0 5.4 3.6 3.8 7.1-2.3 4.8-9.8 9.4-9.8 9.4Z" />,
  chevronLeft: <path d="M15 5l-7 7 7 7" />,
  chevronRight: <path d="M9 5l7 7-7 7" />,
  arrowRight: <path d="M4.5 12h15M13 5.5l6.5 6.5-6.5 6.5" />,
  menu: (
    <>
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </>
  ),
  close: <path d="M5 5l14 14M19 5 5 19" />,
  alert: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 8v5" />
      <circle cx="12" cy="16" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M20 20l-4.8-4.8" />
    </>
  ),
  check: <path d="M4.5 12.5l5 5 10-11" />,
  plus: <path d="M12 5v14M5 12h14" />,
  trash: (
    <>
      <path d="M4.5 7h15" />
      <path d="M8.5 7V4.8a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1V7" />
      <path d="M6.5 7l1 12.2a1.6 1.6 0 0 0 1.6 1.5h5.8a1.6 1.6 0 0 0 1.6-1.5L17.5 7" />
    </>
  ),
};

export function Icon({ name, ...props }: IconProps & { name: IconName }) {
  return <Base {...props}>{paths[name]}</Base>;
}
