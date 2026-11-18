import type { ReactNode } from "react";

export type AppId =
  | "solace"
  | "sites"
  | "workshop"
  | "about"
  | "contact";

export interface AppDef {
  id: AppId;
  label: string;
  icon: ReactNode;
}

const svg = (d: ReactNode) => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {d}
  </svg>
);

export const APPS: AppDef[] = [
  { id: "solace", label: "Solace", icon: svg(<><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></>) },
  { id: "sites", label: "Sites", icon: svg(<><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 9h18M7 6.500h.01M10 6.500h.01" /></>) },
  { id: "workshop", label: "Workshop", icon: svg(<><path d="M6 20h12M8 20V6h8v14M8 11h8M12 11v4" /></>) },
  { id: "about", label: "About", icon: svg(<><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></>) },
  { id: "contact", label: "Contact", icon: svg(<><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3 8l9 6 9-6" /></>) },
];
