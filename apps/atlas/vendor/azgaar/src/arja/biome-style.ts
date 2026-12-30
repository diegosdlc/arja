// Arja's illustrated atlas: shared palette and deterministic, bounded decoration.
// Rendering only: no mutation of cells, biomes, rivers, or map geometry.
import * as THREE from "three";
import { Pack } from "@/model/graph/pack-generator";
import { Rivers } from "@/model/physical/river-generator";

type Vegetation = "broadleaf" | "conifer" | "scrub" | "stone";
type BiomeStyle = { ground: string; vegetation?: Vegetation; density: number; foliage?: string[] };
const palette: BiomeStyle[] = [
  { ground: "#477b91", density: 0 },
  { ground: "#e0bd79", vegetation: "stone", density: 0.09, foliage: ["#b99b62", "#d2b37c"] },
  { ground: "#c0ad85", vegetation: "stone", density: 0.13, foliage: ["#a29a85", "#b6aa91"] },
  { ground: "#b5b36c", vegetation: "broadleaf", density: 0.12, foliage: ["#66834a", "#839b52", "#a2ad68"] },
  { ground: "#92aa68", vegetation: "scrub", density: 0.4, foliage: ["#719251", "#9cb66d", "#759c60"] },
  { ground: "#6f945b", vegetation: "broadleaf", density: 0.62, foliage: ["#42764b", "#65944f", "#83a662"] },
  { ground: "#74966a", vegetation: "broadleaf", density: 0.62, foliage: ["#477d55", "#67935b", "#87a766"] },
  { ground: "#447c59", vegetation: "broadleaf", density: 1, foliage: ["#245f48", "#397f53", "#559557", "#72a463"] },
  { ground: "#568571", vegetation: "broadleaf", density: 0.86, foliage: ["#30664e", "#4b8562", "#6d9d75"] },
  { ground: "#628375", vegetation: "conifer", density: 0.72, foliage: ["#315e55", "#487964", "#69917b"] },
  { ground: "#a5aa95", vegetation: "scrub", density: 0.14, foliage: ["#87927a", "#b1b59c"] },
  { ground: "#dce9e8", density: 0 },
  { ground: "#6b9182", vegetation: "scrub", density: 0.5, foliage: ["#426d62", "#608875", "#81a68a"] }
];
export const arjaOcean = "#477b91";
const groupName = "arja-biome-decorations";
function random(seed: number) {
  let n = seed >>> 0;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
// Smooth, seeded patches in map space produce separate swamp groves with exposed
// marshland between them. The canopy and the ground share the same patch mask.
function wetlandCanopy(i: number) {
  const [x, y] = pack.cells.p[i];
  const spacing = options.map.graph.width / 13;
  const gx = x / spacing,
    gy = y / spacing;
  let strength = 0;
  for (let dx = -1; dx <= 1; dx++)
    for (let dy = -1; dy <= 1; dy++) {
      const cx = Math.floor(gx) + dx,
        cy = Math.floor(gy) + dy;
      const rnd = random(Math.imul(cx, 73856093) ^ Math.imul(cy, 19349663) ^ 83241);
      if (rnd() < 0.25) continue;
      const px = cx + 0.2 + rnd() * 0.6,
        py = cy + 0.2 + rnd() * 0.6;
      const radius = 0.33 + rnd() * 0.23;
      const dist = Math.hypot((gx - px) / 1.15, (gy - py) * 1.12);
      strength = Math.max(strength, Math.max(0, 1 - dist / radius));
    }
  return strength;
}
function biomeFor(i: number): BiomeStyle {
  const biome = pack.cells.biome[i];
  if (biome === 12) {
    const canopy = wetlandCanopy(i);
    if (canopy > 0.1)
      return {
        ground:
          "#" +
          new THREE.Color("#6b9182").lerp(new THREE.Color("#2e6267"), Math.min(0.6, canopy * 1.15)).getHexString(),
        vegetation: "broadleaf",
        density: Math.min(1, 0.82 + canopy * 1.1),
        foliage: ["#244f54", "#30696d", "#458283", "#669c99"]
      };
  }
  return palette[biome] ?? { ground: pack.biomes[biome]?.color ?? "#8b9b76", density: 0 };
}
function tone(color: string, shift: number) {
  const c = new THREE.Color(color);
  // A small light/dark variation, never a black polygon edge.
  c.lerp(new THREE.Color(shift < 0 ? "#3b4039" : "#f2efd9"), Math.abs(shift));
  return "#" + c.getHexString();
}
function surfaceColor(i: number) {
  const cells = pack.cells,
    h = cells.h[i];
  if (h < 20) {
    const isLake = pack.features[cells.f[i]]?.type === "lake";
    return isLake ? "#81aec1" : h >= 14 ? "#72a5ad" : h >= 7 ? "#568b9e" : arjaOcean;
  }
  const c = biomeFor(i).ground;
  const biome = cells.biome[i];
  if (biome === 11) return c;
  const rock = Math.max(0, Math.min(0.78, (h - 57) / 36));
  return "#" + new THREE.Color(c).lerp(new THREE.Color("#a49b85"), rock).getHexString();
}

/** Low-poly albedo in actual map coordinates, including native river outlines. */
export function createArjaCanvas(resolution: number): HTMLCanvasElement {
  const { width: w, height: h } = options.map.graph;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(resolution));
  canvas.height = Math.max(1, Math.round((resolution * h) / w));
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = arjaOcean;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.scale(canvas.width / w, canvas.height / h);
  const { cells } = pack;
  for (const i of cells.i) {
    const points = Pack.getPolygon(i);
    if (points.length < 3) continue;
    const center = cells.p[i],
      rnd = random(i + 389),
      base = surfaceColor(i);
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const p of points.slice(1)) ctx.lineTo(...p);
    ctx.closePath();
    ctx.fillStyle = base;
    ctx.strokeStyle = base;
    ctx.lineWidth = 0.55;
    ctx.fill();
    ctx.stroke();
    // Subtle irregular facets, rather than a high contrast tessellated grid.
    for (let j = 0; j < points.length; j++) {
      ctx.fillStyle = tone(base, (rnd() - 0.5) * (cells.h[i] < 20 ? 0.12 : 0.23));
      ctx.beginPath();
      ctx.moveTo(...center);
      ctx.lineTo(...points[j]);
      ctx.lineTo(...points[(j + 1) % points.length]);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Draw the same course/width as Azgaar's map, even if the 2D river layer is hidden.
  for (const r of pack.rivers) {
    if (r.cells.length < 2) continue;
    const points = Rivers.addMeandering(r.cells, r.points?.length === r.cells.length ? r.points : null);
    const path = new Path2D(Rivers.getRiverPath(points, r.widthFactor, r.sourceWidth));
    ctx.fillStyle = "#659eb1";
    ctx.fill(path);
    ctx.strokeStyle = "#8cbac6";
    ctx.lineWidth = 0.35;
    ctx.stroke(path);
  }
  return canvas;
}

export function clearBiomeDecorations(scene: THREE.Scene) {
  const group = scene.getObjectByName(groupName);
  if (!group) return;
  group.traverse(o => {
    if (o instanceof THREE.InstancedMesh) {
      o.geometry.dispose();
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) m.dispose();
      o.dispose();
    }
  });
  group.removeFromParent();
}
type Sample = { x: number; y: number; cell: number; size: number; angle: number; color: string; type: Vegetation };
/** Per-cell sampling: avoids water and river cells, uses fixed seeds and a global instance budget. */
function samples(globe: boolean): Sample[] {
  const { width: w, height: h } = options.map.graph;
  const { cells } = pack;
  const result: Sample[] = [];
  const max = globe ? 4500 : 6500,
    stride = Math.max(1, Math.ceil(cells.i.length / 12000));
  for (let k = 0; k < cells.i.length; k += stride) {
    const i = cells.i[k];
    if (cells.h[i] < 20 || cells.h[i] > 69 || cells.r[i]) continue;
    const s = biomeFor(i);
    if (!s.vegetation || !s.foliage) continue;
    const rnd = random(i + 9347),
      center = cells.p[i],
      points = Pack.getPolygon(i);
    const lat =
      ((options.map.geography.coordinates.latN - (center[1] / h) * options.map.geography.coordinates.latT) * Math.PI) /
      180;
    const density = s.density * (globe ? Math.max(0.08, Math.cos(lat)) : 1);
    // Up to 3 per cell in the densest forests. Use a constant visual scale fraction across maps.
    for (let n = 0; n < 3; n++) {
      if (rnd() > density) continue;
      const p = points[Math.floor(rnd() * points.length)];
      if (!p) continue;
      const f = 0.17 + rnd() * 0.49,
        x = center[0] + (p[0] - center[0]) * f,
        y = center[1] + (p[1] - center[1]) * f;
      if (x < 0 || x > w || y < 0 || y > h) continue;
      result.push({
        x,
        y,
        cell: i,
        size: (((0.7 + rnd() * 0.65) * w) / 2048) * (cells.biome[i] === 12 && s.vegetation === "broadleaf" ? 1.26 : 1),
        angle: rnd() * Math.PI * 2,
        color: s.foliage[Math.floor(rnd() * s.foliage.length)],
        type: s.vegetation
      });
    }
  }
  // Deterministic thinning across the entire world, rather than dropping the southern cells.
  return result.length <= max
    ? result
    : result
        .filter((_, i) => Math.floor((i * max) / result.length) !== Math.floor(((i - 1) * max) / result.length))
        .slice(0, max);
}
export function addBiomeDecorations(scene: THREE.Scene, globe: boolean, heightAt: (s: Sample) => number) {
  clearBiomeDecorations(scene);
  const root = new THREE.Group();
  root.name = groupName;
  scene.add(root);
  const all = samples(globe),
    { width: w, height: h } = options.map.graph;
  const { latN, latT, lonW, lonT } = options.map.geography.coordinates;
  const dummy = new THREE.Object3D(),
    normal = new THREE.Vector3(),
    up = new THREE.Vector3(0, 1, 0),
    twist = new THREE.Quaternion();
  function batch(
    items: Sample[],
    geo: THREE.BufferGeometry,
    offset: number,
    scale: [number, number, number],
    override?: string
  ) {
    if (!items.length) {
      geo.dispose();
      return;
    }
    const material = new THREE.MeshLambertMaterial({ flatShading: true });
    const mesh = new THREE.InstancedMesh(geo, material, items.length);
    items.forEach((s, i) => {
      const factor = s.size * (globe ? (Math.PI * 2) / w : 1);
      if (globe) {
        const phi = ((lonW + 180 + (s.x / w) * lonT) * Math.PI) / 180,
          theta = ((90 - latN + (s.y / h) * latT) * Math.PI) / 180;
        normal.set(-Math.cos(phi) * Math.sin(theta), Math.cos(theta), Math.sin(phi) * Math.sin(theta)).normalize();
        dummy.position.copy(normal).multiplyScalar(1 + offset * factor);
        dummy.quaternion.setFromUnitVectors(up, normal);
      } else {
        dummy.position.set(s.x - w / 2, heightAt(s) + offset * factor, s.y - h / 2);
        dummy.quaternion.identity();
      }
      twist.setFromAxisAngle(up, s.angle);
      dummy.quaternion.multiply(twist);
      dummy.scale.set(scale[0] * factor, scale[1] * factor, scale[2] * factor);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, new THREE.Color(override ?? s.color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;
    mesh.computeBoundingSphere();
    root.add(mesh);
  }
  const broad = all.filter(s => s.type === "broadleaf"),
    pine = all.filter(s => s.type === "conifer");
  batch([...broad, ...pine], new THREE.CylinderGeometry(0.33, 0.48, 2.4, 5), 1.0, [1, 1, 1], "#76624a");
  batch(broad, new THREE.IcosahedronGeometry(2.2, 0), 3.0, [1, 1.15, 1]);
  batch(pine, new THREE.ConeGeometry(1.9, 5.6, 6), 3.0, [1, 1, 1]);
  batch(
    all.filter(s => s.type === "scrub"),
    new THREE.IcosahedronGeometry(1.1, 0),
    0.7,
    [1, 0.7, 1]
  );
  batch(
    all.filter(s => s.type === "stone"),
    new THREE.IcosahedronGeometry(1.5, 0),
    0.5,
    [1, 0.5, 0.75]
  );
  root.userData.count = all.length;
  root.userData.wetlandTrees = all.filter(s => s.type === "broadleaf" && pack.cells.biome[s.cell] === 12).length;
}
