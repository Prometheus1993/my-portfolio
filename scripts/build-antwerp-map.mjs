/**
 * Builds the flat line map of Antwerp for the Workspace OS wallpaper.
 *
 * Source: OpenStreetMap via the Overpass API. Map data (c) OpenStreetMap contributors, ODbL.
 *         https://www.openstreetmap.org/copyright
 *
 * Fetched: 2026-11-14
 * Inner bbox (S,W,N,E): 51.184,4.341,51.272,4.461   all streets
 *   The full Ring R1 spans 51.190-51.266 N, 4.351-4.451 E (queried 2026-11-14); the inner bbox adds a margin of
 *   0.006 deg N/S and 0.010 deg E/W around it.
 * Outer bbox (S,W,N,E): 51.170,4.197,51.286,4.563   all streets at lower detail, water, traffic graph
 *   Covers the map area that is on screen at desktop sizes up to 3440x1440 (Ring framing of mapFrame.ts) plus about
 *   1 km, so lines run off every viewport edge and traffic can enter and leave off screen.
 *
 * Overpass queries (all `[out:json]`, `out geom`, except the cathedral which is `out center`):
 *   water:     rel[natural=water](OUTER); way[natural=water](OUTER); way[waterway=riverbank](OUTER);
 *   streets:   way[highway~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|pedestrian)(_link)?$"](TILE)
 *              over a 4 x 4 tile grid of INNER;
 *   major:     way[highway~"^(motorway|trunk|primary|secondary|tertiary)(_link)?$"](TILE) over a 2 x 4 tile grid of OUTER;
 *   minor:     way[highway~"^(unclassified|residential|living_street|pedestrian)$"](TILE) over a 4 x 8 tile grid of OUTER
 *              (no service roads);
 *   cathedral: way(26495164) (Onze-Lieve-Vrouwekathedraal), centre point only;
 *   fill:      way[highway~"^(service|track|cycleway|path|footway|bridleway)$"](FILL), FILL (S,W,N,E) =
 *              51.2255,4.353,51.230,4.364: the Linkeroever area east of the R1/E34 interchange (construction sites
 *              "Werf knooppunt Sint-Anna Linkeroever" and "Werf Scheldetunnel", grass and wood), which has no street of
 *              the classes above; its service roads, tracks, paths and cycleways are drawn as inner streets (the Oosterweel
 *              motorway under construction, highway=construction, is not drawn).
 *   Ways are deduplicated by id. Inside the inner bbox (plus 200 m) all streets are drawn at full detail; outside it
 *   secondary and tertiary roads and the minor streets are drawn at lower detail. Water and the traffic graph cover the
 *   outer bbox.
 *
 * Traffic graph: route classes by tag, 0 = ref R1 (the Ring), 1 = ref R10 (the Singel) and the Leien (Italielei,
 * Frankrijklei, Britselei, Amerikalei) plus their N1 continuation from the north end of the Italielei over the
 * Noorderplaats and the Noorderlaan to the R10 (IJzerlaan), the secondary ways in LEIEN_LINK, 2 = other motorway and
 * trunk, 3 = primary (links included) and the plain streets in CONNECT_WAYS that routes run into. End points within
 * 4 m are snapped together (the two carriageways of a bridge are 10 m apart and must stay apart); a bold route that
 * dead-ends inside the frame is demoted to class 3, ways are split at every shared
 * node and rejoined through nodes where exactly two ways of the same class meet, so every route ends at a junction or a
 * dead end and routes that meet share the exact end point.
 *
 * Coordinates: integer metres, origin at the inner bbox north-west corner, x east, y south (SVG orientation; the outer
 * area has negative coordinates to the west and north).
 *
 * Source (written by the Overpass fetch only, never by --from-json):
 *   src/components/workspace/antwerp-map.json   { meta, water, streets, outer, minor, main, cathedral }  water, streets
 *                                               (inner), outer (secondary and tertiary outside the inner bbox) and minor
 *                                               (minor streets outside it) are SVG path data at 1 m detail; main is the
 *                                               unsimplified traffic lines [[class, x0, y0, dx, dy, ...], ...]
 * Output (derived from the source only, so every run on the same source gives byte identical files):
 *   src/components/workspace/antwerp-main.json  { routes: [[class, x0, y0, dx, dy, ...], ...] }  delta encoded graph edges
 *   public/map/antwerp.svg                      the static map, viewBox = meta.frame, served as a file (not inlined)
 *
 * Budget: antwerp.svg <= 350 KB gzip, antwerp-main.json (loaded by the traffic client chunk) <= 15 KB gzip. Inner streets
 * are kept at 2 m / 10 m minimum length; the outer streets are simplified and short minor ones dropped until the SVG fits.
 *
 * Run: node scripts/build-antwerp-map.mjs              full Overpass fetch (about 20 minutes), writes source and output
 *      node scripts/build-antwerp-map.mjs --from-json  rebuild the output from the source, no network
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const MAP = { s: 51.184, w: 4.341, n: 51.272, e: 4.461 };
const OUTER = { s: 51.17, w: 4.197, n: 51.286, e: 4.563 };
const MAP_PATH = "src/components/workspace/antwerp-map.json";
const MAIN_PATH = "src/components/workspace/antwerp-main.json";
const SVG_PATH = "public/map/antwerp.svg";
const MAX_SVG_GZIP = 350 * 1024;
const MAX_MAIN_GZIP = 15 * 1024;
const INNER_TOL = 2; // metres, inner streets
const INNER_MIN = 10; // metres, minimum inner street length
const PAD = 200; // metres of minor streets kept outside the inner bbox
const SNAP = 4; // metres within which route end points are joined
const CATHEDRAL_WAY = 26495164;
const STREET_RE = "^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|pedestrian)(_link)?$";
const MAJOR_RE = "^(motorway|trunk|primary|secondary|tertiary)(_link)?$";
const MINOR_RE = "^(unclassified|residential|living_street|pedestrian)$";
const LEIEN = new Set(["Italiëlei", "Frankrijklei", "Britselei", "Amerikalei"]);
// N1 (secondary) from the Italielei north end to the IJzerlaan (R10): Noorderplaats and Noorderlaan, both carriageways.
const LEIEN_LINK = new Set([
  20645114, 23361702, 837218493, 19881861, 1348713001, 1068767498, 1068767497, 8057372, 8057373, 273639751, 273639749, // northbound
  23402275, 273639748, 23402294, 1068767495, 1068767496, 1348713002, 648474215, 23361936, 727600682, 23361590, 837218490, 645627053, 516965104, 23402427, // southbound
]);
// Plain streets (class 3) that a motorway link, the Leien or the R1 runs into: the real OSM ways that continue those routes,
// so no bold route ends in open space. One OSM way each, found by querying the ways within 4 m of every route end.
const CONNECT_WAYS = new Set([
  4320997, 4321085, 4321086, 4321106, 4321128, 4321130, 4321131, 4321132, 4395075, 4395111, 4395115, 4412407,
  4480970, 4481163, 4481171, 4481175, 8052454, 8061265, 19801053, 19801444, 22795420, 22795421, 22795440, 22795449,
  22795477, 22795679, 22807744, 22868161, 22868163, 22971450, 23040621, 23208221, 23741630, 23741693, 23746632, 23809593,
  23809608, 23969350, 23979766, 24377260, 24479622, 25272372, 25273141, 25385673, 25385707, 27153586, 27603133, 30166706,
  30166736, 30169916, 30169921, 30169929, 30170288, 30645452, 34251964, 35004420, 50241027, 54238760, 128813913, 128813938,
  141003767, 141003768, 141003772, 141003893, 141046223, 146171824, 146171825, 146171826, 158411721, 174336131, 197667066, 217685790,
  217685791, 217685792, 217685794, 217685805, 217685810, 217685812, 217685816, 217685817, 217685822, 217685824, 240933446, 270562461,
  270562463, 272293450, 272407046, 272723226, 277267319, 277267321, 277267322, 291114231, 304956978, 315056417, 315056420, 315056422,
  315056423, 319342849, 330663535, 330663537, 330721118, 330721120, 334765923, 365006012, 365019629, 365019632, 365019633, 369083795,
  383100475, 383100478, 383100481, 383100485, 383100486, 420753455, 454569956, 454569958, 454569964, 530947571, 530947577, 533927692,
  533927693, 533927694, 533927695, 533943244, 549333296, 549612260, 550003026, 592410639, 592410643, 658612294, 658612297, 658612299,
  680426846, 689369756, 689369757, 689430232, 689430234, 704287246, 704287249, 704556547, 758838620, 758838629, 759485506, 759485508,
  759485509, 759485542, 760686763, 762638588, 781513502, 846758983, 857521197, 862828067, 866976088, 878428229, 889915778, 895061990,
  975232341, 975232342, 982866523, 1005513948, 1021647986, 1021903677, 1068439925, 1068439927, 1068439929, 1120506710, 1153072827, 1153072838,
  1153072840, 1153072841, 1153072842, 1206359236, 1301745787, 1308586011, 1308586012,
]);
const FILL = { s: 51.2255, w: 4.353, n: 51.23, e: 4.364 };
const FILL_RE = "^(service|track|cycleway|path|footway|bridleway)$";
// [outer tolerance m, minor tolerance m, minimum minor street length m], tried in order until the budget holds
const LADDER = [
  [2, 2, 10],
  [6, 4, 20],
  [6, 6, 30],
  [8, 8, 40],
  [10, 10, 60],
  [12, 12, 80],
  [16, 16, 120],
  [20, 20, 160],
];

const ENDPOINTS = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter"];
const bb = (b) => `${b.s},${b.w},${b.n},${b.e}`;

const QUERIES = {
  water: `[out:json][timeout:120];(rel["natural"="water"](${bb(OUTER)});way["natural"="water"](${bb(OUTER)});way["waterway"="riverbank"](${bb(OUTER)}););out geom;`,
  cathedral: `[out:json][timeout:60];way(${CATHEDRAL_WAY});out center;`,
};
const wayQuery = (re, t) => `[out:json][timeout:120];way["highway"~"${re}"](${bb(t)});out geom;`;

async function overpass(query) {
  for (let attempt = 0; attempt < 6; attempt++) {
    for (const url of ENDPOINTS) {
      const res = await fetch(url, {
        method: "POST",
        headers: { "User-Agent": "portfolio-map-build/1.0", Accept: "*/*", "Content-Type": "application/x-www-form-urlencoded" },
        body: "data=" + encodeURIComponent(query),
        signal: AbortSignal.timeout(120000),
      }).catch(() => null);
      if (res?.ok) {
        const text = await res.text().catch(() => "");
        if (text.startsWith("{")) {
          const json = JSON.parse(text);
          if (!json.remark) {
            console.error(`overpass ok: ${json.elements.length} elements, ${query.slice(17, 70)}`);
            return json;
          }
        }
      }
    }
    await new Promise((r) => setTimeout(r, 4000 * (attempt + 1)));
  }
  throw new Error("Overpass unavailable");
}

