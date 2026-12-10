// The southern harbor approach and Scheldt centerline in the map's OSM projection.
export const SCHELDT_ROUTE = [
  [1200, 3560], [2100, 3600], [2840, 3670], [3430, 3780], [3850, 4050],
  [4030, 4460], [3910, 4950], [3700, 5480], [3600, 5920], [3310, 6510],
  [3000, 6750], [2540, 7090], [1940, 7380], [1320, 7670], [750, 7930],
] as const;

export const DEPARTURE_SPACING = 10;
export const SAIL_TIME = 18;
const HARBOR_REST = 6;

export function voyageCycle(count: number) {
  return Math.max(0, count - 1) * DEPARTURE_SPACING + SAIL_TIME + HARBOR_REST;
}
