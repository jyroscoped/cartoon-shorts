// The things that move in "They Blamed the Pigeons": the horn antenna on its turntable, a balloon satellite, the skyline it is
// pointed at, the mail van, the oven (kitchen size and universe size), the glow of the Big Bang and the old television.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad } from "../../engine/build";
import { ctex, rng, rep, planksHD } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { W, SHOTS, HILL, INSIDE, SPACE, KITCH, ROAD, LIV, CUT1, CUT11, CUT26, hornAt, heatAt, PropPose, V3, smooth, clamp01 } from "./story";
import { glow, glowPlane } from "./setlib";

const UP = V(0, 1, 0), TAU = Math.PI * 2;
export const col = (key: string, c: string, ds = false) => lam(key, () => ({ color: c, side: ds ? THREE.DoubleSide : THREE.FrontSide }));
export const plank = (c: string) => lam("pl" + c, () => ({ map: rep(planksHD(), 0.5, 0.5), color: c }));
export const rod = (b: Batch, p0: V3, p1: V3, r: number, mat: THREE.Material, m?: THREE.Matrix4, n = 10) => {
  const a = V(...p0), d = V(...p1).sub(a), len = d.length();
  b.add(new THREE.CylinderGeometry(r, r, len, n, 1).translate(0, len / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())).translate(a.x, a.y, a.z), mat, m);
};
export const build = (f: (b: Batch) => void, shadow = true) => { const b = new Batch(), g = new THREE.Group(); f(b); b.build(g, shadow); return g; };
export const bx = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mt: THREE.Material, m?: THREE.Matrix4) => b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), 0, true), mt, m);
const IN = (o: V3, d: V3): V3 => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];
export const hashN = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

/** riveted sheet metal, painted */
export const metalTex = () => ctex("sheetMetal", 1024, 1024, (g, r) => {
  g.fillStyle = "#d3dbe0"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = ["#dbe2e6", "#cbd4da", "#d6dee0", "#c4ced6"][Math.floor(r() * 4)]; g.fillRect(x * 256, y * 256, 256, 256); }
  for (let k = 0; k < 90; k++) { g.strokeStyle = r() < 0.5 ? "rgba(255,255,255,0.35)" : "rgba(110,130,150,0.22)"; g.lineWidth = 3 + r() * 9; const x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60 + r() * 160, y - 20 - r() * 50); g.stroke(); }
  for (let k = 0; k <= 4; k++) { g.fillStyle = "#7f8d99"; g.fillRect(k * 256 - 4, 0, 8, 1024); g.fillRect(0, k * 256 - 4, 1024, 8); }
  g.fillStyle = "#8795a0"; for (let k = 0; k < 4; k++) for (let j = 0; j < 16; j++) for (const d of [18, 238]) { g.beginPath(); g.arc(k * 256 + d, j * 64 + 32, 6, 0, TAU); g.fill(); g.beginPath(); g.arc(j * 64 + 32, k * 256 + d, 6, 0, TAU); g.fill(); }
});
export const metalM = (c = "#dfe6ea", ds = true) => lam("metal" + c + ds, () => ({ map: rep(metalTex(), 1, 1), color: c, side: ds ? THREE.DoubleSide : THREE.FrontSide }));

