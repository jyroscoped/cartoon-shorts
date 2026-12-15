// The moving things of "Mom Took the Car", our own storybook versions, not scale models, posed every frame from story.ts:
// the three-wheeled car (wire wheels, a green seat box, an open engine with its flywheel, a brass water tank, a copper
// fuel pipe, wooden brake blocks), its smoke and steam, the bucket, a hay bale, the lit windows of the night, today's car.
import * as THREE from "three";
import { Batch, V, lam } from "../../engine/build";
import { NOINK } from "../../engine/ink";
import { rep, planksHD } from "../../engine/paint";
import { W, YARD, VILL, VHOUSES, VZ, winsOf, carAt, bobAt, clamp01, smooth, easeOut, Rd, SHOTS, PropPose, V3 } from "./story";

const TAU = Math.PI * 2;
const hash = (x: number, y = 0) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const I = new THREE.Matrix4();
const cyl = (r0: number, r1: number, h: number, n = 18) => new THREE.CylinderGeometry(r0, r1, h, n);
const A = (o: V3, d: V3): V3 => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];
const hot = (key: string, col: string, k: number) => lam("hot" + key, () => ({ color: "#000000", emissive: new THREE.Color(col).multiplyScalar(k) }));
const tube = (b: Batch, p0: V3, p1: V3, r: number, m: THREE.Material, n = 10) => {
  const a = V(...p0), d = V(...p1).sub(a), L = d.length();
  b.add(cyl(r, r, L, n), m, new THREE.Matrix4().compose(a.addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), V(1, 1, 1)));
};
/** a bent pipe through the points */
const pipe = (b: Batch, pts: V3[], r: number, m: THREE.Material) => b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), 40, r, 10, false), m, I);
const bx = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material) =>
  b.add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), m, I);
const part = (fn: (b: Batch) => void) => { const g = new THREE.Group(), b = new Batch(); fn(b); b.build(g, true); g.traverse((o) => { (o as THREE.Mesh).matrixAutoUpdate = true; }); return g; };

// ---------------- materials ----------------
const green = () => lam("carGreen", () => ({ color: "#2f7a5c" }));
const gold = () => lam("carGold", () => ({ color: "#e8b548" }));
const red = () => lam("carSeat", () => ({ color: "#b03a3e" }));
const steel = () => lam("carSteel", () => ({ color: "#8c97a6" }));
const ironD = () => lam("carIron", () => ({ color: "#3c4252" }));
const tyre = () => lam("carTyre", () => ({ color: "#2c2c38" }));
const spoke = () => lam("carSpoke", () => ({ color: "#e6dfce" }));
const brass = () => lam("carBrass", () => ({ color: "#f0bd4e" }));
const copper = () => lam("carCopper", () => ({ color: "#d8743e" }));
const woodM = () => lam("carWood", () => ({ map: rep(planksHD(), 1, 1), color: "#b98552" }));
const leatherM = () => lam("carLeather", () => ({ color: "#8a4a2a" }));

