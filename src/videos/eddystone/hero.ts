// The moving things of "The Lighthouse That Outlived Its Rock", our own storybook versions, not scale models, posed every
// frame from story.ts: the sea (a displaced sheet with rolling waves), its spray and rain, the two lighthouses before
// (a painted wooden one, a tall timber cone that burns), Smeaton's stone tower in two halves with its lantern, rings of
// stones cut like jigsaw pieces, the new grey lighthouse, the ship, the stack of blocks, the jigsaw, the breaking rock.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "../../engine/build";
import { NOINK } from "../../engine/ink";
import { ctex, rng, rep, jit, planksHD } from "../../engine/paint";
import { ROCK, ROCK_Y, ROCK2, OAK, YARD, QUAY, BEACH, HOE, PLAY, W, TOWER_H, SPLIT, towerR, seaAt, shipAt, swayAt, clamp01, smooth, easeOut, SHOTS, PropPose, V3 } from "./story";

const TAU = Math.PI * 2;
const hash = (x: number, y = 0) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const shadowAll = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
const pop = (u: number) => { const x = clamp01(u); return x < 0.6 ? (x / 0.6) * 1.14 : 1.14 - 0.14 * ((x - 0.6) / 0.4); };
const I = new THREE.Matrix4();
const cyl = (r0: number, r1: number, h: number, n = 18) => new THREE.CylinderGeometry(r0, r1, h, n);
const A = (o: V3, d: V3): V3 => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];
const hot = (key: string, col: string, k: number) => lam("hot" + key, () => ({ color: "#000000", emissive: new THREE.Color(col).multiplyScalar(k) }));
const tube = (b: Batch, p0: V3, p1: V3, r: number, m: THREE.Material, n = 10) => {
  const a = V(...p0), d = V(...p1).sub(a), L = d.length();
  b.add(cyl(r, r, L, n), m, new THREE.Matrix4().compose(a.addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), V(1, 1, 1)));
};
const part = (fn: (b: Batch) => void) => { const g = new THREE.Group(), b = new Batch(); fn(b); b.build(g, true); g.traverse((o) => { (o as THREE.Mesh).matrixAutoUpdate = true; }); return g; };

// ---------------- materials ----------------
const courseTex = (key: string, base: string) => ctex("course" + key, 1024, 512, (g, r) => {
  g.fillStyle = "#6f665c"; g.fillRect(0, 0, 1024, 512);
  for (let y = 0, row = 0; y < 512; y += 64, row++) for (let x = (row % 2) * -64; x < 1024; x += 128) { g.fillStyle = jit(r, base, 0.07); g.fillRect(x + 3, y + 3, 122, 58); g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(x + 3, y + 3, 122, 7); }
});
const stone = () => lam("towerStone", () => ({ map: rep(courseTex("S", "#f3e6cc"), 1, 1), color: "#ead9b8" }));
const redB = () => lam("towerRed", () => ({ map: rep(courseTex("R", "#f6ded4"), 1, 1), color: "#d8402f" }));
const whiteB = () => lam("towerWhite", () => ({ map: rep(courseTex("W", "#fbf7ee"), 1, 1), color: "#f4efe4" }));
const granite = () => lam("towerGranite", () => ({ map: rep(courseTex("G", "#e9edf1"), 1.4, 2), color: "#a9b4bf" }));
const dark = () => lam("gDark", () => ({ color: "#2a2c38" }));
const iron = () => lam("gIron", () => ({ color: "#4a5262" }));
const woodM = () => lam("gWood", () => ({ map: rep(planksHD(), 1, 1), color: "#b07a4c" }));
const brassM = () => lam("gBrass", () => ({ color: "#e0a840" }));

