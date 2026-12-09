// Pre-renders the dotted world map used by components/ui/map.tsx.
//
// dotted-map is ~350 KB and takes ~2 s to build the grid, so it runs here once
// instead of in the browser or on every request. Outputs:
//   public/world-map.svg              the light-theme dots, as one path (one round-capped dot per point)
//   components/ui/world-map-grid.json the projection constants, so pins snap to the same dots
//
// Run again after changing any setting below:  node scripts/generate-world-map.mjs

import { writeFileSync } from "node:fs";
import DottedMap from "dotted-map";

const HEIGHT = 100;
const GRID = "diagonal";
const RADIUS = 0.22;
const COLOR = "#05367b80"; // brand blue (--color-brand-blue) at 50% opacity

const map = new DottedMap({ height: HEIGHT, grid: GRID });

// A zero-length segment with a round cap draws a circle of diameter = stroke-width:
// the same picture as one <circle r=RADIUS> per point, at about a sixth of the bytes.
const num = (n) => +n.toFixed(2);
const d = Object.values(map.points)
  .map(({ x, y }) => `M${num(x)} ${num(y)}h0`)
  .join("");

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${map.width} ${map.height}">` +
  `<path d="${d}" fill="none" stroke="${COLOR}" stroke-width="${RADIUS * 2}" stroke-linecap="round"/>` +
  `</svg>\n`;

writeFileSync(new URL("../public/world-map.svg", import.meta.url), svg);

const grid = {
  width: map.width,
  height: map.height,
  grid: map.grid,
  ystep: map.ystep,
  X_MIN: map.X_MIN,
  Y_MAX: map.Y_MAX,
  X_RANGE: map.X_RANGE,
  Y_RANGE: map.Y_RANGE,
};
writeFileSync(new URL("../components/ui/world-map-grid.json", import.meta.url), JSON.stringify(grid, null, 2) + "\n");

console.log(`world-map.svg: ${Object.keys(map.points).length} dots, ${(svg.length / 1024).toFixed(0)} KB`);
console.log(grid);