export const HC = 4.7, HM = 2.9;
/** the horn itself, mouth toward +z, turning point at its middle; small end at x = -7 */
const buildHorn = (b: Batch) => {
  const h0 = 0.45, h1 = HM, x0 = -7, x1 = 2, x2 = 7.6, out = metalM("#e6ecef"), inn = metalM("#9fb0bf"), rim = col("hornRim", "#f0c23a"), rib = col("hornRib", "#8795a4");
  const c = (x: number, h: number, sy: number, sz: number): THREE.Vector3 => V(x, h * sy, h * sz);
  for (const [a, d] of [[[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]], [[-1, 1], [1, 1]]] as const) b.add(quad(c(x0, h0, a[0], a[1]), c(x1, h1, a[0], a[1]), c(x1, h1, d[0], d[1]), c(x0, h0, d[0], d[1]), 3, 2), out);
  // the curved back that throws the waves down the horn
  const cv = (u: number): [number, number] => [x1 + (x2 - x1) * u, -h1 + 2 * h1 * u ** 1.7], N = 12;
  for (let k = 0; k < N; k++) { const [xa, za] = cv(k / N), [xb, zb] = cv((k + 1) / N); b.add(quad(V(xa, -h1, za), V(xb, -h1, zb), V(xb, h1, zb), V(xa, h1, za), 0.5, 2, k * 0.5), inn); }
  const s = new THREE.Shape(); s.moveTo(x1, -h1); for (let k = 1; k <= N; k++) s.lineTo(...cv(k / N)); s.lineTo(x1, h1); s.closePath();
  for (const y of [-h1, h1]) { const g = new THREE.ShapeGeometry(s); const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.25, uv.getY(i) * 0.25); b.add(g.rotateX(Math.PI / 2).translate(0, y, 0), inn); }
  for (const [p, q] of [[[x1, -h1, h1], [x2, -h1, h1]], [[x1, h1, h1], [x2, h1, h1]], [[x1, -h1, h1], [x1, h1, h1]], [[x2, -h1, h1], [x2, h1, h1]]] as [V3, V3][]) rod(b, p, q, 0.15, rim);
  for (const x of [-5.2, -3.4, -1.6, 0.2, 2]) { const h = h0 + (h1 - h0) * ((x - x0) / (x1 - x0)) + 0.05; for (let k = 0; k < 4; k++) { const a = [[1, 1], [1, -1], [-1, -1], [-1, 1]][k], d = [[1, -1], [-1, -1], [-1, 1], [1, 1]][k]; rod(b, [x, h * a[0], h * a[1]], [x, h * d[0], h * d[1]], 0.09, rib); } }
  for (const a of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) rod(b, [x0, h0 * a[0], h0 * a[1]], [x1, h1 * a[0], h1 * a[1]], 0.07, rib);
};
const buildBrace = (b: Batch) => { for (const s of [-1, 1]) rod(b, [-2.6, 0.3, s * 3.6], [2.1, HC, s * 3.35], 0.13, col("standY", "#e8792e")); };
const buildStand = (b: Batch) => {
  const y = col("standY", "#e8792e"), i = col("setIron", "#4a4e5a"), w = col("cabW", "#fbf3e0"), rf = col("cabR", "#d8452f"), gl = col("cabG", "#8fd0ea");
  b.add(new THREE.TorusGeometry(5.2, 0.16, 8, 60).rotateX(Math.PI / 2).translate(0, 0.28, 0), i); b.add(new THREE.CylinderGeometry(5.9, 6.1, 0.22, 48).translate(0, 0.1, 0), col("padC", "#cfc6b4"));
  for (const s of [-1, 1]) { rod(b, [2.2, 0.3, s * 3.9], [2.2, HC + 0.2, s * 3.35], 0.16, y); rod(b, [2.2, 0.5, s * 3.9], [-2.6, 0.5, s * 3.6], 0.12, y); rod(b, [-5.2, 0.3, s * 1.3], [-6.2, HC - 1.4, s * 1.1], 0.14, y); }
  rod(b, [2.2, 0.5, -3.9], [2.2, 0.5, 3.9], 0.13, y); rod(b, [-5.2, 0.5, -1.3], [-5.2, 0.5, 1.3], 0.12, y);
  bx(b, -9.6, HC - 1.4, -1.35, -6.7, HC + 1.25, 1.35, w); bx(b, -9.8, HC + 1.25, -1.55, -6.5, HC + 1.5, 1.55, rf); bx(b, -9.0, HC - 0.3, 1.33, -7.5, HC + 0.8, 1.4, gl); bx(b, -9.68, HC - 1.35, -0.5, -9.58, HC + 0.75, 0.55, rf); bx(b, -9.72, HC - 0.2, -0.3, -9.66, HC + 0.5, 0.35, gl); bx(b, -9.0, HC - 0.3, -1.4, -7.5, HC + 0.8, -1.33, gl); for (let y = 1; y < 7; y++) { const yy = HC - 1.4 + y * 0.38; bx(b, -9.62, yy, -1.37, -6.7, yy + 0.03, 1.37, col("cabL", "#cbb994")); } bx(b, -9.8, HC - 1.6, -1.6, -6.4, HC - 1.4, 2.5, y);
  for (const x of [-9.7, -6.5]) rod(b, [x, 0, 2.3], [x, HC - 1.4, 2.3], 0.1, y); for (let k = 0; k < 7; k++) rod(b, [-9.0, 0.35 + k * 0.45, 2.55], [-8.2, 0.35 + k * 0.45, 2.55], 0.045, i);
};
const wheelRing = (b: Batch) => { const y = col("standY", "#e8792e"); b.add(new THREE.TorusGeometry(HM * 1.44, 0.2, 10, 64).rotateY(Math.PI / 2).translate(1.9, 0, 0), y); };
/** a mail van, seen from the side, driving toward +x */
const buildVan = (b: Batch) => {
  const c = col("vanB", "#3f74b8"), w = col("vanW", "#fbf3e0"), g = col("vanG", "#a8dcf0"), k = col("vanK", "#2e2a36"), y = col("vanY", "#f0c23a");
  bx(b, -3.0, 0.55, -1.1, 1.3, 2.9, 1.1, c); bx(b, 1.3, 0.55, -1.05, 2.9, 1.65, 1.05, c); b.add(quad(V(1.3, 2.75, 1.02), V(1.3, 2.75, -1.02), V(2.35, 1.65, -1.02), V(2.35, 1.65, 1.02)), g);
  const s = new THREE.Shape(); s.moveTo(1.3, 1.65); s.lineTo(2.3, 1.65); s.lineTo(1.3, 2.75); s.closePath(); for (const z of [-1.04, 1.04]) b.add(new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 }).translate(0, 0, z - 0.02), g);
  bx(b, 0.2, 1.86, 1.08, 1.16, 2.66, 1.14, g); bx(b, -3.02, 1.45, -1.13, 1.32, 1.72, 1.13, w); bx(b, -3.1, 2.9, -1.2, 1.4, 3.02, 1.2, w); bx(b, 2.88, 0.9, -0.95, 3.0, 1.2, 0.95, y); bx(b, -3.15, 0.5, -1.15, 3.05, 0.66, 1.15, k);
  for (const x of [-1.9, 1.95]) for (const z of [-1.0, 1.0]) { b.add(new THREE.CylinderGeometry(0.56, 0.56, 0.3, 24).rotateX(Math.PI / 2).translate(x, 0.56, z), k); b.add(new THREE.CylinderGeometry(0.28, 0.28, 0.34, 18).rotateX(Math.PI / 2).translate(x, 0.56, z), w); }
};
/** an enamel cooker, 1.5 m wide, 1.75 m tall, front toward +z; the fire is separate */
const buildOven = (b: Batch) => {
  const e = col("ovE", "#fbf3e0"), d = col("ovD", "#3a3440"), r = col("ovR", "#d8452f"), br = col("brassK", "#e0a83a");
  bx(b, -0.8, 0.14, -0.6, 0.8, 0.36, 0.55, e); bx(b, -0.8, 1.16, -0.6, 0.8, 1.62, 0.55, e); for (const s of [-1, 1]) bx(b, s < 0 ? -0.8 : 0.62, 0.36, -0.6, s < 0 ? -0.62 : 0.8, 1.16, 0.55, e); bx(b, -0.84, 1.62, -0.62, 0.84, 1.7, 0.6, d); bx(b, -0.8, 1.7, -0.62, 0.8, 2.15, -0.5, e);
  for (const x of [-0.42, 0.42]) for (const z of [-0.28, 0.24]) b.add(new THREE.TorusGeometry(0.19, 0.035, 8, 24).rotateX(Math.PI / 2).translate(x, 1.72, z), d);
  for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.075, 0.075, 0.08, 18).rotateX(Math.PI / 2).translate(-0.54 + k * 0.36, 1.4, 0.58), r); rod(b, [-0.5, 1.22, 0.64], [0.5, 1.22, 0.64], 0.035, br);
  for (const x of [-0.62, 0.62]) for (const z of [-0.45, 0.42]) b.add(new THREE.CylinderGeometry(0.06, 0.04, 0.16, 10).translate(x, 0.07, z), br);
  for (const y of [0.62]) { for (let k = 0; k < 8; k++) rod(b, [-0.58 + k * 0.166, y, -0.4], [-0.58 + k * 0.166, y, 0.45], 0.01, br); for (const z of [-0.4, 0.02, 0.45]) rod(b, [-0.62, y, z], [0.62, y, z], 0.016, br); }
};
/** a balloon satellite: a big silver ball with seams */
const buildSat = (b: Batch) => { b.add(new THREE.SphereGeometry(2.6, 48, 32), metalM("#f4f8fa", false)); for (let k = 0; k < 4; k++) b.add(new THREE.TorusGeometry(2.61, 0.035, 6, 72).rotateY((k * Math.PI) / 4), col("hornRib", "#8795a4")); };
const skyline = (b: Batch) => {
  const r = rng(11), cs = ["#d98a5a", "#c9a06a", "#a86a5a", "#e0b47a", "#8f9ab0"], wn = col("nyG", "#fbe6a8"), st = col("nyS", "#8a6a5a");
  for (let k = 0; k < 13; k++) { const x = 2 + k * 3.5, h = [9, 14, 11, 19, 13, 24, 33, 17, 22, 12, 16, 10, 13][k], w = 1.45 + r() * 0.35, z = -60 - (k % 3) * 3.5, c = col("ny" + (k % 5), cs[k % 5]); bx(b, x - w, 0, z - 1.6, x + w, h, z + 1.6, c); if (k % 2 === 0) bx(b, x - w * 0.6, h, z - 1, x + w * 0.6, h + 2.6, z + 1, c); if (k === 6) { bx(b, x - 0.5, h + 2.6, z - 0.5, x + 0.5, h + 5.2, z + 0.5, c); b.add(new THREE.ConeGeometry(0.34, 6, 8).translate(x, h + 8.2, z), st); } if (k === 3 || k === 8) { b.add(new THREE.CylinderGeometry(0.8, 0.8, 1.5, 14).translate(x - 0.3, h + 1.5, z), st); b.add(new THREE.ConeGeometry(0.95, 0.9, 14).translate(x - 0.3, h + 2.7, z), st); }
    for (let y = 1.4; y < h - 1; y += 1.9) for (let j = -1; j <= 1; j++) if (r() > 0.18) bx(b, x + j * w * 0.58 - 0.27, y, z + 1.58, x + j * w * 0.58 + 0.27, y + 0.95, z + 1.95, wn); }
  b.add(quad(V(-30, 0.05, -44), V(90, 0.05, -44), V(90, 0.05, -58), V(-30, 0.05, -58)), col("hudson", "#4fa8c8"));
};
/** the snow on the tube: a grid of grey specks */
const snowTex = () => ctex("tvSnow", 512, 512, (g, r) => { const im = g.createImageData(512, 512); const v = new Float32Array(128 * 128); for (let i = 0; i < v.length; i++) v[i] = r(); for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) { const k = v[(y >> 2) * 128 + (x >> 2)], c = k > 0.62 ? 235 : k > 0.35 ? 120 : 28, i = (y * 512 + x) * 4; im.data[i] = c * 0.93; im.data[i + 1] = c * 0.98; im.data[i + 2] = c; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); });
const buildTV = (b: Batch) => {
  const w = plank("#b8743c"), d = col("tvD", "#3a3038"), c = col("tvC", "#f0dcb0"), br = col("brassK", "#e0a83a"); bx(b, -0.78, 0.55, -0.45, 0.78, 1.62, 0.35, w); bx(b, -0.7, 0.63, 0.33, 0.7, 1.54, 0.39, c); bx(b, -0.62, 0.7, 0.37, 0.34, 1.47, 0.41, d);
  for (const y of [1.34, 1.1]) b.add(new THREE.CylinderGeometry(0.085, 0.085, 0.07, 18).rotateX(Math.PI / 2).translate(0.53, y, 0.42), br); for (let k = 0; k < 4; k++) bx(b, 0.42, 0.72 + k * 0.06, 0.38, 0.64, 0.745 + k * 0.06, 0.42, d);
  for (const s of [-1, 1]) { rod(b, [s * 0.6, 0.56, 0.15], [s * 0.74, 0, 0.3], 0.035, d); rod(b, [s * 0.6, 0.56, -0.3], [s * 0.74, 0, -0.4], 0.035, d); rod(b, [s * 0.05, 1.62, 0], [s * 0.42, 2.25, 0], 0.014, d); b.add(new THREE.SphereGeometry(0.035, 10, 8).translate(s * 0.42, 2.25, 0), br); }
};