/** a lathed slice of the tower between two heights (own foot at y = 0) */
const slice = (y0: number, y1: number, r = towerR) => {
  const p: THREE.Vector2[] = [];
  for (let k = 0; k <= 8; k++) { const y = y0 + ((y1 - y0) * k) / 8; p.push(new THREE.Vector2(r(y), y)); }
  return new THREE.LatheGeometry(p, 40);
};
const railing = (b: Batch, y: number, r: number) => {
  b.add(cyl(r + 0.1, r - 0.25, 0.35, 32).translate(0, y, 0), whiteB(), I);
  for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; tube(b, [Math.cos(a) * r, y + 0.15, Math.sin(a) * r], [Math.cos(a) * r, y + 0.95, Math.sin(a) * r], 0.03, iron(), 6); }
  for (const q of [0.55, 0.95]) b.add(new THREE.TorusGeometry(r, 0.032, 6, 40).rotateX(Math.PI / 2).translate(0, y + q, 0), iron(), I);
};
/** the glass lantern with its candles and a domed roof, floor at y */
const lantern = (b: Batch, y: number, r: number, dome: THREE.Material) => {
  b.add(cyl(r, r, 0.5, 24).translate(0, y + 0.25, 0), whiteB(), I);
  b.add(cyl(r * 0.62, r * 0.62, 1.3, 20).translate(0, y + 1.15, 0), hot("Lamp", "#ffd98a", 1.5), I);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; tube(b, [Math.cos(a) * r, y + 0.4, Math.sin(a) * r], [Math.cos(a) * r, y + 1.9, Math.sin(a) * r], 0.05, iron(), 6); }
  b.add(new THREE.TorusGeometry(r, 0.06, 8, 32).rotateX(Math.PI / 2).translate(0, y + 1.2, 0), iron(), I);
  b.add(new THREE.SphereGeometry(r * 1.14, 24, 10, 0, TAU, 0, Math.PI / 2).scale(1, 0.85, 1).translate(0, y + 1.9, 0), dome, I);
  b.add(new THREE.SphereGeometry(0.16, 12, 8).translate(0, y + 1.95 + r, 0), brassM(), I); tube(b, [0, y + 1.9 + r, 0], [0, y + 2.7 + r, 0], 0.03, brassM(), 6);
};
const win = (b: Batch, y: number, a: number, r: number) => b.add(new THREE.BoxGeometry(0.42, 0.75, 0.3).translate(0, y, r - 0.08), dark(), new THREE.Matrix4().makeRotationY(a));
/** Smeaton's tower: the bottom half (solid stone) and the top half (rooms, gallery, lantern), each with its own origin */
const lowerHalf = () => part((b) => { b.add(slice(0, SPLIT), stone(), I); b.add(new THREE.CircleGeometry(towerR(SPLIT), 40).rotateX(-Math.PI / 2).translate(0, SPLIT, 0), stone(), I); b.add(new THREE.BoxGeometry(0.75, 1.35, 0.35).translate(0, 3.95, towerR(3.9) - 0.01), dark(), I); b.add(new THREE.BoxGeometry(1.15, 0.16, 0.8).translate(0, 3.2, towerR(3.2) + 0.1), granite(), I); });
const upperHalf = (bands: boolean) => part((b) => {
  const n = 4, h = (TOWER_H - SPLIT) / n, q = (y: number) => towerR(y + SPLIT);
  for (let k = 0; k < n; k++) b.add(slice(k * h, (k + 1) * h, q), bands ? (k % 2 ? whiteB() : redB()) : stone(), I);
  b.add(new THREE.CircleGeometry(q(0), 40).rotateX(Math.PI / 2), stone(), I);
  const T = TOWER_H - SPLIT; railing(b, T, 2.2); lantern(b, T + 0.15, 1.25, bands ? redB() : iron());
  for (const [y, a] of [[1.2, 0.15], [3.1, -0.5], [4.9, 0.3], [6.3, -0.15]] as const) win(b, y, a, q(y));
});
/** the lighthouse of 1882: taller, grey granite on a round drum */
const newTower = () => part((b) => {
  const q = (y: number) => 1.75 + 1.5 * Math.exp(-y / 6);
  b.add(cyl(3.9, 4.1, 2.4, 40).translate(0, 1.0, 0), granite(), I); b.add(slice(2, 20, q), granite(), I); railing(b, 20, 2.5); lantern(b, 20.15, 1.45, dark());
  for (let k = 0; k < 6; k++) win(b, 4.5 + k * 2.7, (k % 2) * 0.6 - 0.3, q(4.5 + k * 2.7));
});
/** the first lighthouse: our own fanciful painted wooden tower, eight sides, balconies and a weathervane */
const firstTower = () => part((b) => {
  const c1 = lam("firstA", () => ({ map: rep(planksHD(), 1, 1), color: "#e8c884" })), c2 = lam("firstB", () => ({ color: "#4f86a8" })), c3 = lam("firstC", () => ({ color: "#c8503c" }));
  b.add(cyl(2.4, 2.9, 4.2, 8).translate(0, 2.1, 0), c1, I); b.add(cyl(3.1, 3.1, 0.3, 8).translate(0, 4.3, 0), c2, I); b.add(cyl(1.9, 2.2, 3.2, 8).translate(0, 6.0, 0), c1, I); b.add(cyl(2.6, 2.6, 0.3, 8).translate(0, 7.7, 0), c2, I);
  b.add(cyl(1.2, 1.4, 1.9, 8).translate(0, 8.8, 0), hot("Lamp", "#ffd98a", 1.3), I); for (let k = 0; k < 8; k++) { const a = ((k + 0.5) / 8) * TAU; tube(b, [Math.cos(a) * 1.4, 7.8, Math.sin(a) * 1.4], [Math.cos(a) * 1.3, 9.8, Math.sin(a) * 1.3], 0.07, c3, 6); }
  b.add(new THREE.ConeGeometry(1.8, 1.7, 8).translate(0, 10.6, 0), c3, I); tube(b, [0, 11.4, 0], [0, 12.6, 0], 0.05, iron(), 6); b.add(new THREE.BoxGeometry(1.1, 0.36, 0.06).translate(0.35, 12.2, 0), brassM(), I);
  for (const [y, r] of [[4.45, 3.0], [7.85, 2.5]] as const) for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; tube(b, [Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a) * r, y + 0.7, Math.sin(a) * r], 0.04, c3, 5); }
  for (const a of [-0.4, 0.4]) { win(b, 2.6, a, 2.6); win(b, 6.1, a, 2.0); }
});
/** the second: a tall smooth cone of upright planks */
const secondTower = () => part((b) => { b.add(cyl(1.5, 3.1, 11, 24).translate(0, 5.5, 0), woodM(), I); railing(b, 11, 1.9); lantern(b, 11.15, 1.15, dark()); for (let k = 0; k < 3; k++) win(b, 3 + k * 2.7, k % 2 ? 0.4 : -0.2, 2.6 - k * 0.42); });
const charred = () => part((b) => { const c = lam("charred", () => ({ color: "#3a2e2c" })); b.add(cyl(2.75, 3.1, 1.6, 24).translate(0, 0.8, 0), c, I); for (let k = 0; k < 13; k++) { const a = (k / 13) * TAU, h = 0.6 + 1.9 * hash(k, 3); b.add(new THREE.BoxGeometry(0.6, h, 0.2).translate(Math.sin(a) * 2.65, 1.5 + h / 2, Math.cos(a) * 2.65), c, I); } });

// ---------------- stones cut like jigsaw pieces ----------------
/** one block of a ring: n blocks between radii r0 and r1, dovetail bumps on both radial sides, thickness h */
const jigStone = (r0: number, r1: number, n: number, h: number, gap = 0.05) => {
  const da = TAU / n, rm = (r0 + r1) / 2, w = (r1 - r0) * 0.15, bmp = 0.34 * Math.min(1, (r1 - r0) / 1.6), s = new THREE.Shape();
  const P = (r: number, a: number, off: number): [number, number] => [r * Math.cos(a) - off * Math.sin(a), r * Math.sin(a) + off * Math.cos(a)];
  const side = (a: number, g: number) => [P(r0, a, g), P(rm - w * 0.75 - g, a, g), P(rm - w * 1.4 - g, a, g + bmp), P(rm + w * 1.4 + g, a, g + bmp), P(rm + w * 0.75 + g, a, g), P(r1, a, g)];
  const s0 = side(0, gap), s1 = side(da, -gap).reverse();
  s.moveTo(...s0[0]); for (const p of s0.slice(1)) s.lineTo(...p);
  for (let k = 1; k < 6; k++) s.lineTo(...P(r1, (da * k) / 6, 0));
  for (const p of s1) s.lineTo(...p);
  for (let k = 5; k > 0; k--) s.lineTo(...P(r0, (da * k) / 6, 0));
  return new THREE.ExtrudeGeometry(s, { depth: h - 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 1, curveSegments: 4 }).rotateX(-Math.PI / 2).translate(0, 0.03, 0);
};
const blockM = (k: number) => lam("jigS" + (k % 4), () => ({ color: ["#ecd9b2", "#d8bd92", "#f3e6c8", "#c9ab84"][k % 4] }));
const blockHot = () => lam("jigHot", () => ({ color: "#f2a84a" }));

