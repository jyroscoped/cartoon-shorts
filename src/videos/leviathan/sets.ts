// The sets of "The Ship That Refused to Launch", our own storybook versions: the Thames at Millwall (water, the
// shipyard on the far bank with its mud floor, timber stacks, sheds, sheerlegs and the crowd's stands; the public quay
// on the near bank with warehouses and a town of roofs behind), and the open Atlantic. The ship, the ways, the rams, the
// drum and the barge are hero.ts, posed per frame.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, tri, Kit, Ray, setSight, inTheWay, prop, house } from "../../engine/build";
import { ctex, rng, planksHD, rep, jit, cobbleHD, grassHD, stoneHD, roofHD, waterNear, waterFar } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { D0, RIVER, RIVER_W, WATER_Y, SEA, CLIFF_Z, BEACH_Z, Z0, GB, PropPose, V3 } from "./story";
import { Hero } from "./hero";

const TAU = Math.PI * 2;
// ---------------- noise ----------------
const hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const vnoise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x: number, y: number) => 0.55 * vnoise(x, y) + 0.3 * vnoise(x * 2.03 + 5.1, y * 2.03 - 3.7) + 0.15 * vnoise(x * 4.1 - 9.3, y * 4.1 + 2.2);
const sstep = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------------- materials + helpers ----------------
const glow = (key: string, col: string, k: number) => lam("glow" + key, () => ({ color: "#000000", emissive: new THREE.Color(col).multiplyScalar(k) }));
const wood = () => lam("plankWood", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#c49a70" }));
const woodD = () => lam("plankWoodD", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#8a6448" }));
const iron = () => lam("setIron", () => ({ color: "#4a4e5a" }));
const at = (o: V3) => new THREE.Matrix4().setPosition(o[0], o[1], o[2]);
const box = (b: Batch, m: THREE.Matrix4, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), mat, m);
const lightPool = () => ctex("lightPool", 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,214,150,0.85)"); gr.addColorStop(0.5, "rgba(255,190,120,0.3)"); gr.addColorStop(1, "rgba(255,170,100,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const glowPlane = (root: THREE.Object3D, p: V3, w: number, h: number, flat: boolean, k: number, yaw = Math.PI) => {
  const g = new THREE.PlaneGeometry(w, h); if (flat) g.rotateX(-Math.PI / 2); else g.rotateY(yaw);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: lightPool(), transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.position.set(...p); m.layers.set(NOINK); root.add(m);
};
const timberTex = () => ctex("timberRough", 256, 512, (g, r) => {
  g.fillStyle = "#b08a62"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 60; i++) { g.strokeStyle = r() < 0.5 ? "rgba(90,60,40,0.3)" : "rgba(255,230,190,0.2)"; g.lineWidth = 1 + r() * 3; const x = r() * 256; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 10, 170, x - 10, 340, x + 5, 512); g.stroke(); }
});
const barrel = (b: Batch, m: THREE.Matrix4, x: number, z: number, y = 0, s = 1) => {
  b.add(new THREE.CylinderGeometry(0.3 * s, 0.26 * s, 0.82 * s, 14).translate(x, y + 0.41 * s, z), lam("barrel", () => ({ map: rep(timberTex(), 1, 0.5), color: "#c08a5a" })), m);
  for (const yy of [0.16, 0.66]) b.add(new THREE.CylinderGeometry(0.3 * s, 0.3 * s, 0.05 * s, 14).translate(x, y + yy * s, z), iron(), m);
};
const crate = (b: Batch, m: THREE.Matrix4, x: number, z: number, y = 0, s = 0.6, yaw = 0) =>
  b.add(new THREE.BoxGeometry(s, s, s).rotateY(yaw).translate(x, y + s / 2, z), lam("crate", () => ({ map: rep(planksHD(), 0.3, 0.3), color: "#c89a68" })), m);

