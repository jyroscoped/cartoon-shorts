// The things that move in "Going Down? Not This Time": the hoist (guide rails with teeth, a platform, a leaf spring on top, a
// rope), the machine it lifts, the store's glass cabin, the growing city, the lifts on the Paris tower.
// update(p) is a pure function of shot id + frame.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "../../engine/build";
import { planksHD, rep, facadeHD } from "../../engine/paint";
import { W, SHOTS, HOUSE, WORK, FAIR, STREET, CABIN, CITY, PARIS, SLICE, HOUSE_H, liftAt, sliceAt, PropPose, V3, smooth, easeOut, clamp01 } from "./story";

const TAU = Math.PI * 2, UP = V(0, 1, 0);
export const col = (key: string, c: string, ds = false) => lam(key, () => ({ color: c, side: ds ? THREE.DoubleSide : THREE.FrontSide }));
/** upright posts: one board standing on its end, so no board seams cross the post */
export const post = (c: string) => lam("po" + c, () => { const m = rep(planksHD(), 0.5, 0.1); m.rotation = Math.PI / 2; m.offset.set(0, -0.012); return { map: m, color: c }; });
export const plank = (c: string) => lam("pl" + c, () => ({ map: rep(planksHD(), 0.5, 0.5), color: c }));
export const rod = (b: Batch, p0: V3, p1: V3, r: number, mat: THREE.Material, m?: THREE.Matrix4, n = 8) => {
  const a = V(...p0), d = V(...p1).sub(a), len = d.length();
  b.add(new THREE.CylinderGeometry(r, r, len, n, 1).translate(0, len / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())).translate(a.x, a.y, a.z), mat, m);
};
export const build = (f: (b: Batch) => void, shadow = true) => { const b = new Batch(), g = new THREE.Group(); f(b); b.build(g, shadow); return g; };
const IN = (o: V3, d: V3): V3 => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];
const steel = () => col("springS", "#4f9ad6"), red = () => col("otisR", "#d8452f"), ropeM = () => col("ropeT", "#e2bd78"), ironM = () => col("setIron", "#4a4e5a"), brass = () => col("brassK", "#e0a83a");

