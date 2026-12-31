// The Niagara gorge of 1859 for "Breakfast on a Tightrope": strata cliffs, the falls that close it (the wide Horseshoe,
// an island, the smaller straight falls), the upper and the lower river, mist, scree, trees on the rims, a white wooden
// hotel and cottages. Our own storybook version, not a scale model. Moving water: tick(t, gold).
import * as THREE from "three";
import { Batch, V, lam, quad, tri, Kit, Ray, setSight, inTheWay, prop } from "../../engine/build";
import { ctex, rng, rep, grassHD, stoneHD, roofHD, facadeHD } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { LOW, EDGE, TOP, A, B, OV, V3 } from "./story";
import { TAU, at, box, wood, woodD, iron, vnoise, hash, crate, barrel } from "./setlib";

const col = (key: string, c: string, ds = false) => lam(key, () => ({ color: c, side: ds ? THREE.DoubleSide : THREE.FrontSide }));
const I = new THREE.Matrix4();

// ---------------- textures ----------------
/** layered dolomite and shale: bands of uneven height, broken wavy seams, joints */
export const strataTex = () => ctex("blondinStrata", 1024, 1024, (g, r) => {
  g.fillStyle = "#b9ab95"; g.fillRect(0, 0, 1024, 1024);
  const cols = ["#cabba2", "#a99a86", "#bfae94", "#98897a", "#d3c5ac", "#b09e86"];
  let y = 0;
  while (y < 1024) {
    const h = 26 + r() * 70; g.fillStyle = cols[Math.floor(r() * 6)]; g.globalAlpha = 0.85; g.fillRect(0, y, 1024, h); g.globalAlpha = 1;
    g.fillStyle = "rgba(255,246,226,0.22)"; g.fillRect(0, y, 1024, 5);
    let x = 0; g.strokeStyle = "rgba(66,52,56,0.6)"; g.lineCap = "round";
    while (x < 1024) { const L = 60 + r() * 220, w0 = (r() - 0.5) * 8; g.lineWidth = 3 + r() * 4; g.beginPath(); g.moveTo(x, y + h + w0); g.quadraticCurveTo(x + L / 2, y + h + (r() - 0.5) * 12, x + L, y + h + (r() - 0.5) * 8); g.stroke(); x += L + 10 + r() * 50; }
    for (let k = 0; k < 7; k++) { const jx = r() * 1024; g.lineWidth = 2.5; g.beginPath(); g.moveTo(jx, y + 3); g.lineTo(jx + (r() - 0.5) * 8, y + h * (0.4 + 0.6 * r())); g.stroke(); }
    y += h;
  }
  for (let k = 0; k < 300; k++) { g.fillStyle = r() < 0.5 ? "rgba(255,248,232,0.10)" : "rgba(70,56,60,0.10)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 8 + r() * 44, 4 + r() * 14, 0, 0, TAU); g.fill(); }
});
const boulderTex = () => ctex("blondinBoulder", 256, 256, (g, r) => {
  g.fillStyle = "#b8ab98"; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 160; k++) { g.fillStyle = ["#c9bca6", "#a3957f", "#b3a58f", "#d2c6b0", "#968873"][k % 5]; g.globalAlpha = 0.5; g.beginPath(); g.ellipse(r() * 256, r() * 256, 6 + r() * 20, 5 + r() * 14, r() * 3, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
});
const riverTex = (key: string, a: string, b: string, n: number) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = a; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 26; k++) { g.fillStyle = b; g.globalAlpha = 0.35; for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { const x = (k * 197) % 512, y = (k * 331) % 512; g.beginPath(); g.ellipse(x + ox, y + oy, 40 + (k % 5) * 12, 70 + (k % 7) * 14, 0, 0, TAU); g.fill(); } }
  g.globalAlpha = 1; g.lineCap = "round";
  for (let k = 0; k < n; k++) {
    const x = r() * 512, y = r() * 512, w = 14 + r() * r() * 90;
    g.strokeStyle = r() < 0.6 ? "rgba(255,255,255,0.6)" : "rgba(16,60,84,0.35)"; g.lineWidth = 3 + r() * 3;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y + w / 2, x, y + w); g.stroke();
  }
});
const fallTex = () => ctex("blondinFall", 256, 512, (g, r) => {
  g.fillStyle = "#b4dcec"; g.fillRect(0, 0, 256, 512); g.lineCap = "round";
  for (let k = 0; k < 130; k++) {
    const x = r() * 256, w = 4 + r() * 11, y = r() * 512, h = 90 + r() * 240, c = r() < 0.66 ? "255,255,255" : "126,190,216", a = 0.5 + r() * 0.5;
    for (const dy of [0, -512]) for (const dx of [-256, 0, 256]) {
      const gr = g.createLinearGradient(0, y + dy, 0, y + dy + h); gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(0.25, `rgba(${c},${a})`); gr.addColorStop(0.8, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
      g.strokeStyle = gr; g.lineWidth = w; g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx, y + dy + h); g.stroke();
    }
  }
});
const puffTex = () => ctex("mistPuffB", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.5, "rgba(246,251,254,0.42)"); gr.addColorStop(1, "rgba(246,251,254,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const wrap = (t: THREE.Texture) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
const worldUV = (geo: THREE.BufferGeometry, k: number) => {
  const p = geo.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * k; uv[i * 2 + 1] = -p.getZ(i) * k; }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geo;
};
const flat = (x0: number, x1: number, z0: number, z1: number, y: number) => new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2);

