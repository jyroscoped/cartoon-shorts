// The props of "The Apology That Took 49 Years", our own storybook versions, not scale models, posed every frame from
// story.ts: Goddard's first liquid-fuelled rocket (the engine on TOP, two thin pipes down to its two tanks, so it looks
// like plumbing), its flame and smoke, the vacuum tank with a round window and a gauge, an old powder rocket, a petrol
// can and a frosty flask of liquid oxygen, a skateboard and a heavy ball, the white Moon rocket of 1969, a small printing
// press, the Earth and the Moon, and the cabbages that jump when the rocket lands among them.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "../../engine/build";
import { ctex, rng } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { FARM, LAB, WORK, PARK, SPACE, PAD, NEWS, MOON, ORCH, W, LIFT, CRASH, CRASH_X, THROW, THROW2, IGN, flightAt, skateAt, moonshotAt, clamp01, smooth, PropPose, V3 } from "./story";

const TAU = Math.PI * 2;
const hash = (x: number, y = 0) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const shadowAll = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
const pop = (u: number) => { const x = clamp01(u); return x < 0.6 ? (x / 0.6) * 1.14 : 1.14 - 0.14 * ((x - 0.6) / 0.4); };
const I = new THREE.Matrix4();
const cyl = (r0: number, r1: number, h: number, n = 18) => new THREE.CylinderGeometry(r0, r1, h, n);
const steel = () => lam("gSteel", () => ({ color: "#a8b4c0" }));
const steelD = () => lam("gSteelD", () => ({ color: "#66707e" }));
const copper = () => lam("gCopper", () => ({ color: "#c97a48" }));
const brass = () => lam("gBrass", () => ({ color: "#d9a441" }));
const dark = () => lam("gDark", () => ({ color: "#22222c" }));
const red = () => lam("gRed", () => ({ color: "#c8392f" }));
const white = () => lam("gWhite", () => ({ color: "#eceef0" }));
const green = () => lam("gCabbage", () => ({ color: "#7fae4e" }));
const greenD = () => lam("gCabbageD", () => ({ color: "#55873a" }));
const hot = (key: string, col: string, k: number) => lam("hot" + key, () => ({ color: "#000000", emissive: new THREE.Color(col).multiplyScalar(k) }));
const tube = (b: Batch, p0: V3, p1: V3, r: number, m: THREE.Material, n = 10) => {
  const a = V(...p0), d = V(...p1).sub(a), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  b.add(cyl(r, r, L, n), m, new THREE.Matrix4().compose(a.addScaledVector(d, 0.5), q, V(1, 1, 1)));
};

