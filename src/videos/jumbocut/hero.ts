// The changing things of "Why 21 Elephants Crossed the Brooklyn Bridge": the wires of the cut cable (steel, some rusty,
// new ones sliding in), the eighty rolls on the rack, the two rolls the dealer swaps, the hats left on the stairs, the
// model bridge's cables, the rusty wire that pokes out at the end, and today's cars and towers.
import * as THREE from "three";
import { Batch, V, boxGeo, lam } from "../../engine/build";
import { ctex } from "../../engine/paint";
import { W, SHOTS, FPS, DY, BW, STAIR, STUDY, YARD, CUT, CX, cableY, D0, HW, clamp01, smooth, easeOut, PropPose, V3 } from "./pstory";

export const wireGood = () => lam("wireGood", () => ({ color: "#c3ccd8" }));
export const wireBad = () => lam("wireBad", () => ({ color: "#b0562c" }));
const wireNew = () => lam("wireNew", () => ({ color: "#f4e3a6" }));
/** a roll of wire lying flat (or standing, its axis toward +z) */
export const rollGeo = (s: number, stand = false) =>
  ([[0.44, 0.1, 0.1], [0.46, 0.27, 0.1], [0.36, 0.18, 0.09]] as const).map(([R, y, r]) => {
    const g = new THREE.TorusGeometry(R * s, r * s, 8, 26);
    return stand ? g.translate(0, 0, (y - 0.18) * s) : g.rotateX(Math.PI / 2).translate(0, y * s, 0);
  });
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const meshes = (g: THREE.Object3D, b: Batch, cast = true) => { b.build(g, cast); g.traverse((o) => { o.matrixAutoUpdate = true; }); };
const group = (fill: (b: Batch) => void, p: V3 = [0, 0, 0], cast = true) => { const g = new THREE.Group(), b = new Batch(); fill(b); meshes(g, b, cast); g.position.set(...p); return g; };

/** frames at which each of the five good rolls is found (index of the peg) */
const GOOD = [12, 25, 33, 44, 52];
const glassTex = () => ctex("glassTower", 256, 512, (g, r) => {
  g.fillStyle = "#7fa3bd"; g.fillRect(0, 0, 256, 512);
  for (let y = 6; y < 512; y += 22) for (let x = 6; x < 256; x += 25) { g.fillStyle = ["#a9c9de", "#93b6ce", "#c4dcea", "#86a9c2"][Math.floor(r() * 4)]; g.fillRect(x, y, 18, 15); }
});

