// The things that move in "The Cat That Lit Up the Road": Percy's open car with its beams, the tram rails, the road stud (real and
// giant), the giant tyre, the yard's mirror and corner, the stud's parts on the bench, the Rolls-Royce, the carpets and the televisions.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "../../engine/build";
import { ctex, rep, planksHD, brick } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { W, SHOTS, HILL, SHOP, MAC, PLAY, FACT, HOUSE, LIV, STREET, CUT1, CUT2B, CUT6, CUT7, CUT11, CUT23, SZ, FX, FY, CZ, carAt, ballAt, tyreX, squashAt, mudAt, PropPose, V3, smooth, clamp01 } from "./story";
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


/** Percy's car: an open tourer, front toward +z, 1.8 m wide */
const buildCar = (b: Batch) => {
  const r = col("carR", "#d8452f"), d = col("carD", "#a8321f"), k = col("carK", "#2e2a36"), c = metalM("#f4f6f4", false), t = plank("#a8683c"), br = col("brassK", "#e0a83a");
  bx(b, -0.84, 0.5, -1.75, 0.84, 0.72, 0.75, d); for (const s of [-1, 1]) bx(b, s < 0 ? -0.86 : 0.78, 0.6, -1.6, s < 0 ? -0.78 : 0.86, 1.2, 0.5, r); bx(b, -0.86, 0.6, -1.8, 0.86, 1.28, -1.55, r); bx(b, -0.8, 0.72, -1.5, 0.8, 1.22, -1.05, t);
  bx(b, -0.82, 0.6, 0.45, 0.82, 1.26, 0.62, r); bx(b, -0.5, 0.56, 0.6, 0.5, 1.2, 2.05, r); b.add(new THREE.CylinderGeometry(0.5, 0.5, 1.45, 24, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).scale(1, 0.34, 1).translate(0, 1.19, 1.32), r); for (const s of [-1, 1]) for (let j = 0; j < 5; j++) bx(b, s < 0 ? -0.52 : 0.49, 0.72, 0.85 + j * 0.2, s < 0 ? -0.49 : 0.52, 1.08, 0.93 + j * 0.2, d);
  bx(b, -0.42, 0.52, 2.03, 0.42, 1.3, 2.13, c); for (let j = 0; j < 7; j++) bx(b, -0.33 + j * 0.1, 0.6, 2.12, -0.29 + j * 0.1, 1.2, 2.16, k); b.add(new THREE.SphereGeometry(0.07, 12, 8).translate(0, 1.38, 2.08), br); bx(b, -0.86, 0.42, 2.2, 0.86, 0.54, 2.28, c);
  for (const s of [-1, 1]) { b.add(new THREE.SphereGeometry(0.21, 20, 14).scale(1, 1, 0.9).translate(s * 0.66, 1.12, 1.95), c); rod(b, [s * 0.5, 0.85, 1.9], [s * 0.66, 1.0, 1.95], 0.04, c); rod(b, [s * 0.76, 1.24, 0.52], [s * 0.74, 2.12, 0.34], 0.03, c);
    for (const z of [-1.2, 1.5]) { b.add(new THREE.CylinderGeometry(0.43, 0.43, 0.2, 28).rotateZ(Math.PI / 2).translate(s * 0.82, 0.43, z), k); b.add(new THREE.CylinderGeometry(0.25, 0.25, 0.24, 20).rotateZ(Math.PI / 2).translate(s * 0.82, 0.43, z), col("carW", "#fbf0d8")); b.add(new THREE.CylinderGeometry(0.56, 0.56, 0.3, 24, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(s > 0 ? 0 : 0).translate(s * 0.82, 0.45, z), col("carF" + s, "#a8321f", true)); } bx(b, s < 0 ? -0.98 : 0.66, 0.36, -0.8, s < 0 ? -0.66 : 0.98, 0.42, 1.1, k); }
  rod(b, [-0.74, 2.12, 0.34], [0.74, 2.12, 0.34], 0.035, c); b.add(new THREE.TorusGeometry(0.2, 0.028, 8, 28).rotateX(-0.9).translate(0.1, 1.3, 0.14), k);
};
/** the Rolls-Royce seen from the side, front toward +x */
const buildRolls = (b: Batch) => {
  const k = col("rrK", "#33384e"), cr = col("rrC", "#f4e6c4"), c = metalM("#f6f8f8", false), g = col("rrG", "#a8dcf0"), ty = col("carK", "#2e2a36"), w = col("carW", "#fbf0d8");
  bx(b, -2.5, 0.5, -0.85, 1.0, 1.25, 0.85, cr); bx(b, 0.9, 0.5, -0.6, 2.75, 1.22, 0.6, cr); bx(b, -2.1, 1.25, -0.8, 0.75, 2.05, 0.8, k); bx(b, -2.2, 2.05, -0.86, 0.85, 2.16, 0.86, k); for (const [x0, x1] of [[-1.9, -0.8], [-0.62, 0.5]]) for (const s of [-1, 1]) bx(b, x0, 1.36, s < 0 ? -0.84 : 0.78, x1, 1.94, s < 0 ? -0.78 : 0.84, g); bx(b, 0.74, 1.35, -0.7, 0.8, 1.94, 0.7, g);
  bx(b, 2.72, 0.5, -0.45, 2.9, 1.5, 0.45, c); for (let j = 0; j < 7; j++) bx(b, 2.88, 0.6, -0.36 + j * 0.11, 2.93, 1.34, -0.31 + j * 0.11, k); b.add(new THREE.ConeGeometry(0.34, 0.3, 4).rotateY(Math.PI / 4).scale(0.45, 1, 1.35).translate(2.81, 1.62, 0), c); b.add(new THREE.ConeGeometry(0.06, 0.26, 8).rotateZ(0.5).translate(2.84, 1.88, 0), c);
  bx(b, -2.55, 0.98, -0.88, 2.72, 1.04, 0.88, k);
  for (const s of [-1, 1]) { b.add(new THREE.SphereGeometry(0.22, 18, 12).translate(2.62, 1.12, s * 0.72), c); for (const x of [-1.7, 2.0]) { b.add(new THREE.CylinderGeometry(0.5, 0.5, 0.24, 28).rotateX(Math.PI / 2).translate(x, 0.5, s * 0.85), ty); b.add(new THREE.CylinderGeometry(0.34, 0.34, 0.28, 24).rotateX(Math.PI / 2).translate(x, 0.5, s * 0.85), w); b.add(new THREE.CylinderGeometry(0.12, 0.12, 0.32, 16).rotateX(Math.PI / 2).translate(x, 0.5, s * 0.85), c); b.add(new THREE.CylinderGeometry(0.64, 0.64, 0.34, 26, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(x, 0.52, s * 0.85), col("rrF", "#33384e", true)); } bx(b, -1.1, 0.4, s < 0 ? -1.0 : 0.8, 1.4, 0.48, s < 0 ? -0.8 : 1.0, k); }
};
/** the road stud, 1.2 m wide (drawn much bigger than life), eyes toward +z and -z; frame and rubber apart so the rubber can be pressed */
const buildFrame = (b: Batch) => { const i = metalM("#566274", false); bx(b, -0.75, 0, -0.62, 0.75, 0.1, 0.62, i); for (const s of [-1, 1]) { bx(b, s < 0 ? -0.78 : 0.56, 0, -0.66, s < 0 ? -0.56 : 0.78, 0.26, 0.66, i); for (const z of [-0.4, 0.4]) b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 12).translate(s * 0.67, 0.28, z), col("studB", "#5f6b78")); } };
const buildRubber = (b: Batch) => {
  const w = col("studW", "#d6cfc0"), g = metalM("#6a7688", false); b.add(new THREE.SphereGeometry(0.54, 36, 18, 0, TAU, 0, Math.PI / 2).scale(1, 1.05, 0.84).translate(0, 0.08, 0), w); bx(b, -0.48, 0.08, -0.5, 0.48, 0.44, 0.5, w);
  for (const z of [-1, 1]) for (const s of [-1, 1]) b.add(new THREE.TorusGeometry(0.155, 0.035, 10, 28).translate(s * 0.22, 0.32, z * 0.515), g);
};
const eyesGeo = () => { const g: THREE.BufferGeometry[] = []; for (const z of [-1, 1]) for (const s of [-1, 1]) g.push(new THREE.SphereGeometry(0.145, 22, 14).scale(1, 1, 0.55).translate(s * 0.22, 0.32, z * 0.5)); return g; };
export class Stud {
  g = new THREE.Group(); private top: THREE.Group; private eye = new THREE.MeshLambertMaterial({ color: "#a8d8c0", emissive: new THREE.Color("#000000") }); private mud: THREE.Group; private halo: THREE.Mesh[] = [];
  constructor(parent: THREE.Object3D) {
    this.g.add(build(buildFrame)); this.top = build(buildRubber); for (const q of eyesGeo()) this.top.add(new THREE.Mesh(q, this.eye)); this.g.add(this.top);
    this.mud = build((b) => { const m = col("mudM", "#6a4a34"), m2 = col("mudN", "#7e5a40"); for (const [x, y, r, z] of [[-0.24, 0.33, 0.2, 0.47], [0.2, 0.3, 0.21, 0.47], [0.02, 0.5, 0.17, 0.3], [-0.4, 0.2, 0.15, 0.42], [0.43, 0.42, 0.12, 0.2], [0.02, 0.14, 0.16, 0.5]]) b.add(new THREE.SphereGeometry(r, 18, 12).scale(1.1, 0.95, 0.5).translate(x, y, z), x > 0 ? m : m2); }); this.top.add(this.mud);
    for (const s of [-1, 1]) for (const z of [-1, 1]) { const h = glowPlane(this.g, [s * 0.22, 0.34, z * 0.68], 1, 1, false, 0, z > 0 ? 0 : Math.PI); (h.material as THREE.MeshBasicMaterial).color.set("#f0ff8a"); (h.material as THREE.MeshBasicMaterial).side = THREE.DoubleSide; this.halo.push(h); } parent.add(this.g);
  }
  set(on: boolean, at: V3, s: number, lit: number, sq = 0, mud = 0, yaw = 0) {
    this.g.visible = on; if (!on) return; this.g.position.set(...at); this.g.scale.setScalar(s); this.g.rotation.y = yaw; this.top.scale.set(1 + 0.16 * sq, 1 - 0.62 * sq, 1 + 0.1 * sq); this.mud.visible = mud > 0.02; this.mud.scale.setScalar(Math.max(0.01, mud)); this.mud.position.z = 0.25 * (1 - mud);
    this.eye.emissive.setRGB(1.5 * lit, 1.65 * lit, 0.75 * lit); for (const h of this.halo) { h.visible = lit > 0.05; h.scale.setScalar(0.5 + 0.85 * lit); (h.material as THREE.MeshBasicMaterial).opacity = 0.75 * lit; }
  }
}
/** a giant tyre, axle along z (it rolls along x), 2.2 m radius */
const buildTyre = (b: Batch) => { const k = col("tyK", "#3a3644"), d = col("tyD", "#26222e"), w = col("carW", "#fbf0d8"), c = metalM("#e6ecee", false); b.add(new THREE.CylinderGeometry(2.2, 2.2, 1.3, 56).rotateX(Math.PI / 2), k); for (let j = 0; j < 30; j++) b.add(boxGeo(V(-0.13, 2.16, -0.64), V(0.13, 2.3, 0.64), 0, true).rotateZ((j / 30) * TAU), d); b.add(new THREE.CylinderGeometry(1.5, 1.5, 1.38, 44).rotateX(Math.PI / 2), w); b.add(new THREE.CylinderGeometry(1.15, 1.15, 1.44, 40).rotateX(Math.PI / 2), col("carR", "#d8452f")); for (let j = 0; j < 5; j++) b.add(new THREE.CylinderGeometry(0.13, 0.13, 1.56, 14).rotateX(Math.PI / 2).translate(0.62 * Math.cos(j * 1.2566), 0.62 * Math.sin(j * 1.2566), 0), c); b.add(new THREE.CylinderGeometry(0.34, 0.3, 1.64, 20).rotateX(Math.PI / 2), c); };
/** what is on: the news, a match, a clock, a dog */
const chanTex = (k: number) => ctex("chan" + k, 256, 200, (g) => {
  g.fillStyle = ["#5f8fd8", "#6ab04c", "#e0795a", "#f0c23a"][k]; g.fillRect(0, 0, 256, 200); g.lineWidth = 7; g.strokeStyle = "#241726"; const e = (x: number, y: number, r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); };
  if (k === 0) { g.fillStyle = "#3a3f5a"; g.fillRect(70, 130, 116, 70); g.strokeRect(70, 130, 116, 70); e(128, 86, 46, "#f3cfa8"); g.fillStyle = "#241726"; g.fillRect(106, 78, 10, 12); g.fillRect(140, 78, 10, 12); g.fillRect(114, 106, 28, 6); g.fillStyle = "#8a5a34"; g.fillRect(84, 40, 88, 22); }
  else if (k === 1) { g.strokeStyle = "#ffffff"; g.strokeRect(20, 20, 216, 160); g.beginPath(); g.moveTo(128, 20); g.lineTo(128, 180); g.stroke(); g.beginPath(); g.arc(128, 100, 34, 0, TAU); g.stroke(); g.strokeStyle = "#241726"; e(90, 70, 14, "#d8452f"); e(170, 120, 14, "#3f74b8"); e(128, 100, 9, "#ffffff"); }
  else if (k === 2) { e(128, 100, 72, "#fbf6ea"); g.beginPath(); g.moveTo(128, 52); g.lineTo(128, 100); g.lineTo(164, 118); g.stroke(); }
  else { e(128, 106, 56, "#a8683c"); e(74, 88, 22, "#7a4a2a"); e(182, 88, 22, "#7a4a2a"); e(128, 128, 26, "#fbe6c4"); g.fillStyle = "#241726"; g.fillRect(104, 86, 11, 15); g.fillRect(142, 86, 11, 15); g.beginPath(); g.arc(128, 118, 10, 0, TAU); g.fill(); }
});
const buildTV = (b: Batch) => {
  const w = plank("#b8743c"), d = col("tvD", "#3a3038"), c = col("tvC", "#f0dcb0"), br = col("brassK", "#e0a83a"); bx(b, -0.78, 0.55, -0.45, 0.78, 1.62, 0.35, w); bx(b, -0.7, 0.63, 0.33, 0.7, 1.54, 0.39, c); bx(b, -0.62, 0.7, 0.37, 0.34, 1.47, 0.41, d);
  for (const y of [1.34, 1.1]) b.add(new THREE.CylinderGeometry(0.085, 0.085, 0.07, 18).rotateX(Math.PI / 2).translate(0.53, y, 0.42), br); for (let k = 0; k < 4; k++) bx(b, 0.42, 0.72 + k * 0.06, 0.38, 0.64, 0.745 + k * 0.06, 0.42, d);
  for (const s of [-1, 1]) { rod(b, [s * 0.6, 0.56, 0.15], [s * 0.74, 0, 0.3], 0.035, d); rod(b, [s * 0.6, 0.56, -0.3], [s * 0.74, 0, -0.4], 0.035, d); rod(b, [s * 0.05, 1.62, 0], [s * 0.42, 2.25, 0], 0.014, d); b.add(new THREE.SphereGeometry(0.035, 10, 8).translate(s * 0.42, 2.25, 0), br); }
};


