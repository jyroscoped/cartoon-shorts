// The sets of "They Pulled the Plug on a Lake": the lake's shores, the salt mine and its cage, the edge of a parking lot, a
// bathroom, a slice through the ground, a salt wall with a hole in it, a canal and the emptied lake. Things that move: hero.ts.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, house, Kit, Ray, setSight, prop } from "../../engine/build";
import { ctex, rng, rep, grassHD } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { LAKE, MINE, CAGE, PARK, CANAL, CRATER, BATH, SALT, HOLE, DEEP, V3, PropPose, smooth } from "./story";
import { TAU, at, box, woodD, iron, crate, ROOM_GLOWS, glowPlane, glow, fbm } from "./setlib";
import { Hero, buildBoat, rod, col, plank, post, saltM, mudM, LAY } from "./hero";
export { ROOM_GLOWS };
const IN = (o: V3, d: V3): V3 => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];
const grassM = () => lam("lawn", () => ({ map: rep(grassHD(), 1, 1), color: "#b4cc7c" }));
const sandM = () => mudM(0.4, "#ffe2b8");
/** the mine's floor: trodden salt */
const mineF = () => lam("mineFl", () => ({ map: (saltM(0.9) as THREE.MeshLambertMaterial).map, color: "#cdb8a4" }));

