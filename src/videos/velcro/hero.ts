// The things that move in "The Dog Behind Velcro": the giant burr in the fur, the two strips that grip and peel, the loop
// that is cut into a hook, one weak hook, the desk with the microscope and the hot lamp, the board, the tug rope.
// update(p) is a pure function of shot id + frame.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "../../engine/build";
import { ctex, planksHD, rep, rng } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { W, SHOTS, BURR, PEEL, SNIP, ONE, BED, STUDY, TUG, CUT15B, CUT15C, CUT21B, peelAt, PropPose, V3, smooth, easeOut } from "./story";

const TAU = Math.PI * 2, UP = V(0, 1, 0);
export const col = (key: string, c: string, ds = false) => lam(key, () => ({ color: c, side: ds ? THREE.DoubleSide : THREE.FrontSide }));
const IN = (o: V3, d: V3): V3 => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];
const plank = (c: string) => lam("pl" + c, () => ({ map: rep(planksHD(), 0.5, 0.5), color: c }));
export const rod = (b: Batch, p0: V3, p1: V3, r: number, mat: THREE.Material, m?: THREE.Matrix4, n = 8) => {
  const a = V(...p0), d = V(...p1).sub(a), len = d.length();
  b.add(new THREE.CylinderGeometry(r, r, len, n, 1).translate(0, len / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())).translate(a.x, a.y, a.z), mat, m);
};
const build = (f: (b: Batch) => void, shadow = true) => { const b = new Batch(), g = new THREE.Group(); f(b); b.build(g, shadow); return g; };
/** woven cloth: a tight over-under pattern */
const weave = (c: string, tile = 1) => lam("weave" + c + tile, () => ({ map: rep(ctex("weave" + c, 256, 256, (g) => { g.fillStyle = c; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "rgba(255,255,255,0.13)" : "rgba(30,10,40,0.13)"; g.beginPath(); g.roundRect(x * 32 + 2, y * 32 + 3, 28, 26, 9); g.fill(); } }), tile, tile) }));

/** an arch of thread: up, round and down again; u = 0..1 along it. h tall, w wide */
export const archPt = (u: number, h: number, w: number): [number, number] => {
  const s = h - w / 2, L = 2 * s + (Math.PI * w) / 2, d = u * L;
  if (d < s) return [-w / 2, d];
  if (d > L - s) return [w / 2, L - d];
  const a = Math.PI - (d - s) / (w / 2); return [(w / 2) * Math.cos(a), s + (w / 2) * Math.sin(a)];
};
/** part of that arch as a round thread with closed ends */
const thread = (b: Batch, u0: number, u1: number, h: number, w: number, r: number, mat: THREE.Material, m?: THREE.Matrix4, n = 26) => {
  const pts = Array.from({ length: n }, (_, i) => { const [x, y] = archPt(u0 + ((u1 - u0) * i) / (n - 1), h, w); return V(x, y, 0); });
  b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n + 6, r, 9, false), mat, m); for (const p of [pts[0], pts[n - 1]]) b.add(new THREE.SphereGeometry(r, 9, 7).translate(p.x, p.y, 0), mat, m);
};
const HOOKU = 0.7;