const fadeTex = () => ctex("beamFade", 4, 256, (g) => { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, "#ffffff"); q.addColorStop(0.25, "#8a8a8a"); q.addColorStop(0.7, "#1c1c1c"); q.addColorStop(0.9, "#000000"); g.fillStyle = q; g.fillRect(0, 0, 4, 256); });
const fadeMap = () => { const m = fadeTex(); m.generateMipmaps = false; m.minFilter = THREE.LinearFilter; m.wrapS = m.wrapT = THREE.ClampToEdgeWrapping; return m; };
const beamMat = (k: number, fade = false) => new THREE.MeshBasicMaterial({ map: fade ? fadeMap() : null, color: "#ffe49a", transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
/** a straight bar of light between two points (unit box stretched) */
class Bar { m: THREE.Mesh; constructor(p: THREE.Object3D, c: string, r = 0.05) { this.m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 10).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.25), fog: false })); this.m.layers.set(NOINK); p.add(this.m); }
  set(a: V3, b: V3, u: number) { this.m.visible = u > 0.01; if (!this.m.visible) return; const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); this.m.position.set(...a); this.m.quaternion.setFromUnitVectors(UP, d.normalize()); this.m.scale.set(1, L * Math.min(1, u), 1); } }
const off3 = (o: V3, x: number, y: number, z: number): V3 => IN(o, [x, y, z]);