/** ground laid in rings round an egg-shaped lake: a point at angle a and offset d metres outside the edge */
const RX = 112, edge = (a: number, near: number, far: number): [number, number] => { const s = Math.sin(a), w = 1 + 0.03 * Math.sin(a * 5 + 1) * Math.abs(Math.cos(a)); return [RX * w * Math.cos(a), (s > 0 ? near : far) * s]; };
const ring = (near: number, far: number, prof: [number, number][], N = 120, rel = false) => {
  const ps: number[] = [], uv: number[] = [], ix: number[] = [];
  prof.forEach(([d, y], i) => { for (let j = 0; j <= N; j++) { const a = (j / N) * TAU, [ex, ez] = edge(a, near, far), L = Math.hypot(ex, ez), k = rel ? d : (L + d) / L, x = ex * k, z = ez * k, yy = rel && d > 0.02 && d < 0.98 ? y + (fbm(x * 0.09 + 7, z * 0.09) - 0.5) * (y < -40 ? 1.6 : 2.6) : y; ps.push(x, yy, z); uv.push(x / 4, z / 4 - yy / 4); } if (i) for (let j = 0; j < N; j++) { const a = (i - 1) * (N + 1) + j, c = a + N + 1; ix.push(a, c, a + 1, a + 1, c, c + 1); } });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const n = g.toNonIndexed(); n.computeVertexNormals(); const nn = n.attributes.normal as THREE.BufferAttribute; if (nn.getY(4) < 0) { ix.reverse(); g.setIndex(ix); } g.computeVertexNormals(); return g;
};
const trees = (b: Batch, kit: Kit, o: V3, n: number, seed: number, f: (r: () => number, k: number) => [number, number] | null, h = 7) => { const r = rng(seed); for (let k = 0; k < n; k++) { const p = f(r, k); if (p) prop(b, kit, ["tree_oak", "tree_default", "tree_fat"][k % 3], o[0] + p[0], 0, o[2] + p[1], h + r() * 4, r() * 6); } };
/** the salt mine's shaft house on the far shore */
const headframe = (b: Batch, m: THREE.Matrix4) => { const st = col("rigR#d8452f", "#d8452f"), wh = col("rigW", "#f4ead2"); box(b, m, -9, 0, -5, 5, 7, 5, wh); { const g = new THREE.Shape(); g.moveTo(-9, 6.9); g.lineTo(5, 6.9); g.lineTo(-2, 9.75); g.closePath(); b.add(new THREE.ExtrudeGeometry(g, { depth: 9.9, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.02, bevelSegments: 1 }).translate(0, 0, -4.95), wh, m); } for (const s of [-1, 1]) b.add(s < 0 ? quad(V(-10, 6.8, 6), V(-2, 10, 6), V(-2, 10, -6), V(-10, 6.8, -6)) : quad(V(-2, 10, 6), V(6, 6.8, 6), V(6, 6.8, -6), V(-2, 10, -6)), lam("hfRoof", () => ({ color: "#4f86a8", side: THREE.DoubleSide })), m); for (const z of [-2.5, 2.5]) { rod(b, [7, 0, z], [9.5, 20, z * 0.5], 0.35, st, m); rod(b, [16, 0, z], [10.5, 20, z * 0.5], 0.35, st, m); for (const y of [5, 10, 15]) rod(b, [7 + y * 0.125, y, z * (1 - y / 40)], [16 - y * 0.275, y, z * (1 - y / 40)], 0.22, st, m); } b.add(new THREE.TorusGeometry(1.9, 0.25, 8, 30).translate(10, 21, 0), iron(), m); for (let k = 0; k < 3; k++) rod(b, [10 + 1.9 * Math.cos(k * 1.05), 21 + 1.9 * Math.sin(k * 1.05), 0], [10 - 1.9 * Math.cos(k * 1.05), 21 - 1.9 * Math.sin(k * 1.05), 0], 0.12, iron(), m); };
const shore = (b: Batch, kit: Kit, o: V3, near: number, far: number) => {
  const m = at(o); b.add(ring(near, far, [[1.6, -0.02], [6, 0], [60, 0], [240, 0], [620, 0]]), grassM(), m);
  trees(b, kit, o, 70, 1980, (r) => { const x = (r() - 0.5) * 250, z = -far - 10 - r() * 46; return Math.abs(x - 40) < 22 && z > -far - 26 ? null : [x, z]; }); trees(b, kit, o, 44, 11, (r, k) => { const s = k % 2 ? 1 : -1; return [s * (RX + 10 + r() * 40), -60 + r() * 100]; });
  for (let k = 0; k < 9; k++) b.add(new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2).scale(70, 12 + 7 * (k % 3), 30).translate(-280 + k * 70, -1, -far - 130), lam("hillM" + (k % 2), () => ({ color: k % 2 ? "#9cb868" : "#8aa85c" })), m);
  headframe(b, at(IN(o, [38, 0, -far - 12]))); setSight([]); for (const k of [-3, -2, -1]) house(b, o[0] + k * 17 - 14, o[2] - far - 15, 0, 9, 8, 7, k + 8, 0);
};
const buildLake = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(LAKE), r = rng(7); b.add(ring(61.5, 92, [[-7, -4], [-1, -1.1], [0.6, -0.3], [1.9, 0.01]]), sandM(), m); shore(b, kit, LAKE, 61.5, 92);
  for (let k = 0; k < 26; k++) { const x = (r() - 0.5) * 40; if (Math.abs(x) < 2.6) continue; prop(b, kit, k % 3 ? "flower_yellowA" : "flower_purpleA", x, 0, 65 + r() * 2.5, 0.45 + r() * 0.25, r() * 6); }
  b.build(root, true);
};
const buildCrater = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(CRATER), r = rng(3); for (const [i, j, c] of [[0, 4, "#b89a88"], [4, 7, "#8e6450"], [7, 9, "#d2b096"]] as const) b.add(ring(76, 76, CRATER_PROF.slice(i, j + 1), 140, true), mudM(i === 7 ? 1.3 : 0.35, c), m); shore(b, kit, CRATER, 76, 76); b.add(ring(76, 76, [[-0.2, 0.02], [2.4, 0.03]]), sandM(), m);
  b.add(new THREE.CircleGeometry(3.4, 30).rotateX(-Math.PI / 2).translate(0, -44.4, 0), col("holeD", "#241a22"), m); b.add(new THREE.TorusGeometry(3.6, 0.8, 8, 30).rotateX(Math.PI / 2).translate(0, -44.6, 0), saltM(1), m);
  for (let k = 0; k < 9; k++) { const a = 2.2 + k * 0.62, d = 9 + 9 * r(), p = new THREE.Matrix4().makeRotationY(k).setPosition(CRATER[0] + d * Math.cos(a), -45 + 0.9, CRATER[2] + d * Math.sin(a)); b.add(boxGeo(V(-2.4, -0.4, -1), V(2.4, 0.8, 1), 0, true), col("bg" + ["#c8503c", "#3f74b8", "#e0883a"][k % 3], ["#c8503c", "#3f74b8", "#e0883a"][k % 3]), p); }
  b.add(quad(V(0.4, 0.04, -75), V(11.6, 0.04, -75), V(11.6, 0.04, -240), V(0.4, 0.04, -240), 3, 40), lam("feedW", () => ({ color: "#4a9ab4" })), m);
  // the shrimp boat left high and dry
  const bg = new THREE.Group(); { const q = new Batch(); buildBoat(q); q.build(bg, true); } b.addObject(bg, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.42, 0.5, 0.12)).multiply(new THREE.Matrix4().makeScale(0.72, 0.72, 0.72)).setPosition(CRATER[0] + 3.6, -3.2, CRATER[2] + 62.5)); b.build(root, true);
};
/** height of the crater's near shelf at (x, z), z > 0 (the rings at .79, .9 and 1 of the way out) */
export const shelfY = (x: number, z: number) => { const k = Math.hypot(x / RX, z / 76), v = (d: number, y: number) => (d < 0.98 ? y + (fbm(((x / k) * d) * 0.09 + 7, ((z / k) * d) * 0.09) - 0.5) * 2.6 : y), P = [[0.79, -5], [0.9, -2.4], [1, 0.02]], i = k < 0.9 ? 0 : 1, u = (k - P[i][0]) / (P[i + 1][0] - P[i][0]); return v(P[i][0], P[i][1]) * (1 - u) + v(P[i + 1][0], P[i + 1][1]) * u; };
/** the emptied lake: [fraction of the way out, height] */
export const CRATER_PROF: [number, number][] = [[0.004, -44.8], [0.3, -44.8], [0.5, -44.8], [0.66, -44], [0.71, -41], [0.735, -24], [0.76, -8], [0.79, -5], [0.9, -2.4], [1.0, 0.02]];

