// The heroes of "The Day the Army Switched Off Niagara Falls", posed every frame from story.ts: the American Falls (its
// layered cliff face, the brink, a curtain of falling-water strips that thins to a trickle, the rapids above it), the
// talus pile of fallen boulders at its foot, the upper river and its channel (which drains to a bare rocky bed), the
// lower river in the gorge, the Horseshoe Falls' curved curtain and mist, the cofferdam of dumped rock growing across the
// channel, two olive dump trucks tipping their loads, the two rockfalls, the engineers' paint marks and ropes on the
// bare cliff, the hook's switch, and a rainbow in the mist. Our own storybook versions, not scale models.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { ctex, rng } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { TOP, BANK, LOW, AF_X0, AF_X1, DAM_Z, HS, HS_R, TOE, PropPose, talusH, clamp01 } from "./pstory";

const TAU = Math.PI * 2;
const hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const vnoise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const I = new THREE.Matrix4();

// ---------------- textures ----------------
/** layered dolomite and shale: soft grey-tan bands of uneven height, broken wavy seams, blotches, a few joints */
export const strataTex = () => ctex("niagaraStrata", 512, 512, (g, r) => {
  g.fillStyle = "#b8b0a2"; g.fillRect(0, 0, 512, 512);
  const cols = ["#c2baac", "#aea698", "#b9b1a1", "#a29a8c", "#c8c0b0", "#b0a89a"];
  let y = 0;
  while (y < 512) {
    const h = 10 + r() * 34;
    g.fillStyle = cols[Math.floor(r() * cols.length)]; g.globalAlpha = 0.8; g.fillRect(0, y, 512, h); g.globalAlpha = 1;
    // a broken, wavy seam under the band
    g.strokeStyle = "rgba(84,76,68,0.5)"; g.lineWidth = 1.5 + r() * 2;
    let x = 0;
    while (x < 512) { const L = 30 + r() * 120, w0 = (r() - 0.5) * 4; g.beginPath(); g.moveTo(x, y + h + w0); g.quadraticCurveTo(x + L / 2, y + h + (r() - 0.5) * 6, x + L, y + h + (r() - 0.5) * 4); g.stroke(); x += L + 6 + r() * 30; }
    y += h;
  }
  for (let k = 0; k < 260; k++) { g.fillStyle = `rgba(${r() < 0.5 ? "250,246,236" : "70,62,56"},${0.05 + r() * 0.09})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 4 + r() * 22, 2 + r() * 8, 0, 0, TAU); g.fill(); }
  g.strokeStyle = "rgba(70,62,56,0.4)"; g.lineWidth = 1.5;
  for (let k = 0; k < 16; k++) { const x = r() * 512, y0 = r() * 512; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (r() - 0.5) * 10, y0 + 14 + r() * 40); g.stroke(); }
});
/** a boulder's skin: mottled grey-tan with lichen flecks and hairline cracks (no bands) */
const boulderTex = () => ctex("niagaraBoulder", 256, 256, (g, r) => {
  g.fillStyle = "#bdb5a6"; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 180; k++) { const c = ["#c9c1b2", "#a9a192", "#b3ab9b", "#d2cabb", "#9d9586"][k % 5]; g.fillStyle = c; g.globalAlpha = 0.55; g.beginPath(); g.ellipse(r() * 256, r() * 256, 6 + r() * 20, 5 + r() * 14, r() * 3, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
  for (let k = 0; k < 40; k++) { g.fillStyle = r() < 0.5 ? "rgba(150,160,110,0.35)" : "rgba(90,82,74,0.3)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 2 + r() * 5, 2 + r() * 4, 0, 0, TAU); g.fill(); }
  g.strokeStyle = "rgba(80,72,64,0.45)"; g.lineWidth = 1.5;
  for (let k = 0; k < 8; k++) { const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 - r() * 40, y + 20 - r() * 40); g.stroke(); }
});
/** the riverbed and the pile's floor: flat grey-tan slabs split by dark cracks, a few pebbles and puddles */
const bedTex = () => ctex("riverBedSlabs", 512, 512, (g, r) => {
  g.fillStyle = "#4a4540"; g.fillRect(0, 0, 512, 512);
  const n = 7, cs = 512 / n, cols = ["#b4ac9c", "#a8a090", "#bfb7a7", "#9e9686", "#b0a898"];
  const J: [number, number][][] = [];
  for (let i = 0; i <= n; i++) { J.push([]); for (let j = 0; j <= n; j++) { const e = i === 0 || i === n || j === 0 || j === n; J[i].push([i * cs + (e ? 0 : (r() - 0.5) * cs * 0.5), j * cs + (e ? 0 : (r() - 0.5) * cs * 0.5)]); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const q = [J[i][j], J[i + 1][j], J[i + 1][j + 1], J[i][j + 1]], c = q.reduce((a, v) => [a[0] + v[0] / 4, a[1] + v[1] / 4], [0, 0]);
    g.fillStyle = cols[Math.floor(r() * cols.length)]; g.beginPath();
    q.forEach(([x, y], k) => { const X = c[0] + (x - c[0]) * 0.94, Y = c[1] + (y - c[1]) * 0.94; if (k) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.closePath(); g.fill();
  }
  for (let k = 0; k < 140; k++) { g.fillStyle = `rgba(${r() < 0.5 ? "240,236,226" : "70,64,58"},${0.1 + r() * 0.15})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 9, 2 + r() * 6, 0, 0, TAU); g.fill(); }
  for (let k = 0; k < 6; k++) { g.fillStyle = "rgba(70,120,140,0.6)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 14 + r() * 26, 6 + r() * 10, r() * 3, 0, TAU); g.fill(); }
});
const riverTex = (key: string, a: string, b: string, n: number) => ctex(key, 512, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, a); gr.addColorStop(1, b);
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < n; k++) {
    const x = r() * 512, y = r() * 512, w = 30 + r() * 70;
    g.strokeStyle = r() < 0.6 ? "rgba(255,255,255,0.65)" : "rgba(20,70,80,0.4)"; g.lineWidth = 3 + r() * 3;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y + w / 2, x, y + w); g.stroke();
  }
});
/** falling water: soft white and pale-blue ribbons with rounded, fading ends (tiles vertically, scrolled down) */
const fallTex = () => ctex("fallRibbons", 256, 512, (g, r) => {
  g.clearRect(0, 0, 256, 512);
  g.fillStyle = "rgba(176,216,232,0.78)"; g.fillRect(0, 0, 256, 512);
  g.lineCap = "round";
  for (let k = 0; k < 120; k++) {
    const x = r() * 256, w = 3 + r() * 10, y = r() * 512, h = 80 + r() * 240;
    const c = r() < 0.6 ? "255,255,255" : "214,236,246", a = 0.45 + r() * 0.5;
    for (const dy of [0, -512, 512]) {
      const gr = g.createLinearGradient(0, y + dy, 0, y + dy + h);
      gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(0.25, `rgba(${c},${a})`); gr.addColorStop(0.8, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
      g.strokeStyle = gr; g.lineWidth = w; g.beginPath(); g.moveTo(x, y + dy); g.quadraticCurveTo(x + (r() - 0.5) * 6, y + dy + h / 2, x + (r() - 0.5) * 4, y + dy + h); g.stroke();
    }
  }
});
const foamTex = () => ctex("rapidFoam", 256, 256, (g, r) => {
  g.clearRect(0, 0, 256, 256);
  for (let k = 0; k < 260; k++) { g.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.6})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 10, 2 + r() * 5, 0, 0, TAU); g.fill(); }
});
const puffTex = () => ctex("mistPuff", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.5, "rgba(240,248,252,0.45)"); gr.addColorStop(1, "rgba(240,248,252,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const rainbowTex = () => ctex("rainbow", 512, 256, (g) => {
  g.clearRect(0, 0, 512, 256);
  const cols = ["#e8484a", "#f0903a", "#f4d84a", "#5ac05a", "#4a8ae8", "#8a5ac8"];
  cols.forEach((c, i) => { g.strokeStyle = c; g.globalAlpha = 0.55; g.lineWidth = 9; g.beginPath(); g.arc(256, 256, 220 - i * 9, Math.PI, TAU); g.stroke(); });
});