/** ground height (flat: the yard and the quay are level) */
export const hgt = (_x: number, _z: number) => 0;
void fbm; void sstep; void glowPlane; void tri; void quad; void jit; void roofHD; void TAU; void glow; void at; void box;

/** the shipyard on the far bank: a mud floor, timber stacks, sheds, sheerlegs, the spectators' stands and flags */
const mudTex = () => ctex("yardMud", 512, 512, (g, r) => {
  g.fillStyle = "#8e7a62"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) { g.fillStyle = r() < 0.5 ? "rgba(70,56,40,0.22)" : "rgba(200,184,160,0.2)"; const w = 2 + r() * 9; g.beginPath(); g.ellipse(r() * 512, r() * 512, w, w * (0.6 + 0.4 * r()), r() * 3, 0, Math.PI * 2); g.fill(); }
  for (let i = 0; i < 26; i++) { g.fillStyle = "rgba(90,104,110,0.25)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 40, 8 + r() * 14, r() * 3, 0, Math.PI * 2); g.fill(); }
});
const buildYard = (b: Batch, kit: Kit, r: () => number) => {
  const [lx, , lz] = RIVER, hw = RIVER_W / 2, I = new THREE.Matrix4();
  b.add(new THREE.BoxGeometry(340, 0.12, 150).translate(lx, D0 - 0.06, lz - hw - 75), lam("yardMud", () => ({ map: rep(mudTex(), 44, 20), color: "#ffffff" })));
  // a low timber wharf along the river edge either side of the ways
  for (const s2 of [-1, 1]) b.add(new THREE.BoxGeometry(100, 0.6, 3).translate(lx + s2 * 140, D0 + 0.2, lz - hw - 1.5), lam("wharf", () => ({ map: rep(planksHD(), 10, 0.5), color: "#9a7050" })));
  // timber stacks and barrels round the yard (kept clear of the hull, the ram line and the cameras)
  const hullL = lz + Z0 - GB / 2;
  for (let i = 0; i < 40; i++) {
    const x = lx - 150 + r() * 300, z = hullL - 14 - r() * 50;
    if (x - lx > -78 && x - lx < 48) continue;
    if (inTheWay(x - 2, x + 2, D0, D0 + 2, z - 2, z + 2, true)) continue;
    if (r() < 0.5) { for (let k = 0; k < 4; k++) b.add(new THREE.BoxGeometry(4.2, 0.3, 0.32).translate(x, D0 + 0.15 + k * 0.3, z + (k % 2) * 0.2 - 0.6 + 0.4 * (k % 3)), lam("plankStack", () => ({ map: rep(planksHD(), 0.4, 0.1), color: "#c49a70" }))); }
    else { barrel(b, I, x, z, D0); barrel(b, I, x + 0.7, z + 0.2, D0, 0.9); crate(b, I, x - 0.6, z + 0.6, D0, 0.6, r()); }
  }
  // sheds and a boiler house behind the yard, two sheerlegs, flags on poles
  for (let x = -150; x <= 150; x += 30) if (Math.abs(x) > 8) house(b, lx + x + 6 * r(), hullL - 78 - 6 * r(), 0, 18, 12, 9 + 4 * r(), 1 + Math.floor(r() * 3));
  for (const sx of [-108, 104]) {
    for (const d of [-1, 1]) b.add(new THREE.CylinderGeometry(0.4, 0.5, 30, 8).rotateX(d * 0.18).rotateZ(-0.12).translate(lx + sx, D0 + 14.5, hullL - 4 + d * 2.6), woodD());
  }
  for (const x of [-112.5, -87.5, 62.5, 87.5, 112.5]) {
    b.add(new THREE.CylinderGeometry(0.1, 0.12, 9, 8).translate(lx + x, D0 + 4.5, hullL - 3), woodD());
    b.add(new THREE.BoxGeometry(0.05, 1.3, 2.2).translate(lx + x, D0 + 8.2, hullL - 3 - 1.1), lam("flag" + (x > 0 ? 1 : 0), () => ({ color: x > 0 ? "#c8382e" : "#2f5aa8", side: THREE.DoubleSide })));
  }
  // the spectators' stands at the yard's ends
  for (const sx of [-125, 125]) for (let k = 0; k < 4; k++) b.add(new THREE.BoxGeometry(24, 0.5, 2).translate(lx + sx, D0 + 0.4 + k * 0.7, hullL - 18 - k * 2), wood());
  // lantern posts along the ram line (lit at night by world.ts glow)
  for (const x of [-52, -33, 30]) { b.add(new THREE.CylinderGeometry(0.06, 0.08, 2.4, 6).translate(lx + x, D0 + 1.2, hullL - 4.5), iron()); prop(b, kit, "lantern", lx + x, D0 + 2.4, hullL - 4.5, 0.6, 0); }
  void wood;
};
/** the Norfolk river: water between reed banks, a timber staithe on the camera side with the boathouse and the hire
 *  boats' moorings, a slipway, drainage windmills over the flat marsh, alders and willows */