// Local metric projection, origin at the inner bbox north-west corner, y pointing south (SVG).
const mLat = 111132;
const mLon = 111320 * Math.cos(((MAP.s + MAP.n) / 2) * (Math.PI / 180));
const W = Math.round((MAP.e - MAP.w) * mLon);
const H = Math.round((MAP.n - MAP.s) * mLat);
const proj = (lon, lat) => [(lon - MAP.w) * mLon, (MAP.n - lat) * mLat];
const geom = (g) => g.map((p) => proj(p.lon, p.lat));
// Outer frame and padded inner frame in metres: [x0, y0, x1, y1].
const FRAME = [...proj(OUTER.w, OUTER.n), ...proj(OUTER.e, OUTER.s)].map(Math.round);
const INNER = [-PAD, -PAD, W + PAD, H + PAD];
const within = (f) => (p) => p[0] >= f[0] && p[0] <= f[2] && p[1] >= f[1] && p[1] <= f[3];
const inFrame = within(FRAME);
const inInner = within(INNER);

function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = pts[a];
    const [bx, by] = pts[b];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    let max = 0;
    let idx = -1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / len;
      if (d > max) {
        max = d;
        idx = i;
      }
    }
    if (max > tol) {
      keep[idx] = 1;
      stack.push([a, idx], [idx, b]);
    }
  }
  return pts.filter((_, i) => keep[i]);
}