// ---------------- the first liquid-fuelled rocket: 3 m of pipes, base at y = 0, the engine at the top ----------------
const part = (fn: (b: Batch) => void) => { const g = new THREE.Group(), b = new Batch(); fn(b); b.build(g, true); g.traverse((o) => { (o as THREE.Mesh).matrixAutoUpdate = true; }); return g; };
const rocketParts = (): THREE.Group[] => [
  // 0 the liquid-oxygen tank at the bottom
  part((b) => {
    b.add(cyl(0.17, 0.17, 0.52).translate(0, 0.42, 0), steel(), I); b.add(new THREE.SphereGeometry(0.17, 18, 10).scale(1, 0.5, 1).translate(0, 0.16, 0), steel(), I);
    b.add(cyl(0.02, 0.17, 0.14).translate(0, 0.75, 0), steelD(), I); for (const y of [0.24, 0.6]) b.add(cyl(0.18, 0.18, 0.035).translate(0, y, 0), steelD(), I);
  }),
  // 1 the petrol tank over it with its cone-shaped heat shield
  part((b) => {
    b.add(cyl(0.17, 0.17, 0.42).translate(0, 1.06, 0), copper(), I); b.add(cyl(0.18, 0.18, 0.035).translate(0, 0.9, 0), brass(), I);
    b.add(new THREE.ConeGeometry(0.2, 0.28, 18).translate(0, 1.42, 0), lam("gShield", () => ({ color: "#e4dccb" })), I);
  }),
  // 2 the two long pipes with their cross ties
  part((b) => {
    for (const s of [-1, 1]) {
      tube(b, [s * 0.27, 0.3, 0], [s * 0.27, 2.82, 0], 0.028, steel()); tube(b, [s * 0.27, 0.42, 0], [s * 0.15, 0.42, 0], 0.024, steel());
      tube(b, [s * 0.27, 1.12, 0], [s * 0.15, 1.12, 0], 0.024, steel()); tube(b, [s * 0.27, 2.8, 0], [s * 0.08, 2.8, 0], 0.028, steel());
      for (const y of [1.75, 2.8, 0.3]) b.add(new THREE.SphereGeometry(0.045, 10, 8).translate(s * 0.27, y, 0), brass(), I);
    }
    tube(b, [-0.27, 1.75, 0], [0.27, 1.75, 0], 0.02, steelD());
    b.add(new THREE.TorusGeometry(0.075, 0.018, 8, 16).translate(0.27, 2.1, 0.06), red(), I); // a little valve wheel
  }),
  // 3 the engine at the very top: chamber, igniter, nozzle pointing down between the pipes
  part((b) => {
    b.add(cyl(0.11, 0.11, 0.36).translate(0, 2.8, 0), steelD(), I); b.add(new THREE.SphereGeometry(0.11, 16, 8).scale(1, 0.6, 1).translate(0, 2.98, 0), steelD(), I);
    b.add(cyl(0.02, 0.02, 0.16).translate(0, 3.1, 0), brass(), I); b.add(new THREE.SphereGeometry(0.04, 10, 8).translate(0, 3.18, 0), brass(), I);
    b.add(cyl(0.05, 0.15, 0.4).translate(0, 2.42, 0), steel(), I); b.add(new THREE.TorusGeometry(0.15, 0.016, 8, 20).rotateX(Math.PI / 2).translate(0, 2.22, 0), steelD(), I);
  }),
];
/** a cartoon flame pointing down from y = 0: an orange cone and a pale yellow core */
class Flame {
  g = new THREE.Group();
  private o: THREE.Mesh; private i: THREE.Mesh;
  constructor(parent: THREE.Object3D) {
    const prof = (r: number, L: number) => new THREE.LatheGeometry([[0.001, 0], [r * 0.75, 0], [r, -L * 0.2], [r * 0.8, -L * 0.5], [r * 0.35, -L * 0.82], [0.001, -L]].map(([x, y]) => new THREE.Vector2(x, y)), 16);
    this.o = new THREE.Mesh(prof(1, 1), hot("flO", "#ff7a1e", 1.7)); this.i = new THREE.Mesh(prof(0.56, 0.62), hot("flI", "#ffe27a", 2.4));
    (this.o.material as THREE.Material).side = THREE.DoubleSide; (this.i.material as THREE.Material).side = THREE.DoubleSide;
    this.i.position.z = 0.001; this.g.add(this.o, this.i); this.g.visible = false; parent.add(this.g);
    this.i.renderOrder = 2;
  }
  /** r, L in metres, 0 = off; flickers with t */
  set(r: number, L: number, t: number) {
    this.g.visible = r > 0.004 && L > 0.01;
    if (!this.g.visible) return;
    const k = 1 + 0.14 * Math.sin(t * 47) + 0.08 * Math.sin(t * 83 + 1), w = 1 + 0.07 * Math.sin(t * 61 + 2);
    this.o.scale.set(r * w, L * k, r * w); this.i.scale.set(r * w * 1.02, L * k, r * w * 1.02);
    this.i.position.z = r * 0.55;
  }
}
class LiquidRocket {
  g = new THREE.Group(); parts = rocketParts(); flame: Flame;
  constructor() { this.g.add(...this.parts); this.flame = new Flame(this.g); this.flame.g.position.y = 2.2; }
  show(pos: V3, lean = 0, s = 1) { this.g.visible = true; this.g.position.set(...pos); this.g.rotation.set(0, 0, -lean); this.g.scale.setScalar(s); for (const p of this.parts) { p.visible = true; p.scale.setScalar(1); p.position.set(0, 0, 0); } }
}

// ---------------- the Moon rocket of 1969 ----------------
const moonRocket = () => part((b) => {
  const w = white(), k = dark();
  b.add(cyl(2.3, 2.3, 17, 28).translate(0, 10.5, 0), w, I);                          // first stage
  for (const [y, h] of [[4.2, 2.4], [12.5, 1.6], [18.6, 1.3]] as const) b.add(cyl(2.33, 2.33, h, 28).translate(0, y, 0), k, I);
  for (let i = 0; i < 4; i++) b.add(boxGeo(V(-0.9, 6, 2.28), V(0.9, 11, 2.36)), i % 2 ? w : k, new THREE.Matrix4().makeRotationY((i * Math.PI) / 2));
  b.add(cyl(2.3, 2.3, 9, 28).translate(0, 23.5, 0), w, I); b.add(cyl(2.33, 2.33, 0.9, 28).translate(0, 27.2, 0), k, I);
  b.add(cyl(1.5, 2.3, 2.2, 28).translate(0, 29.1, 0), w, I); b.add(cyl(1.5, 1.5, 5.6, 24).translate(0, 33, 0), w, I); b.add(cyl(1.53, 1.53, 0.7, 24).translate(0, 31.4, 0), k, I);
  b.add(cyl(0.95, 1.5, 2.6, 24).translate(0, 37.1, 0), w, I); b.add(cyl(0.95, 0.95, 2.4, 20).translate(0, 39.6, 0), steel(), I); b.add(new THREE.ConeGeometry(0.95, 1.7, 20).translate(0, 41.65, 0), w, I);
  b.add(cyl(0.09, 0.09, 2.6, 8).translate(0, 43.6, 0), w, I); b.add(new THREE.ConeGeometry(0.2, 0.6, 8).translate(0, 45.1, 0), red(), I);
  for (let i = 0; i < 4; i++) { const m = new THREE.Matrix4().makeRotationY((i * Math.PI) / 2 + 0.78); b.add(new THREE.ConeGeometry(0.9, 2.6, 12).translate(2.3, 2.6, 0), w, m); b.add(boxGeo(V(2.6, 1.2, -0.08), V(4.2, 3.2, 0.08)), w, m); }
  for (const [x, z] of [[1.3, 1.3], [-1.3, 1.3], [1.3, -1.3], [-1.3, -1.3], [0, 0]] as const) b.add(cyl(0.35, 0.8, 1.8, 14).translate(x, 1.0, z), steelD(), I);
  // a red stripe where a flag would go (no words, no flag)
  b.add(cyl(2.34, 2.34, 0.35, 28).translate(0, 15.4, 0), red(), I);
});

