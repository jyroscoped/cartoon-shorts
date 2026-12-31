// The things that move in "He Pedalled a Plane to France": our own storybook Albatross (clear wing, foam ribs, one long
// boom, the pod with its cranks, a big slow propeller), the tow boat, the airliner, the scales, the table map, the wing
// slice with its air, the little jet. update(p) is a pure function of shot id + frame.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad } from "../../engine/build";
import { ctex, planksHD, rep, facadeHD } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { W, SHOTS, SHED, FIELD, OFFICE, SLICE, JET, OPEN, planeAt, PropPose, V3, smooth, easeOut, CUT3C } from "./story";

const TAU = Math.PI * 2, UP = V(0, 1, 0);
export const col = (key: string, c: string, ds = false) => lam(key, () => ({ color: c, side: ds ? THREE.DoubleSide : THREE.FrontSide }));
const IN = (o: V3, d: V3): V3 => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];
export const plank = (c: string) => lam("pl" + c, () => ({ map: rep(planksHD(), 0.5, 0.5), color: c }));
export const rod = (b: Batch, p0: V3, p1: V3, r: number, mat: THREE.Material, m?: THREE.Matrix4, n = 8) => {
  const a = V(...p0), d = V(...p1).sub(a), len = d.length();
  b.add(new THREE.CylinderGeometry(r, r, len, n, 1).translate(0, len / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())).translate(a.x, a.y, a.z), mat, m);
};
export const build = (f: (b: Batch) => void, shadow = true) => { const b = new Batch(), g = new THREE.Group(); f(b); b.build(g, shadow); return g; };
/** clear plastic film: see-through, drawn after the solid parts, no outline of its own */
export const filmMat = (k = 0.34, c = "#eaf6ff") => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: k, side: THREE.DoubleSide, depthWrite: false });
const film = (g: THREE.Group, geos: THREE.BufferGeometry[], k?: number, c?: string) => { const m = filmMat(k, c); for (const q of geos) { const s = new THREE.Mesh(q, m); s.layers.set(NOINK); s.renderOrder = 0.4; g.add(s); } };

