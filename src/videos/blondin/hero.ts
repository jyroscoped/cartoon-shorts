// The things that move in "Breakfast on a Tightrope": the rope and its guy lines, the balancing pole, the stove, the
// wheelbarrow, the tour boat, the line with the bottle and with breakfast, and the two turning weights. update(p) is a
// pure function of shot id + frame.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "../../engine/build";
import { ctex, planksHD, rep } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { W, SHOTS, A, B, U, N, LOW, EDGE, BOAT, DECK, TURN, OV, CUT4B, CUT7B, CUT7C, CUT12, ropeAt, RP, rigAt, PropPose, V3, smooth, clamp01 } from "./story";

const TAU = Math.PI * 2, UP = V(0, 1, 0);
const col = (key: string, c: string, ds = false) => lam(key, () => ({ color: c, side: ds ? THREE.DoubleSide : THREE.FrontSide }));
const IN = (o: V3, d: V3): V3 => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];
const plank = (c: string) => lam("pl" + c, () => ({ map: rep(planksHD(), 0.5, 0.5), color: c }));

// ---------------- builders ----------------
export const rod = (b: Batch, p0: V3, p1: V3, r: number, mat: THREE.Material, m?: THREE.Matrix4, n = 8) => {
  const a = V(...p0), d = V(...p1).sub(a), len = d.length();
  b.add(new THREE.CylinderGeometry(r, r, len, n, 1).translate(0, len / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())).translate(a.x, a.y, a.z), mat, m);
};
export const tubeM = (b: Batch, pts: V3[], r: number, mat: THREE.Material, m?: THREE.Matrix4) =>
  b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => V(...q))), pts.length * 4, r, 8, false), mat, m);
const bx = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, m?: THREE.Matrix4, tile = 0) => b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile, true), mat, m);
const build = (f: (b: Batch) => void, shadow = true) => { const b = new Batch(), g = new THREE.Group(); f(b); b.build(g, shadow); return g; };

const hempTex = () => ctex("hemp", 128, 128, (g) => { g.fillStyle = "#e2c088"; g.fillRect(0, 0, 128, 128); g.lineWidth = 9; g.strokeStyle = "rgba(110,70,40,0.55)"; for (let k = -2; k < 5; k++) { g.beginPath(); g.moveTo(k * 32, 128); g.lineTo(k * 32 + 64, 0); g.stroke(); } });
const hemp = (rx: number, glow = 0.8) => lam("hemp" + rx, () => { const t = hempTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, 1); t.needsUpdate = true; return { map: t, emissive: new THREE.Color("#5a4526"), emissiveIntensity: glow }; });