// ---------------- the car: its middle at x = 0 on the ground, driving toward +x ----------------
/** rear and front wheel: [x, radius] */
export const RW: [number, number] = [-0.7, 0.62], FW: [number, number] = [1.12, 0.42];
const wheel = (r: number, n: number) => part((b) => {
  b.add(new THREE.TorusGeometry(r - 0.035, 0.042, 10, 44), tyre(), I); b.add(new THREE.TorusGeometry(r - 0.085, 0.02, 8, 44), gold(), I);
  for (let k = 0; k < n; k++) { const a = (k / n) * TAU; tube(b, [0, 0, 0], [Math.cos(a) * (r - 0.08), Math.sin(a) * (r - 0.08), 0], 0.013, spoke(), 6); }
  b.add(cyl(0.085, 0.085, 0.12, 16).rotateX(Math.PI / 2), brass(), I);
});
const chassis = () => part((b) => {
  // the frame and the springs
  for (const z of [-0.4, 0.4]) { tube(b, [-1.3, 0.56, z], [0.75, 0.56, z], 0.035, ironD()); tube(b, [0.75, 0.56, z], [1.0, 0.7, 0], 0.035, ironD()); }
  tube(b, [-0.7, 0.62, -0.66], [-0.7, 0.62, 0.66], 0.035, steel());
  // the front fork, the steering post with its crank
  for (const z of [-0.07, 0.07]) tube(b, [1.12, 0.42, z], [1.02, 0.86, z * 0.6], 0.022, ironD(), 8);
  tube(b, [1.02, 0.6, 0], [0.96, 1.2, 0], 0.034, brass()); tube(b, [0.96, 1.2, 0], [0.74, 1.24, 0.06], 0.026, ironD(), 8); b.add(new THREE.SphereGeometry(0.05, 12, 8).translate(0.74, 1.28, 0.06), woodM(), I);
  // the seat box: a green panel with a gold line, red buttoned cushions, a footboard
  bx(b, -0.72, 0.5, -0.42, 0.7, 0.96, 0.42, green()); bx(b, -0.66, 0.56, 0.42, 0.64, 0.585, 0.435, gold()); bx(b, -0.66, 0.875, 0.42, 0.64, 0.9, 0.435, gold());
  bx(b, -0.74, 0.96, -0.44, 0.72, 1.03, 0.44, red()); bx(b, -0.78, 0.96, -0.42, -0.7, 1.3, 0.42, red());
  bx(b, 0.7, 0.5, -0.36, 0.98, 0.55, 0.36, woodM()); bx(b, 0.96, 0.5, -0.36, 1.0, 0.74, 0.36, green());
  // the open engine behind the seat: a lying cylinder, the crank, the petrol pot
  b.add(cyl(0.13, 0.13, 0.62, 20).rotateZ(Math.PI / 2).translate(-1.12, 0.78, 0.1), steel(), I); for (const x of [-1.34, -1.2, -1.06, -0.92]) b.add(cyl(0.155, 0.155, 0.03, 20).rotateZ(Math.PI / 2).translate(x, 0.78, 0.1), ironD(), I);
  b.add(cyl(0.12, 0.12, 0.34, 18).translate(-1.42, 1.04, 0.1), copper(), I); b.add(cyl(0.13, 0.13, 0.03, 18).translate(-1.42, 1.22, 0.1), brass(), I);
  // the brass water tank standing over the cylinder, with an open neck
  b.add(cyl(0.19, 0.19, 0.46, 24).translate(-1.0, 1.24, 0), brass(), I); for (const y of [1.05, 1.43]) b.add(new THREE.TorusGeometry(0.192, 0.016, 8, 30).rotateX(Math.PI / 2).translate(-1.0, y, 0), copper(), I);
  b.add(cyl(0.1, 0.08, 0.1, 18).translate(-1.0, 1.52, 0), copper(), I); tube(b, [-1.0, 0.86, 0], [-1.0, 1.05, 0], 0.04, copper());
  // the fuel pipe with its open end, the spark box
  pipe(b, [[-1.42, 0.9, 0.2], [-1.5, 1.0, 0.32], [-1.46, 1.24, 0.38], [-1.34, 1.36, 0.4], [-1.22, 1.38, 0.42]], 0.032, copper()); b.add(cyl(0.05, 0.034, 0.08, 14).rotateZ(-Math.PI / 2).translate(-1.18, 1.38, 0.42), brass(), I);
  // exhaust
  pipe(b, [[-1.4, 0.72, -0.1], [-1.6, 0.6, -0.1], [-1.72, 0.45, -0.05]], 0.045, ironD());
  // the lantern on the steering post
  tube(b, [0.985, 0.98, 0], [1.1, 0.95, 0.09], 0.026, ironD(), 8); tube(b, [0.975, 1.08, 0], [1.1, 1.08, 0.09], 0.026, ironD(), 8);
  b.add(new THREE.BoxGeometry(0.13, 0.17, 0.13).translate(1.1, 1.02, 0.1), ironD(), I); b.add(new THREE.SphereGeometry(0.058, 12, 8).translate(1.15, 1.02, 0.14), hot("Lantern", "#ffd98a", 1.6), I);
});
/** the spark wire, drawn bare; the two brake blocks on their lever */
const wire = () => part((b) => { pipe(b, [[-0.98, 1.06, 0.2], [-1.06, 1.12, 0.4], [-1.22, 1.18, 0.46], [-1.36, 1.1, 0.4], [-1.4, 0.98, 0.22]], 0.02, lam("wireM", () => ({ color: "#3f6fb5" }))); });
const garter = () => part((b) => { for (const k of [-1, 0, 1]) b.add(new THREE.TorusGeometry(0.045, 0.022, 8, 18).rotateY(Math.PI / 2).translate(-1.22 + k * 0.045, 1.18, 0.46), lam("garterM" + (k ? "R" : "W"), () => ({ color: k ? "#e2506a" : "#fbe9ee" })), I); for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(0.05, 12, 8).scale(1.3, 0.75, 0.5).rotateZ(s * 0.4).translate(-1.22 + s * 0.06, 1.25, 0.48), lam("garterMR", () => ({ color: "#e2506a" })), I); });
const brake = () => part((b) => { for (const z of [-0.62, 0.62]) { b.add(new THREE.BoxGeometry(0.11, 0.3, 0.13).translate(-1.395, 0.62, z), woodM(), I); tube(b, [-1.4, 0.62, z], [-1.4, 0.9, z * 0.7], 0.02, ironD(), 8); } });
const lining = () => part((b) => { for (const z of [-0.62, 0.62]) b.add(new THREE.BoxGeometry(0.045, 0.32, 0.15).translate(-1.335, 0.62, z), leatherM(), I); });
const flywheel = () => part((b) => { b.add(new THREE.TorusGeometry(0.4, 0.05, 10, 44).rotateX(Math.PI / 2), ironD(), I); for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; tube(b, [0, 0, 0], [Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4], 0.03, red(), 8); } b.add(cyl(0.07, 0.07, 0.12, 14), brass(), I); });

