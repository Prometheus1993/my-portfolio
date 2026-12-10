"use client";

import { useEffect, useRef } from "react";
import { useMotionPaused } from "./MotionContext";
import { ringFrame } from "./mapFrame";
import { drawHarborTraffic } from "./harborTraffic";

const SPEED_PX = 20; // free-flow screen pixels per second
const TAU = Math.PI * 2;
const SPAWN_PX = 24; // dots enter where a route crosses this distance outside the layer
const DESPAWN_PX = 40; // and leave once they are this far outside it
const FADE_S = 0.5; // fade out at a dead end in view

// Route classes in antwerp-main.json: 0 Ring R1, 1 Singel and Leien, 2 motorway and trunk, 3 primary.
const CLASS_SPEED = [1, 1.8, 1.1, 1.3];
// Jam zones [x, y, radius] in map units on the Ring R1 and the roads that touch it: the Kennedy tunnel approaches and
// the northern and eastern Ring sections.
const JAMS: [number, number, number][] = [
  [4906, 581, 1042],
  [6129, 1506, 893],
  [7609, 6225, 722],
  [6024, 3479, 542],
  [7104, 7047, 417],
  [7701, 5937, 250],
  [2868, 8001, 902],
  [567, 6514, 419],
  [6706, 7835, 236],
];
const N_JAM = 120; // dots seeded inside the jam zones
const N_RING_FREE = 25; // Ring dots in free flow
const N_ROAD = 35; // motorways and primary roads, free flow
const N_LEIEN = 80; // Leien/Singel, faster
const JAM_SLOW = 0.55; // zone speed factor before the stop-and-go wave
const WAVE_S = 420; // wave length along the road, map units
const WAVE_T = 16; // wave period, seconds

interface Edge {
  px: Float32Array;
  py: Float32Array;
  cum: Float32Array;
  len: number;
  cls: number;
  a: number; // node at the start
  b: number; // node at the end
  ax: number; // unit heading into the edge from a
  ay: number;
  bx: number; // unit heading into the edge from b
  by: number;
  on: boolean; // routable in the current viewport (not on a branch that dead-ends in view)
}
interface Dot {
  e: Edge;
  s: number;
  i: number;
  dir: 1 | -1;
  v: number;
  tone: number;
  x: number;
  y: number;
  hx: number;
  hy: number;
  fade: number;
  dying: boolean;
}
interface Entry {
  e: Edge;
  s: number;
  dir: 1 | -1;
}

function place(d: Dot) {
  const { px, py, cum } = d.e;
  let i = d.i;
  while (i < cum.length - 1 && d.s > cum[i]) i++;
  while (i > 1 && d.s < cum[i - 1]) i--;
  d.i = i;
  const l = cum[i] - cum[i - 1] || 1;
  const t = (d.s - cum[i - 1]) / l;
  d.x = px[i - 1] + (px[i] - px[i - 1]) * t;
  d.y = py[i - 1] + (py[i] - py[i - 1]) * t;
  d.hx = ((px[i] - px[i - 1]) / l) * d.dir;
  d.hy = ((py[i] - py[i - 1]) / l) * d.dir;
}

// Graph from the delta encoded routes; routes that meet share the exact end point (see the build script).
function build(routes: number[][]) {
  const ids = new Map<string, number>();
  const nx: number[] = [];
  const ny: number[] = [];
  const links: number[][] = [];
  const node = (x: number, y: number) => {
    const key = `${x},${y}`;
    let id = ids.get(key);
    if (id === undefined) {
      id = nx.length;
      ids.set(key, id);
      nx.push(x);
      ny.push(y);
      links.push([]);
    }
    return id;
  };
  const edges = routes.map((r, idx): Edge => {
    const n = (r.length - 3) / 2 + 1;
    const px = new Float32Array(n);
    const py = new Float32Array(n);
    const cum = new Float32Array(n);
    let x = r[1];
    let y = r[2];
    px[0] = x;
    py[0] = y;
    for (let j = 1; j < n; j++) {
      x += r[1 + 2 * j];
      y += r[2 + 2 * j];
      px[j] = x;
      py[j] = y;
      cum[j] = cum[j - 1] + Math.hypot(px[j] - px[j - 1], py[j] - py[j - 1]);
    }
    const a = node(r[1], r[2]);
    const b = node(x, y);
    links[a].push(idx);
    links[b].push(idx);
    const la = Math.hypot(px[1] - px[0], py[1] - py[0]) || 1;
    const lb = Math.hypot(px[n - 2] - px[n - 1], py[n - 2] - py[n - 1]) || 1;
    return {
      px,
      py,
      cum,
      len: cum[n - 1],
      cls: r[0],
      a,
      b,
      ax: (px[1] - px[0]) / la,
      ay: (py[1] - py[0]) / la,
      bx: (px[n - 2] - px[n - 1]) / lb,
      by: (py[n - 2] - py[n - 1]) / lb,
      on: true,
    };
  });
  return { edges, links, nx, ny };
}