const waterTop = () => lam("riverWater", () => ({ color: "#4f93bf" }));
const waterGlint = () => {
  const m = new THREE.MeshBasicMaterial({ map: rep(waterNear(), 60, 6), transparent: true, opacity: 0.3, depthWrite: false });
  return m;
};
let glint: THREE.Mesh | null = null, seaGlint: THREE.Mesh | null = null;
const buildRiver = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), r = rng(1955), [lx, , lz] = RIVER;
  const X0 = lx - 420, X1 = lx + 420, hw = RIVER_W / 2;
  b.add(new THREE.BoxGeometry(X1 - X0, 0.1, RIVER_W).translate((X0 + X1) / 2, D0 + WATER_Y - 0.05, lz), waterTop());
  // reed banks: a low green lip each side; reed clumps on the far bank outside the yard
  const reed = lam("reeds", () => ({ color: "#8aa65a" })), reedD = lam("reedsD", () => ({ color: "#6a8a48" }));
  for (const s2 of [-1, 1]) b.add(new THREE.BoxGeometry(X1 - X0, 0.18, 1.2).translate((X0 + X1) / 2, D0 + 0.02, lz + s2 * (hw + 0.4)), reedD);
  for (let x = X0; x < X1; x += 1.6 + r() * 2.5) {
    if (Math.abs(x - lx) < 170) continue;
    const h = 0.8 + r() * 0.9;
    b.add(new THREE.ConeGeometry(0.35 + r() * 0.3, h, 5).translate(x, D0 + h / 2, lz - (hw + 0.2 + r() * 0.8)), r() < 0.5 ? reed : reedD);
  }
  buildYard(b, kit, r);
  // the public quay along the near bank: a stone-edged quay with bollards, a paved apron behind it
  const qx = lx - 20, qz = lz + hw + 3.0;
  b.add(new THREE.BoxGeometry(320, 0.25, 6).translate(qx, D0 + 0.35, qz), lam("quay", () => ({ map: rep(planksHD(), 30, 0.8), color: "#b8865a" })));
  b.add(new THREE.BoxGeometry(320, 2.2, 0.6).translate(qx, D0 - 0.7, lz + hw - 0.1), lam("quayWall", () => ({ map: stoneHD("quayStoneHD", ["#b8b0a0", "#a8a090", "#c4bcac", "#9c9484"]), color: "#ffffff" })));
  b.add(new THREE.BoxGeometry(320, 0.25, 50).translate(qx, D0 + 0.35, qz + 28), lam("apron", () => ({ map: rep(cobbleHD(), 40, 6), color: "#d8ccb4" })));
  for (let x = qx - 150; x <= qx + 150; x += 8) { b.add(new THREE.CylinderGeometry(0.22, 0.28, 0.7, 10).translate(x, D0 + 0.82, lz + hw + 0.6), iron()); b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 10).translate(x, D0 + 1.18, lz + hw + 0.6), iron()); }
  // railway lines and a few carts along the apron
  for (const z of [qz + 9, qz + 10.4]) b.add(new THREE.BoxGeometry(320, 0.06, 0.1).translate(qx, D0 + 0.5, z), iron());
  // the marsh beyond the yard: ditches, trees
  const ditch = lam("ditch", () => ({ color: "#5b8fae" }));
  for (const z of [lz - hw - 150, lz - hw - 175]) b.add(new THREE.BoxGeometry(X1 - X0, 0.04, 1.6).translate((X0 + X1) / 2, D0 + 0.01, z), ditch);
  for (let i = 0; i < 50; i++) { const x = X0 + 17 * i; if (Math.abs(x - lx) < 160) continue; prop(b, kit, i % 3 ? "tree_oak" : "tree_fat", x, D0, lz - hw - 30 + (i % 2) * 3, 7 + r() * 3, r() * 6); }
  // dock sheds and warehouses behind the apron; a town of roofs beyond
  for (let x = -160; x <= 120; x += 22) house(b, lx + x + 6 * r(), lz + hw + 30 + 4 * r(), Math.PI, 16 + 4 * r(), 12, 9 + 4 * r(), 1 + Math.floor(r() * 3));
  for (let i = 0; i < 24; i++) house(b, lx - 200 + 18 * i + 6 * r(), lz + hw + 60 + 20 * r(), Math.PI + 0.3 * (r() - 0.5), 9, 8, 7 + 5 * r(), 1 + (i % 4));
  for (const [x, z] of [[-220, -90], [210, -110]] as const) house(b, lx + x, lz + z, r() * 6, 9, 7, 8, 3 + (Math.abs(x) % 3));
  for (let i = 0; i < 90; i++) { const a = Math.PI + r() * Math.PI, d = 200 + r() * 160; prop(b, kit, ["tree_default", "tree_oak", "tree_fat"][i % 3], lx + Math.cos(a) * d, D0, lz + Math.sin(a) * d, 8 + r() * 5, r() * 6); }
  b.build(root, true);
  glint = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, RIVER_W).rotateX(-Math.PI / 2), waterGlint());
  glint.position.set((X0 + X1) / 2, D0 + WATER_Y + 0.006, lz); glint.layers.set(NOINK); root.add(glint);
};

