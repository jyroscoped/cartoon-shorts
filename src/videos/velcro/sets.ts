// The sets of "The Dog Behind Velcro": an alpine meadow with snowy mountains and a chalet, George's study, a street and a
// weaving workshop in Lyon, the moon, and the soft backdrops of the macro worlds. Things that move are in hero.ts.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, tri, Kit, Ray, setSight, prop, house } from "../../engine/build";
import { ctex, rng, rep, grassHD, stoneHD, roofHD, planksHD, cobbleHD } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { MEAD, HOME, TUG, HILL, STUDY, SHOP, LYON, MOON, BURR, PEEL, SNIP, ONE, BED, V3 } from "./story";
import { TAU, at, box, wood, woodD, iron, crate, shell, books, glow, ROOM_GLOWS } from "./setlib";
import { Hero, rod, col } from "./hero";
import type { PropPose } from "./story";
export { ROOM_GLOWS };
const I = new THREE.Matrix4(), IN = (o: V3, d: V3): V3 => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];

// ---------------- the mountains ----------------
const rockTex = () => ctex("alpRock", 512, 512, (g, r) => { g.fillStyle = "#8d93a8"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? "rgba(70,76,104,0.28)" : "rgba(214,220,236,0.25)"; const x = r() * 512, y = r() * 512, w = 12 + r() * 40; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * 0.5, y + 40 + r() * 90); g.lineTo(x - w * 0.5, y + 50 + r() * 70); g.closePath(); g.fill(); } });
/** one peak: a faceted cone with jagged ridges; snow on its upper part with a ragged edge */
const peak = (b: Batch, x: number, z: number, R: number, H: number, seed: number) => {
  const r = rng(seed), n = 11, rk = lam("alpRock", () => ({ map: rep(rockTex(), 1, 1) })), sn = lam("alpSnow", () => ({ color: "#f4f8ff" })), top = V(x + (r() - 0.5) * R * 0.2, H, z), ring = (k: number, y: number, jit: number) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU + seed, q = R * k * (1 + (i % 2 ? 0.13 : -0.1) + (r() - 0.5) * jit); return V(x + q * Math.cos(a), y, z + q * Math.sin(a)); });
  const base = ring(1, -2, 0.2), mid = ring(0.55, H * 0.44, 0.16), low = mid.map((p, i) => p.clone().lerp(top, 0.18 + (i % 2 ? 0.24 : 0) + r() * 0.08));
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; b.add(quad(base[j], base[i], mid[i], mid[j]), rk); b.add(quad(mid[j], mid[i], low[i], low[j]), rk); b.add(tri(low[j], low[i], top), sn); }
};
const pine = (b: Batch, x: number, z: number, h: number, y = 0) => { const g = lam("pineG", () => ({ color: "#3f7a4e" })); b.add(new THREE.CylinderGeometry(h * 0.03, h * 0.04, h * 0.25, 7).translate(x, y + h * 0.12, z), woodD()); for (let k = 0; k < 3; k++) b.add(new THREE.ConeGeometry(h * (0.24 - 0.06 * k), h * 0.42, 9).rotateY(x * 7 + k).translate(x, y + h * (0.36 + 0.24 * k), z), g); };
const buildAlps = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  const g = new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 260, uv.getY(i) * 260);
  const lawn = new THREE.Mesh(g, lam("alpLawn", () => ({ map: rep(grassHD(), 1, 1), color: "#b8cc86" }))); lawn.position.y = -0.01; lawn.receiveShadow = true; root.add(lawn);
  const b = new Batch(), r = rng(41);
  for (let k = 0; k < 15; k++) { const a = -Math.PI / 2 + (k - 7) * 0.21 + (r() - 0.5) * 0.08, d = 250 + (k % 3) * 60; peak(b, d * Math.cos(a), d * Math.sin(a), 62 + r() * 34, 62 + ((k * 37) % 5) * 13 + (k === 8 ? 34 : 0), k + 1); }
  // green foothills before the mountains
  for (let k = 0; k < 11; k++) { const a = -Math.PI / 2 + (k - 5) * 0.26; b.add(new THREE.SphereGeometry(1, 26, 12, 0, TAU, 0, Math.PI / 2).scale(48 + 14 * (k % 3), 12 + 5 * (k % 2), 30).translate(178 * Math.cos(a), -1.5, 178 * Math.sin(a)), lam("hillG" + (k % 2), () => ({ color: k % 2 ? "#7fae5c" : "#6f9f58" }))); }
  for (let k = 0; k < 90; k++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.4, d = 95 + r() * 70; pine(b, d * Math.cos(a), d * Math.sin(a), 8 + r() * 6); }
  // the footpath, running from the lens past the chalet
  const path = lam("alpPath", () => ({ map: rep(stoneHD("alpPathT", ["#dcc9a2", "#d2bd95", "#e4d3b0", "#cbb58c"], "#bfa87e"), 1, 1) }));
  const cx = (z: number) => 1.1 * Math.sin(z * 0.09) - (z < -20 ? (z + 20) * (z + 20) * 0.012 : 0);
  for (let z = 9; z > -84; z -= 1.5) b.add(quad(V(cx(z) - 1.1, 0.012, z), V(cx(z) + 1.1, 0.012, z), V(cx(z - 1.5) + 1.1, 0.012, z - 1.5), V(cx(z - 1.5) - 1.1, 0.012, z - 1.5), 1, 0.7), path);
  for (let k = 0; k < 14; k++) { const z = 2 - k * 2.2; for (const s of [-1, 1]) if (s > 0 || k > 2) { const x = cx(z) + s * 2.3; b.add(new THREE.CylinderGeometry(0.06, 0.07, 1.0, 10).translate(x, 0.5, z), woodD()); if (k < 13) for (const y of [0.45, 0.82]) rod(b, [x, y, z], [cx(z - 2.2) + s * 2.3, y, z - 2.2], 0.035, wood()); } }
  setSight(rays);
  for (const [o, n] of [[MEAD, 46], [TUG, 44], [HILL, 60]] as const) for (let k = 0; k < n; k++) { const x = o[0] + (r() - 0.5) * 22, z = o[2] + 2.5 - r() * 22; if (Math.abs(x - cx(z)) < 1.5 || (o === TUG && z > o[2] - 1.5 && x < o[0] + 1) || (o === MEAD && z > -7 && x < 0 && x > -4)) continue; prop(b, kit, ["flower_yellowA", "flower_redA", "flower_purpleA", "flower_yellowA"][k % 4], x, 0, z, 0.42 + r() * 0.25, r() * TAU); }
  for (let k = 0; k < 30; k++) { const s = k % 2 ? 1 : -1; pine(b, s * (13 + r() * 34) + (k % 3 ? 0 : -44), -26 - r() * 46, 6 + r() * 6); }
  for (let k = 0; k < 8; k++) pine(b, 14 + k * 5 + r() * 3, 60 - 18 - r() * 20, 5 + r() * 5);
  // ---- the chalet ----
  const m = at(IN(HOME, [0, 0, -3.2])), w = 4.2, wd = lam("chaletW", () => ({ map: rep(planksHD(), 1.4, 1.0), color: "#b87a48" })), st = lam("chaletS", () => ({ map: rep(stoneHD("chaletST", ["#efe6d6", "#e4d9c6", "#f5eee0", "#dccfba"], "#c8baa2"), 2, 1) })), rf = lam("chaletR", () => ({ map: rep(roofHD("#7a4a38"), 1, 1), side: THREE.DoubleSide })), wh = col("trimW", "#fbf5e6"), gr = col("shutG", "#3f7a5a"), gl = col("glassB", "#8fbcd8");
  box(b, m, -w, 0, -7, w, 1.3, 0, st); box(b, m, -w, 1.3, -7, w, 4.6, 0, wd); b.add(tri(V(-w, 4.6, 0), V(w, 4.6, 0), V(0, 7.2, 0)), wd, m); b.add(tri(V(w, 4.6, -7), V(-w, 4.6, -7), V(0, 7.2, -7)), wd, m);
  for (const s of [-1, 1]) { const e = 1.1, y = 4.6 - 2.6 * (e / w); b.add(quad(V(s * (w + e), y, s * 1.2 - (s > 0 ? 0 : 0) + (s > 0 ? 0 : 2.4)), V(s * (w + e), y, -8), V(0, 7.35, -8), V(0, 7.35, 1.2), 4, 2), rf, m); rod(b, [s * (w + e), y - 0.1, 1.2], [0, 7.25, 1.2], 0.12, wh, m); }
  box(b, m, -w - 0.2, 2.65, 0, w + 0.2, 2.8, 1.1, woodD()); for (let k = 0; k <= 16; k++) box(b, m, -w - 0.1 + k * ((2 * w + 0.2) / 16) - 0.05, 2.8, 1.0, -w - 0.1 + k * ((2 * w + 0.2) / 16) + 0.05, 3.55, 1.06, wood()); box(b, m, -w - 0.2, 3.52, 0.96, w + 0.2, 3.64, 1.12, woodD());
  for (let k = 0; k < 14; k++) prop(b, kit, k % 2 ? "flower_redA" : "flower_yellowA", HOME[0] - 3.6 + k * 0.55, 3.55, HOME[2] - 2.1, 0.42, k);
  for (const [x, y] of [[-2.6, 1.0], [2.6, 1.0], [-2.3, 3.3], [2.3, 3.3], [0, 3.3]] as const) { box(b, m, x - 0.55, y, 0, x + 0.55, y + 1.05, 0.06, wh); box(b, m, x - 0.46, y + 0.09, 0.05, x + 0.46, y + 0.96, 0.08, gl); box(b, m, x - 0.03, y + 0.09, 0.07, x + 0.03, y + 0.96, 0.1, wh); for (const s of [-1, 1]) box(b, m, x + s * 0.8 - 0.23, y, 0, x + s * 0.8 + 0.23, y + 1.05, 0.08, gr); }
  box(b, m, -0.72, 0, 0, 0.72, 2.25, 0.08, wh); box(b, m, -0.6, 0, 0.06, 0.6, 2.13, 0.12, gr); b.add(new THREE.SphereGeometry(0.06, 10, 8).translate(0.44, 1.05, 0.16), col("brassK", "#d9a441"), m); box(b, m, -1.1, 0, 0, 1.1, 0.12, 0.9, st);
  for (let k = 0; k < 24; k++) b.add(new THREE.CylinderGeometry(0.13, 0.13, 0.7, 10).rotateX(Math.PI / 2).translate(-3.9 + (k % 6) * 0.27 + (k % 12 > 5 ? 0.13 : 0), 0.14 + Math.floor(k / 6) * 0.23, 0.45), k % 3 ? wood() : lam("logE", () => ({ color: "#e0b880" })), m);
  for (let k = 0; k < 40; k++) { const s = k % 2 ? 1 : -1; prop(b, kit, ["flower_redA", "flower_yellowA", "flower_purpleA"][k % 3], HOME[0] + s * (1.5 + r() * 5), 0, HOME[2] - 2.4 + r() * 2.2, 0.35 + r() * 0.25, r() * TAU); }
  b.add(quad(V(-1, 0.013, 8), V(1, 0.013, 8), V(1, 0.013, -2.3), V(-1, 0.013, -2.3), 1, 5), path, at(HOME));
  b.build(root, true); setSight([]);
};