/** a ratchet tooth on a guide rail: flat on top, sloped below, pointing inward (s = side the rail stands on) */
const tooth = (b: Batch, x: number, y: number, s: number, m: THREE.Material) => { const q = new THREE.Shape(); q.moveTo(0, 0); q.lineTo(-s * 0.2, 0); q.lineTo(0, -0.24); q.closePath(); b.add(new THREE.ExtrudeGeometry(q, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1 }).translate(x, y, -0.1), m); };
const POSES = 13;
export type HoistOpts = { y0: number; y1: number; top: number; deck?: boolean; rails?: boolean; teeth?: boolean };
/** one hoist. Origin: the foot of the shaft; group scale sizes it. Rails stand at x = +-1.36, the platform is 2 m wide. */
export class Hoist {
  group = new THREE.Group(); private car = new THREE.Group(); private springs: THREE.Group[] = []; private rope: THREE.Mesh; private loose: THREE.Group; private knot: THREE.Group; private spring = new THREE.Group();
  constructor(private o: HoistOpts) {
    if (o.rails !== false) this.group.add(build((b) => { for (const s of [-1, 1]) { b.add(boxGeo(V(s > 0 ? 1.36 : -1.52, o.y0, -0.13), V(s > 0 ? 1.52 : -1.36, o.y1, 0.13), 0, true), post("#a8683c")); if (o.teeth !== false) for (let y = Math.ceil(o.y0 / 0.34) * 0.34 + 0.24; y < o.y1 - 0.1; y += 0.34) tooth(b, s * 1.36, y, s, ironM()); } b.add(boxGeo(V(-1.75, o.y1, -0.2), V(1.75, o.y1 + 0.24, 0.2), 0, true), plank("#8a5230")); b.add(new THREE.CylinderGeometry(0.27, 0.27, 0.1, 32).rotateX(Math.PI / 2).translate(0.27, o.y1 - 0.34, 0), ironM()); b.add(new THREE.CylinderGeometry(0.19, 0.19, 0.13, 32).rotateX(Math.PI / 2).translate(0.27, o.y1 - 0.34, 0), plank("#c98a4e")); b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 16).rotateX(Math.PI / 2).translate(0.27, o.y1 - 0.34, 0), brass()); b.add(boxGeo(V(0.22, o.y1 - 0.36, -0.12), V(0.32, o.y1 + 0.02, -0.07), 0, true), ironM()); }));
    this.car.add(build((b) => {
      const T = o.top; if (o.deck !== false) { b.add(boxGeo(V(-1.08, -0.14, -0.78), V(1.08, 0, 0.78), 0, true), plank("#c98a4e")); for (const z of [-0.7, 0.7]) b.add(boxGeo(V(-1.1, -0.2, z - 0.07), V(1.1, -0.1, z + 0.07), 0, true), plank("#8a5230")); }
      for (const s of [-1, 1]) b.add(boxGeo(V(s * 1.0 - 0.07, -0.1, -0.08), V(s * 1.0 + 0.07, T, 0.08), 0, true), post("#b5733c")); b.add(boxGeo(V(-1.1, T - 0.08, -0.1), V(1.1, T + 0.08, 0.1), 0, true), plank("#b5733c"));
      for (const s of [-1, 1]) { rod(b, [s * 0.95, T - 0.55, 0], [s * 0.45, T - 0.06, 0], 0.045, ironM()); b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 10).rotateX(Math.PI / 2).translate(s * 1.0, T, 0), brass()); }
    }));
    // the wagon spring: three leaves; drawn up by the rope it arches and is short, let go it is flat and long
    for (let k = 0; k < POSES; k++) { const d = k / (POSES - 1), h = 0.05 + 0.6 * d, L = 1.29 - 0.24 * d, g = build((b) => { for (const [f, r, y] of [[1, 0.055, 0], [0.7, 0.05, 0.085], [0.42, 0.045, 0.16]] as const) { const pts = Array.from({ length: 17 }, (_, i) => { const u = i / 8 - 1, x = u * f; return V(x * L, h * (1 - x * x) + y, 0); }); b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 8, false).scale(1, 1, 2.4), steel()); for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(r, 10, 8).scale(1, 1, 2.4).translate(s * f * L, h * (1 - f * f) + y, 0), steel()); } b.add(boxGeo(V(-0.09, h - 0.07, -0.17), V(0.09, h + 0.24, 0.17), 0, true), red()); b.add(new THREE.TorusGeometry(0.09, 0.03, 8, 18).translate(0, h + 0.32, 0), ironM()); }); this.springs.push(g); this.spring.add(g); }
    this.car.add(this.spring);
    this.rope = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 10).translate(0, 0.5, 0), ropeM()); this.rope.castShadow = true; this.group.add(this.rope);
    this.knot = build((b) => { for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; rod(b, [0.02 * Math.cos(a), 0, 0.02 * Math.sin(a)], [0.1 * Math.cos(a), -0.17, 0.1 * Math.sin(a)], 0.014, ropeM(), undefined, 5); } }); this.group.add(this.knot);
    this.loose = build((b) => { const pts = [V(0, 0, 0), V(0.01, 0.15, 0.02), V(0.1, 0.25, 0.05), V(0.22, 0.19, 0.08), V(0.27, 0.03, 0.1)]; for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; rod(b, [0.27 + 0.025 * Math.cos(a), 0.05, 0.1 + 0.025 * Math.sin(a)], [0.285 + 0.09 * Math.cos(a), -0.13, 0.1 + 0.09 * Math.sin(a)], 0.014, ropeM(), undefined, 5); } b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.05, 8, false), ropeM()); }); this.spring.add(this.loose);
    this.group.add(this.car);
  }
  /** y platform height, bend 0..1, cut = frames since the rope went (-1 whole), drop = spring still above its place */
  pose(y: number, bend: number, cut: number, sway = 0, drop = 0, hasSpring = true, roped = true) {
    const T = this.o.top, d = clamp01(bend), k = Math.round(d * (POSES - 1)), h = 0.05 + 0.6 * d; this.car.position.set(sway * 0.4, y, 0); this.spring.position.set(0, T + 0.12 + drop, 0); this.spring.visible = hasSpring; this.springs.forEach((g, i) => { g.visible = i === k; });
    const lo = y + T + (hasSpring ? 0.12 + drop + h + 0.36 : 0.06), hi = this.o.y1 - 0.1; this.rope.visible = roped; this.knot.visible = roped && cut >= 0; this.loose.visible = cut >= 0; this.loose.position.set(0, h + 0.3, 0);
    if (cut < 0) { this.rope.position.set(sway * 0.4, lo, 0); this.rope.scale.set(1, Math.max(0.01, hi - lo), 1); this.rope.rotation.z = 0; }
    else { const whip = Math.min(1.3, 0.35 * cut) * 0.8, b = lo + 0.8 + whip, L = Math.max(0.3, hi - b), a = 0.22 * Math.exp(-cut / 22) * Math.sin(cut * 0.75); this.rope.position.set(L * Math.sin(a), hi - L * Math.cos(a), 0); this.rope.rotation.z = a; this.rope.scale.set(1, L, 1); this.knot.position.copy(this.rope.position); this.knot.rotation.z = a; }
  }
}

