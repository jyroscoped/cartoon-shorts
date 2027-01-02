// The things that move in "She Solved Napoleon's Dancing Sand": the brass plate on its stand (and a giant one that really bends), the
// sand on it, the violin bow, the paper towers, candles and hearth, the skipping rope and the prize.
// update(p) is a pure function of shot id + frame.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "../../engine/build";
import { ctex, rep, planksHD } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { W, SHOTS, HALL, STUDY, YARD, MAC, EXAM, PX, PZ, PY, PR, MY, MR, CUT3, sandAt, ropeAt, dimAt, PropPose, V3, smooth, clamp01 } from "./story";
import { glowPlane } from "./setlib";

const UP = V(0, 1, 0), TAU = Math.PI * 2;
export const col = (key: string, c: string, ds = false) => lam(key, () => ({ color: c, side: ds ? THREE.DoubleSide : THREE.FrontSide }));
export const plank = (c: string) => lam("pl" + c, () => ({ map: rep(planksHD(), 0.5, 0.5), color: c }));
export const rod = (b: Batch, p0: V3, p1: V3, r: number, mat: THREE.Material, m?: THREE.Matrix4, n = 10) => {
  const a = V(...p0), d = V(...p1).sub(a), len = d.length();
  b.add(new THREE.CylinderGeometry(r, r, len, n, 1).translate(0, len / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())).translate(a.x, a.y, a.z), mat, m);
};
export const build = (f: (b: Batch) => void, shadow = true) => { const b = new Batch(), g = new THREE.Group(); f(b); b.build(g, shadow); return g; };
export const bx = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mt: THREE.Material, m?: THREE.Matrix4) => b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), 0, true), mt, m);
export const hashN = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

/** brushed sheet metal, painted */
export const metalTex = () => ctex("sheetMetal", 1024, 1024, (g, r) => {
  g.fillStyle = "#d3dbe0"; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 260; k++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.16)" : "rgba(90,110,130,0.13)"; g.fillRect(r() * 1024 - 200, r() * 1024, 200 + r() * 500, 2 + r() * 7); }
  for (let k = 0; k < 34; k++) { g.strokeStyle = r() < 0.5 ? "rgba(255,255,255,0.35)" : "rgba(110,130,150,0.22)"; g.lineWidth = 5 + r() * 16; const x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60 + r() * 160, y - 90 - r() * 60); g.stroke(); }
});
export const metalM = (c = "#dfe6ea", ds = true) => lam("metal" + c + ds, () => ({ color: c, side: ds ? THREE.DoubleSide : THREE.FrontSide }));



// ---------------- the plate's figures: k = lines through the centre, ring = a still circle too ----------------
const FIG: { k: number; ring: number; rot: number }[] = [{ k: 0, ring: 0, rot: 0 }, { k: 3, ring: 0, rot: Math.PI / 6 }, { k: 5, ring: 0.58, rot: Math.PI / 10 }];
const N = 2600;
const GR = Array.from({ length: N }, (_, i) => { const r = 0.95 * Math.sqrt(hashN(i + 0.5)), th = TAU * hashN(i * 1.7 + 9.1); return { r, th, a: hashN(i * 2.3 + 4), b: hashN(i * 3.1 + 7) }; });
/** where grain i rests on figure g (unit disc): the nearest still line */
const TARGET = FIG.map((g) => GR.map(({ r, th, a, b }): [number, number] => {
  if (!g.k) return [r * Math.cos(th), r * Math.sin(th)];
  const st = Math.PI / g.k, ray = Math.round((th - g.rot) / st) * st + g.rot, dR = r * Math.abs(Math.sin(th - ray)), w = (a + b - 1) * 0.045;
  if (g.ring && Math.abs(r - g.ring) < dR) return [(g.ring + w) * Math.cos(th), (g.ring + w) * Math.sin(th)];
  const q = Math.max(0.03, r * Math.cos(th - ray)); return [q * Math.cos(ray) - w * Math.sin(ray), q * Math.sin(ray) + w * Math.cos(ray)];
}));
/** how hard the plate moves at (x, z) of the unit disc for figure g: 0 on its still lines */
const amp = (g: { k: number; ring: number; rot: number }, x: number, z: number) => { const r = Math.hypot(x, z); return Math.sin(g.k * (Math.atan2(z, x) - g.rot)) * r ** 1.3 * (g.ring ? (r - g.ring) * 2.2 : 1); };
const SANDC = ["#ffe6a8", "#ffd884", "#fff0c8"].map((c) => new THREE.Color(c));
const METAL = () => lam("plateM", () => ({ map: rep(metalTex(), 0.6, 0.6), color: "#6580a4", side: THREE.DoubleSide }));