const buildNest = (b: Batch) => { const r = rng(4), tw = [col("twA", "#a8743c"), col("twB", "#c89a58"), col("twC", "#8a5a34")];
  for (let k = 0; k < 90; k++) { const a = r() * TAU, d = 0.62 + 0.18 * r(), y = 0.68 + 0.22 * r(), a2 = a + 0.5 + 0.5 * r(); rod(b, [d * 1.35 * Math.cos(a), y, -3.5 + d * 0.55 * Math.sin(a)], [d * 1.35 * Math.cos(a2), y + 0.1 * (r() - 0.4), -3.5 + d * 0.55 * Math.sin(a2)], 0.022, tw[k % 3], undefined, 5); } };

export class Hero {
  group = new THREE.Group();
  private horn: THREE.Group; private stand: THREE.Group; private brace = build(buildBrace); private turn = new THREE.Group(); private tip = new THREE.Group(); private sat: THREE.Group; private ny: THREE.Group; private van: THREE.Group; private oven: THREE.Group; private tv: THREE.Group;
  private fire: THREE.Mesh; private coil!: THREE.Group; private core: THREE.Mesh; private halos: THREE.Mesh[] = []; private snow: THREE.Mesh; private tvGlow: THREE.Mesh; private ovGlow: THREE.Mesh; private chair: THREE.Group; private nest: THREE.Group;
  constructor() {
    const G = this.group; this.horn = build((b) => { buildHorn(b); wheelRing(b); }); this.stand = build(buildStand); this.tip.add(this.horn); this.tip.position.y = HC; this.turn.add(this.tip, this.stand, this.brace); this.turn.rotation.order = "YXZ"; G.add(this.turn);
    this.sat = build(buildSat); this.ny = build(skyline); this.van = build(buildVan); this.oven = build(buildOven); this.tv = build(buildTV); G.add(this.sat, this.ny, this.van, this.oven, this.tv);
    this.fire = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 0.82).translate(0, 0.76, -0.45), new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color("#ff9a3a") })); this.oven.add(this.fire); this.coil = build((b) => { for (const y of [0.45, 1.07]) for (const z of [-0.3, 0.0, 0.3]) rod(b, [-0.56, y, z], [0.56, y, z], 0.028, glow("coil", "#ff5a1a", 2.2)); }); this.oven.add(this.coil); { const fm = this.fire.material, pl = (w: number, h: number, f: (g: THREE.PlaneGeometry) => THREE.BufferGeometry) => this.oven.add(new THREE.Mesh(f(new THREE.PlaneGeometry(w, h)), fm)); pl(0.96, 0.8, (g) => g.rotateY(Math.PI / 2).translate(-0.61, 0.76, 0.02)); pl(0.96, 0.8, (g) => g.rotateY(-Math.PI / 2).translate(0.61, 0.76, 0.02)); pl(1.24, 0.96, (g) => g.rotateX(-Math.PI / 2).translate(0, 0.37, 0.02)); pl(1.24, 0.96, (g) => g.rotateX(Math.PI / 2).translate(0, 1.15, 0.02)); }
    this.ovGlow = glowPlane(G, [0, 0, 0], 1, 1, false, 0.8, 0); this.core = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.35, 1.0), fog: false })); this.core.layers.set(NOINK); G.add(this.core);
    for (let k = 0; k < 3; k++) { const h = glowPlane(G, [0, 0, 0], 1, 1, false, [0.6, 0.35, 0.22][k], 0); (h.material as THREE.MeshBasicMaterial).fog = false; (h.material as THREE.MeshBasicMaterial).color.set(["#ffe0a0", "#ff9a4a", "#ff6a8a"][k]); this.halos.push(h); }
    this.snow = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7).translate(-0.14, 1.085, 0.418), new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color(1.15, 1.2, 1.3), emissiveMap: rep(snowTex(), 0.5, 0.4) })); this.tv.add(this.snow);
    this.tvGlow = glowPlane(G, [0, 0, 0], 3.2, 2.6, false, 0.35, 0); (this.tvGlow.material as THREE.MeshBasicMaterial).color.set("#a8c8ff");
    this.chair = build((b) => { const c = col("chairR", "#c8503c"), l = plank("#8a5a38"); bx(b, -0.62, 0.3, -0.45, 0.62, 0.62, 0.5, c); bx(b, -0.62, 0.55, -0.55, 0.62, 1.65, -0.3, c); for (const s of [-1, 1]) { bx(b, s < 0 ? -0.84 : 0.6, 0.25, -0.5, s < 0 ? -0.6 : 0.84, 0.92, 0.55, c); for (const z of [-0.4, 0.42]) rod(b, [s * 0.68, 0, z], [s * 0.66, 0.3, z], 0.045, l); } }); G.add(this.chair); this.nest = build(buildNest); this.nest.position.set(...INSIDE); G.add(this.nest);
  }
  update(p: PropPose) {
    const { id, f, t } = p, c = SHOTS[id - 1].crowd, h = hornAt(id, f);
    this.turn.visible = h.on; this.brace.visible = c !== "end"; this.turn.position.set(h.at[0], h.at[1], h.at[2]); this.turn.rotation.y = h.az; this.turn.scale.setScalar(h.s); this.tip.rotation.x = -h.el;
    this.nest.visible = c === "climb" || c === "nest";
    this.sat.visible = c === "sat" && f < 272; this.sat.position.set(HILL[0] - 7 + 0.42 * (f - 238), 19 + 0.05 * (f - 238), -24); this.sat.rotation.set(0.3, 0.9 * t, 0.2);
    this.ny.visible = c === "ny"; this.ny.position.set(HILL[0], 0, HILL[2]);
    this.van.visible = c === "catch" && f >= CUT11; this.van.position.set(ROAD[0] - 5.5 + 0.21 * (f - CUT11), 0.05 * Math.abs(Math.sin(f * 0.55)), ROAD[2] - 0.5); this.van.rotation.z = 0.012 * Math.sin(f * 0.8);
    // the oven: 1 in the kitchen, huge in space
    const ov = c === "oven" || c === "kitchen" || c === "cooling", k = c === "kitchen" ? 1 : 5.2, heat = heatAt(id, f), at = c === "kitchen" ? IN(KITCH, [0.35, 0, -1.9]) : IN(SPACE, c === "cooling" && f >= 1370 ? [0.8, -0.9, -18] : [0, -4.8, 0]);
    this.oven.visible = this.ovGlow.visible = ov; this.coil.visible = heat > 0.5; this.oven.position.set(...at); this.oven.scale.setScalar(k); this.oven.rotation.set(c === "kitchen" ? 0 : 0.05 * Math.sin(t), c === "kitchen" ? 0 : 0.12 * Math.sin(t * 0.8), c === "kitchen" ? 0 : 0.06 * Math.sin(t * 1.1));
    (this.fire.material as THREE.MeshLambertMaterial).emissive.setRGB(0.5 + 1.0 * heat, 0.1 + 0.52 * heat * heat, 0.05 + 0.1 * heat ** 3); this.ovGlow.position.set(at[0], at[1] + 0.76 * k, at[2] + 0.7 * k); this.ovGlow.scale.set(2.6 * k, 2.2 * k, 1); (this.ovGlow.material as THREE.MeshBasicMaterial).opacity = 0.1 + 0.16 * heat;
    // the Big Bang
    const bang = (c === "hook" && f >= CUT1) || (c === "birth" && f >= CUT26), u = bang ? smooth((f - (c === "hook" ? CUT1 : CUT26 - 6)) / 26) : 0, z = c === "birth" ? -16 : -4; this.core.visible = bang; this.core.position.set(SPACE[0], SPACE[1] + (c === "birth" ? 2.2 : 0), SPACE[2] + z); this.core.scale.setScalar(0.4 + 3.4 * u + 0.12 * Math.sin(f * 1.1));
    this.halos.forEach((m, j) => { m.visible = bang; m.position.copy(this.core.position); m.position.z += 1 + j * 0.3; const q = (5 + 13 * u) * [1, 1.5, 2.2][j]; m.scale.set(q, q, 1); });
    this.tv.visible = c === "tv" || (c === "birth" && f >= CUT26); if (c === "tv") { this.tv.position.set(...IN(LIV, [0.95, 0, -2.2])); this.tv.rotation.set(0, 0, 0); } else { this.tv.position.set(...IN(SPACE, [1.2, -1.7 + 0.08 * Math.sin(t * 2 + 1), 1.6])); this.tv.rotation.set(0, -0.35, 0); }
    const n = Math.floor(f / 2); ((this.snow.material as THREE.MeshLambertMaterial).emissiveMap as THREE.Texture).offset.set(hashN(n), hashN(n + 71)); this.tvGlow.visible = c === "tv"; this.tvGlow.position.set(...IN(LIV, [0.85, 1.2, -1.5])); (this.tvGlow.material as THREE.MeshBasicMaterial).opacity = 0.3 + 0.08 * hashN(n + 5);
    this.chair.visible = c === "tv" || c === "birth"; if (c === "tv") { this.chair.position.set(...IN(LIV, [-1.05, 0, -0.9])); this.chair.rotation.set(0, 0, 0); } else if (f < CUT26) { this.chair.position.set(...IN(LIV, [-1.05, 0, -0.9])); this.chair.rotation.set(0, 0, 0); } else { this.chair.position.set(...IN(SPACE, [-0.95, -1.7 + 0.08 * Math.sin(t * 2 + 1), 2])); this.chair.rotation.set(0, 0.25, 0); }
    void W; void clamp01;
  }
}