export class Hero {
  group = new THREE.Group();
  private car = build(buildCar); private beams = new THREE.Group(); private lamps = new THREE.MeshLambertMaterial({ color: "#fff6d8", emissive: new THREE.Color(1.6, 1.4, 0.9) }); private stud: Stud; private giant: Stud; private row: Stud[] = [];
  private tyre = build(buildTyre); private rails: THREE.Group; private grooves: THREE.Group; private shine: THREE.Mesh[] = []; private crewRail: THREE.Group; private mirror: THREE.Group; private corner: THREE.Group; private ball: THREE.Group; private bars: Bar[] = []; private arrows: THREE.Mesh[] = [];
  private parts: THREE.Group[] = []; private rolls = build(buildRolls); private carpets: THREE.Group[] = []; private tvs: THREE.Group[] = []; private hole: THREE.Group; private belt: Stud[] = []; private bowl: THREE.Group; private pile: Stud[] = []; private search: THREE.Mesh[] = [];
  constructor() {
    const G = this.group; G.add(this.car); for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 12).scale(1, 1, 0.5), this.lamps); l.position.set(s * 0.66, 1.12, 2.08); this.car.add(l); const c = new THREE.Mesh(new THREE.ConeGeometry(1.5, 11, 32, 1, true).translate(0, -5.5, 0).rotateX(-Math.PI / 2 - 0.06), beamMat(0.3, true)); c.position.set(s * 0.66, 1.12, 2.1); c.layers.set(NOINK); this.beams.add(c); const h = glowPlane(this.beams, [s * 0.66, 1.12, 2.25], 1.25, 1.25, false, 0.7, 0); (h.material as THREE.MeshBasicMaterial).side = THREE.DoubleSide; }
    { const pool = glowPlane(this.beams, [0, 0.03, 7.5], 5.5, 11, true, 0.5); (pool.material as THREE.MeshBasicMaterial).fog = false; } this.car.add(this.beams);
    const st = col("railS", "#aebccc"); this.rails = build((b) => { for (const x of [0.62, 1.98]) bx(b, x - 0.07, 0, -130, x + 0.07, 0.06, 130, st); }); this.grooves = build((b) => { for (const x of [0.62, 1.98]) bx(b, x - 0.11, 0, -130, x + 0.11, 0.025, 130, col("groove", "#4f4a5e")); }); G.add(this.rails, this.grooves);
    for (const x of [0.62, 1.98]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 16).rotateX(-Math.PI / 2).translate(x, 0.075, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.5, 1.0), fog: false })); m.layers.set(NOINK); G.add(m); this.shine.push(m); const g = glowPlane(G, [x, 0.09, 0], 1.3, 18, true, 0.75); (g.material as THREE.MeshBasicMaterial).fog = false; this.shine.push(g); }
    this.crewRail = build((b) => { bx(b, -4.2, -0.02, -0.08, 4.2, 0.03, 0.08, st); bx(b, -4.2, 0.03, -0.03, 4.2, 0.13, 0.03, st); bx(b, -4.2, 0.13, -0.06, 4.2, 0.19, 0.06, st); }); G.add(this.crewRail);
    this.stud = new Stud(G); this.giant = new Stud(G); for (let k = 0; k < 16; k++) this.row.push(new Stud(G)); for (let k = 0; k < 7; k++) this.belt.push(new Stud(G)); for (let k = 0; k < 9; k++) this.pile.push(new Stud(G)); G.add(this.tyre);
    this.mirror = build((b) => { bx(b, -1.25, 0.15, -0.1, 1.25, 2.35, 0, plank("#b8743c")); bx(b, -1.12, 0.28, 0, 1.12, 2.22, 0.03, col("mirG", "#bfe6f4")); for (const [x, y] of [[-0.7, 1.5], [-0.3, 1.75]]) b.add(boxGeo(V(-0.05, -0.35, 0.03), V(0.05, 0.35, 0.045), 0, true).rotateZ(-0.6).translate(x, y, 0), col("mirH", "#f4fcff")); for (const s of [-1, 1]) rod(b, [s * 1.0, 0, -0.6], [s * 1.0, 2.0, -0.05], 0.05, plank("#8a5a38")); }); this.mirror.position.set(...off3(PLAY, 0, 0, -1.5)); G.add(this.mirror);
    this.corner = build((b) => { const w = lam("corW", () => ({ map: rep(brick(), 0.5, 0.5), color: "#f0c8b0" })), t = col("corT", "#eadfc8"); for (const s of [-1, 1]) { const m = new THREE.Matrix4().makeRotationY(-s * Math.PI / 4).setPosition(0, 0, -2.4); bx(b, s < 0 ? -3.1 : -0.14, 0, -0.14, s < 0 ? 0.14 : 3.1, 0.42, 0.14, w, m); bx(b, s < 0 ? -3.15 : -0.19, 0.42, -0.19, s < 0 ? 0.19 : 3.15, 0.54, 0.19, t, m); } }); this.corner.position.set(...PLAY); this.corner.rotation.y = 0; G.add(this.corner);
    this.ball = build((b) => { b.add(new THREE.SphereGeometry(0.24, 28, 18), col("ballR", "#e0522f")); b.add(new THREE.SphereGeometry(0.243, 32, 6, 0, TAU, 1.36, 0.42), col("ballW", "#fbf6ea")); }); G.add(this.ball); for (let j = 0; j < 3; j++) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 3), new THREE.MeshBasicMaterial({ color: "#ff8a1e" })); a.rotation.y = [Math.PI, Math.PI / 2, 0][j]; G.add(a); this.arrows.push(a); } for (const c of ["#ffd84a", "#ffae2e", "#ffd84a", "#ffae2e"]) this.bars.push(new Bar(G, c, 0.055));
    // the parts on the bench: two beads, two mirrored cups, the rubber block
    for (const s of [-1, 1]) this.parts.push(build((b) => { const g = lam("beadG", () => ({ color: "#aee6d8", emissive: new THREE.Color("#3a8a70").multiplyScalar(0.5) })); b.add(new THREE.SphereGeometry(0.2, 28, 18), g); b.add(new THREE.SphereGeometry(0.06, 12, 8).translate(-0.07, 0.09, 0.15), glow("beadH", "#ffffff", 1.2)); void s; })); for (const s of [-1, 1]) this.parts.push(build((b) => { const m = metalM("#f4f8fa", true); b.add(new THREE.SphereGeometry(0.235, 28, 14, 0, TAU, 0, Math.PI / 2).rotateX(-Math.PI / 2), m); b.add(new THREE.TorusGeometry(0.235, 0.022, 8, 30), m); void s; }));
    this.parts.push(build((b) => { const w = col("studW", "#fbf6ea"); bx(b, -0.62, 0, -0.34, 0.62, 0.5, 0.1, w); b.add(new THREE.CylinderGeometry(0.62, 0.62, 0.44, 36, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).scale(1, 0.4, 1).translate(0, 0.5, -0.12), w); })); for (const p of this.parts) G.add(p);
    G.add(this.rolls); for (let k = 0; k < 3; k++) { const c = build((b) => { const q = col("cpt" + k, ["#c0353a", "#3f74b8", "#5f9a5a"][k]), e = col("cptE", "#f0d8a0"); b.add(new THREE.CylinderGeometry(0.26, 0.26, 2.2, 24).rotateZ(Math.PI / 2), q); for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(0.265, 0.265, 0.16, 24).rotateZ(Math.PI / 2).translate(s * 0.92, 0, 0), e); b.add(new THREE.CylinderGeometry(0.15, 0.15, 2.24, 18).rotateZ(Math.PI / 2), e); } }); this.carpets.push(c); G.add(c); }
    for (let k = 0; k < 4; k++) { const g = build(buildTV); g.add(new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7).translate(-0.14, 1.085, 0.418), new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color(1.15, 1.15, 1.15), emissiveMap: chanTex(k) }))); g.position.set(...off3(LIV, [-1.0, 1.0, -1.0, 1.0][k], k < 2 ? 1.62 : 0, -2.55)); if (k < 2) g.position.y = LIV[1] + 1.05; const h = glowPlane(g, [-0.1, 1.1, 0.7], 1.9, 1.6, false, 0.28, 0); (h.material as THREE.MeshBasicMaterial).color.set("#cfe0ff"); this.tvs.push(g); G.add(g); }
    this.hole = build((b) => { b.add(new THREE.CylinderGeometry(0.62, 0.55, 0.05, 24).translate(0.15, 0.03, 0.3), col("holeD", "#2b2536")); for (let k = 0; k < 16; k++) { const a = k * 2.4, r = 0.72 + 0.25 * hashN(k); b.add(new THREE.DodecahedronGeometry(0.1 + 0.11 * hashN(k + 5)).translate(0.15 + r * Math.cos(a), 0.08, 0.3 + r * 0.7 * Math.sin(a)), col("rub" + (k % 2), ["#8d8798", "#a89fae"][k % 2])); } }); this.hole.position.set(...off3(HILL, 0, 0, SZ + 0.6)); G.add(this.hole);
    this.bowl = build((b) => { b.add(new THREE.CylinderGeometry(0.36, 0.33, 1.1, 22).translate(0, -0.65, 0), plank("#a8683c")); for (const y of [-1.0, -0.35]) b.add(new THREE.CylinderGeometry(0.375, 0.375, 0.07, 22).translate(0, y, 0), col("carK", "#2e2a36")); b.add(new THREE.CylinderGeometry(0.3, 0.2, 0.2, 26, 1, true), col("bowlB", "#3f74b8", true)); b.add(new THREE.CircleGeometry(0.26, 24).rotateX(-Math.PI / 2).translate(0, -0.06, 0), col("bowlI", "#f4ecd8")); b.add(new THREE.TorusGeometry(0.3, 0.025, 8, 28).rotateX(Math.PI / 2).translate(0, 0.1, 0), col("ballW", "#fbf6ea")); }); G.add(this.bowl);
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(4, 90, 24, 1, true).translate(0, -45, 0).rotateX(Math.PI), beamMat(0.16)); c.layers.set(NOINK); G.add(c); this.search.push(c); }
  }
  update(p: PropPose) {
    const { id, f, t } = p, c = SHOTS[id - 1].crowd, k = carAt(id, f), on = (...q: string[]) => q.includes(c);
    this.car.visible = k.on && !(on("eyes") && f >= CUT6) && !(on("cat") && f < CUT7); this.beams.visible = k.lamps && !on("facing", "other") && !(on("drive") && f >= CUT2B) && !(on("eyes") && f >= CUT6) && !(on("cat") && f < CUT7) && !(on("test") && f >= CUT11); this.car.position.set(HILL[0] + k.x, 0.012 * Math.sin(f * 0.9), k.z); this.car.rotation.y = k.yaw; this.lamps.emissive.setRGB(1.6, 1.4, 0.9);
    this.rails.visible = on("rails", "drive"); this.grooves.visible = on("crew", "hope", "eyes", "cat"); const sh = on("rails") ? 0.35 + 0.65 * smooth((f - W.rails + 8) / 14) : on("drive") ? 0.5 : 0;
    this.shine.forEach((m, j) => { m.visible = sh > 0; m.position.z = k.z + 11; if (j % 2) (m.material as THREE.MeshBasicMaterial).opacity = 0.8 * sh; else (m.material as THREE.MeshBasicMaterial).color.setRGB(0.7 + 1.0 * sh, 0.7 + 0.85 * sh, 0.65 + 0.4 * sh); });
    this.crewRail.visible = on("crew"); this.crewRail.position.set(0.3 + 0.012 * (f - 355), 0.84 + 0.03 * Math.abs(Math.sin(f * 0.32)), 5.35);
    // studs
    const hk = on("hook") && f >= CUT1; this.row.forEach((s, j) => { const z = on("home") ? SZ + 4 * (j - 8) : -4 + j * 3.6, lit = hk ? smooth((f - CUT1 - 1 - j * 1.7) / 4) : 0; s.set(hk, [0, 0, z], 0.95, lit, 0, 0); });
    const pop = smooth((f - W.planted + 3) / 7), blaze = 0.3 + 0.7 * smooth((f - W.road2 + 3) / 6); this.stud.set((on("dig") && f >= W.planted - 3) || on("test", "home"), on("dig") ? [0.15, 0.06, SZ + 0.95] : [0, 0, SZ], on("dig") ? 0.9 * pop : 1.35, on("dig") ? 0.1 : on("home") ? 0.5 + 0.7 * smooth((f - W.home + 2) / 6) : f < CUT11 ? 0.3 : blaze + 0.1 * Math.sin(f * 0.5)); this.hole.visible = on("dig");
    const mac = on("twins", "mud", "lid", "tyre"), mu = mudAt(id, f), gl = on("twins") ? 0.45 + 0.65 * smooth((f - W.shone + 3) / 6) : on("mud") ? 0.35 * (1 - mu) : on("tyre") && f > 1112 ? 0.5 * smooth((f - 1112) / 10) : 0; this.giant.set(mac, off3(MAC, on("twins") ? 0.6 : 0, 0, 0), on("twins") ? 0.74 : 2.1, gl, squashAt(id, f), mu);
    this.tyre.visible = on("tyre") || (on("mud") && f < 958); { const x = tyreX(id, f), near = on("tyre") ? Math.exp(-((x / 1.1) ** 2)) : 0; this.tyre.position.set(...off3(MAC, x, 2.2 + 0.5 * near, on("mud") ? -2.6 : 0)); this.tyre.rotation.z = -x / 2.2; }
    // the yard
    this.mirror.visible = on("mirror"); this.corner.visible = this.ball.visible = on("corner"); if (on("corner")) { const q = ballAt(f); this.ball.position.set(...off3(PLAY, q[0], q[1], q[2])); this.ball.rotation.set(f * 0.2, 0, f * 0.15); this.ball.visible = f >= W.throwb - 8 && f < W.back + 2; }
    for (const b of this.bars) b.m.visible = false; if (on("mirror")) { const A = off3(PLAY, -0.86, 1.32, 1.5), M = off3(PLAY, 0.12, 1.34, -1.45), B = off3(PLAY, 1.1, 1.32, 1.5); this.bars[0].set(A, M, smooth((f - 1160) / 10)); this.bars[1].set(M, B, smooth((f - W.throws) / 10)); }
    for (const a of this.arrows) a.visible = false; if (on("corner")) { const am: V3[] = [[-0.95, 0.4, 0.7], [0, 0.4, -1.02], [0.95, 0.4, 0.7]]; this.arrows.forEach((a, j) => { a.visible = f >= [W.bounces - 12, W.twice - 5, W.back - 12][j]; a.position.set(...off3(PLAY, ...am[j])); }); const tr = [[-0.95, 2.5], [-0.95, -1.02], [0.95, -1.02], [0.95, 2.5]]; for (let j = 0; j < 3; j++) { const a = tr[j], b = tr[j + 1], f0 = [W.throwb - 2, W.bounces - 2, W.twice][j], f1 = [W.bounces - 2, W.twice, W.back][j]; this.bars[j].m.scale.set(1, 1, 1); this.bars[j].set(off3(PLAY, a[0], 0.34, a[1]), off3(PLAY, b[0], 0.34, b[1]), clamp01((f - f0) / (f1 - f0))); } }
    if (on("home")) { const y = 1.12, E: V3 = [0, 0.45, SZ - 0.7]; for (const [j, s] of [[0, -1], [2, 1]] as const) { const Lp: V3 = [k.x + s * 0.66, y, k.z + 2.2]; this.bars[j].set(Lp, E, smooth((f - 1371) / 8)); this.bars[j + 1].set([E[0], E[1] + 0.12, E[2]], [Lp[0], Lp[1] + 0.16, Lp[2]], smooth((f - W.home + 3) / 10)); } }
    // the bench
    const pt = on("parts"), B = (x: number, y: number, z: number) => off3(SHOP, x, y, z), jn = smooth((f - W.mirror + 2) / 9), rb = smooth((f - W.rubber + 8) / 9); this.parts.forEach((g, j) => { g.visible = pt; if (!pt) return; if (j < 2) { const s = j ? 1 : -1, pp = smooth((f - W.beads + 8 - 2 * j) / 7); g.position.set(...B(s * (0.42 - 0.18 * rb), 1.5 + 0.03 * Math.sin(t * 3 + j) * (1 - rb) - 0.21 * rb, 0.75)); g.scale.setScalar(Math.max(0.01, pp * (1 - 0.3 * rb))); } else if (j < 4) { const s = j === 3 ? 1 : -1; g.visible = f >= W.mirror - 9; g.position.set(...B(s * (0.42 - 0.18 * rb), 1.5 + 0.03 * Math.sin(t * 3 + j - 2) * (1 - rb) - 0.21 * rb, 0.72 - 0.9 * (1 - jn))); g.scale.setScalar(1 - 0.3 * rb); } else { g.visible = f >= W.rubber - 9; g.position.set(...B(0, 1.04 + 1.5 * (1 - rb), 0.58)); g.scale.setScalar(0.74); } });
    // the rest
    this.rolls.visible = on("rolls") && f < CUT23; this.rolls.position.set(...off3(HOUSE, -3.7 + 3.5 * smooth((f - 1628) / 34), 0.01 * Math.sin(f), 4.2));
    this.carpets.forEach((g, j) => { const f0 = CUT23 - 6 + j * 8, u = Math.min(1, (f - f0) / 20), q = clamp01(u); g.visible = on("rolls") && f >= CUT23 && u > 0; g.position.set(...off3(HOUSE, [-0.8, 0.85, 0.05][j] * q, 1.5 + 1.9 * Math.sin(Math.PI * q * 0.82) * (1 - 0.25 * j) - 1.24 * q + (j === 2 ? 0.44 * q : 0), -1.5 + [4.4, 4.2, 4.3][j] * q)); g.rotation.set(5 * (1 - q), (1 - q) * 1.5 + [0.12, -0.1, 0.05][j], 0.5 * (1 - q)); });
    this.tvs.forEach((g, j) => { g.visible = on("tvs"); g.scale.setScalar(on("tvs") ? Math.max(0.01, 0.9 * smooth((f - (W.four - 10 + 5 * j)) / 7)) : 1); });
    this.belt.forEach((s, j) => s.set(on("factory"), off3(FACT, -3.6 + ((j * 1.15 + 0.035 * (f - 1560)) % 8.05), 1.0, 0.75), 0.62, 0, 0, 0)); this.pile.forEach((s, j) => s.set(on("stall") && j < 6, off3(STREET, [-0.95, -0.32, 0.32, 0.95, -0.8, 0.8, 0, 0, 0][j], j < 4 ? 1.06 : 1.33, 0.8), 0.42, 0));
    this.bowl.visible = on("nothing"); this.bowl.position.set(FX - 0.52, FY + 0.02, CZ - 0.36); this.bowl.scale.setScalar(0.85);
    this.search.forEach((m, j) => { const u = smooth((f - W.war - 4 * j) / 12); m.visible = on("war") && u > 0.02; m.position.set(...off3(STREET, [-16, 13, 3][j], 0, -60)); m.rotation.z = [-0.25, 0.3, 0.02][j] + 0.14 * Math.sin(t * 1.1 + j * 2); (m.material as THREE.MeshBasicMaterial).opacity = 0.16 * u; });
  }
}