/** the wing's section (x forward, chord 1), upper or lower side */
export const section = (u: number, up: boolean) => { const t = 0.115 * (2.97 * Math.sqrt(u) - 1.26 * u - 3.516 * u * u + 2.843 * u ** 3 - 1.036 * u ** 4) * 1.0, c = 0.09 * 4 * u * (1 - u); return up ? c + t * 0.62 : c * 0.82 - t * 0.42; };
const ribGeo = (chord: number, th = 0.03) => { const s = new THREE.Shape(), n = 14; s.moveTo(0, 0); for (let i = 1; i <= n; i++) s.lineTo((-i / n) * chord, section(i / n, true) * chord); for (let i = n - 1; i >= 0; i--) s.lineTo((-i / n) * chord, section(i / n, false) * chord); return new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1 }).translate(0, 0, -th / 2); };
/** a lofted wing skin from z0 to z1 */
const skin = (st: { z: number; x: number; y: number; c: number }[], up: boolean) => { const n = 12, pos: number[] = [], idx: number[] = []; st.forEach((s) => { for (let i = 0; i <= n; i++) { const u = (i / n) ** 1.4; pos.push(s.x - u * s.c, s.y + section(u, up) * s.c, s.z); } }); for (let a = 0; a < st.length - 1; a++) for (let i = 0; i < n; i++) { const k = a * (n + 1) + i; idx.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
const SPAN = 14.6, WY = 2.36;
const wingAt = (z: number) => { const a = Math.abs(z), k = a / SPAN; return { z, x: 0.62 - 0.25 * k * k, y: WY + 0.02 * a + 0.9 * k ** 2.6, c: 1.85 - 0.95 * k ** 1.7 }; };

/** the plane: origin = floor of the pod, nose toward +x */
const buildPlane = () => {
  const g = new THREE.Group(), carbon = col("carbon", "#3d4250"), foam = col("foamR", "#fff6df"), red = col("tapeR", "#e0452f"), wire = col("wireG", "#59606e");
  g.add(build((b) => {
    for (let k = -22; k <= 22; k++) { const s = wingAt((k / 22) * SPAN); b.add(ribGeo(s.c), Math.abs(k) === 22 || k % 11 === 0 ? red : foam, new THREE.Matrix4().setPosition(s.x, s.y, s.z)); }
    for (let k = -22; k < 22; k++) { const s = wingAt((k / 22) * SPAN), e = wingAt(((k + 1) / 22) * SPAN); for (const [u, r] of [[0.0, 0.05], [0.3, 0.055], [1, 0.018]] as const) { const h = (q: typeof s): V3 => [q.x - u * q.c, q.y + (u === 0.3 ? 0.06 : 0) * q.c, q.z]; rod(b, h(s), h(e), r, u === 0 ? red : carbon, undefined, 7); } }
    // king post, wires, boom, canard
    rod(b, [0.05, 2.0, 0], [0.05, 3.7, 0], 0.035, carbon); for (const s of [-1, 1]) for (const z of [5, 9.8]) { const q = wingAt(s * z); rod(b, [0.05, 3.68, 0], [q.x - 0.5, q.y + 0.2, q.z], 0.009, wire, undefined, 5); rod(b, [0.05, 0.1, 0], [q.x - 0.5, q.y + 0.05, q.z], 0.009, wire, undefined, 5); }
    rod(b, [-2.35, 2.12, 0], [4.7, 2.18, 0], 0.045, carbon); for (let k = -5; k <= 5; k++) b.add(ribGeo(0.78, 0.02), k % 5 ? foam : red, new THREE.Matrix4().setPosition(5.05, 2.14, k * 0.42)); rod(b, [4.82, 2.2, -2.1], [4.82, 2.2, 2.1], 0.03, carbon);
    rod(b, [0.05, 3.68, 0], [4.7, 2.2, 0], 0.009, wire, undefined, 5); rod(b, [0.05, 3.68, 0], [-2.3, 2.14, 0], 0.009, wire, undefined, 5);
    // pod frame, drive to the propeller, two little wheels
    rod(b, [0.12, 0.08, 0], [0.05, 2.35, 0], 0.03, carbon); rod(b, [-0.5, 0.1, 0], [0.95, 0.1, 0], 0.03, carbon); rod(b, [-0.5, 0.1, 0], [-0.72, 2.2, 0], 0.024, carbon); rod(b, [0.95, 0.1, 0], [0.98, 1.0, 0], 0.02, carbon); rod(b, [0.98, 1.0, 0], [0.62, 2.35, 0], 0.02, carbon);
    for (const x of [-0.35, 0.72]) b.add(new THREE.TorusGeometry(0.1, 0.035, 8, 18).translate(x, -0.02, 0), carbon);
    rod(b, [-0.3, 2.1, 0], [-2.35, 2.1, 0], 0.03, carbon);
  }));
  const st = Array.from({ length: 23 }, (_, k) => wingAt(((k - 11) / 11) * SPAN)); film(g, [skin(st, true), skin(st, false)], 0.42);
  film(g, [skin(Array.from({ length: 5 }, (_, k) => ({ z: (k - 2) * 1.05, x: 5.05, y: 2.14, c: 0.78 })), true)], 0.45);
  // the pod's clear skin: a teardrop, only its far side and its nose are filmed so the pilot stays crisp
  const sh = new THREE.Shape(); sh.moveTo(1.05, 0.3); sh.bezierCurveTo(1.2, 1.1, 1.0, 2.0, 0.62, 2.34); sh.lineTo(-0.72, 2.24); sh.bezierCurveTo(-1.05, 1.5, -0.85, 0.5, -0.5, 0.04); sh.lineTo(0.8, 0.03); sh.closePath(); film(g, [new THREE.ShapeGeometry(sh, 20).translate(0, 0, -0.42)], 0.3);
  g.add(build((b) => { const pts = sh.getPoints(20).map((p) => V(p.x, p.y, -0.42)); b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 90, 0.016, 6, true), foam); const z = pts.map((p) => V(p.x, p.y, 0.42)); b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(z, true), 90, 0.012, 6, true), foam); }, false));
  const prop = build((b) => { b.add(new THREE.SphereGeometry(0.11, 14, 10).scale(1.5, 1, 1), red); for (const s of [0, Math.PI]) { const q = new THREE.Shape(); q.moveTo(0.05, 0); q.bezierCurveTo(0.1, 0.6, 0.2, 1.1, 0.1, 1.95); q.lineTo(0, 2.0); q.bezierCurveTo(-0.12, 1.2, -0.08, 0.5, -0.05, 0); b.add(new THREE.ExtrudeGeometry(q, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1 }).rotateY(1.05), foam, new THREE.Matrix4().makeRotationX(s)); } }); prop.position.set(-2.42, 2.1, 0); g.add(prop);
  return { g, prop };
};