const area = (r) => {
  let a = 0;
  for (let i = 0; i < r.length; i++) {
    const [x1, y1] = r[i];
    const [x2, y2] = r[(i + 1) % r.length];
    a += x1 * y2 - x2 * y1;
  }
  return a / 2;
};

const key = (p) => `${p.lat},${p.lon}`;
const isClosed = (g) => g.length > 3 && key(g[0]) === key(g[g.length - 1]);

// Join way fragments into closed rings by shared end nodes.
function assembleRings(ways) {
  const pool = ways.map((w) => w.slice());
  const rings = [];
  while (pool.length) {
    let chain = pool.pop();
    let grew = true;
    while (grew && !isClosed(chain)) {
      grew = false;
      for (let i = 0; i < pool.length; i++) {
        const w = pool[i];
        const head = key(chain[0]);
        const tail = key(chain[chain.length - 1]);
        if (key(w[0]) === tail) chain = chain.concat(w.slice(1));
        else if (key(w[w.length - 1]) === tail) chain = chain.concat(w.slice(0, -1).reverse());
        else if (key(w[w.length - 1]) === head) chain = w.concat(chain.slice(1));
        else if (key(w[0]) === head) chain = w.slice(1).reverse().concat(chain);
        else continue;
        pool.splice(i, 1);
        grew = true;
        break;
      }
    }
    if (isClosed(chain)) rings.push(chain);
  }
  return rings;
}

