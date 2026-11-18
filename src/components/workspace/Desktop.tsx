"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { AppId } from "./apps";
import { useMotionPaused } from "./MotionContext";

const SOLACE_REPO = "https://github.com/Prometheus1993/solace-os";
const TYPED_KEY = "wos-terminal-typed";
const TYPE_MS = 1000;

const LINES: { cmd: string; out: string }[] = [
  { cmd: "$ whoami", out: "student software developer · Antwerp" },
  { cmd: "$ status", out: "incoming intern @ Devoteam, Feb to May 2027" },
  { cmd: "$ now", out: "building solace v0.7.0 ↗" },
];
const FLAT = LINES.flatMap((l) => [l.cmd, l.out]);
const TOTAL = FLAT.join("").length;

/** Visual-only typing of the terminal lines. Returns chars revealed, or null when the final text should show. */
function useTyped() {
  const { paused } = useMotionPaused();
  const [count, setCount] = useState<number | null>(null);
  const play = useRef<boolean | null>(null);

  useEffect(() => {
    if (play.current === null) {
      play.current =
        localStorage.getItem(TYPED_KEY) !== "1" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      localStorage.setItem(TYPED_KEY, "1");
    }
    if (paused) play.current = false;
    if (!play.current) return;
    const start = performance.now();
    let raf = 0;
    const tick = () => {
      const n = Math.floor(((performance.now() - start) / TYPE_MS) * TOTAL);
      if (n >= TOTAL) {
        play.current = false;
        setCount(null);
        return;
      }
      setCount(n);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused]);

  return paused ? null : count;
}

function Terminal() {
  const count = useTyped();
  const typing = count !== null;

  const typed = FLAT.map((line, i) => line.slice(0, Math.max(0, (count ?? 0) - FLAT.slice(0, i).join("").length)));

  return (
    <div className="wos-mono mt-6 grid text-[13px] leading-6">
      <dl className={`col-start-1 row-start-1 ${typing ? "opacity-0" : ""}`}>
        {LINES.map((l, i) => (
          <div key={l.cmd} className={i ? "mt-2" : ""}>
            <dt className="text-[var(--wos-steel)]">{l.cmd}</dt>
            <dd className="text-[var(--wos-ink)] [text-wrap:pretty]">
              {l.out.endsWith("↗") ? (
                <>
                  building solace v0.7.0{" "}
                  <a
                    href={SOLACE_REPO}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Solace repository on GitHub"
                    className="underline underline-offset-4 hover:text-[var(--wos-accent)]"
                  >
                    ↗
                  </a>
                </>
              ) : (
                l.out
              )}
            </dd>
          </div>
        ))}
      </dl>
      {typing && (
        <div aria-hidden="true" className="col-start-1 row-start-1">
          {LINES.map((l, i) => (
            <div key={l.cmd} className={i ? "mt-2" : ""}>
              <div className="min-h-6 text-[var(--wos-steel)]">{typed[i * 2]}</div>
              <div className="min-h-6 text-[var(--wos-ink)] [text-wrap:pretty]">{typed[i * 2 + 1]}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const icon = (d: ReactNode) => (
  <svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);

const FILES: { id: AppId; label: string; glyph: ReactNode }[] = [
  { id: "solace", label: "solace/", glyph: icon(<path d="M5 12h14l3 4h21v22H5zM5 20h38" />) },
  { id: "sites", label: "sites/", glyph: icon(<path d="M5 12h14l3 4h21v22H5zM14 28h20M14 33h12" />) },
  { id: "about", label: "about.md", glyph: icon(<path d="M12 5h17l8 8v30H12zM29 5v8h8M18 22h14M18 28h14M18 34h9" />) },
  {
    id: "workshop",
    label: "workshop.gcode",
    glyph: icon(<path d="M12 5h17l8 8v30H12zM29 5v8h8M18 36h14M24 22v8M20 22h8l-4 6z" />),
  },
];

export default function Desktop({ onOpen }: { onOpen: (id: AppId) => void }) {
  return (
    <div className="flex h-full w-[min(26rem,34vw)] min-w-[22rem] flex-col p-8">
      <h1 className="text-5xl font-semibold leading-[1.02] tracking-tight text-balance [text-shadow:0_2px_24px_rgba(0,0,0,0.6)]">
        Jesus O.Bulan
      </h1>
      <Terminal />
      <ul aria-label="Desktop files" className="mt-10 grid w-fit grid-cols-2 gap-x-2 gap-y-3">
        {FILES.map((f) => (
          <li key={f.id}>
            <button
              type="button"
              onClick={() => onOpen(f.id)}
              className="wos-mono flex w-36 flex-col items-center gap-2 rounded-lg px-2 py-3 text-[13px] text-[var(--wos-mute)] transition-colors hover:bg-white/[0.06] hover:text-[var(--wos-ink)]"
            >
              {f.glyph}
              {f.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