// ---------------- the peel rig: hooks below, loops above ----------------
const D = 2.05, HX = 0.8, NX = 23, ZS = [-1.15, -0.4, 0.35, 1.1], RAD = 3.6;
class Rig {
  g = new THREE.Group(); hooks: THREE.Group[] = []; loops: THREE.Group[] = []; top: THREE.Mesh; private pos: THREE.BufferAttribute; private nor: THREE.BufferAttribute; private N = 80;
  constructor(at: V3, hc: string, lc: string, hs: string, ls: string, worn: boolean) {
    const hm = col("rh" + hc, hc), lm = col("rl" + lc, lc), r = rng(9);
    this.g.add(build((b) => { b.add(boxGeo(V(-9.6, -0.55, -1.75), V(9.6, 0, 1.75), 1.6), weave(hs)); }));
    for (let i = 0; i < NX; i++) {
      const x = (i - (NX - 1) / 2) * HX;
      const h = build((b) => ZS.forEach((z, k) => { const m = new THREE.Matrix4().makeRotationY(worn ? (r() - 0.5) * 2 : 0).setPosition(((i + k) % 2) * 0.1 + 0.18, 0, z); if (worn) m.multiply(new THREE.Matrix4().makeRotationZ((r() - 0.45) * 1.9)); thread(b, 0, worn ? 0.5 + r() * 0.12 : 0.62, 1.5 - (worn ? r() * 0.4 : 0), 0.62, 0.095, hm, m); }), false); h.position.x = x; this.hooks.push(h); this.g.add(h);
      const l = build((b) => ZS.forEach((z, k) => { const m = new THREE.Matrix4().makeRotationZ(Math.PI + (worn ? (r() - 0.5) * 1.2 : 0)).setPosition(((i + k) % 2) * 0.1 - 0.02, 0, z + 0.06); if (worn && k % 2) { thread(b, 0, 0.4, 1.4, 0.6, 0.07, lm, m, 14); thread(b, 0.72, 1, 1.4, 0.6, 0.07, lm, m, 12); } else thread(b, 0, 1, 1.4, 0.6, 0.07, lm, m, 26); }), false); this.loops.push(l); this.g.add(l);
    }
    // the upper cloth: a ribbon with four sides, re-posed every frame
    const geo = new THREE.BufferGeometry(), n = this.N, idx: number[] = [], uv: number[] = [];
    for (let s = 0; s < 4; s++) for (let i = 0; i <= n; i++) { for (const v of [0, 1]) uv.push((i / n) * 12, s % 2 ? v * 0.35 : v * 2.2); if (i < n) { const a = (s * (n + 1) + i) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    this.pos = new THREE.BufferAttribute(new Float32Array((n + 1) * 8 * 3), 3); this.nor = new THREE.BufferAttribute(new Float32Array((n + 1) * 8 * 3), 3); geo.setAttribute("position", this.pos); geo.setAttribute("normal", this.nor); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    const wm = weave(ls).clone(); wm.side = THREE.DoubleSide; wm.onBeforeCompile = weave(ls).onBeforeCompile; wm.customProgramCacheKey = weave(ls).customProgramCacheKey;
    this.top = new THREE.Mesh(geo, wm); this.top.frustumCulled = false; this.top.receiveShadow = true; this.g.add(this.top); this.g.position.set(...at);
  }
  /** where the upper cloth's lower face is at x, and its tilt: flat past the peel front px, rolled up before it */
  private curve(x: number, px: number, gap: number): [number, number, number] {
    if (x >= px) return [x, D + gap, 0];
    const s = px - x, a = Math.min(s / RAD, 1.25), e = Math.max(0, s - RAD * 1.25); return [px - RAD * Math.sin(a) - e * Math.cos(a), D + gap + RAD * (1 - Math.cos(a)) + e * Math.sin(a), -a];
  }
  pose(px: number, gap: number, f: number, tug: number) {
    const n = this.N, P = this.pos, Q = this.nor;
    for (let i = 0; i <= n; i++) {
      const [x, y, a] = this.curve(-9.6 + (19.2 * i) / n, px, gap), ux = -Math.sin(a), uy = Math.cos(a), t = 0.55, X = x + ux * t, Y = y + uy * t;
      const S: [number, number, number, number, number, number, number, number, number][] = [[X, Y, 1.75, X, Y, -1.75, ux, uy, 0], [X, Y, -1.75, x, y, -1.75, 0, 0, -1], [x, y, -1.75, x, y, 1.75, -ux, -uy, 0], [x, y, 1.75, X, Y, 1.75, 0, 0, 1]];
      S.forEach((v, s) => { const k = (s * (n + 1) + i) * 2; P.setXYZ(k, v[0], v[1], v[2]); P.setXYZ(k + 1, v[3], v[4], v[5]); Q.setXYZ(k, v[6], v[7], v[8]); Q.setXYZ(k + 1, v[6], v[7], v[8]); });
    }
    P.needsUpdate = Q.needsUpdate = true;
    this.loops.forEach((g, i) => { const [x, y, a] = this.curve((i - (NX - 1) / 2) * HX, px, gap); g.position.set(x, y, 0); g.rotation.z = a + (px - x > 0 && px - x < 1 ? 0.12 * Math.sin(f * 1.7) : 0); });
    this.hooks.forEach((g, i) => { const d = px - (i - (NX - 1) / 2) * HX; g.rotation.z = (d > -0.8 && d < 0.2 ? 0.16 * smooth(1 - Math.abs(d + 0.2)) : d >= 0.2 && d < 2.4 ? -0.2 * Math.sin(d * 7) * Math.exp(-d * 1.7) : 0) + tug * 0.05 * Math.sin(f * 0.9 + i); g.scale.y = 1 + tug * 0.05; });
  }
}

// ---------------- a scissor blade with its handle ----------------
const blade = (s: number) => build((b) => {
  const sh = new THREE.Shape(); sh.moveTo(0.5, -0.22); sh.lineTo(0.5, 0.22); sh.lineTo(-3.5, 0.03); sh.lineTo(-3.6, -0.06); sh.lineTo(-0.4, -0.24); const steel = col("steelB", "#dbe4ee"), red = col("shearR", "#d8442f");
  b.add(new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }).scale(1, s, 1).translate(0, 0, s * 0.08 - 0.035), s < 0 ? lam("steelB2", () => ({ color: "#c6d2e0", side: THREE.DoubleSide })) : steel);
  rod(b, [0.3, 0, s * 0.08], [2.0, -s * 0.55, s * 0.08], 0.17, red, undefined, 12); b.add(new THREE.TorusGeometry(0.62, 0.17, 12, 30).scale(1.25, 0.95, 1).translate(2.75, -s * 0.72, s * 0.08), red);
  if (s > 0) b.add(new THREE.CylinderGeometry(0.17, 0.17, 0.42, 18).rotateX(Math.PI / 2), col("brassK", "#d9a441"));
});
const curl = (open: number) => build((b) => { // one tall hook on its own: open = 0 curled .. 1 pulled straight
  const pts: THREE.Vector3[] = [], s = 2.1, R = 0.72, sw = 3.5 * (1 - 0.72 * open); for (let i = 0; i < 9; i++) pts.push(V(-0.72 + 0.2 * open * (i / 8) ** 2, (s * i) / 8, 0)); for (let i = 1; i <= 16; i++) { const a = Math.PI - (sw * i) / 16; pts.push(V(-0.72 + 0.2 * open + R + R * Math.cos(a), s + R * Math.sin(a) + 0.5 * open * (i / 16), 0)); }
  const m = col("nyH", "#fff0d8"); b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 50, 0.17, 12, false), m); for (const p of [pts[0], pts[pts.length - 1]]) b.add(new THREE.SphereGeometry(0.17, 12, 9).translate(p.x, p.y, p.z), m);
}, false);

