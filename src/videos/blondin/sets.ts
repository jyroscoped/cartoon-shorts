// The sets of "Breakfast on a Tightrope": the Niagara gorge (gorge.ts), a park lawn for the pencil, the broom and the
// weights, and Blondin's brick house in London. Things that move are in hero.ts.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, tri, Kit, Ray, setSight, prop } from "../../engine/build";
import { ctex, rng, rep, grassHD, stoneHD, roofHD, facadeHD, planksHD } from "../../engine/paint";
import { PARK, TURN, HOUSE, SHOTS, PropPose, V3 } from "./story";
import { TAU, at, box, wood, woodD, iron, crate, ROOM_GLOWS } from "./setlib";
import { Hero, rod, tubeM } from "./hero";
import { Gorge, fence } from "./gorge";
export { ROOM_GLOWS };

const col = (key: string, c: string, ds = false) => lam(key, () => ({ color: c, side: ds ? THREE.DoubleSide : THREE.FrontSide }));
const I = new THREE.Matrix4();

// ---------------- the park ----------------
const buildPark = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  const g = new THREE.PlaneGeometry(1600, 500).rotateX(-Math.PI / 2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 320, uv.getY(i) * 100);
  const m = new THREE.Mesh(g, lam("parkLawn", () => ({ map: rep(grassHD(), 1, 1), color: "#b2c48c" }))); m.position.set(300, -0.01, PARK[2]); m.receiveShadow = true; root.add(m);
  const b = new Batch(), r = rng(77);
  for (const o of [PARK, TURN]) {
    b.add(new THREE.CircleGeometry(3.6, 40).rotateX(-Math.PI / 2).translate(o[0], 0.012, o[2]), lam("parkPath", () => ({ map: rep(stoneHD("rimPathT", ["#d8c8a8", "#cfbf9e", "#e0d2b4", "#c8b896"], "#b8a888"), 2, 2) })));
    fence(b, o[0] - 14, o[2] - 7.5, o[0] + 14, o[2] - 7.5, 0, 1.1);
  }
  // the two stands of the turning weights
  for (const s of [-1, 1]) { const x = TURN[0] + s * 0.95, z = TURN[2]; box(b, I, x - 0.07, 0, z - 0.07, x + 0.07, 1.72, z + 0.07, woodD()); box(b, I, x - 0.4, 0, z - 0.08, x + 0.4, 0.12, z + 0.08, woodD()); box(b, I, x - 0.08, 0, z - 0.4, x + 0.08, 0.1, z + 0.4, woodD()); for (const q of [-1, 1]) rod(b, [x + q * 0.34, 0.1, z], [x, 0.55, z], 0.035, wood()); }
  setSight(rays);
  for (const o of [PARK, TURN]) for (let k = 0; k < 26; k++) prop(b, kit, ["tree_oak", "tree_fat", "tree_default"][k % 3], o[0] - 28 + r() * 56, 0, o[2] - 11 - r() * 26, 5 + r() * 4, r() * TAU);
  for (const o of [PARK, TURN]) for (let k = 0; k < 12; k++) prop(b, kit, k % 3 ? "plant_bushLarge" : "flower_redA", o[0] - 9 + r() * 18, 0, o[2] - 6.6 - r() * 0.5, 0.6 + r() * 0.6, r() * TAU);
  b.build(root, true); setSight([]);
};