export class Hero {
  group = new THREE.Group();
  private wires: { g: THREE.Group; k: number }[] = [];
  private rust: THREE.Group; private rustMats: THREE.Mesh[] = [];
  private fresh: THREE.Group[] = [];
  private colsRaw: THREE.Group[] = []; private colsDone: THREE.Group[] = [];
  private goodRoll: THREE.Group; private badRoll: THREE.Group;
  private hats: THREE.Group; private modelGood: THREE.Group; private modelRust: THREE.Group;
  private poke: THREE.Group; private reel: THREE.Group;
  private cars: { g: THREE.Group; x: number; z0: number; v: number }[] = []; private modern: THREE.Group;
  constructor() {
    const G = this.group;
    // ---- the cut cable: wires packed in a hexagon pattern, in six bundles that start at different lengths ----
    const bundle: Batch[] = Array.from({ length: 6 }, () => new Batch()), rustB = new Batch(), P = 0.176;
    let n = 0;
    for (let j = -14; j <= 14; j++) for (let i = -14; i <= 14; i++) {
      const x = (i + (Math.abs(j) % 2) * 0.5) * P, y = j * P * 0.866;
      if (Math.hypot(x, y) > 2.06) continue;
      n++;
      const geo = new THREE.CylinderGeometry(0.081, 0.081, 2.6, 8).rotateX(Math.PI / 2).translate(x, y, -1.3);
      if (hh(n, 3) < 0.13) rustB.add(geo, wireGood()); else bundle[Math.floor(hh(n, 5) * 6) % 6].add(geo, wireGood());
    }
    bundle.forEach((b, k) => { const g = new THREE.Group(); meshes(g, b); this.wires.push({ g, k }); G.add(g); });
    this.rust = new THREE.Group(); meshes(this.rust, rustB); G.add(this.rust);
    this.rust.traverse((o) => { if ((o as THREE.Mesh).isMesh) this.rustMats.push(o as THREE.Mesh); });
    for (let k = 0; k < 6; k++) {
      const g = group((b) => { for (let i = k; i < 72; i += 6) { const a = (i / 72) * Math.PI * 2; b.add(new THREE.CylinderGeometry(0.085, 0.085, 2.7, 8).rotateX(Math.PI / 2).translate(2.15 * Math.cos(a), 2.15 * Math.sin(a), -1.1), wireNew()); } });
      this.fresh.push(g); G.add(g);
    }
    // ---- the rack: eight columns of ten rolls, before and after the test ----
    for (let c = 0; c < 8; c++) {
      const at = (r: number): V3 => [23.0 + c * 0.575, 0.75 + r * 0.575, -1.4];
      const raw = group((b) => { for (let r = 0; r < 10; r++) for (const q of rollGeo(0.46, true)) b.add(q.translate(...at(r)), wireGood()); }, YARD);
      const done = group((b) => { for (let r = 0; r < 10; r++) for (const q of rollGeo(0.46, true)) b.add(q.translate(...at(r)), GOOD.includes(c * 10 + r) ? wireGood() : wireBad()); }, YARD);
      this.colsRaw.push(raw); this.colsDone.push(done); G.add(raw, done);
    }
    // ---- the dealer's two rolls ----
    this.goodRoll = group((b) => { for (const q of rollGeo(1)) b.add(q, wireGood()); }); this.badRoll = group((b) => { for (const q of rollGeo(1)) b.add(q, wireBad()); });
    G.add(this.goodRoll, this.badRoll);
    // ---- hats, a parasol and a bag left on the stairs ----
    const felt = (c: string) => lam("felt" + c, () => ({ color: c }));
    this.hats = group((b) => {
      const hat = (x: number, y: number, z: number, tall: number, col: string, tip: number, yaw: number) => {
        const m = new THREE.Matrix4().makeRotationY(yaw).multiply(new THREE.Matrix4().makeRotationZ(tip)).setPosition(x, y, z);
        b.add(new THREE.CylinderGeometry(0.25, 0.22, tall * 1.25, 18).translate(0, tall * 0.625, 0), felt(col), m);
        b.add(new THREE.CylinderGeometry(0.38, 0.38, 0.035, 22).translate(0, 0.015, 0), felt(col), m);
        b.add(new THREE.CylinderGeometry(0.245, 0.24, 0.07, 18).translate(0, 0.06, 0), felt("#c9403c"), m);
      };
      hat(-0.55, 0.8, 2.3, 0.34, "#4a4a5c", 0, 0.4); hat(0.85, 0.2, 3.55, 0.16, "#e0bc80", 0, 1.2); hat(0.5, 1.2 + 0.22, 1.45, 0.34, "#7a5a8a", 1.45, 0.3);
      hat(-0.9, 0.02, 4.5, 0.16, "#b5653f", 0, 2.0); hat(1.2, 1.0, 1.9, 0.15, "#3f8a96", 0, 0.2);
      // a parasol lying open
      const pm = new THREE.Matrix4().makeRotationZ(1.15).setPosition(-0.15, 0.5, 3.65);
      b.add(new THREE.ConeGeometry(0.62, 0.36, 10, 1, true).translate(0, 0.75, 0), lam("parasol", () => ({ color: "#e0909c", side: THREE.DoubleSide })), pm);
      b.add(new THREE.CylinderGeometry(0.018, 0.018, 1.3, 6).translate(0, 0.25, 0), felt("#5a3b2a"), pm);
      b.add(boxGeo(V(0.55, 0.62, 2.1), V(0.95, 0.9, 2.3)), felt("#7a4a34"));
    }, STAIR);
    // a little larger than life, so they read from the foot of the stairs
    G.add(this.hats);
    // ---- the model's cables ----
    const model = (mat: THREE.Material, r: number) => (b: Batch) => {
      for (const z of [-1.42, -1.08]) {
        const pts: THREE.Vector3[] = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(V(-0.2 + 1.8 * u, 1.28 + 0.5 * (2 * u - 1) ** 2, z)); }
        b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 6), mat);
      }
    };
    this.modelGood = group(model(lam("modelCable", () => ({ color: "#e6dfd0" })), 0.02), STUDY); this.modelRust = group(model(wireBad(), 0.027), STUDY);
    G.add(this.modelGood, this.modelRust);
    // ---- one rusty wire that pokes out of the cable over the deck ----
    this.poke = group((b) => {
      const pts: THREE.Vector3[] = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push(V(0.75 * u + 0.1 * u * Math.cos(u * 30), 0.1 * u + 0.1 * Math.sin(u * 30) * u, 0.35 * u)); }
      b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.028, 6), wireBad());
    }, [-CX + 0.15, cableY(-1.5), -1.5]);
    G.add(this.poke);
    // ---- the workers' reel of new wire on the deck ----
    this.reel = group((b) => { for (let k = 0; k < 3; k++) for (const q of rollGeo(1)) b.add(q.translate(0, k * 0.38, 0), wireNew()); }, [6.0, DY, 3.5]); this.reel.scale.setScalar(0.6);
    G.add(this.reel);
    // ---- today: cars on the deck and glass towers behind the old town ----
    const cols = ["#f2c230", "#d8433a", "#3f7fc0", "#f4f1ea", "#f2c230", "#4a9a6a", "#e8792e", "#8a94a4"];
    for (let k = 0; k < 14; k++) {
      const g = group((b) => {
        const body = lam("car" + cols[k % 8], () => ({ color: cols[k % 8] })), glass = lam("carGlass", () => ({ color: "#33465a" })), tyre = lam("tyre", () => ({ color: "#26242c" }));
        b.add(boxGeo(V(-0.95, 0.35, -2.15), V(0.95, 1.0, 2.15), 0, true), body); b.add(boxGeo(V(-0.8, 1.0, -1.15), V(0.8, 1.52, 1.35), 0, true), glass); b.add(boxGeo(V(-0.82, 1.5, -1.0), V(0.82, 1.6, 1.2)), body);
        for (const x of [-0.86, 0.86]) for (const z of [-1.35, 1.35]) b.add(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 16).rotateZ(Math.PI / 2).translate(x, 0.36, z), tyre);
        for (const x of [-0.62, 0.62]) b.add(new THREE.SphereGeometry(0.12, 10, 8).translate(x, 0.72, -2.14), lam("headLamp", () => ({ color: "#fff6d8" })));
      });
      this.cars.push({ g, x: k % 2 ? 3.7 : -3.7, z0: -6 + k * 5.2, v: k % 2 ? 4.2 : -4.6 }); G.add(g);
    }
    this.modern = group((b) => {
      const gl = lam("glassTowerM", () => ({ map: glassTex() }));
      for (const [x, z, w, h] of [[-38, 150, 14, 62], [-20, 168, 13, 78], [24, 160, 15, 70], [44, 148, 13, 54], [66, 172, 16, 84], [-62, 170, 16, 58], [-90, 156, 15, 48], [6, 196, 16, 96], [92, 154, 14, 46]] as const) b.add(boxGeo(V(x - w / 2, D0, z - w / 2), V(x + w / 2, D0 + h, z + w / 2), 12), gl);
    });
    G.add(this.modern);
    void BW; void HW;
  }
  update(id: number, p: PropPose) {
    const f = p.f, a = SHOTS[id - 1].a;
    // ---- cut cable: shots 12 (clean), 17 (the rust shows), 19 (new wires slide in), 20 (still there) ----
    const cut = (id === 12 && f >= W.bundle - 3) || (id === 17 && f >= W.andit - 3) || (id === 19 && f >= W.goodw - 3 && f < W.made - 4) || (id === 20 && f >= W.still - 5);
    for (const w of this.wires) {
      w.g.visible = cut;
      // the bundles slide out of the cable one after another on "five thousand steel wires"
      const out = id === 12 ? easeOut((f - (W.bundle + 4 + w.k * 9)) / 18) : 1;
      w.g.position.set(CUT[0], CUT[1], CUT[2] - 1.1 + 1.1 * out + 0.16 * Math.sin(w.k * 2.1) * out);
    }
    this.rust.visible = cut;
    const bad = id === 17 ? f >= W.woven - 2 : id !== 12;
    for (const m of this.rustMats) m.material = bad ? wireBad() : wireGood();
    this.rust.position.set(CUT[0], CUT[1], CUT[2] + (id === 12 ? -0.5 + 0.5 * easeOut((f - W.bundle - 20) / 18) : 0.1 + (id === 17 ? 0.32 * easeOut((f - W.woven + 2) / 10) : 0.22)));
    this.fresh.forEach((g, k) => {
      g.visible = cut && (id === 19 || id === 20);
      const u = id === 19 ? easeOut((f - (W.goodw - 1 + k * 5)) / 14) : 1;
      g.position.set(CUT[0], CUT[1], CUT[2] + 0.15 + 3 * (1 - u));
    });
    // ---- the rack ----
    for (let c = 0; c < 8; c++) { const on = id === 17 && f < W.andit - 3, done = f >= W.tested + 3 + c * 4; this.colsRaw[c].visible = on && !done; this.colsDone[c].visible = on && done; }
    // ---- the swap ----
    const sw = id === 16, u = smooth((f - (W.slipped - 6)) / 16), v = smooth((f - (W.crooked - 2)) / 14);
    this.goodRoll.visible = this.badRoll.visible = sw;
    this.goodRoll.position.set(YARD[0] + 1.65 + 1.9 * v, YARD[1] + 0.76 + 0.7 * Math.sin(Math.PI * v) - 0.76 * v, YARD[2] - 0.3 - 1.8 * v); this.goodRoll.rotation.z = -5 * v;
    this.badRoll.position.set(YARD[0] - 0.85 + 2.5 * u, YARD[1] + 0.76 * u + 0.9 * Math.sin(Math.PI * u), YARD[2] + 0.35 - 0.65 * u); this.badRoll.rotation.z = -6.28 * u;
    this.hats.visible = id === 4;
    this.modelGood.visible = id === 18 && f < W.withthe - 3; this.modelRust.visible = id === 18 && f >= W.withthe - 3;
    this.poke.visible = id === 21 || id === 15; this.poke.rotation.z = 0.22 * Math.sin((f - W.rotten2) * 0.9) * Math.exp(-clamp01((f - W.rotten2) / 60) * 2.4);
    if (id === 15) this.poke.position.set(CX + 0.1, cableY(5) + 0.1, 5); else this.poke.position.set(-CX + 0.1, cableY(0.4) + 0.15, 0.3);
    this.poke.scale.setScalar(id === 15 ? 0.01 + 1.7 * easeOut((f - W.hiding + 4) / 10) : 2.7);
    this.reel.visible = id === 19 && f < W.goodw - 3;
    this.modern.visible = id === 20;
    for (const c of this.cars) { c.g.visible = id === 20 && f < W.still - 5; c.g.position.set(c.x, DY, c.z0 + (c.v * (f - a)) / FPS); c.g.rotation.y = c.v > 0 ? Math.PI : 0; }
  }
}
