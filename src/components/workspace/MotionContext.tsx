"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";

const STORAGE_KEY = "wos-motion-paused";
const listeners = new Set<() => void>();

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
};
const read = () => localStorage.getItem(STORAGE_KEY) === "1";

interface MotionState {
  paused: boolean;
  toggle: () => void;
}

const MotionContext = createContext<MotionState>({ paused: false, toggle: () => {} });

/** User-controlled pause for decorative motion (traffic now, the printer later). Persisted in localStorage. */
export function MotionProvider({ children }: { children: ReactNode }) {
  const paused = useSyncExternalStore(subscribe, read, () => false);

  const toggle = useCallback(() => {
    localStorage.setItem(STORAGE_KEY, read() ? "0" : "1");
    listeners.forEach((cb) => cb());
  }, []);

  const value = useMemo(() => ({ paused, toggle }), [paused, toggle]);
  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

export const useMotionPaused = () => useContext(MotionContext);
