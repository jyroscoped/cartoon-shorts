// The sets of "They Blamed the Pigeons": the hill, the inside of the horn, the receiver cab, a line-up wall, a kitchen, the inside of a
// giant oven, a country road, Princeton, the prize stage, a museum and a living room. Things that move: hero.ts.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, house, Kit, Ray, setSight, prop } from "../../engine/build";
import { ctex, rng, rep, grassHD, stoneHD } from "../../engine/paint";
import { HILL, INSIDE, LAB, LINE, KITCH, PRIN, STAGE, MUS, LIV, OVIN, ROAD, V3, PropPose } from "./story";
import { TAU, at, box, woodD, wood, iron, ROOM_GLOWS, glowPlane, glow, shell, books } from "./setlib";
import { Hero, rod, col, plank, bx, metalM, build } from "./hero";
export { ROOM_GLOWS };
const IN = (o: V3, d: V3): V3 => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];
const grassM = () => lam("lawn", () => ({ map: rep(grassHD(), 1, 1), color: "#b4cc7c" }));
const HILLC = ["#9cb868", "#8aa85c"];
const hills = (b: Batch, m: THREE.Matrix4, z = -150) => { for (let k = 0; k < 9; k++) b.add(new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2).scale(70, 12 + 7 * (k % 3), 30).translate(-280 + k * 70, -1, z), lam("hillM" + (k % 2), () => ({ color: HILLC[k % 2] })), m); };
const buildHill = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(HILL), r = rng(7); setSight([]);
  b.add(quad(V(-260, 0, 90), V(260, 0, 90), V(260, 0, -43), V(-260, 0, -43), 87, 22), grassM(), m); b.add(quad(V(-260, -0.05, -40), V(260, -0.05, -40), V(260, -0.05, -190), V(-260, -0.05, -190), 87, 25), grassM(), m); hills(b, m);
  b.add(new THREE.CircleGeometry(8.6, 48).rotateX(-Math.PI / 2).translate(0, 0.012, 0), lam("gravel", () => ({ map: rep(stoneHD("gravelT", ["#e0cfae", "#d6c4a2", "#e8d8ba", "#cdbb98"], "#c4b290"), 3, 3), color: "#f4e2c0" })), m);
  for (let k = 0; k < 34; k++) { const x = -75 + k * 4.6 + 2 * r(), z = -24 - 14 * r(); if (Math.abs(x) < 11 || (x > 2 && x < 50)) continue; prop(b, kit, ["tree_oak", "tree_fat", "tree_default"][k % 3], x, 0, z, 5 + 2.6 * r(), r() * 6); }
  for (let k = 0; k < 60; k++) { const a = r() * TAU, d = 9.5 + r() * 9, x = d * Math.cos(a), z = Math.abs(d * Math.sin(a)), sz = 0.35 + r() * 0.25, ro = r() * 6; if (!(x > 0.8 && x < 5 && z > 12.5)) prop(b, kit, ["flower_yellowA", "flower_purpleA", "flower_redA"][k % 3], x, 0, z, sz, ro); }
  for (const [x, z, s] of [[-34, -28, 2], [-48, -32, 5], [-22, -36, 9]] as const) house(b, x, z, 0, 9, 8, 7, s, 0);
  for (let k = 0; k < 9; k++) { const x = -40 + k * 10; rod(b, [x, 0, -17], [x, 1.1, -17], 0.08, plank("#a87a50"), m); if (k < 8) for (const y of [0.45, 0.85]) rod(b, [x, y, -17], [x + 10, y, -17], 0.05, plank("#a87a50"), m); }
  b.build(root, true);
};
/** inside the horn: four metal walls closing in toward -z */
const buildInside = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(INSIDE), z0 = 5.5, z1 = -6.5, w0 = 2.9, w1 = 1.15, h0 = 5.2, h1 = 2.3, wl = metalM("#e4e9ea", false), fl = metalM("#c0cad0", false), cl = metalM("#cdd6da", false);
  b.add(quad(V(-w0, 0, z0), V(w0, 0, z0), V(w1, 0, z1), V(-w1, 0, z1), 2, 4), fl, m); b.add(quad(V(-w0, h0, z0), V(-w1, h1, z1), V(w1, h1, z1), V(w0, h0, z0), 4, 2), cl, m); b.add(quad(V(-w0, 0, z0), V(-w1, 0, z1), V(-w1, h1, z1), V(-w0, h0, z0), 4, 2), wl, m); b.add(quad(V(w1, 0, z1), V(w0, 0, z0), V(w0, h0, z0), V(w1, h1, z1), 4, 2), wl, m); b.add(quad(V(-w1, 0, z1), V(w1, 0, z1), V(w1, h1, z1), V(-w1, h1, z1), 1, 1), cl, m);
  for (let k = 0; k < 6; k++) { const u = (k + 0.5) / 6, z = z0 + (z1 - z0) * u, w = w0 + (w1 - w0) * u - 0.03, h = h0 + (h1 - h0) * u - 0.03, rb = col("hornRib", "#8795a4"); for (const s of [-1, 1]) rod(b, [s * w, 0, z], [s * w, h, z], 0.06, rb, m); rod(b, [-w, h, z], [w, h, z], 0.06, rb, m); }
  // the ledge with the nest
  box(b, m, -1.25, 0, -4.4, 1.25, 0.62, -3.0, metalM("#aab8c2", false));
  b.build(root, true); ROOM_GLOWS.push(glowPlane(root, IN(INSIDE, [0, 0.02, 2.0]), 5, 6, true, 0.25));
};
const buildLab = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, LAB, "labP", "#8fbcb0", "#b58a62"), g = col("rackG", "#5f7f8c"), d = col("rackD", "#33404e"), c = col("rackC", "#f4ead2"), br = col("brassK", "#e0a83a"), lamp = [glow("lR", "#ff5a3a", 1.6), glow("lG", "#5affa0", 1.4), glow("lY", "#ffd05a", 1.6)];
  box(b, m, -2.7, 0, -3.1, 0.5, 2.95, -2.3, g); for (let k = 0; k < 3; k++) { const x = -2.6 + k * 1.05; box(b, m, x, 0.2, -2.32, x + 0.95, 1.2, -2.24, d); box(b, m, x, 2.5, -2.32, x + 0.95, 2.85, -2.24, d); for (let j = 0; j < 4; j++) b.add(new THREE.SphereGeometry(0.045, 10, 8).translate(x + 0.16 + j * 0.2, 2.68, -2.22), lamp[(k + j) % 3], m); for (let j = 0; j < 6; j++) b.add(new THREE.CylinderGeometry(0.075, 0.075, 0.07, 16).rotateX(Math.PI / 2).translate(x + 0.2 + (j % 3) * 0.27, 0.48 + 0.4 * Math.floor(j / 3), -2.2), j % 2 ? br : c, m); }
  // the loudspeaker in the middle, dials on both sides
  box(b, m, -1.45, 1.3, -2.32, -0.35, 2.42, -2.18, plank("#c0834c")); b.add(new THREE.TorusGeometry(0.43, 0.05, 10, 36).translate(-0.9, 1.86, -2.17), br, m); b.add(new THREE.CircleGeometry(0.43, 36).translate(-0.9, 1.86, -2.165), col("spkC", "#4a3a3a"), m); b.add(new THREE.ConeGeometry(0.2, 0.1, 24).rotateX(Math.PI / 2).translate(-0.9, 1.86, -2.12), col("spkD", "#8a6a5a"), m);
  for (const x of [-2.05, 0.08]) for (const y of [1.6, 2.1]) { b.add(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 24).rotateX(Math.PI / 2).translate(x, y, -2.27), c, m); b.add(new THREE.TorusGeometry(0.19, 0.022, 8, 28).translate(x, y, -2.23), d, m); rod(b, [x, y - 0.07, -2.22], [x + 0.09, y + 0.1, -2.22], 0.012, col("needle", "#d8452f"), m, 6); }
  // the cold flask
  b.add(new THREE.CylinderGeometry(0.34, 0.38, 1.25, 28).translate(2.1, 0.66, -1.5), metalM("#f0f4f6", false), m); b.add(new THREE.SphereGeometry(0.34, 24, 12, 0, TAU, 0, Math.PI / 2).scale(1, 0.55, 1).translate(2.1, 1.28, -1.5), metalM("#f0f4f6", false), m); b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 14).translate(2.1, 1.55, -1.5), br, m); rod(b, [2.1, 1.66, -1.5], [2.1, 1.66, -2.5], 0.05, br, m); rod(b, [2.1, 1.66, -2.5], [0.4, 1.66, -2.6], 0.05, br, m); b.build(root, true);
};
const buildLine = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(LINE), wl = col("lnW", "#e6d3a4"), ln = col("lnL", "#8f5a44"); b.add(quad(V(-7, 0, -1.3), V(7, 0, -1.3), V(7, 7, -1.3), V(-7, 7, -1.3)), wl, m); b.add(quad(V(-7, 0, 8), V(7, 0, 8), V(7, 0, -1.3), V(-7, 0, -1.3), 4, 3), lam("lnF", () => ({ map: plank("#a8785a") && (plank("#a8785a") as THREE.MeshLambertMaterial).map, color: "#a8785a" })), m);
  for (let k = 0; k < 9; k++) box(b, m, -7, 0.55 + k * 0.5, -1.3, 7, (k % 2 ? 0.575 : 0.6) + k * 0.5, -1.27, ln); for (let k = 1; k < 36; k++) box(b, m, k % 4 ? -0.09 : -0.2, 0.55 + k * 0.125, -1.29, k % 4 ? 0.09 : 0.2, 0.575 + k * 0.125, -1.25, ln); box(b, m, -7, 0, -1.3, 7, 0.2, -1.2, woodD()); box(b, m, -1.05, 0, -0.75, 1.05, 0.62, 0.3, plank("#b8743c")); for (const y of [0.12, 0.5]) box(b, m, -1.09, y - 0.05, -0.79, 1.09, y + 0.05, 0.34, woodD());
  b.add(new THREE.CylinderGeometry(0.02, 0.02, 2, 8).translate(0, 5.2, 0.6), iron(), m); b.add(new THREE.ConeGeometry(0.6, 0.42, 28, 1, true).translate(0, 4.05, 0.6), col("lmpS", "#d8452f", true), m); b.add(new THREE.SphereGeometry(0.2, 18, 12).translate(0, 3.9, 0.6), glow("lnLamp", "#ffe0a0", 2.3), m); b.build(root, true); ROOM_GLOWS.push(glowPlane(root, IN(LINE, [0, 1.9, -1.2]), 4.6, 5.4, false, 0.5, 0), glowPlane(root, IN(LINE, [0, 3.9, 0.8]), 2, 2, false, 0.6, 0));
};
const buildKitch = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, KITCH, "kitP", "#f0cf7a", "#c88a5a"), cb = col("cabGr", "#5f9a8a"), tp = plank("#d8a468"), c = col("chW", "#fbf3e0"), br = col("brassK", "#e0a83a"); for (const [x0, x1] of [[-3.9, -0.62], [1.32, 3.9]]) { box(b, m, x0, 0, -3.1, x1, 1.55, -2.0, cb); box(b, m, x0 - 0.03, 1.55, -3.12, x1 + 0.03, 1.65, -1.94, tp); for (let x = x0 + 0.12; x < x1 - 0.6; x += 0.82) { box(b, m, x, 0.18, -2.02, x + 0.7, 1.4, -1.96, col("cabG2", "#74b0a0")); b.add(new THREE.SphereGeometry(0.045, 12, 8).translate(x + 0.6, 0.85, -1.93), br, m); } }
  box(b, m, -3.6, 2.5, -3.3, -0.9, 2.58, -2.9, tp); for (let k = 0; k < 6; k++) b.add(new THREE.CylinderGeometry(0.14, 0.12, 0.3, 18).translate(-3.35 + k * 0.45, 2.74, -3.1), [c, col("potR", "#d8452f"), col("potB", "#3f74b8")][k % 3], m); b.add(new THREE.CylinderGeometry(0.24, 0.2, 0.26, 22).translate(-1.72, 1.78, -2.5), col("potR", "#d8452f"), m); b.add(new THREE.SphereGeometry(0.26, 22, 10, 0, TAU, 0, Math.PI / 2).scale(1, 0.75, 1).translate(-2.3, 1.7, -2.5), lam("breadM", () => ({ color: "#d99a4a" })), m); b.build(root, true);
};
/** the universe as the inside of an oven: glowing walls, a rack overhead, heating bars */
const buildOvin = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(OVIN), X = 19, H = 27, Z = -24, w = lam("ovinW", () => ({ color: "#c8683a", emissive: new THREE.Color("#7a2410").multiplyScalar(0.9) })), fl = lam("ovinF", () => ({ color: "#a84e30", emissive: new THREE.Color("#5a1a0c").multiplyScalar(0.8) })), hot = glow("ovHot", "#ffa040", 2.1), br = col("ovBar", "#f4d08a");
  b.add(quad(V(-X, 0, 46), V(X, 0, 46), V(X, 0, Z), V(-X, 0, Z)), fl, m); b.add(quad(V(-X, 0, Z), V(X, 0, Z), V(X, H, Z), V(-X, H, Z)), w, m); b.add(quad(V(-X, 0, 46), V(-X, 0, Z), V(-X, H, Z), V(-X, H, 46)), w, m); b.add(quad(V(X, 0, Z), V(X, 0, 46), V(X, H, 46), V(X, H, Z)), w, m); b.add(quad(V(-X, H, 46), V(-X, H, Z), V(X, H, Z), V(X, H, 46)), fl, m);
  for (let k = 0; k < 5; k++) rod(b, [-X + 2, H - 1.6, Z + 4 + k * 7], [X - 2, H - 1.6, Z + 4 + k * 7], 0.42, hot, m, 14); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) box(b, m, s < 0 ? -X : X - 1.1, 5 + k * 5, Z, s < 0 ? -X + 1.1 : X, 5.7 + k * 5, 40, br); for (let k = 0; k < 13; k++) rod(b, [-X + 1 + k * 3, 20.4, Z + 1], [-X + 1 + k * 3, 20.4, 30], 0.17, br, m); for (const z of [Z + 1.5, 4]) rod(b, [-X, 20.4, z], [X, 20.4, z], 0.22, br, m);
  b.build(root, true); ROOM_GLOWS.push(glowPlane(root, IN(OVIN, [0, 20, Z + 0.6]), 46, 34, false, 0.55, 0));
};
const buildRoad = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(ROAD), r = rng(9); b.add(quad(V(-200, -0.02, 60), V(200, -0.02, 60), V(200, -0.02, -190), V(-200, -0.02, -190), 66, 42), grassM(), m); b.add(quad(V(-200, 0.01, 2.6), V(200, 0.01, 2.6), V(200, 0.01, -3.2), V(-200, 0.01, -3.2)), col("roadM", "#8f8a94"), m); for (let k = 0; k < 44; k++) box(b, m, -88 + k * 4, 0.01, -0.42, -86 + k * 4, 0.025, -0.2, col("roadL", "#fbf3e0")); hills(b, m, -130);
  for (let k = 0; k < 30; k++) { const x = -60 + k * 4.2 + 2 * r(), z = -11 - 16 * r(); prop(b, kit, ["tree_oak", "tree_fat", "tree_default", "plant_bushLarge"][k % 4], ROAD[0] + x, 0, ROAD[2] + z, k % 4 === 3 ? 1.4 : 5 + 2.4 * r(), r() * 6); } for (let k = 0; k < 24; k++) prop(b, kit, k % 2 ? "flower_yellowA" : "flower_redA", ROAD[0] - 12 + k + r(), 0, ROAD[2] + 3.4 + 2.6 * r(), 0.35 + 0.2 * r(), r() * 6);
  const red = col("barnR", "#c8503c"), wh = col("barnW", "#fbf3e0"); box(b, m, 5, 0, -26, 14, 5, -18, red); { const s = new THREE.Shape(); s.moveTo(4.4, 5); s.lineTo(9.5, 8.6); s.lineTo(14.6, 5); s.closePath(); b.add(new THREE.ExtrudeGeometry(s, { depth: 9, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1 }).translate(0, 0, -26.5), col("barnT", "#6a5a6a"), m); } box(b, m, 8, 0, -18.1, 11, 3, -17.9, wh); b.build(root, true);
};
const boardTex = () => ctex("prinBoard", 1024, 640, (g) => { g.fillStyle = "#3f6a5a"; g.fillRect(0, 0, 1024, 640); g.strokeStyle = "#eef4e8"; g.fillStyle = "#eef4e8"; g.lineWidth = 9; g.lineCap = "round"; for (const R of [60, 120, 180]) { g.beginPath(); g.arc(250, 320, R, 0, TAU); g.stroke(); } g.beginPath(); g.arc(250, 320, 22, 0, TAU); g.fill(); g.beginPath(); g.moveTo(560, 470); g.lineTo(560, 150); g.moveTo(560, 470); g.lineTo(950, 470); g.stroke(); g.strokeStyle = "#ffd65a"; g.beginPath(); g.moveTo(580, 450); g.bezierCurveTo(660, 120, 720, 130, 780, 300); g.bezierCurveTo(820, 400, 880, 440, 940, 450); g.stroke(); });
const buildPrin = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, PRIN, "prinP", "#d99a6a", "#a87a5a"), d = woodD(), t = wood(), br = col("brassK", "#e0a83a"); box(b, m, -2.95, 1.4, -3.36, 0.55, 3.3, -3.26, d); b.add(quad(V(-2.85, 1.5, -3.24), V(0.45, 1.5, -3.24), V(0.45, 3.2, -3.24), V(-2.85, 3.2, -3.24)), lam("boardM", () => ({ map: boardTex() })), m);
  box(b, m, -1.35, 0.92, -0.55, 1.65, 1.02, 0.35, t); for (const x of [-1.25, 1.53]) for (const z of [-0.47, 0.27]) box(b, m, x - 0.05, 0, z - 0.05, x + 0.05, 0.92, z + 0.05, d); const mm = metalM("#f0f4f6", true); b.add(new THREE.ConeGeometry(0.34, 0.56, 4, 1, true).rotateY(Math.PI / 4).rotateX(Math.PI).rotateZ(0.35).translate(-0.95, 1.66, -0.1), mm, m); rod(b, [-0.85, 1.02, -0.1], [-0.85, 1.42, -0.1], 0.04, br, m); box(b, m, -1.08, 1.02, -0.28, -0.62, 1.1, 0.08, d); books(b, m, 2.9, 3.8, 1.1, -3.0, 5); box(b, m, 2.8, 0, -3.3, 3.9, 1.05, -2.8, d); b.build(root, true);
};
const buildStage = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(STAGE), v = [col("cuA", "#c0353a"), col("cuB", "#9a2630")], gd = col("brassK", "#e0a83a"); v.forEach((q) => (q as THREE.MeshLambertMaterial).emissive.set("#6a0a14")); for (let k = 0; k < 30; k++) b.add(new THREE.CylinderGeometry(0.3, 0.34, 9, 14).translate(-7.2 + k * 0.5, 4.5, -2.6 + 0.12 * (k % 2)), v[k % 2], m); for (let k = 0; k < 9; k++) b.add(new THREE.SphereGeometry(0.95, 20, 12).scale(1, 0.75, 0.35).translate(-6.4 + k * 1.6, 5.9, -2.1), v[k % 2], m); rod(b, [-7, 5.2, -1.9], [7, 5.2, -1.9], 0.07, gd, m);
  b.add(quad(V(-8, 0, 5), V(8, 0, 5), V(8, 0, -3), V(-8, 0, -3), 8, 4), plank("#c8935c"), m); box(b, m, -8, -1, 5, 8, 0.02, 5.2, woodD()); box(b, m, -1.7, 0, -1.6, 1.7, 0.3, 0.9, col("podW", "#f4ead2")); box(b, m, -1.75, 0.24, -1.65, 1.75, 0.32, 0.95, gd); for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(0.28, 0.2, 0.55, 18).translate(s * 2.45, 0.28, 0), gd, m); for (let k = 0; k < 9; k++) b.add(new THREE.SphereGeometry(0.17, 12, 8).translate(s * 2.45 + 0.24 * Math.cos(k * 2.4), 0.68 + 0.05 * k, 0.24 * Math.sin(k * 2.4)), [col("flY", "#f0c23a"), col("flW", "#fbf3e0"), col("lf", "#5f9a5a")][k % 3], m); }
  b.build(root, true); ROOM_GLOWS.push(glowPlane(root, IN(STAGE, [0, 2, -1.7]), 7, 7, false, 0.55, 0));
};
const buildMus = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(MUS), st = lam("musW", () => ({ map: rep(stoneHD("musT", ["#e6dccb", "#dccfbb", "#efe6d6", "#d2c4ae"], "#b8aa94"), 1, 1), color: "#fff6e4" })), gd = col("brassK", "#e0a83a"), rp = col("ropeR", "#c0353a"); b.add(quad(V(-9, 0, -3), V(9, 0, -3), V(9, 8, -3), V(-9, 8, -3), 4, 2), st, m); b.add(quad(V(-9, 0, 9), V(9, 0, 9), V(9, 0, -3), V(-9, 0, -3), 6, 4), lam("musF", () => ({ map: rep(stoneHD("musT2", ["#c89a7a", "#b98a6c", "#d4a888", "#a87a60"], "#8a6450"), 1, 1) })), m);
  for (const x of [-2.6, 2.6]) { b.add(new THREE.CylinderGeometry(0.42, 0.48, 7, 24).translate(x, 3.5, -2.4), col("colW", "#f4ecdc"), m); b.add(new THREE.BoxGeometry(1.25, 0.35, 1.1).translate(x, 0.18, -2.4), col("colW", "#f4ecdc"), m); } box(b, m, -0.72, 0, -0.9, 0.72, 1.02, 0.3, col("plinth", "#5a7f8c")); box(b, m, -0.8, 1.02, -0.98, 0.8, 1.14, 0.38, gd); for (const x of [-0.72, 0.72]) for (const z of [-0.9, 0.3]) rod(b, [x, 1.14, z], [x, 2.55, z], 0.03, gd, m); box(b, m, -0.77, 2.55, -0.95, 0.77, 2.63, 0.35, gd);
  for (const x of [-1.75, -0.6, 0.6, 1.75]) { rod(b, [x, 0, 1.5], [x, 0.95, 1.5], 0.045, gd, m); b.add(new THREE.SphereGeometry(0.085, 14, 10).translate(x, 1.0, 1.5), gd, m); b.add(new THREE.CylinderGeometry(0.17, 0.2, 0.06, 18).translate(x, 0.03, 1.5), gd, m); } for (const [a, c] of [[-1.75, -0.6], [0.6, 1.75]]) for (let k = 0; k < 8; k++) { const u = k / 8, v = (k + 1) / 8, y = (q: number) => 0.88 - 0.9 * q * (1 - q); rod(b, [a + (c - a) * u, y(u), 1.5], [a + (c - a) * v, y(v), 1.5], 0.045, rp, m); } b.build(root, true); ROOM_GLOWS.push(glowPlane(root, IN(MUS, [0, 1.9, -2.9]), 4.5, 5, false, 0.4, 0));
};
const buildLiv = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, LIV, "livP", "#c87a5a", "#9a6a4a"); b.add(new THREE.CylinderGeometry(1.9, 1.9, 0.03, 40).scale(1.3, 1, 0.75).translate(0, 0.02, 0.2), col("rugA", "#5f8a9a"), m); b.add(new THREE.CylinderGeometry(1.5, 1.5, 0.04, 40).scale(1.3, 1, 0.75).translate(0, 0.025, 0.2), col("rugB", "#f0d8a0"), m); rod(b, [-2.5, 0, -2.3], [-2.5, 1.9, -2.3], 0.04, iron(), m); b.add(new THREE.CylinderGeometry(0.24, 0.42, 0.45, 24, 1, true).translate(-2.5, 2.05, -2.3), lam("lshade", () => ({ color: "#f0c070", emissive: new THREE.Color("#ffb060").multiplyScalar(0.9), side: THREE.DoubleSide })), m);
  for (const [x, y, w, h, c] of [[-1.5, 2.6, 0.8, 0.6, "#7fb4c8"], [-0.35, 2.75, 0.5, 0.65, "#8fb46a"]] as const) { box(b, m, x - w / 2 - 0.06, y - h / 2 - 0.06, -3.38, x + w / 2 + 0.06, y + h / 2 + 0.06, -3.32, col("brassK", "#e0a83a")); box(b, m, x - w / 2, y - h / 2, -3.33, x + w / 2, y + h / 2, -3.3, col("pic" + c, c)); } b.build(root, true); ROOM_GLOWS.push(glowPlane(root, IN(LIV, [-2.5, 2.0, -2.0]), 2.6, 2.6, false, 0.55, 0));
};
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  let g: THREE.Group | null = null;
  if (name === "reeds") g = build((b) => { for (let k = 0; k < 11; k++) { const x = (k - 5) * 0.1, h = 0.75 + 0.5 * Math.abs(Math.sin(k * 2.1)); rod(b, [x, 0, 0.05 * (k % 3)], [x * 2, h, 0.05 * (k % 3)], 0.02, col("reedG", "#6a9a4a"), undefined, 6); if (k % 2 === 0) { b.add(new THREE.SphereGeometry(0.075, 12, 8).translate(x * 2, h, 0.05 * (k % 3)), col(k % 4 ? "dsY" : "dsW", k % 4 ? "#f0c23a" : "#fbf3e0")); } } }, false);
  else if (name === "fence") g = build((b) => { for (let k = 0; k < 6; k++) bx(b, -2.6 + k * 1.05, 0, -0.06, -2.4 + k * 1.05, 0.95, 0.06, plank("#c8935c")); for (const y of [0.35, 0.7]) bx(b, -3, y, -0.03, 3, y + 0.12, 0.03, plank("#b8834c")); }, false);
  if (!g) return null;
  g.scale.setScalar(s); g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};
export const buildSets = (root: THREE.Object3D, kit: Kit, _rays: Ray[]) => { buildHill(root, kit); buildInside(root); buildLab(root); buildLine(root); buildKitch(root); buildOvin(root); buildRoad(root, kit); buildPrin(root); buildStage(root); buildMus(root); buildLiv(root); void boxGeo; };
export class ShortProps {
  group = new THREE.Group(); hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(p: PropPose) { this.hero.update(p); }
}
