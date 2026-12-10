"use client";

import { motion, useDragControls, useMotionValue, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode, RefObject } from "react";

interface Props {
  title: string;
  path: string;
  z: number;
  focused: boolean;
  bounds: RefObject<HTMLElement | null>;
  anchorX: number | null;
  entrance: boolean;
  dock: boolean;
  width: string;
  offset: number;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  children: ReactNode;
}

const CASCADE = 24;
const MIN_W = 320;
const MIN_H = 224;
const PINNED = ["left", "top", "right", "bottom", "width", "height", "maxWidth", "maxHeight", "marginLeft", "marginTop"] as const;

const GRIPS = [
  ["x", "right-0 inset-y-0 w-1.5 cursor-ew-resize"],
  ["y", "inset-x-0 bottom-0 h-1.5 cursor-ns-resize"],
  ["xy", "bottom-0 right-0 h-3 w-3 cursor-nwse-resize"],
] as const;

interface ResizeStart {
  axis: "x" | "y" | "xy";
  id: number;
  px: number;
  py: number;
  w: number;
  h: number;
  maxW: number;
  maxH: number;
}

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

function fitWindow(el: HTMLDivElement | null, desk: HTMLElement | null, pin: (el: HTMLDivElement) => void) {
  if (!el || !desk || !window.matchMedia("(min-width: 1024px)").matches) return;
  const r = el.getBoundingClientRect();
  const d = desk.getBoundingClientRect();
  if (r.left >= d.left && r.right <= d.right && r.top >= d.top && r.bottom <= d.bottom) return;
  pin(el);
  const w = Math.min(el.offsetWidth, d.width - 16);
  const h = Math.min(el.offsetHeight, d.height - 16);
  Object.assign(el.style, {
    width: `${w}px`, height: `${h}px`,
    left: `${Math.max(8, Math.min(r.left - d.left, d.width - w - 8))}px`,
    top: `${Math.max(8, Math.min(r.top - d.top, d.height - h - 8))}px`,
  });
}