// Sutherland-Hodgman clip of a closed ring to the outer frame.
function clipRing(ring) {
  const [X0, Y0, X1, Y1] = FRAME;
  const edges = [
    [(p) => p[0] >= X0, (a, b) => [X0, a[1] + ((b[1] - a[1]) * (X0 - a[0])) / (b[0] - a[0])]],
    [(p) => p[0] <= X1, (a, b) => [X1, a[1] + ((b[1] - a[1]) * (X1 - a[0])) / (b[0] - a[0])]],
    [(p) => p[1] >= Y0, (a, b) => [a[0] + ((b[0] - a[0]) * (Y0 - a[1])) / (b[1] - a[1]), Y0]],
    [(p) => p[1] <= Y1, (a, b) => [a[0] + ((b[0] - a[0]) * (Y1 - a[1])) / (b[1] - a[1]), Y1]],
  ];
  let out = ring;
  for (const [inside, cut] of edges) {
    const input = out;
    out = [];
    for (let i = 0; i < input.length; i++) {
      const a = input[i];
      const b = input[(i + 1) % input.length];
      if (inside(b)) {
        if (!inside(a)) out.push(cut(a, b));
        out.push(b);
      } else if (inside(a)) out.push(cut(a, b));
    }
    if (!out.length) break;
  }
  return out;
}

const round = (pts) => {
  const out = [];
  for (const [x, y] of pts) {
    const q = [Math.round(x), Math.round(y)];
    const last = out[out.length - 1];
    if (!last || last[0] !== q[0] || last[1] !== q[1]) out.push(q);
  }
  return out;
};

const lengthOf = (pts) => pts.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);

// Delta-encoded flat polyline: [x0, y0, dx, dy, ...]
const flat = (pts) => pts.flatMap(([x, y], i) => (i ? [x - pts[i - 1][0], y - pts[i - 1][1]] : [x, y]));
const unflat = (r) => {
  const pts = [];
  let x = 0;
  let y = 0;
  for (let i = 0; i < r.length; i += 2) {
    x = i ? x + r[i] : r[0];
    y = i ? y + r[i + 1] : r[1];
    pts.push([x, y]);
  }
  return pts;
};

// SVG path data: M x y, then relative l pairs; a negative number doubles as its own separator.
const num = (n, first) => (n < 0 || first ? String(n) : " " + n);
function pathD(lines, close) {
  let d = "";
  for (const pts of lines) {
    d += `M${pts[0][0]} ${pts[0][1]}`;
    if (pts.length > 1) d += "l";
    for (let i = 1; i < pts.length; i++) d += num(pts[i][0] - pts[i - 1][0], i === 1) + num(pts[i][1] - pts[i - 1][1], false);
    if (close) d += "z";
  }
  return d;
}
function parseD(d) {
  return d
    .split("M")
    .filter(Boolean)
    .map((s) => unflat((s.replace("z", "").replace("l", " ").match(/-?\d+/g) ?? []).map(Number)));
}

// Split a polyline into the runs inside and outside a region; consecutive runs share one segment so they still meet.
function split(pts, inside) {
  const out = { in: [], out: [] };
  let cur = [pts[0]];
  let state = inside(pts[0]);
  for (let i = 1; i < pts.length; i++) {
    const s = inside(pts[i]);
    cur.push(pts[i]);
    if (s !== state) {
      if (cur.length > 1) out[state ? "in" : "out"].push(cur);
      cur = [pts[i - 1], pts[i]];
      state = s;
    }
  }
  if (cur.length > 1) out[state ? "in" : "out"].push(cur);
  return out;
}

