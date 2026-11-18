"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";

const Traffic = dynamic(() => import("./Traffic"), { ssr: false });

const PARALLAX_PX = 6;

/** Static line map (server rendered image) with an optional small parallax; traffic mounts on wide screens without reduced motion. */
export default function MapLayer({ children }: { children: ReactNode }) {
  const [animated, setAnimated] = useState(false);
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAnimated(wide.matches && !calm.matches);
    sync();
    wide.addEventListener("change", sync);
    calm.addEventListener("change", sync);
    return () => {
      wide.removeEventListener("change", sync);
      calm.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    const el = layer.current;
    if (!animated || !el) return;
    const move = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * -2 * PARALLAX_PX;
      const y = (e.clientY / window.innerHeight - 0.5) * -2 * PARALLAX_PX;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    };
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("pointermove", move);
      el.style.transform = "";
    };
  }, [animated]);

  return (
    <div
      ref={layer}
      className="pointer-events-none absolute -inset-2 transition-transform duration-500 ease-out"
    >
      {children}
      {animated && <Traffic />}
    </div>
  );
}