const buildStand = (b: Batch) => { const br = col("brassK", "#e0a83a"), d = plank("#a8683c"); b.add(new THREE.CylinderGeometry(PR, PR, 0.022, 72).translate(0, PY - 0.012, 0), METAL()); b.add(new THREE.TorusGeometry(PR, 0.012, 8, 72).rotateX(Math.PI / 2).translate(0, PY - 0.012, 0), br); b.add(new THREE.CylinderGeometry(0.03, 0.045, PY - 0.2, 16).translate(0, (PY + 0.14) / 2, 0), br); b.add(new THREE.SphereGeometry(0.03, 14, 10).translate(0, PY + 0.008, 0), br);
  b.add(new THREE.SphereGeometry(0.075, 16, 12).translate(0, 0.5, 0), br); for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.5; rod(b, [0, 0.32, 0], [0.36 * Math.cos(a), 0.03, 0.36 * Math.sin(a)], 0.03, d); b.add(new THREE.SphereGeometry(0.045, 12, 8).translate(0.36 * Math.cos(a), 0.045, 0.36 * Math.sin(a)), br); } };
/** the bow: frog (the hand's end) at the top, tip down */
const buildBow = (b: Batch) => { const w = plank("#a8502e"), k = col("bowK", "#2e2a36"); rod(b, [0.07, 0.62, 0], [0.085, 0.1, 0], 0.014, w); rod(b, [0.085, 0.1, 0], [0.06, -0.62, 0], 0.012, w); bx(b, 0.0, 0.5, -0.02, 0.09, 0.62, 0.02, k); bx(b, -0.01, -0.64, -0.015, 0.07, -0.58, 0.015, k); bx(b, -0.008, -0.6, -0.022, 0.006, 0.52, 0.022, col("bowH", "#fbf6ea")); b.add(new THREE.SphereGeometry(0.022, 10, 8).translate(0.07, 0.64, 0), col("brassK", "#e0a83a")); };
const buildCup = (b: Batch) => { const w = col("podW", "#f4ead2"); b.add(new THREE.CylinderGeometry(0.3, 0.36, 0.95, 24).translate(0, 0.475, 0), w); b.add(new THREE.CylinderGeometry(0.38, 0.38, 0.07, 24).translate(0, 0.98, 0), w); b.add(new THREE.CylinderGeometry(0.4, 0.42, 0.1, 24).translate(0, 0.05, 0), w); bx(b, -0.26, 1.01, -0.22, 0.26, 1.13, 0.22, col("cushR", "#c0353a")); };
const PAPER = () => lam("paperE", () => ({ map: ctex("paperEdge", 64, 256, (g, r) => { g.fillStyle = "#fbf3dc"; g.fillRect(0, 0, 64, 256); for (let y = 0; y < 256; y += 7) { g.fillStyle = r() < 0.5 ? "rgba(150,120,90,0.35)" : "rgba(190,160,120,0.3)"; g.fillRect(0, y, 64, 2); } }) }));

/** the paper towers: place, height when finished, frame range in which they grow */
const TOWERS: [number, number, number, number, number][] = [[-1.25, 0.55, 0.62, 1058, 1098], [-0.72, 0.28, 0.34, 1066, 1100], [0.86, 0.35, 0.42, 1062, 1096], [1.4, 0.6, 0.78, 1070, 1100], [-1.55, 0.2, 1.15, 1120, 1142], [1.12, 0.2, 1.0, 1122, 1144], [-1.0, 0.15, 0.9, 1121, 1140], [1.62, 0.15, 1.3, 1124, 1146]];

