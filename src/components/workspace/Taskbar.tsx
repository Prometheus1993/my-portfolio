"use client";

import { useEffect, useState } from "react";
import { APPS, type AppId } from "./apps";
import { useMotionPaused } from "./MotionContext";

interface Props {
  openIds: AppId[];
  focusedId: AppId | null;
  onToggle: (id: AppId) => void;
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
      className="wos-tb wos-taskbar-pause grid place-items-center rounded-md text-[var(--wos-mute)] transition-colors hover:bg-white/[0.07] hover:text-[var(--wos-ink)]"
    >
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {paused ? <path d="M8 5.500v13l10-6.500z" /> : <path d="M9 5v14M15 5v14" />}
      </svg>
    </button>
  );
}

export default function Taskbar({ openIds, focusedId, onToggle, iconRefs }: Props) {
  return (
    <nav
      aria-label="Taskbar"
      className="wos-taskbar wos-glass absolute inset-x-0 bottom-0 z-[9000]"
    >
      <ul className="wos-taskbar-apps">
        {APPS.map((app) => {
          const open = openIds.includes(app.id);
          const focused = focusedId === app.id;
          return (
            <li key={app.id} className="wos-taskbar-item" data-open={open}>
              <button
                type="button"
                ref={(el) => {
                  iconRefs.current[app.id] = el;
                }}
                aria-pressed={focused}
                onClick={() => onToggle(app.id)}
                className="wos-tb wos-taskbar-app"
              >
                {app.icon}
                <span className="max-w-full truncate">{app.label}</span>
              </button>
              {open && (
                <span
                  aria-hidden="true"
                  className={`wos-taskbar-indicator ${focused ? "" : "opacity-40"}`}
                />
              )}
            </li>
          );
        })}
      </ul>

      <div className="wos-taskbar-controls">
        <PauseButton />
        <div className="wos-taskbar-desktop"><Clock /></div>
      </div>
    </nav>
  );
}