// ---------------- the sea ----------------
class Sea {
  mesh: THREE.Mesh; private base: Float32Array; private N = 150;
  constructor() {
    const N = this.N, g = new THREE.PlaneGeometry(2, 2, N, N).rotateX(-Math.PI / 2), p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const f = (v: number) => Math.sign(v) * (42 * Math.abs(v) + 900 * Math.abs(v) ** 6); p.setXYZ(i, f(p.getX(i)), 0, f(p.getZ(i))); }
    const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 16, p.getZ(i) / 16);
    this.base = Float32Array.from(p.array as Float32Array);
    const tex = ctex("seaFoam", 1024, 1024, (c, r) => {
      c.fillStyle = "#dfeef2"; c.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 170; i++) { const x = r() * 1024, y = r() * 1024, w = 30 + r() * 110; c.strokeStyle = r() < 0.35 ? "rgba(255,255,255,0.95)" : "rgba(70,130,160,0.35)"; c.lineWidth = 3 + r() * 7; c.lineCap = "round";
        for (const ox of [0, -1024]) for (const oy of [0, -1024]) { c.beginPath(); c.moveTo(x + ox, y + oy); c.quadraticCurveTo(x + ox + w / 2, y + oy - 10 - r() * 14, x + ox + w, y + oy); c.stroke(); } }
    });
    this.mesh = new THREE.Mesh(g, lam("seaM", () => ({ map: rep(tex, 1, 1), color: "#2f86a6" })));
    this.mesh.frustumCulled = false; this.mesh.receiveShadow = true;
  }
  set(f: number, chop: number, storm: boolean, night: boolean, gold = false) {
    const p = this.mesh.geometry.attributes.position as THREE.BufferAttribute, a = p.array as Float32Array, q = this.base;
    for (let i = 0; i < a.length; i += 3) { const x = q[i], z = q[i + 2], d = Math.hypot(x, z), k = Math.max(0, 1 - d / 160); a[i + 1] = k > 0 ? seaAt(x, z, f, chop) * k : 0; }
    p.needsUpdate = true; this.mesh.geometry.computeVertexNormals();
    this.mesh.material = lam(storm ? "seaStorm" : night ? "seaNight" : gold ? "seaGold" : "seaM", () => ({ map: (this.mesh.material as THREE.MeshLambertMaterial).map, color: storm ? "#3f7f86" : gold ? "#7088a4" : "#2a5a86" }));
  }
}
const puffW = () => lam("puffWh", () => ({ color: "#eaf2f6", emissive: new THREE.Color("#6f8aa0").multiplyScalar(0.55) }));
/** an outline shell: the same shape a little larger, only its back faces, in a dark ink */
const hull = (g: THREE.BufferGeometry, k: number, col: string) => { const o = new THREE.Mesh(g, hullM(col)); o.scale.setScalar(k); o.layers.set(NOINK); o.castShadow = false; return o; };
const HM: Record<string, THREE.Material> = {};
const hullM = (col: string) => (HM[col] ??= new THREE.MeshBasicMaterial({ color: col, side: THREE.BackSide }));
class Puffs {
  g = new THREE.Group(); private ms: THREE.Mesh[] = []; private n = 0;
  constructor(N: number) {
    const geo = new THREE.IcosahedronGeometry(1, 2);
    for (let i = 0; i < N; i++) { const m = new THREE.Mesh(geo, puffW()); m.visible = false; m.layers.set(NOINK); this.ms.push(m); this.g.add(m); m.add(hull(geo, 1.13, "#2a2a44")); }
  }
  begin() { this.n = 0; for (const m of this.ms) m.visible = false; }
  put(p: V3, r: number, col: "W" | "G" = "W", sy = 0.9, rz = 0) {
    if (r < 0.015 || this.n >= this.ms.length) return;
    const m = this.ms[this.n++]; m.visible = true; m.position.set(...p); m.scale.set(r, r * sy, r); m.rotation.z = rz;
    m.material = col === "W" ? puffW() : lam("puffG", () => ({ color: "#6a6674" }));
  }
}
const ship = () => part((b) => {
  const hull = lam("shipHull", () => ({ map: rep(planksHD(), 1, 1), color: "#8a5a3c" })), sail = lam("shipSail", () => ({ color: "#f4ead2", side: THREE.DoubleSide })), s = new THREE.Shape();
  s.moveTo(-4.2, 2.1); s.lineTo(-3.9, -0.5); s.lineTo(2.6, -0.6); s.quadraticCurveTo(4.0, 0.2, 4.8, 1.9); s.lineTo(2.4, 1.4); s.lineTo(-2.2, 1.3); s.lineTo(-2.4, 2.1); s.closePath();
  b.add(new THREE.ExtrudeGeometry(s, { depth: 1.9, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.25, bevelSegments: 3 }).translate(0, 0, -0.95), hull, I);
  b.add(new THREE.BoxGeometry(6.6, 0.22, 2.66).translate(-0.8, 0.95, 0), lam("shipBand", () => ({ color: "#e0b050" })), I);
  for (const [x, h] of [[-1.9, 7.2], [1.3, 8.0]] as const) { tube(b, [x, 1, 0], [x, h, 0], 0.11, woodM(), 8); for (const [y, w, hh] of [[h * 0.42, 3.0, 2.3], [h * 0.76, 2.3, 1.7]] as const) { b.add(new THREE.SphereGeometry(1, 16, 10, 0, Math.PI, 0.5, Math.PI - 1).rotateY(Math.PI / 2).scale(0.55, hh / 1.75, w / 1.9).translate(x + 0.1, y, 0), sail, I); tube(b, [x, y + hh / 2, -w / 2], [x, y + hh / 2, w / 2], 0.06, woodM(), 6); } }
  tube(b, [4.2, 1.6, 0], [6.4, 2.8, 0], 0.08, woodM(), 8); b.add(new THREE.BoxGeometry(0.9, 0.45, 0.04).translate(1.8, 8.1, 0), lam("shipFlag", () => ({ color: "#d8402f" })), I);
});