export default function Window({
  title,
  path,
  z,
  focused,
  bounds,
  anchorX,
  entrance,
  dock,
  width,
  offset,
  onFocus,
  onClose,
  onMinimize,
  children,
}: Props) {
  const controls = useDragControls();
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const ref = useRef<HTMLDivElement>(null);
  const helpId = useId();

  const skipFirstFocus = useRef(!entrance);
  const [originX, setOriginX] = useState(280);
  const [maxed, setMaxed] = useState(false);
  const resizing = useRef<ResizeStart | null>(null);
  const restore = useRef<{ css: string[]; x: number; y: number } | null>(null);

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
  }, [focused, dock]);

  /** Bake in the drag offset: Motion reprojects nonzero offsets when the box resizes. */
  const pin = useCallback((el: HTMLDivElement) => {
    Object.assign(el.style, {
      left: `${el.offsetLeft + x.get()}px`,
      top: `${el.offsetTop + y.get()}px`,
      width: `${el.offsetWidth}px`,
      height: `${el.offsetHeight}px`,
      right: "auto",
      bottom: "auto",
      marginLeft: "0",
      marginTop: "0",
      maxWidth: "none",
      maxHeight: "none",
    });
    x.set(0);
    y.set(0);
  }, [x, y]);

  useEffect(() => {
    const desk = bounds.current;
    if (!desk) return;
    const observer = new ResizeObserver(() => fitWindow(ref.current, desk, pin));
    observer.observe(desk);
    return () => observer.disconnect();
  }, [bounds, pin]);

  const toggleMaximize = () => {
    const el = ref.current;
    if (!el || !window.matchMedia("(min-width: 1024px)").matches) return;
    const saved = restore.current;
    if (saved) {
      PINNED.forEach((k, i) => {
        el.style[k] = saved.css[i];
      });
      x.set(saved.x);
      y.set(saved.y);
      restore.current = null;
      setMaxed(false);
      fitWindow(el, bounds.current, pin);
      return;
    }
    restore.current = { css: PINNED.map((k) => el.style[k]), x: x.get(), y: y.get() };
    x.set(0);
    y.set(0);
    Object.assign(el.style, { left: "0.5rem", top: "0.5rem", right: "auto", bottom: "auto", marginLeft: "0", marginTop: "0", width: "calc(100% - 1rem)", height: "calc(100% - 1rem)", maxWidth: "none", maxHeight: "none" });
    setMaxed(true);
  };

  const startResize = (axis: ResizeStart["axis"], e: ReactPointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    const desk = bounds.current;
    if (!el || !desk || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = el.getBoundingClientRect();
    const d = desk.getBoundingClientRect();
    pin(el);
    resizing.current = { axis, id: e.pointerId, px: e.clientX, py: e.clientY, w: el.offsetWidth, h: el.offsetHeight, maxW: d.right - r.left, maxH: d.bottom - r.top };
  };

  const moveResize = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    const s = resizing.current;
    if (!el || !s || e.pointerId !== s.id) return;
    const clamp = (v: number, min: number, max: number) => `${Math.max(0, Math.min(Math.max(v, min), max))}px`;
    if (s.axis !== "y") el.style.width = clamp(s.w + e.clientX - s.px, MIN_W, s.maxW);
    if (s.axis !== "x") el.style.height = clamp(s.h + e.clientY - s.py, MIN_H, s.maxH);
  };

  const endResize = (e: ReactPointerEvent<HTMLDivElement>) => {
    resizing.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <motion.div
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-label={title}
      aria-describedby={helpId}
      drag={!maxed}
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
        if (!e.altKey || maxed || !window.matchMedia("(min-width: 1024px)").matches) return;
        const dx = e.key === "ArrowRight" ? 24 : e.key === "ArrowLeft" ? -24 : 0;
        const dy = e.key === "ArrowDown" ? 24 : e.key === "ArrowUp" ? -24 : 0;
        const el = ref.current;
        const desk = bounds.current;
        if ((!dx && !dy) || !el || !desk) return;
        e.preventDefault();
        pin(el);
        if (e.shiftKey) {
          if (dx) el.style.width = `${Math.min(desk.clientWidth - el.offsetLeft, Math.max(MIN_W, el.offsetWidth + dx))}px`;
          if (dy) el.style.height = `${Math.min(desk.clientHeight - el.offsetTop, Math.max(MIN_H, el.offsetHeight + dy))}px`;
        } else {
          el.style.left = `${Math.max(0, Math.min(el.offsetLeft + dx, desk.clientWidth - el.offsetWidth))}px`;
          el.style.top = `${Math.max(0, Math.min(el.offsetTop + dy, desk.clientHeight - el.offsetHeight))}px`;
        }
      }}
      style={{ x, y, zIndex: z, transformOrigin: `${originX}px 100%` }}
      initial={reduced || !entrance ? false : { scale: 0.97, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { scale: 0.98, opacity: 0, transition: { duration: 0.18 } }}
      transition={reduced ? { duration: 0 } : { duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
      className={`wos-window pointer-events-auto wos-glass absolute flex flex-col overflow-hidden rounded-2xl outline-none ${
        dock
          ? "wos-window-boot"
          : `left-[calc(max(22rem,min(26rem,34vw))+2rem)] top-[6%] max-h-[88%] ${width}`
      } ${maxed ? "wos-window-maxed" : ""} ${
        focused ? "wos-win-focused" : "wos-win-idle"
      }`}
    >
      <div
        onPointerDown={(e) => {
          if (!maxed && window.matchMedia("(min-width: 1024px)").matches) controls.start(e);
        }}
        onDoubleClick={toggleMaximize}
        className={`wos-window-titlebar flex shrink-0 cursor-grab touch-none select-none items-center justify-between border-b border-white/[0.07] py-1.5 pl-4 pr-2 transition-colors active:cursor-grabbing ${
          focused ? "wos-win-titlebar-focused" : ""
        }`}
      >
        <span
          className={`wos-mono text-[13px] transition-colors ${
            focused ? "text-[var(--wos-ink)]" : "text-[var(--wos-mute)]"
          }`}
        >
          {path}
        </span>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            aria-label={`${maxed ? "Restore" : "Maximize"} ${title}`}
            title="Alt + arrow keys to move; Alt + Shift + arrow keys to resize"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={toggleMaximize}
            className={`${ctl} wos-maximize`}
          >
            <svg {...glyph}>
              {maxed ? <path d="M5 2.5h6.5V9M2.5 5h6.5v6.5H2.5z" /> : <rect x="2.5" y="2.5" width="9" height="9" rx="1" />}
            </svg>
          </button>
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
      <div className="wos-window-content min-h-0 flex-1 overflow-y-auto overscroll-contain p-6">
        <p id={helpId} className="sr-only">On desktop, use Alt and arrow keys to move this window, or Alt, Shift and arrow keys to resize. Escape closes the window.</p>
        {children}
      </div>
      {!maxed &&
        GRIPS.map(([axis, cls]) => (
          <div
            key={axis}
            aria-hidden="true"
            onPointerDown={(e) => startResize(axis, e)}
            onPointerMove={moveResize}
            onPointerUp={endResize}
            onPointerCancel={endResize}
            onLostPointerCapture={endResize}
            title={axis === "x" ? "Drag to resize" : undefined}
            className={`wos-resize-grip group absolute touch-none ${cls}`}
          >
            {axis === "x" && (
              <span className="pointer-events-none absolute right-0.5 top-1/2 h-8 w-0.5 -translate-y-1/2 rounded-full bg-white/25 transition-colors group-hover:bg-white/60" />
            )}
          </div>
        ))}
    </motion.div>
  );
}
