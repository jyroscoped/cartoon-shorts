// The things that move in "They Pulled the Plug on a Lake": the lake's skin and its whirlpool, the rigs, barges, drums in the
// mine, the cage, the bathtub's plug, the salt slice with its growing hole, the canal and the waterfall.
// update(p) is a pure function of shot id + frame.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad } from "../../engine/build";
import { planksHD, rep, ctex } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { W, SHOTS, LAKE, MINE, CAGE, PARK, CANAL, CRATER, BATH, SALT, HOLE, DEEP, DK, LV, SH, CUT1, CUT8, CUT12, CUT12B, CUT15, CUT16, CUT20, CUT25, vortAt, vortY, rigAt, holeAt, fillAt, PropPose, V3, smooth, easeOut, clamp01 } from "./story";

const TAU = Math.PI * 2, UP = V(0, 1, 0);
export const col = (key: string, c: string, ds = false) => lam(key, () => ({ color: c, side: ds ? THREE.DoubleSide : THREE.FrontSide }));
export const post = (c: string) => lam("po" + c, () => { const m = rep(planksHD(), 0.5, 0.1); m.rotation = Math.PI / 2; m.offset.set(0, -0.012); return { map: m, color: c }; });
export const plank = (c: string) => lam("pl" + c, () => ({ map: rep(planksHD(), 0.5, 0.5), color: c }));
export const rod = (b: Batch, p0: V3, p1: V3, r: number, mat: THREE.Material, m?: THREE.Matrix4, n = 8) => {
  const a = V(...p0), d = V(...p1).sub(a), len = d.length();
  b.add(new THREE.CylinderGeometry(r, r, len, n, 1).translate(0, len / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())).translate(a.x, a.y, a.z), mat, m);
};
export const build = (f: (b: Batch) => void, shadow = true) => { const b = new Batch(), g = new THREE.Group(); f(b); b.build(g, shadow); return g; };
const IN = (o: V3, d: V3): V3 => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];
export const hashN = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const bx = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material) => b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), 0, true), m);

// ---------------- water ----------------
/** streaks that run along u: round the whirlpool, down the falls, along the canal */
const streakTex = (key: string, n: number) => ctex("streak" + key, 1024, 1024, (c, r) => {
  c.fillStyle = "#bcd6e0"; c.fillRect(0, 0, 1024, 1024); c.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const x = r() * 1024, y = r() * 1024, w = 140 + r() * 420, k = r(); c.strokeStyle = k < 0.42 ? "rgba(255,255,255,0.95)" : k < 0.7 ? "rgba(150,205,225,0.7)" : "rgba(60,120,155,0.4)"; c.lineWidth = 5 + r() * 13;
    for (const ox of [0, -1024]) for (const oy of [0, -1024, 1024]) { c.beginPath(); c.moveTo(x + ox, y + oy); c.bezierCurveTo(x + ox + w / 3, y + oy - 12, x + ox + (2 * w) / 3, y + oy + 12, x + ox + w, y + oy); c.stroke(); }
  }
});
const calmTex = () => ctex("calmLake", 1024, 1024, (c, r) => {
  c.fillStyle = "#e4eff3"; c.fillRect(0, 0, 1024, 1024); c.lineCap = "round";
  for (let i = 0; i < 90; i++) { const x = r() * 1024, y = r() * 1024, w = 40 + r() * 130; c.strokeStyle = r() < 0.4 ? "rgba(255,255,255,0.9)" : "rgba(70,130,160,0.3)"; c.lineWidth = 3 + r() * 5;
    for (const ox of [0, -1024]) for (const oy of [0, -1024]) { c.beginPath(); c.moveTo(x + ox, y + oy); c.quadraticCurveTo(x + ox + w / 2, y + oy - 10 - r() * 8, x + ox + w, y + oy); c.stroke(); } }
});
export const WATER = "#3aa0c2";
class Whirl {
  mesh: THREE.Mesh; private NA = 128; private NR = 70; private rs: number[] = []; private tex: THREE.Texture;
  constructor() {
    const { NA, NR } = this, pos: number[] = [], uv: number[] = [], cl: number[] = [], idx: number[] = [];
    for (let i = 0; i <= NR; i++) { const r = 0.02 + 150 * (i / NR) ** 2; this.rs.push(r); for (let j = 0; j <= NA; j++) { const a = (j / NA) * TAU; pos.push(r * Math.cos(a), 0, r * Math.sin(a)); uv.push((a / TAU) * 5 + 1.15 * Math.log(r + 3), 2.1 * Math.log(r + 4)); cl.push(1, 1, 1); } }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + 1, c = a + NA + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(cl, 3)); g.setIndex(idx); g.computeVertexNormals();
    this.tex = rep(streakTex("whirl", 130), 1, 1); this.mesh = new THREE.Mesh(g, lam("whirlM", () => ({ map: this.tex, color: WATER, vertexColors: true, side: THREE.DoubleSide }))); this.mesh.frustumCulled = false; this.mesh.receiveShadow = true;
  }
  set(t: number, D: number, w: number, om: number) {
    const p = this.mesh.geometry.attributes.position as THREE.BufferAttribute, c = this.mesh.geometry.attributes.color as THREE.BufferAttribute, n = this.NA + 1;
    this.rs.forEach((r, i) => { const y = vortY(r, D, w), k = 0.34 + 0.66 * clamp01((r - 1.5) / (w * 0.75)), e = D > 0.5 ? k : 1; for (let j = 0; j < n; j++) { const a = (j / this.NA) * TAU; p.setY(i * n + j, y + (D > 0.5 ? 0.35 * Math.sin(3 * a + 1.6 * Math.log(r + 3) * 2 + om * t * 3) * clamp01(r / 8) * clamp01((75 - r) / 30) : 0)); c.setXYZ(i * n + j, e, e, e); } });
    p.needsUpdate = c.needsUpdate = true; this.mesh.geometry.computeVertexNormals(); this.tex.offset.set((om * t * 5) / TAU, om * t * 0.12);
  }
}

