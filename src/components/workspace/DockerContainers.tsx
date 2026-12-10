import { useId } from "react";
import type { HarborRepository } from "@/lib/github-harbor";
import { HARBOR_SITE } from "./harborSite";

const EAST_QUAY = [[3200, 1420], [3690, 1420], [4380, 2715], [3830, 2860], [3600, 2710], [3730, 2470], [3445, 2300], [3325, 2510], [3200, 2490]];
const EAST_PATH = `M${EAST_QUAY.map(([x, y]) => `${x} ${y}`).join("L")}Z`;
const EAST_ANGLE = 62;
const COS = Math.cos(EAST_ANGLE * Math.PI / 180);
const SIN = Math.sin(EAST_ANGLE * Math.PI / 180);

function insideEastQuay(x: number, y: number) {
  let inside = false;
  for (let i = 0, j = EAST_QUAY.length - 1; i < EAST_QUAY.length; j = i++) {
    const [ax, ay] = EAST_QUAY[i];
    const [bx, by] = EAST_QUAY[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}

// Keep complete footprints on dry land, leaving a wider lane between the two banks of rows.
const eastContainers = Array.from({ length: 9 }, (_, row) =>
  [0, 1, 2, 4, 5, 6].map((column) => ({
    x: 3660 + row * 180 * COS - column * 82 * SIN,
    y: 1510 + row * 180 * SIN + column * 82 * COS,
  })),
).flat().filter(({ x, y }) => [[0, 0], [147, 0], [147, 45], [0, 45]].every(([dx, dy]) =>
  insideEastQuay(x + dx * COS - dy * SIN, y + dx * SIN + dy * COS),
));

const NORTH_PATH = "M1345 1480H3000V1810H1345V1645H1575V1545H1345Z";
const SOUTH_PATH = "M1480 2130H3140V2570H1480Z";
const yards = [NORTH_PATH, SOUTH_PATH, EAST_PATH];
const northSlots = [1550, 1650, 1740].flatMap((y) =>
  Array.from({ length: 6 }, (_, column) => ({ x: 1650 + column * 205, y, angle: 0, scale: 6 })),
);
const southSlots = [2190, 2290, 2390, 2490].flatMap((y) =>
  Array.from({ length: 7 }, (_, column) => ({ x: 1560 + column * 210, y, angle: 0, scale: 6 })),
);
const eastSlots = eastContainers.map(({ x, y }) => ({ x, y, angle: EAST_ANGLE, scale: 6 }));
const slots = Array.from({ length: Math.max(northSlots.length, southSlots.length, eastSlots.length) }, (_, index) =>
  [northSlots[index], southSlots[index], eastSlots[index]].filter(Boolean),
).flat();

function containerPositions(count: number) {
  if (count <= slots.length) return slots.slice(0, count);
  // Fit additional repositories into the dry rectangular area instead of adding fake container stacks.
  const columns = Math.ceil(Math.sqrt(count * 1.7));
  const rows = Math.ceil(count / columns);
  const width = 1440 / columns;
  const height = 340 / rows;
  return Array.from({ length: count }, (_, index) => ({
    x: 1560 + (index % columns) * width,
    y: 2180 + Math.floor(index / columns) * height,
    angle: 0,
    scale: Math.min(6, width * 0.8 / 24.5, height * 0.8 / 7.5),
  }));
}

function Container({ x, y, angle, scale }: { x: number; y: number; angle: number; scale: number }) {
  const east = angle === EAST_ANGLE;
  const centerX = east ? 12 * COS - 3.75 * SIN : 12;
  const centerY = east ? 12 * SIN + 3.75 * COS : 3.75;
  const size = 34 * scale;
  return (
    <image
      href={east ? "/map/harbor-container-east.webp" : "/map/harbor-container.webp"}
      x={x + centerX * scale - size / 2}
      y={y + centerY * scale - size / 2}
      width={size}
      height={size}
    />
  );
}

export default function HarborContainers({ repositories }: { repositories: HarborRepository[] }) {
  const id = useId();
  const positions = containerPositions(repositories.length);
  return (
    <svg viewBox={`0 0 ${HARBOR_SITE.width} ${HARBOR_SITE.height}`} fill="none" aria-hidden="true" focusable="false" className="wos-docker-containers">
      <defs><clipPath id={id}>{yards.map((d) => <path key={d} d={d} />)}</clipPath></defs>
      <g transform={`translate(${-HARBOR_SITE.x} ${-HARBOR_SITE.y})`}>
        <g clipPath={`url(#${id})`}>
          {yards.map((d) => <path key={d} d={d} className="wos-harbor-yard" />)}
          <path className="wos-harbor-lanes" d="M1590 1600H2970M1410 1700H2970M1520 2255H3090M1520 2400H3090M3375 1480l615 1150M3500 1450l615 1150" />
        </g>
        {repositories.map((repo, index) => <Container key={repo.id} {...positions[index]} />)}
      </g>
    </svg>
  );
}
