"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type ReactNode } from "react";

const Traffic = dynamic(() => import("./Traffic"), { ssr: false });

/** Road traffic mounts over the static map on wide screens without reduced motion. */
export default function MapLayer({ children }: { children: ReactNode }) {
  const [animated, setAnimated] = useState(false);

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

  return (
    <div className="pointer-events-none absolute -inset-2">
      {children}
      {animated && <Traffic />}
    </div>
  );
}