// ---------------- the Earth and the Moon ----------------
const earthTex = () => ctex("gEarth", 1024, 512, (g) => {
  const r = rng(69);
  g.fillStyle = "#2f74c4"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 9; i++) { const x = r() * 1024, y = 110 + r() * 290; g.fillStyle = i % 3 ? "#5fa050" : "#b59a5c"; for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(x + (r() - 0.5) * 150, y + (r() - 0.5) * 110, 24 + r() * 46, 16 + r() * 32, r() * 3, 0, TAU); g.fill(); } }
  g.fillStyle = "#f2f6fa"; g.fillRect(0, 0, 1024, 30); g.fillRect(0, 484, 1024, 28);
  g.fillStyle = "rgba(255,255,255,0.88)"; for (let i = 0; i < 26; i++) { const x = r() * 1024, y = 60 + r() * 390; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * 24, y + Math.sin(k) * 7, 26, 8 + r() * 6, 0, 0, TAU); g.fill(); } }
});
export const moonTex = () => ctex("gMoon", 1024, 512, (g) => {
  const r = rng(11);
  g.fillStyle = "#cfccc4"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 10; i++) { g.fillStyle = "rgba(140,138,140,0.45)"; g.beginPath(); g.ellipse(r() * 1024, 60 + r() * 390, 50 + r() * 70, 34 + r() * 46, r() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 60; i++) { const x = r() * 1024, y = r() * 512, s = 6 + r() * 22; g.fillStyle = "#a9a6a2"; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); g.fillStyle = "#dedbd4"; g.beginPath(); g.arc(x + s * 0.2, y + s * 0.25, s * 0.72, 0, TAU); g.fill(); }
});

/** soft round smoke, drawn as inked balls */
class Puffs {
  g = new THREE.Group(); private ms: THREE.Mesh[] = []; private n = 0;
  constructor(N: number) {
    const geo = new THREE.IcosahedronGeometry(1, 3);
    for (let i = 0; i < N; i++) { const m = new THREE.Mesh(geo, lam("puffW", () => ({ color: "#e6e8ee" }))); m.visible = false; this.ms.push(m); this.g.add(m); }
  }
  begin() { this.n = 0; for (const m of this.ms) m.visible = false; }
  put(p: V3, r: number, col: "W" | "G" | "S" | "Y" = "W") {
    if (r < 0.01 || this.n >= this.ms.length) return;
    const m = this.ms[this.n++]; m.visible = true; m.layers.set(col === "S" ? NOINK : 0); m.position.set(...p); m.scale.set(r, r * 0.92, r);
    m.material = col === "W" ? lam("puffW", () => ({ color: "#e6e8ee" })) : col === "G" ? lam("puffG", () => ({ color: "#9a9ca8" })) : col === "S" ? lam("puffS", () => ({ color: "#dfe9f6" })) : hot("puffY", "#ffb04a", 1.3);
  }
}

const cabbage = () => part((b) => {
  b.add(new THREE.SphereGeometry(0.24, 16, 12).scale(1, 0.9, 1).translate(0, 0.2, 0), green(), I);
  for (let k = 0; k < 5; k++) b.add(new THREE.SphereGeometry(0.2, 12, 8).scale(1.1, 0.85, 0.35).translate(0, 0.17, 0.2), k % 2 ? green() : greenD(), new THREE.Matrix4().makeRotationY((k * TAU) / 5));
});