/** set world-space UVs (u = x * k, v = z * k) on a horizontal geometry, after its transforms */
const worldUV = (geo: THREE.BufferGeometry, k: number) => {
  const p = geo.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * k; uv[i * 2 + 1] = -p.getZ(i) * k; }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geo;
};
const flat = (x0: number, x1: number, z0: number, z1: number, y: number) =>
  new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2);
const shapeXZ = (pts: [number, number][], y: number) => {
  const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2).translate(0, y, 0);
};

// ---------------- materials ----------------
const ROCK_LIFT = new THREE.Color("#2c2824");
const rockMat = (key: string, col: string) => lam("nboulder" + key, () => ({ map: boulderTex(), color: col, emissive: ROCK_LIFT }));
const olive = () => lam("armyOlive", () => ({ color: "#6a7444" }));
const dark = () => lam("tyre", () => ({ color: "#24262a" }));

/** a boulder (low-poly, lumpy) */
const boulder = (r: number, seed: number) => {
  const g = new THREE.DodecahedronGeometry(r, 0);
  const p = g.attributes.position;
  // polyhedra are non-indexed: key the jitter on the corner's position so the copies of a corner stay together
  for (let i = 0; i < p.count; i++) { const k = 0.78 + 0.4 * hash(Math.round(p.getX(i) * 97) + seed * 3.1, Math.round(p.getY(i) * 89) + Math.round(p.getZ(i) * 83) * 1.37); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.8, p.getZ(i) * k); }
  g.computeVertexNormals();
  return g;
};