const rockM = () => lam("gorgeRock", () => ({ map: wrap(strataTex()), color: "#ffffff" }));
const boulderM = (k: number) => lam("bould" + (k % 3), () => ({ map: boulderTex(), color: ["#f2e8d6", "#dccfba", "#fff6e4"][k % 3] }));
const boulder = (r: number, seed: number) => {
  const g = new THREE.DodecahedronGeometry(r, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 0.78 + 0.4 * hash(Math.round(p.getX(i) * 97) + seed * 3.1, Math.round(p.getY(i) * 89) + Math.round(p.getZ(i) * 83) * 1.37); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.8, p.getZ(i) * k); }
  g.computeVertexNormals(); return g;
};

/** the brink, left to right: the Horseshoe's arc, the island, the straight falls */
export const BRINK: [number, number][] = [
  ...Array.from({ length: 25 }, (_, k): [number, number] => { const u = k / 24; return [-60 + 74 * u, -100 - 24 * Math.sin(Math.PI * u) ** 0.75]; }),
  ...Array.from({ length: 9 }, (_, k): [number, number] => [26 + (34 * k) / 8, -94 + 1.4 * Math.sin(k * 2.1)]),
];

/** a cliff face along a polyline (normal to its left-hand... front) with ledges and noise */
const cliff = (b: Batch, pts: [number, number][], out: number, y1 = 0.02, y0 = LOW - 2, step = 2) => {
  const P: [number, number, number][] = []; let L = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], d = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(d / step));
    for (let k = 0; k < n + (i + 2 === pts.length ? 1 : 0); k++) P.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n, L + (d * k) / n]);
    L += d;
  }
  const ny = 15, g = new THREE.BufferGeometry(), pos: number[] = [], uv: number[] = [], idx: number[] = [];
  P.forEach(([x, z, s], i) => {
    const q = P[Math.min(P.length - 1, i + 1)], p = P[Math.max(0, i - 1)], tx = q[0] - p[0], tz = q[1] - p[1], tl = Math.hypot(tx, tz) || 1, nx = (-tz / tl) * out, nz = (tx / tl) * out;
    for (let j = 0; j <= ny; j++) {
      const v = j / ny, y = y1 + (y0 - y1) * v, led = 1.1 * (Math.floor(v * 7) % 2) + 5 * v * v, no = j === 0 ? 0 : 2.6 * (vnoise(s * 0.11, y * 0.12) - 0.4) + 1.3 * (vnoise(s * 0.4, y * 0.3) - 0.5) + led;
      pos.push(x + nx * no, y, z + nz * no); uv.push(s / 26, y / 26);
    }
  });
  for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < ny; j++) { const a = i * (ny + 1) + j, c = a + ny + 1; if (out > 0) idx.push(a, a + 1, c, c, a + 1, c + 1); else idx.push(a, c, a + 1, c, c + 1, a + 1); }
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  b.add(g, lam("gorgeRockDS", () => ({ map: wrap(strataTex()), side: THREE.DoubleSide })), I);
};