/** flames behind the stove's open door */
const fireTex = () => ctex("stoveFire", 256, 192, (g) => {
  g.fillStyle = "#5a1a10"; g.fillRect(0, 0, 256, 192);
  for (const [c, k] of [["#e8481c", 1], ["#ff9a24", 0.7], ["#ffe36a", 0.4]] as const) for (let i = 0; i < 5; i++) { const x = 28 + i * 50, h = (150 - 34 * (i % 2) + 12 * (i % 3)) * k, w = 40 * (0.55 + 0.45 * k); g.fillStyle = c; g.beginPath(); g.moveTo(x - w, 192); g.quadraticCurveTo(x - w * 0.9, 192 - h * 0.5, x + 6, 192 - h); g.quadraticCurveTo(x + w * 0.9, 192 - h * 0.5, x + w, 192); g.fill(); }
});
/** the iron stove (feet at y = 0, its door toward +z), 0.8 m to the hot plate, a pipe at the back */
export const stoveGeo = (b: Batch, m?: THREE.Matrix4) => {
  const d = col("stoveIron", "#4a4656"), l = col("stoveEdge", "#6b6678"), br = col("brassK", "#d9a441");
  for (const x of [-0.24, 0.24]) for (const z of [-0.17, 0.17]) rod(b, [x * 1.12, 0, z * 1.12], [x, 0.24, z], 0.028, l, m);
  bx(b, -0.31, 0.22, -0.24, 0.31, 0.72, 0.24, d, m); bx(b, -0.36, 0.72, -0.28, 0.36, 0.78, 0.28, l, m); bx(b, -0.34, 0.18, -0.26, 0.34, 0.23, 0.26, l, m);
  bx(b, -0.2, 0.32, 0.24, 0.2, 0.62, 0.262, l, m); rod(b, [0.13, 0.47, 0.262], [0.13, 0.47, 0.31], 0.022, br, m);
  b.add(new THREE.CylinderGeometry(0.075, 0.075, 0.36, 14).translate(-0.2, 0.95, -0.14), d, m); b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 14).translate(-0.2, 1.14, -0.14), l, m);
  b.add(new THREE.CylinderGeometry(0.12, 0.12, 0.012, 18).translate(0.12, 0.787, 0.04), d, m);
};
/** a wooden wheelbarrow, its wheel toward +z at the origin, the handles back at -z */
export const barrowGeo = (b: Batch, m?: THREE.Matrix4) => {
  const w = plank("#c08a54"), d = plank("#8a5a3a"), ir = col("setIron", "#4a4e5a");
  b.add(new THREE.TorusGeometry(0.22, 0.035, 8, 26).rotateY(Math.PI / 2).translate(0, 0.26, 0), ir, m); for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI; rod(b, [0, 0.26 - 0.21 * Math.cos(a), -0.21 * Math.sin(a)], [0, 0.26 + 0.21 * Math.cos(a), 0.21 * Math.sin(a)], 0.018, d, m); } rod(b, [-0.16, 0.26, 0], [0.16, 0.26, 0], 0.03, ir, m);
  for (const s of [-1, 1]) { rod(b, [s * 0.14, 0.26, 0.02], [s * 0.3, 0.8, -1.42], 0.03, d, m); rod(b, [s * 0.24, 0.52, -0.7], [s * 0.26, 0.16, -0.76], 0.028, d, m); }
  bx(b, -0.27, 0.42, -0.98, 0.27, 0.47, -0.2, w, m);
  b.add(new THREE.BoxGeometry(0.04, 0.34, 0.86).rotateZ(-0.22).translate(0.33, 0.6, -0.6), w, m); b.add(new THREE.BoxGeometry(0.04, 0.34, 0.86).rotateZ(0.22).translate(-0.33, 0.6, -0.6), w, m);
  b.add(new THREE.BoxGeometry(0.62, 0.36, 0.04).rotateX(0.3).translate(0, 0.61, -0.16), w, m); b.add(new THREE.BoxGeometry(0.62, 0.32, 0.04).rotateX(-0.15).translate(0, 0.59, -1.0), w, m);
};
const flagTex = () => ctex("boatStripe", 256, 64, (g) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? "#fbf4e2" : "#d8483c"; g.fillRect(k * 32, 0, 32, 64); } });
/** the tour steamer: a pointed white hull, a red band, paddle boxes, a cabin with a striped awning, a black funnel */
const boatGeo = (b: Batch) => {
  const white = col("boatW", "#fbf5e6"), red = col("boatR", "#d8483c"), blue = col("boatB", "#2f5f86"), deck = plank("#d8a870"), dark = col("stoveIron", "#4a4656"), glass = col("boatG", "#6f90b8"), br = col("brassK", "#d9a441");
  const hull = (k: number, y0: number, y1: number, mat: THREE.Material) => {
    const s = new THREE.Shape(); s.moveTo(-9.2 * k, 0); s.quadraticCurveTo(-6.5, -2.9 * k, -2, -2.9 * k); s.lineTo(3, -2.9 * k); s.quadraticCurveTo(7, -2.7 * k, 9.8 * k, 0); s.quadraticCurveTo(7, 2.7 * k, 3, 2.9 * k); s.lineTo(-2, 2.9 * k); s.quadraticCurveTo(-6.5, 2.9 * k, -9.2 * k, 0);
    b.add(new THREE.ExtrudeGeometry(s, { depth: y1 - y0 - 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1, curveSegments: 14 }).rotateX(-Math.PI / 2).translate(0, y0 + 0.03, 0), mat);
  };
  hull(0.94, -0.3, 0.45, red); hull(1.0, 0.45, DECK - 0.12, white); hull(1.03, DECK - 0.12, DECK, deck); hull(1.012, 1.02, 1.16, blue);
  for (let k = 0; k < 9; k++) { const x = -5 + k * 1.25; bx(b, x - 0.03, DECK, 2.72, x + 0.03, DECK + 0.62, 2.78, white); bx(b, x - 0.03, DECK, -2.78, x + 0.03, DECK + 0.62, -2.72, white); }
  for (const z of [2.72, -2.78]) bx(b, -5.05, DECK + 0.6, z, 5.05, DECK + 0.67, z + 0.06, deck);
  bx(b, -4.6, DECK, -1.9, 3.6, DECK + 2.0, 0.4, white); for (let k = 0; k < 6; k++) bx(b, -4.1 + k * 1.3, DECK + 0.8, 0.4, -3.3 + k * 1.3, DECK + 1.6, 0.48, glass); bx(b, -4.9, DECK + 2.0, -2.2, 3.9, DECK + 2.14, 0.75, red);
  bx(b, 0.8, DECK + 2.14, -1.5, 3.0, DECK + 3.7, 0.1, white); bx(b, 1.0, DECK + 2.7, 0.1, 2.8, DECK + 3.3, 0.18, glass); bx(b, 0.6, DECK + 3.7, -1.7, 3.2, DECK + 3.82, 0.3, blue);
  b.add(new THREE.CylinderGeometry(0.5, 0.55, 3.6, 22).translate(-1.6, DECK + 3.8, -0.8), dark); b.add(new THREE.CylinderGeometry(0.56, 0.56, 0.6, 22).translate(-1.6, DECK + 4.7, -0.8), red); b.add(new THREE.CylinderGeometry(0.62, 0.55, 0.2, 22).translate(-1.6, DECK + 5.65, -0.8), br);
  for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(1.7, 1.7, 0.75, 30, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).rotateY(0).translate(-1.4, 1.0, s * 3.25), blue); bx(b, -3.1, 0.7, s * 3.25 - 0.38, 0.3, 1.02, s * 3.25 + 0.38, red); }
  b.add(new THREE.PlaneGeometry(3.2, 1.5).rotateX(-Math.PI / 2 + 0.12).translate(-3.4, DECK + 2.95, -0.7), lam("awn", () => ({ map: flagTex(), side: THREE.DoubleSide })));
  for (const x of [-4.9, -1.9]) for (const z of [-1.4, 0]) rod(b, [x, DECK + 2.1, z], [x, DECK + 3.0, z], 0.035, br);
  rod(b, [8.7, DECK, 0], [8.7, DECK + 3.2, 0], 0.05, deck); b.add(new THREE.PlaneGeometry(1.5, 0.7).translate(7.95, DECK + 2.8, 0), lam("awn", () => ({})));
};