// ---------------- other props ----------------
const bucket = () => part((b) => { b.add(cyl(0.17, 0.125, 0.27, 20), lam("bktM", () => ({ map: rep(planksHD(), 1, 0.4), color: "#c89258" })), I); for (const y of [-0.08, 0.1]) b.add(new THREE.TorusGeometry(0.142 + y * 0.12, 0.013, 8, 24).rotateX(Math.PI / 2).translate(0, y, 0), ironD(), I); b.add(new THREE.CircleGeometry(0.15, 20).rotateX(-Math.PI / 2).translate(0, 0.137, 0), lam("bktIn", () => ({ color: "#5a3c28" })), I); });
const hay = () => part((b) => { const h = lam("hayM", () => ({ map: rep(planksHD(), 2, 2), color: "#e8c25a" })), r = lam("hayR", () => ({ color: "#a8783a" })); b.add(new THREE.BoxGeometry(0.9, 0.62, 0.8).translate(0, 0.31, 0), h, I); for (const x of [-0.24, 0.24]) b.add(new THREE.BoxGeometry(0.04, 0.65, 0.83).translate(x, 0.315, 0), r, I); b.add(new THREE.BoxGeometry(0.85, 0.5, 0.7).rotateY(0.15).translate(0.05, 0.88, 0), h, I); });
/** today's small car, driving toward +x */
const nowCar = () => part((b) => {
  const body = lam("nowBody", () => ({ color: "#e2503c" })), glass = lam("nowGlass", () => ({ color: "#bfe0ee" })), s = new THREE.Shape(), c = new THREE.Shape();
  s.moveTo(-1.65, 0.32); s.lineTo(1.65, 0.32); s.quadraticCurveTo(1.75, 0.72, 1.45, 0.82); s.lineTo(0.85, 0.92); s.lineTo(-1.55, 0.95); s.quadraticCurveTo(-1.75, 0.8, -1.65, 0.32);
  c.moveTo(-1.45, 0.94); c.quadraticCurveTo(-1.3, 1.48, -0.95, 1.5); c.lineTo(0.15, 1.5); c.quadraticCurveTo(0.5, 1.45, 0.88, 0.92); c.closePath();
  const ex = (q: THREE.Shape, d: number) => new THREE.ExtrudeGeometry(q, { depth: d, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3 }).translate(0, 0, -d / 2);
  b.add(ex(s, 1.3), body, I); b.add(ex(c, 1.1), body, I);
  bx(b, -1.12, 1.0, 0.62, -0.42, 1.38, 0.64, glass); bx(b, -0.32, 1.0, 0.62, 0.3, 1.38, 0.64, glass);
  for (const x of [-1.05, 1.0]) { b.add(cyl(0.34, 0.34, 1.5, 26).rotateX(Math.PI / 2).translate(x, 0.34, 0), tyre(), I); b.add(cyl(0.18, 0.18, 1.54, 20).rotateX(Math.PI / 2).translate(x, 0.34, 0), steel(), I); }
  b.add(new THREE.SphereGeometry(0.11, 14, 10).translate(1.6, 0.68, 0.48), hot("Head", "#fff2c8", 1.3), I); bx(b, -0.4, 0.8, 0.7, -0.2, 0.83, 0.73, steel());
});
/** the windows of the village after dark */
const litWindows = () => part((b) => { for (const h of VHOUSES) if (h.k !== "shoe") for (const [x, y, w, hh] of winsOf(h)) b.add(new THREE.PlaneGeometry(w - 0.06, hh - 0.06).translate(x, y, VZ + 0.1), hot("Win", "#ffc25e", 1.7), I); });
const crateB = () => part((b) => { b.add(new THREE.BoxGeometry(0.62, 0.46, 0.5).translate(0, 0.23, 0), woodM(), I); for (const y of [0.05, 0.41]) b.add(new THREE.BoxGeometry(0.65, 0.07, 0.53).translate(0, y, 0), lam("crateE", () => ({ color: "#8a6040" })), I); });

