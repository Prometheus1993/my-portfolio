"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useMotionPaused } from "./MotionContext";

const PrinterScene = dynamic(() => import("./PrinterScene"), { ssr: false });

function canRun3d() {
  if (!window.matchMedia("(min-width: 1024px)").matches) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const c = document.createElement("canvas");
  return !!(c.getContext("webgl2") || c.getContext("webgl"));
}

/** Workshop window content. A static image everywhere; on capable desktops the 3D scene loads after idle and prints once. */
export default function Printer() {
  const { paused } = useMotionPaused();
  const cardRef = useRef<HTMLDivElement>(null);
  const [load3d, setLoad3d] = useState(false);
  const [ready, setReady] = useState(false);
  const [hoverTick, setHoverTick] = useState(0);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    if (!canRun3d()) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setLoad3d(true));
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(() => setLoad3d(true), 1500);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    io.observe(el);
    const onVis = () => setTabVisible(!document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div>
    <h2 className="sr-only">The printer</h2>
    <div
      ref={cardRef}
      onPointerEnter={() => setHoverTick((n) => n + 1)}
      className="relative mx-auto aspect-square w-full max-w-[24rem]"
    >
      <div
        aria-hidden="true"
        className="absolute bottom-[12%] left-[14%] right-[14%] h-[10%] rounded-[50%] bg-black/55 blur-md"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/models/printer.png"
        alt="3D printer"
        width={260}
        height={260}
        draggable={false}
        className={`absolute inset-0 h-full w-full select-none object-contain ${ready ? "invisible" : ""}`}
      />
      {load3d && (
        <div aria-hidden="true" className="absolute inset-0">
          <PrinterScene
            paused={paused}
            hoverTick={hoverTick}
            visible={inView && tabVisible}
            onReady={() => setReady(true)}
          />
        </div>
      )}
    </div>
    <p className="mt-3 text-center text-sm text-[var(--wos-mute)]">A desktop 3D printer, printing my Solace desk.</p>
    </div>
  );
}