// ---------------- the house in London, named after the falls ----------------
/** the plaque over its door: a painted waterfall (no words) */
const plaqueTex = () => ctex("fallsPlaque", 512, 340, (g, r) => {
  g.fillStyle = "#a9cfe8"; g.fillRect(0, 0, 512, 340); g.fillStyle = "#5f8f4e"; g.fillRect(0, 96, 512, 40); g.fillStyle = "#3f93a8"; g.fillRect(0, 236, 512, 104);
  g.fillStyle = "#b39c7c"; g.fillRect(0, 118, 120, 150); g.fillRect(392, 118, 120, 150);
  g.fillStyle = "#e4f4fb"; g.beginPath(); g.moveTo(112, 110); g.quadraticCurveTo(256, 150, 400, 110); g.lineTo(408, 268); g.quadraticCurveTo(256, 300, 104, 268); g.closePath(); g.fill();
  g.strokeStyle = "#7fbcd6"; g.lineWidth = 7; for (let k = 0; k < 13; k++) { const x = 130 + k * 21; g.beginPath(); g.moveTo(x, 134 + 8 * Math.sin((k / 12) * Math.PI)); g.lineTo(x + (r() - 0.5) * 8, 262); g.stroke(); }
  g.fillStyle = "#ffffff"; for (let k = 0; k < 15; k++) { g.beginPath(); g.arc(110 + k * 21, 274 + (k % 3) * 7, 22, 0, TAU); g.fill(); }
  g.strokeStyle = "#8a5a2c"; g.lineWidth = 7; g.beginPath(); g.moveTo(20, 84); g.quadraticCurveTo(256, 122, 492, 84); g.stroke();
  g.fillStyle = "#241726"; g.beginPath(); g.arc(256, 66, 10, 0, TAU); g.fill(); g.fillRect(250, 74, 12, 28); g.fillRect(206, 82, 100, 5);
});
const buildHouse = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  const b = new Batch(), m = at(HOUSE), r = rng(1897), trim = col("houseTrim", "#fbf5e6"), w = 11, h = 6.2, d = 8, hw = w / 2, z0 = -3.4;
  const br = (key: string, ww: number, door = false) => lam("lb" + key, () => ({ map: facadeHD("lb" + key, ww, h, { wall: "#c8603c", shutter: "#3f6a5a", brick: true, door }) }));
  b.add(quad(V(-hw, 0, z0), V(hw, 0, z0), V(hw, h, z0), V(-hw, h, z0)), br("f", w, true), m); b.add(quad(V(hw, 0, z0), V(hw, 0, z0 - d), V(hw, h, z0 - d), V(hw, h, z0)), br("s", d), m); b.add(quad(V(-hw, 0, z0 - d), V(-hw, 0, z0), V(-hw, h, z0), V(-hw, h, z0 - d)), br("s", d), m);
  const rf = lam("rfLon", () => ({ map: rep(roofHD("#5f5a70", true), 1, 1), side: THREE.DoubleSide })), rh = 2.9, e = 0.45;
  b.add(quad(V(-hw - e, h, z0 + e), V(hw + e, h, z0 + e), V(hw - 1.6, h + rh, z0 - d / 2), V(-hw + 1.6, h + rh, z0 - d / 2), 3, 1.2), rf, m); b.add(tri(V(hw + e, h, z0 + e), V(hw + e, h, z0 - d - e), V(hw - 1.6, h + rh, z0 - d / 2)), rf, m); b.add(tri(V(-hw - e, h, z0 - d - e), V(-hw - e, h, z0 + e), V(-hw + 1.6, h + rh, z0 - d / 2)), rf, m);
  box(b, m, -hw - e, h - 0.22, z0, hw + e, h + 0.03, z0 + e, trim); for (const x of [-hw * 0.6, hw * 0.6]) { box(b, m, x - 0.5, h + 0.8, z0 - d / 2 - 0.45, x + 0.5, h + rh + 1.4, z0 - d / 2 + 0.45, col("chimB", "#a8563c")); for (const q of [-0.24, 0.24]) b.add(new THREE.CylinderGeometry(0.13, 0.16, 0.6, 12).translate(x + q, h + rh + 1.7, z0 - d / 2), col("chimPot", "#d8875a"), m); }
  // the porch, the steps, the plaque
  for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(0.14, 0.17, 2.75, 16).translate(s * 1.05, 1.37, z0 + 1.15), trim, m); }
  box(b, m, -1.4, 2.75, z0, 1.4, 3.0, z0 + 1.4, trim); b.add(tri(V(-1.45, 3.0, z0 + 1.4), V(1.45, 3.0, z0 + 1.4), V(0, 3.65, z0 + 1.4)), trim, m); box(b, m, -1.5, 0, z0, 1.5, 0.16, z0 + 1.7, col("stepS", "#d8cdb8")); box(b, m, -1.8, 0, z0 + 1.7, 1.8, 0.08, z0 + 2.2, col("stepS", "#d8cdb8"));
  box(b, m, -1.42, 3.78, z0, 1.42, 5.64, z0 + 0.1, col("plaqueF", "#8a5a2c"));
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.64), new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color(0.95, 0.9, 0.85), emissiveMap: plaqueTex() })); pl.position.set(HOUSE[0], HOUSE[1] + 4.71, HOUSE[2] + z0 + 0.13); root.add(pl);
  // the garden path, the railings, lamp post
  b.add(quad(V(-1.0, 0.012, 9), V(1.0, 0.012, 9), V(1.0, 0.012, z0 + 2.2), V(-1.0, 0.012, z0 + 2.2), 1, 5), lam("parkPath", () => ({})), m);
  for (const s of [-1, 1]) for (let k = 0; k < 17; k++) { const x = s * (1.4 + k * 0.3); rod(b, [x, 0, 2.4], [x, 1.05, 2.4], 0.022, iron(), m); b.add(new THREE.ConeGeometry(0.045, 0.12, 8).translate(x, 1.1, 2.4), iron(), m); } for (const s of [-1, 1]) for (const y of [0.18, 0.92]) rod(b, [s * 1.4, y, 2.4], [s * 6.3, y, 2.4], 0.025, iron(), m);
  setSight(rays);
  for (let k = 0; k < 12; k++) prop(b, kit, ["tree_oak", "tree_fat"][k % 2], HOUSE[0] + (k % 2 ? 1 : -1) * (8.5 + r() * 14), 0, HOUSE[2] - 12 + r() * 9, 6 + r() * 3, r() * TAU);
  for (let k = 0; k < 14; k++) { const s = k % 2 ? 1 : -1; prop(b, kit, ["flower_redA", "plant_bushLarge", "flower_yellowA"][k % 3], HOUSE[0] + s * (2.2 + r() * 3), 0, HOUSE[2] - 2.4 + r() * 1.2, 0.5 + r() * 0.35, r() * TAU); }
  b.build(root, true); setSight([]);
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), g = new THREE.Group();
  if (name === "trunk") { const br = col("brassK", "#d9a441"), le = lam("trunkL", () => ({ map: rep(planksHD(), 0.4, 0.4), color: "#a8643c" })); b.add(boxGeo(V(-0.5, 0, -0.3), V(0.5, 0.55, 0.3)), le); b.add(boxGeo(V(-0.53, 0.57, -0.33), V(0.53, 0.72, 0.33)), le); for (const x of [-0.34, 0.34]) b.add(boxGeo(V(x - 0.05, 0, -0.32), V(x + 0.05, 0.6, 0.32)), col("strap", "#5a3428")); b.add(boxGeo(V(-0.07, 0.42, 0.3), V(0.07, 0.6, 0.34)), br); }
  else if (name === "post") { b.add(new THREE.CylinderGeometry(0.13, 0.15, 1.3, 14).translate(0, 0.65, 0), woodD()); b.add(new THREE.SphereGeometry(0.16, 14, 10).translate(0, 1.34, 0), wood()); }
  else if (name === "coil") { const h = lam("coilH", () => ({ color: "#d8b47a" })); for (let k = 0; k < 5; k++) b.add(new THREE.TorusGeometry(0.46 - 0.015 * (k % 2), 0.075, 10, 34).rotateX(Math.PI / 2).translate(0.02 * (k % 2), 0.075 + k * 0.13, 0), h); tubeM(b, [[0.4, 0.66, 0], [0.55, 0.4, 0.3], [0.8, 0.07, 0.5], [1.3, 0.07, 0.4]], 0.06, h); }
  else return null;
  b.build(g, false); g.scale.setScalar(s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};

// ---------------- the static world ----------------
let gorge: Gorge | null = null;
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => { gorge = new Gorge(root, kit, rays); buildPark(root, kit, rays); buildHouse(root, kit, rays); void crate; };

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  hero = new Hero();
  private water: Gorge | null = gorge;
  constructor() { this.group.add(this.hero.group); }
  update(p: PropPose) { (this.water ??= gorge)?.tick(p.t, SHOTS[p.id - 1].light === "golden"); this.hero.update(p); }
}
export type { V3 };