// ---------------- smoke and steam: round puffs, each cluster with one drawn contour ----------------
const HM: Record<string, THREE.Material> = {};
const hullM = (col: string) => (HM[col] ??= new THREE.MeshBasicMaterial({ color: col, side: THREE.BackSide }));
const PUFF = { W: ["#f2f6f8", "#7f93a6", 0.5], G: ["#b4aebc", "#8a8496", 0.5], B: ["#59b4e6", "#2f7fb8", 0.5], Y: ["#f0cc62", "#a07a2a", 0.3] } as const;
type PuffK = keyof typeof PUFF;
const puffM = (k: PuffK) => lam("puff" + k, () => ({ color: PUFF[k][0], emissive: new THREE.Color(PUFF[k][1]).multiplyScalar(PUFF[k][2]) }));
class Puffs {
  g = new THREE.Group(); private ms: THREE.Mesh[] = []; private n = 0;
  constructor(N: number) {
    const geo = new THREE.IcosahedronGeometry(1, 2);
    for (let i = 0; i < N; i++) { const m = new THREE.Mesh(geo, puffM("W")), o = new THREE.Mesh(geo, hullM("#2a2a44")); o.scale.setScalar(1.12); o.layers.set(NOINK); m.visible = false; m.layers.set(NOINK); m.add(o); this.ms.push(m); this.g.add(m); }
  }
  begin() { this.n = 0; for (const m of this.ms) m.visible = false; }
  put(p: V3, r: number, col: PuffK = "W", sy = 0.92) {
    if (r < 0.01 || this.n >= this.ms.length) return;
    const m = this.ms[this.n++]; m.visible = true; m.position.set(...p); m.scale.set(r, r * sy, r); m.material = puffM(col); (m.children[0] as THREE.Mesh).material = hullM(col === "G" ? "#5e586c" : "#2a2a44");
  }
}