// ---------------- the airliner ----------------
const buildLiner = (b: Batch) => {
  const wh = col("linW", "#f6f7f4"), bl = col("linB", "#2f6fb8"), gy = col("linG", "#aeb6c2"), dk = col("linD", "#39414f"), or = col("linO", "#f0a03a");
  b.add(new THREE.CylinderGeometry(1.95, 1.95, 21, 30).rotateX(Math.PI / 2).translate(0, 4.0, -8), wh); b.add(new THREE.SphereGeometry(1.95, 30, 20).scale(1, 1, 1.5).translate(0, 4.0, 2.5), wh); b.add(new THREE.ConeGeometry(1.95, 7, 30).rotateX(-Math.PI / 2).translate(0, 4.3, -22), wh);
  for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(1.96, 1.96, 20.8, 14, 1, true, s > 0 ? 1.35 : -1.75, 0.4).rotateX(Math.PI / 2).translate(0, 4.0, -8), lam("linBd", () => ({ color: "#2f6fb8", side: THREE.DoubleSide }))); const w = new THREE.Shape(); w.moveTo(0, 0); w.lineTo(13.0, -4.6); w.lineTo(13.0, -6.2); w.lineTo(0, -5.4); b.add(new THREE.ExtrudeGeometry(w, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 1 }).rotateX(Math.PI / 2).rotateZ(0.06).scale(s, 1, 1).translate(s * 1.5, 3.2, -4), lam("linGd", () => ({ color: "#c3cad4", side: THREE.DoubleSide })));
    b.add(new THREE.CylinderGeometry(0.72, 0.62, 3.0, 22).rotateX(Math.PI / 2).translate(s * 5.2, 2.35, -4.2), bl); b.add(new THREE.CylinderGeometry(0.6, 0.6, 0.1, 22).rotateX(Math.PI / 2).translate(s * 5.2, 2.35, -2.68), dk); b.add(new THREE.TorusGeometry(0.68, 0.09, 10, 26).translate(s * 5.2, 2.35, -2.7), gy); b.add(new THREE.CylinderGeometry(0.45, 0.45, 0.4, 16).rotateZ(Math.PI / 2).translate(s * 2.3, 0.45, -6), dk); rod(b, [s * 2.2, 0.5, -6], [s * 1.6, 3, -6], 0.12, gy); const t = new THREE.Shape(); t.moveTo(0, 0); t.lineTo(4.6, -2); t.lineTo(4.6, -3); t.lineTo(0, -2.6); b.add(new THREE.ExtrudeGeometry(t, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 1 }).rotateX(Math.PI / 2).scale(s, 1, 1).translate(0, 4.9, -20.5), lam("linGd", () => ({ color: "#c3cad4", side: THREE.DoubleSide }))); }
  b.add(boxGeo(V(-0.12, 4.5, -25), V(0.12, 10.6, -21.6)), or); for (const [x, a] of [[-0.75, 0.32], [0, 0], [0.75, -0.32]] as const) b.add(new THREE.PlaneGeometry(0.68, 0.5).rotateX(-0.42).rotateY(-a).translate(x, 4.95, 5.12 - Math.abs(x) * 0.5), dk); rod(b, [0, 0.4, 1.2], [0, 2.3, 1.2], 0.13, gy); b.add(new THREE.CylinderGeometry(0.38, 0.38, 0.4, 16).rotateZ(Math.PI / 2).translate(0, 0.38, 1.2), dk);
};