/** a dump truck, its bed hinged at the rear (local +x = rear, the bed tips up toward -x... i.e. dumps over +x) */
const truck = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(new THREE.BoxGeometry(6.2, 0.5, 2.2).translate(0, 1.0, 0), dark(), I);
  b.add(new THREE.BoxGeometry(1.8, 1.9, 2.3).translate(-2.4, 2.1, 0), olive(), I);
  b.add(new THREE.BoxGeometry(0.06, 0.8, 1.9).translate(-3.31, 2.5, 0), lam("truckGlass", () => ({ color: "#2a3448" })), I);
  b.add(new THREE.BoxGeometry(0.3, 0.5, 2.4).translate(-3.3, 1.2, 0), lam("truckBumper", () => ({ color: "#b8b4a8" })), I);
  b.add(new THREE.BoxGeometry(0.4, 0.4, 0.4).translate(-2.0, 3.2, 0.9), lam("truckStar", () => ({ color: "#f4f1ea" })), I); // the white star on the roof
  for (const x of [-2.2, 1.0, 2.3]) for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.55, 0.55, 0.42, 14).rotateX(Math.PI / 2).translate(x, 0.55, 1.05 * s), dark(), I);
  b.build(g, true);
  const bed = new THREE.Group(), bb = new Batch();
  bb.add(new THREE.BoxGeometry(4.2, 0.18, 2.3).translate(-2.1, 0, 0), olive(), I);
  bb.add(new THREE.BoxGeometry(0.15, 1.0, 2.3).translate(-4.15, 0.5, 0), olive(), I);
  for (const s of [-1, 1]) bb.add(new THREE.BoxGeometry(4.2, 1.0, 0.12).translate(-2.1, 0.5, 1.12 * s), olive(), I);
  for (let k = 0; k < 7; k++) bb.add(boulder(0.45 + hash(k, 3) * 0.25, k).translate(-0.8 - (k % 4) * 0.9, 0.6 + (k > 3 ? 0.3 : 0), (k % 3 - 1) * 0.6), rockMat("T", "#e0d8ca"), I);
  bb.build(bed, true);
  bed.position.set(3.0, 1.35, 0);
  g.add(bed);
  return { g, bed };
};

export class Hero {
  group = new THREE.Group();
  private strips: THREE.Mesh[] = []; private stripW: number[] = []; private fallMat: THREE.MeshBasicMaterial;
  private hsMat: THREE.MeshBasicMaterial;
  private upTex: THREE.Texture; private lowTex: THREE.Texture; private chanMat: THREE.MeshLambertMaterial; private chan: THREE.Mesh;
  private rapids: THREE.Mesh; private rapidsMat: THREE.MeshBasicMaterial; private foamT: THREE.Texture;
  private damSegs: THREE.Object3D[] = [];
  private trucks: { g: THREE.Group; bed: THREE.Group }[] = [];
  private spill: THREE.Mesh[] = [];
  private chunk: THREE.Mesh; private slab: THREE.Mesh;
  private marks: THREE.Mesh[] = []; private ropes: THREE.Mesh[] = [];
  private lever: THREE.Group; private leverArm: THREE.Object3D;
  private rainbow: THREE.Mesh; private hsMist: THREE.Sprite[] = []; private afMist: THREE.Sprite[] = [];

  constructor() {
    const G = this.group;
    // ---- the rock under the channel, its face (the falls' cliff), the brink ----
    const sb = new Batch();
    sb.add(new THREE.BoxGeometry(AF_X1 + 3 - AF_X0, TOP - 0.4 - (LOW - 3), 64).translate((AF_X0 + AF_X1 + 3) / 2, (TOP - 0.4 + LOW - 3) / 2, -32 - 0.6), rockMat("core", "#d8d0c2"), I);
    const face = new THREE.PlaneGeometry(AF_X1 + 3 - AF_X0, TOP - LOW + 3, 64, 24).translate((AF_X0 + AF_X1 + 3) / 2, (TOP + LOW - 3) / 2, 0);
    const fp = face.attributes.position;
    for (let i = 0; i < fp.count; i++) {
      const x = fp.getX(i), y = fp.getY(i), n = vnoise(x * 0.18, y * 0.35) * 0.7 + vnoise(x * 0.6, y * 1.1) * 0.3;
      fp.setZ(i, -0.2 - n * 1.1 - (Math.floor((y - LOW) / 3.1) % 2) * 0.35);
    }
    face.computeVertexNormals();
    sb.add(face, lam("faceRock", () => ({ map: (() => { const t = strataTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1.4); t.needsUpdate = true; return t; })(), color: "#e8e0d4", emissive: ROCK_LIFT })), I);
    // the riverbed of the American channel (bare when the water is gone)
    const bt = bedTex(); bt.wrapS = bt.wrapT = THREE.RepeatWrapping;
    sb.add(worldUV(flat(AF_X0 - 0.5, AF_X1 + 3, DAM_Z + 2, -0.5, TOP - 0.3), 0.14), lam("bedM", () => ({ map: bt, color: "#ffffff" })), I);
    // loose boulders on the bed and along the brink
    const r = rng(1931);
    for (let k = 0; k < 70; k++) { const x = AF_X0 + r() * (AF_X1 - AF_X0), z = DAM_Z + 4 + r() * (-DAM_Z - 5), s = 0.3 + r() * 0.9; sb.add(boulder(s, k).translate(x, TOP - 0.3 + s * 0.3, z), rockMat("bed", "#d6cec0"), I); }
    for (let k = 0; k < 26; k++) { const x = AF_X0 + 1 + (k / 26) * (AF_X1 - AF_X0 - 2), s = 0.5 + r() * 0.6; sb.add(boulder(s, k + 90).translate(x, TOP - 0.1, -0.8 - r() * 1.5), rockMat("bed", "#d6cec0"), I); }
    // ---- the talus: a lumpy mound plus ~240 boulders ----
    const mound = new THREE.PlaneGeometry(AF_X1 - AF_X0 + 14, 19, 70, 20).rotateX(-Math.PI / 2).translate((AF_X0 + AF_X1) / 2, 0, 9.0);
    const mp = mound.attributes.position;
    for (let i = 0; i < mp.count; i++) { const x = mp.getX(i), z = mp.getZ(i); mp.setY(i, LOW - 0.6 + talusH(x, Math.max(0, z)) + vnoise(x * 0.4, z * 0.4) * 1.2); }
    mound.computeVertexNormals();
    sb.add(mound, lam("talusMound", () => ({ map: (() => { const t = bedTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 1.2); t.needsUpdate = true; return t; })(), color: "#c8c0b0" })), I);
    for (let k = 0; k < 240; k++) {
      const x = AF_X0 - 4 + r() * (AF_X1 - AF_X0 + 8), z = 0.8 + r() ** 1.4 * 15.5, s = 0.5 + r() * r() * 3.2;
      sb.add(boulder(s, k + 300).rotateY(r() * TAU).translate(x, LOW - 0.3 + talusH(x, z) + s * 0.25, z), rockMat(["t0", "t1", "t2"][k % 3], ["#e0d8ca", "#d2cabb", "#ece4d6"][k % 3]), I);
    }
    // a flat shelf of fallen rock at the toe of the pile, where the engineer stands
    sb.add(new THREE.BoxGeometry(16, 2.6, 10).translate(TOE[0] + 1, TOE[1] - 1.3, TOE[2] + 0.5), rockMat("shelf", "#e4dccd"), I);
    for (let k = 0; k < 9; k++) { const s = 0.4 + r() * 0.5, x = TOE[0] - 7 + r() * 16, z = TOE[2] - 4 + r() * 9; if (Math.hypot(x - TOE[0] - 2, z - TOE[2]) < 6) continue; sb.add(boulder(s, k + 950).translate(x, TOE[1] + s * 0.25, z), rockMat("t1", "#d2cabb"), I); }
    // ---- the Horseshoe's curved cliff (inside face) ----
    const arc = new THREE.CylinderGeometry(HS_R + 1.5, HS_R + 1.5, TOP - LOW + 3, 48, 4, true, Math.PI * 0.5 + 0.05, Math.PI - 0.1);
    // CylinderGeometry puts theta = 0 at +z: pi/2 .. 3pi/2 is the upstream (-z) half
    arc.translate(HS[0], (TOP + LOW - 3) / 2, HS[2]);
    sb.add(arc, lam("hsCliff", () => ({ map: (() => { const t = strataTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 1.4); t.needsUpdate = true; return t; })(), color: "#e0d8cc", emissive: ROCK_LIFT, side: THREE.DoubleSide })), I);
    sb.build(G, true);

    // ---- water: the upper river, the Horseshoe's approach, the American channel (drains), the lower river ----
    this.upTex = riverTex("upRiver2", "#3f8296", "#48899c", 120); this.upTex.wrapS = this.upTex.wrapT = THREE.RepeatWrapping;
    const upM = lam("upRiverM", () => ({ map: this.upTex, color: "#ffffff" }));
    const wb = new Batch();
    wb.add(worldUV(flat(-420, 700, -300, DAM_Z - 3.5, TOP), 0.04), upM, I);
    const arcPts: [number, number][] = [];
    for (let k = 0; k <= 24; k++) { const ph = Math.PI * (0.03 + 0.94 * (k / 24)); arcPts.push([HS[0] + HS_R * Math.cos(ph), HS[2] - HS_R * Math.sin(ph)]); }
    wb.add(worldUV(shapeXZ([[AF_X1 + 3, DAM_Z - 3.5], [700, DAM_Z - 3.5], [700, -300 + 240], [HS[0] + HS_R + 14, -60], [HS[0] + HS_R + 14, HS[2] - 2], ...arcPts, [HS[0] - HS_R - 18, HS[2] - 2], [HS[0] - HS_R - 18, -64]], TOP), 0.04), upM, I);
    wb.build(G, false);
    this.chanMat = lam("chanM", () => ({ map: this.upTex, color: "#ffffff", transparent: true, depthWrite: true }));
    this.chan = new THREE.Mesh(worldUV(flat(AF_X0 - 0.5, AF_X1 + 3, DAM_Z - 3.6, 0.2, TOP), 0.04), this.chanMat);
    this.chan.receiveShadow = true; G.add(this.chan);
    this.lowTex = riverTex("lowRiver2", "#33707f", "#3c7a8a", 160); this.lowTex.wrapS = this.lowTex.wrapT = THREE.RepeatWrapping;
    const low = new THREE.Mesh(worldUV(flat(-420, 700, -40, 150, LOW), 0.04), lam("lowRiverM", () => ({ map: this.lowTex, color: "#ffffff" })));
    low.receiveShadow = true; G.add(low);
    // the rapids just above the brink and the foam at the foot of the Horseshoe
    this.foamT = foamTex(); this.foamT.wrapS = this.foamT.wrapT = THREE.RepeatWrapping;
    this.rapidsMat = new THREE.MeshBasicMaterial({ map: this.foamT, transparent: true, depthWrite: false, color: "#ffffff" });
    this.rapids = new THREE.Mesh(worldUV(flat(AF_X0, AF_X1 + 2.5, -9, 0.5, TOP + 0.05), 0.12), this.rapidsMat);
    this.rapids.layers.set(NOINK); G.add(this.rapids);
    const hsFoam = new THREE.Mesh(worldUV(new THREE.CircleGeometry(HS_R + 4, 40).rotateX(-Math.PI / 2).translate(HS[0], LOW + 0.06, HS[2]), 0.1), new THREE.MeshBasicMaterial({ map: this.foamT, transparent: true, depthWrite: false }));
    hsFoam.layers.set(NOINK); G.add(hsFoam);

    // ---- the American Falls: falling-water strips bowing out from the brink onto the talus ----
    const ft = fallTex(); ft.wrapS = ft.wrapT = THREE.RepeatWrapping;
    this.fallMat = new THREE.MeshBasicMaterial({ map: ft, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: "#ffffff" });
    const N = 48, wAll = AF_X1 + 2.5 - AF_X0;
    for (let i = 0; i < N; i++) {
      const x = AF_X0 + (i + 0.5) * (wAll / N), w = (wAll / N) * 1.25;
      const bottom = LOW + Math.max(2, talusH(x, 2.5) - 1), H = TOP + 0.3 - bottom;
      const geo = new THREE.PlaneGeometry(w, H, 1, 10).translate(0, -H / 2, 0);
      const p = geo.attributes.position;
      for (let k = 0; k < p.count; k++) { const d = Math.max(0, -p.getY(k) / H); p.setZ(k, 0.3 + 1.6 * Math.sqrt(d) * (1 - 0.3 * d)); }
      const uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 0.3 + hash(i, 1), uv.getY(k) * H / 14);
      const m = new THREE.Mesh(geo, this.fallMat);
      m.position.set(x, TOP + 0.3, 0); m.layers.set(NOINK); m.renderOrder = 2;
      this.strips.push(m); this.stripW.push(hash(i, 7)); G.add(m);
    }
    // ---- the Horseshoe: a full curtain round the arc, always on ----
    const ht = fallTex().clone(); ht.wrapS = ht.wrapT = THREE.RepeatWrapping; ht.needsUpdate = true;
    this.hsMat = new THREE.MeshBasicMaterial({ map: ht, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: "#ffffff" });
    for (let k = 0; k < 40; k++) {
      const ph = Math.PI * (0.03 + 0.94 * ((k + 0.5) / 40)), x = HS[0] + HS_R * Math.cos(ph), z = HS[2] - HS_R * Math.sin(ph);
      const H = TOP + 0.3 - LOW, geo = new THREE.PlaneGeometry((Math.PI * HS_R * 0.94) / 40 * 1.3, H, 1, 8).translate(0, -H / 2, 0);
      const p = geo.attributes.position;
      for (let j = 0; j < p.count; j++) { const d = Math.max(0, -p.getY(j) / H); p.setZ(j, 0.4 + 4 * Math.sqrt(d) * (1 - 0.3 * d)); }
      const uv = geo.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * 0.3 + hash(k, 2), uv.getY(j) * H / 14);
      const m = new THREE.Mesh(geo, this.hsMat);
      m.position.set(x, TOP + 0.3, z); m.rotation.y = Math.atan2(HS[0] - x, HS[2] - z); m.layers.set(NOINK); m.renderOrder = 2;
      G.add(m);
    }
    const pt = puffTex();
    for (let k = 0; k < 10; k++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pt, transparent: true, depthWrite: false, opacity: 0.75 }));
      s.position.set(HS[0] - 30 + k * 6.5, LOW + 8 + (k % 3) * 7, HS[2] - 6 + (k % 2) * 8); s.scale.setScalar(26 + (k % 4) * 6);
      s.layers.set(NOINK); this.hsMist.push(s); G.add(s);
    }
    // mist boiling up where the American Falls hit the pile
    for (let k = 0; k < 14; k++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pt, transparent: true, depthWrite: false, opacity: 0.6 }));
      const x = AF_X0 + 3 + k * ((AF_X1 - AF_X0 - 4) / 13);
      s.position.set(x, LOW + talusH(x, 4) + 2.5 + (k % 3) * 1.6, 4.5 + (k % 2) * 2.5); s.scale.setScalar(10 + (k % 4) * 2.5);
      s.layers.set(NOINK); s.renderOrder = 3; this.afMist.push(s); G.add(s);
    }

    // ---- the cofferdam: 30 segments of dumped rock across the channel, from the US bank ----
    const segs = 30, x0 = AF_X0 - 4, x1 = AF_X1 + 4, sw = (x1 - x0) / segs;
    for (let i = 0; i < segs; i++) {
      const seg = new THREE.Group(), db = new Batch(), cx = x0 + (i + 0.5) * sw;
      const prism = new THREE.CylinderGeometry(3.2, 7.5, TOP + 2.6 - (TOP - 0.6), 4, 1).rotateY(Math.PI / 4).scale(sw / 7.5, 1, 1).translate(cx, (TOP + 2.6 + TOP - 0.6) / 2, DAM_Z);
      db.add(prism, lam("damFill", () => ({ map: (() => { const t = bedTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.6, 0.6); t.needsUpdate = true; return t; })(), color: "#b0a694" })), I);
      for (let k = 0; k < 7; k++) { const s = 0.5 + hash(i, k) * 0.8; db.add(boulder(s, i * 7 + k).translate(cx + (hash(k, i) - 0.5) * sw, TOP + 0.4 + hash(i + 3, k) * 2.0, DAM_Z + (hash(k + 5, i) - 0.5) * 9), rockMat(["t0", "t1", "t2"][k % 3], ["#e0d8ca", "#d2cabb", "#ece4d6"][k % 3]), I); }
      db.build(seg, true); seg.visible = false;
      this.damSegs.push(seg); G.add(seg);
    }
    // ---- two dump trucks and the rock they spill ----
    for (let k = 0; k < 2; k++) { const t = truck(); this.trucks.push(t); t.g.visible = false; G.add(t.g); }
    for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(boulder(0.5 + hash(k, 9) * 0.4, k + 700), rockMat("t1", "#d2cabb")); m.castShadow = true; m.visible = false; this.spill.push(m); G.add(m); }
    // ---- the two rockfalls ----
    this.chunk = new THREE.Mesh(boulder(1.6, 811), rockMat("t0", "#e0d8ca")); this.chunk.castShadow = true; this.chunk.visible = false; G.add(this.chunk);
    this.slab = new THREE.Mesh(new THREE.BoxGeometry(13, 7, 3.2, 4, 3, 1), rockMat("slab", "#e2dacb")); this.slab.castShadow = true; this.slab.visible = false; G.add(this.slab);
    // ---- the engineers' paint marks on the bare cliff, and their ropes ----
    for (let k = 0; k < 16; k++) {
      const x = AF_X0 + 4 + hash(k, 21) * (AF_X1 - AF_X0 - 8), y = LOW + 12 + hash(k, 22) * (TOP - LOW - 15), L = 1.2 + hash(k, 23) * 2.4;
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, L, 0.08).rotateZ((hash(k, 24) - 0.5) * 1.2), lam("paintMark", () => ({ color: "#e84a2a", emissive: new THREE.Color("#5a1206") })));
      m.position.set(x, y, 0.15); m.visible = false; this.marks.push(m); G.add(m);
    }
    for (const x of [-5.2, -3, -0.8]) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 5).translate(0, -0.5, 0), lam("rope", () => ({ color: "#d8c89a" })));
      m.position.set(x, TOP + 0.4, 0.5); m.visible = false; this.ropes.push(m); G.add(m);
    }
    // ---- the hook's switch on its post by the toe of the pile ----
    this.lever = new THREE.Group();
    const lb = new Batch();
    lb.add(new THREE.BoxGeometry(0.16, 1.1, 0.16).translate(0, 0.55, 0), lam("postWood", () => ({ color: "#7a5a3a" })), I);
    lb.add(new THREE.BoxGeometry(0.62, 0.72, 0.36).translate(0, 1.35, 0), lam("switchBox", () => ({ color: "#d6323a" })), I);
    lb.add(new THREE.BoxGeometry(0.4, 0.22, 0.02).translate(0, 1.5, 0.19), lam("switchPlate", () => ({ color: "#f4f1ea" })), I);
    lb.build(this.lever, true);
    this.leverArm = new THREE.Group();
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 8).translate(0, 0.37, 0), lam("leverRod", () => ({ color: "#c8ccd2" })));
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8).translate(0, 0.78, 0), lam("leverKnob", () => ({ color: "#1e2026" })));
    this.leverArm.add(arm, knob); this.leverArm.position.set(0.36, 1.35, 0); this.lever.add(this.leverArm);
    this.lever.position.set(TOE[0] + 0.75, TOE[1], TOE[2] - 0.2); this.lever.rotation.y = -0.35; this.lever.visible = false;
    G.add(this.lever);
    // ---- a rainbow in the mist (golden) ----
    this.rainbow = new THREE.Mesh(new THREE.PlaneGeometry(56, 28), new THREE.MeshBasicMaterial({ map: rainbowTex(), transparent: true, depthWrite: false, opacity: 0.6, blending: THREE.AdditiveBlending }));
    this.rainbow.position.set(2, LOW + 13, 14); this.rainbow.layers.set(NOINK); this.rainbow.visible = false; G.add(this.rainbow);
    void BANK;
  }

  update(id: number, p: PropPose) {
    const t = p.t;
    // moving water
    const gold = id >= 23;
    this.fallMat.color.set(gold ? "#ffe2c0" : "#ffffff"); this.hsMat.color.set(gold ? "#ffe2c0" : "#ffffff");
    this.afMist.forEach((m, k) => { m.material.opacity = 0.6 * clamp01((p.flow - 0.15) / 0.5) * (0.85 + 0.15 * Math.sin(t * 1.3 + k)); m.visible = m.material.opacity > 0.01; m.material.color.set(gold ? "#ffe0c8" : "#ffffff"); });
    this.fallMat.map!.offset.y = t * 1.6; (this.hsMat.map as THREE.Texture).offset.y = t * 1.7;
    this.upTex.offset.set(0, -t * 0.09); this.lowTex.offset.set(t * 0.03, -t * 0.012);
    this.foamT.offset.set(0, -t * 0.5);
    // the American Falls: strips drop out as the flow falls; a trickle keeps a few thin threads
    for (let i = 0; i < this.strips.length; i++) {
      const m = this.strips[i], k = this.stripW[i];
      const on = p.flow >= 0.999 ? 1 : clamp01((p.flow - k * 0.95) / 0.12);
      const thread = p.flow < 0.5 && k > 0.9 ? 0.18 : 0;
      const s = Math.max(on, thread);
      m.visible = s > 0.01; m.scale.x = s;
    }
    this.rapidsMat.opacity = 0.85 * clamp01((p.flow - 0.1) / 0.6);
    this.rapids.visible = this.rapidsMat.opacity > 0.01;
    this.chanMat.opacity = 1 - p.dry; this.chan.visible = p.dry < 0.99;
    for (const s of this.hsMist) s.material.rotation = 0;
    // the dam
    const n = Math.round(p.dam * this.damSegs.length);
    this.damSegs.forEach((s, i) => (s.visible = i < n));
    const end = AF_X0 - 4 + (AF_X1 + 8 - AF_X0) * p.dam;
    this.trucks.forEach((tr, k) => {
      tr.g.visible = p.trucks;
      tr.g.position.set(end - 4 - k * 12, TOP + 2.6, DAM_Z + (k ? 2 : -1.5));
      tr.g.rotation.y = 0;
      tr.bed.rotation.z = (k ? p.tip2 : p.tip1) * 0.95;
    });
    this.spill.forEach((m, k) => {
      const tip = k < 3 ? p.tip1 : p.tip2, tr = this.trucks[k < 3 ? 0 : 1];
      const u = clamp01((tip - 0.55) / 0.45);
      m.visible = p.trucks && u > 0 && u < 1;
      if (!m.visible) return;
      const x0 = tr.g.position.x + 3.2, y0 = tr.g.position.y + 1.6;
      m.position.set(x0 + 1.5 * u + (k % 3) * 0.4, y0 - 6 * u * u, tr.g.position.z + ((k % 3) - 1) * 0.6);
      m.rotation.set(u * 4 + k, u * 3, 0);
    });
    // rockfalls
    this.chunk.visible = p.chunk >= 0;
    if (p.chunk >= 0) {
      const u = p.chunk, y0 = TOP - 1.2, y1 = LOW + talusH(-17, 2.5) + 1.2;
      this.chunk.position.set(-17, y0 + (y1 - y0) * u * u, 0.9 + 2.2 * u);
      this.chunk.rotation.set(u * 3, u * 2, u * 1.5);
    }
    this.slab.visible = p.slab >= 0;
    if (p.slab >= 0) {
      const u = p.slab, y0 = TOP - 5, y1 = LOW + talusH(4, 5) + 2.2;
      this.slab.position.set(4, y0 + (y1 - y0) * u * u, 1.8 + 3.5 * u);
      this.slab.rotation.set(-0.9 * u * u, 0, 0.25 * u);
    }
    // marks, ropes, the switch, the rainbow
    const nm = Math.round(p.marks * this.marks.length);
    this.marks.forEach((m, i) => (m.visible = i < nm));
    const ry = [LOW + 17, LOW + 13.5, LOW + 15.5];
    this.ropes.forEach((m, i) => { m.visible = p.ropes; m.scale.y = TOP + 0.4 - ry[i] - 1.2; });
    this.lever.visible = p.id === 1;
    this.leverArm.rotation.z = 0.7 - p.lever * 1.4;
    this.rainbow.visible = p.id === 23;

  }
}