// Route graph: snap close end points, split at shared nodes, rejoin through two-way nodes of one class.
function graph(lines) {
  const k = (p) => `${p[0]},${p[1]}`;
  const cells = new Map();
  const snap = (p) => {
    const gx = Math.floor(p[0] / SNAP);
    const gy = Math.floor(p[1] / SNAP);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        for (const q of cells.get(`${gx + i},${gy + j}`) ?? []) if (Math.hypot(q[0] - p[0], q[1] - p[1]) <= SNAP) return q.slice();
    const c = `${gx},${gy}`;
    if (!cells.has(c)) cells.set(c, []);
    cells.get(c).push(p);
    return p;
  };
  const snapped = lines.map(([cls, pts]) => [cls, round([snap(pts[0]), ...pts.slice(1, -1), snap(pts[pts.length - 1])])]).filter(([, pts]) => pts.length > 1 && !(k(pts[0]) === k(pts[pts.length - 1]) && lengthOf(pts) < 4 * SNAP)); // short pieces that snap into a loop

  const uses = new Map();
  for (const [, pts] of snapped) for (const p of pts) uses.set(k(p), (uses.get(k(p)) ?? 0) + 1);
  const segs = [];
  for (const [cls, pts] of snapped) {
    let cur = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      cur.push(pts[i]);
      if (i < pts.length - 1 && uses.get(k(pts[i])) > 1) {
        segs.push([cls, cur]);
        cur = [pts[i]];
      }
    }
    segs.push([cls, cur]);
  }

  const ends = new Map();
  segs.forEach(([, pts], i) => {
    for (const p of [pts[0], pts[pts.length - 1]]) {
      if (!ends.has(k(p))) ends.set(k(p), []);
      ends.get(k(p)).push(i);
    }
  });
  // A bold route that dead-ends inside the frame (no OSM continuation) is drawn as a plain street, so no bold line
  // ends in open space; ends on the frame are where traffic enters and leaves and stay.
  const onFrame = (p) => p[0] <= FRAME[0] + SNAP || p[0] >= FRAME[2] - SNAP || p[1] <= FRAME[1] + SNAP || p[1] >= FRAME[3] - SNAP;
  for (const seg of segs) if (seg[0] < 3 && [seg[1][0], seg[1][seg[1].length - 1]].some((p) => ends.get(k(p)).length === 1 && !onFrame(p))) seg[0] = 3;
  const used = new Uint8Array(segs.length);
  const next = (p, from) => {
    const l = ends.get(k(p));
    if (l.length !== 2) return -1;
    const o = l[0] === from ? l[1] : l[0];
    return o !== from && !used[o] && segs[o][0] === segs[from][0] ? o : -1;
  };
  const out = [];
  segs.forEach(([cls, pts], i) => {
    if (used[i]) return;
    used[i] = 1;
    let c = pts;
    for (let last = i, o; (o = next(c[c.length - 1], last)) >= 0; last = o) {
      used[o] = 1;
      const w = segs[o][1];
      c = c.concat(k(w[0]) === k(c[c.length - 1]) ? w.slice(1) : w.slice(0, -1).reverse());
    }
    for (let first = i, o; (o = next(c[0], first)) >= 0; first = o) {
      used[o] = 1;
      const w = segs[o][1];
      c = (k(w[w.length - 1]) === k(c[0]) ? w.slice(0, -1) : w.slice(1).reverse()).concat(c);
    }
    const line = round(dp(c, 6));
    if (line.length > 1 && lengthOf(line) >= 1) out.push([cls, line]);
  });
  return out;
}

const hair = 'fill="none" stroke-linejoin="round" stroke-linecap="round"';
const line = (d, stroke, opacity, width) =>
  `<path d="${d}" stroke="${stroke}" stroke-opacity="${opacity}" stroke-width="${width}" vector-effect="non-scaling-stroke"/>`;