// ---------------- rooms ----------------
const buildStudy = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, STUDY, "studyPaper", "#5f8f8a", "#a87a50");
  for (const y of [1.45, 2.1, 2.75]) books(b, m, -3.7, -0.35, y, -3.2, Math.round(y * 10));
  // a tool board: gears, a pressed plant in a frame, drawings of plain curves
  box(b, m, 0.05, 1.5, -3.39, 0.85, 2.55, -3.33, col("brassK", "#d9a441")); box(b, m, 0.13, 1.58, -3.35, 0.77, 2.47, -3.31, col("paperC", "#fbf3dc")); rod(b, [0.45, 1.7, -3.29], [0.45, 2.25, -3.29], 0.015, col("leafG", "#5f8f4e"), m); for (let k = 0; k < 6; k++) b.add(new THREE.SphereGeometry(1, 10, 6).scale(0.14, 0.055, 0.01).rotateZ((k % 2 ? 1 : -1) * 0.6).translate(0.45 + (k % 2 ? 0.12 : -0.12), 1.85 + k * 0.08, -3.29), col("leafG", "#5f8f4e"), m);
  // a cabinet with jars, a globe
  box(b, m, 2.75, 0, -3.3, 3.9, 1.05, -2.6, woodD()); for (let k = 0; k < 3; k++) { b.add(new THREE.CylinderGeometry(0.12, 0.12, 0.3, 14).translate(2.95 + k * 0.32, 1.2, -2.95), col("jar" + k, ["#c8644a", "#6fa8c8", "#e0b050"][k]), m); b.add(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 14).translate(2.95 + k * 0.32, 1.37, -2.95), iron(), m); }
  b.add(new THREE.CylinderGeometry(0.22, 0.28, 0.06, 18).translate(-3.2, 0.83, -2.4), woodD(), m); rod(b, [-3.2, 0, -2.4], [-3.2, 1.0, -2.4], 0.04, woodD(), m); b.add(new THREE.SphereGeometry(0.33, 22, 16).translate(-3.2, 1.3, -2.4), col("globe", "#5f9ac0"), m); for (const [a, h] of [[0.4, 0.2], [1.7, -0.1], [2.6, 0.25]] as const) b.add(new THREE.SphereGeometry(0.16, 12, 8).scale(1, 0.7, 1).translate(-3.2 + 0.2 * Math.cos(a), 1.3 + h * 0.6, -2.4 + 0.2 * Math.sin(a)), col("globeL", "#8ab060"), m);
  b.add(new THREE.CylinderGeometry(1.5, 1.5, 0.03, 32).scale(1.3, 1, 0.8).translate(0, 0.015, 1.2), col("rug", "#c8644a"), m); b.add(new THREE.CylinderGeometry(1.2, 1.2, 0.035, 32).scale(1.3, 1, 0.8).translate(0, 0.02, 1.2), col("rug2", "#e6c88e"), m);
  b.build(root, false);
};
const buildShop = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, SHOP, "shopPaper", "#d0a070", "#8f6a4c"), cs = ["#c8503c", "#2f78c8", "#e0a83a", "#5f9a5a", "#8a5a9a", "#f0e2c4"];
  for (const y of [1.35, 2.0, 2.65]) { box(b, m, -3.9, y - 0.06, -3.35, 0.7, y, -2.95, woodD()); for (let k = 0; k < 13; k++) { const x = -3.7 + k * 0.34, i = (k * 3 + Math.round(y * 4)) % 6; b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.32, 14).translate(x, y + 0.2, -3.13), col("yarn" + i, cs[i]), m); for (const q of [0.02, 0.36]) b.add(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 14).translate(x, y + q, -3.13), wood(), m); } }
  // a hand loom behind the weavers: posts, beams, a fan of threads, a red cloth growing
  const lx = 1.5, z0 = -2.3, z1 = -0.95; for (const x of [lx - 1.15, lx + 1.15]) for (const z of [z0, z1]) box(b, m, x - 0.08, 0, z - 0.08, x + 0.08, z === z0 ? 2.5 : 1.15, z + 0.08, wood()); for (const [y, z] of [[2.45, z0], [1.1, z1], [0.5, z0], [0.5, z1], [1.75, -1.65]] as const) box(b, m, lx - 1.25, y - 0.08, z - 0.08, lx + 1.25, y + 0.08, z + 0.08, woodD()); box(b, m, lx - 1.25, 2.5, z0, lx - 1.12, 2.62, -1.5, wood()); box(b, m, lx + 1.12, 2.5, z0, lx + 1.25, 2.62, -1.5, wood());
  for (let k = 0; k < 26; k++) { const x = lx - 1 + k * 0.08; rod(b, [x, 2.4, z0 + 0.05], [x, 1.18, z1], 0.012, col("yarn" + (k % 4 === 0 ? 0 : 5), "#f0e2c4"), m, 5); }
  b.add(quad(V(lx - 1, 0.55, z1 + 0.1), V(lx + 1, 0.55, z1 + 0.1), V(lx + 1, 1.2, z1 + 0.1), V(lx - 1, 1.2, z1 + 0.1)), col("yarn0", "#c8503c"), m); for (const y of [0.7, 0.9, 1.06]) box(b, m, lx - 1, y - 0.03, z1 + 0.09, lx + 1, y + 0.03, z1 + 0.12, col("yarn2", "#e0a83a"));
  crate(b, m, -3.1, -1.9, 0, 0.8, 0.2); for (let k = 0; k < 5; k++) b.add(new THREE.CylinderGeometry(0.13, 0.13, 1.1, 16).rotateZ(Math.PI / 2).translate(-3.1, 0.93 + 0.22 * Math.floor(k / 3), -2.2 + 0.27 * (k % 3) + (k > 2 ? 0.13 : 0)), col("yarn" + k, cs[k]), m);
  b.build(root, false);
};