// ---------------- the drilling rig ----------------
const TH = 24;
/** origin = the lake's surface under the derrick; deck top at DK - LV above it */
export const buildRig = (b: Batch, red = "#d8452f", main = "#f0c23a") => {
  const d = DK - LV, st = col("rigM" + main, main), rd = col("rigR" + red, red), ir = col("setIron", "#4a4e5a"), wh = col("rigW", "#f4ead2"), dk = plank("#b58a5e"), z0 = -1.4;
  bx(b, -6.5, d - 0.35, -6.5, 6.5, d, 6.5, dk); for (const z of [-6.5, 6.4]) bx(b, -6.6, d - 0.55, z, 6.6, d - 0.05, z + 0.12, rd); for (const x of [-6.6, 6.5]) bx(b, x, d - 0.55, -6.5, x + 0.12, d - 0.05, 6.5, rd);
  for (const x of [-5.4, 0, 5.4]) for (const z of [-5.4, 5.2]) rod(b, [x, -7, z], [x, d - 0.3, z], 0.32, ir, undefined, 14);
  for (const z of [-5.4, 5.2]) for (const s of [-1, 1]) { rod(b, [s * 5.4, -2, z], [0, d - 0.5, z], 0.12, ir); rod(b, [0, -2, z], [s * 5.4, d - 0.5, z], 0.12, ir); }
  // the derrick: four legs leaning in, girts and crosses
  const P = (sx: number, sz: number, u: number): V3 => { const w = 2.9 - 2.1 * u; return [sx * w, d + TH * u, z0 + sz * w]; }, N = 7, c4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const;
  for (const [x, z] of c4) rod(b, P(x, z, 0), P(x, z, 1), 0.16, st, undefined, 10);
  for (let k = 0; k <= N; k++) c4.forEach(([x, z], i) => { const [x2, z2] = c4[(i + 1) % 4], u = k / N, v = (k + 1) / N; if (k > 0) rod(b, P(x, z, u), P(x2, z2, u), 0.09, k % 2 ? rd : st); if (k < N && !(k < 2 && i === 2)) { rod(b, P(x, z, u), P(x2, z2, v), 0.06, st, undefined, 6); rod(b, P(x2, z2, u), P(x, z, v), 0.06, st, undefined, 6); } });
  bx(b, -1.2, d + TH, z0 - 1.2, 1.2, d + TH + 0.5, z0 + 1.2, rd); rod(b, [0, d + TH, z0], [0, d + TH + 3, z0], 0.07, ir); bx(b, 0.07, d + TH + 2, z0 - 0.03, 1.9, d + TH + 2.9, z0 + 0.03, rd);
  rod(b, [0, -8, 0.1], [0, d + 9, 0.1], 0.13, ir, undefined, 14); b.add(new THREE.CylinderGeometry(0.75, 0.85, 0.3, 24).translate(0, d + 0.15, 0.1), rd); b.add(new THREE.CylinderGeometry(0.34, 0.34, 0.6, 18).translate(0, d + 0.5, 0.1), st); rod(b, [0, d + 9, 0.1], [0, d + TH, z0], 0.05, ir);
  // doghouse, tanks, rails on three sides
  bx(b, -6.1, d, -5.9, -3.4, d + 2.5, -3.2, wh); bx(b, -6.3, d + 2.5, -6.1, -3.2, d + 2.75, -3.0, rd); bx(b, -5.5, d + 1.1, -3.2, -4.1, d + 2.0, -3.14, col("winB", "#8fcfe8"));
  for (const [x, z] of [[4.9, -4.9], [4.9, -2.9]]) { b.add(new THREE.CylinderGeometry(0.85, 0.85, 1.9, 22).translate(x, d + 0.95, z), col("tankT", "#3f9a8a")); b.add(new THREE.TorusGeometry(0.86, 0.05, 6, 24).rotateX(Math.PI / 2).translate(x, d + 1.5, z), wh); }
  for (let k = 0; k <= 8; k++) { const q = -6.3 + k * 1.575; rod(b, [q, d, -6.3], [q, d + 1, -6.3], 0.04, st, undefined, 6); for (const s of [-1, 1]) rod(b, [s * 6.3, d, q], [s * 6.3, d + 1, q], 0.04, st, undefined, 6); }
  rod(b, [-6.3, d + 1, -6.3], [6.3, d + 1, -6.3], 0.05, st); for (const s of [-1, 1]) rod(b, [s * 6.3, d + 1, -6.3], [s * 6.3, d + 1, 6.3], 0.05, st);
};
const buildBarge = (b: Batch, c: string) => {
  const s = new THREE.Shape(); s.moveTo(-4.3, 1.2); s.lineTo(-3.6, -0.5); s.lineTo(3.6, -0.5); s.lineTo(4.3, 1.2); s.closePath(); b.add(new THREE.ExtrudeGeometry(s, { depth: 3.2, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 1 }).translate(0, 0, -1.6), col("bg" + c, c));
  const rim = col("bgRim", "#f4ead2"), dk = col("bgIn", "#5a4a44"); bx(b, -3.5, 1.15, -1.25, 3.5, 1.3, 1.25, dk); for (const z of [-1.45, 1.3]) bx(b, -3.9, 1.2, z, 3.9, 1.55, z + 0.15, rim); for (const x of [-3.9, 3.75]) bx(b, x, 1.2, -1.45, x + 0.15, 1.55, 1.45, rim);
  for (let k = 0; k < 4; k++) b.add(new THREE.SphereGeometry(0.85, 14, 8, 0, TAU, 0, Math.PI / 2).scale(1, 0.75, 1.15).translate(-2.5 + k * 1.66, 1.25, 0), col("bgLoad", "#d8b078"));
};
const buildDrum = (b: Batch, c: string) => { const m = col("dr" + c, c), r = col("drRim", "#f4ead2"); b.add(new THREE.CylinderGeometry(0.36, 0.36, 1.05, 24), m); for (const y of [-0.5, -0.18, 0.18, 0.5]) b.add(new THREE.TorusGeometry(0.365, 0.03, 8, 26).rotateX(Math.PI / 2).translate(0, y, 0), y * y < 0.1 ? m : r); b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 12).translate(0.16, 0.54, 0), r); };
export const buildCar = (b: Batch, c: string, m?: THREE.Matrix4) => {
  const p = col("car" + c, c), g = col("carG", "#a8dcf0"), k = col("tyre", "#2e2c34"), w = col("hub", "#e8e4dc"); b.add(boxGeo(V(-2.1, 0.35, -0.85), V(2.1, 0.95, 0.85), 0, true), p, m); const s = new THREE.Shape(); s.moveTo(-1.35, 0.9); s.lineTo(-0.95, 1.5); s.lineTo(0.55, 1.5); s.lineTo(1.1, 0.9); s.closePath(); b.add(new THREE.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }).translate(0, 0, -0.75), g, m); b.add(boxGeo(V(-0.95, 1.48, -0.76), V(0.55, 1.6, 0.76)), p, m);
  for (const x of [-1.3, 1.3]) for (const z of [-0.88, 0.88]) { b.add(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 20).rotateX(Math.PI / 2).translate(x, 0.38, z), k, m); b.add(new THREE.CylinderGeometry(0.18, 0.18, 0.27, 14).rotateX(Math.PI / 2).translate(x, 0.38, z), w, m); } for (const z of [-0.6, 0.6]) b.add(boxGeo(V(2.08, 0.6, z - 0.16), V(2.16, 0.82, z + 0.16)), col("lampY", "#ffe9a0"), m);
};
/** a shrimp boat, bow toward +x */
export const buildBoat = (b: Batch) => {
  const s = new THREE.Shape(); s.moveTo(-3.6, 1.5); s.lineTo(-3.4, -0.3); s.lineTo(2.2, -0.3); s.quadraticCurveTo(3.6, 0.4, 4.6, 2.2); s.lineTo(2.6, 1.55); s.closePath(); b.add(new THREE.ExtrudeGeometry(s, { depth: 2.0, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.16, bevelSegments: 3 }).translate(0, 0, -1.0), col("boatW", "#3f8fb8"));
  bx(b, -3.5, 0.55, -1.3, 3.0, 0.8, 1.3, col("boatR", "#d8452f")); bx(b, 0.0, 1.5, -0.85, 2.0, 3.2, 0.85, col("boatC", "#3f9a8a")); bx(b, -0.25, 3.2, -1.05, 2.25, 3.42, 1.05, col("boatR", "#d8452f")); bx(b, 0.3, 2.2, 0.85, 1.7, 2.95, 0.9, col("winB", "#8fcfe8")); rod(b, [-0.4, 1.5, 0], [-0.4, 6.2, 0], 0.08, post("#a8683c")); for (const q of [-1, 1]) rod(b, [-0.4, 2.2, 0], [-1.4, 5.6, q * 3.0], 0.06, post("#a8683c"));
};
const jag = (k: number) => 0.16 * (hashN(k * 3.7) - 0.5) * 2;
/** one side of a layer: from x = s*0 out to s*16, its inner edge rough */
const layer = (b: Batch, s: number, y0: number, y1: number, m: THREE.Material, seed: number) => { const q = new THREE.Shape(), n = Math.max(3, Math.round((y1 - y0) / 0.55)); q.moveTo(s * 16, y0); q.lineTo(s * 16, y1); for (let k = n; k >= 0; k--) q.lineTo(s * (0.02 + (k > 0 && k < n ? Math.abs(jag(k + seed)) * 1.6 : 0)), y0 + ((y1 - y0) * k) / n); q.closePath(); b.add(new THREE.ExtrudeGeometry(q, { depth: 2.2, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }).translate(0, 0, -2.2), m); };
export const LAY = { lake: 6.5, mud: 5.1, salt: 2.5, roof: -2.3, floor: -5.9 };
const saltTex = () => ctex("saltFace", 1024, 1024, (c, r) => { c.fillStyle = "#f4f0ec"; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 150; i++) { const x = r() * 1024, y = r() * 1024, s = 16 + r() * 54; c.fillStyle = r() < 0.5 ? "rgba(190,200,222,0.34)" : "rgba(255,255,255,0.9)"; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.8, y); c.lineTo(x + s * 0.1, y + s * 0.7); c.lineTo(x - s * 0.7, y + s * 0.15); c.closePath(); c.fill(); } for (let i = 0; i < 9; i++) { c.strokeStyle = "rgba(170,164,190,0.38)"; c.lineWidth = 5 + r() * 6; const y = r() * 1024; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(300, y + 40, 700, y - 50, 1024, y); c.stroke(); } });
export const saltM = (t = 0.25) => lam("saltM" + t, () => ({ map: rep(saltTex(), t, t), color: "#f6ead8" }));
const mudTex = () => ctex("mudFace", 1024, 1024, (c, r) => { c.fillStyle = "#c49468"; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 130; i++) { const s = 10 + r() * 34; c.fillStyle = r() < 0.5 ? "rgba(120,76,48,0.32)" : "rgba(240,206,160,0.4)"; c.beginPath(); c.ellipse(r() * 1024, r() * 1024, s * 1.5, s, r() * 3, 0, TAU); c.fill(); } });
export const mudM = (t = 0.25, c = "#e8b888") => lam("mudM" + t + c, () => ({ map: rep(mudTex(), t, t), color: c }));
const clear = (c: string, o: number) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide }); return m; };

