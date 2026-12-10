import outbound from "./harbor-outbound.json";

// Derived from the same OSM road paths as the map: two quay exits, then an actual Ring segment.
const ROUTES = outbound.routes.map(({ points }) => {
  const cumulative = [0];
  for (let i = 1; i < points.length; i++) cumulative.push(cumulative[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return { points, cumulative, length: cumulative[cumulative.length - 1] };
});

/** Draw on Traffic's existing canvas/clock so pause, hidden tabs and reduced motion stay shared. */
export function drawHarborTraffic(ctx: CanvasRenderingContext2D, distance: number, k: number, ox: number, oy: number) {
  ctx.save();
  for (const [routeIndex, route] of ROUTES.entries()) {
    for (let trip = 0; trip < 6; trip++) {
      const s = (distance + ((trip + routeIndex * 0.5) / 6) * route.length) % route.length;
      let i = 1;
      while (i < route.cumulative.length - 1 && route.cumulative[i] < s) i++;
      const a = route.points[i - 1];
      const b = route.points[i];
      const segment = route.cumulative[i] - route.cumulative[i - 1] || 1;
      const t = (s - route.cumulative[i - 1]) / segment;
      const x = ox + (a[0] + (b[0] - a[0]) * t) * k;
      const y = oy + (a[1] + (b[1] - a[1]) * t) * k;
      const hx = (b[0] - a[0]) / segment;
      const hy = (b[1] - a[1]) / segment;
      // Soft arrival at the gate and a merge into existing motorway traffic, never a visible teleport.
      ctx.globalAlpha = Math.max(0, Math.min(1, s * k / 10, (route.length - s) * k / 28));
      ctx.fillStyle = "rgba(255,138,122,0.3)";
      ctx.beginPath();
      ctx.arc(x - hx * 2.6, y - hy * 2.6, 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(185,213,229,0.14)";
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(218,237,246,0.85)";
      ctx.beginPath();
      ctx.arc(x, y, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