// ---------------- a street in Lyon ----------------
const buildLyon = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(LYON), co = lam("lyonCob", () => ({ map: rep(cobbleHD(), 1, 1), color: "#e6d8c4" }));
  b.add(quad(V(-60, 0, 14), V(60, 0, 14), V(60, 0, -60), V(-60, 0, -60), 30, 18), co, m); b.add(boxGeo(V(-60, 0, -4.2), V(60, 0.14, -2.6), 2), lam("kerb", () => ({ map: stoneHD("kerbT", ["#d8ccb8", "#cec1ab", "#e0d5c3", "#c5b7a0"], "#b0a28a") })), m);
  setSight([]);
  for (let k = 0; k < 11; k++) house(b, LYON[0] - 33 + k * 6.3, LYON[2] - 8.2, 0, 6.2, 8, 9 + ((k * 5) % 3) * 1.3, k * 2 + 1, 0.1);
  for (let k = 0; k < 6; k++) { const x = -14 + k * 5.4; rod(b, [x, 0, -2.9], [x, 3.4, -2.9], 0.06, iron(), m); b.add(new THREE.CylinderGeometry(0.16, 0.1, 0.4, 6).translate(x, 3.6, -2.9), glow("lyonLamp", "#ffe6b0", 0.9), m); b.add(new THREE.ConeGeometry(0.22, 0.2, 6).translate(x, 3.9, -2.9), iron(), m); }
  for (let k = 0; k < 8; k++) { const x = -11 + k * 3.1; b.add(new THREE.CylinderGeometry(0.22, 0.16, 0.34, 14).translate(x, 0.31, -3.8), col("potT", "#b8684a"), m); prop(b, kit, "plant_bushLarge", LYON[0] + x, 0.42, LYON[2] - 3.8, 0.55, k); }
  b.build(root, true);
};