export class Hero {
  group = new THREE.Group();
  private burr: THREE.Group; private tuft: THREE.Group; private tweez: THREE.Group; private big: THREE.Group; private caught: THREE.Group; private cotton: Rig; private worn: Rig; private nylon: Rig;
  private bed: THREE.Group; private bedLoops: THREE.Group[] = []; private snip: THREE.Group; private whole: THREE.Group; private cut: THREE.Group; private stub: THREE.Group; private blades: THREE.Group[]; private curls: THREE.Group[]; private one: THREE.Group; private pull: THREE.Group;
  private desk: THREE.Group; private scope: THREE.Group; private lampG: THREE.Group; private lampGlow: THREE.Mesh; private heaps: THREE.Group; private velvet: THREE.Group; private crochet: THREE.Group; private board: THREE.Group; private rope: THREE.Group; private flat: THREE.Group;

  constructor() {
    const G = this.group, furM = [col("fur0", "#c9743a"), col("fur1", "#b5632e"), col("fur2", "#d98a4c")], tan = col("burrT", "#a5873a"), tanL = col("burrL", "#cdb35c");
    const fur = (b: Batch, n: number, seed: number, w: number, clear = 0) => { const r = rng(seed); b.add(new THREE.SphereGeometry(1, 40, 14, 0, TAU, 0, Math.PI / 2).scale(w * 1.6, 0.7, 6).translate(0, -0.35, -1), furM[1]); for (let k = 0; k < n; k++) { const x = (r() - 0.5) * 2 * w, z = 3.2 - r() * 7.5, h = 1.0 + r() * 0.8; if (Math.hypot(x, z) < clear) continue; const pts = Array.from({ length: 5 }, (_, i) => V(x + 0.55 * h * (i / 4) ** 2 * (r() * 0.2 + 0.7), (h * i) / 4, z + 0.1 * Math.sin(i + k))); b.add(new THREE.ConeGeometry(0.13, 1, 7).scale(1, h * 1.1, 1).rotateZ(-0.42 - 0.25 * r()).translate(x + h * 0.24, h * 0.48, z), furM[k % 3]); void pts; } };
    // ---- the burr on the fur; every hook stands on a little ball of seed ----
    const spiky = (R: number, h: number, w: number, th: number, n: number, lo = -2) => build((b) => { b.add(new THREE.SphereGeometry(R, 32, 22), tan); for (let k = 0; k < n; k++) { const y = 1 - (2 * (k + 0.5)) / n, a = k * 2.39996, q = Math.sqrt(1 - y * y), d = V(q * Math.cos(a), y, q * Math.sin(a)); if (y < lo) continue; const m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d)).setPosition(d.clone().multiplyScalar(R * 0.97)).multiply(new THREE.Matrix4().makeRotationY(k * 1.3)); thread(b, 0, 0.66, h, w, th, k % 3 ? tanL : tan, m, 14); } });
    this.burr = spiky(1.12, 0.92, 0.36, 0.05, 120); G.add(this.burr); const fg = build((b) => fur(b, 230, 4, 7, 0.8)); fg.position.set(...BURR); G.add(fg);
    this.tuft = build((b) => { for (let k = 0; k < 11; k++) { const a = (k / 11) * TAU, x = 0.55 * Math.cos(a), z = 0.45 * Math.sin(a); b.add(new THREE.CylinderGeometry(0.045, 0.1, 1, 7).translate(0, 0.5, 0).rotateZ(-x * 0.16).translate(x, 0, z), furM[k % 3]); } }); this.tuft.position.set(...BURR); G.add(this.tuft);
    this.tweez = build((b) => { const st = col("steelB", "#dbe4ee"); for (const s of [-1, 1]) { rod(b, [s * 1.25, 0.05, 0], [s * 1.5, 1.7, 0], 0.13, st, undefined, 12); rod(b, [s * 1.5, 1.65, 0], [s * 0.35, 9, 0], 0.17, st, undefined, 12); b.add(new THREE.SphereGeometry(0.17, 12, 9).translate(s * 1.5, 1.68, 0), st); } }); G.add(this.tweez);
    // ---- the fur's loops in the grip of the burr ----
    const o20 = IN(BURR, [20, 0, 0]); this.big = spiky(2.3, 1.7, 0.72, 0.105, 74, -0.2); G.add(this.big); const f2 = build((b) => fur(b, 110, 8, 6, 3.1)); f2.position.set(...o20); G.add(f2);
    this.caught = build((b) => { for (let k = 0; k < 5; k++) { const x = -2.3 + k * 1.15, z = 0.9 + 0.25 * (k % 2); thread(b, 0, 1, 2.35, 0.86, 0.13, furM[k % 2 ? 0 : 2], new THREE.Matrix4().setPosition(x, 0, z), 30); if (k < 4) { const hm = new THREE.Matrix4().makeRotationY(1.15).multiply(new THREE.Matrix4().makeRotationZ(Math.PI)).setPosition(x, 1.72 + 3.7, z); thread(b, 0, 0.6, 3.7, 0.8, 0.12, tanL, hm, 30); const root = V(-0.4, 0, 0).applyMatrix4(hm), dx = root.x + 0.4, dz = root.z - 0.2, ys = 5.35 - Math.sqrt(Math.max(0.05, 2.3 * 2.3 - dx * dx - dz * dz)); b.add(new THREE.CylinderGeometry(0.5, 0.125, 0.75, 16).translate(root.x, ys - 0.1, root.z), tan); } } }); this.caught.position.set(...o20); G.add(this.caught);
    // ---- the strips ----
    this.cotton = new Rig(PEEL, "#a87a48", "#fff6e2", "#c99a62", "#9fb0a4", false); this.worn = new Rig(PEEL, "#a87a48", "#fff6e2", "#c99a62", "#9fb0a4", true); this.nylon = new Rig(PEEL, "#ffd23f", "#cfeaff", "#d8442f", "#2f78c8", false); G.add(this.cotton.g, this.worn.g, this.nylon.g);
    // ---- the bed of loops under the hot lamp ----
    const lm = lam("hotLoop", () => ({ color: "#ffd8b0", emissive: new THREE.Color("#a83a18"), emissiveIntensity: 0.5 })); this.bed = build((b) => b.add(boxGeo(V(-7, -0.6, -4), V(7, 0, 2.4), 1.6), weave("#8a3a3a"))); this.bed.position.set(...BED); for (let k = 0; k < 40; k++) { const x = -3.6 + (k % 8) * 1.03 + (Math.floor(k / 8) % 2) * 0.5, z = 1.5 - Math.floor(k / 8) * 1.15, g = build((b) => thread(b, 0, 1, 1.75, 0.82, 0.12, lm), false); g.position.set(x, 0, z); this.bedLoops.push(g); this.bed.add(g); } G.add(this.bed);
    // ---- snip: a row of loops, the front one is cut near its top ----
    const ny = col("nyH", "#fff0d8"), S0 = 2.7, SW = 1.3; this.snip = build((b) => { b.add(boxGeo(V(-9, -0.6, -4), V(9, 0, 2.2), 1.6), weave("#d8442f")); for (let r = 0; r < 3; r++) for (let k = -4; k <= 4; k++) { if (r === 0 && k === 0) continue; const m = new THREE.Matrix4().setPosition(k * 2.0 + (r % 2 ? 1 : 0), 0, -r * 1.35); if (k < 0) { thread(b, 0, HOOKU, S0, SW, 0.15, ny, m); thread(b, 0.86, 1, S0, SW, 0.15, ny, m, 8); } else if (r || k < 3) thread(b, 0, 1, S0, SW, 0.15, ny, m); } }); this.snip.position.set(...SNIP); G.add(this.snip);
    this.whole = build((b) => thread(b, 0, 1, S0, SW, 0.15, ny)); this.cut = build((b) => thread(b, 0, 0.72, S0, SW, 0.15, ny)); this.stub = build((b) => { thread(b, 0.76, 1, S0, SW, 0.15, ny); }); for (const g of [this.whole, this.cut, this.stub]) this.snip.add(g);
    this.blades = [blade(1), blade(-1)]; this.blades.forEach((g) => this.snip.add(g));
    // ---- one weak hook, one loop pulling at it ----
    this.one = build((b) => b.add(boxGeo(V(-6, -0.6, -3), V(6, 0, 2.2), 1.6), weave("#d8442f"))); this.one.position.set(...ONE); this.curls = [0, 0.2, 0.4, 0.6, 0.8, 1].map((o) => curl(o)); this.curls.forEach((g) => this.one.add(g)); this.pull = build((b) => { const bl = col("nyL", "#5fa8e8"); thread(b, 0, 1, 6, 1.05, 0.17, bl, new THREE.Matrix4().makeRotationX(Math.PI), 90); }); this.one.add(this.pull); G.add(this.one);
    // ---- the desk: microscope, hot lamp, heaps of strips, velvet and crochet hook ----
    const br = col("brassK", "#d9a441"), dk = col("scopeK", "#3a3a4a"), ir = col("setIron", "#4a4e5a");
    this.desk = build((b) => { b.add(boxGeo(V(-1.35, 0.76, 0.25), V(1.35, 0.84, 1.05), 0, true), plank("#a8683c")); b.add(boxGeo(V(-1.28, 0.56, 0.3), V(1.28, 0.76, 1.0)), plank("#8a5230")); for (const x of [-1.22, 1.22]) for (const z of [0.34, 0.96]) b.add(boxGeo(V(x - 0.05, 0, z - 0.05), V(x + 0.05, 0.6, z + 0.05)), plank("#8a5230")); b.add(new THREE.SphereGeometry(0.03, 10, 8).translate(0, 0.66, 1.02), br); }, false); this.desk.position.set(...STUDY); G.add(this.desk);
    this.scope = build((b) => { b.add(new THREE.CylinderGeometry(0.17, 0.2, 0.05, 24).translate(0, 0.865, 0), dk); rod(b, [0.13, 0.87, -0.02], [0.17, 1.25, -0.02], 0.028, br); rod(b, [0.17, 1.25, -0.02], [-0.02, 1.3, 0], 0.028, br); b.add(boxGeo(V(-0.12, 0.98, -0.1), V(0.14, 1.0, 0.1), 0, true), dk); b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.34, 18).rotateZ(0.32).translate(-0.06, 1.29, 0), br); b.add(new THREE.CylinderGeometry(0.036, 0.02, 0.1, 16).rotateZ(0.32).translate(0.01, 1.08, 0), dk); b.add(new THREE.CylinderGeometry(0.06, 0.045, 0.05, 18).rotateZ(0.32).translate(-0.125, 1.475, 0), dk); b.add(new THREE.SphereGeometry(0.045, 12, 8).translate(0.02, 1.02, 0), tan); b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 12).rotateX(Math.PI / 2).translate(0.15, 1.12, 0.03), br); }, false); this.scope.scale.setScalar(1); this.scope.position.set(...IN(STUDY, [0.36, 0, 0.62])); G.add(this.scope);
    this.lampG = build((b) => { b.add(new THREE.CylinderGeometry(0.13, 0.16, 0.05, 20).translate(0.5, 0.865, -0.05), ir); rod(b, [0.5, 0.87, -0.05], [0.56, 1.35, -0.05], 0.022, ir); rod(b, [0.56, 1.35, -0.05], [0.16, 1.5, 0], 0.022, ir); b.add(new THREE.CylinderGeometry(0.07, 0.24, 0.2, 24, 1, true).translate(0.08, 1.4, 0), col("lampSh", "#c8402c", true)); b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 16).translate(0.08, 1.51, 0), ir); b.add(boxGeo(V(-0.62, 0.84, -0.1), V(0.42, 0.875, 0.12)), weave("#2f78c8", 0.3)); }, false); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 1.5, 0.5) })); bulb.position.set(0.08, 1.33, 0); this.lampG.add(bulb); this.lampG.position.set(...IN(STUDY, [0, 0, 0.66])); G.add(this.lampG);
    this.lampGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.5), new THREE.MeshBasicMaterial({ map: ctex("redPool", 256, 256, (g) => { const gr = g.createRadialGradient(128, 90, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,120,60,0.9)"); gr.addColorStop(0.5, "rgba(240,70,30,0.3)"); gr.addColorStop(1, "rgba(200,40,20,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); this.lampGlow.layers.set(NOINK); this.lampGlow.position.set(0.08, 1.1, 0.3); this.lampG.add(this.lampGlow);
    this.flat = build((b) => { b.add(boxGeo(V(-0.6, 0.84, 0.5), V(0.6, 0.875, 0.72)), weave("#2f78c8", 0.3)); for (let k = 0; k < 24; k++) thread(b, 0, 1, 0.07, 0.045, 0.008, col("rl#cfeaff", "#cfeaff"), new THREE.Matrix4().setPosition(-0.57 + k * 0.05, 0.875, 0.68), 9); }, false); this.flat.position.set(...STUDY); G.add(this.flat);
    this.heaps = build((b) => { const cs = ["#d8442f", "#2f78c8", "#e0a83a", "#5f9a5a"], r = rng(12); for (let k = 0; k < 15; k++) { const s = k % 2 ? 1 : -1, x = s * (0.72 + 0.3 * (Math.floor(k / 2) % 2) + 0.05 * r()), l = Math.floor(k / 4), R = 0.13; b.add(new THREE.CylinderGeometry(R, R, 0.09, 24).translate(x, 0.885 + l * 0.093, 0.5 + 0.2 * r()), weave(cs[k % 4], 0.4)); b.add(new THREE.CylinderGeometry(0.045, 0.045, 0.094, 14).translate(x, 0.887 + l * 0.093, 0.5 + 0.2 * 0), col("scopeK", "#3a3a4a")); } }, false); this.heaps.position.set(...STUDY); G.add(this.heaps);
    this.velvet = build((b) => { const v = col("velvet", "#8a3a9a"), v2 = col("velvetL", "#b060c0"); b.add(new THREE.SphereGeometry(1, 30, 18).scale(0.27, 0.09, 0.21), v); for (const x of [-0.25, 0.25]) for (const z of [-0.19, 0.19]) { b.add(new THREE.SphereGeometry(0.035, 12, 9).translate(x * 0.98, 0, z * 0.98), br); } b.add(new THREE.SphereGeometry(1, 24, 12).scale(0.19, 0.045, 0.14).translate(-0.02, 0.058, -0.01), v2); }, false); G.add(this.velvet);
    this.crochet = build((b) => { const pts = [V(0, 0, 0), V(0, 0.42, 0), V(0, 0.5, 0)]; for (let i = 1; i <= 10; i++) { const a = Math.PI - (i / 10) * 3.7; pts.push(V(0.075 + 0.075 * Math.cos(a), 0.5 + 0.075 * Math.sin(a), 0)); } b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.024, 10, false), br); b.add(new THREE.SphereGeometry(0.024, 10, 8).translate(pts[12].x, pts[12].y, 0), br); b.add(new THREE.CylinderGeometry(0.036, 0.044, 0.22, 14).translate(0, 0.08, 0), plank("#a8683c")); b.add(new THREE.CylinderGeometry(0.11, 0.13, 0.05, 20).translate(0, -0.03, 0), plank("#8a5230")); }, false); G.add(this.crochet);
    // ---- the board he hangs on ----
    this.board = build((b) => { b.add(boxGeo(V(-0.95, 0, -0.1), V(0.95, 2.75, 0), 0, true), plank("#c8935c")); for (const s of [-1, 1]) { b.add(boxGeo(V(s * 0.95 - 0.07, 0, -0.14), V(s * 0.95 + 0.07, 2.85, 0.03), 0, true), plank("#8a5230")); rod(b, [s * 0.95, 2.2, -0.12], [s * 0.95, 0, -0.95], 0.04, plank("#8a5230")); } b.add(boxGeo(V(-0.62, 1.05, 0), V(0.62, 2.0, 0.035), 0.5), weave("#d8442f", 0.5)); }, false); this.board.position.set(...IN(STUDY, [0, 0, -0.32])); G.add(this.board);
    // ---- the tug rope, from the crowd to beyond the lens ----
    this.rope = build((b) => { const t = lam("tugR", () => ({ color: "#e2c088" })); b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-3.6, 1.05, 7.5), V(-1.0, 1.02, 2.4), V(0.35, 1.0, -0.4), V(3.4, 0.98, -8)]), 60, 0.045, 10, false), t); b.add(new THREE.SphereGeometry(0.09, 12, 9).translate(-0.72, 1.02, 1.9), col("shearR", "#d8442f")); }); this.rope.position.set(...TUG); G.add(this.rope);
  }

  update(p: PropPose) {
    const { id, f } = p, c = SHOTS[id - 1].crowd;
    // ---- the burr under the tweezers: tugged, tugged, not letting go ----
    const mB = c === "burr" || c === "micro"; this.burr.visible = mB; this.tweez.visible = c === "burr"; this.tuft.visible = mB;
    const tug = c === "burr" ? 1.1 * smooth((f - W.burrs2 - 14) / 16) * (1 - smooth((f - W.seeds - 14) / 5)) + 1.5 * smooth((f - W.dont) / 9) * (f < W.letgo + 3 ? 1 : 0) + (f >= W.letgo + 3 ? 0.35 * Math.exp(-(f - W.letgo - 3) / 6) * Math.cos((f - W.letgo) * 1.3) : 0) : 0, shake = tug > 0.9 ? 0.05 * Math.sin(f * 2.3) : 0;
    this.burr.position.set(BURR[0] + shake, BURR[1] + 2.05 + tug, BURR[2]); this.burr.rotation.set(0.08 * Math.sin(f * 0.07), 0.004 * f, 0.1 * tug * Math.sin(f * 0.4)); this.tuft.scale.set(1 - 0.18 * tug, 1.35 + tug, 1 - 0.18 * tug);
    const slip = c === "burr" && f >= W.letgo + 3 ? 1.6 * easeOut((f - W.letgo - 3) / 10) : 0; this.tweez.position.set(BURR[0] + shake, BURR[1] + 2.05 + tug + slip + 4 * (1 - smooth((f - 292) / 16)), BURR[2]);
    const sw = c === "micro" && f >= W.grabbed - 3 ? 0.32 * Math.sin((f - W.grabbed) * 0.42) * Math.exp(-(f - W.grabbed) / 22) + 0.05 * Math.sin(f * 0.13) : 0.05 * Math.sin(f * 0.13); this.big.position.set(BURR[0] + 20 - 0.4 + sw, 5.35, BURR[2] + 0.2); this.big.rotation.set(0.1, 0.35, sw * 0.4); this.caught.position.x = BURR[0] + 20 + sw; this.caught.rotation.z = -sw * 0.2;
    // ---- the strips ----
    const pk = peelAt(id, f), rig = c === "worn" ? this.worn : c === "pair" ? this.cotton : this.nylon; for (const r of [this.cotton, this.worn, this.nylon]) r.g.visible = r === rig && ["pair", "worn", "tug", "peel"].includes(c); if (rig.g.visible) rig.pose(pk.x, pk.gap + (c === "tug" ? 0.16 * smooth((f - W.hundreds2) / 14) + 0.03 * Math.sin(f * 1.1) : 0) + (c === "pair" && f >= W.stuck2 ? 0.07 * Math.sin((f - W.stuck2) * 0.9) * Math.exp(-(f - W.stuck2) / 7) : 0), f, c === "tug" ? 1 : 0);
    // ---- loops rising under the lamp ----
    this.bed.visible = c === "lamp"; this.bedLoops.forEach((g, k) => { const u = easeOut((f - CUT15B - 1 - (k % 8) * 0.9 - Math.floor(k / 8) * 0.6) / 11); g.scale.set(0.5 + 0.5 * u, Math.max(0.03, u * (1 + 0.1 * Math.sin(f * 0.5 + k) * (1 - u))), 0.5 + 0.5 * u); });
    // ---- the snip ----
    const at = W.top + 5, done = f >= at; this.snip.visible = c === "snip"; this.whole.visible = !done; this.cut.visible = this.stub.visible = done; const ring = done ? 0.3 * Math.exp(-(f - at) / 7) * Math.cos((f - at) * 0.85) : 0; this.cut.rotation.z = done ? 0.05 + 0.35 * ring : 0; this.cut.position.x = 0; this.stub.rotation.z = -0.1 * ring;
    const come = smooth((f - W.snip + 4) / 14), away = done ? smooth((f - at - 6) / 16) : 0, open = done ? 0.02 + 0.3 * smooth((f - at - 5) / 9) : 0.42 - 0.4 * smooth((f - at + 7) / 7) + (f < at - 7 ? 0.05 * Math.sin(f * 0.7) : 0);
    this.blades.forEach((g, k) => { g.position.set(3.35 + 5 * (1 - come) + 5.5 * away, 2.12 + 0.25 * away, 0); g.rotation.set(0, 0, (k ? 1 : -1) * open + 0.06); });
    // ---- one hook gives way ----
    this.one.visible = c === "weak"; const pu = smooth((f - W.little + 6) / (W.weak - W.little + 4)), off = f >= W.weak; const lvl = off ? Math.max(0, 2 - Math.floor((f - W.weak) / 3)) : Math.min(5, Math.floor(pu * 5.99)); this.curls.forEach((g, k) => (g.visible = k === lvl)); const lift = 1.0 * pu + (off ? 0.09 * (f - W.weak) ** 1.6 : 0); this.pull.position.set(0.62 + 0.18 * pu + (off ? 0.3 : 0), 7.15 + lift + (off ? 0 : 0.03 * Math.sin(f * 1.9) * pu), 0); this.pull.rotation.z = 0.02 * Math.sin(f * 0.4);
    // ---- the desk ----
    const room = SHOTS[id - 1].crowd; this.desk.visible = !["wall"].includes(room); this.scope.visible = room === "scope" || room === "wonder"; this.scope.position.x = STUDY[0] + (room === "wonder" ? 0.85 : 0.36);
    const lp = room === "lamp"; this.lampG.visible = lp && f < CUT15B; this.lampGlow.material = this.lampGlow.material as THREE.MeshBasicMaterial; (this.lampGlow.material as THREE.MeshBasicMaterial).opacity = 0.8 + 0.12 * Math.sin(f * 0.6); this.flat.visible = lp && f >= CUT15C || room === "nylon" && false; this.heaps.visible = room === "years";
    this.velvet.visible = this.crochet.visible = room === "words"; const u = smooth((f - W.velvet - 5) / 12), hop = Math.sin(Math.PI * smooth((f - W.andhook) / 12)) * 0.05; this.velvet.position.set(STUDY[0] - 0.36 + 0.13 * u, 0.93 + hop, STUDY[2] + 0.62); this.crochet.position.set(STUDY[0] + 0.36 - 0.18 * smooth((f - W.andhook + 6) / 12), 0.9 + hop, STUDY[2] + 0.68); this.crochet.scale.setScalar(easeOut((f - W.andhook + 8) / 8) || 0.001); this.velvet.scale.setScalar(1.15); this.crochet.rotation.z = 0.08 * Math.sin(f * 0.2); this.velvet.rotation.y = 0.25;
    this.board.visible = room === "wall"; this.rope.visible = room === "tug" && f >= CUT21B; this.rope.position.x = TUG[0] + 0.05 * Math.sin(f * 0.6);
  }
}