const leafTex = () => ctex("leafDabs", 512, 512, (g, q) => {
  g.fillStyle = "#f4efe6"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) { g.save(); g.translate(q() * 512, q() * 512); g.rotate(q() * TAU); g.fillStyle = q() < 0.5 ? "rgba(40,80,40,0.22)" : "rgba(255,255,220,0.5)"; g.beginPath(); g.ellipse(0, 0, 15, 7, 0, 0, TAU); g.fill(); g.restore(); }
});
const leafM = (k: number) => lam("oakLeaf" + (k % 3), () => ({ map: leafTex(), color: ["#7fae4c", "#94bf58", "#6b9a46"][k % 3] }));
/** the great oak: a trunk flaring into its roots like the tower's foot, and the crown on its own pivot (y = 4.4) */
const OAKX = -3.3;
const oakTrunk = () => part((b) => {
  const bark = lam("oakBark", () => ({ map: rep(planksHD(), 2, 1), color: "#9a7350" })), p: THREE.Vector2[] = []; for (let k = 0; k <= 10; k++) p.push(new THREE.Vector2(towerR(k * 0.52) * 0.52, k * 0.52));
  b.add(new THREE.LatheGeometry(p, 26), bark, I);
  for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU + 0.3; tube(b, [Math.cos(a) * 1.3, 0.5, Math.sin(a) * 1.3], [Math.cos(a) * 2.6, -0.12, Math.sin(a) * 2.6], 0.26, bark); }
  for (const [x, y, z] of [[-2.6, 7.0, 0.3], [2.5, 7.2, 0.2], [-0.8, 8.4, -0.6], [1.0, 8.2, 0.6]] as const) tube(b, [x * 0.14, 4.6, z * 0.2], [x, y, z], 0.34, bark);
});
const oakCrown = () => part((b) => { const r = rng(580); for (const [x, y, z, s, k] of [[-2.9, 2.9, 0.2, 1.75, 0], [2.8, 3.0, 0.1, 1.7, 1], [0, 3.1, 1.0, 1.8, 2], [-1.6, 4.9, -0.2, 1.8, 1], [1.5, 5.0, -0.1, 1.85, 0], [0, 6.2, -0.4, 1.6, 2], [-0.4, 3.6, -1.4, 2.0, 2]] as const) { b.add(new THREE.IcosahedronGeometry(s, 3).translate(x, y, z), leafM(k), I); for (let q = 0; q < 6; q++) { const a = r() * TAU, e = (r() - 0.4) * 1.6; b.add(new THREE.IcosahedronGeometry(s * (0.36 + 0.16 * r()), 2).translate(x + Math.cos(a) * s * 0.86 * Math.cos(e), y + Math.sin(e) * s * 0.86, z + Math.sin(a) * s * 0.7), leafM(k + q), I); } } });
const gull = () => part((b) => { const w = lam("puffW", () => ({ color: "#eaf2f6" })), gy = lam("gullG", () => ({ color: "#8f9cac" })), ye = lam("gullY", () => ({ color: "#f2b03a" })); b.add(new THREE.SphereGeometry(0.3, 18, 12).scale(1.35, 0.85, 0.85).translate(0, 0.42, 0), w, I); b.add(new THREE.SphereGeometry(0.17, 16, 12).translate(0.36, 0.78, 0), w, I); b.add(new THREE.SphereGeometry(0.24, 16, 10).scale(1.5, 0.6, 1.2).translate(-0.12, 0.5, 0), gy, I); b.add(new THREE.ConeGeometry(0.05, 0.2, 8).rotateZ(-Math.PI / 2).translate(0.6, 0.76, 0), ye, I); for (const z of [-0.1, 0.1]) tube(b, [0, 0, z], [0, 0.24, z], 0.025, ye, 6); b.add(new THREE.SphereGeometry(0.03, 8, 6).translate(0.42, 0.83, 0.15), dark(), I); });