// ---------------- the moon ----------------
const buildMoon = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(MOON), r = rng(69), grey = lam("moonG", () => ({ map: rep(stoneHD("moonT", ["#c4c6ce", "#bcbec8", "#cccfd6", "#b8bac4"], "#c0c2ca"), 1, 1), color: "#e6e8f0" })), dk = col("moonD", "#9a9cac"), wh = col("landW", "#eef0f4"), gd = col("landG", "#e0b04a"), dkm = col("landK", "#5a5e6c");
  b.add(new THREE.CircleGeometry(120, 48).rotateX(-Math.PI / 2), grey, m);
  for (let k = 0; k < 26; k++) { const x = (r() - 0.5) * 34, z = 2 - r() * 34, q = 0.4 + r() * 1.5; if (Math.hypot(x, z) < 1.9) continue; b.add(new THREE.TorusGeometry(q, q * 0.16, 8, 26).rotateX(Math.PI / 2).scale(1, 0.7, 1).translate(x, 0.01, z), grey, m); b.add(new THREE.CircleGeometry(q * 0.96, 24).rotateX(-Math.PI / 2).translate(x, 0.02, z), dk, m); }
  for (let k = 0; k < 14; k++) b.add(new THREE.SphereGeometry(1, 20, 8, 0, TAU, 0, Math.PI / 2).scale(14 + r() * 10, 3 + r() * 4, 8).translate(-60 + k * 9, -0.4, -62 - r() * 14), grey, m);
  // our own little lander: a gold-foil base, four legs, a white cabin with one round window, a dish
  const o = m.clone().multiply(new THREE.Matrix4().makeRotationY(0.35).setPosition(-2.3, 0, -5.4)); b.add(new THREE.CylinderGeometry(1.35, 1.35, 1.0, 8).translate(0, 1.5, 0), gd, o); b.add(new THREE.CylinderGeometry(0.85, 1.15, 1.35, 8).translate(0, 2.68, 0), wh, o); b.add(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 22).rotateX(Math.PI / 2).translate(0, 2.75, 0.96), dkm, o); b.add(new THREE.CylinderGeometry(0.26, 0.26, 0.12, 22).rotateX(Math.PI / 2).translate(0, 2.75, 0.98), col("glassB", "#8fbcd8"), o); b.add(new THREE.ConeGeometry(0.6, 0.6, 14, 1, true).translate(0, 0.75, 0), dkm, o);
  for (let k = 0; k < 4; k++) { const a = (k + 0.5) * (Math.PI / 2), c = Math.cos(a), s = Math.sin(a); rod(b, [c * 1.2, 1.7, s * 1.2], [c * 2.1, 0.08, s * 2.1], 0.07, wh, o); rod(b, [c * 1.1, 1.1, s * 1.1], [c * 1.9, 0.5, s * 1.9], 0.05, wh, o); b.add(new THREE.CylinderGeometry(0.34, 0.38, 0.1, 16).translate(c * 2.1, 0.05, s * 2.1), gd, o); }
  rod(b, [0.4, 3.3, 0], [0.7, 4.1, 0], 0.03, wh, o); b.add(new THREE.SphereGeometry(0.4, 16, 6, 0, TAU, 0, 1.0).rotateZ(-0.7).translate(0.72, 3.95, 0), wh, o);
  b.build(root, false);
  const earthT = ctex("earthD", 512, 512, (g) => { g.fillStyle = "#3f86c8"; g.beginPath(); g.arc(256, 256, 250, 0, TAU); g.fill(); g.save(); g.clip(); g.fillStyle = "#6aa854"; for (const [x, y, a, c] of [[170, 170, 90, 60], [220, 260, 50, 80], [360, 330, 80, 60], [330, 130, 60, 40]]) { g.beginPath(); g.ellipse(x, y, a, c, 0.5, 0, TAU); g.fill(); } g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 26; g.lineCap = "round"; for (const [x, y, w] of [[90, 120, 150], [210, 215, 190], [60, 330, 170], [240, 410, 160]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 34, x + w, y + 8); g.stroke(); } g.fillStyle = "rgba(10,14,50,0.38)"; g.beginPath(); g.arc(340, 330, 250, 0, TAU); g.arc(200, 200, 260, 0, TAU, true); g.fill("evenodd"); g.restore(); g.strokeStyle = "#241726"; g.lineWidth = 9; g.beginPath(); g.arc(256, 256, 248, 0, TAU); g.stroke(); });
  const e = new THREE.Mesh(new THREE.PlaneGeometry(15, 15), new THREE.MeshBasicMaterial({ map: earthT, transparent: true, fog: false })); e.position.set(...IN(MOON, [6, 27, -60])); e.layers.set(NOINK); root.add(e);
  // the moon over the meadow, seen from the hill at night
  const moonT = ctex("moonDisc", 512, 512, (g) => { const gr = g.createRadialGradient(256, 256, 150, 256, 256, 256); gr.addColorStop(0, "rgba(255,246,214,1)"); gr.addColorStop(0.02, "rgba(255,240,200,0.4)"); gr.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); g.fillStyle = "#fff4d2"; g.beginPath(); g.arc(256, 256, 152, 0, TAU); g.fill(); g.fillStyle = "#e6d6ac"; for (const [x, y, q] of [[200, 210, 34], [310, 190, 22], [290, 300, 42], [200, 330, 20], [345, 260, 14], [240, 150, 13]]) { g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); } });
  const d = new THREE.Mesh(new THREE.PlaneGeometry(273, 273), new THREE.MeshBasicMaterial({ map: moonT, transparent: true, fog: false, depthWrite: false })); d.position.set(...IN(HILL, [-26, 201, -468])); d.layers.set(NOINK); d.name = "nightMoon"; root.add(d);
};