/** a white wooden house or hotel: painted front, side walls, a gabled roof, a veranda */
const house = (b: Batch, x: number, z: number, yaw: number, w: number, h: number, d: number, wall: string, shutter: string, roof: string, veranda = true) => {
  const R = Math.max(w, d) / 2 + 2; if (inTheWay(x - R, x + R, 0, h + 4, z - R, z + R)) return;
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z), hw = w / 2, hd = d / 2, rh = d * 0.36;
  const front = lam(`hf${wall}${w}${h}`, () => ({ map: facadeHD(`hf${wall}${w}${h}`, w, h, { wall, shutter, door: true }) })), side = lam(`hs${wall}${d}${h}`, () => ({ map: facadeHD(`hs${wall}${d}${h}`, d, h, { wall, shutter }) }));
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, h, hd), V(-hw, h, hd)), front, m); b.add(quad(V(hw, 0, -hd), V(-hw, 0, -hd), V(-hw, h, -hd), V(hw, h, -hd)), front, m);
  b.add(quad(V(hw, 0, hd), V(hw, 0, -hd), V(hw, h, -hd), V(hw, h, hd)), side, m); b.add(quad(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, h, hd), V(-hw, h, -hd)), side, m);
  const gm = col("gable" + wall, wall), rf = lam("rf" + roof, () => ({ map: rep(roofHD(roof), 1, 1), side: THREE.DoubleSide })), e = 0.5, trim = col("houseTrim", "#fbf5e6");
  b.add(tri(V(hw, h, hd), V(hw, h, -hd), V(hw, h + rh, 0)), gm, m); b.add(tri(V(-hw, h, -hd), V(-hw, h, hd), V(-hw, h + rh, 0)), gm, m);
  const y0 = h - (e * rh) / hd;
  b.add(quad(V(-hw - e, y0, hd + e), V(hw + e, y0, hd + e), V(hw + e, h + rh, 0), V(-hw - e, h + rh, 0), w / 4, d / 7), rf, m); b.add(quad(V(hw + e, y0, -hd - e), V(-hw - e, y0, -hd - e), V(-hw - e, h + rh, 0), V(hw + e, h + rh, 0), w / 4, d / 7), rf, m);
  box(b, m, -hw - e, y0 - 0.2, hd + e - 0.1, hw + e, y0 + 0.05, hd + e + 0.05, trim);
  for (const cx of [-hw * 0.55, hw * 0.55]) { box(b, m, cx - 0.45, h + rh * 0.4, -0.4, cx + 0.45, h + rh + 1.3, 0.4, col("chimB", "#a8563c")); box(b, m, cx - 0.55, h + rh + 1.3, -0.5, cx + 0.55, h + rh + 1.5, 0.5, trim); }
  if (veranda) for (let fl = 2.9; fl < h; fl += 2.9) {
    box(b, m, -hw - 0.1, fl - 0.1, hd, hw + 0.1, fl + 0.08, hd + 1.9, trim);
    for (let k = 0; k <= Math.round(w / 2.4); k++) { const px = -hw + (w * k) / Math.round(w / 2.4); box(b, m, px - 0.07, fl - 2.9, hd + 1.7, px + 0.07, fl, hd + 1.84, trim); }
    if (fl + 2.9 < h + 0.1) box(b, m, -hw, fl + 0.8, hd + 1.72, hw, fl + 0.9, hd + 1.82, trim);
  }
};
export { house, boulder, boulderM };