export class Hero {
  private oakT = oakTrunk(); private oakC = oakCrown(); private gulls = [gull(), gull(), gull()]; private leaves: THREE.Mesh[] = [];
  group = new THREE.Group();
  private sea = new Sea(); private puffs = new Puffs(460); private rain: THREE.InstancedMesh;
  private low = lowerHalf(); private up = upperHalf(true); private upP = upperHalf(false); private neu = newTower(); private one = firstTower(); private two = secondTower(); private char = charred();
  private ship = ship(); private flames: THREE.Mesh[] = []; private chunks: THREE.Mesh[] = [];
  private ringA: THREE.Mesh[] = []; private ringB: THREE.Mesh[] = []; private ringC: THREE.Mesh[] = []; private core: THREE.Group;
  private yardA: THREE.Mesh; private yardB: THREE.Mesh; private blocks: THREE.Mesh[] = []; private roller: THREE.Mesh; private foam: THREE.Group;
  private board: THREE.Group; private piece: THREE.Group; private legs: THREE.Group; private ropes: THREE.Group; private sling: THREE.Group; private all: THREE.Object3D[];
  constructor() {
    const G = this.group, r = rng(1756);
    // a flame: a flat tongue with three tips facing the lens, a dark contour behind it and a yellow heart in front
    const tongue = (k: number) => { const s = new THREE.Shape(); s.moveTo(0, -0.95 * k); s.bezierCurveTo(0.75 * k, -0.95 * k, 1.0 * k, -0.2 * k, 0.72 * k, 0.75 * k); s.quadraticCurveTo(0.55 * k, 0.35 * k, 0.4 * k, 0.3 * k); s.quadraticCurveTo(0.5 * k, 1.2 * k, 0.02 * k, 1.95 * k); s.quadraticCurveTo(0.05 * k, 1.0 * k, -0.34 * k, 0.45 * k); s.quadraticCurveTo(-0.5 * k, 0.7 * k, -0.62 * k, 1.15 * k); s.bezierCurveTo(-1.05 * k, 0.1 * k, -0.8 * k, -0.95 * k, 0, -0.95 * k); return new THREE.ShapeGeometry(s, 10); };
    const flO = tongue(1), flY = tongue(0.58), flK = tongue(1.13), flIn = (g: THREE.BufferGeometry, m: THREE.Material, y: number, z: number) => { const o = new THREE.Mesh(g, m); o.position.set(0, y, z); o.layers.set(NOINK); return o; };
    const rg = new THREE.BoxGeometry(0.026, 1.3, 0.026), rm = new THREE.MeshBasicMaterial({ color: "#cfe0ea", transparent: true, opacity: 0.55 });
    this.rain = new THREE.InstancedMesh(rg, rm, 420); this.rain.frustumCulled = false; this.rain.layers.set(NOINK);
    const ringOf = (r0: number, r1: number, n: number, h: number, list: THREE.Mesh[], k0: number) => { const g = jigStone(r0, r1, n, h); for (let k = 0; k < n; k++) { const m = new THREE.Mesh(g, blockM(k + k0)); m.rotation.y = (k / n) * TAU; list.push(m); G.add(m); } };
    ringOf(1.35, towerR(0), 12, 0.85, this.ringA, 0); ringOf(1.35, towerR(0.9), 10, 0.85, this.ringB, 1); ringOf(0.45, 1.33, 6, 0.85, this.ringC, 2);
    this.core = part((b) => { b.add(cyl(0.42, 0.42, 1.75, 20).translate(0, 0.87, 0), blockM(3), I); b.add(new THREE.BoxGeometry(0.3, 0.05, 0.3).translate(0, 1.77, 0), dark(), I); });
    for (let k = 0; k < 44; k++) { const m = new THREE.Mesh(flK, lam("flK", () => ({ color: "#000000", emissive: new THREE.Color("#5a1408") }))); m.layers.set(NOINK); m.add(flIn(flO, hot("FlO", "#ff5a08", 1.2), 0, 0.03), flIn(flY, hot("FlY", "#ffc22e", 1.3), -0.28, 0.06)); this.flames.push(m); G.add(m); }
    for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75 + 0.35 * hash(k, 4), 0), lam("rockM", () => ({ color: "#8d7f86" }))); this.chunks.push(m); G.add(m); }
    // two big stones in the yard: one with a dovetail, one with the matching cut
    const jag = (tab: boolean) => {
      const s = new THREE.Shape(), w = 0.62, h = 0.5;
      if (tab) { s.moveTo(-w, -h); s.lineTo(w * 0.2, -h); s.lineTo(w * 0.2, -0.14); s.lineTo(w * 0.85, -0.27); s.lineTo(w * 0.85, 0.27); s.lineTo(w * 0.2, 0.14); s.lineTo(w * 0.2, h); s.lineTo(-w, h); }
      else { s.moveTo(w * 0.22, -h); s.lineTo(w * 1.5, -h); s.lineTo(w * 1.5, h); s.lineTo(w * 0.22, h); s.lineTo(w * 0.22, 0.15); s.lineTo(w * 0.87, 0.28); s.lineTo(w * 0.87, -0.28); s.lineTo(w * 0.22, -0.15); }
      s.closePath();
      return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 1 }).translate(0, 0, -0.2), blockM(tab ? 0 : 1));
    };
    this.yardA = jag(true); this.yardB = jag(false); G.add(this.yardA, this.yardB);
    for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(boxGeo(V(-0.42, 0, -0.3), V(0.42, 0.4, 0.3)), lam("toyB" + k, () => ({ color: ["#d8503c", "#e8b03c", "#8a5ab8", "#5fa860", "#d88a3c"][k] }))); this.blocks.push(m); G.add(m); }
    const arc = new THREE.Shape(); arc.moveTo(-1.5, 0); arc.quadraticCurveTo(-0.7, 0.1, -0.35, 0.8); arc.quadraticCurveTo(0.0, 1.25, 0.42, 0.95); arc.quadraticCurveTo(0.1, 0.95, 0.12, 0.5); arc.quadraticCurveTo(0.15, 0.1, 0.5, 0); arc.closePath();
    this.roller = new THREE.Mesh(new THREE.ExtrudeGeometry(arc, { depth: 2.8, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.05, bevelSegments: 2 }).translate(0, 0, -1.4), lam("rollerM", () => ({ color: "#3f9ab8" })));
    this.foam = part((b) => { for (let k = 0; k < 15; k++) b.add(new THREE.IcosahedronGeometry(0.13 + 0.07 * r(), 2).translate(0.3 + 0.12 * r(), 0.95 + 0.12 * r(), -1.4 + k * 0.2), lam("puffW", () => ({ color: "#eaf2f6" })), I); for (let k = 0; k < 14; k++) b.add(new THREE.IcosahedronGeometry(0.1 + 0.06 * r(), 2).translate(0.55 + 0.2 * r(), 0.08, -1.4 + k * 0.21), lam("puffW", () => ({ color: "#eaf2f6" })), I); });
    this.foam.traverse((o) => o.layers.set(NOINK)); G.add(this.roller, this.foam);
    // the finished jigsaw: 4 x 4 pieces on a board, one of them being pulled
    const px = 0.33, cols = ["#6fb6dc", "#8cc8e6", "#f2c24a", "#e2604a", "#5fa860", "#3f8fb8", "#f7f1e2"], pieceG = (i: number, j: number) => {
      const t = 0.3 * px, n = 0.34 * px, s = new THREE.Shape(), sg = (a: number, b: number) => (hash(a * 7 + 1, b * 13 + 2) > 0.5 ? 1 : -1);
      const edge = (x0: number, y0: number, x1: number, y1: number, d: number) => { const ux = x1 - x0, uy = y1 - y0, nx = uy, ny = -ux, P = (u: number, v: number) => s.lineTo(x0 + ux * u + (nx * v) / px, y0 + uy * u + (ny * v) / px); if (d) { P(0.4, 0); P(0.32, d * t * 0.6); P(0.4, d * t); P(0.6, d * t); P(0.68, d * t * 0.6); P(0.6, 0); } s.lineTo(x1, y1); }; void n;
      s.moveTo(0, 0); edge(0, 0, px, 0, j ? sg(i, j) : 0); edge(px, 0, px, px, i < 3 ? sg(i + 20, j) : 0); edge(px, px, 0, px, j < 3 ? -sg(i, j + 1) : 0); edge(0, px, 0, 0, i ? -sg(i + 19, j) : 0);
      return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.004, bevelSegments: 1 }).translate(i * px - 2 * px, j * px, 0);
    };
    const colAt = (i: number, j: number) => cols[j === 0 ? 5 : i === 1 ? [5, 3, 6, 2][j] : j === 1 ? 4 : (i + j) % 2];
    this.board = part((b) => { b.add(boxGeo(V(-0.74, -0.06, -0.09), V(0.74, 1.4, -0.02)), woodM(), I); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (!(i === 2 && j === 2)) b.add(pieceG(i, j), lam("jp" + colAt(i, j), () => ({ color: colAt(i, j) })), I); });
    this.piece = part((b) => { b.add(pieceG(2, 2), lam("jpX", () => ({ color: "#f6f0de" })), I); }); G.add(this.board, this.piece);
    // the lifting frame over the old tower, and the ropes on the stump
    this.legs = part((b) => { for (const [x, z] of [[-4.6, 2.2], [4.6, 2.2], [0, -5]] as const) tube(b, [x, 0.6, z], [0, 21.5, 0], 0.16, woodM(), 8); b.add(new THREE.SphereGeometry(0.4, 14, 10).translate(0, 21.3, 0), iron(), I); tube(b, [0, 21.2, 0], [0, 18.5, 0], 0.06, lam("ropeM", () => ({ color: "#d8b888" })), 6); });
    this.ropes = part((b) => { const rp = lam("ropeM", () => ({ color: "#d8b888" })); for (const y of [4.4, 4.6]) b.add(new THREE.TorusGeometry(towerR(y) + 0.04, 0.06, 8, 40).rotateX(Math.PI / 2).translate(0, y, 0), rp, I); tube(b, [towerR(4.5) * 0.75, 4.5, 1.25], [2.55, 0.8, 4.0], 0.05, rp, 6); tube(b, [-towerR(4.5) * 0.75, 4.5, 1.25], [-2.55, 0.8, 4.0], 0.05, rp, 6); });
    this.sling = part((b) => {
      const rp = lam("ropeM", () => ({ color: "#d8b888" })), T = TOWER_H - SPLIT, R0 = towerR(SPLIT) + 0.14;
      for (const y of [0.35, 0.6]) b.add(new THREE.TorusGeometry(R0, 0.09, 8, 40).rotateX(Math.PI / 2).translate(0, y, 0), rp, I);
      for (let k = 0; k < 4; k++) { const a = ((k + 0.5) / 4) * TAU, x = Math.cos(a), z = Math.sin(a); tube(b, [x * R0, 0.45, z * R0], [x * 2.75, T + 0.3, z * 2.75], 0.07, rp, 8); tube(b, [x * 2.75, T + 0.3, z * 2.75], [0, T + 6, 0], 0.07, rp, 8); }
      b.add(new THREE.SphereGeometry(0.35, 14, 10).translate(0, T + 6, 0), iron(), I); tube(b, [0, T + 6, 0], [0, T + 22, 0], 0.1, iron(), 8);
    }); G.add(this.sling);
    G.add(this.sea.mesh, this.puffs.g, this.rain, this.low, this.up, this.upP, this.neu, this.one, this.two, this.char, this.ship, this.core, this.legs, this.ropes);
    const lg = new THREE.SphereGeometry(0.13, 8, 6).scale(1.5, 0.35, 0.8); for (let k = 0; k < 46; k++) { const m = new THREE.Mesh(lg, leafM(k)); this.leaves.push(m); G.add(m); }
    G.add(this.oakT, this.oakC, ...this.gulls);
    shadowAll(G); this.sea.mesh.castShadow = false; this.rain.castShadow = false;
    this.all = [this.oakT, this.oakC, ...this.gulls, ...this.leaves, this.rain, this.low, this.up, this.upP, this.neu, this.one, this.two, this.char, this.ship, this.core, this.legs, this.ropes, this.sling, this.yardA, this.yardB, this.roller, this.foam, this.board, this.piece, ...this.flames, ...this.chunks, ...this.ringA, ...this.ringB, ...this.ringC, ...this.blocks];
  }
  private put(o: THREE.Object3D, p: V3, s = 1, rz = 0) { o.visible = true; o.position.set(...p); o.scale.setScalar(s); o.rotation.z = rz; }
  /** a wave bursting against the tower or the rock: white water thrown up from around (x, z) */
  private burst(f: number, f0: number, n: number, up: number, at: V3, spread = 3.6, size = 0.55) {
    const t = (f - f0) / 30; if (t < 0 || t > 1.7) return; n = Math.round(n * 1.7); size *= 0.72;
    for (let i = 0; i < n; i++) {
      const a = hash(i, f0) * TAU, v = up * (0.45 + 0.75 * hash(i, f0 + 3)), y = v * t - 5.2 * t * t; if (y < -0.4) continue;
      const body = i % 5 < 2, d = spread * (0.75 + 0.4 * hash(i, f0 + 5)) + (0.6 + 2.2 * hash(i, 9)) * t, x = Math.cos(a) * d - 0.8 * t, z = Math.sin(a) * d, gr = Math.min(1, t * 8 + 0.3) * (1 - 0.45 * t);
      if (body) { const yb = y * 0.42; this.puffs.put([at[0] + x * 0.95, at[1] + yb, at[2] + z * 0.95], size * (0.75 + 0.75 * hash(i, 11)) * gr, "W", 0.92); }
      else { const vy = v - 10.4 * t, st = 1 + Math.min(1.3, Math.abs(vy) * 0.13); this.puffs.put([at[0] + x, at[1] + y, at[2] + z], size * (0.14 + 0.2 * hash(i, 11)) * gr, "W", st, 0.14 * Math.sign(-vy)); }
    }
  }
  /** Smeaton's tower on the rock, swaying by a */
  private tower(a = 0) { const b: V3 = A(ROCK, [0, ROCK_Y, 0]); this.put(this.low, b, 1, a); this.put(this.up, [b[0] - Math.sin(a) * SPLIT, b[1] + Math.cos(a) * SPLIT, b[2]], 1, a); }
  /** the oak leaning a little in a gale g, its leaves streaming away downwind */
  private oak(f: number, g: number) {
    const o: V3 = A(OAK, [OAKX, 0, 0]), a = g * (0.09 + 0.05 * Math.sin(f * 0.33) + 0.03 * Math.sin(f * 0.9)) + 0.008 * Math.sin(f * 0.07);
    this.put(this.oakT, o); this.put(this.oakC, A(o, [0, 4.4, 0]), 1, -a); this.oakC.scale.set(1 + g * 0.05, 1 - g * 0.03, 1);
    if (g > 0) this.leaves.forEach((m, k) => { const u = (f / 34 + hash(k, 1)) % 1; this.put(m, A(o, [-1 + 15 * u, 7.5 + 4 * (hash(k, 2) - 0.5) * 1.6 - 3.5 * u * u + 0.5 * Math.sin(f * 0.3 + k), 1 + 8 * hash(k, 3)]), 0.8 + 0.7 * hash(k, 4), f * 0.4 + k); });
  }
  update(id: number, p: PropPose) {
    const { f, t, crowd } = p, s = SHOTS[id - 1], G = ROCK, foot: V3 = A(ROCK, [0, ROCK_Y, 0]);
    for (const o of this.all) o.visible = false;
    this.puffs.begin();
    const sea = s.chop !== undefined; this.sea.mesh.visible = sea;
    if (sea) {
      this.sea.set(f, s.chop!, !!s.storm, s.light === "night", s.light === "golden");
      // a lace of foam where the sea meets the rocks
      for (let i = 0; i < 46; i++) { const a = (i / 46) * TAU, rr = 6.5 + 0.8 * Math.sin(i * 2.4), x = Math.cos(a) * rr, z = Math.sin(a) * rr * 0.92, k = 0.5 + 0.5 * Math.sin(t * 2.1 + i * 1.9); this.puffs.put([x, seaAt(x, z, f, s.chop!) + 0.05, z], 0.2 + 0.3 * k); }
      for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, x = ROCK2[0] + Math.cos(a) * 5.4, z = ROCK2[2] + Math.sin(a) * 5.0; this.puffs.put([x, seaAt(x, z, f, s.chop!) + 0.05, z], 0.2 + 0.25 * (0.5 + 0.5 * Math.sin(t * 2 + i))); }
    }
    if (s.storm) { // slanting rain in front of the lens
      this.rain.visible = true; const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.32)), c: V3 = sea ? [0, 0, 1] : A(OAK, [0, 0, 4]);
      for (let i = 0; i < 420; i++) { const y = 24 - ((hash(i, 2) * 26 + f * 1.1) % 26); m.compose(V(c[0] + (hash(i, 1) - 0.5) * 30 - y * 0.33, y, c[2] + (hash(i, 3) - 0.5) * 18), q, V(1, 1, 1)); this.rain.setMatrixAt(i, m); }
      this.rain.instanceMatrix.needsUpdate = true;
    }
    const ring = (list: THREE.Mesh[], y: number, show: (k: number) => number | null, hotK = -1) => list.forEach((m, k) => { const d = show(k); if (d === null) return; this.put(m, [G[0], y + d, G[2]]); m.material = hotK >= 0 ? blockHot() : blockM(k + (list === this.ringB ? 1 : 0)); });
    switch (crowd) {
      case "hook": {
        this.tower(0.004 * Math.sin(f * 0.5)); this.burst(f, 22, 90, 13, [-2.5, 1, 0]); this.burst(f, 26, 40, 9, [1, 1, 2]);
        const u = clamp01((f - W.gave + 2) / 12); this.put(this.chunks[0], [3.6 + 1.8 * u, 1.2 - 2.6 * u * u, 4.2 + 0.8 * u], 1, u * 2); this.put(this.chunks[1], [-3.4 - 1.4 * u, 1.0 - 2.6 * u * u, 4.4 + 0.8 * u], 0.8, -u * 2);
        this.burst(f, W.gave + 9, 18, 5, [5.4, 0, 5.2], 0.4, 0.35); this.burst(f, W.gave + 9, 18, 5, [-4.9, 0, 5.2], 0.4, 0.35); break;
      }
      case "reef": case "wreck": {
        const q = shipAt(f); this.put(this.ship, [q.x, 0.35 + 0.5 * seaAt(q.x, q.z, f, s.chop!) + (f >= W.smashing ? 0.7 * easeOut((f - W.smashing) / 10) : 0), q.z]); this.ship.rotation.set(q.roll, 0.08, q.pitch);
        if (crowd === "wreck") { this.burst(f, W.smashing, 50, 8, [-6.2, 0.4, 3.4], 0.8, 0.45);
          for (let k = 0; k < 4; k++) { const u = (f - W.smashing) / 30; if (u > 0) this.put(this.chunks[k], [-5.8 + (k - 1.5) * 1.6 * u, 1.0 + (4.6 + k * 0.4) * u - 6 * u * u, 4.4 + u * 1.4], 0.32, u * 7); } }
        break;
      }
      case "swept": { // the great wave rolls over the rock and the wooden tower goes with it
        const u = Math.max(0, (f - W.swept) / 30), gone = u > 0;
        this.put(this.one, [foot[0] + (gone ? 12 * u * u + 3 * u : 0), foot[1] - (gone ? 5.5 * u * u : 0), foot[2]], 1, gone ? -1.25 * Math.min(1.3, u * 1.1) : 0.02 * Math.sin(f * 0.7));
        this.burst(f, W.swept - 2, 120, 15, [-1, 1, 0], 3.2, 0.75); this.burst(f, W.swept + 8, 70, 10, [4, 1, 1], 3.6, 0.65); break;
      }
      case "burned": {
        const dn = smooth((f - W.burned - 2) / 14), on = smooth((f - 352) / 14);
        if (dn < 1) { this.put(this.two, [foot[0], foot[1] - 9.5 * dn, foot[2]]); this.two.scale.set(1, 1 - 0.4 * dn, 1); } if (dn > 0.3) this.put(this.char, foot);
        this.flames.forEach((m, k) => { // rows of tongues up the burning top half; a lower row stands in front of the one above
          const row = k % 6, i = Math.floor(k / 6), a = -0.15 + ((i + (row % 2) * 0.5) / 7) * (Math.PI + 0.3), hgt = (4.2 + 1.55 * row + 0.5 * hash(k, 2)) * (1 - 0.72 * dn), rr = 3.15 - (hgt / 11) * 1.5;
          const fl = 0.82 + 0.25 * Math.sin(t * 17 + k * 2.3), sc = on * (0.72 + 0.4 * hash(k, 4)) * (1 - 0.35 * dn); if (sc < 0.02) return;
          this.put(m, [foot[0] + Math.cos(a) * rr, foot[1] + hgt + 0.9 * sc * fl, foot[2] + Math.sin(a) * rr + 0.5 - 0.04 * row]); m.scale.set(sc * (k % 2 ? 1 : -1), sc * 1.15 * fl, 1); m.rotation.z = 0.1 * Math.sin(t * 11 + k); });
        for (let i = 0; i < 26; i++) { const age = (f / 60 + i / 26) % 1; this.puffs.put([0.8 * Math.sin(i * 3) - 5.5 * age, foot[1] + 12 * (1 - 0.6 * dn) + 8 * age, -0.6 + Math.cos(i)], on * (0.5 + 1.1 * Math.sin(Math.PI * Math.min(1, age + 0.15))), "G"); } break;
      }
      case "oak": this.oak(f, 1); break;
      case "navy": case "medal": this.put(this.ship, A(QUAY, [-3.4, -0.5 + 0.06 * Math.sin(f / 16), -9.5])); this.ship.rotation.set(0.02 * Math.sin(f / 14), 0.25, 0.015 * Math.sin(f / 18)); break;
      case "trunk": { this.oak(f, 0); // the tower rises beside the oak with the same outline
        const u = clamp01((f - W.tower + 3) / 16), k = Math.max(0.001, pop(u)); const b: V3 = A(OAK, [3.2, 0, 0]);
        this.put(this.low, b, 1); this.low.scale.set(0.3 + 0.7 * k, k, 0.3 + 0.7 * k); this.put(this.upP, [b[0], b[1] + SPLIT * k, b[2]]); this.upP.scale.set(0.3 + 0.7 * k, k, 0.3 + 0.7 * k);
        const w = 1 + 0.1 * Math.sin(Math.PI * clamp01((f - W.wide + 2) / 14)); this.low.scale.x *= w; this.low.scale.z *= w; if (u <= 0) this.low.visible = this.upP.visible = false; break;
      }
      case "yard": { const u = smooth((f - W.jigsaw + 4) / 12); this.put(this.yardA, A(YARD, [-0.1 - 0.4 * (1 - u), 1.12, 0.15]), 0.56); this.put(this.yardB, A(YARD, [-0.1 + 0.24 * (1 - u), 1.12, 0.15]), 0.56); break; }
      case "lock": {
        ring(this.ringA, foot[1], (k) => 0); ring(this.ringC, foot[1], () => 0); this.put(this.core, foot);
        ring(this.ringB, foot[1] + 0.87, (k) => { const i = (k + 7) % 10, f0 = i === 9 ? W.locked - 1 : 716 + i * 5; const u = clamp01((f - f0 + 9) / 9); return u <= 0 ? null : 3.2 * (1 - u * u); }); break;
      }
      case "stood": { this.tower(0.006 * Math.sin(f * 0.6)); this.burst(f, 1057, 110, 14, [-2.4, 1, 0]); this.burst(f, 1087, 120, 16, [-2.2, 1, 1]); this.burst(f, 1112, 60, 9, [2, 1, 2.5]); break; }
      case "didnt": {
        this.tower(); this.chunks.forEach((m, k) => { const u = clamp01((f - W.didnt + 1 - k * 2) / 13); this.put(m, [-3.2 + k * 1.7 + 0.3 * u, 1.15 - 2.6 * u * u, 5.0 + 1.0 * u + (k % 2) * 0.3], 1.05, u * 1.8); });
        for (let k = 0; k < 4; k++) this.burst(f, W.didnt + 9 + k * 2, 16, 5.5, [-3 + k * 1.9, 0, 6.2], 0.3, 0.36); break;
      }
      case "stack": { // four blocks; the wave pushes one out and the rest come down
        const roll = clamp01((f - 1228) / 38), gone = (f - W.push - 4) / 30, x = -3.6 + 3.1 * smooth(roll) - (gone > 0 ? Math.min(1.6, gone * 2) : 0), h = gone > 0 ? Math.max(0.15, 1 - gone * 1.3) : 0.75 + 0.35 * roll;
        if (f > 1226) { this.put(this.roller, A(BEACH, [x, 0, 0])); this.roller.scale.set(1, h, 1); this.put(this.foam, A(BEACH, [x, 0, 0])); this.foam.scale.set(1, h, 1); }
        this.blocks.forEach((m, k) => {
          const born = clamp01((f - 1186 - k * 8) / 8); if (born <= 0) return;
          let px = 0.25 + 0.04 * Math.sin(k * 5), y = 0.02 + k * 0.41 + 1.4 * (1 - born) ** 2, a = 0;
          if (gone > 0) { if (k === 1) { px += Math.min(0.62, 4.2 * gone); y = Math.max(0.02, y - 3 * gone * gone * 3); a = -Math.min(1.57, gone * 4); } else if (k > 1) { const g = Math.max(0, gone - 0.1), lim = 0.02 + (k - 2) * 0.12; y = Math.max(lim, y - 6 * g * g); px += (k % 2 ? -1 : 1) * Math.min(0.1 + 0.14 * k, 1.2 * g); a = (k % 2 ? 1 : -1) * Math.min(0.5 + 0.35 * k, g * 3); } }
          this.put(m, A(BEACH, [px, y, 0.1]), 1, a);
        });
        this.burst(f, W.push + 3, 46, 5.5, A(BEACH, [-0.2, 0.3, 0]), 0.5, 0.2); break;
      }
      case "jigsaw": { const tug = f >= W.pulling - 2 ? Math.max(0, Math.sin((f - W.pulling) * 0.42)) : 0; this.put(this.board, A(PLAY, [0, 0.82, -0.55])); this.put(this.piece, A(PLAY, [0, 0.82, -0.55 + 0.03 * tug])); this.board.rotation.x = -0.12 + 0.07 * tug; this.piece.rotation.x = this.board.rotation.x; break; }
      case "course": { // one course from above: the sea leans on one stone and the whole ring answers
        const hit = f >= W.sea2 - 2 ? 1 : 0, all = f >= W.them2 - 3, dy = all ? 0.07 * Math.abs(Math.sin((f - W.them2) * 0.5)) * Math.exp(-(f - W.them2) / 10) : 0;
        ring(this.ringA, foot[1], () => 0); ring(this.ringB, foot[1] + 0.87, () => dy); ring(this.ringC, foot[1], () => 0); this.put(this.core, foot);
        this.ringB.forEach((m, k) => { const near = k === 4; if ((near && f >= W.move - 2) || (hit && all)) m.material = blockHot(); }); if (hit) this.burst(f, W.sea2, 60, 6.5, [-4.2, 1.2, 0.6], 0.9, 0.4); break;
      }
      case "wore": {
        this.tower(); for (const f0 of [1506, 1546, 1576]) this.burst(f, f0, 60, 8, [-3, 0.6, 2.4], 2.6, 0.45);
        this.chunks.forEach((m, k) => { const u = clamp01((f - W.wore - k * 9) / 14); this.put(m, [-4.2 + k * 1.9 - 0.6 * u, 0.9 - 2.6 * u * u, 4.8 + 0.9 * u], 1.0, u * 2); }); break;
      }
      case "shake": { this.tower(swayAt(f)); this.burst(f, 1630, 150, 17, [-2.2, 1, 0.5], 2.6, 0.7); break; }
      case "built": {
        const g = clamp01((f - W.built) / 26), off = smooth((f - W.took) / 30); this.put(this.low, foot); this.put(this.up, [foot[0] + 0.05 * Math.sin(f * 0.2) * off, foot[1] + SPLIT + 2.6 * off, foot[2]]); if (f > W.took - 16) { this.put(this.legs, [0, 0, 0]); this.legs.position.y = 2.2 * off; }
        this.put(this.neu, A(ROCK2, [0, 1.2, 0])); this.neu.scale.set(1, Math.max(0.02, pop(g)), 1); break;
      }
      case "hoe": { const u = clamp01((f - W.top + 4) / (W.land - W.top)), h = 5.5 * (1 - u * u), sq = f > W.land ? 0.07 * Math.sin((f - W.land) * 0.8) * Math.exp(-(f - W.land) / 5) : 0; this.put(this.up, A(HOE, [0, 1.15 + h, 0])); this.up.scale.set(1 + sq, 1 - sq, 1 + sq); this.put(this.sling, A(HOE, [0, 1.15 + h, 0])); break; }
      case "stump": { const pull = f < W.gave2 - 2 ? 0.006 * Math.sin(f * 1.4) : 0; this.put(this.low, foot, 1, pull); if (f < W.gave2 + 4) this.put(this.ropes, foot, 1, pull); this.put(this.neu, A(ROCK2, [0, 1.2, 0])); break; }
      case "ending": { this.put(this.low, foot); this.put(this.neu, A(ROCK2, [0, 1.2, 0])); this.gulls.forEach((m, k) => { const hop = k === 1 && f > W.refusing ? 0.16 * Math.abs(Math.sin((f - W.refusing) * 0.35)) * Math.exp(-(f - W.refusing) / 16) : 0; this.put(m, A(foot, [[-0.95, 0.1, 1.0][k], SPLIT + hop, [0.3, 0.75, 0.1][k]]), 0.95); m.rotation.y = [0.2, Math.PI - 0.3, 0.4][k]; }); break; }
      default: break;
    }
  }
}
export type { V3 };