// ---------------- the soft backdrops of the macro worlds ----------------
const soft = (key: string, a: string, c: string, dots: string) => ctex("soft" + key, 512, 768, (g, r) => { const gr = g.createLinearGradient(0, 0, 0, 768); gr.addColorStop(0, a); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, 512, 768); for (let k = 0; k < 26; k++) { const x = r() * 512, y = r() * 768, q = 14 + r() * 42, rg = g.createRadialGradient(x, y, q * 0.7, x, y, q); rg.addColorStop(0, dots); rg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = rg; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); } });
const buildSoft = (root: THREE.Object3D) => {
  for (const [o, key, a, c, d] of [[BURR, "burr", "#ffe2a6", "#d98f56", "rgba(255,250,220,0.24)"], [IN(BURR, [21, 0, 0]), "burr2", "#ffe2a6", "#d98f56", "rgba(255,250,220,0.24)"], [PEEL, "peel", "#bfe6f2", "#5fb0c4", "rgba(255,255,255,0.2)"], [SNIP, "snip", "#fff0c8", "#f0b878", "rgba(255,255,255,0.24)"], [ONE, "one", "#d8f0d8", "#7cc0a0", "rgba(255,255,255,0.22)"], [BED, "bed", "#6a2030", "#2a1020", "rgba(255,120,70,0.16)"]] as const) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(o === PEEL ? 34 : 20.9, 34), new THREE.MeshBasicMaterial({ map: soft(key, a, c, d), fog: false })); m.position.set(o[0], 4, o[2] - 9); m.layers.set(NOINK); root.add(m);
  }
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), g = new THREE.Group();
  if (name === "post") { b.add(new THREE.CylinderGeometry(0.13, 0.15, 1.3, 14).translate(0, 0.65, 0), woodD()); b.add(new THREE.SphereGeometry(0.16, 14, 10).translate(0, 1.34, 0), wood()); }
  else if (name === "spools") { for (const [x, z, y, c] of [[0, 0, 0, "#2f78c8"], [0.34, 0.05, 0, "#e0a83a"], [0.16, 0.02, 0.5, "#c8503c"]] as const) { b.add(new THREE.CylinderGeometry(0.12, 0.12, 0.42, 18).translate(x, y + 0.86, z), col("fgy" + c, c)); for (const q of [0.63, 1.09]) b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 18).translate(x, y + q, z), wood()); } b.add(boxGeo(V(-0.5, 0, -0.3), V(0.8, 0.6, 0.3)), lam("crate", () => ({ map: rep(planksHD(), 0.3, 0.3), color: "#c89a68" }))); }
  else return null;
  b.build(g, false); g.scale.setScalar(s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};

let nightMoon: THREE.Object3D | undefined;
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => { buildAlps(root, kit, rays); buildStudy(root); buildShop(root); buildLyon(root, kit); buildMoon(root); buildSoft(root); nightMoon = root.getObjectByName("nightMoon"); void I; };
export class ShortProps {
  group = new THREE.Group(); hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(p: PropPose) { if (nightMoon) nightMoon.visible = p.id === 27; this.hero.update(p); }
}