// ---------------- the salt mine ----------------
const buildMine = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(MINE), s = saltM(0.3), d = saltM(0.5), X = 4.2, H = 4.4; b.add(quad(V(-X, 0, 12), V(X, 0, 12), V(X, 0, -72), V(-X, 0, -72), 3, 28), mineF(), m); b.add(quad(V(-X, H, -72), V(X, H, -72), V(X, H, 12), V(-X, H, 12), 8, 84), s, m);
  for (const q of [-1, 1]) for (let k = 0; k < 12; k++) { const z = 9 - k * 7, j = 0.35 * Math.sin(k * 2.3 + q); if (q > 0 && k % 3 === 1) continue; b.add(boxGeo(V(q > 0 ? X - 0.35 + j : -X - 2, 0, z - 6.2), V(q > 0 ? X + 2 : -X + 0.35 - j, H, z), 1), k % 2 ? s : d, m); b.add(boxGeo(V(q > 0 ? X - 0.1 : -X - 2, 0, z - 7.05), V(q > 0 ? X + 2 : -X + 0.1, H, z - 6.15), 1), d, m); } for (const z of [3, -4]) b.add(quad(V(X + 2, 0, z - 4), V(X + 2, 0, z + 4), V(X + 2, H, z + 4), V(X + 2, H, z - 4)), s, m); b.add(quad(V(-X - 2, 0, -71), V(X + 2, 0, -71), V(X + 2, H, -71), V(-X - 2, H, -71)), col("mineEnd", "#8a7a80"), m);
  for (let k = 0; k < 9; k++) { const z = 4 - k * 7; rod(b, [-X, H - 0.2, z], [X, H - 0.2, z], 0.09, post("#a8683c"), m); rod(b, [0.9, H, z], [0.9, H - 0.55, z], 0.02, iron(), m); b.add(new THREE.ConeGeometry(0.3, 0.22, 18).translate(0.9, H - 0.56, z), col("rigR#d8452f", "#d8452f"), m); b.add(new THREE.SphereGeometry(0.14, 14, 10).translate(0.9, H - 0.72, z), glow("mineL", "#ffe0a8", 2.1), m); ROOM_GLOWS.push(glowPlane(root, [MINE[0] + 0.9, H - 0.72, MINE[2] + z + 0.1], 2.0, 2.0, false, 0.5)); } for (let k = 0; k < 8; k++) rod(b, [0.9, H - 0.06, 4 - k * 7], [0.9, H - 0.06, -3 - k * 7], 0.025, iron(), m);
  // his fuse box on the left wall, a telephone beside it, a heap of salt, a tool crate
  box(b, m, -2.35, 1.0, 0.1, -1.7, 2.3, 0.35, col("cageY", "#f0c23a")); box(b, m, -2.25, 1.1, 0.35, -1.8, 2.2, 0.38, col("fuseB", "#5a6a78")); for (let k = 0; k < 6; k++) b.add(new THREE.SphereGeometry(0.045, 10, 8).translate(-2.13 + (k % 2) * 0.2, 1.3 + Math.floor(k / 2) * 0.28, 0.4), glow(k % 2 ? "fuR" : "fuG", k % 2 ? "#ff7a50" : "#8af08a", 1.2), m); rod(b, [-2.02, 0, 0.22], [-2.02, 4.3, 0.22], 0.07, iron(), m); crate(b, m, 2.6, -1.3, 0, 0.7, 0.3); for (const [x, z, r] of [[3.0, -7, 1.3], [-3.2, -11, 1.5], [-3.1, -5.5, 1.0]]) b.add(new THREE.ConeGeometry(r, r * 0.95, 9).translate(x, r * 0.46, z), s, m);
  b.build(root, false);
  const c = new Batch(), g = at(CAGE); c.add(quad(V(-5, 0, 9), V(5, 0, 9), V(5, 0, -3), V(-5, 0, -3), 3, 4), mineF(), g); c.add(quad(V(-5, 5, -3), V(5, 5, -3), V(5, 5, 9), V(-5, 5, 9), 10, 12), s, g); for (const q of [-1, 1]) { c.add(boxGeo(V(q > 0 ? 1.75 : -5, 0, -2), V(q > 0 ? 5 : -1.75, 5, 0.7), 1), s, g); c.add(boxGeo(V(q > 0 ? 3.1 : -5, 0, 0.7), V(q > 0 ? 5 : -3.1, 5, 9), 1), d, g); box(c, g, q * 1.75 - 0.13, 0, 0.7, q * 1.75 + 0.13, 3.3, 0.95, post("#a8683c")); } box(c, g, -1.95, 3.1, 0.7, 1.95, 3.4, 0.98, post("#a8683c")); c.add(boxGeo(V(-2, 3.4, -2), V(2, 5, 0.7), 1), s, g); c.add(quad(V(-2, 0, -1.9), V(2, 0, -1.9), V(2, 5, -1.9), V(-2, 5, -1.9)), col("shaftD", "#6a5a66"), g); for (const x of [-2.3, 2.3]) { c.add(new THREE.SphereGeometry(0.15, 14, 10).translate(x, 2.9, 0.95), glow("mineL", "#ffe0a8", 2.1), g); ROOM_GLOWS.push(glowPlane(root, [CAGE[0] + x, 2.9, CAGE[2] + 1.0], 1.8, 1.8, false, 0.5)); } c.build(root, false);
};

