// The sets of "She Solved Napoleon's Dancing Sand": a palace room, Sophie's bedroom and study, a professor's office, an exam room, the
// university's front, a yard, a garden for the giant plate, Paris with its tower and the row of names on it. Things that move: hero.ts.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, house, Kit, Ray, setSight, prop } from "../../engine/build";
import { Pen } from "../../engine/toon";
import { rng, rep, ctex, grassHD, stoneHD } from "../../engine/paint";
import { HALL, STUDY, OFFICE, EXAM, UNI, YARD, MAC, PARIS, FRZ, V3, PropPose, dimAt } from "./story";
import { TAU, at, box, woodD, wood, iron, ROOM_GLOWS, glowPlane, glow, shell, books, crate } from "./setlib";
import { Hero, rod, col, plank, build } from "./hero";
import { portrait } from "./fx";
export { ROOM_GLOWS };
const IN = (o: V3, d: V3): V3 => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];
const grassM = () => lam("lawn", () => ({ map: rep(grassHD(), 1, 1), color: "#a9c678" })), HILLC = ["#8fae62", "#7f9f58"];
const hills = (b: Batch, m: THREE.Matrix4, z: number, y = -1, n = 9) => { for (let k = 0; k < n; k++) b.add(new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2).scale(70, 14 + 8 * (k % 3), 30).translate(-280 + k * 70, y, z), lam("hillM" + (k % 2), () => ({ color: HILLC[k % 2] })), m); };
const gold = () => col("brassK", "#e0a83a"), cream = () => col("crm", "#f8efdc");
/** a gilded picture of a landscape */
const picT = (k: number) => ctex("pic" + k, 256, 320, (g) => { g.fillStyle = ["#a8cfe4", "#f0c890"][k]; g.fillRect(0, 0, 256, 320); g.fillStyle = ["#f4efe0", "#f8a870"][k]; g.beginPath(); g.arc(180, 80, 34, 0, 7); g.fill(); g.fillStyle = ["#6a9a5a", "#8a6a8a"][k]; g.beginPath(); g.ellipse(70, 300, 170, 120, 0, 0, 7); g.fill(); g.fillStyle = ["#4f7f4a", "#5f4a70"][k]; g.beginPath(); g.ellipse(230, 330, 150, 110, 0, 0, 7); g.fill(); });
const frame = (b: Batch, m: THREE.Matrix4, x: number, y: number, z: number, w: number, h: number, mt: THREE.Material) => { box(b, m, x - w / 2 - 0.09, y - h / 2 - 0.09, z, x + w / 2 + 0.09, y + h / 2 + 0.09, z + 0.05, gold()); b.add(quad(V(x - w / 2, y - h / 2, z + 0.06), V(x + w / 2, y - h / 2, z + 0.06), V(x + w / 2, y + h / 2, z + 0.06), V(x - w / 2, y + h / 2, z + 0.06)), mt, m); };
const buildHall = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, HALL, "hallP", "#4f8f94", "#c89a64"), g = gold(), w = cream(); box(b, m, -2.4, 0.012, -2.4, 2.5, 0.022, 4.6, g); box(b, m, -2.25, 0.02, -2.25, 2.35, 0.028, 4.45, col("rugR", "#7e4450"));
  for (const x of [-3.5, -2.15, 0.45, 3.1]) { b.add(new THREE.CylinderGeometry(0.17, 0.19, 3.7, 20).translate(x, 2.0, -3.15), w, m); b.add(new THREE.CylinderGeometry(0.26, 0.18, 0.28, 20).translate(x, 3.95, -3.15), g, m); b.add(new THREE.CylinderGeometry(0.2, 0.27, 0.3, 20).translate(x, 0.15, -3.15), g, m); }
  frame(b, m, -0.85, 2.45, -3.36, 1.15, 1.5, lam("picM0", () => ({ map: picT(0) }))); frame(b, m, -2.82, 2.45, -3.36, 0.8, 1.2, lam("picM1", () => ({ map: picT(1) })));
  // a marble head on a pillar, a gilded chair
  b.add(new THREE.CylinderGeometry(0.24, 0.28, 1.1, 18).translate(2.95, 0.55, -1.7), w, m); b.add(new THREE.SphereGeometry(0.2, 18, 14).scale(0.9, 1.15, 0.95).translate(2.95, 1.62, -1.7), w, m); b.add(new THREE.CylinderGeometry(0.1, 0.26, 0.3, 16).translate(2.95, 1.24, -1.7), w, m); box(b, m, -2.95, 0.45, -1.9, -2.35, 0.55, -1.3, col("rugR", "#7e4450")); box(b, m, -2.95, 0.5, -1.96, -2.35, 1.35, -1.88, g); for (const x of [-2.92, -2.38]) for (const z of [-1.88, -1.34]) box(b, m, x - 0.03, 0, z - 0.03, x + 0.03, 0.47, z + 0.03, g);
  b.build(root, true);
};
/** the night outside a window */
const nightView = () => ctex("nightWin", 256, 320, (g) => { const q = g.createLinearGradient(0, 0, 0, 320); q.addColorStop(0, "#16235a"); q.addColorStop(1, "#3a4f92"); g.fillStyle = q; g.fillRect(0, 0, 256, 320); g.fillStyle = "#fdf6d0"; for (let k = 0; k < 16; k++) { g.beginPath(); g.arc((k * 97) % 250, (k * 61) % 190, 2 + (k % 3), 0, 7); g.fill(); } g.beginPath(); g.arc(178, 74, 30, 0, 7); g.fill(); g.fillStyle = "#1d2a5c"; g.beginPath(); g.ellipse(90, 320, 190, 90, 0, 0, 7); g.fill(); });
const buildStudy = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, STUDY, "studyP", "#8a7ab0", "#a87a52", nightView()), d = woodD(), t = wood(), g = gold(), st = lam("hearth", () => ({ map: rep(stoneHD("hearthT", ["#b8a890", "#a8987e", "#c8b8a0", "#988870"], "#6a5c4c"), 0.8, 0.8), color: "#e8dcc8" }));
  box(b, m, -1.8, 0.92, 0.1, 1.8, 1.04, 1.0, t); for (const x of [-1.68, 1.68]) for (const z of [0.2, 0.9]) box(b, m, x - 0.07, 0, z - 0.07, x + 0.07, 0.92, z + 0.07, d); box(b, m, -1.78, 0.3, 0.9, 1.78, 0.92, 0.97, t); for (const x of [-0.9, 0.9]) { box(b, m, x - 0.6, 0.42, 0.96, x + 0.6, 0.8, 1.0, d); b.add(new THREE.SphereGeometry(0.05, 12, 8).translate(x, 0.61, 1.02), g, m); }
  // an open book
  for (const sx of [-1, 1]) { b.add(boxGeo(V(Math.min(0, sx * 0.3), 0, -0.17), V(Math.max(0, sx * 0.3), 0.05, 0.17)).rotateZ(sx * 0.13).translate(0.1, 1.05, 0.68), cream(), m); for (let k = 0; k < 4; k++) b.add(boxGeo(V(Math.min(sx * 0.05, sx * 0.26), 0.05, -0.12 + k * 0.07), V(Math.max(sx * 0.05, sx * 0.26), 0.056, -0.1 + k * 0.07)).rotateZ(sx * 0.13).translate(0.1, 1.05, 0.68), col("grvI", "#6a6f8a"), m); } box(b, m, -0.24, 1.04, 0.49, 0.44, 1.055, 0.87, col("bkB", "#2f5f6a"));
  // the hearth
  box(b, m, -2.35, 0, -3.35, -1.95, 1.5, -2.85, st); box(b, m, -0.85, 0, -3.35, -0.45, 1.5, -2.85, st); box(b, m, -2.35, 1.15, -3.35, -0.45, 1.5, -2.85, st); box(b, m, -2.5, 1.5, -3.38, -0.3, 1.62, -2.75, d); box(b, m, -1.95, 0, -3.36, -0.85, 1.15, -3.3, col("soot", "#2e2630")); box(b, m, -2.0, 0, -3.3, -0.8, 0.06, -2.7, st); for (let k = 0; k < 3; k++) rod(b, [-1.75, 0.12 + 0.09 * (k % 2), -3.05 + 0.08 * k], [-1.05, 0.12 + 0.07 * ((k + 1) % 2), -3.05 + 0.06 * k], 0.07, plank("#8a5a3a"), m);
  books(b, m, 2.75, 3.75, 1.5, -3.2, 5); books(b, m, 2.75, 3.75, 2.15, -3.2, 8); box(b, m, 0.0, 2.3, -3.38, 0.8, 2.42, -3.3, d); b.add(new THREE.SphereGeometry(0.05, 12, 8).translate(0.38, 2.3, -3.24), g, m);
  frame(b, m, -1.5, 2.55, -3.36, 1.2, 0.85, lam("picM0", () => ({ map: picT(0) }))); // above the hearth
  // the bed
  box(b, m, 2.3, 0.25, -2.4, 3.9, 0.6, 0.0, t); box(b, m, 2.3, 0.25, -2.5, 3.9, 1.35, -2.4, d); box(b, m, 2.32, 0.6, -2.35, 3.88, 0.78, -0.05, col("quA", "#5f8fc0")); box(b, m, 2.5, 0.78, -2.3, 3.7, 0.95, -1.8, cream()); b.build(root, true);
};
const buildOffice = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, OFFICE, "officeP", "#b06a4e", "#9a7450"), d = woodD(), t = plank("#a8683c"), g = gold(); for (let k = 0; k < 4; k++) { books(b, m, -3.5, -2.0, 1.25 + k * 0.6, -3.2, 20 + k); books(b, m, -1.9, -0.35, 1.25 + k * 0.6, -3.2, 30 + k); } for (const x of [-3.62, -1.95, -0.22]) box(b, m, x - 0.05, 1.0, -3.38, x + 0.05, 3.7, -3.02, d);
  box(b, m, -1.75, 0.92, 0.1, 1.75, 1.04, 1.0, t); box(b, m, -1.7, 0.05, 0.85, 1.7, 0.92, 0.95, t); for (let k = 0; k < 3; k++) { box(b, m, -1.55 + k * 1.08, 0.2, 0.94, -0.6 + k * 1.08, 0.8, 0.98, d); } for (let k = 0; k < 5; k++) box(b, m, 1.05 + 0.02 * (k % 2), 1.04 + k * 0.07, 0.3, 1.5 + 0.03 * (k % 2), 1.105 + k * 0.07, 0.7, [col("bkA", "#8c3b4a"), col("bkB", "#2f5f6a"), col("bkC", "#c9983a")][k % 3]);
  b.add(new THREE.SphereGeometry(0.26, 24, 16).translate(-1.3, 1.5, 0.45), col("globe", "#6fb0d0"), m); b.add(new THREE.TorusGeometry(0.3, 0.02, 8, 30).rotateY(0.5).translate(-1.3, 1.5, 0.45), g, m); b.add(new THREE.CylinderGeometry(0.05, 0.16, 0.2, 16).translate(-1.3, 1.13, 0.45), g, m); b.build(root, true);
};
const buildExam = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, EXAM, "examP", "#6f9a86", "#b98a5c"), d = woodD(), t = plank("#c08a50"); for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) { const x = -2.0 + k * 2.0 - (r === 3 ? -1.3 : 0), z = r === 3 ? 0.7 : -2.5 + r * 1.15; box(b, m, x - 0.55, 0.72, z - 0.25, x + 0.55, 0.79, z + 0.25, t); for (const s of [-1, 1]) for (const q of [-0.2, 0.2]) box(b, m, x + s * 0.5 - 0.03, 0, z + q - 0.03, x + s * 0.5 + 0.03, 0.72, z + q + 0.03, d); box(b, m, x - 0.28, 0.4, z - 0.72, x + 0.28, 0.46, z - 0.38, d); box(b, m, x - 0.28, 0.46, z - 0.74, x + 0.28, 0.98, z - 0.69, d); for (const s of [-1, 1]) box(b, m, x + s * 0.25 - 0.025, 0, z - 0.7, x + s * 0.25 + 0.025, 0.4, z - 0.42, d); box(b, m, x - 0.15, 0.79, z - 0.14, x + 0.15, 0.8, z + 0.16, cream()); }
  box(b, m, -2.8, 1.75, -3.38, 0.3, 3.3, -3.3, d); box(b, m, -2.7, 1.85, -3.3, 0.2, 3.2, -3.27, col("slate", "#3a5a52")); b.build(root, true);
};
const buildUni = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(UNI), st = lam("manW", () => ({ map: rep(stoneHD("manT", ["#d8c8a4", "#cbba94", "#e4d6b6", "#c0ae88"], "#a8946e"), 1.6, 1.6), color: "#f8ecd0" })), tr = col("colW", "#f4ecdc"), g = col("manG", "#7fb8d8"), dk = col("doorK", "#4a3040"), red = col("awn0", "#d8452f"); b.add(quad(V(-90, -0.02, 60), V(90, -0.02, 60), V(90, -0.02, -120), V(-90, -0.02, -120), 60, 60), grassM(), m); b.add(quad(V(-30, 0.01, 7.2), V(30, 0.01, 7.2), V(30, 0.01, 1.4), V(-30, 0.01, 1.4), 20, 4), lam("gravel", () => ({ map: rep(stoneHD("gravelT", ["#e0cfae", "#d6c4a2", "#e8d8ba", "#cdbb98"], "#c4b290"), 3, 3), color: "#f4e2c0" })), m);
  box(b, m, -8, 0, -10, 8, 7.6, -2, st); box(b, m, -8.3, 7.6, -10.3, 8.3, 8.0, -1.7, tr); for (const x of [-5.6, -2.9, 2.9, 5.6]) for (const y of [1.0, 4.5]) { box(b, m, x - 0.85, y, -2.05, x + 0.85, y + 2.3, -1.9, tr); box(b, m, x - 0.7, y + 0.15, -1.95, x + 0.7, y + 2.15, -1.86, g); box(b, m, x - 0.04, y + 0.1, -1.9, x + 0.04, y + 2.2, -1.82, tr); box(b, m, x - 0.7, y + 1.1, -1.9, x + 0.7, y + 1.18, -1.82, tr); } box(b, m, -0.85, 4.5, -2.05, 0.85, 6.8, -1.9, tr); box(b, m, -0.7, 4.65, -1.95, 0.7, 6.65, -1.86, g);
  box(b, m, -1.15, 0.3, -2.1, 1.15, 3.5, -1.88, tr); box(b, m, -0.92, 0.3, -1.95, 0.92, 3.3, -1.84, dk); box(b, m, -1.9, 0.3, -1.85, -1.0, 3.3, -1.75, red); for (const x of [-1.95, -1.5, 1.5, 1.95]) b.add(new THREE.CylinderGeometry(0.17, 0.2, 3.6, 18).translate(x, 1.95, -0.7), tr, m); box(b, m, -2.2, 3.7, -2, 2.2, 4.1, -0.35, tr); box(b, m, -2.2, 0, -2, 2.2, 0.3, -0.2, tr); box(b, m, -2.5, 0, -0.2, 2.5, 0.15, 0.25, tr);
  for (const x of [-7.3, -4.3, 4.3, 7.3]) prop(b, kit, "plant_bushLarge", UNI[0] + x, 0, -1.1, 1.2, x); for (let k = 0; k < 12; k++) prop(b, kit, ["tree_oak", "tree_fat"][k % 2], UNI[0] + (k < 6 ? -11 - 4 * k : 11 + 4 * (k - 6)), 0, -8 - (k % 3) * 4, 7.5, k); for (let k = 0; k < 24; k++) prop(b, kit, ["flower_redA", "flower_yellowA", "flower_purpleA"][k % 3], UNI[0] - 7.6 + k * 0.66, 0, Math.abs(-7.6 + k * 0.66) < 2.6 ? 1.1 : 0.3, 0.45, k); b.build(root, true);
};
const buildYard = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(YARD), r = rng(5); b.add(quad(V(-60, 0, 30), V(60, 0, 30), V(60, 0, -8), V(-60, 0, -8), 60, 19), lam("yardF", () => ({ map: rep(stoneHD("yardT", ["#d8c4a0", "#cdb892", "#e2d0b0", "#c4ae88"], "#a8946e"), 1, 1), color: "#f0dcb8" })), m); b.add(quad(V(-260, -0.02, -8), V(260, -0.02, -8), V(260, -0.02, -190), V(-260, -0.02, -190), 87, 60), grassM(), m); hills(b, m, -130);
  for (let k = 0; k < 5; k++) house(b, YARD[0] - 21 + k * 10.5, -17, 0, 9.6, 8, 6.6 + (k % 2), (k * 3 + 1) % 10, 0); for (const [x, z] of [[-4.2, -7.5], [4.4, -7.8]]) prop(b, kit, "tree_fat", YARD[0] + x, 0, z, 4.6, 1); for (let k = 0; k < 20; k++) prop(b, kit, k % 2 ? "flower_yellowA" : "flower_redA", YARD[0] - 6 + k * 0.62, 0, -8.5 - 0.5 * r(), 0.5, r() * 6); b.build(root, true);
};
const buildMac = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(MAC), r = rng(8); b.add(quad(V(-260, -0.02, 60), V(260, -0.02, 60), V(260, -0.02, -190), V(-260, -0.02, -190), 87, 84), grassM(), m); hills(b, m, -130); b.add(new THREE.CircleGeometry(3.6, 60).rotateX(-Math.PI / 2).translate(0, 0.012, 0), lam("yardF", () => ({ map: rep(stoneHD("yardT", ["#d8c4a0", "#cdb892", "#e2d0b0", "#c4ae88"], "#a8946e"), 1, 1), color: "#f0dcb8" })), m);
  for (let k = 0; k < 18; k++) prop(b, kit, ["tree_oak", "tree_fat", "tree_default"][k % 3], MAC[0] - 46 + k * 5.4 + 2 * r(), 0, -16 - 14 * r(), 6 + 2.6 * r(), r() * 6); for (let k = 0; k < 40; k++) { const a = (k / 40) * TAU; prop(b, kit, ["flower_yellowA", "flower_redA", "flower_purpleA"][k % 3], MAC[0] + 4.0 * Math.cos(a), 0, 4.0 * Math.sin(a), 0.5, r() * 6); } b.build(root, true);
};
const buildParis = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(PARIS), ir = col("eifI", "#b5683c"), ir2 = col("eifJ", "#d08a50"), r = rng(1889);
  b.add(quad(V(-260, 0, 140), V(260, 0, 140), V(260, 0, -260), V(-260, 0, -260), 130, 100), grassM(), m); b.add(quad(V(-7, 0.03, 140), V(7, 0.03, 140), V(7, 0.03, -80), V(-7, 0.03, -80), 5, 70), lam("sandP", () => ({ map: rep(stoneHD("sandPT", ["#eed6a4", "#e8cd98", "#f2ddb0", "#e4c88e"], "#e0c488"), 1, 1) })), m);
  const N = 16, H = 48, ys = Array.from({ length: N + 1 }, (_, k) => (k / N) * H), P = (sx: number, sz: number, y: number): V3 => [sx * legX(y), y, sz * legX(y)];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let k = 0; k < N; k++) { const a = P(sx, sz, ys[k]), c = P(sx, sz, ys[k + 1]), w = ys[k] < 17 ? 1.5 : 0.35, w2 = ys[k + 1] < 17 ? 1.5 : 0.35; for (const [ox, oz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) rod(b, [a[0] + ox * w, a[1], a[2] + oz * w], [c[0] + ox * w2, c[1], c[2] + oz * w2], ys[k] < 17 ? 0.2 : 0.15, ir, m, 6); for (const z of [-1, 1]) { rod(b, [a[0] - w, a[1], a[2] + z * w], [c[0] + w2, c[1], c[2] + z * w2], 0.1, ir2, m, 5); rod(b, [a[0] + w, a[1], a[2] + z * w], [c[0] - w2, c[1], c[2] + z * w2], 0.1, ir2, m, 5); } }
  for (let k = 7; k < N; k++) { const a = legX(ys[k]), c = legX(ys[k + 1]); for (const z of [-1, 1]) { rod(b, [-a, ys[k], z * a], [c, ys[k + 1], z * c], 0.1, ir2, m, 5); rod(b, [a, ys[k], z * a], [-c, ys[k + 1], z * c], 0.1, ir2, m, 5); } }
  for (const [y, t] of [[9.5, 1.3], [20, 1.0], [H, 0.8]]) { const w = legX(y) + (y < 15 ? 2.4 : 1.1); b.add(boxGeo(V(-w, y, -w), V(w, y + t, w), 0, true), ir, m); b.add(boxGeo(V(-w - 0.3, y + t, -w - 0.3), V(w + 0.3, y + t + 0.25, w + 0.3)), ir2, m); } b.add(new THREE.TorusGeometry(9.0, 0.3, 8, 48, Math.PI).scale(1.16, 1, 1).translate(0, 0.1, legX(4) + 1.2), ir, m);
  b.add(new THREE.CylinderGeometry(0.9, 1.1, 2.2, 14).translate(0, H + 1.8, 0), ir2, m); b.add(new THREE.SphereGeometry(0.95, 18, 10, 0, TAU, 0, Math.PI / 2).translate(0, H + 2.9, 0), ir, m); rod(b, [0, H + 3.6, 0], [0, H + 8.5, 0], 0.12, ir, m); for (const [k, c] of [[0, "#3f74b8"], [1, "#fbf6ea"], [2, "#d8452f"]] as const) b.add(boxGeo(V(0.1 + k * 1.0, H + 6.4, -0.04), V(1.1 + k * 1.0, H + 8.3, 0.04)), col("fr" + k, c), m);
  for (let k = 0; k < 34; k++) for (const s of [-1, 1]) if (k % 2 === (s > 0 ? 0 : 1)) prop(b, kit, "tree_fat", PARIS[0] + s * (15 + r() * 3 + (k % 3) * 3), 0, PARIS[2] + 40 - k * 4.6, 4.6 + r(), r() * 6); setSight([]); for (let k = 0; k < 16; k++) house(b, PARIS[0] - 75 + k * 10, PARIS[2] - 70, 0, 9.4, 9, 9 + (k % 3) * 1.3, k * 2, 0); b.build(root, true);
};
const legX = (y: number) => 0.7 + 12.5 * Math.exp(-y / 15);
/** a man's round portrait in gold, for the tower's row of names */
const menT = (k: number) => ctex("men" + k, 256, 256, (g) => { g.fillStyle = "#f0c860"; g.fillRect(0, 0, 256, 256); portrait(new Pen(g), 128, 128, 112, k); });
const buildFrz = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(FRZ), ir = col("eifI", "#b5683c"), ir2 = col("eifJ", "#d08a50"), g = gold(); setSight([]); b.add(quad(V(-9, 0, 4), V(9, 0, 4), V(9, 0, -0.4), V(-9, 0, -0.4), 9, 2.4), plank("#c8935c"), m);
  box(b, m, -9, 1.2, -0.5, 9, 3.3, -0.3, ir); box(b, m, -9, 3.3, -0.6, 9, 3.55, -0.1, ir2); box(b, m, -9, 0.95, -0.6, 9, 1.2, -0.1, ir2); for (let k = 0; k < 12; k++) { const x = -8.8 + k * 1.52; rod(b, [x, 3.55, -0.35], [x + 1.52, 6.4, -0.35], 0.09, ir2, m, 6); rod(b, [x + 1.52, 3.55, -0.35], [x, 6.4, -0.35], 0.09, ir, m, 6); rod(b, [x, 0, -0.35], [x + 0.76, 0.95, -0.35], 0.07, ir2, m, 6); rod(b, [x + 1.52, 0, -0.35], [x + 0.76, 0.95, -0.35], 0.07, ir, m, 6); } box(b, m, -9, 6.4, -0.6, 9, 6.8, -0.1, ir);
  for (let k = 0; k < 10; k++) { const x = -6.16 + k * 1.52; if (k === 5) { box(b, m, x - 0.64, 1.45, -0.3, x + 0.64, 3.05, -0.27, col("gap", "#7a4630")); for (const sx of [-0.52, 0.52]) for (const y of [1.6, 2.9]) b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 12).rotateX(Math.PI / 2).translate(x + sx, y, -0.26), ir2, m); continue; } box(b, m, x - 0.66, 1.43, -0.3, x + 0.66, 3.07, -0.2, g); box(b, m, x - 0.58, 1.51, -0.2, x + 0.58, 2.99, -0.17, col("plq", "#f0c860")); b.add(quad(V(x - 0.5, 1.86, -0.16), V(x + 0.5, 1.86, -0.16), V(x + 0.5, 2.86, -0.16), V(x - 0.5, 2.86, -0.16)), lam("menM" + k, () => ({ map: menT(k) })), m); for (const y of [1.62, 1.74]) box(b, m, x - 0.42 + 0.06 * (k % 2), y, -0.17, x + 0.4 - 0.05 * (k % 3), y + 0.045, -0.15, col("grv", "#a8702a")); }
  rod(b, [-9, 1.0, 3.9], [9, 1.0, 3.9], 0.001, ir, m, 6); b.build(root, true);
};
export const fgProp = (_name: string, _s: number): THREE.Object3D | null => null;
export const buildSets = (root: THREE.Object3D, kit: Kit, _rays: Ray[]) => { setSight([]); buildHall(root); buildStudy(root); buildOffice(root); buildExam(root); buildUni(root, kit); buildYard(root, kit); buildMac(root, kit); buildParis(root, kit); buildFrz(root); };
export class ShortProps {
  group = new THREE.Group(); hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(p: PropPose) { this.hero.update(p); glow("roomLampstudyP", "#ffd9a0", 2.2).emissiveIntensity = dimAt(p.id, p.f) ** 2; for (const g of ROOM_GLOWS) if (g.position.x > STUDY[0] - 5 && g.position.x < STUDY[0] + 5) g.visible = dimAt(p.id, p.f) > 0.7; }
}
void IN; void boxGeo; void iron; void glowPlane; void build; void crate; void grassHD;