export class Hero {
  group = new THREE.Group(); private plane: THREE.Group; private prop: THREE.Group; private liner: THREE.Group; private scale: THREE.Group; private beam: THREE.Group; private bundle: THREE.Group; private mini: THREE.Group;
  private boat: THREE.Group; private map: THREE.Group; private mapPlane: THREE.Group; private slice: THREE.Group; private jet: THREE.Group; private flame: THREE.Mesh; private bench: THREE.Group; private desk: THREE.Group; private hatch: THREE.Group; private puffs: THREE.Mesh[] = [];
  constructor() {
    const G = this.group, pl = buildPlane(); this.plane = pl.g; this.prop = pl.prop; G.add(this.plane);
    this.liner = build(buildLiner); this.liner.position.set(...IN(FIELD, [0, 0, -13])); G.add(this.liner);
    // the scales: a beam on a post, a seat at one end, the plane (small, for the joke: folded) at the other
    const red = col("tapeR", "#e0452f"), wd = plank("#c8935c"), foam = col("foamR", "#fff6df"), carbon = col("carbon", "#3d4250"), br = col("brassK", "#d9a441");
    this.scale = build((b) => { b.add(new THREE.ConeGeometry(0.55, 1.35, 4).rotateY(Math.PI / 4).translate(0, 0.67, 0), red); }); this.beam = build((b) => { b.add(boxGeo(V(-2.2, -0.06, -0.24), V(2.2, 0.06, 0.24), 0, true), wd); b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.62, 16).rotateX(Math.PI / 2), br); }); this.beam.position.set(0, 1.4, 0); this.scale.add(this.beam); this.scale.position.set(...IN(FIELD, [60, 0, 0])); G.add(this.scale);
    this.bundle = build((b) => { for (let k = 0; k < 9; k++) rod(b, [-0.7, 0.14 + 0.09 * (k % 3), -0.2 + 0.2 * Math.floor(k / 3)], [0.75, 0.14 + 0.09 * (k % 3), -0.2 + 0.2 * Math.floor(k / 3)], 0.04, k % 2 ? carbon : foam); for (const x of [-0.4, 0.4]) b.add(new THREE.TorusGeometry(0.3, 0.035, 8, 22).rotateY(Math.PI / 2).scale(1, 0.75, 1.1).translate(x, 0.24, 0), red); for (let k = 0; k < 5; k++) b.add(ribGeo(1.1, 0.03), foam, new THREE.Matrix4().makeRotationZ(1.2).setPosition(-0.25 + 0.16 * k, 0.4, -0.12 + 0.06 * k)); b.add(new THREE.CylinderGeometry(0.15, 0.15, 0.95, 18).rotateZ(Math.PI / 2).translate(0.05, 0.62, 0.18), col("filmRoll", "#cfe6f6")); }); this.bundle.position.set(1.55, 0.06, 0); this.beam.add(this.bundle);
    this.mini = new THREE.Group();
    // the tow boat: an orange inflatable with an outboard motor
    this.boat = build((b) => { const or = col("boatO", "#f07a2c"), dk = col("boatK", "#3a3f4c"); for (const s of [-1, 1]) { b.add(new THREE.CapsuleGeometry(0.27, 3.0, 8, 18).rotateZ(Math.PI / 2).translate(-0.2, 0.22, s * 0.72), or); rod(b, [1.3, 0.24, s * 0.7], [2.05, 0.42, 0], 0.26, or, undefined, 16); } b.add(new THREE.SphereGeometry(0.27, 16, 12).translate(2.05, 0.42, 0), or); b.add(boxGeo(V(-1.7, 0.02, -0.65), V(1.4, 0.12, 0.65)), dk); b.add(boxGeo(V(-1.95, 0.1, -0.55), V(-1.78, 0.62, 0.55)), wd); b.add(boxGeo(V(-2.3, 0.5, -0.17), V(-1.85, 0.95, 0.17), 0, true), dk); rod(b, [-2.1, 0.5, 0], [-2.1, -0.4, 0], 0.07, dk); for (const x of [-0.9, 0.3]) b.add(boxGeo(V(x - 0.13, 0.3, -0.62), V(x + 0.13, 0.36, 0.62)), wd); }); G.add(this.boat);
    // the Channel on a table: two painted plaster coasts, blue water, a dotted line of pins, a tiny plane on a wire
    this.map = build((b) => { b.add(boxGeo(V(-1.3, 0.72, -0.1), V(1.3, 0.8, 1.05), 0, true), plank("#a8683c")); for (const x of [-1.2, 1.2]) for (const z of [0, 0.95]) b.add(boxGeo(V(x - 0.05, 0, z - 0.05), V(x + 0.05, 0.75, z + 0.05)), plank("#8a5230")); b.add(boxGeo(V(-1.1, 0.8, 0), V(1.1, 0.86, 0.95)), col("mapSea", "#4f9ccc")); const gr = col("mapG", "#7fae5c"), ch = col("mapC", "#f6f3e8"), blob = (x: number, z: number, r: number, m: THREE.Material, y: number, h: number) => b.add(new THREE.CylinderGeometry(r, r * 1.05, h, 22).translate(x, y, z), m); for (const [x, z, r] of [[-0.92, 0.2, 0.2], [-0.95, 0.55, 0.22], [-0.8, 0.34, 0.17], [-0.95, 0.82, 0.14]] as const) { blob(x, z, r, ch, 0.9, 0.12); blob(x, z, r, gr, 0.97, 0.03); } for (const [x, z, r] of [[0.95, 0.15, 0.18], [0.9, 0.48, 0.23], [0.96, 0.8, 0.18], [0.78, 0.62, 0.14]] as const) { blob(x, z, r, col("mapF", "#e4c890"), 0.89, 0.08); blob(x, z, r * 0.95, gr, 0.94, 0.03); } for (let k = 0; k < 9; k++) b.add(new THREE.SphereGeometry(0.018, 10, 8).translate(-0.6 + k * 0.145, 0.875, 0.4 + 0.05 * Math.sin(k)), red); }, false); this.map.position.set(...OFFICE); G.add(this.map);
    this.mapPlane = build((b) => { b.add(boxGeo(V(-0.035, 0, -0.3), V(0.035, 0.012, 0.3), 0, true), foam); rod(b, [-0.09, 0, 0], [0.2, 0, 0], 0.007, carbon); b.add(boxGeo(V(0.17, 0, -0.07), V(0.2, 0.01, 0.07), 0, true), red); b.add(new THREE.SphereGeometry(0.035, 12, 9).translate(0, -0.05, 0), red); b.add(boxGeo(V(-0.1, -0.05, -0.008), V(-0.09, 0.05, 0.008)), red); }, false); this.map.add(this.mapPlane);
    // a slice of wing
    this.slice = build((b) => { b.add(ribGeo(5.2, 1.5), col("sliceW", "#fff3da")); for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.16 + 0.05 * (k % 2), 0.16 + 0.05 * (k % 2), 1.62, 20).rotateX(Math.PI / 2).translate(-0.9 - k * 0.95, 0.55 - 0.05 * k, 0), carbon); }); G.add(this.slice);
    // the little jet: stub wings, an engine as big as itself
    this.jet = build((b) => { const r2 = col("jetR", "#e0452f"), w2 = col("jetW", "#f8f5ea"), dk = col("scopeK", "#3a3a4a"), st = col("steelB", "#b9c4d2"); b.add(new THREE.CapsuleGeometry(0.62, 2.0, 10, 26).rotateZ(Math.PI / 2), r2); b.add(new THREE.ConeGeometry(0.6, 1.0, 24).rotateZ(-Math.PI / 2).translate(1.95, 0, 0), w2); b.add(boxGeo(V(-0.35, -0.2, 0.3), V(0.4, -0.08, 1.35), 0, true), w2); b.add(boxGeo(V(-0.35, -0.2, -1.35), V(0.4, -0.08, -0.3), 0, true), w2); b.add(new THREE.CylinderGeometry(1.0, 0.82, 1.9, 28).rotateZ(Math.PI / 2).translate(-1.5, 0.35, 0), st); b.add(new THREE.TorusGeometry(0.98, 0.13, 12, 30).rotateY(Math.PI / 2).translate(-0.55, 0.35, 0), w2); b.add(new THREE.CylinderGeometry(0.72, 0.62, 0.4, 26).rotateZ(Math.PI / 2).translate(-2.55, 0.35, 0), dk); for (let k = 0; k < 4; k++) b.add(new THREE.TorusGeometry(0.98 - 0.035 * k, 0.035, 8, 30).rotateY(Math.PI / 2).translate(-0.85 - 0.42 * k, 0.35, 0), dk); b.add(boxGeo(V(-1.6, 1.2, -0.06), V(-0.9, 2.1, 0.06), 0, true), r2); }); G.add(this.jet);
    this.flame = new THREE.Mesh(new THREE.ConeGeometry(0.62, 2.6, 20, 1, true).rotateZ(Math.PI / 2).translate(-1.3, 0, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.5, 0.4), transparent: true, opacity: 0.9, side: THREE.DoubleSide })); this.flame.position.set(-2.7, 0.35, 0); this.flame.layers.set(NOINK); this.jet.add(this.flame);
    // workshop bench, office desk, the engine hatch
    this.bench = build((b) => { b.add(boxGeo(V(-1.5, 0.78, 0.35), V(1.5, 0.87, 1.05), 0, true), plank("#c8935c")); for (const x of [-1.35, 1.35]) for (const z of [0.42, 0.98]) b.add(boxGeo(V(x - 0.06, 0, z - 0.06), V(x + 0.06, 0.8, z + 0.06)), plank("#a8743c")); for (let k = 0; k < 4; k++) b.add(ribGeo(0.8, 0.03), foam, new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(-0.45 + 0.03 * k, 0.9 + 0.035 * k, 0.8)); b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.5, 18).rotateZ(Math.PI / 2).translate(1.0, 0.97, 0.7), col("filmRoll", "#cfe6f6")); }, false); this.bench.position.set(...SHED); G.add(this.bench);
    this.desk = build((b) => { b.add(boxGeo(V(-1.2, 0.74, 0.3), V(1.2, 0.82, 1.0), 0, true), plank("#a8683c")); b.add(boxGeo(V(-1.12, 0.1, 0.36), V(1.12, 0.74, 0.92)), plank("#8a5230")); b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.13, 14).translate(0.95, 0.88, 0.55), red); b.add(boxGeo(V(-0.98, 0.82, 0.45), V(-0.62, 0.86, 0.85)), col("paperC", "#fbf3dc")); }, false); this.desk.position.set(...OFFICE); G.add(this.desk);
    this.hatch = build((b) => { const wh = col("trimW", "#fbf5e6"); b.add(boxGeo(V(-0.95, 0, -0.35), V(-0.72, 2.35, 0.35), 0, true), red); b.add(boxGeo(V(0.72, 0, -0.35), V(0.95, 2.35, 0.35), 0, true), red); b.add(boxGeo(V(-0.95, 2.2, -0.35), V(0.95, 2.45, 0.35), 0, true), red); b.add(boxGeo(V(-0.72, 0, -0.35), V(0.72, 2.2, -0.3)), col("engDark", "#4a4e6a")); for (const s of [-1, 1]) for (let k = 0; k < 6; k++) b.add(new THREE.SphereGeometry(0.045, 10, 8).translate(s * 0.835, 0.3 + k * 0.37, 0.36), wh); for (const s of [-1, 1]) rod(b, [s * 0.5, 2.45, 0], [s * 0.6, 2.95, 0], 0.1, col("setIron", "#4a4e5a"), undefined, 14); }, false); this.hatch.position.set(...IN(SHED, [0, 0, -0.35])); G.add(this.hatch);
    void this.mini; void quad; void facadeHD; void ctex; void TAU; void OPEN;
  }
  update(p: PropPose) {
    const { id, f } = p, c = SHOTS[id - 1].crowd, q = planeAt(id, f);
    this.plane.visible = q.on; this.plane.position.set(q.x, q.y, q.z); this.plane.rotation.set(q.roll, c === "span" ? -Math.PI / 2 : id >= 31 ? Math.PI / 2 - 0.45 : 0, q.pitch, "YXZ"); this.prop.rotation.x = q.spin * TAU + 0.4;
    this.liner.visible = c === "span"; this.scale.visible = c === "scale"; const wob = 0.11 * Math.sin((f - 271) * 0.17) * Math.exp(-(f - 271) / 26); this.beam.rotation.z = c === "scale" ? wob - 0.16 * (1 - smooth((f - 268) / 12)) : 0;
    const bt = c === "boat" || c === "climb"; this.boat.visible = bt; if (bt) { const come = c === "boat" ? -3.6 * (1 - easeOut((f - 1035) / 40)) : 0; this.boat.position.set(q.x + 0.3 + come, 0.02 + 0.05 * Math.sin(f * 0.17), 2.0); this.boat.rotation.set(0.04 * Math.sin(f * 0.13), 0, 0.05 + 0.04 * Math.sin(f * 0.19)); }
    this.map.visible = c === "map"; const mu = smooth((f - W.crossing + 2) / 44); this.mapPlane.position.set(-0.68 + 1.3 * mu, 1.02 + 0.03 * Math.sin(f * 0.3), 0.42); this.mapPlane.rotation.z = 0.05 * Math.sin(f * 0.3); this.mapPlane.scale.setScalar(1.25);
    this.slice.visible = c === "slice"; this.slice.position.set(SLICE[0] + 2.45, SLICE[1] + 2.35 + 0.06 * Math.sin(f * 0.1) + 0.25 * smooth((f - W.stays) / 12), SLICE[2]); this.slice.rotation.z = 0.1;
    this.jet.visible = c === "jet"; const go = f >= W.rush - 2, sh = go ? 0.05 * Math.sin(f * 2.1) : 0, x = go ? 0.5 * Math.sin((f - W.rush) * 0.09) : -0.6 + 0.02 * (f - 1339); this.jet.position.set(JET[0] + x, JET[1] + 2.3 + sh - (go ? 0 : 0.5 * smooth((f - 1345) / 18)), JET[2]); this.jet.rotation.z = go ? 0.03 * Math.sin(f * 1.3) : -0.16 * smooth((f - 1345) / 18); this.flame.scale.set(go ? 1.1 + 0.25 * Math.sin(f * 2.7) : 0.35, go ? 1 : 0.6, go ? 1 : 0.6);
    this.bench.visible = c === "parts" && f < CUT3C; this.desk.visible = c === "loan" || c === "debt" || c === "money"; this.hatch.visible = c === "engine"; void this.puffs;
  }
}