// Derive the traffic graph and the static SVG from the source, fit the SVG into the budget, write both and report.
function emit(src) {
  const water = parseD(src.water);
  const main = src.main.map(([cls, ...r]) => [cls, unflat(r)]);
  const routes = graph(main);
  const mainJson = JSON.stringify({ routes: routes.map(([cls, pts]) => [cls, ...flat(pts)]) });
  const mainGzip = gzipSync(mainJson).length;
  if (mainGzip > MAX_MAIN_GZIP) throw new Error(`antwerp-main.json is ${mainGzip} B gzip, budget ${MAX_MAIN_GZIP}`);
  const routesD = (...cls) => pathD(routes.filter(([c]) => cls.includes(c)).map(([, pts]) => pts), false);
  const inner = parseD(src.streets).map((s) => round(dp(s, INNER_TOL))).filter((s) => s.length > 1 && lengthOf(s) >= INNER_MIN);
  const [x0, y0, x1, y1] = src.meta.frame;
  const [cx, cy] = src.cathedral;
  for (const [outerTol, minorTol, minorMin] of LADDER) {
    const far = parseD(src.outer).map((s) => round(dp(s, outerTol))).filter((s) => s.length > 1);
    const minor = parseD(src.minor).map((s) => round(dp(s, minorTol))).filter((s) => s.length > 1 && lengthOf(s) >= minorMin);
    // Same layers and styles as the former inline SVG; strokes are in screen pixels (non-scaling).
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}">` +
      `<path d="${pathD(water, true)}" fill="#0f2630" fill-rule="evenodd" stroke="#1f4a5a" stroke-width="1" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>` +
      `<g ${hair}>` +
      line(pathD(inner, false) + pathD(far, false) + pathD(minor, false) + routesD(3), "#5a6170", "0.3", "0.6") +
      line(routesD(2), "#5a6170", "0.4", "1.2") +
      line(routesD(0), "#3d5f80", "0.7", "1.2") +
      line(routesD(1), "#3d5f80", "0.7", "1") +
      `</g>` +
      `<circle cx="${cx}" cy="${cy}" r="47" fill="#f2a65a" fill-opacity="0.35"/>` +
      `<circle cx="${cx}" cy="${cy}" r="13" fill="#f2a65a"/>` +
      `</svg>\n`;
    const svgGzip = gzipSync(svg).length;
    if (svgGzip > MAX_SVG_GZIP) continue;
    mkdirSync("public/map", { recursive: true });
    writeFileSync(SVG_PATH, svg);
    writeFileSync(MAIN_PATH, mainJson);
    console.log(
      JSON.stringify({
        bbox: src.meta.bbox,
        outerBbox: src.meta.outer,
        frame: src.meta.frame,
        fetched: src.meta.fetched,
        waterPolygons: water.length,
        streets: inner.length,
        streetVertices: inner.reduce((a, l) => a + l.length, 0),
        outerStreets: far.length,
        outerVertices: far.reduce((a, l) => a + l.length, 0),
        minorStreets: minor.length,
        minorVertices: minor.reduce((a, l) => a + l.length, 0),
        routes: routes.length,
        routesByClass: [0, 1, 2, 3].map((c) => routes.filter((r) => r[0] === c).length),
        routeVertices: routes.reduce((a, [, l]) => a + l.length, 0),
        innerTolerance: INNER_TOL,
        minStreetLength: INNER_MIN,
        outerTolerance: outerTol,
        minorTolerance: minorTol,
        minMinorLength: minorMin,
        bytes: {
          source: Buffer.byteLength(JSON.stringify(src)),
          svg: Buffer.byteLength(svg),
          svgGzip,
          main: Buffer.byteLength(mainJson),
          mainGzip,
          budgetGzip: { svg: MAX_SVG_GZIP, main: MAX_MAIN_GZIP },
        },
      }),
    );
    return;
  }
  throw new Error(`antwerp.svg does not fit ${MAX_SVG_GZIP} B gzip at the coarsest setting`);
}

// ---- --from-json: rebuild the output from the source, no network ----
if (process.argv.includes("--from-json")) {
  emit(JSON.parse(readFileSync(MAP_PATH, "utf8")));
  process.exit(0);
}

const fetched = new Date().toISOString().slice(0, 10);