const buildPark = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(PARK), g = grassM(), mu = mudM(); b.add(quad(V(-90, -0.03, -7.1), V(90, -0.03, -7.1), V(90, -0.03, -120), V(-90, -0.03, -120), 90, 56), g, m); b.add(quad(V(-90, -0.03, 60), V(-7.6, -0.03, 60), V(-7.6, -0.03, -7.1), V(-90, -0.03, -7.1), 40, 34), g, m); b.add(quad(V(-7.6, -0.03, 60), V(90, -0.03, 60), V(90, -0.03, 8.0), V(-7.6, -0.03, 8.0), 49, 26), g, m);
  b.add(quad(V(-7.6, -6, -7.1), V(40, -6, -7.1), V(40, -0.03, -7.1), V(-7.6, -0.03, -7.1), 12, 2), mu, m); b.add(quad(V(-7.6, -6, 8), V(-7.6, -6, -7.1), V(-7.6, -0.03, -7.1), V(-7.6, -0.03, 8), 4, 2), mu, m); b.add(quad(V(-7.6, -2.1, 8), V(60, -2.1, 8), V(60, -2.1, -7.1), V(-7.6, -2.1, -7.1), 17, 4), lam("parkWt", () => ({ color: "#5fb0cc" })), m);
  for (let k = 0; k < 3; k++) { const x = -11 + k * 11; box(b, m, x - 4.2, 0, -19, x + 4.2, 2.3, -12, glow("grnh", "#a8dce0", 0.55)); for (let j = 0; j < 6; j++) for (const y of [0, 1.15, 2.3]) { rod(b, [x - 4.2 + j * 1.68, 0, -11.95], [x - 4.2 + j * 1.68, 2.3, -11.95], 0.07, col("rigW", "#f4ead2"), m); rod(b, [x - 4.2, y, -11.95], [x + 4.2, y, -11.95], 0.07, col("rigW", "#f4ead2"), m); } b.add(new THREE.CylinderGeometry(4.25, 4.25, 7, 24, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).scale(1, 0.45, 1).translate(x, 2.3, -15.5), glow("grnh", "#a8dce0", 0.55), m); }
  trees(b, kit, PARK, 30, 8, (r) => [-50 + r() * 100, -25 - r() * 30]); b.build(root, true);
};

