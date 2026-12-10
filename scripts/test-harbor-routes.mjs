import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { HARBOR_SITE } from "../src/components/workspace/harborSite.ts";

const read = (file) => JSON.parse(readFileSync(new URL(`../src/components/workspace/${file}`, import.meta.url), "utf8"));
const source = read("antwerp-map.json");
const main = read("antwerp-main.json");
const outbound = read("harbor-outbound.json");

function decode(numbers) {
  const points = [[numbers[0], numbers[1]]];
  for (let i = 2; i < numbers.length; i += 2) {
    const [x, y] = points[points.length - 1];
    points.push([x + numbers[i], y + numbers[i + 1]]);
  }
  return points;
}

const roads = ["streets", "outer", "minor"].flatMap((key) => source[key].split("M").slice(1).map((path) => decode(path.match(/-?\d+(?:\.\d+)?/g).map(Number))));
const ring = main.routes.filter((route) => route[0] === 0).map((route) => decode(route.slice(1)));
roads.push(...main.routes.map((route) => decode(route.slice(1))));
const segments = roads.flatMap((road) => road.slice(1).map((point, i) => [road[i], point]));

function distanceToRoad([x, y]) {
  let best = Infinity;
  for (const [[ax, ay], [bx, by]] of segments) {
    if (x < Math.min(ax, bx) - 5 || x > Math.max(ax, bx) + 5 || y < Math.min(ay, by) - 5 || y > Math.max(ay, by) + 5) continue;
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
  }
  return best;
}

outbound.routes.forEach((route, index) => {
  test(`harbor departure ${index + 1} starts on a quay and joins the actual Ring`, () => {
    const [x, y] = route.points[0];
    assert.ok(x >= HARBOR_SITE.x && x <= HARBOR_SITE.x + HARBOR_SITE.width);
    assert.ok(y >= HARBOR_SITE.y && y <= HARBOR_SITE.y + HARBOR_SITE.height);
    assert.ok(ring.some((line) => [line[0], line.at(-1)].some((p) => p[0] === route.ringJoin[0] && p[1] === route.ringJoin[1])));
    const end = route.points.at(-1);
    assert.ok(ring.some((line) => [line[0], line.at(-1)].some((p) => p[0] === end[0] && p[1] === end[1])));
  });

  test(`harbor departure ${index + 1} stays on the source road geometry`, () => {
    for (let i = 1; i < route.points.length; i++) {
      const a = route.points[i - 1], b = route.points[i];
      assert.notDeepEqual(a, b);
      for (const t of [0, 0.25, 0.5, 0.75, 1]) {
        const point = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        assert.ok(distanceToRoad(point) <= 4.1, `departure ${index + 1} segment ${i} leaves the mapped road at ${point}`);
      }
    }
  });
});
