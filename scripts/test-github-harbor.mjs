import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { GET } from "../src/app/api/github/harbor/route.ts";
import { DEPARTURE_SPACING, SAIL_TIME, SCHELDT_ROUTE, voyageCycle } from "../src/components/workspace/commitVoyages.ts";

const repo = (id, name, flags = {}) => ({ id, full_name: `Prometheus1993/${name}`, private: false, fork: false, ...flags });
const commit = (index, repository) => ({ sha: index.toString(16).padStart(40, "0"), repository });

test("the harbor discloses only currently public owned repositories and eight unique departures in replay order", async (t) => {
  const publicRepo = repo(1, "solace-os");
  const second = repo(2, "my-portfolio");
  const secret = repo(3, "private-fixture", { private: true });
  const fork = repo(4, "fork-fixture", { fork: true });
  const other = repo(5, "outside-fixture", { full_name: "somebody/else" });
  const renamed = repo(1, "old-name");
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(new Headers(options.headers).has("authorization"), false);
    const request = new URL(url);
    assert.equal(request.hostname, "api.github.com");
    if (request.pathname.endsWith("/repos")) {
      assert.equal(options.cache, "no-store");
      return Response.json([publicRepo, second, secret, fork, other]);
    }
    assert.equal(request.searchParams.get("sort"), "author-date");
    assert.equal(request.searchParams.get("order"), "desc");
    return Response.json({ items: [
      commit(16, secret), commit(15, fork), commit(14, other), commit(13, renamed),
      commit(12, publicRepo), commit(12, publicRepo), commit(11, second),
      ...Array.from({ length: 10 }, (_, i) => commit(10 - i, publicRepo)),
    ] });
  });
  const response = await GET();
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.status, 200);
  const { repositories, departures } = await response.json();
  assert.deepEqual(repositories, [
    { id: 1, name: "solace-os", url: "https://github.com/Prometheus1993/solace-os" },
    { id: 2, name: "my-portfolio", url: "https://github.com/Prometheus1993/my-portfolio" },
  ]);
  assert.deepEqual(departures, [5, 6, 7, 8, 9, 10, 11, 12].map((index) => ({
    sha: index.toString(16).padStart(40, "0"), repositoryId: index === 11 ? 2 : 1,
  })));
});

test("empty data and GitHub outages remain distinct and repository failure withholds commits", async (t) => {
  let repoResponse = Response.json([]);
  let commitsResponse = Response.json({ items: [] });
  t.mock.method(globalThis, "fetch", async (url) =>
    (new URL(url).pathname.endsWith("/repos") ? repoResponse : commitsResponse).clone());
  assert.deepEqual(await (await GET()).json(), { repositories: [], departures: [] });
  repoResponse = Response.json([repo(1, "solace-os")]);
  commitsResponse = new Response(null, { status: 503 });
  const partial = await GET();
  assert.equal(partial.status, 200);
  assert.deepEqual(await partial.json(), {
    repositories: [{ id: 1, name: "solace-os", url: "https://github.com/Prometheus1993/solace-os" }],
    departures: null,
  });
  repoResponse = new Response(null, { status: 503 });
  commitsResponse = Response.json({ items: [commit(1, repo(1, "solace-os"))] });
  const failure = await GET();
  assert.equal(failure.status, 503);
  assert.deepEqual(await failure.json(), { repositories: null, departures: null });
});

test("ship paths stay within mapped water and never show more than two departures", () => {
  const source = JSON.parse(readFileSync(new URL("../src/components/workspace/antwerp-map.json", import.meta.url), "utf8"));
  const edges = source.water.split("M").slice(1).flatMap((ring) => {
    const parts = ring.match(/-?\d+/g).map(Number);
    let [x, y] = parts;
    const points = [[x, y]];
    for (let i = 2; i < parts.length; i += 2) points.push([x += parts[i], y += parts[i + 1]]);
    return points.map((point, i) => [point, points[(i + 1) % points.length]]);
  });

  function inWater(x, y) {
    let inside = false;
    for (const [[ax, ay], [bx, by]] of edges) {
      if ((ay > y) !== (by > y) && x < ax + (y - ay) * (bx - ax) / (by - ay)) inside = !inside;
    }
    return inside;
  }

  for (let i = 1; i < SCHELDT_ROUTE.length; i += 1) {
    const [ax, ay] = SCHELDT_ROUTE[i - 1];
    const [bx, by] = SCHELDT_ROUTE[i];
    const length = Math.hypot(bx - ax, by - ay);
    const dx = (bx - ax) / length;
    const dy = (by - ay) / length;
    const samples = Math.ceil(length / 8);
    for (let point = 0; point <= samples; point += 1) {
      const x = ax + (bx - ax) * point / samples;
      const y = ay + (by - ay) * point / samples;
      for (const [forward, side] of [[83, 0], [-78, 21], [-78, -21], [47, 21], [47, -21]]) {
        assert.ok(inWater(x + forward * dx - side * dy, y + forward * dy + side * dx), `Hull exits water near ${x}, ${y}`);
      }
    }
  }

  for (let count = 1; count <= 8; count += 1) {
    const cycle = voyageCycle(count);
    const lastArrival = (count - 1) * DEPARTURE_SPACING + SAIL_TIME;
    assert.equal(cycle - lastArrival, 6);
    const starts = Array.from({ length: count }, (_, i) => i * DEPARTURE_SPACING);
    for (let time = 0; time < cycle; time += 0.5) {
      assert.ok(starts.filter((start) => start <= time && start + SAIL_TIME > time).length <= 2);
    }
  }
});