const soft = (key: string, a: string, c: string, dots: string) => ctex("soft" + key, 512, 768, (g, r) => { const gr = g.createLinearGradient(0, 0, 0, 768); gr.addColorStop(0, a); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, 512, 768); for (let k = 0; k < 20; k++) { g.fillStyle = dots; g.beginPath(); g.arc(r() * 512, r() * 768, 12 + r() * 36, 0, TAU); g.fill(); } });
const backdrop = (root: THREE.Object3D, p: V3, w: number, h: number, t: THREE.Texture) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, fog: false })); m.position.set(...p); m.layers.set(NOINK); root.add(m); };

/** a bathtub cut open along its length */
const buildBath = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(BATH), en = col("tubW", "#fbf6ec"), gold = col("brassK", "#e0a83a"), tile = lam("bathT", () => ({ map: rep(tiles(), 1, 1) })); b.add(quad(V(-14, 0, -2.4), V(14, 0, -2.4), V(14, 14, -2.4), V(-14, 14, -2.4), 14, 7), tile, m); b.add(quad(V(-14, 0, 14), V(14, 0, 14), V(14, 0, -2.4), V(-14, 0, -2.4), 10, 6), lam("bathF", () => ({ map: rep(tiles("F", "#e8a07a", "#f6dcc0"), 1, 1) })), m);
  for (const s of [-1, 1]) { const q = new THREE.Shape(); q.moveTo(s * 0.45, 0.72); q.lineTo(s * 2.1, 0.72); q.quadraticCurveTo(s * 2.85, 0.8, s * 2.95, 1.7); q.lineTo(s * 3.1, 3.55); q.lineTo(s * 3.4, 3.6); q.lineTo(s * 3.4, 3.85); q.lineTo(s * 2.82, 3.85); q.lineTo(s * 2.66, 1.8); q.quadraticCurveTo(s * 2.55, 1.06, s * 1.9, 1.0); q.lineTo(s * 0.45, 1.0); q.closePath(); b.add(new THREE.ExtrudeGeometry(q, { depth: 2.5, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2 }).translate(0, 0, -1.4), en, m); b.add(new THREE.SphereGeometry(0.34, 18, 12).scale(1, 1.1, 1).translate(s * 2.1, 0.36, 0.5), gold, m); }
  const bk = new THREE.Shape(); bk.moveTo(-2.9, 1); bk.lineTo(2.9, 1); bk.lineTo(3.1, 3.85); bk.lineTo(-3.1, 3.85); b.add(new THREE.ShapeGeometry(bk).translate(0, 0, -1.3), en, m); box(b, m, -3.3, 3.78, -1.6, 3.3, 3.95, -1.25, en); b.add(new THREE.CylinderGeometry(0.4, 0.4, 1.0, 22).translate(0, 0.25, 0.35), gold, m);
  rod(b, [2.4, 3.9, -1.6], [2.4, 5.0, -1.6], 0.12, gold, m, 14); rod(b, [2.4, 5.0, -1.6], [1.9, 5.0, -0.7], 0.12, gold, m, 14); rod(b, [1.9, 5.05, -0.7], [1.9, 4.7, -0.7], 0.14, gold, m, 14); for (const x of [1.7, 3.1]) b.add(new THREE.SphereGeometry(0.2, 16, 10).translate(x, 4.2, -1.6), col(x < 2 ? "tapR" : "tapB", x < 2 ? "#d8452f" : "#3f74b8"), m);
  b.build(root, true); const w = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 2.15).translate(0, 2.1, 1.02), new THREE.MeshBasicMaterial({ color: "#2f9fdc", transparent: true, opacity: 0.66, depthWrite: false })); w.position.set(...BATH); w.layers.set(NOINK); w.renderOrder = 6; root.add(w); const sf = new THREE.Mesh(boxGeo(V(-2.72, 3.12, -1.25), V(2.72, 3.2, 1.03)), col("surfW", "#a8e2ee")); sf.position.set(...BATH); root.add(sf);
};
const tiles = (k = "", a = "#9fd4cc", c = "#e6f4ee") => ctex("tiles" + k, 512, 512, (g, r) => { g.fillStyle = c; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = a; g.globalAlpha = 0.82 + 0.18 * r(); g.fillRect(x * 256 + 8, y * 256 + 8, 240, 240); } g.globalAlpha = 1; });
const buildSlice = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(SALT), s = saltM(); b.add(boxGeo(V(-16, LAY.floor - 6, -2.2), V(16, LAY.floor, 0), 4), s, m); b.add(quad(V(-16, LAY.floor, -2.25), V(16, LAY.floor, -2.25), V(16, LAY.roof + 0.1, -2.25), V(-16, LAY.roof + 0.1, -2.25), 8, 1), lam("roomBk", () => ({ color: "#b8a8b4" })), m); for (const x of [-7.5, -3.6, 3.6, 7.5]) { box(b, m, x - 0.5, LAY.floor, -1.9, x + 0.5, LAY.roof, -0.3, s, 4); } for (const x of [-5.5, -1.9, 1.9, 5.5]) b.add(new THREE.SphereGeometry(0.15, 14, 10).translate(x, LAY.roof - 0.25, -1.2), glow("mineL", "#ffe0a8", 2.1), m); b.add(boxGeo(V(-16, LAY.salt - 0.1, -2.4), V(16, LAY.mud, -2.22)), mudM(), m); b.add(boxGeo(V(-16, LAY.roof, -2.4), V(16, LAY.salt, -2.22)), s, m);
  // a little salt truck in the mine
  const tr = at(IN(SALT, [-1.75, LAY.floor, -0.9])); box(b, tr, -0.8, 0.25, -0.4, 0.5, 0.9, 0.4, col("cageY", "#f0c23a")); box(b, tr, 0.5, 0.25, -0.4, 1.0, 1.15, 0.4, col("rigR#d8452f", "#d8452f")); for (const x of [-0.5, 0.65]) b.add(new THREE.CylinderGeometry(0.25, 0.25, 0.9, 18).rotateX(Math.PI / 2).translate(x, 0.25, 0), col("tyre", "#2e2c34"), tr); b.add(new THREE.ConeGeometry(0.55, 0.45, 9).translate(-0.15, 1.1, 0), s, tr); b.build(root, true); backdrop(root, IN(SALT, [0, 4, -9]), 60, 44, soft("sky", "#8fc4ea", "#e0eef2", "rgba(255,255,255,0.35)"));
};
const buildHole = (root: THREE.Object3D) => { const b = new Batch(), m = at(HOLE); b.add(quad(V(-7, 0, -0.5), V(7, 0, -0.5), V(7, 7, -0.5), V(-7, 7, -0.5), 3.5, 1.75), saltM(), m); b.add(quad(V(-7, 0, 9), V(7, 0, 9), V(7, 0, -0.5), V(-7, 0, -0.5), 4, 3), mineF(), m); b.add(new THREE.CircleGeometry(0.37, 48).translate(0.52, 1.72, -0.47), col("holeD", "#241a22"), m); b.add(new THREE.TorusGeometry(0.39, 0.045, 8, 40).translate(0.52, 1.72, -0.48), saltM(1), m); b.build(root, true); };
const buildDeep = (root: THREE.Object3D) => { const b = new Batch(), m = at(DEEP), r = rng(4); b.add(quad(V(-12, 0, 1.4), V(12, 0, 1.4), V(12, 0, -3), V(-12, 0, -3), 8, 1.5), sandM(), m); b.add(boxGeo(V(-12, -6, 1.2), V(12, 0, 1.4), 4), mudM(), m); b.add(quad(V(-12, 0, -3), V(12, 0, -3), V(12, 3.35, -3), V(-12, 3.35, -3)), lam("deepB", () => ({ color: "#5fb8d8" })), m); for (let k = 0; k < 13; k++) { const x = -3 + k * 0.5 + 0.2 * r(); if (Math.abs(x) < 0.7) continue; for (let j = 0; j < 3; j++) rod(b, [x, 0, -1.7], [x + (j - 1) * 0.22, 0.7 + r() * 0.9, -1.7], 0.045, col("weed", "#4f9a5a"), m, 6); } for (const [x, q] of [[1.15, 0.24], [-1.25, 0.3], [0.9, 0.14]]) b.add(new THREE.SphereGeometry(q, 16, 10).scale(1.3, 0.8, 1).translate(x, q * 0.5, 0.4), lam("peb", () => ({ color: "#a89a94" })), m); b.build(root, true); backdrop(root, IN(DEEP, [0, 6, -9]), 50, 30, soft("sky", "#8fc4ea", "#e0eef2", "rgba(255,255,255,0.35)")); };
const buildCanal = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(CANAL), r = rng(6); for (const s of [-1, 1]) { const z0 = s * 5.6, z1 = s * 130; b.add(s > 0 ? quad(V(-160, 0, z1), V(160, 0, z1), V(160, 0, z0), V(-160, 0, z0), 160, 62) : quad(V(-160, 0, z0), V(160, 0, z0), V(160, 0, z1), V(-160, 0, z1), 160, 62), grassM(), m); b.add(s > 0 ? quad(V(-160, 0, z0), V(160, 0, z0), V(160, -1.6, s * 4.0), V(-160, -1.6, s * 4.0), 80, 1) : quad(V(-160, -1.6, s * 4.0), V(160, -1.6, s * 4.0), V(160, 0, z0), V(-160, 0, z0), 80, 1), sandM(), m); }
  trees(b, kit, CANAL, 46, 21, (q) => [-70 + q() * 160, -12 - q() * 34]); trees(b, kit, CANAL, 14, 22, (q) => [26 + q() * 60, 12 + q() * 20]); for (let k = 0; k < 24; k++) prop(b, kit, k % 2 ? "flower_yellowA" : "flower_redA", CANAL[0] - 30 + r() * 46, 0, CANAL[2] + (r() < 0.5 ? 6.4 + r() * 1.5 : -6.4 - r() * 2), 0.5 + r() * 0.25, r() * 6); setSight([]); for (const k of [0, 1, 2]) house(b, CANAL[0] - 30 + k * 22, CANAL[2] - 15, 0, 9, 8, 7 + k, k + 3, 0); b.build(root, true);
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), g = new THREE.Group();
  if (name === "post") { b.add(new THREE.CylinderGeometry(0.11, 0.13, 1.25, 14).translate(0, 0.62, 0), post("#a8683c")); b.add(new THREE.TorusGeometry(0.14, 0.035, 8, 20).rotateX(Math.PI / 2).translate(0, 0.95, 0), col("ropeT", "#e2bd78")); b.add(new THREE.TorusGeometry(0.14, 0.035, 8, 20).rotateX(Math.PI / 2).translate(0, 1.02, 0), col("ropeT", "#e2bd78")); }
  else if (name === "reeds") { for (let k = 0; k < 9; k++) { const x = (k - 4) * 0.11, h = 0.9 + 0.5 * Math.abs(Math.sin(k * 2.1)); rod(b, [x, 0, 0.05 * (k % 3)], [x * 1.7, h, 0.05 * (k % 3)], 0.018, col("reedG", "#6a9a4a"), undefined, 6); if (k % 2 === 0) b.add(new THREE.CapsuleGeometry(0.045, 0.2, 4, 10).translate(x * 1.75, h + 0.05, 0.05 * (k % 3)), woodD()); } }
  else return null;
  b.build(g, false); g.scale.setScalar(s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => { setSight(rays); setSight([]); buildLake(root, kit); buildCrater(root, kit); buildMine(root); buildPark(root, kit); buildBath(root); buildSlice(root); buildHole(root); buildDeep(root); buildCanal(root, kit); void smooth; void plank; };
export class ShortProps {
  group = new THREE.Group(); hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(p: PropPose) { this.hero.update(p); }
}