/** a big old lathe: flywheel, bed, legs */
const buildMachine = (b: Batch) => { const g = col("machG", "#3f8a78"), k = ironM(), br = brass(); b.add(boxGeo(V(-0.8, 0.55, -0.3), V(0.8, 0.82, 0.3), 0, true), g); for (const s of [-1, 1]) b.add(boxGeo(V(s * 0.62 - 0.13, 0, -0.32), V(s * 0.62 + 0.13, 0.56, 0.32), 0, true), g); b.add(new THREE.TorusGeometry(0.42, 0.07, 10, 30).translate(-0.5, 1.12, 0.12), red()); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; rod(b, [-0.5, 1.12, 0.12], [-0.5 + 0.42 * Math.cos(a), 1.12 + 0.42 * Math.sin(a), 0.12], 0.028, red()); } b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.34, 16).rotateX(Math.PI / 2).translate(-0.5, 1.12, 0.12), br); b.add(new THREE.CylinderGeometry(0.17, 0.17, 0.7, 20).rotateZ(Math.PI / 2).translate(0.2, 1.05, 0), k); b.add(boxGeo(V(0.45, 0.8, -0.2), V(0.78, 1.3, 0.2), 0, true), g); for (let i = 0; i < 4; i++) b.add(new THREE.SphereGeometry(0.04, 10, 8).translate(-0.6 + 0.4 * i, 0.68, 0.32), br); };
/** a passenger cabin of 1857: brass bars, a red carpet, a little roof; origin = its floor */
export const buildCabin = (b: Batch) => { const wd = plank("#a8543c"), br = brass(); b.add(boxGeo(V(-1.25, -0.12, -0.8), V(1.25, 0, 0.8), 0, true), wd); b.add(boxGeo(V(-1.15, 0, -0.7), V(1.15, 0.02, 0.7)), red()); b.add(boxGeo(V(-1.25, 2.3, -0.8), V(1.25, 2.5, 0.8), 0, true), wd); b.add(new THREE.ConeGeometry(1.3, 0.5, 4).rotateY(Math.PI / 4).scale(1, 1, 0.62).translate(0, 2.72, 0), red()); for (const x of [-1.18, 1.18]) for (const z of [-0.72, 0.72]) rod(b, [x, 0, z], [x, 2.35, z], 0.055, br); b.add(boxGeo(V(-1.15, 0, -0.74), V(1.15, 2.3, -0.7)), col("cabV", "#f3dfb8")); for (let k = 0; k < 7; k++) rod(b, [-1.0 + k * 0.333, 0.05, -0.68], [-1.0 + k * 0.333, 2.3, -0.68], 0.018, br); rod(b, [-1.18, 0.95, 0.72], [1.18, 0.95, 0.72], 0.03, br); for (let k = 0; k < 9; k++) rod(b, [-1.0 + k * 0.25, 0.05, 0.72], [-1.0 + k * 0.25, 0.95, 0.72], 0.015, br); };

