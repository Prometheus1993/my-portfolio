"use client";

import { AnimatePresence } from "framer-motion";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import "./workspace.css";
import AboutContent from "./AboutContent";
import ContactContent from "./Contact";
import Desktop from "./Desktop";
import { APPS, type AppId } from "./apps";
import MapLayer from "./MapLayer";
import MapLandmarks from "./MapLandmarks";
import { MotionProvider } from "./MotionContext";
import SitesContent from "./Sites";
import SolaceContent from "./Solace";
import Taskbar from "./Taskbar";
import Window from "./Window";
import ArrowIcon from "./ArrowIcon";

interface WinState {
  minimized: boolean;
  z: number;
  offset: number;
}

const WIDTH: Record<AppId, string> = {
  solace: "w-[36rem]",
  sites: "w-[min(760px,52vw)] 2xl:w-[min(960px,58vw)]",
  about: "w-[34rem]",
  contact: "w-[24rem]",
};

const narrowQuery = "(max-width: 1023px)";
const subscribeNarrow = (notify: () => void) => {
  const media = window.matchMedia(narrowQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};
const readNarrow = () => window.matchMedia(narrowQuery).matches;

export default function Workspace({ backdrop, startInMap }: { backdrop: ReactNode; startInMap: boolean }) {
  const [wins, setWins] = useState<Partial<Record<AppId, WinState>>>({ solace: { minimized: startInMap, z: 10, offset: 0 } });
  const [focusedId, setFocusedId] = useState<AppId | null>(startInMap ? null : "solace");
  const zRef = useRef(10);
  const deskRef = useRef<HTMLElement>(null);
  const iconRefs = useRef<Partial<Record<AppId, HTMLButtonElement | null>>>({});
  const [anchors, setAnchors] = useState<Partial<Record<AppId, number>>>({});
  const [boot, setBoot] = useState<AppId[]>(["solace"]);
  const [mobileMap, setMobileMap] = useState(startInMap);
  const [aboutView, setAboutView] = useState<"profile" | "experience">("profile");
  const narrow = useSyncExternalStore(subscribeNarrow, readNarrow, () => true);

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
      if (!w || w.minimized || (narrow && boot.includes(id))) open(id);
      else if (focusedId === id) minimize(id);
      else focus(id);
    },
    [wins, focusedId, open, minimize, focus, narrow, boot],
  );

  const openIds = (Object.keys(wins) as AppId[]).filter((id) => !narrow || !boot.includes(id));
  const visibleFocus = focusedId && openIds.includes(focusedId) ? focusedId : null;

  return (
    <MotionProvider>
    <div data-mobile-map={mobileMap} className="wos fixed inset-0 z-[9999] h-[100svh] h-[100dvh] overflow-clip">
      <div className="wos-map-plane">
        <div aria-hidden="true" className="absolute inset-0">
          <MapLayer>{backdrop}</MapLayer>
          <div className="wos-map-shade" />
        </div>
        <MapLandmarks />
      </div>

      <header className="wos-masthead">
        <button type="button" className="wos-wordmark" title="Back to workspace" onClick={() => {
          setMobileMap(false);
          setWins((current) => Object.fromEntries(Object.entries(current).map(([id, win]) => [id, { ...win, minimized: true }])));
          setFocusedId(null);
        }}>j<span>/</span>ob.</button>
        <p className="wos-masthead-location">A personal workspace<span>Antwerp, BE</span></p>
        <button type="button" className="wos-contact-action" onClick={() => open("contact")}>Let’s talk <ArrowIcon diagonal size={16} /></button>
      </header>

      <main ref={deskRef} className="wos-desktop pointer-events-none absolute inset-x-0 top-0 bottom-12">
        <div className="wos-profile-container pointer-events-auto">
          <Desktop
            mobileMap={mobileMap}
            onToggleMap={() => {
              setMobileMap((shown) => !shown);
              setWins((current) => Object.fromEntries(Object.entries(current).map(([id, win]) => [id, { ...win, minimized: true }])));
              setFocusedId(null);
            }}
            onOpenProjects={() => open("sites")}
            onOpenExperience={() => { setAboutView("experience"); open("about"); }}
            onOpenSolace={() => open("solace")}
          />
        </div>
        <AnimatePresence>
          {APPS.filter((a) => openIds.includes(a.id) && !wins[a.id]!.minimized).map((a) => (
            <Window
              key={a.id}
              title={a.label}
              path={a.path}
              z={wins[a.id]!.z}
              focused={focusedId === a.id}
              bounds={deskRef}
              anchorX={anchors[a.id] ?? null}
              entrance={!boot.includes(a.id)}
              dock={boot.includes(a.id)}
              width={WIDTH[a.id]}
              offset={wins[a.id]!.offset}
              onFocus={() => focus(a.id)}
              onClose={() => close(a.id)}
              onMinimize={() => minimize(a.id)}
            >
              {a.id === "solace" ? (
                <SolaceContent preview={boot.includes(a.id)} onExplore={() => open("solace")} />
              ) : a.id === "sites" ? (
                <SitesContent onOpenSolace={() => open("solace")} />
              ) : a.id === "about" ? (
                <AboutContent view={aboutView} onViewChange={setAboutView} />
              ) : (
                <ContactContent />
              )}
            </Window>
          ))}
        </AnimatePresence>
      </main>

      <Taskbar openIds={openIds} focusedId={visibleFocus} onToggle={toggle} iconRefs={iconRefs} />
    </div>
    </MotionProvider>
  );
}