/** the Channel: open sea to the horizon, the white cliffs of Dover with green tops, a shingle beach under them */
const buildSea = (root: THREE.Object3D) => {
  const b = new Batch(), [sx, , sz] = SEA;
  b.add(new THREE.BoxGeometry(2400, 0.1, 2400).translate(sx, D0 + WATER_Y - 0.05, sz), lam("seaWater", () => ({ color: "#3f86b4" })));
  const chalk = lam("chalk", () => ({ map: stoneHD("chalkHD", ["#f4f1e6", "#ebe6d6", "#f8f6ee", "#e2dccb"], "#cfc7b2"), color: "#ffffff" })), top = lam("cliffTop", () => ({ map: grassHD(), color: "#a8c47e" }));
  for (let k = -12; k <= 12; k++) {
    const x = sx + k * 24, h = 36 + 8 * Math.sin(k * 1.7) + 4 * Math.cos(k * 3.1), z = sz + CLIFF_Z - 6 * Math.cos(k * 0.9);
    b.add(new THREE.BoxGeometry(25, h, 30).translate(x, D0 + h / 2, z - 15), chalk);
    b.add(new THREE.BoxGeometry(25.4, 1.2, 30.4).translate(x, D0 + h + 0.5, z - 15), top);
  }
  b.add(new THREE.BoxGeometry(620, 0.5, 26).translate(sx, D0 + 0.0, sz + BEACH_Z - 4), lam("shingle", () => ({ map: rep(cobbleHD(), 60, 3), color: "#c9bca0" })));
  b.build(root, true);
  seaGlint = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: rep(waterFar(), 140, 140), transparent: true, opacity: 0.18, depthWrite: false }));
  seaGlint.position.set(sx, D0 + WATER_Y + 0.006, sz); seaGlint.layers.set(NOINK); root.add(seaGlint);
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), I = new THREE.Matrix4(), g = new THREE.Group();
  if (name === "barrels") { barrel(b, I, 0, 0); barrel(b, I, 0.66, 0.18, 0, 0.92); crate(b, I, -0.3, 0.7, 0, 0.62, 0.3); }
  else if (name === "post") { b.add(new THREE.CylinderGeometry(0.08, 0.1, 1.2, 8).translate(0, 0.6, 0), woodD(), I); b.add(new THREE.TorusGeometry(0.08, 0.02, 6, 12).translate(0.1, 1.0, 0), iron(), I); }
  else if (name === "well") {
    b.add(new THREE.CylinderGeometry(0.75, 0.8, 0.8, 18).translate(0, 0.4, 0), lam("wellStone", () => ({ map: stoneHD("monkStoneHD", ["#e8dcc4", "#ddd0b6", "#efe4ce", "#d6c8ac"]) })), I);
    for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.1, 1.6, 0.1).translate(s * 0.7, 1.2, 0), woodD(), I);
    b.add(new THREE.BoxGeometry(1.7, 0.1, 0.12).translate(0, 2.0, 0), woodD(), I);
    b.add(new THREE.CylinderGeometry(0.16, 0.13, 0.26, 10).translate(0.1, 1.45, 0), lam("barrel", () => ({ color: "#c08a5a" })), I);
  }
  else if (name === "books") {
    const cols = ["#8a3a3a", "#3a5a8a", "#4a7a4a", "#c9a46a"];
    for (let k = 0; k < 6; k++) b.add(new THREE.BoxGeometry(0.42 - k * 0.02, 0.09, 0.3).rotateY(k * 0.3).translate(0, 0.045 + k * 0.09, 0), lam("book" + cols[k % 4], () => ({ color: cols[k % 4] })), I);
  }
  else if (name === "timber") { for (let k = 0; k < 5; k++) b.add(new THREE.BoxGeometry(3.2, 0.24, 0.3).translate(0, 0.12 + k * 0.24, (k % 2) * 0.25 - 0.4 + 0.35 * (k % 3)), lam("plankStack", () => ({ map: rep(planksHD(), 0.4, 0.1), color: "#c49a70" })), I); }
  else if (name === "crates") { crate(b, I, 0, 0, 0, 0.7, 0.2); crate(b, I, 0.75, 0.1, 0, 0.6, 0.5); crate(b, I, 0.3, 0.05, 0.7, 0.5, 0.9); barrel(b, I, -0.7, 0.3); }
  else return null;
  b.build(g, false);
  g.scale.setScalar(s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};

// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  setSight(rays);
  buildRiver(root, kit);
  buildSea(root);
  setSight([]);
};
/** chimney smoke columns: [top, puffs] */
export const SMOKE: [V3, number][] = [[[RIVER[0] - 60, D0 + 14, RIVER[2] - 48 - 22 - 12.5 - 80], 4], [[RIVER[0] + 90, D0 + 14, RIVER[2] - 48 - 22 - 12.5 - 82], 4]];

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(id: number, p: PropPose) {
    this.hero.update(id, p);
    const m = (glint?.material as THREE.MeshBasicMaterial | undefined)?.map, n = (seaGlint?.material as THREE.MeshBasicMaterial | undefined)?.map;
    if (m) m.offset.set(p.t * 0.02, p.t * 0.01);
    if (n) n.offset.set(p.t * 0.004, p.t * 0.003);
  }
}
void wood;