// ---- water ----
const waterRaw = await overpass(QUERIES.water);
const water = [];
const memberWayIds = new Set();
for (const el of waterRaw.elements) {
  if (el.type !== "relation") continue;
  for (const m of el.members) if (m.type === "way") memberWayIds.add(m.ref);
}
// Inside the inner bbox: 3 m detail, pools from 8000 m2. Fully outside it: 8 m detail, lakes from 40000 m2.
const ringClean = (g) => {
  const clipped = clipRing(geom(g).slice(0, -1));
  const far = clipped.length > 0 && !clipped.some(inInner);
  const r = round(dp(clipped, far ? 8 : 3));
  return r.length >= 3 && Math.abs(area(r)) > 0 ? { r, min: far ? 40000 : 8000 } : null;
};
const polyFrom = (outerRings, innerRings) => {
  const outers = outerRings.map(ringClean).filter(Boolean);
  const inners = innerRings.map(ringClean).filter(Boolean);
  for (const o of outers) {
    if (Math.abs(area(o.r)) < o.min) continue;
    water.push(o.r);
    for (const i of inners) if (Math.abs(area(i.r)) >= 2000) water.push(i.r);
  }
};
for (const el of waterRaw.elements) {
  if (el.type === "relation") {
    const parts = (role) => el.members.filter((m) => m.type === "way" && m.role === role && m.geometry).map((m) => m.geometry);
    polyFrom(assembleRings(parts("outer")), assembleRings(parts("inner")));
  } else if (el.type === "way" && !memberWayIds.has(el.id) && isClosed(el.geometry)) {
    polyFrom([el.geometry], []);
  }
}

// ---- cathedral ----
const cathedralRaw = (await overpass(QUERIES.cathedral)).elements[0];
if (!cathedralRaw?.center) throw new Error("cathedral way not found");
const cathedral = proj(cathedralRaw.center.lon, cathedralRaw.center.lat).map(Math.round);

// ---- streets ----
const seen = new Set();
const streets = [];
const outer = [];
const minor = [];
const main = [];
const tiles = (b, rows, cols) =>
  Array.from({ length: rows * cols }, (_, n) => {
    const i = Math.floor(n / cols);
    const j = n % cols;
    return {
      s: b.s + ((b.n - b.s) * i) / rows,
      n: b.s + ((b.n - b.s) * (i + 1)) / rows,
      w: b.w + ((b.e - b.w) * j) / cols,
      e: b.w + ((b.e - b.w) * (j + 1)) / cols,
    };
  });
const jobs = [
  ...tiles(MAP, 4, 4).map((t) => wayQuery(STREET_RE, t)),
  ...tiles(OUTER, 2, 4).map((t) => wayQuery(MAJOR_RE, t)),
  ...tiles(OUTER, 4, 8).map((t) => wayQuery(MINOR_RE, t)),
  wayQuery(FILL_RE, FILL),
];
for (const query of jobs) {
  for (const el of (await overpass(query)).elements) {
    if (seen.has(el.id) || !el.geometry) continue;
    seen.add(el.id);
    const t = el.tags;
    const hw = t.highway.replace("_link", "");
    const refs = (t.ref ?? "").split(";");
    // Fill ways (service roads, paths) never carry traffic, whatever their ref.
    const cls = new RegExp(FILL_RE).test(hw)
      ? -1
      : refs.includes("R1")
        ? 0
        : refs.includes("R10") || LEIEN.has(t.name) || LEIEN_LINK.has(el.id)
          ? 1
          : CONNECT_WAYS.has(el.id)
            ? 3
            : hw === "motorway" || hw === "trunk"
              ? 2
              : hw === "primary"
                ? 3
                : -1;
    for (const run of split(geom(el.geometry), inFrame).in) {
      if (cls >= 0) main.push([cls, round(run)]);
      else {
        const parts = split(run, inInner);
        streets.push(...parts.in.map(round));
        if (hw === "secondary" || hw === "tertiary") outer.push(...parts.out.map(round));
        else if (new RegExp(MINOR_RE).test(hw)) minor.push(...parts.out.map(round));
      }
    }
  }
}

// The source keeps 1 m detail; the output is always derived from the file as written, in both modes.
const detail = (lines) => pathD(lines.map((l) => round(dp(l, 1))), false);
const source = JSON.stringify({
  meta: { bbox: [MAP.s, MAP.w, MAP.n, MAP.e], outer: [OUTER.s, OUTER.w, OUTER.n, OUTER.e], frame: FRAME, w: W, h: H, fetched },
  water: pathD(water, true),
  streets: detail(streets),
  outer: detail(outer),
  minor: detail(minor),
  main: main.map(([cls, pts]) => [cls, ...flat(pts)]),
  cathedral,
});
writeFileSync(MAP_PATH, source);
emit(JSON.parse(source));