function weighted(rs: Edge[]) {
  let p = Math.random() * rs.reduce((a, r) => a + r.len, 0);
  for (const r of rs) {
    p -= r.len;
    if (p <= 0) return r;
  }
  return rs[rs.length - 1];
}

/**
 * About 260 light dots on the main roads: dense, slow, stop-and-go clusters on the Ring R1, free flow elsewhere.
 * Dots follow the route graph through junctions, enter and leave off screen and fade out at a dead end in view.
 * Decorative, no data.
 */
export default function Traffic() {
  const { paused } = useMotionPaused();
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef<Dot[] | null>(null);
  const restart = useRef<() => void>(() => {});
  const run = useRef(false);
  const pausedRef = useRef(paused);

  useEffect(() => {
    let cancelled = false;
    let raf = 0;
    let last = 0;
    let clock = 0;
    let harborDistance = 0;
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    let cw = 0;
    let ch = 0;
    let k = 1;
    let ox = 0;
    let oy = 0;
    let g: ReturnType<typeof build> | null = null;
    let entries: Entry[] = [];
    const phase = new Float32Array(JAMS.length).map(() => Math.random());
    const optIdx = new Int32Array(64);
    const optW = new Float32Array(64);

    // Is a map point inside the layer grown by m screen pixels?
    const inBox = (x: number, y: number, m: number) => {
      const sx = ox + x * k;
      const sy = oy + y * k;
      return sx >= -m && sx <= cw + m && sy >= -m && sy <= ch + m;
    };

    // Drop branches that dead-end in view, then collect the points where routes cross into the spawn box.
    const route = () => {
      if (!g) return;
      const { edges, links, nx, ny } = g;
      const deg = new Int32Array(nx.length);
      for (const e of edges) {
        e.on = true;
        deg[e.a]++;
        deg[e.b]++;
      }
      const stack: number[] = [];
      for (let n = 0; n < nx.length; n++) if (deg[n] === 1 && inBox(nx[n], ny[n], SPAWN_PX)) stack.push(n);
      while (stack.length) {
        const n = stack.pop()!;
        for (const ei of links[n]) {
          const e = edges[ei];
          if (!e.on) continue;
          e.on = false;
          deg[e.a]--;
          deg[e.b]--;
          const o = e.a === n ? e.b : e.a;
          if (deg[o] === 1 && inBox(nx[o], ny[o], SPAWN_PX)) stack.push(o);
        }
      }
      const x0 = (-SPAWN_PX - ox) / k;
      const y0 = (-SPAWN_PX - oy) / k;
      const x1 = (cw + SPAWN_PX - ox) / k;
      const y1 = (ch + SPAWN_PX - oy) / k;
      entries = [];
      for (const e of edges) {
        if (!e.on) continue;
        for (let i = 1; i < e.px.length; i++) {
          // Liang-Barsky clip of the segment against the spawn box.
          const ax = e.px[i - 1];
          const ay = e.py[i - 1];
          const dx = e.px[i] - ax;
          const dy = e.py[i] - ay;
          let t0 = 0;
          let t1 = 1;
          let hit = true;
          for (const [p, q] of [
            [-dx, ax - x0],
            [dx, x1 - ax],
            [-dy, ay - y0],
            [dy, y1 - ay],
          ]) {
            if (p === 0) {
              if (q < 0) hit = false;
            } else if (p < 0) t0 = Math.max(t0, q / p);
            else t1 = Math.min(t1, q / p);
          }
          if (!hit || t0 > t1) continue;
          const l = e.cum[i] - e.cum[i - 1];
          if (t0 > 0) entries.push({ e, s: e.cum[i - 1] + t0 * l, dir: 1 });
          if (t1 < 1) entries.push({ e, s: e.cum[i - 1] + t1 * l, dir: -1 });
        }
      }
    };

    const respawn = (d: Dot) => {
      d.dying = false;
      if (!entries.length) {
        d.fade = 0;
        return;
      }
      const en = entries[Math.floor(Math.random() * entries.length)];
      d.e = en.e;
      d.s = en.s;
      d.dir = en.dir;
      d.i = 1;
      d.fade = 1;
      place(d);
    };

    // Next edge at a junction: no U-turns, strongly prefer the same class, then the Ring and the Leien.
    const choose = (d: Dot, node: number) => {
      const { edges, links } = g!;
      const l = links[node];
      let n = 0;
      let sum = 0;
      for (let j = 0; j < l.length && n < optIdx.length; j++) {
        const c = edges[l[j]];
        if (c === d.e || !c.on) continue;
        const dot = c.a === node ? c.ax * d.hx + c.ay * d.hy : c.bx * d.hx + c.by * d.hy;
        if (dot < -0.5) continue;
        const w = c.cls === d.e.cls ? (c.cls === 1 ? 30 : 8) : c.cls <= 1 ? 3 : 1;
        optIdx[n] = l[j];
        optW[n] = w;
        sum += w;
        n++;
      }
      if (!n) return null;
      let p = Math.random() * sum;
      for (let j = 0; j < n; j++) {
        p -= optW[j];
        if (p <= 0) return edges[optIdx[j]];
      }
      return edges[optIdx[n - 1]];
    };

    const advance = (d: Dot) => {
      for (let guard = 0; guard < 4 && (d.s > d.e.len || d.s < 0); guard++) {
        const fwd = d.s > d.e.len;
        const over = fwd ? d.s - d.e.len : -d.s;
        const node = fwd ? d.e.b : d.e.a;
        const c = choose(d, node);
        if (!c) {
          d.s = fwd ? d.e.len : 0;
          if (inBox(g!.nx[node], g!.ny[node], 0)) d.dying = true;
          else respawn(d);
          return;
        }
        d.e = c;
        if (c.a === node) {
          d.dir = 1;
          d.s = over;
          d.i = 1;
        } else {
          d.dir = -1;
          d.s = c.len - over;
          d.i = c.cum.length - 1;
        }
      }
      d.s = Math.min(Math.max(d.s, 0), d.e.len);
    };

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cw = el.clientWidth;
      ch = el.clientHeight;
      el.width = Math.round(cw * dpr);
      el.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ({ k, ox, oy } = ringFrame(cw, ch, window.innerWidth, parseFloat(getComputedStyle(document.documentElement).fontSize) || 16));
      route();
    };

    const render = () => {
      const dots = state.current;
      ctx.clearRect(0, 0, cw, ch);
      if (!dots) return;
      // Taillights: soft red, tiny, just behind the dot.
      ctx.fillStyle = "rgba(255,138,122,0.3)";
      ctx.beginPath();
      for (const d of dots) {
        if (d.dying || !d.fade) continue;
        const x = ox + d.x * k - d.hx * 2.6;
        const y = oy + d.y * k - d.hy * 2.6;
        ctx.moveTo(x + 0.9, y);
        ctx.arc(x, y, 0.9, 0, TAU);
      }
      ctx.fill();
      for (let tone = 0; tone < 2; tone++) {
        const warm = tone === 0;
        ctx.fillStyle = warm ? "rgba(255,246,232,0.1)" : "rgba(140,180,255,0.1)";
        ctx.beginPath();
        for (const d of dots) {
          if (d.tone !== tone || d.dying || !d.fade) continue;
          const x = ox + d.x * k;
          const y = oy + d.y * k;
          ctx.moveTo(x + 5, y);
          ctx.arc(x, y, 5, 0, TAU);
        }
        ctx.fill();
        ctx.fillStyle = warm ? "rgba(255,246,232,0.85)" : "rgba(140,180,255,0.85)";
        ctx.beginPath();
        for (const d of dots) {
          if (d.tone !== tone || d.dying || !d.fade) continue;
          const x = ox + d.x * k;
          const y = oy + d.y * k;
          ctx.moveTo(x + 1.5, y);
          ctx.arc(x, y, 1.5, 0, TAU);
        }
        ctx.fill();
      }
      // Dots fading out at a dead end, one by one.
      for (const d of dots) {
        if (!d.dying) continue;
        ctx.globalAlpha = Math.max(d.fade, 0);
        const x = ox + d.x * k;
        const y = oy + d.y * k;
        ctx.fillStyle = "rgba(255,138,122,0.3)";
        ctx.beginPath();
        ctx.arc(x - d.hx * 2.6, y - d.hy * 2.6, 0.9, 0, TAU);
        ctx.fill();
        ctx.fillStyle = d.tone === 0 ? "rgba(255,246,232,0.1)" : "rgba(140,180,255,0.1)";
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, TAU);
        ctx.fill();
        ctx.fillStyle = d.tone === 0 ? "rgba(255,246,232,0.85)" : "rgba(140,180,255,0.85)";
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      drawHarborTraffic(ctx, harborDistance, k, ox, oy);
    };

    const frame = (t: number) => {
      const dots = state.current;
      if (!run.current || !dots) return;
      const dt = Math.min((t - last) / 1000, 0.1);
      last = t;
      clock += dt;
      const unit = (SPEED_PX * dt) / k;
      harborDistance += unit;
      for (const d of dots) {
        if (d.dying) {
          d.fade -= dt / FADE_S;
          if (d.fade <= 0) respawn(d);
          continue;
        }
        let f = 1;
        if (d.e.cls === 0 || d.e.cls === 2) {
          for (let j = 0; j < JAMS.length; j++) {
            const r = Math.hypot(d.x - JAMS[j][0], d.y - JAMS[j][1]);
            if (r < JAMS[j][2]) {
              // Wave travelling through the zone: dots crawl, bunch up, then are released.
              const w = 0.5 + 0.5 * Math.sin(TAU * (clock / WAVE_T - r / WAVE_S + phase[j]));
              f = JAM_SLOW * (0.1 + 0.9 * w * w);
              break;
            }
          }
        }
        d.s += d.dir * d.v * CLASS_SPEED[d.e.cls] * f * unit;
        if (d.s < 0 || d.s > d.e.len) advance(d);
        place(d);
        if (!d.dying && !inBox(d.x, d.y, DESPAWN_PX)) respawn(d);
      }
      render();
      raf = requestAnimationFrame(frame);
    };

    restart.current = () => {
      cancelAnimationFrame(raf);
      if (run.current && state.current) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    size();
    const onResize = () => {
      size();
      render();
    };
    window.addEventListener("resize", onResize);

    import("./antwerp-main.json").then((m) => {
      if (cancelled) return;
      g = build((m.default as { routes: number[][] }).routes);
      route();
      const on = g.edges.filter((e) => e.on);
      const pool = (cls: number[]) => {
        const p = on.filter((e) => cls.includes(e.cls));
        return p.length ? p : on;
      };
      const inJam = (d: Dot) => JAMS.some(([x, y, r]) => Math.hypot(d.x - x, d.y - y) < r);
      const dots: Dot[] = [];
      // Seed a dot on a random spot of the pool that passes the test (up to 50 tries).
      const add = (edges: Edge[], v: number, ok: (d: Dot) => boolean) => {
        const d: Dot = { e: edges[0], s: 0, i: 1, dir: 1, v, tone: Math.random() < 0.75 ? 0 : 1, x: 0, y: 0, hx: 0, hy: 0, fade: 1, dying: false };
        for (let n = 0; n < 50; n++) {
          d.e = weighted(edges);
          d.s = Math.random() * d.e.len;
          d.dir = Math.random() < 0.5 ? 1 : -1;
          d.i = 1;
          place(d);
          if (ok(d)) break;
        }
        dots.push(d);
      };
      const visible = (d: Dot) => inBox(d.x, d.y, 0);
      const ring = pool([0]);
      const jammed = pool([0, 2]);
      for (let n = 0; n < N_JAM; n++) add(jammed, 0.85 + Math.random() * 0.3, inJam);
      for (let n = 0; n < N_RING_FREE; n++) add(ring, 0.85 + Math.random() * 0.3, visible);
      for (let n = 0; n < N_ROAD; n++) add(pool([2, 3]), 0.8 + Math.random() * 0.4, visible);
      for (let n = 0; n < N_LEIEN; n++) add(pool([1]), 0.8 + Math.random() * 0.4, visible);
      state.current = dots;
      render();
      el.style.opacity = "1";
      restart.current();
    });

    const onVisibility = () => {
      run.current = !document.hidden && !pausedRef.current;
      restart.current();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
    run.current = !document.hidden && !paused;
    restart.current();
  }, [paused]);

  return <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700" />;
}