/** a post-and-rail fence of rough timber */
export const fence = (b: Batch, x0: number, z0: number, x1: number, z1: number, y = 0, h = 1.0) => {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2.2)), a = Math.atan2(z1 - z0, x1 - x0);
  for (let k = 0; k <= n; k++) { const u = k / n; b.add(new THREE.BoxGeometry(0.13, h + 0.12, 0.13).rotateY(-a).translate(x0 + (x1 - x0) * u, y + h / 2, z0 + (z1 - z0) * u), woodD(), I); }
  for (const yy of [0.5, 0.92]) b.add(new THREE.BoxGeometry(L, 0.1, 0.06).rotateY(-a).translate((x0 + x1) / 2, y + yy * h, (z0 + z1) / 2), wood(), I);
};

/** the timber A-frame that carries the rope at the rim, and the anchor post behind it */
const aframe = (b: Batch, p: V3, dir: number) => {
  const yaw = Math.atan2(B[0] - A[0], B[2] - A[2]), m = new THREE.Matrix4().makeRotationY(yaw).setPosition(p[0], 0, p[2]);
  const leg = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, r = 0.13) => { const a = V(x0, y0, z0), d = V(x1, y1, z1).sub(a), L = d.length(); b.add(new THREE.CylinderGeometry(r * 0.85, r, L, 10).translate(0, L / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())).translate(x0, y0, z0), woodD(), m); };
  for (const s of [-1, 1]) for (const q of [-1, 1]) leg(s * 1.15, 0, q * 0.55, s * 0.08, 2.55, q * 0.08);
  leg(-0.78, 0.85, 0.36, 0.78, 0.85, 0.36, 0.08); leg(-0.78, 0.85, -0.36, 0.78, 0.85, -0.36, 0.08);
  leg(-0.35, 2.28, 0, 0.35, 2.28, 0, 0.12);
  leg(0, -0.1, dir * 11, 0, 1.0, dir * 11.3, 0.24); leg(-0.7, -0.1, dir * 12.4, 0, 0.8, dir * 11.2, 0.12); leg(0.7, -0.1, dir * 12.4, 0, 0.8, dir * 11.2, 0.12);
};

