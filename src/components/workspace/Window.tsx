"use client";

import { motion, useDragControls, useReducedMotion } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";

interface Props {
  title: string;
  z: number;
  focused: boolean;
  bounds: RefObject<HTMLElement | null>;
  anchorX: number | null;
  entrance: boolean;
  dock: boolean;
  offset: number;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  children: ReactNode;
}

const CASCADE = 24;

const ctl =
  "grid h-7 w-7 place-items-center rounded-md text-[var(--wos-mute)] transition-colors hover:bg-white/10 hover:text-[var(--wos-ink)]";

const glyph = {
  width: 14,
  height: 14,
  viewBox: "0 0 14 14",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  "aria-hidden": true,
};

export default function Window({
  title,
  z,
  focused,
  bounds,
  anchorX,
  entrance,
  dock,
  offset,
  onFocus,
  onClose,
  onMinimize,
  children,
}: Props) {
  const controls = useDragControls();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  const skipFirstFocus = useRef(!entrance);
  const [originX, setOriginX] = useState(280);

  useLayoutEffect(() => {
    const el = ref.current;
    const desk = bounds.current;
    if (anchorX !== null && el && desk) setOriginX(anchorX - desk.getBoundingClientRect().left - el.offsetLeft);
  }, [anchorX, bounds]);

  useLayoutEffect(() => {
    const el = ref.current;
    const desk = bounds.current;
    if (dock || !el || !desk) return;
    const d = desk.getBoundingClientRect();
    const room = Math.min(d.width - (el.offsetLeft + el.offsetWidth), d.height - (el.offsetTop + el.offsetHeight));
    const steps = Math.max(1, Math.floor(room / CASCADE) + 1);
    const o = CASCADE * (offset % steps);
    el.style.marginLeft = `${o}px`;
    el.style.marginTop = `${o}px`;
  }, [dock, offset, bounds]);

  useEffect(() => {
    if (skipFirstFocus.current) {
      skipFirstFocus.current = false;
      return;
    }
    const el = ref.current;
    if (focused && el && !el.contains(document.activeElement)) el.focus({ preventScroll: true });
  }, [focused]);

  return (
    <motion.div
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-label={title}
      drag
      dragControls={controls}
      dragListener={false}
      dragMomentum={false}
      dragConstraints={bounds}
      dragElastic={0}
      onPointerDown={onFocus}
      onFocus={() => {
        if (!focused) onFocus();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
      style={{ zIndex: z, transformOrigin: `${originX}px 100%` }}
      initial={reduced || !entrance ? false : { scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { scale: 0.7, opacity: 0, transition: { duration: 0.18 } }}
      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }}
      className={`wos-glass absolute flex flex-col overflow-hidden rounded-2xl outline-none ${
        dock
          ? "bottom-4 right-6 max-h-[88%] w-[22rem]"
          : "left-[calc(max(22rem,min(26rem,34vw))+2rem)] top-[6%] max-h-[88%] w-[min(760px,52vw)] 2xl:w-[min(960px,58vw)]"
      } ${
        focused ? "wos-win-focused" : "wos-win-idle"
      }`}
    >
      <div
        onPointerDown={(e) => controls.start(e)}
        className={`flex shrink-0 cursor-grab touch-none select-none items-center justify-between border-b border-white/[0.07] py-1.5 pl-4 pr-2 transition-colors active:cursor-grabbing ${
          focused ? "wos-win-titlebar-focused" : ""
        }`}
      >
        <span
          className={`text-sm font-medium tracking-tight transition-colors ${
            focused ? "text-[var(--wos-ink)]" : "text-[var(--wos-mute)]"
          }`}
        >
          {title}
        </span>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            aria-label={`Minimize ${title}`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onMinimize}
            className={ctl}
          >
            <svg {...glyph}>
              <path d="M2.5 10h9" />
            </svg>
          </button>
          <button
            type="button"
            aria-label={`Close ${title}`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onClose}
            className={ctl}
          >
            <svg {...glyph}>
              <path d="M3 3l8 8M11 3l-8 8" />
            </svg>
          </button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-6">{children}</div>
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-black transition-opacity duration-200 ${
          focused ? "opacity-0" : "opacity-30"
        }`}
      />
    </motion.div>
  );
}