/** a tapering set of the same line in three thicknesses: the thicker ones are for the far shots (else sub-pixel) */
const RAD = [0.045, 0.1, 0.27], POLE = [0.034, 0.045, 0.1], TWIST = [900, 420, 200], GLOW = [0.4, 0.6, 2.2];

export class Hero {
  group = new THREE.Group();
  private ropes: THREE.Group[] = []; private guys: THREE.Group[] = []; private poles: THREE.Group[] = [];
  private stove: THREE.Group; private glowDoor: THREE.Mesh; private barrow: THREE.Group; private boat: THREE.Group; private heap: THREE.Group;
  private line: THREE.Mesh; private bottle: THREE.Group; private basket: THREE.Group; private spins: THREE.Group[] = [];

  constructor() {
    const G = this.group, pts = Array.from({ length: 61 }, (_, i) => V(...ropeAt(i / 60)).sub(V(0, A[1], 0)));
    const back = (p: V3, s: number): V3 => [p[0] + U[0] * s, 0.7 - A[1], p[2] + U[2] * s];
    RAD.forEach((r, k) => {
      const rg = build((b) => {
        b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, r, k ? 8 : 10, false), hemp(TWIST[k], GLOW[k]));
        for (const [p, s] of [[A, -11.2], [B, 11.2]] as const) rod(b, [p[0], 0, p[2]], back(p, s), r, hemp(60), undefined, 8);
      }); if (k === 2) rg.traverse((o) => o.layers.set(NOINK)); rg.position.y = A[1]; this.ropes.push(rg); G.add(rg);
      const gg = build((b) => {
        for (const s of [0.07, 0.14, 0.21, 0.79, 0.86, 0.93]) for (const q of [-1, 1]) {
          const p = ropeAt(s), e = s < 0.5 ? -1 : 1, z = (e < 0 ? A[2] : B[2]) + q * (14 + 90 * Math.min(s, 1 - s)); rod(b, p, [e * (EDGE + 0.3), -0.6, e < 0 && z < -96 ? -96 : z], r * 0.42, hemp(200), undefined, 6);
        }
      }, false); this.guys.push(gg); G.add(gg);
      const L = 2.85, pg = build((b) => { b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([-1, -0.5, 0, 0.5, 1].map((u) => V(u * L, -0.3 * u * u, 0))), 24, POLE[k], 10, false), plank("#b8683c")); for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(POLE[k] * 1.5, 12, 8).translate(s * L, -0.3, 0), col("poleTip", "#d8483c")); });
      this.poles.push(pg); G.add(pg);
    });
    this.stove = build((b) => stoveGeo(b)); this.barrow = build((b) => barrowGeo(b));
    this.glowDoor = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.25).translate(-0.01, 0.47, 0.268), new THREE.MeshBasicMaterial({ map: fireTex(), color: new THREE.Color(2.6, 0.95, 0.22) })); this.stove.add(this.glowDoor);
    this.boat = build((b) => boatGeo(b)); G.add(this.stove, this.barrow, this.boat);
    this.heap = build((b) => { stoveGeo(b, new THREE.Matrix4().makeRotationY(0.2).setPosition(-1.15, 0, -1.7)); barrowGeo(b, new THREE.Matrix4().makeRotationY(0.9).setPosition(0.85, 0, -1.5)); rod(b, [-0.5, 0, -2.0], [0.25, 3.0, -2.3], 0.045, plank("#b8683c")); });
    this.heap.position.set(...OV); G.add(this.heap);
    const lm = hemp(40); this.line = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 8).translate(0, -0.5, 0), lm); this.line.layers.set(NOINK); G.add(this.line);
    this.bottle = build((b) => { const g = col("botG", "#3f7a52"); b.add(new THREE.CylinderGeometry(0.055, 0.055, 0.2, 14).translate(0, -0.33, 0), g); b.add(new THREE.CylinderGeometry(0.02, 0.055, 0.07, 14).translate(0, -0.2, 0), g); b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.13, 12).translate(0, -0.1, 0), g); b.add(new THREE.CylinderGeometry(0.057, 0.057, 0.09, 14).translate(0, -0.34, 0), col("botL", "#f6ecd0")); b.add(new THREE.CylinderGeometry(0.024, 0.024, 0.05, 10).translate(0, -0.02, 0), col("botC", "#c89a5a")); });
    this.basket = build((b) => { b.add(new THREE.CylinderGeometry(0.3, 0.24, 0.05, 22).translate(0, -0.5, 0), col("panIron", "#3a3642")); b.add(new THREE.SphereGeometry(0.22, 20, 10).scale(1, 0.32, 0.8).translate(0, -0.46, 0), col("egg", "#ffd04a")); for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.5; rod(b, [0.28 * Math.cos(a), -0.48, 0.28 * Math.sin(a)], [0, 0, 0], 0.012, hemp(4)); } });
    G.add(this.bottle, this.basket);
    // the two turning bars: the same two balls, near the middle and far from it
    for (const far of [0, 1]) {
      const g = build((b) => { const r = far ? 0.68 : 0.2; b.add(boxGeo(V(-0.8, -0.035, -0.03), V(0.8, 0.035, 0.03), 0, true), plank("#c08a54")); for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(0.17, 24, 16).translate(s * r, 0, 0), col("ballR", "#d8483c")); b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 14).rotateX(Math.PI / 2).translate(0, 0, 0.05), col("brassK", "#d9a441")); });
      g.position.set(...IN(TURN, [far ? 0.95 : -0.95, 1.55, 0.14])); this.spins.push(g); G.add(g);
    }
  }

  private hang(top: V3, len: number, r: number) { this.line.visible = len > 0.03; this.line.position.set(...top); this.line.scale.set(r, Math.max(0.03, len), r); }

  update(p: PropPose) {
    const { id, f, t, cam } = p, c = SHOTS[id - 1].crowd, rig = rigAt(id, f), far = id >= 18 && id <= 19 || id === 22;
    const foot = rig ? ropeAt(rig.s) : null, dist = foot ? Math.hypot(cam[0] - foot[0], cam[1] - foot[1], cam[2] - foot[2]) : c === "stretch" ? (f >= CUT4B ? 99 : 30) : c === "view" || c === "arrive" ? 99 : c === "crowd" ? 9 : 60;
    const lv = dist < 10 ? 0 : dist < 44 ? 1 : 2;
    // ---- the rope: pulled tight in shot 4 ----
    const up = !(id === 2 || id === 3), slack = c === "stretch" && f < CUT4B ? 1 + 2.6 * (1 - smooth((f - W.stretched + 4) / 34)) + 0.05 * Math.sin((f - W.gorge) * 0.7) * Math.exp(-Math.max(0, f - W.gorge) / 10) : 1;
    this.ropes.forEach((g, k) => { g.visible = up && !far && k === lv; g.scale.y = slack; }); this.guys.forEach((g, k) => (g.visible = up && !far && k === lv && c !== "stretch" && c !== "crowd" && !(c === "bottle" && f >= CUT7B && f < CUT7C) && !(c === "lower" && f >= W.lowered2 - 6)));
    // ---- the pole: across the view, through his hands, leaning with him ----
    const pole = !!rig && rig.pole; this.poles.forEach((g, k) => (g.visible = pole && k === (dist < 14 ? 0 : dist < 44 ? 1 : 2)));
    const vx = foot ? cam[0] - foot[0] : 0, vz = foot ? cam[2] - foot[2] : 1, vl = Math.hypot(vx, vz) || 1, R: V3 = [vz / vl, 0, -vx / vl], F: V3 = [vx / vl, 0, vz / vl];
    if (pole && foot) {
      const s = Math.sin(rig!.roll), k = Math.cos(rig!.roll), h = 0.94, lag = -0.35 * rig!.roll;
      const at: V3 = [foot[0] - R[0] * h * s + F[0] * 0.3, foot[1] + h * k, foot[2] - R[2] * h * s + F[2] * 0.3];
      const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(...R), UP, V(...F))).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), rig!.roll + lag));
      for (const g of this.poles) { g.position.set(...at); g.quaternion.copy(q); }
    }
    // ---- the stove: on the rope before him, or on his back ----
    const onBack = c === "stove" && f < CUT12, cook = c === "hook" || (c === "stove" && !onBack) || c === "lower";
    this.stove.visible = (onBack || cook) && !!foot;
    if (foot && this.stove.visible) {
      if (onBack) { const s = Math.sin(rig!.roll), k = Math.cos(rig!.roll), h = 0.5; this.stove.scale.setScalar(1.3); this.stove.position.set(foot[0] - F[0] * 0.42 - R[0] * h * s, foot[1] + h * k, foot[2] - F[2] * 0.42 - R[2] * h * s); this.stove.rotation.set(0, Math.atan2(F[0], F[2]), rig!.roll, "YXZ"); }
      else { const small = c === "lower" && f >= W.lowered2 - 6, o = RP(rig!.s, c === "lower" ? (small ? -3.4 : -1.15) : 0.85, 0, 0.02); this.stove.scale.setScalar(small ? 2.4 : 0.76); this.stove.position.set(...o); this.stove.rotation.set(0, Math.atan2(F[0], F[2]) - 0.35, 0.012 * Math.sin(t * 5), "YXZ"); }
    }
    this.glowDoor.visible = c === "hook" || c === "lower" || (c === "stove" && f >= W.lit - 1); (this.glowDoor.material as THREE.MeshBasicMaterial).color.setScalar(1.55 + 0.25 * Math.sin(f * 0.9)); this.glowDoor.scale.x = Math.floor(f / 4) % 2 ? -1 : 1;
    // ---- the wheelbarrow on the rope ----
    this.barrow.visible = c === "barrow"; if (foot && this.barrow.visible) { this.barrow.position.set(...RP(rig!.s, 1.5, 0, 0.03)); this.barrow.rotation.set(0, Math.atan2(U[0], U[2]), 0.6 * rig!.roll, "YXZ"); }
    this.heap.visible = c === "heap";
    // ---- the boat ----
    this.boat.visible = !far; const bp: V3 = c === "hook" ? RP(0.5, -30, 17, 0) : BOAT; this.boat.position.set(bp[0], BOAT[1] + 0.12 * Math.sin(t * 1.4), bp[2]); this.boat.rotation.set(0.012 * Math.sin(t * 1.1), 0, 0.014 * Math.sin(t * 1.3));
    // ---- the line to the boat, the bottle, the breakfast ----
    this.bottle.visible = this.basket.visible = this.line.visible = false;
    if (foot && c === "bottle" && f >= CUT7B) {
      const H = foot[1] - LOW - DECK - 1.5;
      if (f < CUT7C) { this.hang([foot[0] + 0.5, foot[1] + 0.3, foot[2] + 0.4], H * smooth((f - CUT7B + 8) / (W.boat - CUT7B + 6)), 0.09); }
      else {
        const u = smooth((f - CUT7C) / (W.bottle - CUT7C - 1)), top = IN(foot, [R[0] * 0.3 + F[0] * 0.2, 0.56, R[2] * 0.3 + F[2] * 0.2]), len = 1.9 - 1.75 * u;
        if (f < W.bottle - 1) { this.hang(top, len, 0.014); this.bottle.visible = true; this.bottle.scale.setScalar(1.35); this.bottle.position.set(top[0], top[1] - len, top[2]); this.bottle.rotation.z = 0.12 * Math.sin(t * 7) * (1 - 0.6 * u); }
      }
    }
    if (foot && c === "lower") {
      const close = f < W.lowered2 - 6;
      if (close) { const top = IN(foot, [R[0] * 0.3 + F[0] * 0.24, 0.62, R[2] * 0.3 + F[2] * 0.24]), len = 0.12 + 0.9 * smooth((f - W.omelette3 - 8) / 26); this.hang(top, len, 0.014); this.basket.visible = true; this.basket.scale.setScalar(0.9); this.basket.position.set(top[0], top[1] - len, top[2]); }
      else { const H = foot[1] - LOW - DECK - 2.0, len = H * smooth((f - W.lowered2 + 12) / (W.boat2 - W.lowered2 + 4)); this.hang([foot[0] + 0.5, foot[1] + 0.3, foot[2] + 0.4], len, 0.09); this.basket.visible = true; this.basket.scale.setScalar(3.2); this.basket.position.set(foot[0] + 0.5, foot[1] + 0.3 - len + 1.5, foot[2] + 0.4); }
    }
    // ---- weights near the middle whirl, weights far from it creep ----
    const w = Math.max(0, f - W.far + 8) / 30; this.spins[0].rotation.z = 0.12 - 9.5 * w; this.spins[1].rotation.z = -0.1 - 0.75 * w * w * 0.8;
    void N; void clamp01;
  }
}