export class Hero {
  group = new THREE.Group();
  private rk = new LiquidRocket();
  private rk2 = new LiquidRocket(); private crater: THREE.Group;
  private saturn = moonRocket(); private sFl: Flame[] = [];
  private puffs = new Puffs(150);
  private cabs = Array.from({ length: 9 }, () => cabbage());
  private board: THREE.Group; private ball: THREE.Mesh; private wheels: THREE.Object3D[] = [];
  private tankEng: THREE.Group; private tankFl: Flame; private needle: THREE.Mesh; private pumpW: THREE.Group; private glowDisc: THREE.Mesh;
  private powder: THREE.Group; private pFl: Flame; private can: THREE.Group; private flask: THREE.Group;
  private earth: THREE.Mesh; private moon: THREE.Mesh; private toy: LiquidRocket;
  private press: THREE.Group; private rollers: THREE.Mesh[] = []; private sheets: THREE.Mesh[] = [];
  constructor() {
    const G = this.group;
    this.toy = new LiquidRocket();
    // the hole it makes: a ring of thrown soil
    this.crater = part((b) => { for (let k = 0; k < 13; k++) { const a = (k / 13) * TAU, q = 0.8 + 0.25 * hash(k, 2); b.add(new THREE.DodecahedronGeometry(0.2 + 0.12 * hash(k, 5), 0).scale(1.2, 0.8, 1).translate(Math.cos(a) * q, 0.06, Math.sin(a) * q * 0.7), lam(k % 3 ? "soilC" : "soilD", () => ({ color: k % 3 ? "#8a6a52" : "#6e5240" })), I); } });
    G.add(this.crater);
    G.add(this.rk.g, this.rk2.g, this.toy.g, this.saturn, this.puffs.g, ...this.cabs);
    for (let i = 0; i < 5; i++) { const f = new Flame(this.saturn); const [x, z] = ([[1.3, 1.3], [-1.3, 1.3], [1.3, -1.3], [-1.3, -1.3], [0, 0]] as const)[i]; f.g.position.set(x, 0.2, z); this.sFl.push(f); }
    // the skateboard: a red deck with turned-up ends, four yellow wheels
    this.board = part((b) => {
      b.add(boxGeo(V(-0.34, 0.11, -0.11), V(0.34, 0.145, 0.11), 0, true), red(), I);
      for (const s of [-1, 1]) { b.add(new THREE.BoxGeometry(0.15, 0.035, 0.22).rotateZ(s * 0.45).translate(s * 0.4, 0.155, 0), red(), I); b.add(new THREE.BoxGeometry(0.05, 0.04, 0.16).translate(s * 0.22, 0.09, 0), steelD(), I); }
    });
    for (const x of [-0.22, 0.22]) for (const z of [-0.1, 0.1]) {
      const w = new THREE.Group(); w.add(new THREE.Mesh(cyl(0.055, 0.055, 0.045, 16).rotateX(Math.PI / 2), lam("gWheelY", () => ({ color: "#f2c230" }))), new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.015, 0.05), steelD()));
      w.position.set(x, 0.055, z); this.wheels.push(w); this.board.add(w);
    }
    this.ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), lam("gBall", () => ({ color: "#3f4656" }))); shadowAll(this.ball);
    G.add(this.board, this.ball);
    // the moving bits of the vacuum tank (its shell stands in sets.ts): the little engine on its arm, its flame, the needle, the pump wheel
    this.tankEng = part((b) => {
      b.add(cyl(0.07, 0.07, 0.2).rotateZ(Math.PI / 2).translate(-0.06, 0, 0), steelD(), I); b.add(cyl(0.035, 0.1, 0.2).rotateZ(Math.PI / 2).translate(0.13, 0, 0), copper(), I);
      b.add(new THREE.BoxGeometry(0.05, 0.46, 0.05).translate(-0.08, -0.25, -0.02), steel(), I);
    });
    this.tankFl = new Flame(this.tankEng); this.tankFl.g.position.set(0.23, 0, 0); this.tankFl.g.rotation.z = Math.PI / 2;
    this.glowDisc = new THREE.Mesh(new THREE.CircleGeometry(0.44, 32), hot("tankGlow", "#7a2a12", 0.9));
    this.needle = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.15, 0.012).translate(0, 0.06, 0), red());
    this.pumpW = part((b) => { b.add(new THREE.TorusGeometry(0.24, 0.03, 8, 28), red(), I); for (let k = 0; k < 3; k++) b.add(new THREE.BoxGeometry(0.46, 0.035, 0.03).rotateZ((k * Math.PI) / 3), red(), I); });
    G.add(this.tankEng, this.glowDisc, this.needle, this.pumpW);
    // the old powder rocket (a fat paper firework on its stick), the petrol can, the frosty flask
    this.powder = part((b) => {
      b.add(cyl(0.1, 0.1, 0.42).translate(0, 0.36, 0), red(), I); b.add(new THREE.ConeGeometry(0.135, 0.2, 18).translate(0, 0.67, 0), brass(), I);
      for (const y of [0.22, 0.36, 0.5]) b.add(cyl(0.104, 0.104, 0.035).translate(0, y, 0), lam("gCream", () => ({ color: "#f4e6c4" })), I);
      tube(b, [0.11, 0.02, -0.02], [0.11, 0.5, -0.02], 0.014, lam("gStick", () => ({ color: "#b98a56" })));
    });
    this.pFl = new Flame(this.powder); this.pFl.g.position.set(0, 0.14, 0);
    this.can = part((b) => {
      b.add(boxGeo(V(-0.15, 0, -0.08), V(0.15, 0.38, 0.08)), red(), I); b.add(boxGeo(V(-0.11, 0.07, 0.08), V(0.11, 0.28, 0.092)), lam("gRedD", () => ({ color: "#9c2a24" })), I);
      b.add(cyl(0.035, 0.035, 0.07).translate(0.09, 0.41, 0), brass(), I); b.add(new THREE.TorusGeometry(0.07, 0.015, 8, 16, Math.PI).translate(-0.04, 0.38, 0), dark(), I);
    });
    this.flask = part((b) => {
      b.add(new THREE.SphereGeometry(0.17, 22, 16).translate(0, 0.19, 0), lam("gFrost", () => ({ color: "#a9d4ee" })), I); b.add(cyl(0.06, 0.075, 0.18).translate(0, 0.42, 0), lam("gFrost", () => ({ color: "#a9d4ee" })), I);
      b.add(cyl(0.085, 0.085, 0.03).translate(0, 0.51, 0), steel(), I); b.add(new THREE.TorusGeometry(0.175, 0.02, 8, 26).rotateX(Math.PI / 2).translate(0, 0.19, 0), steel(), I);
      b.add(cyl(0.12, 0.13, 0.05).translate(0, 0.02, 0), steelD(), I);
    });
    G.add(this.powder, this.can, this.flask);
    this.earth = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), lam("gEarthM", () => ({ map: earthTex(), color: "#ffffff" })));
    this.moon = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), lam("gMoonM", () => ({ map: moonTex(), color: "#ffffff" })));
    G.add(this.earth, this.moon);
    // the printing press: two drums in a frame and a belt of fresh papers
    this.press = part((b) => {
      const f = lam("pressGreen", () => ({ color: "#3f6a5a" }));
      for (const x of [-0.75, 0.75]) b.add(boxGeo(V(x - 0.07, 0, -0.35), V(x + 0.07, 1.5, 0.35)), f, I);
      b.add(boxGeo(V(-0.82, 1.5, -0.38), V(0.82, 1.62, 0.38)), f, I); b.add(boxGeo(V(-0.7, 0.5, 0.2), V(0.7, 0.56, 1.35), 0, true), steelD(), I);
      for (const x of [-0.66, 0.66]) b.add(boxGeo(V(x - 0.04, 0, 1.2), V(x + 0.04, 0.5, 1.3)), f, I);
      b.add(cyl(0.2, 0.2, 0.06).rotateZ(Math.PI / 2).translate(0.86, 1.0, 0), red(), I);
    });
    for (const y of [0.78, 1.2]) { const d = new THREE.Mesh(cyl(0.2, 0.2, 1.36, 24).rotateZ(Math.PI / 2), y < 1 ? steel() : lam("drumPaper", () => ({ color: "#efe6d0" }))); d.position.set(0, y, 0); shadowAll(d); this.rollers.push(d); this.press.add(d); }
    const pm = lam("freshPaper", () => ({ map: sheetTex(), color: "#ffffff", side: THREE.DoubleSide }));
    for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.012, 0.42), pm); s.castShadow = true; this.sheets.push(s); this.press.add(s); }
    G.add(this.press);
  }
  update(_id: number, p: PropPose) {
    const { f, t, crowd } = p;
    for (const o of [this.crater, this.rk.g, this.rk2.g, this.toy.g, this.saturn, this.board, this.ball, this.tankEng, this.glowDisc, this.needle, this.pumpW, this.powder, this.can, this.flask, this.earth, this.moon, this.press, ...this.cabs]) o.visible = false;
    this.puffs.begin();
    this.rk.flame.set(0, 0, t); this.rk2.flame.set(0, 0, t); this.toy.flame.set(0, 0, t);
    const A = (o: V3, d: V3): V3 => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];
    const ball = (o: V3, d: V3) => { this.ball.visible = true; this.ball.position.set(...A(o, d)); };
    const cabsAt = (k: (i: number) => [V3, number] | null) => this.cabs.forEach((c, i) => { const r = k(i); if (!r) return; c.visible = true; c.position.set(...A(FARM, r[0])); c.rotation.set(r[1], i, r[1] * 0.7); });
    const cabRest = (i: number): V3 => [CRASH_X + [-0.55, 0.6, 0.05, -1.15, 1.25, -0.3, 0.75, -1.5, 1.8][i], 0, [0.55, 0.45, -0.75, -0.2, -0.35, 1.35, 1.5, 0.9, 0.8][i]];
    switch (crowd) {
      case "tree": { // the evening Moon over the hills
        this.moon.visible = true; this.moon.scale.setScalar(5.5); this.moon.position.set(...A(ORCH, [26, 46, -120])); this.moon.rotation.set(0, 1, 0.2); break;
      }
      case "name": case "tank": case "tankcu": case "better": {
        const c: V3 = A(LAB, [0.62, 1.16, -0.74]), on = crowd === "better" ? 1 : smooth((f - (W.fired - 2)) / 5);
        const vac = smooth((f - (W.air2 - 6)) / 26), big = crowd === "better" ? 1 + 0.7 * smooth((f - W.worked + 3) / 8) : 1;
        this.tankEng.visible = true; this.tankEng.position.set(c[0] - 0.2, c[1] + 0.02 + (on ? 0.006 * Math.sin(t * 70) : 0), c[2]);
        this.tankFl.set(on * 0.07 * (1 + 0.5 * vac) * (big > 1 ? 1.15 : 1), on * (0.22 + 0.06 * vac) * Math.min(1.35, big), t);
        this.glowDisc.visible = on > 0.5; this.glowDisc.position.set(c[0], c[1], c[2] - 0.12);
        this.needle.visible = true; this.needle.position.set(...A(LAB, [1.52, 1.83, -0.66])); this.needle.rotation.z = -1.9 + 3.8 * (crowd === "better" ? 1 : vac) + 0.05 * Math.sin(t * 31);
        this.pumpW.visible = true; this.pumpW.position.set(...A(LAB, [-0.78, 0.62, -0.55])); this.pumpW.rotation.z = -(f > W.air2 - 8 ? (f - W.air2 + 8) * 0.35 : 0);
        break;
      }
      case "building": { // the rocket goes together bit by bit on the workshop floor
        this.rk.show(A(WORK, [0.15, 0.02, -0.75]), 0, 0.86);
        this.rk.parts.forEach((g, i) => { const f0 = [685, 685, W.started + 2, W.new - 4][i], u = clamp01((f - f0) / 12); g.visible = u > 0; g.position.y = i > 1 ? 1.1 * (1 - smooth(u)) ** 2 : 0; g.scale.setScalar(i > 1 ? Math.max(0.01, pop(u)) : 1); });
        break;
      }
      case "powder": case "liquid": {
        const y = 0.8, k = (f0: number) => Math.max(0.001, pop((f - f0) / 10));
        this.powder.visible = true; this.powder.position.set(...A(WORK, [crowd === "powder" ? 2.1 : 1.42, y, -0.5])); this.powder.scale.setScalar(crowd === "powder" ? 1.25 : 0.95);
        this.powder.rotation.z = crowd === "powder" && f > W.burned - 2 ? 0.03 * Math.sin(f * 1.9) : 0;
        if (crowd === "powder" && f >= W.burned - 3) {
          this.pFl.set(0.07, 0.12 + 0.02 * Math.sin(f), t);
          for (let i = 0; i < 16; i++) { const age = ((f - W.burned + 3) / 26 + i / 16) % 1; if ((f - W.burned + 3) / 26 < age) continue; const a = hash(i, 3) * TAU, d = 0.1 + age * 0.55; this.puffs.put(A(WORK, [2.1 + Math.cos(a) * d, y + 0.05 + age * 0.5 * hash(i, 5), -0.5 + Math.sin(a) * d * 0.5]), 0.05 + 0.1 * Math.sin(Math.PI * Math.min(1, age * 1.15)), "G"); }
        }
        if (crowd === "liquid") {
          if (f >= W.gasoline - 4) { this.can.visible = true; this.can.position.set(...A(WORK, [2.05, y, -0.38])); this.can.scale.setScalar(1.15 * k(W.gasoline - 4)); this.can.rotation.y = -0.25; }
          if (f >= W.liquid - 4) {
            this.flask.visible = true; this.flask.position.set(...A(WORK, [2.56, y, -0.42])); this.flask.scale.setScalar(1.12 * k(W.liquid - 4));
            for (let i = 0; i < 9; i++) { const age = (f / 34 + i / 9) % 1, a = hash(i, 8) * TAU; this.puffs.put(A(WORK, [2.56 + Math.cos(a) * 0.24 * age, y + 0.62 - 0.35 * age * age, -0.42 + Math.abs(Math.sin(a)) * 0.22 * age]), 0.06 * Math.sin(Math.PI * Math.min(1, age + 0.12)) * clamp01((f - W.liquid) / 6), "S"); }
          }
        }
        break;
      }
      case "farm": {
        const u = clamp01((f - (W.set - 8)) / 14);
        if (u > 0) { const h = 2.4 * (1 - u) ** 2; this.rk.show(A(FARM, [0, 0.12 + h, 0])); this.rk.g.scale.set(1, u < 1 ? 1 : 1 + 0.06 * Math.sin((f - W.set) * 0.9) * Math.exp(-(f - W.set) / 7), 1); }
        cabsAt((i) => [cabRest(i), 0]); break;
      }
      case "plumbing": {
        this.rk.show(A(FARM, [0, 0.12, 0]));
        // cold vapour falling from the oxygen tank
        for (let i = 0; i < 8; i++) { const age = (f / 40 + i / 8) % 1, a = hash(i, 4) * TAU; this.puffs.put(A(FARM, [Math.cos(a) * (0.16 + 0.35 * age), 0.62 - 0.5 * age, Math.sin(a) * (0.16 + 0.35 * age)]), 0.1 * Math.sin(Math.PI * Math.min(1, age + 0.1)), "S"); }
        cabsAt((i) => [cabRest(i), 0]); break;
      }
      case "flight": case "crash": {
        const fl = flightAt(f), down = f >= CRASH, flick = down ? 0 : f < 1093 ? 0 : f > 1172 ? (Math.sin(f * 2.1) > 0 ? 0.7 : 0.25) : 1;
        const wob = down ? 0.14 * Math.sin((f - CRASH) * 0.9) * Math.exp(-(f - CRASH) / 8) : f > 1150 ? 0.06 * Math.sin(f * 0.8) : 0;
        if (down) { // nose down in the soft ground: turned over about its top end
          const L = 2.75, lean = 2.75 + wob, bx = CRASH_X - Math.sin(lean) * L * 0.98;
          this.rk.show(A(FARM, [bx, -0.35 - Math.cos(lean) * L, 0]), lean);
        } else this.rk.show(A(FARM, fl.pos), fl.lean + wob);
        if (down) { this.crater.visible = true; this.crater.position.set(...A(FARM, [CRASH_X - 0.05, 0.02, 0.1])); this.crater.scale.setScalar(smooth((f - CRASH + 1) / 4) + 0.01); }
        this.rk.flame.set(0.13 * flick, 0.85 * flick, t);
        // a trail of round smoke left along the path, and the first burst at the frame
        for (let i = 0; i < 46; i++) {
          const f0 = 1095 + i * 2.0, age = (f - f0) / 46;
          if (age <= 0 || age > 1.6 || f0 > CRASH - 4 || (down && f > CRASH + 4 + (i % 8))) continue;
          const q = flightAt(f0), top: V3 = [q.pos[0] + Math.sin(q.lean) * 1.4, q.pos[1] + Math.cos(q.lean) * 1.4, 0], j = hash(i, 2) - 0.5;
          this.puffs.put(A(FARM, [top[0] + j * 0.5 - age * 0.5, Math.max(0.2, top[1] - 0.2 - age * 0.35 + (hash(i, 6) - 0.5) * 0.3), j * 0.7]), (0.14 + 0.34 * Math.min(1, age * 1.6)) * (age > 0.9 ? Math.max(0, 1 - (age - 0.9) / 0.7) : 1), i % 3 ? "W" : "G");
        }
        if (down) for (let i = 0; i < 44; i++) { // snow and steam thrown up by the crash
          const tt = (f - CRASH) / 30, a = hash(i, 1) * TAU, v = 1.2 + 2.2 * hash(i, 7), y = (2.2 + 3.4 * hash(i, 9)) * tt - 4.6 * tt * tt, age = tt / 1.2;
          if (y > -0.1) this.puffs.put(A(FARM, [CRASH_X + Math.cos(a) * (0.2 + v * tt), 0.15 + y, -0.35 - Math.abs(Math.sin(a)) * (0.2 + v * tt)]), (0.05 + 0.11 * hash(i, 11) ** 2) * (1 - age * 0.5), "S");
        }
        if (down) for (let i = 0; i < 6; i++) { const age = ((f - CRASH) / 44 + i / 6) % 1; if ((f - CRASH) / 44 > age - 0.02) this.puffs.put(A(FARM, [CRASH_X - 0.2 + 0.4 * age * Math.sin(i * 2), 0.6 + 2.0 * age, -0.2]), 0.1 + 0.16 * age * (1 - Math.max(0, age - 0.7) * 3), "G"); }
        cabsAt((i) => { // the nearest cabbages jump and roll
          const r = cabRest(i); if (!down) return [r, 0];
          const tt = (f - CRASH) / 30, v = 5.2 - i * 0.45, y = Math.max(0, v * tt - 6.2 * tt * tt), tf = v / 6.2, k = Math.min(tt, tf + 0.1), s = r[0] > CRASH_X ? 1 : -1;
          return [[r[0] + s * (0.5 + 0.12 * i) * k * 1.7, y, r[2] + 0.5 * k], y > 0 ? tt * 9 : tf * 9];
        });
        break;
      }
      case "skate": case "skatespace": {
        const sp = crowd === "skatespace", o: V3 = sp ? A(SPACE, [300, 0, 0]) : PARK, s = skateAt(f, sp ? THROW2 : THROW, sp);
        this.board.visible = true; this.board.position.set(...A(o, [s.x, 0.02, 0.04])); this.board.rotation.set(0, 0, sp ? 0.05 * Math.sin(t * 2) : 0);
        for (const w of this.wheels) w.rotation.z = -s.x / 0.055;
        const wind = !sp && s.held ? 0.08 * smooth((f - THROW + 12) / 10) : 0;
        ball(o, [s.ball[0] - wind, s.ball[1] + (s.held && !sp ? 0.02 * Math.sin(t * 6) : 0), s.ball[2] + 0.12]);
        if (sp) { this.earth.visible = true; this.earth.scale.setScalar(26); this.earth.position.set(...A(o, [9, -15, -62])); this.earth.rotation.set(0.35, 1.2 + t * 0.05, 0.3); }
        break;
      }
      case "coast": {
        const u = (f - 1556) / 83, x = -2.6 + 3.0 * u + 1.8 * u * u;
        this.rk.show(A(SPACE, [x - 1.0, -0.55 + 0.7 * u, 0]), 1.05, 1); this.rk.flame.set(0.14, 1.0, t);
        this.earth.visible = true; this.earth.scale.setScalar(34); this.earth.position.set(...A(SPACE, [-16, -32, -66])); this.earth.rotation.set(0.4, 2.2 + t * 0.06, 0.25);
        this.moon.visible = true; this.moon.scale.setScalar(5); this.moon.position.set(...A(SPACE, [10, 18, -80])); this.moon.rotation.set(0.1, 0.6, 0);
        break;
      }
      case "crew": { this.saturn.visible = true; this.saturn.position.set(...A(PAD, [0, 1.6, 0])); for (const x of this.sFl) x.set(0, 0, t); break; }
      case "liftoff": {
        const h = moonshotAt(f), on = smooth((f - IGN) / 6);
        this.saturn.visible = true; this.saturn.position.set(...A(PAD, [0.05 * Math.sin(f * 2.3) * on, 1.6 + h, 0]));
        for (const x of this.sFl) x.set(1.25 * on, (6 + Math.min(8, h * 0.5)) * on, t);
        // the cloud rolling out from the pad, then the trail under the rocket
        for (let i = 0; i < 74; i++) {
          const f0 = IGN + i * 0.75, age = (f - f0) / 80; if (age <= 0) continue;
          const a = hash(i, 1) * TAU, d = (4 + 22 * hash(i, 3)) * (1 - Math.exp(-age * 2.4));
          this.puffs.put(A(PAD, [Math.cos(a) * d * 1.15, 1.5 + (2.5 + 5 * hash(i, 5)) * (1 - Math.exp(-age * 2)), Math.sin(a) * d * 0.7]), (1.6 + 2.6 * hash(i, 8)) * (1 - Math.exp(-age * 4)), i % 5 === 0 ? "Y" : "W");
        }
        for (let i = 0; i < 40; i++) { const y = i * 2.4; if (y > h - 4) break; this.puffs.put(A(PAD, [Math.sin(i * 2.4) * 1.2, y + 2, Math.cos(i * 1.7)]), 1.8 + 0.6 * Math.sin(i), "W"); }
        // Goddard's little rocket climbs alongside, blown up to be seen
        if (f >= W.like - 4) { const u = smooth((f - W.like + 4) / 14); this.rk2.show(A(PAD, [10.5 - 2.6 * u, 1.6 + h + 2 + 8 * u, 18]), 0.04 * Math.sin(t * 5), 4.2 * Math.max(0.01, pop((f - W.like + 4) / 12))); this.rk2.flame.set(0.15, 1.0, t); }
        break;
      }
      case "press": {
        this.press.visible = true; this.press.position.set(...A(NEWS, [1.35, 0, -0.6])); this.press.rotation.y = -0.45;
        this.rollers[0].rotation.x = t * 7; this.rollers[1].rotation.x = -t * 7;
        this.sheets.forEach((s, i) => { const u = ((f - 1838) / 26 + i / 4) % 1; s.position.set(0, 0.58 + 0.2 * (1 - smooth(u * 4)), 0.22 + 1.1 * u); s.rotation.x = 0.5 * (1 - smooth(u * 4)); });
        break;
      }
      case "ending": { // the Earth over the grey hills
        this.earth.visible = true; this.earth.scale.setScalar(8.5); this.earth.position.set(...A(MOON, [-9, 27, -78])); this.earth.rotation.set(0.35, 0.8 + t * 0.04, 0.25);
        this.toy.show(A(MOON, [0.8, -0.1, -0.35]), 0.16, 0.6); break;
      }
      default: break;
    }
    void LIFT;
  }
}
/** a fresh newspaper page: grey bars for text, a rocket with a tick (no letters) */
const sheetTex = () => ctex("freshSheet", 320, 220, (g) => {
  g.fillStyle = "#f6f0de"; g.fillRect(0, 0, 320, 220); g.fillStyle = "#2f2a34"; g.fillRect(24, 16, 272, 20);
  g.fillStyle = "#b9b3a8"; for (let c = 0; c < 4; c++) for (let y = 54; y < 206; y += 11) if (!(c === 1 && y < 140) && !(c === 2 && y < 140)) g.fillRect(24 + c * 70, y, 60, 5);
  g.fillStyle = "#6aa8d8"; g.fillRect(94, 52, 130, 84); g.fillStyle = "#f4f1ea"; g.beginPath(); g.moveTo(159, 58); g.lineTo(172, 84); g.lineTo(172, 118); g.lineTo(146, 118); g.lineTo(146, 84); g.fill();
});
export type { V3 };