type Tower = { g: THREE.Group; h: number; d: number };
export class Hero {
  group = new THREE.Group(); private house: Hoist; private work: Hoist; private fair: Hoist; private demo: Hoist; private slice: Hoist; private machine: THREE.Group; private boxes: THREE.Group; private cabinIn: THREE.Group; private cabinOut: THREE.Group; private towers: Tower[] = []; private paris: THREE.Group[] = []; private stool: THREE.Group;
  constructor() {
    const G = this.group; const put = (h: Hoist, o: V3, s = 1) => { h.group.position.set(...o); h.group.scale.setScalar(s); G.add(h.group); return h; };
    this.house = put(new Hoist({ y0: 0, y1: HOUSE_H, top: 2.4, teeth: false }), HOUSE); this.work = put(new Hoist({ y0: 0, y1: 4.0, top: 2.1 }), IN(WORK, [1.15, 0, -0.9])); this.fair = put(new Hoist({ y0: 0, y1: 13.5, top: 2.45 }), FAIR); this.demo = put(new Hoist({ y0: 0, y1: 3.6, top: 1.5 }), IN(STREET, [1.15, 0, -0.1]), 0.62); this.slice = put(new Hoist({ y0: -5, y1: 6, top: 1.15 }), SLICE, 1.62);
    this.machine = build(buildMachine); G.add(this.machine);
    this.boxes = build((b) => { for (const [x, y, z, s, c] of [[-0.45, 0, 0, 0.72, "#d9a05a"], [0.42, 0, 0.05, 0.64, "#c98a4a"], [-0.05, 0.7, 0, 0.6, "#e0b070"]] as const) { b.add(boxGeo(V(x - s / 2, y, z - s / 2), V(x + s / 2, y + s, z + s / 2), 0, true), plank(c)); b.add(boxGeo(V(x - s / 2 - 0.015, y + s * 0.4, z - s / 2 - 0.015), V(x + s / 2 + 0.015, y + s * 0.56, z + s / 2 + 0.015)), red()); } }); G.add(this.boxes);
    this.cabinIn = build(buildCabin); this.cabinIn.position.set(...CABIN); G.add(this.cabinIn); this.cabinOut = build(buildCabin); this.cabinOut.scale.setScalar(1.02); G.add(this.cabinOut);
    this.stool = build((b) => { b.add(boxGeo(V(-0.42, 0, -0.34), V(0.42, 0.72, 0.34), 0, true), plank("#d9a05a")); b.add(boxGeo(V(-0.44, 0.3, -0.36), V(0.44, 0.42, 0.36)), plank("#8a5230")); }); this.stool.position.set(...IN(WORK, [-0.42, 0, -0.5])); G.add(this.stool);
    // the city that grows: painted fronts, each stretched up from the street
    const st = [["#d98a5a", "#5a3a2a"], ["#e6c27a", "#7a5230"], ["#8fb0c4", "#3f5a78"], ["#c8644a", "#4a2c2a"], ["#efe2c4", "#8a6a4a"], ["#7fa48a", "#35564a"]];
    const tw = (x: number, z: number, w: number, d: number, h: number, i: number, dl: number) => { const c = st[i % 6], g = build((b) => { const fm = lam(`tower${i % 6}`, () => ({ map: facadeHD(`tower${i % 6}`, 6, 10, { wall: c[0], shutter: c[1], brick: i % 3 === 0 }) })), nx = Math.max(1, Math.round(w / 6)), ny = Math.max(1, Math.round(h / 10)); for (let a = 0; a < nx; a++) for (let q = 0; q < ny; q++) { const x0 = -w / 2 + (a * w) / nx, x1 = x0 + w / nx, y0 = (q * h) / ny, y1 = y0 + h / ny; for (const [p0, p1] of [[V(x0, 0, d / 2), V(x1, 0, d / 2)], [V(d / 2 + (w - d) / 2, 0, d / 2 - (a * d) / nx), V(w / 2, 0, d / 2 - ((a + 1) * d) / nx)], [V(-w / 2, 0, -d / 2 + (a * d) / nx), V(-w / 2, 0, -d / 2 + ((a + 1) * d) / nx)]]) { const g2 = new THREE.BufferGeometry(); g2.setAttribute("position", new THREE.Float32BufferAttribute([p0.x, y0, p0.z, p1.x, y0, p1.z, p1.x, y1, p1.z, p0.x, y0, p0.z, p1.x, y1, p1.z, p0.x, y1, p0.z], 3)); g2.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); g2.computeVertexNormals(); b.add(g2, fm); } } b.add(boxGeo(V(-w / 2 - 0.3, h, -d / 2 - 0.3), V(w / 2 + 0.3, h + 0.8, d / 2 + 0.3)), col("corn" + (i % 2), i % 2 ? "#f3e6cc" : "#8a5a44")); if (i % 2) { b.add(new THREE.CylinderGeometry(1.1, 1.1, 2, 14).translate(w * 0.15, h + 2.6, 0), plank("#a8683c")); b.add(new THREE.ConeGeometry(1.3, 1, 14).translate(w * 0.15, h + 4.1, 0), col("corn0", "#8a5a44")); for (const [dx, dz] of [[-0.7, -0.7], [0.7, -0.7], [0, 0.8]]) rod(b, [w * 0.15 + dx, h + 0.8, dz], [w * 0.15 + dx, h + 1.8, dz], 0.1, ironM()); } }); g.position.set(CITY[0] + x, 0, CITY[2] + z); G.add(g); this.towers.push({ g, h, d: dl }); };
    const H = [14, 26, 19, 33, 22, 29, 16, 36, 24, 31]; let n = 0; for (let r = 0; r < 4; r++) for (let k = -4; k <= 4; k++) { const x = k * 9.4 + (r % 2) * 3, z = -4 - r * 12; if (Math.abs(x) < 7.5 && z < -20) continue; tw(x, z, 7.4, 7, H[(n * 3 + r) % 10] + r * 3, n, 10 * hashN(n) + 5 * Math.abs(k)); n++; }
    // little lifts on the legs of the Paris tower
    for (const c of ["#d8452f", "#f0c23a"]) { const g = build((b) => { b.add(boxGeo(V(-1.3, 0, -1.1), V(1.3, 2.4, 1.1), 0, true), col("parL" + c, c)); b.add(boxGeo(V(-1.05, 0.9, 1.1), V(1.05, 1.9, 1.16)), col("parW", "#fff3d0")); }); G.add(g); this.paris.push(g); }
  }
  update(p: PropPose) {
    const { id, f } = p, c = SHOTS[id - 1].crowd, L = liftAt(id, f), inHouse = c === "hook" || c === "fall" || c === "stairs", inWork = c === "meet" || c === "heavy" || c === "trust" || c === "bolt", inFair = ["fair", "show", "high", "order", "axe", "drop", "sad", "brake"].includes(c);
    this.house.group.visible = inHouse; if (inHouse) this.house.pose(L.y, 1, L.cut, L.sway, 0, false);
    this.work.group.visible = inWork; if (inWork) this.work.pose(0.14 + (c === "heavy" ? 0.03 * Math.abs(Math.sin(f * 0.9)) * smooth((f - W.machines) / 6) : 0), 0.35, -1, L.sway, c === "bolt" ? 1.1 * (1 - easeOut((f - 486) / 9)) + (f < W.bolted ? 0.05 : 0) : 0, c === "bolt");
    this.fair.group.visible = inFair; if (inFair) this.fair.pose(L.y, L.bend, L.cut, L.sway);
    this.demo.group.visible = c === "nobody"; if (c === "nobody") this.demo.pose(0.5 + 0.25 * Math.sin(f * 0.12), 1, -1);
    const S = sliceAt(id, f); this.slice.group.visible = S.on; if (S.on) this.slice.pose(S.y, S.bend, S.cut);
    this.machine.visible = c === "heavy" || (c === "trust"); this.machine.position.set(WORK[0] + 1.15, WORK[1] + 0.14, WORK[2] - 0.9);
    this.stool.visible = c === "bolt";
    this.boxes.visible = inHouse && c !== "hook"; this.boxes.position.set(HOUSE[0], HOUSE[1] + L.y + (c === "fall" && L.cut >= 0 && L.y > 0.2 ? 0.35 : 0), HOUSE[2] - (c === "stairs" ? 0 : 0.35)); this.boxes.scale.setScalar(c === "stairs" ? 1.1 : 0.7);
    this.cabinIn.visible = c === "store" || c === "need"; this.cabinIn.position.y = c === "store" ? 0.12 + 0.5 * smooth((f - W.customers) / 34) : 0.12;
    this.cabinOut.visible = c === "store" || c === "five" || c === "look"; const up = c === "five" ? smooth((f - 1463) / 44) : c === "store" ? 0.3 * smooth((f - 1360) / 60) : 0.6; this.cabinOut.position.set(STREET[0], 0.6 + 12.6 * up, STREET[2] - 6.6);
    const inCity = c === "grow" || c === "empire"; for (const t of this.towers) { t.g.visible = inCity; const u = c === "grow" ? clamp01((f - 1592 - t.d) / 42) : 1, s = 0.16 + 0.84 * easeOut(u) + 0.05 * Math.sin(u * Math.PI * 3) * (1 - u); t.g.scale.set(1, s, 1); }
    this.paris.forEach((g, k) => { g.visible = c === "eiffel"; const u = clamp01(((f - 1660) / 66) * 0.8 + 0.1 * k); const s = k ? 1 : -1, y = 1.5 + 14 * u; g.position.set(PARIS[0] + s * legX(y + 1), y, PARIS[2] + legX(y + 1) + 0.6); });
  }
}
/** the Paris tower: how far each leg stands from the middle at height y */
export function legX(y: number) { return 0.7 + 12.5 * Math.exp(-y / 15); }
function hashN(n: number) { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }
