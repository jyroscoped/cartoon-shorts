// The sets of "He Pedalled a Plane to France": the Channel (one wide sea), the English beach under white cliffs, a sandy
// French beach with grey-white capes, an airfield, a workshop, Paul's office, a snowfield, two diagram skies.
// Things that move are in hero.ts.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, Kit, Ray, setSight, prop } from "../../engine/build";
import { ctex, rng, rep, grassHD, stoneHD, planksHD } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { COAST, OPEN, FRANCE, FIELD, SHED, OFFICE, SNOW, SLICE, JET, V3, PropPose } from "./story";
import { TAU, at, box, wood, woodD, iron, crate, shell, books, ROOM_GLOWS, fbm } from "./setlib";
import { Hero, rod, col, plank } from "./hero";
export { ROOM_GLOWS };
const IN = (o: V3, d: V3): V3 => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];

// ---------------- the sea ----------------
let marks: THREE.Mesh[] = [];
const seaTex = () => ctex("chanSea", 512, 512, (g, r) => { g.fillStyle = "#3f8fbe"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 110; i++) { const x = r() * 512, y = r() * 512, w = 30 + r() * 80; g.fillStyle = r() < 0.5 ? "rgba(28,92,150,0.28)" : "rgba(120,196,222,0.26)"; for (const dx of [0, -512]) { g.beginPath(); g.ellipse(x + dx, y, w, 5 + r() * 8, 0, 0, TAU); g.fill(); } } });
/** small white crests: short bowed strokes, thin at the ends */
const swell = (seed: number) => ctex("swellM" + seed, 1024, 1024, (g) => { const r = rng(seed); g.lineCap = "round"; for (let k = 0; k < 22; k++) { const x = 90 + r() * 844, y = 30 + r() * 964, w = 34 + r() * 46, h = 6 + r() * 6; g.fillStyle = `rgba(214,240,250,${0.5 + 0.4 * r()})`; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y - 2 * h, x + w, y); g.quadraticCurveTo(x, y - 0.7 * h, x - w, y); g.fill(); } });
const buildWater = (root: THREE.Object3D) => {
  const g = new THREE.PlaneGeometry(4400, 1500).rotateX(-Math.PI / 2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 400, uv.getY(i) * 136);
  const m = new THREE.Mesh(g, lam("chanSea", () => ({ map: rep(seaTex(), 1, 1) }))); m.position.set(900, 0, -200); m.receiveShadow = true; root.add(m);
  marks = [[swell(3), 60, 0.4], [swell(8), 14, 0.55]].map(([t, tile, k]) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(4400, (tile as number) > 20 ? 1100 : 160).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: rep(t as THREE.Texture, 4400 / (tile as number), ((tile as number) > 20 ? 1100 : 160) / (tile as number)), transparent: true, opacity: k as number, depthWrite: false, blending: THREE.NormalBlending })); w.position.set(900, (tile as number) > 20 ? 0.012 : 0.02, (tile as number) > 20 ? -100 : -20); w.layers.set(NOINK); root.add(w); return w; });
};
/** chalk: pale, with upright cracks, soft bands and a few flints */
const chalkT = (face: string) => ctex("chalkP" + face, 1024, 1024, (g) => { const r = rng(77); g.fillStyle = face; g.fillRect(0, 0, 1024, 1024); for (let k = 0; k < 26; k++) { g.fillStyle = k % 2 ? "rgba(255,255,255,0.4)" : "rgba(188,180,160,0.16)"; const x = r() * 1024, w = 20 + r() * 90; g.fillRect(x, 0, w, 1024); } g.lineCap = "round"; for (let k = 0; k < 15; k++) { let x = 30 + r() * 964, y = r() * 800; g.strokeStyle = "rgba(120,112,104,0.5)"; g.lineWidth = 3 + r() * 4; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (r() - 0.5) * 34; y += 24 + r() * 50; g.lineTo(x, y); } g.stroke(); } });
/** beach: fine sand or shingle with scattered pebbles */
const beachT = (base: string, dots: string[], n: number) => ctex("beachP" + base, 1024, 1024, (g) => { const r = rng(31); g.fillStyle = base; g.fillRect(0, 0, 1024, 1024); for (let k = 0; k < 9; k++) { const y = 60 + k * 110; g.strokeStyle = "rgba(255,255,255,0.14)"; g.lineWidth = 22; g.beginPath(); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, y + 14 * Math.sin((x / 1024) * TAU * 2 + k)); g.stroke(); } for (let k = 0; k < n; k++) { g.fillStyle = dots[k % dots.length]; g.beginPath(); g.ellipse(10 + r() * 1004, 10 + r() * 1004, 4 + r() * 9, 3 + r() * 5, 0, 0, TAU); g.fill(); } });
/** a chalk cliff wall along x with a ragged front, grass on top */
const chalkCliff = (b: Batch, x0: number, x1: number, z: number, h: number, seed: number, face: string, grass: string) => {
  const step = 3, n = Math.round((x1 - x0) / step), rows = 7, m = lam("chalk" + face, () => ({ map: rep(chalkT(face), 1, 1), side: THREE.DoubleSide })), gt = lam("cliffTop" + grass, () => ({ map: rep(grassHD(), 1, 1), color: grass }));
  const P = (i: number, j: number) => { const x = x0 + i * step, k = j / rows, H = h * (0.78 + 0.34 * fbm(x * 0.022 + seed, 1.3)); const o = 7 * fbm(x * 0.07 + seed, k * 1.5) + 2.6 * Math.abs(Math.sin(x * 0.33 + seed)) - 9 * k * 0.55; return V(x, H * k - 0.5, z + o + (j === 0 ? 2.5 : 0)); };
  for (let i = 0; i < n; i++) { for (let j = 0; j < rows; j++) b.add(quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), 0.4, 0.4), m); const a = P(i, rows), c = P(i + 1, rows); b.add(quad(V(a.x, a.y - 0.02, a.z + 0.7), V(c.x, c.y - 0.02, c.z + 0.7), V(c.x, c.y + 3, z - 60), V(a.x, a.y + 3, z - 60), 1, 20), gt); b.add(quad(V(a.x, a.y - 1.1, a.z + 0.72), V(c.x, c.y - 1.1, c.z + 0.72), V(c.x, c.y, c.z + 0.72), V(a.x, a.y, a.z + 0.72)), gt); }
};
const wob = (z: number) => 1.3 * Math.sin(z * 0.23) + 0.6 * Math.sin(z * 0.61);
/** a beach: a low sloping apron, x0..x1 along the shore, its edge rounded into the water */
const beach = (b: Batch, x0: number, x1: number, z0: number, z1: number, h: number, mat: THREE.Material, edge: "right" | "left") => {
  const n = 16, xs = Array.from({ length: n + 1 }, (_, i) => x0 + ((x1 - x0) * i) / n), Y = (x: number) => { const d = edge === "right" ? x1 - x : x - x0; return h * Math.min(1, d / 7) - 0.12; };
  for (let i = 0; i < n; i++) for (let z = z0; z < z1; z += 1) { const f = (x: number, zz: number) => V(x + wob(zz) * (edge === "right" ? (x - x0) / (x1 - x0) : (x1 - x) / (x1 - x0)), Y(x), zz); b.add(quad(f(xs[i], z + 1), f(xs[i + 1], z + 1), f(xs[i + 1], z), f(xs[i], z), (x1 - x0) / n / 4, 0.25), mat); }
};
const foam = (root: THREE.Object3D, x: number, z0: number, z1: number) => { const t = ctex("foamLine", 128, 1024, (g, r) => { g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineCap = "round"; for (const [o, w] of [[40, 13], [78, 7]]) { g.lineWidth = w; g.beginPath(); for (let y = 0; y <= 1024; y += 4) { const X = o + 6 * Math.sin((y / 1024) * TAU * 3 + o) + 2 * Math.sin((y / 1024) * TAU * 7); if (y) g.lineTo(X, y); else g.moveTo(X, y); } g.stroke(); } void r; }); const G = new THREE.PlaneGeometry(2.4, z1 - z0, 1, Math.round(z1 - z0)).rotateX(-Math.PI / 2), gp = G.attributes.position; for (let i = 0; i < gp.count; i++) gp.setX(i, gp.getX(i) + wob(gp.getZ(i) + (z0 + z1) / 2)); const m = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ map: rep(t, 1, (z1 - z0) / 26), transparent: true, depthWrite: false, opacity: 0.9 })); m.position.set(x, 0.05, (z0 + z1) / 2); m.layers.set(NOINK); root.add(m); };
const buildShores = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), r = rng(1979), sh = lam("shingle", () => ({ map: rep(beachT("#d9c8a4", ["#b9a888", "#efe4cc", "#a8a49c", "#c8b08a"], 210), 1, 1) })), sand = lam("sandF", () => ({ map: rep(beachT("#ecd39a", ["#d8bc80", "#f8e8bc"], 70), 1, 1) }));
  chalkCliff(b, COAST[0] - 170, COAST[0] + 420, -74, 34, 2, "#f7f4ea", "#9cc070"); beach(b, COAST[0] - 170, COAST[0] - 4, -72, 40, 0.62, sh, "right"); foam(root, COAST[0] - 4.6, -72, 40);
  chalkCliff(b, FRANCE[0] - 3, FRANCE[0] + 300, -56, 27, 9, "#e2dccf", "#8fb868"); beach(b, FRANCE[0] - 14, FRANCE[0] + 300, -58, 44, 0.62, sand, "left"); foam(root, FRANCE[0] - 13.4, -58, 44);
  // groynes and beach things
  for (let k = 0; k < 9; k++) b.add(new THREE.CylinderGeometry(0.16, 0.18, 1.7, 10).translate(COAST[0] - 19 + k * 2.3, 0.7 - 0.05 * k, -13 - 0.2 * (k % 2)), woodD());
  for (const [x, z, c] of [[7, -11, "#e0452f"], [11.5, -14, "#2f78c8"], [-3, -16, "#f0a83a"], [16, -10, "#5f9a5a"]] as const) { const m = at(IN(FRANCE, [x, 0.5, z])); box(b, m, -1, 0, -1, 1, 2.1, 1, col("hutW", "#fbf5e6")); for (let k = 0; k < 4; k++) box(b, m, -0.98 + k * 0.5, 0, 0.99, -0.73 + k * 0.5, 2.1, 1.04, col("hut" + c, c)); for (const s of [-1, 1]) b.add(quad(V(s * 1.25, 1.95, 1.25), V(0, 2.95, 1.25), V(0, 2.95, -1.25), V(s * 1.25, 1.95, -1.25)), lam("hutR" + c, () => ({ color: c, side: THREE.DoubleSide })), m); b.add(quad(V(-1, 2.1, 1), V(1, 2.1, 1), V(0, 2.9, 1), V(0, 2.9, 1)), col("hutW", "#fbf5e6"), m); }
  for (let k = 0; k < 40; k++) prop(b, kit, "grass_large", FRANCE[0] + 2 + r() * 40, 0.45, -19 - r() * 20, 0.6 + r() * 0.5, r() * TAU);
  // a far little lighthouse on the French cape
  const l = at(IN(FRANCE, [34, 26, -66])); b.add(new THREE.CylinderGeometry(1.3, 1.8, 10, 18).translate(0, 5, 0), col("hutW", "#fbf5e6"), l); b.add(new THREE.CylinderGeometry(1.5, 1.6, 2.2, 18).translate(0, 7, 0), col("hut#e0452f", "#e0452f"), l); b.add(new THREE.ConeGeometry(1.6, 1.8, 18).translate(0, 11.6, 0), col("hut#e0452f", "#e0452f"), l);
  b.build(root, true); void kit; void rod; void OPEN;
};

// ---------------- the airfield ----------------
const buildField = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), o = at(FIELD), r = rng(7), g = new THREE.PlaneGeometry(1000, 1000).rotateX(-Math.PI / 2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 190, uv.getY(i) * 190);
  b.add(g.translate(0, -0.03, 0), lam("fieldG", () => ({ map: rep(grassHD(), 1, 1), color: "#c8cc86" })), o);
  const tar = lam("tarmac", () => ({ map: rep(stoneHD("tarT", ["#b4b6bc", "#acaeb6", "#bcbec4", "#a8abb3"], "#a0a3ab"), 1, 1) })); b.add(quad(V(-60, 0.0, 24), V(110, 0.0, 24), V(110, 0.0, -46), V(-60, 0.0, -46), 34, 14), tar, o); const wh = col("lineW", "#fbf6e2"); for (let k = -6; k < 12; k++) b.add(quad(V(k * 9, 0.015, 7.2), V(k * 9 + 5, 0.015, 7.2), V(k * 9 + 5, 0.015, 6.7), V(k * 9, 0.015, 6.7)), wh, o);
  // hangars with round roofs, a tower, hills
  for (const [x, c] of [[-34, "#d98a5a"], [34, "#7fa4b8"], [62, "#d9b45a"], [92, "#b0705a"]] as const) { b.add(new THREE.CylinderGeometry(9, 9, 22, 26, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).scale(1, 0.85, 1).translate(x, 2, -62), col("hang" + c, c), o); box(b, o, x - 9, 0, -73, x + 9, 2.1, -51, col("hangW", "#efe6d2")); for (let k = 0; k < 6; k++) box(b, o, x - 6 + k * 2, 0, -51, x - 4.1 + k * 2, 6.6, -50.8, col("hangD" + (k % 2), k % 2 ? "#6f7f92" : "#7f90a4")); }
  box(b, o, 12, 0, -60, 17, 11, -55, col("hangW", "#efe6d2")); b.add(new THREE.CylinderGeometry(3.9, 3.1, 2.6, 8).translate(14.5, 12.2, -57.5), col("glassB", "#8fbcd8"), o); b.add(new THREE.CylinderGeometry(4.3, 4.3, 0.5, 8).translate(14.5, 13.7, -57.5), col("hangRf", "#c8503c"), o);
  for (let k = 0; k < 9; k++) b.add(new THREE.SphereGeometry(1, 26, 10, 0, TAU, 0, Math.PI / 2).scale(60 + r() * 30, 16 + r() * 16, 30).translate(-200 + k * 52, -2, -190 - r() * 40), lam("hillG" + (k % 2), () => ({ color: k % 2 ? "#a8b06a" : "#96a462" })), o);
  for (let k = 0; k < 24; k++) prop(b, kit, "tree_oak", FIELD[0] - 110 + k * 11 + r() * 5, 0, FIELD[2] - 96 - r() * 16, 6 + r() * 4, r() * 6);
  b.build(root, true);
};

// ---------------- rooms ----------------
const buildShed = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, SHED, "shedPaper", "#d8a868", "#b08a5e"), foamM = col("foamR", "#fff6df"), red = col("tapeR", "#e0452f"), carbon = col("carbon", "#3d4250");
  // racks of tubes, ribs hanging on the wall, a roll of film, shelves of tins
  for (const y of [1.35, 1.85, 2.35]) { for (const x of [-3.5, -0.6]) box(b, m, x - 0.05, y - 0.1, -3.4, x + 0.05, y - 0.04, -2.9, woodD()); for (let k = 0; k < 4; k++) rod(b, [-3.8, y + 0.02, -3.25 + k * 0.1], [-0.3, y + 0.02, -3.25 + k * 0.1], 0.04, k % 2 ? carbon : col("tubeB", "#5a7fa8"), m); }
  for (let k = 0; k < 5; k++) { const y = 1.25 + k * 0.36; b.add(new THREE.CapsuleGeometry(0.07, 1.0, 5, 12).rotateZ(Math.PI / 2).scale(1, 1, 0.4).translate(3.25, y, -3.3), k % 2 ? foamM : red, m); }
  crate(b, m, 3.1, -2.2, 0, 0.8, 0.2); b.add(new THREE.CylinderGeometry(0.2, 0.2, 1.5, 20).translate(-3.3, 0.76, -2.2), col("filmRoll", "#cfe6f6"), m); b.add(new THREE.CylinderGeometry(0.2, 0.2, 1.2, 20).translate(-2.8, 0.61, -2.5), col("filmRoll", "#cfe6f6"), m); for (let k = 0; k < 3; k++) b.add(new THREE.CylinderGeometry(0.13, 0.13, 0.25, 16).translate(2.9 + k * 0.28, 0.93, -2.2), col("tin" + k, ["#2f78c8", "#e0a83a", "#5f9a5a"][k]), m);
  b.build(root, false);
};
const buildOffice = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, OFFICE, "officePaper", "#7fa4a0", "#a87a50");
  for (const y of [1.45, 2.1, 2.75]) books(b, m, -3.7, -0.5, y, -3.2, Math.round(y * 10));
  // model gliders on threads, a kite on the wall, a green filing cabinet
  for (const [x, y, z, s, c] of [[-1.7, 3.3, -1.8, 1, "#e0452f"], [2.9, 3.4, -2.0, 0.8, "#f0c23a"]] as const) { const q = m.clone().multiply(new THREE.Matrix4().makeRotationY(0.6).setPosition(x, y, z)); b.add(boxGeo(V(-0.7 * s, 0, -0.09), V(0.7 * s, 0.025, 0.09), 0, true), col("glid" + c, c), q); rod(b, [0, 0, -0.25], [0, 0, 0.6], 0.02, woodD(), q); b.add(boxGeo(V(-0.2, 0, 0.5), V(0.2, 0.02, 0.6)), col("glid" + c, c), q); rod(b, [0, 0, 0], [0, 1.5, 0], 0.006, iron(), q, 4); }
  box(b, m, 2.9, 0, -3.3, 3.75, 1.35, -2.6, col("cabG", "#5f8a6a")); for (let k = 0; k < 3; k++) { box(b, m, 2.96, 0.07 + k * 0.43, -2.6, 3.69, 0.45 + k * 0.43, -2.57, col("cabG2", "#74a07e")); box(b, m, 3.22, 0.3 + k * 0.43, -2.57, 3.43, 0.34 + k * 0.43, -2.53, col("brassK", "#d9a441")); }
  b.build(root, false); void plank; void planksHD; void wood;
};

// ---------------- the snowfield ----------------
const buildSnow = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(SNOW), r = rng(24), sn = lam("snowF", () => ({ color: "#eef4ff" })), g = new THREE.PlaneGeometry(90, 90, 60, 60).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z); p.setY(i, 0.5 * Math.min(1, Math.max(0, (d - 4) / 10)) * (fbm(x * 0.12, z * 0.12) - 0.2)); } g.computeVertexNormals(); b.add(g, sn, m);
  for (let k = 0; k < 12; k++) b.add(new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2).scale(22 + r() * 10, 6 + r() * 9, 14).translate(-90 + k * 16, -0.6, -52 - r() * 18), sn, m);
  for (let k = 0; k < 24; k++) { const x = (r() - 0.5) * 40, z = -6 - r() * 26, h = 3 + r() * 3.5; if (Math.abs(x) < 2.4 && z > -14) continue; b.add(new THREE.CylinderGeometry(0.14, 0.18, h * 0.3, 8).translate(x, h * 0.12, z), woodD(), m); for (let j = 0; j < 3; j++) { b.add(new THREE.ConeGeometry(h * (0.27 - 0.065 * j), h * 0.42, 11).translate(x, h * (0.36 + 0.23 * j), z), col("pineS", "#4f8a68"), m); b.add(new THREE.ConeGeometry(h * (0.2 - 0.05 * j), h * 0.24, 11).translate(x, h * (0.46 + 0.23 * j), z), sn, m); } }
  b.build(root, true);
};

const soft = (key: string, a: string, c: string, dots: string) => ctex("soft" + key, 512, 768, (g, r) => { const gr = g.createLinearGradient(0, 0, 0, 768); gr.addColorStop(0, a); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, 512, 768); for (let k = 0; k < 24; k++) { const x = r() * 512, y = r() * 768, q = 16 + r() * 44, rg = g.createRadialGradient(x, y, q * 0.7, x, y, q); rg.addColorStop(0, dots); rg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = rg; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); } });
const buildSoft = (root: THREE.Object3D) => { for (const [o, key, a, c, d] of [[SLICE, "slice", "#8fc8ee", "#dff2fb", "rgba(255,255,255,0.3)"], [JET, "jet", "#ffd9a0", "#f7a878", "rgba(255,255,255,0.26)"]] as const) { const m = new THREE.Mesh(new THREE.PlaneGeometry(40, 36), new THREE.MeshBasicMaterial({ map: soft(key, a, c, d), fog: false })); m.position.set(o[0], 4, o[2] - 10); m.layers.set(NOINK); root.add(m); } };

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), g = new THREE.Group(), red = col("tapeR", "#e0452f"), wh = col("trimW", "#fbf5e6");
  if (name === "post") { b.add(new THREE.CylinderGeometry(0.15, 0.17, 1.6, 14).translate(0, 0.8, 0), woodD()); b.add(new THREE.CylinderGeometry(0.19, 0.19, 0.1, 14).translate(0, 1.6, 0), wood()); }
  else if (name === "tubes") { b.add(new THREE.CylinderGeometry(0.24, 0.2, 0.75, 20).translate(0, 0.38, 0), col("binB", "#2f78c8")); for (let k = 0; k < 7; k++) { const a = k * 0.9; rod(b, [0.1 * Math.cos(a), 0.4, 0.1 * Math.sin(a)], [0.24 * Math.cos(a), 1.15 + 0.09 * (k % 3), 0.2 * Math.sin(a)], 0.032, k % 3 === 1 ? red : col("carbon", "#3d4250")); } }
  else if (name === "cone") { b.add(new THREE.ConeGeometry(0.22, 0.75, 20).translate(0, 0.42, 0), red); b.add(new THREE.CylinderGeometry(0.105, 0.15, 0.15, 20).translate(0, 0.45, 0), wh); b.add(boxGeo(V(-0.27, 0, -0.27), V(0.27, 0.06, 0.27)), red); }
  else if (name === "bucket") { b.add(new THREE.CylinderGeometry(0.2, 0.15, 0.32, 20).translate(0, 0.16, 0), col("binB", "#2f78c8")); b.add(new THREE.TorusGeometry(0.2, 0.02, 8, 24).rotateX(Math.PI / 2).translate(0, 0.32, 0), wh); b.add(new THREE.ConeGeometry(0.17, 0.2, 18).translate(0, 0.4, 0), col("sandC", "#ecd39a")); b.add(new THREE.CylinderGeometry(0.17, 0.2, 0.3, 18).translate(0.5, 0.15, 0.1), col("sandC", "#ecd39a")); }
  else return null;
  b.build(g, false); g.scale.setScalar(s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => { setSight(rays); setSight([]); buildWater(root); buildShores(root, kit); buildField(root, kit); buildShed(root); buildOffice(root); buildSnow(root); buildSoft(root); };
export class ShortProps {
  group = new THREE.Group(); hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(p: PropPose) { marks.forEach((m, k) => { const t = (m.material as THREE.MeshBasicMaterial).map!; t.offset.set(p.t * (k ? 0.03 : 0.006), p.t * (k ? 0.02 : 0.004)); }); this.hero.update(p); }
}