export class Hero {
  group = new THREE.Group();
  private stand = build(buildStand); private bow = build(buildBow); private grains: THREE.InstancedMesh; private giant: THREE.Mesh; private gpos: Float32Array; private gstand: THREE.Group; private rim: THREE.Mesh;
  private towers: THREE.Group[] = []; private ropes: THREE.Mesh[] = []; private cup: THREE.Group; private candles: THREE.Group; private m4 = new THREE.Matrix4(); private still: THREE.Mesh[] = [];
  constructor() {
    const G = this.group; this.stand.position.set(HALL[0] + PX, 0, PZ); G.add(this.stand, this.bow);
    this.grains = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#ffffff" }), N); for (let i = 0; i < N; i++) this.grains.setColorAt(i, SANDC[i % 3]); this.grains.frustumCulled = false; this.grains.layers.set(NOINK); G.add(this.grains);
    // the giant plate: a polar grid bent every frame
    const g = new THREE.CircleGeometry(MR, 120); void g; const R = 22, A = 120, idx: number[] = []; this.gpos = new Float32Array((R + 1) * (A + 1) * 3); const uv = new Float32Array((R + 1) * (A + 1) * 2); for (let i = 0; i <= R; i++) for (let j = 0; j <= A; j++) { const n = i * (A + 1) + j, r = (i / R) * MR, t = (j / A) * TAU; uv[2 * n] = (r * Math.cos(t)) / 4; uv[2 * n + 1] = (r * Math.sin(t)) / 4; if (i < R && j < A) idx.push(n, n + 1, n + A + 1, n + 1, n + A + 2, n + A + 1); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.BufferAttribute(this.gpos, 3)); bg.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); bg.setIndex(idx); this.giant = new THREE.Mesh(bg, METAL()); this.giant.frustumCulled = false; this.giant.castShadow = true; this.giant.receiveShadow = true; G.add(this.giant);
    this.rim = new THREE.Mesh(new THREE.BufferGeometry(), col("brassK", "#e0a83a")); this.rim.frustumCulled = false; G.add(this.rim);
    this.gstand = build((b) => { const br = col("brassK", "#e0a83a"); b.add(new THREE.CylinderGeometry(0.16, 0.26, MY, 24).translate(0, MY / 2 - 0.02, 0), br); b.add(new THREE.CylinderGeometry(0.9, 1.0, 0.16, 36).translate(0, 0.08, 0), plank("#a8683c")); b.add(new THREE.SphereGeometry(0.13, 20, 12).translate(0, MY + 0.02, 0), br); }); this.gstand.position.set(...MAC); G.add(this.gstand);
    for (const [x, z, h] of TOWERS) { const t = build((b) => { const p = PAPER(); for (let y = 0, k = 0; y < h; y += 0.11, k++) { const q = boxGeo(V(-0.19, 0, -0.14), V(0.19, 0.105, 0.14), 0, true).rotateY(0.35 * (hashN(k + x * 7) - 0.5)).translate(0.03 * (hashN(k + 3 + z) - 0.5), y, 0); b.add(q, p); } }); t.position.set(STUDY[0] + x, 1.04, z); G.add(t); this.towers.push(t); }
    for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.BufferGeometry(), k ? new THREE.MeshBasicMaterial({ color: "#d8452f", transparent: true, opacity: 0.3 - 0.1 * k, depthWrite: false }) : col("ropeR", "#d8452f")); m.frustumCulled = false; if (k) m.layers.set(NOINK); else m.castShadow = true; G.add(m); this.ropes.push(m); }
    for (const s of [0, 1]) { const q = glowPlane(G, [0, 0, 0], 1, 1, false, 0.9, 0); void s; this.still.push(q); }
    this.cup = build(buildCup); this.cup.position.set(EXAM[0] + 0.62, 0, 0.5); G.add(this.cup);
    this.candles = build((b) => { for (const [x, z, h] of [[-0.62, 0.75, 0.24], [0.66, 0.7, 0.3], [0.86, 0.5, 0.2]]) { b.add(new THREE.CylinderGeometry(0.035, 0.038, h, 14).translate(x, 1.06 + h / 2, z), col("wax", "#fbf3dc")); b.add(new THREE.CylinderGeometry(0.1, 0.07, 0.03, 18).translate(x, 1.06, z), col("brassK", "#e0a83a")); } }); this.candles.position.set(...STUDY); G.add(this.candles);
  }
  update(p: PropPose) {
    const { id, f } = p, c = SHOTS[id - 1].crowd, on = (...q: string[]) => q.includes(c);
    const sd = sandAt(id, f), small = sd.on && !sd.big; this.stand.visible = small;
    this.bow.visible = on("bow") && f >= W.plate - 2 || on("star", "chladni") || (on("higher") && f < W.star2 + 10); const osc = (on("bow") && f < W.strokes) || on("chladni") ? 0 : 0.24 * Math.sin((f - W.strokes) * (on("higher") ? 0.5 : 0.26)); this.bow.position.set(HALL[0] + PX + PR + 0.03, on("chladni") ? -9 : PY + 0.12 + osc, PZ - 0.04); void CUT3;
    // ---- sand ----
    this.grains.visible = sd.on; this.giant.visible = this.gstand.visible = this.rim.visible = sd.on && sd.big;
    const g = FIG[sd.to || (c === "every" ? 1 : 0)], R = sd.big ? MR : PR, O: V3 = sd.big ? [MAC[0], MY, MAC[2]] : [HALL[0] + PX, PY, PZ], A = sd.big ? 0.2 * sd.vib : 0, wv = Math.sin(f * 0.95), gs = sd.big ? 0.021 : 0.0078;
    if (sd.on) { for (let i = 0; i < N; i++) { const q = GR[i], a = TARGET[sd.from][i], b = TARGET[sd.to][i], u = sd.from === sd.to ? 1 : smooth(sd.u * 1.5 - 0.5 * q.a), x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, m = Math.min(1, Math.abs(amp(g.k ? g : FIG[1], x, z)) * 1.3), hop = sd.vib * (sd.big ? 0.34 : 0.055) * (0.15 + m) * Math.abs(Math.sin(f * (0.5 + 0.35 * q.b) + i)) * (sd.to && u > 0.98 ? 0.08 : 1);
      let y = O[1] + gs * 0.7 + hop + (A ? A * amp(g, x, z) * wv : 0), px = x, pz = z, s = gs * (0.8 + 0.5 * q.b); if (sd.pour < 1) { const v = sd.pour * 1.35 - q.a; if (v <= 0) s = 0; else if (v < 0.35) { const k = v / 0.35; y += 0.62 * (1 - k * k); px = x * (0.25 + 0.75 * k); pz = z * (0.25 + 0.75 * k); } }
      this.m4.makeScale(s, s * 0.85, s).setPosition(O[0] + px * R, y, O[2] + pz * R); this.grains.setMatrixAt(i, this.m4); } this.grains.instanceMatrix.needsUpdate = true; }
    if (sd.on && sd.big) { const Q = 22, B = 120, pos = this.gpos, rimP: THREE.Vector3[] = []; for (let i = 0; i <= Q; i++) for (let j = 0; j <= B; j++) { const n = 3 * (i * (B + 1) + j), r = i / Q, t = (j / B) * TAU, x = r * Math.cos(t), z = r * Math.sin(t), y = MY + A * amp(g, x, z) * wv; pos[n] = MAC[0] + x * MR; pos[n + 1] = y; pos[n + 2] = MAC[2] + z * MR; if (i === Q && j < B && j % 2 === 0) rimP.push(V(pos[n], y, pos[n + 2])); } const bg = this.giant.geometry; bg.attributes.position.needsUpdate = true; bg.computeVertexNormals(); const nn = bg.attributes.normal; if (nn.getY(300) < 0) for (let k = 0; k < nn.count; k++) nn.setXYZ(k, -nn.getX(k), -nn.getY(k), -nn.getZ(k)); nn.needsUpdate = true; this.rim.geometry.dispose(); this.rim.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimP, true), 120, 0.045, 8, true); }
    // ---- the study ----
    const pg = on("pages", "wrong", "won", "tries"); this.towers.forEach((t, k) => { const [, , h, a, b] = TOWERS[k], u = on("won", "tries") ? (k < 4 ? 1 : 0) : clamp01((f - a) / (b - a)); t.visible = pg && u > 0.02; t.scale.y = Math.max(0.02, Math.ceil(u * (h / 0.11)) / (h / 0.11)); });
    this.candles.visible = on("parents") || (on("took") && f < W.candles) || (on("quilts") && f >= W.lit - 3); void dimAt;
    // ---- the rope ----
    const rp = on("rope"), e = ropeAt(f); this.ropes.forEach((m, k) => { m.visible = rp && (k === 0 || f > W.fast); if (!m.visible) return; const ph = e.ph - 0.34 * k, pts: THREE.Vector3[] = []; for (let i = 0; i <= 44; i++) { const s = i / 44, a = 0.98 * e.one * Math.sin(Math.PI * s) + 0.56 * e.two * Math.sin(TAU * s), sag = 0.1 * Math.sin(Math.PI * s) * e.one; pts.push(V(YARD[0] - 1.08 + 2.16 * s, 0.84 - sag + a * Math.cos(ph), 0.05 + 0.55 * a * Math.sin(ph))); } m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, k ? 0.02 : 0.026, 8); });
    const st = rp ? smooth((f - W.still + 3) / 8) : 0; this.still.forEach((q, k) => { q.visible = st > 0.02; q.position.set(YARD[0], 0.84, 0.12 + 0.05 * k); q.scale.setScalar(st * (k ? 0.24 : 0.42 + 0.08 * Math.sin(f * 0.3))); });
    this.cup.visible = on("lucky", "alone");
  }
}
