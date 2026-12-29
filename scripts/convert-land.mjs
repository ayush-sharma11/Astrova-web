// One-off generator for public/earth-land.json, used by the 3D globe to draw
// continent outlines. Not run at build time — rerun manually if you want to
// regenerate it at a different resolution.
//
//   curl -o scripts/land-110m.json https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json
//   npm install -D topojson-client
//   node scripts/convert-land.mjs
//   npm uninstall topojson-client

import { readFileSync, writeFileSync } from "fs";
import { feature } from "topojson-client";

const topo = JSON.parse(readFileSync("scripts/land-110m.json", "utf8"));
const geo = feature(topo, topo.objects.land);

const rings = [];
for (const f of geo.features) {
  const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const poly of polys) {
    for (const ring of poly) {
      if (ring.length < 4) continue;
      rings.push(ring.map(([lon, lat]) => [Math.round(lon * 100) / 100, Math.round(lat * 100) / 100]));
    }
  }
}

writeFileSync("public/earth-land.json", JSON.stringify(rings));
console.log("rings:", rings.length, "points:", rings.reduce((n, r) => n + r.length, 0));
