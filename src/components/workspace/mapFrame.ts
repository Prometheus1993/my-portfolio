// Shared framing so the static map image (AntwerpMapSvg) and the traffic canvas stay aligned.
// RING (map units) contains the Ring R1 routes (class 0 in antwerp-main.json, x 734..7697, y 644..9075) and the
// Kennedy tunnel approaches with a margin. The Ring is fitted ("meet") right of the widget column; the map data
// extends far beyond it on every side, so the overflowing map image covers the whole viewport.
export const RING = { x: 54, y: 87, w: 8002, h: 9027 };

// The ring is fitted into the layer minus the widget column (left), the taskbar (bottom) and the 0.5rem layer bleed.
// Layer coordinates: the layer is `-inset-2` (0.5rem) around the viewport.
export const REGION_CSS = {
  left: "calc(0.5rem + var(--wos-map-column, max(22rem, min(26rem, 34vw))))",
  top: "0.5rem",
  right: "0.5rem",
  bottom: "3.5rem",
} as const;

/** Same region as REGION_CSS in layer pixels, and the "meet" fit of RING into it. */
export function ringFrame(cw: number, ch: number, vw: number, rem: number) {
  const left = 0.5 * rem + (vw < 1024 ? 0 : Math.max(22 * rem, Math.min(26 * rem, 0.34 * vw)));
  const top = 0.5 * rem;
  const rw = cw - 0.5 * rem - left;
  const rh = ch - 3.5 * rem - top;
  const k = Math.min(rw / RING.w, rh / RING.h);
  return { k, ox: left + (rw - RING.w * k) / 2 - RING.x * k, oy: top + (rh - RING.h * k) / 2 - RING.y * k };
}
