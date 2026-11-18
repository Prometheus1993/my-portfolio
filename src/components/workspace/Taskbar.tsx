"use client";

import { useEffect, useState } from "react";
import { APPS, type AppId } from "./apps";
import { useMotionPaused } from "./MotionContext";

interface Props {
  openIds: AppId[];
  focusedId: AppId | null;
  onToggle: (id: AppId) => void;
  onOpenContact: () => void;
  iconRefs: React.MutableRefObject<Partial<Record<AppId, HTMLButtonElement | null>>>;
}

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <time className="wos-mono w-12 text-right text-sm tabular-nums text-[var(--wos-mute)]">
      {now ? now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "--:--"}
    </time>
  );
}

function PauseButton() {
  const { paused, toggle } = useMotionPaused();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={paused}
      aria-label={paused ? "Resume motion" : "Pause motion"}
      title={paused ? "Resume motion" : "Pause motion"}
      className="wos-tb grid h-8 w-8 place-items-center rounded-md text-[var(--wos-mute)] transition-colors hover:bg-white/[0.07] hover:text-[var(--wos-ink)]"
    >
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {paused ? <path d="M8 5.500v13l10-6.500z" /> : <path d="M9 5v14M15 5v14" />}
      </svg>
    </button>
  );
}

const trayBtn =
  "wos-tb grid h-8 w-8 place-items-center rounded-md text-[var(--wos-mute)] transition-colors hover:bg-white/[0.07] hover:text-[var(--wos-ink)]";

const trayIcon = (d: React.ReactNode) => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);

function Tray({ onOpenContact }: { onOpenContact: () => void }) {
  return (
    <ul aria-label="Links" className="flex items-center gap-0.5">
      <li>
        <a href="https://github.com/Prometheus1993" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub" className={trayBtn}>
          {trayIcon(<path d="M9 19c-4 1.500-4-2-6-2.500M15 21v-3.500c0-1 .1-1.400-.5-2 2.800-.3 5.500-1.400 5.500-6a4.600 4.600 0 0 0-1.300-3.200 4.200 4.200 0 0 0-.1-3.200s-1.100-.3-3.500 1.300a12 12 0 0 0-6.200 0C6.500 2.800 5.400 3.100 5.400 3.100a4.200 4.200 0 0 0-.1 3.200A4.600 4.600 0 0 0 4 9.500c0 4.600 2.700 5.700 5.500 6-.6.600-.6 1.200-.5 2V21" />)}
        </a>
      </li>
      <li>
        <a href="https://linkedin.com/in/jesus-o-9964802a2" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn" className={trayBtn}>
          {trayIcon(<path d="M4 9v11M4 4.500v.01M9 20v-7a3.500 3.500 0 0 1 7 0v7M9 9v11" />)}
        </a>
      </li>
      <li>
        <button type="button" onClick={onOpenContact} aria-label="Email" title="Email" className={trayBtn}>
          {trayIcon(<><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3 8l9 6 9-6" /></>)}
        </button>
      </li>
    </ul>
  );
}

export default function Taskbar({ openIds, focusedId, onToggle, onOpenContact, iconRefs }: Props) {
  return (
    <nav
      aria-label="Taskbar"
      className="wos-glass absolute inset-x-0 bottom-0 z-[9000] flex h-12 items-stretch rounded-none border-x-0 border-b-0 px-4"
    >
      <ul className="flex min-w-0 flex-1 items-stretch overflow-x-auto">
        {APPS.map((app) => {
          const open = openIds.includes(app.id);
          const focused = focusedId === app.id;
          return (
            <li key={app.id} className="relative flex shrink-0">
              <button
                type="button"
                ref={(el) => {
                  iconRefs.current[app.id] = el;
                }}
                aria-pressed={focused}
                onClick={() => onToggle(app.id)}
                className={`wos-tb flex items-center gap-2 px-3 text-sm transition-colors ${
                  focused ? "bg-white/[0.09] text-[var(--wos-ink)]" : "text-[var(--wos-ink)] hover:bg-white/[0.07]"
                }`}
              >
                {app.icon}
                <span>{app.label}</span>
              </button>
              {open && (
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-0.5 bg-[var(--wos-ink)] ${focused ? "" : "opacity-40"}`}
                />
              )}
            </li>
          );
        })}
      </ul>

      <div className="flex items-center gap-2 pl-4">
        <Tray onOpenContact={onOpenContact} />
        <PauseButton />
        <Clock />
      </div>
    </nav>
  );
}
