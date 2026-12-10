import { useEffect, useRef, useSyncExternalStore } from "react";
import type { HarborActivity } from "@/lib/github-harbor";
import { DEPARTURE_SPACING, SAIL_TIME, SCHELDT_ROUTE, voyageCycle } from "./commitVoyages";
import { RING } from "./mapFrame";
import { useMotionPaused } from "./MotionContext";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const prefersReducedMotion = () => window.matchMedia(reducedMotionQuery).matches;
const subscribeToMotion = (notify: () => void) => {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
const renderStatic = () => true;
const scale = `min(100cqw / ${RING.w}, 100cqh / ${RING.h})`;
const route = `M${SCHELDT_ROUTE.map(([x, y]) => `${x} ${y}`).join("L")}`;

export default function CommitBoats({ departures }: { departures: HarborActivity["departures"] }) {
  const reduced = useSyncExternalStore(subscribeToMotion, prefersReducedMotion, renderStatic);
  const { paused } = useMotionPaused();
  const layer = useRef<SVGSVGElement>(null);
  const showBoats = !reduced && !!departures?.length;

  useEffect(() => {
    const boats = layer.current;
    if (!boats) return;
    const update = () => {
      if (paused || document.hidden) boats.pauseAnimations();
      else boats.unpauseAnimations();
    };
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, [paused, showBoats]);

  if (!showBoats || !departures) return null;
  const duration = voyageCycle(departures.length);
  const arrive = SAIL_TIME / duration;
  return (
    <svg
      ref={layer}
      className="wos-commit-boats"
      aria-hidden="true"
      focusable="false"
      viewBox={`${RING.x} ${RING.y} ${RING.w} ${RING.h}`}
      style={{ width: `calc(${scale} * ${RING.w})`, height: `calc(${scale} * ${RING.h})` }}
    >
      {departures.map(({ sha }, index) => {
        const begin = `${index * DEPARTURE_SPACING}s`;
        const dur = `${duration}s`;
        return (
          <g key={sha} opacity="0">
            <animateMotion begin={begin} dur={dur} repeatCount="indefinite" rotate="auto" path={route}
              calcMode="linear" keyTimes={`0;${arrive};1`} keyPoints="0;1;1" />
            <animate attributeName="opacity" begin={begin} dur={dur} repeatCount="indefinite"
              values="0;1;1;0;0" keyTimes={`0;${1 / duration};${(SAIL_TIME - 2) / duration};${arrive};1`} />
            <path className="wos-commit-wake" d="M-85-12L-145-22M-85 12l-60 10" />
            <path className="wos-commit-hull" d="M-78-21H47L83 0L47 21H-78Z" />
            <path className="wos-commit-cabin" d="M-63-12h28v24h-28zM-22-12h50v24h-50z" />
          </g>
        );
      })}
    </svg>
  );
}