export class Hero {
  group = new THREE.Group();
  private car = new THREE.Group(); private body = chassis(); private wR = wheel(RW[1], 12); private wR2 = wheel(RW[1], 12); private wF = wheel(FW[1], 10); private fly = flywheel();
  private wire = wire(); private garter = garter(); private brake = brake(); private lining = lining();
  private bucket = bucket(); private stream: THREE.Mesh; private hay = hay(); private now = nowCar(); private lit = litWindows(); private step = crateB(); private puffs = new Puffs(230);
  private all: THREE.Object3D[];
  constructor() {
    this.car.add(this.body, this.wR, this.wR2, this.wF, this.fly, this.wire, this.garter, this.brake, this.lining);
    this.wR.position.set(RW[0], RW[1], 0.64); this.wR2.position.set(RW[0], RW[1], -0.64); this.wF.position.set(FW[0], FW[1], 0); this.fly.position.set(-1.12, 0.5, 0.1);
    { // the pour: from the bucket's lip in a bow down into the neck of the tank
      const bow = new THREE.CatmullRomCurve3([V(-1.1, 1.87, 0.42), V(-1.0, 1.9, 0.38), V(-0.88, 1.82, 0.29), V(-0.81, 1.66, 0.22), V(-0.8, 1.5, 0.2)]);
      this.stream = new THREE.Mesh(new THREE.TubeGeometry(bow, 24, 0.045, 12), puffM("B")); this.stream.layers.set(NOINK); const o = new THREE.Mesh(new THREE.TubeGeometry(bow, 24, 0.062, 12), hullM("#2a2a44")); o.layers.set(NOINK); this.stream.add(o);
    }
    this.group.add(this.car, this.bucket, this.stream, this.hay, this.now, this.lit, this.step, this.puffs.g); this.lit.position.set(...VILL);
    this.group.traverse((q) => { const m = q as THREE.Mesh; if (m.isMesh) { m.castShadow = !m.layers.isEnabled(NOINK); m.receiveShadow = true; } });
    this.all = [this.car, this.bucket, this.stream, this.hay, this.now, this.lit, this.step];
  }
  private put(o: THREE.Object3D, p: V3, s = 1, rz = 0) { o.visible = true; o.position.set(...p); o.scale.setScalar(s); o.rotation.z = rz; }
  update(id: number, p: PropPose) {
    const { f, t, crowd } = p, night = SHOTS[id - 1].light === "night";
    for (const o of this.all) o.visible = false;
    this.puffs.begin(); this.lit.visible = night;
    const c = carAt(crowd, f), bob = bobAt(crowd, f), cs = Math.cos(c.pitch), sn = Math.sin(c.pitch);
    /** a point of the car in the world */
    const C = (x: number, y: number, z: number): V3 => [c.p[0] + x * cs - y * sn, c.p[1] + bob + x * sn + y * cs, c.p[2] + z];
    if (c.on) {
      this.put(this.car, [c.p[0], c.p[1] + bob, c.p[2]], 1, c.pitch);
      this.wR.rotation.z = this.wR2.rotation.z = -c.run / RW[1]; this.wF.rotation.z = -c.run / FW[1];
      const still = crowd === "sneak" || crowd === "proud" || crowd === "nobody" || crowd === "poke" || crowd === "wire" || crowd === "cobbler" || crowd === "fill" || crowd === "station" || (crowd === "pipe" && f > 606);
      this.fly.rotation.y = still ? 0.4 : t * 14;
      this.garter.visible = crowd === "wire" ? f >= W.garter - 3 : id > 11; if (crowd === "wire") { const k = clamp01((f - W.garter + 3) / 6); this.garter.scale.setScalar(1); this.garter.position.y = 0.25 * (1 - easeOut(k)); } else this.garter.position.y = 0;
      this.lining.visible = crowd === "cobbler" ? f >= W.leather - 2 : id > 14;
      this.brake.position.x = crowd === "down" || crowd === "cobbler" ? 0.025 : -0.05; this.lining.position.x = this.brake.position.x;
    }
    /** puffs trailing behind: born at (x, y, z) of the car every `gap` frames, living `life` frames, drifting back by v and up */
    const trail = (x: number, y: number, z: number, col: PuffK, gap: number, life: number, r: number, back: number, up: number, f0 = -999, seed = 0, local = false) => {
      for (let k = Math.floor(f / gap); k * gap > f - life; k--) {
        const b = k * gap; if (b < f0) break;
        const u = (f - b) / life, q = carAt(crowd, local ? f : b), rr = r * (0.35 + 0.95 * Math.sqrt(u)) * (1 - u * u * 0.95) * (0.5 + 0.9 * hash(k, seed));
        const ql = Math.cos(q.pitch), qs = Math.sin(q.pitch);
        this.puffs.put([q.p[0] + x * ql - y * qs - back * u + (hash(k, seed + 1) - 0.5) * 0.25 * u, q.p[1] + x * qs + y * ql + up * u * (0.55 + 0.9 * hash(k, seed + 5)), q.p[2] + z + (hash(k, seed + 2) - 0.5) * 0.3 * u], rr, col);
      }
    };
    switch (crowd) {
      case "hook": trail(-1.75, 0.5, 0, "G", 4, 30, 0.2, 1.1, 0.75); break;
      case "leave": if (f > 430) trail(-1.75, 0.55, 0, "G", 2, 30, 0.34, 0.6, 2.0, 432); break;
      case "wide": trail(-1.75, 0.5, 0, "G", 3, 46, 0.3, 1.2, 2.0); break;
      case "tests": {
        this.put(this.hay, A(YARD, [1.72 + 0.1 * smooth((f - 552) / 5), 0, 0.9]), 1, -0.06 * Math.max(0, Math.sin((f - 552) * 0.4)) * Math.exp(-Math.max(0, f - 552) / 8)); trail(-1.75, 0.5, 0, "G", 4, 26, 0.18, 0.9, 0.7);
        if (f > 551) for (let k = 0; k < 16; k++) { const u = (f - 551) / 24, a = hash(k, 5) * Math.PI; this.puffs.put(A(YARD, [1.3 + Math.cos(a) * 1.3 * u, 1.0 + Math.sin(a) * 1.5 * u - 1.6 * u * u, 1.2 + 0.4 * hash(k, 6)]), 0.055 * (1.2 - u), "Y", 0.5); } break;
      }
      case "pipe": trail(-1.75, 0.5, 0, "G", f < 600 ? 4 : 11, 30, f < 600 ? 0.2 : 0.3, 0.7, 0.9); break;
      case "poke": if (f >= W.clean) for (let k = 0; k < 14; k++) { const u = (f - W.clean) / 22, a = hash(k, 3) * 1.4 - 0.5; if (u < 1) this.puffs.put(C(-1.12 + Math.cos(a) * 0.7 * u, 1.38 + Math.sin(a) * 0.5 * u, 0.42 + 0.2 * hash(k, 4)), 0.05 * (1.3 - u), "G"); } break;
      case "push": trail(-1.75, 0.5, -0.2, "G", 5, 34, 0.2, 0.4, 1.0); break;
      case "down": { const b = smooth((f - W.worse + 14) / 24); trail(-1.4, 0.7, 0.7, "G", 2, 26, 0.21 * b, 0.45, 1.6, 848, 4, true); if (f > W.wooden) trail(-1.4, 0.6, 0.72, "Y", 3, 12, 0.05, 1.0, 0.5, W.wooden, 8, true); break; }
      case "thirsty": trail(-1.0, 1.6, 0, "W", 5, 34, 0.15, 0.8, 1.1, -999, 2); trail(-1.75, 0.5, 0, "G", 6, 24, 0.14, 0.6, 0.5); break;
      case "fill": {
        this.put(this.step, A(VILL, [-1.42, 0, 0.62])); const on = smooth((f - W.fill + 6) / 8), e = smooth((f - W.stop - 2) / 8);
        this.put(this.bucket, A(VILL, [-1.17, 2.06, 0.42]), 1, -0.3 - 1.5 * on * (1 - e));
        if (on > 0.5 && e < 0.6) { this.put(this.stream, VILL); for (let k = 0; k < 5; k++) { const u = (f / 10 + k / 5) % 1, a = hash(k, 2) * TAU; this.puffs.put(A(VILL, [-0.8 + Math.cos(a) * 0.26 * u, 1.55 + 0.5 * u - 0.9 * u * u, 0.25 + Math.sin(a) * 0.2 * u]), 0.035 * (1.1 - u), "B"); } }
        break;
      }
      case "boil": {
        const b = 0.35 + 0.65 * smooth((f - W.boiling + 8) / 12); trail(-1.0, 1.6, 0, "W", 2, 40, 0.3 * b, 0.35, 2.2, 1150, 6); trail(-1.0, 1.55, 0.1, "W", 3, 26, 0.2 * b, -0.6, 1.4, 1150, 12);
        this.put(this.bucket, A(VILL, [-1.66, f >= W.water2 - 4 ? 1.22 : 0.14, 0.95]), 1, f >= W.water2 - 4 ? Math.PI * smooth((f - W.water2 + 4) / 10) : 0);
        if (f > W.water2 + 4) { const u = ((f - W.water2 - 4) % 14) / 14; this.puffs.put(A(VILL, [-1.66, 1.02 - 0.9 * u * u, 0.95]), 0.035, "B", 1.4); } break;
      }
      case "sweating": trail(-1.0, 1.6, 0, "W", 4, 32, 0.17, 0.7, 1.2, -999, 3); trail(-1.75, 0.5, 0, "G", 5, 24, 0.14, 0.6, 0.5); break;
      case "arrive": trail(-1.75, 0.5, 0, "G", 5, 30, 0.17, 0.6, 0.8); trail(-1.0, 1.6, 0, "W", 6, 30, 0.12, 0.3, 1.0); break;
      case "station": {
        const u = easeOut((f - W.known) / 34); if (f >= W.known - 1) { this.put(this.now, A(VILL, [-1.2 + 5.2 * u, 0.012 * Math.sin(f * 1.5), 0.7])); } break;
      }
      default: break;
    }
  }
}
export { Rd };
export type { V3 };
