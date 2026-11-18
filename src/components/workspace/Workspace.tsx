"use client";

import { AnimatePresence } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import "./workspace.css";
import AboutContent from "./AboutContent";
import ContactContent from "./Contact";
import Desktop from "./Desktop";
import Printer from "./Printer";
import { APPS, type AppId } from "./apps";
import MapLayer from "./MapLayer";
import { MotionProvider } from "./MotionContext";
import Image from "next/image";
import SitesContent, { SOLACE_STACK } from "./Sites";
import Taskbar from "./Taskbar";
import Window from "./Window";

interface WinState {
  minimized: boolean;
  z: number;
  offset: number;
}

function SolaceContent() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Solace</h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--wos-ink)]">
          A local-first personal OS. Training, study and reading are tracked from one SQLite file.
        </p>
      </div>
      <Image
        src="/sites/solace-desk-print.webp"
        alt="Solace desk with hologram, bookcase and terminal"
        width={1024}
        height={708}
        sizes="22rem"
        className="w-full rounded-xl border border-white/10"
      />
      <ul className="flex flex-wrap gap-2" aria-label="Stack">
        {SOLACE_STACK.map((s) => (
          <li key={s} className="wos-mono rounded-full border border-white/10 px-2.5 py-1 text-[13px] text-[var(--wos-mute)]">
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Workspace({ backdrop }: { backdrop: ReactNode }) {
  const [wins, setWins] = useState<Partial<Record<AppId, WinState>>>({ solace: { minimized: false, z: 10, offset: 0 } });
  const [focusedId, setFocusedId] = useState<AppId | null>("solace");
  const zRef = useRef(10);
  const deskRef = useRef<HTMLDivElement>(null);
  const iconRefs = useRef<Partial<Record<AppId, HTMLButtonElement | null>>>({});
  const [anchors, setAnchors] = useState<Partial<Record<AppId, number>>>({});
  const [boot, setBoot] = useState<AppId[]>(["solace"]);

  useEffect(() => {
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, []);

  const focus = useCallback((id: AppId) => {
    zRef.current += 1;
    const z = zRef.current;
    setWins((w) => (w[id] ? { ...w, [id]: { ...w[id]!, minimized: false, z } } : w));
    setFocusedId(id);
  }, []);

  const open = useCallback(
    (id: AppId) => {
      const icon = iconRefs.current[id];
      if (icon) {
        const r = icon.getBoundingClientRect();
        setAnchors((o) => ({ ...o, [id]: r.left + r.width / 2 }));
      }
      setBoot((b) => b.filter((x) => x !== id));
      zRef.current += 1;
      const z = zRef.current;
      setWins((w) => ({ ...w, [id]: { minimized: false, z, offset: Object.keys(w).filter((k) => k !== id).length } }));
      setFocusedId(id);
    },
    [],
  );

  const dismiss = useCallback(
    (id: AppId, next: Partial<Record<AppId, WinState>>) => {
      setWins(next);
      const rest = (Object.entries(next) as [AppId, WinState][]).filter(([, w]) => !w.minimized);
      const top = rest.sort((x, y) => y[1].z - x[1].z)[0]?.[0] ?? null;
      setFocusedId((f) => (f === id ? top : f));
    },
    [],
  );

  const close = useCallback(
    (id: AppId) => {
      const rest = { ...wins };
      delete rest[id];
      dismiss(id, rest);
      if (!Object.values(rest).some((w) => !w.minimized)) iconRefs.current[id]?.focus();
    },
    [wins, dismiss],
  );

  const minimize = useCallback(
    (id: AppId) => {
      if (wins[id]) dismiss(id, { ...wins, [id]: { ...wins[id]!, minimized: true } });
    },
    [wins, dismiss],
  );

  const toggle = useCallback(
    (id: AppId) => {
      const w = wins[id];
      if (!w || w.minimized) open(id);
      else if (focusedId === id) minimize(id);
      else focus(id);
    },
    [wins, focusedId, open, minimize, focus],
  );

  const openIds = Object.keys(wins) as AppId[];

  return (
    <MotionProvider>
    <div className="wos fixed inset-0 z-[9999] h-[100svh] h-[100dvh] overflow-clip bg-[#10141a]">
      <div aria-hidden="true" className="absolute inset-0">
        <MapLayer>{backdrop}</MapLayer>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.55)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(16,20,26,0.72)_0%,rgba(16,20,26,0.5)_26%,transparent_52%)]" />
      </div>

      <div ref={deskRef} className="absolute inset-x-0 top-0 bottom-12">
        <Desktop onOpen={open} />
        <AnimatePresence>
          {APPS.filter((a) => wins[a.id] && !wins[a.id]!.minimized).map((a) => (
            <Window
              key={a.id}
              title={a.label}
              z={wins[a.id]!.z}
              focused={focusedId === a.id}
              bounds={deskRef}
              anchorX={anchors[a.id] ?? null}
              entrance={!boot.includes(a.id)}
              dock={boot.includes(a.id)}
              offset={wins[a.id]!.offset}
              onFocus={() => focus(a.id)}
              onClose={() => close(a.id)}
              onMinimize={() => minimize(a.id)}
            >
              {a.id === "solace" ? (
                <SolaceContent />
              ) : a.id === "sites" ? (
                <SitesContent />
              ) : a.id === "about" ? (
                <AboutContent />
              ) : a.id === "workshop" ? (
                <Printer />
              ) : (
                <ContactContent />
              )}
            </Window>
          ))}
        </AnimatePresence>
      </div>

      <Taskbar openIds={openIds} focusedId={focusedId} onToggle={toggle} onOpenContact={() => open("contact")} iconRefs={iconRefs} />
    </div>
    </MotionProvider>
  );
}