export class Gorge {
  private lowT: THREE.Texture; private upT: THREE.Texture; private fallT: THREE.Texture; private fallM: THREE.MeshBasicMaterial;
  private lowM: THREE.MeshLambertMaterial | null = null; private mist: { s: THREE.Sprite; x: number; y: number; z: number; k: number }[] = [];
  constructor(root: THREE.Object3D, kit: Kit, rays: Ray[]) {
    const b = new Batch(), r = rng(1859);
    const grass = lam("rimGrass", () => ({ map: wrap(rep(grassHD(), 1, 1)), color: "#b2c48c" }));
    // ---- the two rims, the land upstream, the island ----
    const land = (x0: number, x1: number, z0: number, z1: number, y = 0) => b.add(worldUV(flat(x0, x1, z0, z1, y), 0.2), grass, I);
    land(-500, -EDGE, -520, 320); land(EDGE, 500, -520, 320); land(-500, 500, -700, -420, 1);
    land(14, 26, -240, -96, 0.35);
    for (const [x0, x1] of [[-500, -EDGE], [EDGE, 500]]) box(b, I, x0, LOW, 319, x1, -0.02, 320, rockM(), 26);
    cliff(b, [[-EDGE, 320], [-EDGE, -112]], -1); cliff(b, [[EDGE, -108], [EDGE, 320]], -1);
    cliff(b, [[14, -101], [15.5, -95.5], [24, -94], [26, -95]], 1);
    // scree at the feet of the cliffs
    for (let k = 0; k < 150; k++) { const s = k % 2 ? 1 : -1, z = -96 + r() * 280, sz = 0.8 + r() * r() * 4; b.add(boulder(sz, k).translate(s * (EDGE - 6.5 - r() * 5), LOW + sz * 0.2, z), boulderM(k), I); }
    for (let k = 0; k < 40; k++) { const sz = 1.5 + r() * 3.5; b.add(boulder(sz, k + 200).translate(24 + r() * 36, LOW + sz * 0.3, -90 + r() * 9), boulderM(k), I); }
    // ---- the rope's timber frames; fences and paths at the lookouts ----
    aframe(b, A, -1); aframe(b, B, 1);
    fence(b, OV[0] - 1.35, OV[2] - 26, OV[0] - 1.35, OV[2] + 7);
    const path = lam("rimPath", () => ({ map: wrap(rep(stoneHD("rimPathT", ["#d8c8a8", "#cfbf9e", "#e0d2b4", "#c8b896"], "#b8a888"), 1, 1)) }));
    b.add(worldUV(flat(EDGE + 1.0, EDGE + 6, -60, 90, 0.015), 0.3), path, I); b.add(worldUV(flat(-EDGE - 7, -EDGE - 1.0, -95, 60, 0.015), 0.3), path, I);
    for (const [x, z] of [[67.5, 71], [68.3, 71.6]]) barrel(b, I, x, z); crate(b, I, 67.6, 72.6, 0, 0.7, 0.4);
    b.build(root, true);
    // ---- houses and trees, kept off every sight line ----
    setSight(rays);
    const hb = new Batch();
    house(hb, -92, -112, 0.9, 30, 11.4, 12, "#f6efdf", "#4f7f6a", "#7a5a58"); house(hb, 92, -8, -1.1, 26, 8.6, 11, "#f3e6c8", "#3f6a8a", "#8a4c3c");
    house(hb, -84, -58, 1.2, 9, 5.6, 7, "#e9c9a4", "#7a4a3a", "#6a5a68", false); house(hb, -96, -36, 1.4, 10, 5.6, 7, "#d8dccb", "#8a4a3a", "#8a4c3c", false); house(hb, 88, 34, -1.3, 9, 5.6, 7, "#d9b08a", "#4a6a5a", "#6a5a68", false);
    house(hb, -120, -150, 0.7, 12, 5.8, 8, "#f0e2c6", "#4a5a8a", "#8a4c3c", false); house(hb, 108, -60, -0.9, 12, 5.8, 8, "#e6d0b0", "#4a5a8a", "#6a5a68", false);
    const kinds = ["tree_oak", "tree_fat", "tree_default", "tree_oak"];
    const plant = (x0: number, x1: number, z0: number, z1: number, n: number, y = 0, h0 = 6, dh = 5) => { for (let k = 0; k < n; k++) prop(hb, kit, kinds[k % 4], x0 + r() * (x1 - x0), y, z0 + r() * (z1 - z0), h0 + r() * dh, r() * TAU); };
    plant(-190, -76, -330, -90, 42); plant(-150, -78, -80, 90, 22); plant(76, 190, -330, 40, 48); plant(74, 150, 60, 200, 16); plant(15.5, 24.5, -230, -101, 26, 0.3, 5, 4);
    plant(-420, 420, -470, -430, 70, 1, 9, 6);
    for (let k = 0; k < 46; k++) { const s = k % 2 ? 1 : -1, z = -96 + r() * 270; if (s > 0 ? z > 20 && z < 95 : z < -52) continue; prop(hb, kit, k % 3 ? "plant_bushLarge" : "plant_bushDetailed", s * (EDGE + 0.9 + r() * 1.3), 0, z, 0.7 + r() * 0.8, r() * TAU); }
    hb.build(root, true); setSight([]);
    // ---- water ----
    this.lowT = wrap(riverTex("lowRiverB", "#3f8590", "#316f80", 84)); this.upT = wrap(riverTex("upRiverB", "#4aa0b2", "#3a8ca2", 110)); this.fallT = wrap(fallTex());
    const low = new THREE.Mesh(worldUV(flat(-EDGE - 3, EDGE + 3, -170, 320, LOW), 0.045), lam("lowRivB", () => ({ map: this.lowT }))); root.add(low);
    const sh = new THREE.Shape([...BRINK.slice(0, 25), [14, -240], [26, -240], ...BRINK.slice(25), [60, -421], [-60, -421]].map(([x, z]) => new THREE.Vector2(x, -z)));
    root.add(new THREE.Mesh(worldUV(new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2).translate(0, TOP, 0), 0.05), lam("upRivB", () => ({ map: this.upT, side: THREE.DoubleSide }))));
    // the curtain: over the brink, bowing out, down to the river
    this.fallM = new THREE.MeshBasicMaterial({ map: this.fallT, side: THREE.DoubleSide });
    const curtain = (pts: [number, number][], foot: number) => {
      const ny = 12, pos: number[] = [], uv: number[] = [], idx: number[] = []; let s = 0;
      pts.forEach(([x, z], i) => {
        const p = pts[Math.max(0, i - 1)], n = pts[Math.min(pts.length - 1, i + 1)]; void n; if (i) s += Math.hypot(x - p[0], z - p[1]);
        for (let j = 0; j <= ny; j++) { const v = j / ny, o = 0.2 + 5 * Math.sqrt(v) * (1 - 0.35 * v); pos.push(x, TOP + 0.12 + (foot - TOP) * v, z + o); uv.push(s / 11, -v * 1.9); }
      });
      for (let i = 0; i + 1 < pts.length; i++) for (let j = 0; j < ny; j++) { const a = i * (ny + 1) + j, c = a + ny + 1; idx.push(a, a + 1, c, c, a + 1, c + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, this.fallM); m.layers.set(NOINK); root.add(m);
    };
    curtain(BRINK.slice(0, 25), LOW); curtain(BRINK.slice(25), LOW + 5);
    const pt = puffTex();
    for (let k = 0; k < 34; k++) {
      const wide = k < 24, x = wide ? -56 + (k % 12) * 5.8 : 26 + (k - 24) * 3.6, z = wide ? -92 - 18 * Math.sin((Math.PI * (x + 60)) / 74) : -84, size = wide ? 26 + (k % 5) * 5 : 13 + (k % 3) * 3, y = LOW + size * 0.46 + (k % 4) * 2 + (k >= 12 && k < 24 ? 12 : 0);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pt, transparent: true, depthWrite: false, opacity: 0.6 })); s.layers.set(NOINK); s.renderOrder = 3; s.scale.setScalar(size);
      this.mist.push({ s, x, y, z, k }); root.add(s);
    }
    // foam where the falls meet the river
    BRINK.forEach(([x, z], k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(15, 13).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: pt, transparent: true, depthWrite: false, opacity: 0.95 })); m.position.set(x + (k < 4 ? 3 : 0), LOW + 0.12 + k * 0.004, z + 6.5); m.layers.set(NOINK); m.renderOrder = 2; root.add(m); });
    void iron; void at;
  }
  tick(t: number, gold: boolean) {
    this.lowT.offset.set(0.004 * t, 0.05 * t); this.upT.offset.set(0, 0.12 * t); this.fallT.offset.set(0, 0.55 * t);
    (this.lowM ??= lam("lowRivB", () => ({}))).emissive.set(gold ? "#123c4c" : "#000000"); this.fallM.color.set(gold ? "#ffd9cc" : "#bcdcf0");
    for (const m of this.mist) { m.s.position.set(m.x + 1.5 * Math.sin(t * 0.4 + m.k), m.y + 2 * Math.sin(t * 0.5 + m.k * 1.7), m.z); m.s.material.opacity = 0.34 + 0.1 * Math.sin(t * 0.8 + m.k * 2.3); m.s.material.color.set(gold ? "#ffd9b8" : "#ffffff"); }
  }
}