const BARGE = ["#c8503c", "#3f74b8", "#e0883a", "#5f9a5a"];
/** where the nine barges come up, and when */
export const POPS: [number, number, number][] = [[0, 30, 1668], [-8, 17, 1677], [8, 19, 1686], [-3, 6, 1694], [11, 2, 1701], [-13, 0, 1708], [3, -10, 1714], [-9, -20, 1719], [14, -22, 1723]];
export const popY = (f: number, f0: number) => { const u = (f - f0) / 9; return u <= 0 ? -9 : u < 1 ? -7 + 11.5 * Math.sin((u * Math.PI) / 2) : 4.5 * Math.exp(-(f - f0 - 9) / 9) * Math.cos((f - f0 - 9) * 0.3); };

/** the sea coming up the canal: a breaker that curls over toward -x, higher in the middle, white along its lip */
const buildBore = () => {
  const P: [number, number][] = [[-5.2, -0.1], [-3.4, 0.1], [-1.9, 0.6], [-0.9, 1.5], [-0.6, 2.5], [-1.0, 3.3], [-1.9, 3.7], [-2.9, 3.5], [-3.5, 2.8], [-3.55, 2.45], [-3.3, 3.3], [-2.5, 4.1], [-1.2, 4.4], [0.6, 4.0], [3, 2.7], [6, 1.9], [60, 1.7]], N = 24, hz = (z: number) => (0.8 + 0.2 * Math.cos(z * 0.36) + 0.07 * Math.sin(z * 1.9 + 1)) * (1 - 0.55 * Math.abs(z / 4.9) ** 5), dx = (z: number) => 0.09 * z * z * 0.5 + 0.3 * Math.sin(z * 1.3);
  const at = (i: number, z: number): [number, number] => [P[i][0] * (i < 15 ? 0.85 + 0.15 * hz(z) : 1) + (i < 15 ? dx(z) : 0), -0.68 + P[i][1] * hz(z)];
  const strip = (a: number, c: number, grow = 0) => { const ps: number[] = [], uv: number[] = [], ix: number[] = []; for (let i = a; i <= c; i++) for (let j = 0; j <= N; j++) { const z = -4.9 + (9.8 * j) / N, [x, y] = at(i, z); ps.push(x - grow, y + grow * 0.6, z); uv.push(Math.min(i, 17) * 0.16, j / N * 1.2); } for (let i = 0; i < c - a; i++) for (let j = 0; j < N; j++) { const p = i * (N + 1) + j, q = p + N + 1; ix.push(p, q, p + 1, p + 1, q, q + 1); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const g = new THREE.Group(), m = lam("boreM", () => ({ map: rep(streakTex("bore", 110), 1, 1), color: "#58bcd0", emissive: new THREE.Color("#1f6a80").multiplyScalar(0.55), side: THREE.DoubleSide })), w = lam("foamW", () => ({ color: "#fbfdfb", emissive: new THREE.Color("#9fb4c4").multiplyScalar(0.5), side: THREE.DoubleSide }));
  g.add(new THREE.Mesh(strip(0, 16), m), new THREE.Mesh(strip(8, 10, 0.07), w)); const b = new Batch();
  for (let k = 0; k < 26; k++) { const z = -4.7 + 9.4 * hashN(k + 3), [x, y] = at(9, z), r = 0.14 + 0.34 * hashN(k + 20) ** 2; b.add(new THREE.IcosahedronGeometry(r, 2).translate(x - 0.1 + 0.3 * hashN(k + 50), y + 0.05 + 0.5 * hashN(k + 31) - r * 0.4, z), w); }
  for (let k = 0; k < 22; k++) { const z = -4.7 + 9.4 * hashN(k + 103), [x] = at(0, z), r = 0.2 + 0.5 * hashN(k + 120) ** 2; b.add(new THREE.IcosahedronGeometry(r, 2).scale(1.5, 0.6, 1).translate(x + 1.5 * hashN(k + 150) - 0.5, -0.6, z), w); }
  b.build(g, true); return g;
};

export class Hero {
  group = new THREE.Group(); private whirl = new Whirl(); private calm: THREE.Mesh; private rig: THREE.Group; private rig2: THREE.Group; private barges: THREE.Group[] = []; private drums: THREE.Group[] = []; private jetty: THREE.Group; private mineW: THREE.Mesh; private cage: THREE.Group; private beacon: THREE.Mesh; private slabs: { g: THREE.Group; x: number; z: number }[] = []; private parkW: THREE.Mesh;
  private plug: THREE.Group; private L: THREE.Group; private Rt: THREE.Group; private LS: THREE.Group; private RS: THREE.Group; private column: THREE.Mesh; private room: THREE.Mesh; private lake: THREE.Mesh; private mini: THREE.Group; private pipe: THREE.Group; private colT: THREE.Texture;
  private canal: THREE.Mesh; private canT: THREE.Texture; private boat: THREE.Group; private bore: THREE.Group; private fallM: THREE.Mesh; private fallT: THREE.Texture; private block: THREE.Group; private drain: THREE.Mesh; private bathDrill: THREE.Group; private tank: THREE.Group;
  constructor() {
    const G = this.group, add = (g: THREE.Object3D, o: V3) => { g.position.set(...o); G.add(g); return g; };
    add(this.whirl.mesh, LAKE);
    this.calm = new THREE.Mesh(quad(V(-170, 0, 130), V(170, 0, 130), V(170, 0, -170), V(-170, 0, -170), 340 / 17, 300 / 17), lam("calmM", () => ({ map: rep(calmTex(), 1, 1), color: "#3f9cbc" }))); this.calm.receiveShadow = true; add(this.calm, [0, LV, 0]);
    this.rig = build((b) => buildRig(b)); add(this.rig, [0, LV, 0]); this.rig2 = build((b) => buildRig(b, "#f4ead2", "#3f74b8")); this.rig2.scale.setScalar(0.62); G.add(this.rig2);
    for (let k = 0; k < 11; k++) { const g = build((b) => buildBarge(b, BARGE[k % 4])); G.add(g); this.barges.push(g); }
    for (let k = 0; k < 9; k++) { const g = build((b) => buildDrum(b, ["#d8452f", "#e0a83a", "#3f74b8"][k % 3])); G.add(g); this.drums.push(g); }
    this.jetty = build((b) => { bx(b, -1.7, -0.14, 46, 1.7, 0.02, 63, plank("#c8935c")); for (let k = 0; k < 6; k++) for (const s of [-1, 1]) rod(b, [s * 1.6, -4, 47 + k * 3], [s * 1.6, 0.55, 47 + k * 3], 0.14, post("#8a5230")); }); G.add(this.jetty);
    this.mineW = new THREE.Mesh(quad(V(-5, 0, 12), V(5, 0, 12), V(5, 0, -70), V(-5, 0, -70), 2, 16), lam("mineWat", () => ({ map: rep(calmTex(), 1, 1), color: "#3f8aa4" }))); add(this.mineW, MINE);
    this.beacon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 12), lam("glowbeacon", () => ({ color: "#000000", emissive: new THREE.Color("#ff4a30").multiplyScalar(2.2) }))); add(this.beacon, IN(MINE, [-2.0, 2.75, 0.55]));
    this.cage = build((b) => { const y = col("cageY", "#f0c23a"), i = col("setIron", "#4a4e5a"); bx(b, -1.5, -0.14, -1.2, 1.5, 0, 0.9, plank("#a87a50")); bx(b, -1.5, 2.55, -1.2, 1.5, 2.8, 0.9, y); for (const x of [-1.46, 1.46]) for (const z of [-1.15, 0.85]) bx(b, x - 0.06, 0, z - 0.06, x + 0.06, 2.6, z + 0.06, y); for (const s of [-1, 1]) { rod(b, [s * 1.46, 1.0, -1.15], [s * 1.46, 1.0, 0.85], 0.04, y); rod(b, [s * 1.3, 2.8, 0], [0, 4.0, 0], 0.05, i); } for (let k = 0; k < 9; k++) rod(b, [-1.4 + k * 0.35, 0, -1.15], [-1.4 + k * 0.35, 2.55, -1.15], 0.025, i, undefined, 6); rod(b, [0, 4, 0], [0, 9, 0], 0.06, i); }); add(this.cage, CAGE);
    const tar = lam("tarM", () => ({ color: "#8b8f9e" })), line = col("lineW", "#f6f0e0"), cc = ["#d8452f", "#3f9a8a", "#f0c23a", "#8a5a9a", "#3f74b8", "#e0883a"];
    for (let k = 0; k < 12; k++) { const x = (k % 4) * 4.9 - 5.2, z = Math.floor(k / 4) * 5.0 - 4.6, g = build((b) => { bx(b, -2.4, -0.7, -2.45, 2.4, 0, 2.45, tar); b.add(boxGeo(V(-2.3, 0, -2.3), V(2.3, 0.012, -2.14)), line); if (k % 5 !== 3) buildCar(b, cc[k % 6], new THREE.Matrix4().makeRotationY(k % 2 ? 0.05 : Math.PI - 0.04)); }); G.add(g); this.slabs.push({ g, x, z }); }
    this.parkW = new THREE.Mesh(new THREE.CircleGeometry(9, 64).rotateX(-Math.PI / 2), lam("spinDisc", () => ({ map: discTex(), color: "#8ac4d8" }))); add(this.parkW, IN(PARK, [4.5, -2.0, 1]));
    // the bathtub's plug of salt, on its chain
    this.plug = build((b) => { b.add(new THREE.CylinderGeometry(0.5, 0.36, 0.5, 9).translate(0, 0.02, 0), saltM(1)); for (let k = 0; k < 7; k++) b.add(new THREE.OctahedronGeometry(0.13 + 0.06 * hashN(k), 0).rotateY(k).translate(0.33 * Math.cos(k * 0.9), 0.3, 0.33 * Math.sin(k * 0.9)), saltM(1)); b.add(new THREE.TorusGeometry(0.13, 0.035, 8, 20).translate(0, 0.5, 0), col("brassK", "#e0a83a")); for (let k = 0; k < 16; k++) b.add(new THREE.TorusGeometry(0.07, 0.034, 8, 14).scale(1, 1.45, 1).rotateY(k % 2 ? 1.57 : 0).translate(0.12 * k * 0.9, 0.66 + 0.155 * k, -0.02 * k), col("chainS", "#c8d2de")); }); add(this.plug, IN(BATH, [0, 1.02, 0.35]));
    this.bathDrill = build((b) => { rod(b, [0, 0.35, 0], [0, 7, 0], 0.09, col("setIron", "#4a4e5a"), undefined, 14); b.add(new THREE.ConeGeometry(0.2, 0.42, 7).rotateX(Math.PI).translate(0, 0.2, 0), col("rigM#f0c23a", "#f0c23a")); }); G.add(this.bathDrill);
    // the slice through the ground
    const half = (s: number, salt: boolean) => build((b) => salt ? layer(b, s, LAY.roof, LAY.salt, saltM(), 5 * s) : layer(b, s, LAY.salt, LAY.mud, mudM(), 9 * s)); this.L = half(-1, false); this.Rt = half(1, false); this.LS = half(-1, true); this.RS = half(1, true); for (const g of [this.L, this.Rt, this.LS, this.RS]) add(g, SALT);
    this.colT = rep(streakTex("col", 90), 1, 1); this.colT.rotation = Math.PI / 2; const wm = lam("colM", () => ({ map: this.colT, color: "#49a8cc" }));
    this.column = new THREE.Mesh(new THREE.PlaneGeometry(1, LAY.mud - LAY.floor + 0.9, 1, 1), wm); G.add(this.column);
    this.room = new THREE.Mesh(boxGeo(V(-16, 0, -2.1), V(16, 1, -0.35)), lam("roomW", () => ({ color: "#3f9cc0" }))); G.add(this.room); this.lake = new THREE.Mesh(boxGeo(V(-16, 0, -2.2), V(16, 1, 0)), lam("roomW", () => ({ color: "#3f9cc0" }))); G.add(this.lake);
    this.mini = build((b) => buildRig(b)); this.mini.scale.setScalar(0.12); add(this.mini, IN(SALT, [0, LAY.lake, -1.0])); this.pipe = build((b) => { rod(b, [0, 0.25, 0], [0, 14, 0], 0.07, col("setIron", "#4a4e5a"), undefined, 12); b.add(new THREE.ConeGeometry(0.19, 0.42, 7).rotateX(Math.PI).translate(0, 0.16, 0), col("rigM#f0c23a", "#f0c23a")); }); G.add(this.pipe);
    // canal
    this.canT = rep(streakTex("can", 90), 1, 1); this.canal = new THREE.Mesh(quad(V(-120, 0, 4.6), V(120, 0, 4.6), V(120, 0, -4.6), V(-120, 0, -4.6), 15, 1), lam("canM", () => ({ map: this.canT, color: "#4a90a4" }))); this.canal.receiveShadow = true; add(this.canal, IN(CANAL, [0, -0.75, 0]));
    this.boat = build(buildBoat); G.add(this.boat);
    this.bore = buildBore(); G.add(this.bore);
    // the waterfall and the tower block it is measured against
    this.fallT = rep(streakTex("fall", 110), 1, 1); this.fallT.rotation = Math.PI / 2; const pts = [[-78, -0.6], [-60, -1.0], [-58.2, -2.2], [-57, -6], [-55, -14], [-52.4, -25], [-50.2, -36], [-49, -46]], fb = new THREE.BufferGeometry(), ps: number[] = [], uv: number[] = [], ix: number[] = []; pts.forEach(([z, y], i) => { for (let j = 0; j <= 10; j++) { const x = (j / 10 - 0.5) * (9.5 + 0.06 * Math.abs(y)), bul = 0.9 * Math.cos((j / 10 - 0.5) * Math.PI); ps.push(x, y, z + (i > 1 ? bul : 0)); uv.push(j / 6, i * 0.35); } if (i) for (let j = 0; j < 10; j++) { const a = (i - 1) * 11 + j, c = a + 11; ix.push(a, c, a + 1, a + 1, c, c + 1); } }); fb.setAttribute("position", new THREE.Float32BufferAttribute(ps, 3)); fb.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); fb.setIndex(ix); fb.computeVertexNormals();
    this.fallM = new THREE.Mesh(fb, lam("fallM", () => ({ map: this.fallT, color: "#bfe4ee", side: THREE.DoubleSide }))); add(this.fallM, IN(CRATER, [6, 0, 0])); { const pl = build((b) => { b.add(new THREE.CylinderGeometry(1, 1, 0.5, 48).scale(10.5, 1, 8).translate(0.3, -44.0, -46.5), col("poolR", "#e8f6fa")); b.add(new THREE.CylinderGeometry(1, 1, 0.5, 48).scale(9.6, 1, 7.2).translate(0.3, -43.9, -46.5), col("poolW", "#49a8c8")); }); this.fallM.add(pl); }
    this.block = build((b) => { const wl = col("blkW", "#e88a5a"), fl = col("blkF", "#fbf0d8"), wn = col("blkG", "#8fcfe8"); bx(b, -5, 0, -4, 5, 45, 4, wl); for (let k = 0; k <= 15; k++) bx(b, -5.25, k * 3 - 0.14, -4.3, 5.35, k * 3 + 0.2, 4.7, fl); for (let k = 0; k < 15; k++) for (let j = 0; j < 4; j++) { const x = -3.7 + j * 2.47; bx(b, x - 0.75, k * 3 + 0.75, 4.0, x + 0.75, k * 3 + 2.4, 4.3, wn); } for (let k = 0; k < 15; k++) for (let j = 0; j < 3; j++) bx(b, 4.98, k * 3 + 0.75, -2.9 + j * 2.1, 5.25, k * 3 + 2.4, -1.6 + j * 2.1, wn); bx(b, -2, 45, -2, 2, 47, 1.5, fl); }); G.add(this.block);
    this.drain = new THREE.Mesh(new THREE.CircleGeometry(2.3, 64).rotateX(-Math.PI / 2), lam("spinDisc2", () => ({ map: discTex(true), color: "#8ac4d8", transparent: true, depthWrite: false }))); add(this.drain, [0.3, LV + 0.03, 57.6]);
    // eleven feet of water, cut open
    this.tank = new THREE.Group(); for (const [z, o] of [[1.35, 0.2]] as const) { const m = new THREE.Mesh(new THREE.PlaneGeometry(20, 3.35).translate(0, 1.675, z), clear("#3fa8d0", o)); m.layers.set(NOINK); m.renderOrder = 6; this.tank.add(m); } const sf = new THREE.Mesh(new THREE.PlaneGeometry(20, 4.36).rotateX(-Math.PI / 2).translate(0, 3.35, -0.82), clear("#d8f4fa", 0.14)); sf.layers.set(NOINK); sf.renderOrder = 7; this.tank.add(sf); const ln = new THREE.Mesh(new THREE.PlaneGeometry(20, 0.05).translate(0, 3.35, 1.36), new THREE.MeshBasicMaterial({ color: "#f4fdff" })); ln.layers.set(NOINK); this.tank.add(ln); add(this.tank, DEEP);
  }
  /** something afloat in the whirlpool: circling in, tipped toward the middle */
  private ride(g: THREE.Object3D, r: number, a: number, v: { D: number; w: number }, sink = 0, s = 1) { const e = 0.5, sl = Math.atan((vortY(r + e, v.D, v.w) - vortY(r - e, v.D, v.w)) / (2 * e)); g.visible = true; g.rotation.set(0, 0, 0); g.position.set(r * Math.cos(a), vortY(r, v.D, v.w) + 0.4 - sink, r * Math.sin(a)); g.rotation.order = "YXZ"; g.rotation.y = -a + Math.PI / 2; g.rotation.x = -sl * 0.85; g.scale.setScalar(s); }
  update(p: PropPose) {
    const { id, f, t } = p, c = SHOTS[id - 1].crowd, v = vortAt(id, f), swirl = v.D > 0.05;
    const onLake = ["hook", "oops", "calm", "drill", "lean", "run", "puzzled", "spin", "swallow", "cheer", "full", "pop", "probe", "ending"].includes(c);
    this.whirl.mesh.visible = onLake && swirl; if (this.whirl.mesh.visible) this.whirl.set(t, v.D, v.w, v.om); this.calm.visible = onLake && !swirl; const ct = (this.calm.material as THREE.MeshLambertMaterial).map!; ct.offset.set(0.012 * t, 0.006 * Math.sin(t));
    const R = rigAt(id, f); this.rig.visible = R.on; this.rig.position.set(0, LV - R.sink + (swirl ? 3 : 0), 0); this.rig.rotation.set(R.lean * 0.25, swirl ? 0.5 * (t - CUT1 / 30) : 0, -R.lean);
    this.rig2.visible = false; if (c === "swallow" && f < CUT12) { const u = smooth((f - 833) / 36), r = 17 - 13 * u, a = 0.6 + 1.7 * (f - 833) / 36; this.ride(this.rig2, r, a, v, 15 * smooth((f - W.second + 2) / 22) ** 1.3, 0.62); this.rig2.rotation.x *= 0.5; }
    this.barges.forEach((g, k) => { g.visible = false; if (c === "hook" && f >= CUT1 && k < 4) this.ride(g, 15 + k * 4.2, k * 1.7 + 0.5 + 0.045 * (f - CUT1), v); else if (c === "spin" && k < 6) this.ride(g, 20 + (k % 3) * 6.5 - 0.1 * (f - 787), k * 1.05 + 0.03 * (f - 787), v.D > 0.1 ? v : { D: 0, w: 10 }); else if (c === "swallow" && f < CUT12B && (f < CUT12 || k < 8)) { const late = f >= CUT12, r0 = late ? 10 + k * 2.7 : 20 + (k % 4) * 4.5, r = Math.max(1.5, r0 - (late ? 0.42 * (f - CUT12) : 0.1 * (f - 833))); this.ride(g, r, k * (late ? 2.1 : 0.6) + (late ? 1.0 : 0) + (f - 833) * (0.03 + 0.25 / r), v, r < 5 ? (5 - r) * 2.2 : 0); } else if (c === "pop" && k < 9) { const [x, z, f0] = POPS[k], y = popY(f, f0), e = Math.exp(-Math.max(0, f - f0) / 11); g.visible = f >= f0; g.position.set(x, LV + 0.45 + y, z); g.scale.setScalar(1); g.rotation.order = "XYZ"; g.rotation.set(0.5 * e * Math.sin(f * 0.25 + k), k * 0.8 - 0.4, 0.75 * e * (k % 2 ? 1 : -1)); } });
    const inMine = c === "mine" || c === "drums" || c === "alarm"; this.drums.forEach((g, k) => { g.visible = (c === "drums" || (c === "alarm" && f < 740)); if (!g.visible) return; const go = c === "drums" ? f - 600 : 80 + (f - 680), x = [-1.1, 1.2, 0.2, 1.9, -1.9, 0.9, -0.5, 2.1, -1.5][k], z = Math.min(k % 2 ? -1.1 : -1.8, -6.5 - k * 2.1 + 0.07 * go), wb = Math.sin(t * 2.3 + k * 1.7); g.position.set(MINE[0] + x, 0.34 + 0.07 * wb, MINE[2] + z); g.rotation.set(k % 3 === 0 ? 0.18 * wb : 1.35, k * 0.9 + 0.3 * t, k % 3 === 0 ? 0.2 : Math.PI / 2 + 0.15 * wb); });
    this.mineW.visible = inMine && f >= 600; this.mineW.position.y = 0.03 + 0.2 * smooth((f - 600) / 60); (this.mineW.material as THREE.MeshLambertMaterial).map!.offset.set(0, -0.25 * t); this.beacon.visible = c === "alarm" && f < 709 && f >= W.raised && Math.floor(f / 4) % 2 === 0; this.cage.visible = c === "alarm"; this.cage.position.y = CAGE[1] + 0.02 * Math.sin(f * 0.9);
    const park = c === "swallow" && f >= CUT12B - 2; for (const [k, s] of this.slabs.entries()) { const st = 894 + Math.max(0, (9.5 - s.x) * 0.85) + 3 * hashN(k), u = smooth((f - st + 5) / 30), q = s.x > -4; s.g.visible = park && (!q || u < 0.995); s.g.position.set(PARK[0] + s.x + (q ? 1.6 * u : 0), -5.2 * (q ? u * u : 0), PARK[2] + s.z); s.g.rotation.set((hashN(k + 5) - 0.5) * 0.5 * (q ? u : 0), 0, q ? -0.85 * u : 0); } this.parkW.visible = park; this.parkW.rotation.y = -1.9 * t;
    this.jetty.visible = c === "calm" || c === "lean" || c === "run" || c === "full"; 
    // bath
    const bath = c === "bath"; this.plug.visible = bath; this.plug.position.y = 1.02 + 0.03 * Math.sin(t * 5) * (f > W.plug2 ? 1 : 0); this.bathDrill.visible = bath && f >= CUT15; this.bathDrill.position.set(BATH[0] - 0.14, 1.75 + 1.6 * (1 - smooth((f - CUT15) / 18)) + 0.03 * Math.sin(f * 1.9), BATH[2] + 0.42); this.bathDrill.rotation.y = f * 0.7;
    // slice
    const sl = (c === "hole" && f < CUT16) || c === "dissolve" || c === "loop", h = holeAt(f), lev = 0.06 + 0.9 * fillAt(f); for (const g of [this.L, this.Rt, this.LS, this.RS, this.column, this.room, this.lake, this.mini, this.pipe]) g.visible = sl;
    if (sl) { this.L.position.x = SALT[0] - h * 0.75; this.Rt.position.x = SALT[0] + h * 0.75; this.LS.position.x = SALT[0] - h; this.RS.position.x = SALT[0] + h; const RH = LAY.roof - LAY.floor; this.column.visible = f >= W.hole; this.column.scale.x = 2 * h + 0.7; this.column.position.set(SALT[0], (LAY.mud + LAY.floor) / 2 + 0.3, SALT[2] - 1.15); this.colT.offset.set(1.5 * t, 0); this.room.visible = f >= 1162; this.room.scale.y = RH * lev * 0.96; this.room.position.set(SALT[0], LAY.floor, SALT[2]); const lk = LAY.lake - 1.0 * smooth((f - 1200) / 150); this.lake.scale.y = lk - LAY.mud; this.lake.position.set(SALT[0], LAY.mud, SALT[2]); this.mini.visible = this.pipe.visible = c === "hole"; this.pipe.position.set(SALT[0], LAY.mud - 0.2 + (LAY.roof - 1.1 - LAY.mud) * smooth((f - 1086) / 29), SALT[2] - 0.45); this.pipe.rotation.y = f * 0.8; }
    // canal
    const can = c === "canal"; this.canal.visible = can; this.boat.visible = can && f < CUT20; this.canT.offset.set(0.42 * t, 0); this.boat.position.set(CANAL[0] + 7 - 0.2 * (f - 1400), -0.55 + 0.1 * Math.sin(t * 4), CANAL[2]); this.boat.rotation.set(0.05 * Math.sin(t * 3), 0, 0.06 * Math.sin(t * 3.7)); this.bore.visible = can && f >= CUT20; this.bore.position.set(CANAL[0] + 15 - 1.35 * (f - CUT20), -0.1 + 0.05 * Math.sin(f), CANAL[2]);
    const fall = c === "fall"; this.fallM.visible = fall; this.fallT.offset.set(1.6 * t, 0); this.block.visible = fall && f >= W.fifteen - 8; const up = easeOut((f - W.fifteen + 8) / 16); this.block.position.set(CRATER[0] - 8.5, -46 - 46 * (1 - up), CRATER[2] - 44); this.block.scale.y = 1 + 0.05 * Math.sin(clamp01((f - W.fifteen + 2) / 12) * Math.PI);
    this.drain.visible = c === "ending"; this.drain.rotation.y = -4.2 * t; this.tank.visible = c === "calm";
    void MINE; void HOLE; void CUT8; void CUT25; void SH;
  }
}
/** a painted little whirlpool seen from above */
function discTex(fade = false) { return ctex("spinDisc" + fade, 1024, 1024, (c, r) => { const g = c.createRadialGradient(512, 512, 20, 512, 512, 512); g.addColorStop(0, "#0e3346"); g.addColorStop(0.16, "#1c5a78"); g.addColorStop(0.5, "#5fb0cc"); g.addColorStop(1, "#8fd0e2"); c.fillStyle = g; c.fillRect(0, 0, 1024, 1024); c.lineCap = "round"; for (let i = 0; i < 46; i++) { const a0 = r() * TAU, r0 = 70 + r() * 430; c.strokeStyle = r() < 0.6 ? "rgba(255,255,255,0.92)" : "rgba(20,70,100,0.45)"; c.lineWidth = 5 + r() * 9; c.beginPath(); for (let k = 0; k <= 14; k++) { const a = a0 + k * 0.085, q = r0 * (1 - 0.018 * k); c.lineTo(512 + q * Math.cos(a), 512 + q * Math.sin(a)); } c.stroke(); } if (fade) { c.globalCompositeOperation = "destination-in"; const m = c.createRadialGradient(512, 512, 250, 512, 512, 505); m.addColorStop(0, "rgba(0,0,0,1)"); m.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = m; c.fillRect(0, 0, 1024, 1024); } }); }
