import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { REGION_CSS, RING } from "./mapFrame";

// Built by scripts/build-antwerp-map.mjs and served as a static file, so the map stays out of the HTML and RSC payload.
const FILE = "public/map/antwerp.svg";

export default function AntwerpMapSvg() {
  const svg = readFileSync(join(process.cwd(), FILE), "utf8");
  // The SVG viewBox is the full map frame in map units; the Ring (RING) is a part of it.
  const [fx, fy, fw, fh] = svg.match(/viewBox="([^"]+)"/)![1].split(" ").map(Number);
  const version = createHash("sha256").update(svg).digest("hex").slice(0, 12);
  // Pixels per map unit: the "meet" fit of RING into the region (container), the same fit as ringFrame for the traffic.
  const k = `min(100cqw / ${RING.w}, 100cqh / ${RING.h})`;
  return (
    <div className="absolute" style={{ ...REGION_CSS, containerType: "size" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative vector file, next/image has nothing to optimize */}
      <img
        src={`/map/antwerp.svg?v=${version}`}
        alt=""
        aria-hidden="true"
        decoding="async"
        fetchPriority="high"
        draggable={false}
        className="wos-map-image absolute max-w-none select-none"
        style={{
          left: `calc(50cqw - ${k} * ${RING.x + RING.w / 2 - fx})`,
          top: `calc(50cqh - ${k} * ${RING.y + RING.h / 2 - fy})`,
          width: `calc(${k} * ${fw})`,
          height: `calc(${k} * ${fh})`,
        }}
      />
    </div>
  );
}
