// The sets of "Going Down? Not This Time": a warehouse cut open, an old sawmill by a river and the bed factory inside it, an
// iron-and-glass fair hall, a New York street with a five-floor store, a store hall, Paris, New York, a modern lift, two
// diagram skies. Things that move are in hero.ts.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, house, Kit, Ray, setSight, prop } from "../../engine/build";
import { ctex, rng, rep, grassHD, stoneHD, planksHD, cobbleHD, roofHD } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { HOUSE, MILL, WORK, FAIR, STREET, CABIN, CITY, PARIS, LIFT, SLICE, ARCH, V3, PropPose } from "./story";
import { TAU, at, box, wood, woodD, iron, crate, shell, ROOM_GLOWS, barrel, glow } from "./setlib";
import { Hero, rod, col, plank, legX } from "./hero";
export { ROOM_GLOWS };
const IN = (o: V3, d: V3): V3 => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];
const brick = (key: string, a: string, c: string, m: string) => ctex("brk" + key, 512, 512, (g, r) => { g.fillStyle = m; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { g.fillStyle = r() < 0.7 ? a : c; g.fillRect(x * 128 + (y % 2) * 64 + 4, y * 64 + 4, 120, 56); } });
const grassM = () => lam("lawn", () => ({ map: rep(grassHD(), 1, 1), color: "#c2d08a" }));
const cobM = () => lam("nyCob", () => ({ map: rep(cobbleHD(), 1, 1), color: "#dccdb8" }));
const paveM = () => lam("paveM", () => ({ map: rep(stoneHD("paveT", ["#d8ccb8", "#cec1ab", "#e0d5c3", "#c5b7a0"], "#b0a28a"), 1, 1) }));

// ---------------- the warehouse, cut open like a doll's house ----------------
const buildHouse = (root: THREE.Object3D) => {
  const b = new Batch(), open = new Batch() /* walls and roof that throw no shadow: the cut-open house stays sunlit */, m = at(HOUSE), bk = lam("whBrick", () => ({ map: rep(brick("wh", "#c8694a", "#b85a40", "#e0b090"), 1, 1) })), fl = plank("#c8935c"), paper = lam("whIn", () => ({ map: rep(brick("whIn", "#d3dee4", "#c4d2da", "#eaf0f2"), 1, 1) }));
  b.add(quad(V(-60, 0, 40), V(60, 0, 40), V(60, 0, -60), V(-60, 0, -60), 34, 28), cobM(), m);
  b.add(quad(V(-8.6, 0, -4), V(8.6, 0, -4), V(8.6, 12.4, -4), V(-8.6, 12.4, -4), 7, 5), paper, m); box(b, m, -9, 0, -4.4, 9, 12.4, -4.02, bk);
  for (const s of [-1, 1]) { const x = s * 8.8; open.add(boxGeo(V(x - 0.25, 0, -4.2), V(x + 0.25, 12.4, 1.4), 1.6, true), bk, m); }
  for (const y of [3.3, 6.6, 9.9]) for (const s of [-1, 1]) { const a = s < 0 ? -8.6 : 1.7, c = s < 0 ? -1.7 : 8.6; if (s < 0 && y < 7) { box(b, m, a, y - 0.22, -4, c, y, -1.0, fl); box(b, m, -2.7, y - 0.22, -1.0, c, y, 1.2, fl); } else box(b, m, a, y - 0.22, -4, c, y, 1.2, fl); }
  for (const s of [-1, 1]) open.add(s < 0 ? quad(V(-10, 12.2, 2), V(0, 15.6, 2), V(0, 15.6, -5), V(-10, 12.2, -5), 4, 3) : quad(V(0, 15.6, 2), V(10, 12.2, 2), V(10, 12.2, -5), V(0, 15.6, -5), 4, 3), lam("whRoof", () => ({ map: rep(roofHD("#7a8aa0", true), 1, 1), side: THREE.DoubleSide })), m);
  // the stairs people take instead: two flights on the left
  for (let q = 0; q < 2; q++) for (let k = 0; k < 11; k++) { const x = -7.4 + k * 0.43, y = q * 3.3 + (k + 1) * 0.3; box(b, m, x, y - 0.09, -0.9, x + 0.47, y, 1.0, k % 2 ? plank("#e0b070") : fl); if (k % 2 === 0) rod(b, [x + 0.2, y, 1.0], [x + 0.2, y + 0.85, 1.0], 0.03, woodD(), m); }
  for (let q = 0; q < 2; q++) { rod(b, [-7.2, q * 3.3 + 1.15, 1.0], [-2.7, q * 3.3 + 4.15, 1.0], 0.045, woodD(), m); rod(b, [-7.5, q * 3.3 + 0.08, 1.0], [-2.7, q * 3.3 + 3.2, 1.0], 0.09, woodD(), m); }
  // windows, goods on the floors
  for (const y of [1.2, 4.5, 7.8]) for (const x of [-6.6, -3.6, 3.4, 6.4]) { box(b, m, x - 0.62, y, -3.98, x + 0.62, y + 1.4, -3.92, col("winF", "#fbf2dc")); box(b, m, x - 0.52, y + 0.1, -3.95, x + 0.52, y + 1.3, -3.9, glow("whWin", "#a8d4f0", 0.8)); box(b, m, x - 0.03, y + 0.1, -3.92, x + 0.03, y + 1.3, -3.86, col("winF", "#fbf2dc")); }
  for (const [x, z, y, s] of [[3.2, -1.2, 0, 1.1], [4.5, -0.8, 0, 0.8], [3.2, -1.2, 1.1, 0.7], [6.6, -1.6, 0, 1.2], [2.9, -1, 3.3, 0.9], [5.6, -1.4, 3.3, 1.1], [3.4, -1.3, 6.6, 1.0], [6.6, -0.8, 6.6, 0.9], [-4.6, -2.6, 6.6, 1.1], [-3.0, -2.4, 3.3, 0.8]] as const) crate(b, m, x, z, y, s, x);
  for (const [x, z, y] of [[5.7, 0.1, 0], [7.4, -0.2, 3.3], [4.7, 0, 6.6], [-3.0, -2.9, 0]] as const) barrel(b, m, x, z, y, 1);
  setSight([]); for (const k of [-3, -2, 2, 3]) house(b, HOUSE[0] + k * 9.2, HOUSE[2] - 9, 0, 8.4, 9, 9 + (Math.abs(k) % 2) * 2, k + 5, 0);
  b.build(root, true); open.build(root, false);
};

// ---------------- the old sawmill by the river ----------------
const buildMill = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(MILL), r = rng(1852), pw = lam("millW", () => ({ map: rep(planksHD(), 0.8, 0.8), color: "#c88a58" })), rf = lam("millRf", () => ({ map: rep(roofHD("#8a4a3a"), 1, 1), side: THREE.DoubleSide }));
  b.add(quad(V(-140, 0, 60), V(140, 0, 60), V(140, 0, -160), V(-140, 0, -160), 70, 55), grassM(), m); b.add(quad(V(-140, 0.02, 14.5), V(140, 0.02, 14.5), V(140, 0.02, 7.5), V(-140, 0.02, 7.5), 90, 3), lam("dirtR", () => ({ map: rep(stoneHD("dirtT", ["#d8b078", "#d2a970", "#deb884", "#cca26a"], "#c8a068"), 1, 1) })), m);
  b.add(quad(V(-140, 0.05, -9), V(-6.4, 0.05, -9), V(-6.4, 0.05, 3.5), V(-140, 0.05, 3.5), 40, 4), lam("millR", () => ({ color: "#5fa8cc" })), m);
  // shed with an open front, saw-tooth of planks, a tall chimney
  box(b, m, -5, 0, -9, 6.5, 5.2, 0, pw); for (const s of [-1, 1]) b.add(s < 0 ? quad(V(-5.8, 4.9, 0.7), V(0.75, 8.6, 0.7), V(0.75, 8.6, -9.7), V(-5.8, 4.9, -9.7), 4, 5) : quad(V(0.75, 8.6, 0.7), V(7.3, 4.9, 0.7), V(7.3, 4.9, -9.7), V(0.75, 8.6, -9.7), 4, 5), rf, m);
  const gb = new THREE.Shape(); gb.moveTo(-5, 5.1); gb.lineTo(6.5, 5.1); gb.lineTo(0.75, 8.35); b.add(new THREE.ShapeGeometry(gb).translate(0, 0, 0.02), pw, m); box(b, m, -0.9, 0, 0.0, 2.4, 3.3, 0.06, col("doorDk", "#5a3a34")); for (const s of [-1, 1]) box(b, m, 0.75 + s * 2.55 - 0.85, 0, 0.05, 0.75 + s * 2.55 + 0.85, 3.4, 0.16, plank("#d8452f")); box(b, m, -1.0, 3.3, 0, 2.5, 3.5, 0.2, plank("#fbf0d8"));
  for (const x of [-3.9, 5.4]) { box(b, m, x - 0.6, 3.5 - 1.6, 0.02, x + 0.6, 3.4, 0.08, col("winF", "#fbf2dc")); box(b, m, x - 0.5, 2.0, 0.06, x + 0.5, 3.3, 0.1, glow("millWin", "#ffd98a", 1.0)); } box(b, m, 4.2, 4, -7, 5.6, 11, -5.6, lam("chimB", () => ({ map: rep(brick("ch", "#b8604a", "#a8523e", "#d8a088"), 1, 1) })));
  // the wheel
  const wm = at(IN(MILL, [-6.1, 2.1, -3.5])); for (const z of [-0.8, 0.8]) { b.add(new THREE.TorusGeometry(2.3, 0.12, 8, 40).translate(0, 0, z), woodD(), wm); for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; rod(b, [0, 0, z], [2.3 * Math.cos(a), 2.3 * Math.sin(a), z], 0.07, wood(), wm); } } for (let k = 0; k < 16; k++) b.add(boxGeo(V(2.0, -0.05, -0.8), V(2.65, 0.05, 0.8)), wood(), wm.clone().multiply(new THREE.Matrix4().makeRotationZ((k / 16) * TAU)));
  for (let k = 0; k < 7; k++) { const row = k < 4 ? 0 : 1, x = 8.4 + (k % 4) * 0.62 + row * 0.31; b.add(new THREE.CylinderGeometry(0.3, 0.3, 4.4, 18).rotateX(Math.PI / 2).translate(x, 0.3 + row * 0.52, 0.8), k % 2 ? wood() : woodD(), m); }
  // the wagon that will lose a spring
  const wg = at(IN(MILL, [10.4, 0, 8.6])); b.add(boxGeo(V(-1.15, 0.78, -0.6), V(1.15, 0.9, 0.6), 0, true), plank("#c8935c"), wg); for (const z of [-0.6, 0.55]) b.add(boxGeo(V(-1.15, 0.9, z), V(1.15, 1.32, z + 0.06), 0, true), plank("#3f8a78"), wg); for (const x of [-0.75, 0.75]) for (const z of [-0.72, 0.72]) { b.add(new THREE.TorusGeometry(0.42, 0.05, 8, 28).translate(x, 0.46, z), col("wheelR", "#d8452f"), wg); for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; rod(b, [x, 0.46, z], [x + 0.42 * Math.cos(a), 0.46 + 0.42 * Math.sin(a), z], 0.022, col("wheelR", "#d8452f"), wg); } }
  for (let k = 0; k < 46; k++) { const x = (r() - 0.5) * 120, z = -16 - r() * 50; prop(b, kit, ["tree_oak", "tree_default", "tree_fat"][k % 3], MILL[0] + x, 0, MILL[2] + z, 6 + r() * 4, r() * 6); } for (let k = 0; k < 8; k++) b.add(new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2).scale(40, 12 + r() * 10, 24).translate(-130 + k * 38, -1, -120), lam("hillM" + (k % 2), () => ({ color: k % 2 ? "#9cb868" : "#8aa85c" })), m);
  for (let k = 0; k < 16; k++) prop(b, kit, k % 2 ? "flower_yellowA" : "flower_redA", MILL[0] - 3 + r() * 16, 0, MILL[2] + 5.6 + r() * 1.4, 0.5 + r() * 0.2, r() * 6);
  b.build(root, true);
};

/** a brass bedstead with a quilt: head end at x0 */
const bed = (b: Batch, m: THREE.Matrix4, quilt: string) => { const br = col("brassK", "#e0a83a"), wh = col("sheetW", "#fbf6ea"); b.add(boxGeo(V(-0.95, 0.32, -0.45), V(0.95, 0.55, 0.45), 0, true), wh, m); b.add(boxGeo(V(-0.35, 0.4, -0.48), V(0.97, 0.6, 0.48), 0, true), col("quilt" + quilt, quilt), m); b.add(new THREE.CapsuleGeometry(0.13, 0.5, 6, 14).rotateX(Math.PI / 2).translate(-0.68, 0.64, 0), wh, m); for (const [x, h] of [[-1, 1.15], [1, 0.85]] as const) { for (const z of [-0.45, 0.45]) { rod(b, [x, 0, z], [x, h, z], 0.035, br, m); b.add(new THREE.SphereGeometry(0.06, 12, 10).translate(x, h + 0.03, z), br, m); } for (const y of [h, h - 0.42]) rod(b, [x, y, -0.45], [x, y, 0.45], 0.028, br, m); for (let k = 1; k < 5; k++) rod(b, [x, h - 0.42, -0.45 + k * 0.18], [x, h, -0.45 + k * 0.18], 0.016, br, m); } };
const buildWork = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, WORK, "workPaper", "#e0b070", "#b58a5e"); for (const [x, z, q, a] of [[-2.7, -2.3, "#d8452f", 0.1], [-2.8, -0.7, "#3f74b8", -0.05]] as const) bed(b, m.clone().multiply(new THREE.Matrix4().makeRotationY(a).setPosition(x, 0, z)), q);
  bed(b, m.clone().multiply(new THREE.Matrix4().makeRotationY(0.02).setPosition(-2.7, 1.12, -2.5)), "#5f9a5a"); for (let k = 0; k < 5; k++) { const x = -3.4 + k * 0.42; rod(b, [x, 1.9, -3.3], [x, 2.5 + 0.1 * (k % 2), -3.3], 0.03, woodD(), m); b.add(boxGeo(V(x - 0.1, 2.45, -3.36), V(x + 0.1, 2.62, -3.26), 0, true), iron(), m); }
  crate(b, m, 3.3, -2.5, 0, 0.8, 0.2); crate(b, m, 3.4, 0.2, 0, 0.6, 0.5); b.build(root, false);
};

// ---------------- the fair hall: iron ribs, glass, flags ----------------
const buildFair = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(FAIR), g1 = col("fairG", "#3f8a78"), cr = col("fairC", "#fbf0d8"), gold = col("brassK", "#e0a83a"), red = col("otisR", "#d8452f");
  b.add(quad(V(-40, 0, 32), V(40, 0, 32), V(40, 0, -30), V(-40, 0, -30), 34, 26), lam("fairF", () => ({ map: rep(planksHD(), 1, 1), color: "#d8ac78" })), m);
  const R = 17, H = 9; for (let k = 0; k < 8; k++) { const z = 14 - k * 5.6; for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(0.26, 0.3, H, 14).translate(s * R, H / 2, z), g1, m); b.add(new THREE.CylinderGeometry(0.42, 0.3, 0.5, 14).translate(s * R, H, z), gold, m); } b.add(new THREE.TorusGeometry(R, 0.24, 8, 48, Math.PI).translate(0, H, z), g1, m); if (k < 7) for (let q = 1; q < 12; q++) { const a = (q / 12) * Math.PI; rod(b, [R * Math.cos(a), H + R * Math.sin(a), z], [R * Math.cos(a), H + R * Math.sin(a), z - 5.6], 0.07, g1, m); } }
  // the end wall: a glass fan, two galleries down the sides with rails
  const ez = -25.4; for (let q = 0; q <= 14; q++) { const x = -R + (q / 14) * 2 * R; rod(b, [x, 0, ez], [x, H + Math.sqrt(Math.max(0.01, R * R - x * x)), ez], 0.1, g1, m); } for (const y of [4.6, 9, 13.5, 18, 22]) { const w = y <= H ? R : Math.sqrt(Math.max(0, R * R - (y - H) ** 2)); rod(b, [-w, y, ez], [w, y, ez], 0.12, g1, m); }
  for (const s of [-1, 1]) { b.add(boxGeo(V(s > 0 ? R - 4.2 : -R - 1, 4.3, -25), V(s > 0 ? R + 1 : -R + 4.2, 4.6, -3), 0, true), cr, m); rod(b, [s * (R - 4.2), 5.5, -25], [s * (R - 4.2), 5.5, -3], 0.08, gold, m); for (let k = 0; k < 28; k++) rod(b, [s * (R - 4.2), 4.6, -25 + k * 0.8], [s * (R - 4.2), 5.5, -25 + k * 0.8], 0.03, g1, m); for (let k = 0; k < 5; k++) b.add(new THREE.CylinderGeometry(0.16, 0.18, 4.4, 12).translate(s * (R - 4.2), 2.2, -4 - k * 5), g1, m); }
  for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { const z = 11 - k * 5.6, c = [red, col("flagB", "#3f74b8"), gold][k % 3]; b.add(boxGeo(V(s * 10.6 - 0.75, 12.8, z - 0.03), V(s * 10.6 + 0.75, 16.2, z + 0.03)), c, m); b.add(boxGeo(V(s * 10.6 - 0.75, 13.3, z - 0.05), V(s * 10.6 + 0.75, 13.6, z + 0.05)), cr, m); rod(b, [s * 10.6 - 0.95, 16.25, z], [s * 10.6 + 0.95, 16.25, z], 0.05, gold, m); rod(b, [s * 10.6, 16.25, z], [s * 10.6, H + Math.sqrt(R * R - 112), z], 0.02, iron(), m); }
  // other wonders of the fair: a telescope, an urn, a statue-like fountain, potted trees
  const tl = at(IN(FAIR, [-8, 0, -7])); for (const [x, z] of [[-0.6, -0.4], [0.6, -0.4], [0, 0.7]]) rod(b, [x, 0, z], [0, 1.7, 0], 0.07, woodD(), tl); rod(b, [-1.2, 1.2, 0], [1.4, 2.6, 0], 0.22, gold, tl, 18); rod(b, [1.3, 2.55, 0], [2.0, 2.93, 0], 0.3, col("flagB", "#3f74b8"), tl, 18);
  const fo = at(IN(FAIR, [8.2, 0, -8])); for (const [y, w] of [[0.2, 2.2], [1.6, 1.2], [2.6, 0.7]]) { b.add(new THREE.CylinderGeometry(w, w * 0.75, 0.4, 28).translate(0, y, 0), cr, fo); b.add(new THREE.CylinderGeometry(w * 0.88, w * 0.88, 0.06, 28).translate(0, y + 0.2, 0), col("fntW", "#7fc4e4"), fo); } rod(b, [0, 0, 0], [0, 2.9, 0], 0.18, cr, fo, 14);
  for (const [x, z] of [[-13, -3], [-5, -14], [5, -14], [12, -3.4], [-11, 5], [11.4, 5.4]] as const) { b.add(new THREE.CylinderGeometry(0.5, 0.38, 0.75, 18).translate(x, 0.38, z), red, m); prop(b, kit, "plant_bushLarge", FAIR[0] + x, 0.7, FAIR[2] + z, 1.5, x); }
  // the poor stairs, to the right: a fine flight that nobody will want
  const sm = at(IN(FAIR, [15.9, 0, -0.6])); for (let k = 0; k < 13; k++) box(b, sm, -0.9 + k * 0.32, 0, -0.95, -0.9 + (k + 1) * 0.32, 0.27 * (k + 1), 0.95, k % 2 ? plank("#e0b070") : plank("#c8935c")); for (const z of [-1, 1]) { rod(b, [-0.75, 1.15, z], [3.2, 4.45, z], 0.055, gold, sm); for (let k = 0; k < 6; k++) rod(b, [-0.75 + k * 0.64, 0.27 * (1 + 2 * k), z], [-0.75 + k * 0.64, 1.15 + 0.533 * k, z], 0.03, iron(), sm); b.add(new THREE.SphereGeometry(0.13, 16, 12).translate(-0.8, 1.3, z), gold, sm); }
  // the axeman's perch beside the rope
  b.add(boxGeo(V(0.5, 10.0, -0.55), V(2.7, 10.12, 0.55), 0, true), plank("#c8935c"), m); rod(b, [1.44, 8.9, 0], [2.6, 10.0, 0], 0.06, iron(), m); rod(b, [2.6, 10.1, 0.5], [2.6, 11.1, 0.5], 0.035, gold, m); rod(b, [1.6, 11.1, 0.5], [2.6, 11.1, 0.5], 0.035, gold, m);
  b.build(root, true);
  // the glass
  const gl = new THREE.MeshBasicMaterial({ color: "#d8f0ff", transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }); const v = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 40, 40, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), gl); v.position.set(FAIR[0], H, FAIR[2] - 5.6); v.layers.set(NOINK); root.add(v);
};

// ---------------- the street and its five-floor store ----------------
const buildStreet = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(STREET), cream = col("storeC", "#f3e2bd"), tr = col("storeT", "#3f8a78"), gold = col("brassK", "#e0a83a"), win = glow("storeWin", "#ffe2a0", 0.95), winB = glow("storeWinB", "#a8d4ee", 0.8);
  b.add(quad(V(-90, 0, 40), V(90, 0, 40), V(90, 0, -4), V(-90, 0, -4), 60, 14), cobM(), m); b.add(quad(V(-90, 0.12, -4), V(90, 0.12, -4), V(90, 0.12, -50), V(-90, 0.12, -50), 50, 12), paveM(), m); b.add(boxGeo(V(-90, 0, -4.1), V(90, 0.13, -3.9)), col("kerbS", "#c8bca6"), m);
  // the store: five floors of columns and big windows, a tall glass bay up the middle for the cabin
  const X = 7.2, F = 3.15, z0 = -7.4; box(b, m, -X, 0.1, -20, X, 0.6 + 5 * F + 0.4, -9.0, cream); for (let k = 0; k <= 5; k++) for (const s of [-1, 1]) box(b, m, s > 0 ? 1.75 : -X - 0.15, 0.5 + k * F - 0.2, -9, s > 0 ? X + 0.15 : -1.75, 0.5 + k * F + 0.12, z0 - 0.2, k === 5 ? tr : cream);
  for (let k = 0; k < 5; k++) for (const s of [-1, 1]) for (let q = 0; q < 3; q++) { const x = s * (2.65 + q * 1.75); box(b, m, x - 0.68, 0.75 + k * F, -8.98, x + 0.68, 0.5 + (k + 1) * F - 0.3, -8.9, (k + q) % 3 ? win : winB); box(b, m, x - 0.03, 0.75 + k * F, -8.9, x + 0.03, 0.5 + (k + 1) * F - 0.3, -8.82, tr); b.add(new THREE.CylinderGeometry(0.13, 0.15, F - 0.35, 12).translate(x + s * 0.88, 0.5 + (k + 0.5) * F, -8.5), cream, m); }
  for (const s of [-1, 1]) { b.add(boxGeo(V(s * 1.6 - 0.16, 0.1, -9), V(s * 1.6 + 0.16, 0.6 + 5 * F + 0.2, -5.7), 0, true), tr, m); } box(b, m, -1.5, 0.1, -9, 1.5, 0.6 + 5 * F, -8.92, col("shaftB", "#8fb4b0")); for (let k = 0; k <= 5; k++) box(b, m, -1.5, 0.42 + k * F, -8.95, 1.5, 0.52 + k * F, -8.6, gold);
  box(b, m, -X - 0.5, 0.6 + 5 * F, -20, X + 0.5, 1.3 + 5 * F, -5.5, tr); for (let k = 0; k < 15; k++) box(b, m, -X - 0.2 + k * 1.03, 0.25 + 5 * F, -7.7, -X + 0.15 + k * 1.03, 0.6 + 5 * F, -7.2, gold); const pd = new THREE.Shape(); pd.moveTo(-2.4, 0); pd.lineTo(2.4, 0); pd.lineTo(0, 1.7); b.add(new THREE.ExtrudeGeometry(pd, { depth: 0.6, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 1 }).translate(0, 1.35 + 5 * F, -6.4), cream, m); b.add(new THREE.SphereGeometry(0.42, 20, 14).scale(1, 1, 0.4).translate(0, 1.95 + 5 * F, -5.75), gold, m);
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const x = s * (3.1 + k * 2.8); for (let j = 0; j < 6; j++) b.add(quad(V(x - 1.2 + j * 0.4, 2.55, -7.0), V(x - 0.8 + j * 0.4, 2.55, -7.0), V(x - 0.8 + j * 0.4, 3.2, -8.6), V(x - 1.2 + j * 0.4, 3.2, -8.6)), lam("awn" + (j % 2), () => ({ color: j % 2 ? "#fbf0d8" : "#d8452f", side: THREE.DoubleSide })), m); }
  setSight([]); for (const k of [-5, -4, -3, -2, 2, 3, 4, 5]) house(b, STREET[0] + k * 8 + (k < 0 ? 4 : -4) + (k < 0 ? -0.6 : 0.6), STREET[2] - 12.6, 0, 7.6, 8, 8.2 + (Math.abs(k) % 3) * 1.5, k + 7, 0.1);
  for (const x of [-10, -4.6, 4.6, 10]) { rod(b, [x, 0, -4.4], [x, 3.3, -4.4], 0.07, iron(), m); b.add(new THREE.CylinderGeometry(0.2, 0.13, 0.46, 6).translate(x, 3.5, -4.4), glow("nyLamp", "#ffe6b0", 0.95), m); b.add(new THREE.ConeGeometry(0.27, 0.22, 6).translate(x, 3.84, -4.4), iron(), m); }
  // the stall where almost nobody buys
  const st = at(IN(STREET, [1.15, 0, -0.1])); b.add(boxGeo(V(-1.3, 0, -0.7), V(1.3, 0.12, 0.7), 0, true), plank("#8a5230"), st); b.build(root, true);
};
const buildCabinRoom = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, CABIN, "storePaper", "#8fb8b0", "#b07a50"), br = col("brassK", "#e0a83a"); for (let k = 0; k < 9; k++) box(b, m, -3.9 + k * 0.27, 0, -1.6, -3.63 + k * 0.27, 0.25 * (k + 1), 0.0, k % 2 ? plank("#e0b070") : plank("#c8935c")); rod(b, [-3.8, 1.1, 0.02], [-1.5, 3.2, 0.02], 0.045, br, m); for (let k = 0; k < 5; k++) rod(b, [-3.7 + k * 0.54, 0.25 * (1 + 2 * k), 0.02], [-3.7 + k * 0.54, 1.2 + 0.49 * k, 0.02], 0.025, br, m);
  for (const [y, c] of [[1.1, "#d8452f"], [1.6, "#3f74b8"], [2.1, "#f0c23a"]] as const) { box(b, m, 2.2, y - 0.05, -3.35, 3.9, y, -2.95, woodD()); for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.15, 0.15, 0.24, 18).translate(2.42 + k * 0.42, y + 0.12, -3.15), col("hatbx" + ((k + Math.round(y * 2)) % 3), [c, "#fbf0d8", "#8a5a9a"][(k + Math.round(y * 2)) % 3]), m); } b.build(root, false);
};

// ---------------- the growing city, with one tall tower of our own drawing ----------------
const buildCity = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(CITY), st = lam("empS", () => ({ map: rep(brick("emp", "#efd9b0", "#e6cc9c", "#c8a878"), 1, 1) })), sil = col("empM", "#c8d4e0"), wn = glow("empW", "#ffd98a", 0.85);
  b.add(quad(V(-260, 0, 120), V(260, 0, 120), V(260, 0, -260), V(-260, 0, -260), 200, 150), cobM(), m); b.add(quad(V(-260, 0.05, 30), V(260, 0.05, 30), V(260, 0.05, 8), V(-260, 0.05, 8), 120, 6), paveM(), m);
  const tw = at(IN(CITY, [0, 0, -34])); let y = 0; for (const [w, d, h] of [[15, 12, 11], [11.5, 9.5, 17], [8.6, 7.4, 25], [6.2, 5.6, 5], [4.2, 4.2, 4]]) { b.add(boxGeo(V(-w / 2, y, -d / 2), V(w / 2, y + h, d / 2), 2.4), st, tw); for (let k = 0; k < Math.floor(w / 1.25); k++) { const x = -w / 2 + 0.75 + k * 1.25; if (x > w / 2 - 0.4) continue; for (let q = 0; q < Math.floor(h / 1.7); q++) box(b, tw, x - 0.26, y + 0.5 + q * 1.7, d / 2, x + 0.26, y + 1.6 + q * 1.7, d / 2 + 0.08, (k * 3 + q * 5) % 7 < 3 ? wn : col("empD", "#5a7a9a")); for (let q = 0; q < Math.floor(h / 1.7); q++) if (k < Math.floor(d / 1.25)) { const z = -d / 2 + 0.75 + k * 1.25; box(b, tw, -w / 2 - 0.08, y + 0.5 + q * 1.7, z - 0.26, -w / 2, y + 1.6 + q * 1.7, z + 0.26, (k * 5 + q * 3) % 7 < 3 ? wn : col("empD", "#5a7a9a")); } } y += h; }
  b.add(new THREE.CylinderGeometry(1.1, 1.7, 6, 16).translate(0, y + 3, 0), sil, tw); b.add(new THREE.ConeGeometry(1.1, 2, 16).translate(0, y + 7, 0), sil, tw); rod(b, [0, y + 7, 0], [0, y + 15, 0], 0.16, sil, tw);
  for (let k = 0; k < 14; k++) prop(b, kit, "tree_default", CITY[0] - 40 + k * 6.2, 0, CITY[2] + 9 + (k % 2) * 2, 3.4, k); b.build(root, true);
};

// ---------------- Paris ----------------
const buildParis = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(PARIS), ir = col("eifI", "#b5683c"), ir2 = col("eifJ", "#d08a50"), r = rng(1889);
  b.add(quad(V(-260, 0, 140), V(260, 0, 140), V(260, 0, -260), V(-260, 0, -260), 130, 100), grassM(), m); b.add(quad(V(-7, 0.03, 140), V(7, 0.03, 140), V(7, 0.03, -80), V(-7, 0.03, -80), 5, 70), lam("sandP", () => ({ map: rep(stoneHD("sandPT", ["#eed6a4", "#e8cd98", "#f2ddb0", "#e4c88e"], "#e0c488"), 1, 1) })), m);
  const N = 16, H = 48, ys = Array.from({ length: N + 1 }, (_, k) => (k / N) * H), P = (sx: number, sz: number, y: number): V3 => [sx * legX(y), y, sz * legX(y)];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let k = 0; k < N; k++) { const a = P(sx, sz, ys[k]), c = P(sx, sz, ys[k + 1]), w = ys[k] < 17 ? 1.5 : 0.35, w2 = ys[k + 1] < 17 ? 1.5 : 0.35; for (const [ox, oz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) rod(b, [a[0] + ox * w, a[1], a[2] + oz * w], [c[0] + ox * w2, c[1], c[2] + oz * w2], ys[k] < 17 ? 0.2 : 0.15, ir, m, 6); for (const z of [-1, 1]) { rod(b, [a[0] - w, a[1], a[2] + z * w], [c[0] + w2, c[1], c[2] + z * w2], 0.1, ir2, m, 5); rod(b, [a[0] + w, a[1], a[2] + z * w], [c[0] - w2, c[1], c[2] + z * w2], 0.1, ir2, m, 5); } }
  for (let k = 7; k < N; k++) { const a = legX(ys[k]), c = legX(ys[k + 1]); for (const z of [-1, 1]) { rod(b, [-a, ys[k], z * a], [c, ys[k + 1], z * c], 0.1, ir2, m, 5); rod(b, [a, ys[k], z * a], [-c, ys[k + 1], z * c], 0.1, ir2, m, 5); } }
  for (const [y, t] of [[9.5, 1.3], [20, 1.0], [H, 0.8]]) { const w = legX(y) + (y < 15 ? 2.4 : 1.1); b.add(boxGeo(V(-w, y, -w), V(w, y + t, w), 0, true), ir, m); b.add(boxGeo(V(-w - 0.3, y + t, -w - 0.3), V(w + 0.3, y + t + 0.25, w + 0.3)), ir2, m); } b.add(new THREE.TorusGeometry(7.4, 0.28, 8, 40, Math.PI).translate(0, 2.0, legX(4) + 1.2), ir, m);
  b.add(new THREE.CylinderGeometry(0.9, 1.1, 2.2, 14).translate(0, H + 1.8, 0), ir2, m); b.add(new THREE.SphereGeometry(0.95, 18, 10, 0, TAU, 0, Math.PI / 2).translate(0, H + 2.9, 0), ir, m); rod(b, [0, H + 3.6, 0], [0, H + 8.5, 0], 0.12, ir, m); for (const [k, c] of [[0, "#3f74b8"], [1, "#fbf6ea"], [2, "#d8452f"]] as const) b.add(boxGeo(V(0.1 + k * 1.0, H + 6.4, -0.04), V(1.1 + k * 1.0, H + 8.3, 0.04)), col("fr" + k, c), m);
  for (let k = 0; k < 34; k++) for (const s of [-1, 1]) if (k % 2 === (s > 0 ? 0 : 1)) prop(b, kit, "tree_fat", PARIS[0] + s * (15 + r() * 3 + (k % 3) * 3), 0, PARIS[2] + 40 - k * 4.6, 4.6 + r(), r() * 6); setSight([]); for (let k = 0; k < 16; k++) house(b, PARIS[0] - 75 + k * 10, PARIS[2] - 70, 0, 9.4, 9, 9 + (k % 3) * 1.3, k * 2, 0); b.build(root, true);
};

// ---------------- a lift today ----------------
const buildLift = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(LIFT), wall = lam("liftW", () => ({ map: rep(planksHD(), 0.25, 0.25), color: "#e6b87a" })), st = col("liftS", "#c8d2de"), br = col("brassK", "#e0a83a"); box(b, m, -1.7, -0.1, -1.3, 1.7, 0, 3.8, col("liftF", "#8a4a50")); b.add(boxGeo(V(-1.7, 2.75, -1.3), V(1.7, 2.85, 3.8), 0, true), glow("liftC", "#f3dcb4", 0.8), m);
  for (let k = 0; k < 4; k++) box(b, m, -1.62 + k * 0.82, 0.12, -1.3, -0.86 + k * 0.82, 2.7, -1.2, wall); box(b, m, -1.7, 0, -1.4, 1.7, 2.8, -1.28, st); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) box(b, m, s > 0 ? 1.62 : -1.72, 0.12, -1.2 + k * 1.2, s > 0 ? 1.72 : -1.62, 2.7, -0.08 + k * 1.2, wall);
  rod(b, [-1.6, 0.98, -1.1], [1.6, 0.98, -1.1], 0.045, br, m); for (const x of [-1.2, 0, 1.2]) rod(b, [x, 0.98, -1.2], [x, 0.98, -1.1], 0.03, br, m); for (const x of [-0.8, 0.8]) b.add(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 24).translate(x, 2.74, 0), glow("liftL", "#fff0cc", 2.0), m);
  // a panel of round buttons, no numbers
  box(b, m, 0.16, 1.15, -1.2, 0.54, 2.05, -1.16, st); for (let k = 0; k < 5; k++) for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.066, 0.066, 0.05, 28).rotateX(Math.PI / 2).translate(0.35 + s * 0.09, 1.28 + k * 0.16, -1.14), k === 3 && s > 0 ? glow("btnOn", "#ffcf5a", 1.7) : col("btn", "#5fa3c4"), m); b.build(root, false);
};

const soft = (key: string, a: string, c: string, dots: string) => ctex("soft" + key, 512, 768, (g, r) => { const gr = g.createLinearGradient(0, 0, 0, 768); gr.addColorStop(0, a); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, 512, 768); for (let k = 0; k < 24; k++) { const x = r() * 512, y = r() * 768, q = 16 + r() * 44, rg = g.createRadialGradient(x, y, q * 0.7, x, y, q); rg.addColorStop(0, dots); rg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = rg; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); } });
const buildSoft = (root: THREE.Object3D) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(44, 40), new THREE.MeshBasicMaterial({ map: soft("slice", "#ffd98a", "#fff0cc", "rgba(255,255,255,0.3)"), fog: false })); m.position.set(SLICE[0], 4, SLICE[2] - 9); m.layers.set(NOINK); root.add(m); };
const buildArch = (root: THREE.Object3D, kit: Kit) => { const b = new Batch(), m = at(ARCH), r = rng(5); b.add(quad(V(-30, 0, 20), V(30, 0, 20), V(30, 0, -60), V(-30, 0, -60), 24, 32), grassM(), m); for (let k = 0; k < 5; k++) b.add(new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2).scale(16, 6 + r() * 4, 9).translate(-30 + k * 15, -0.6, -46), lam("hillM" + (k % 2), () => ({ color: k % 2 ? "#9cb868" : "#8aa85c" })), m); for (let k = 0; k < 12; k++) { const x = -20 + k * 3.8; prop(b, kit, k % 2 ? "tree_oak" : "tree_default", ARCH[0] + x, 0, ARCH[2] - 14 - r() * 8, 5 + r() * 2, k); } for (let k = 0; k < 20; k++) prop(b, kit, k % 2 ? "flower_yellowA" : "flower_redA", ARCH[0] + (r() - 0.5) * 9, 0, ARCH[2] - 1 - r() * 7, 0.45, k); b.build(root, true); };

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), g = new THREE.Group(), I = new THREE.Matrix4();
  if (name === "post") { b.add(new THREE.CylinderGeometry(0.13, 0.16, 1.2, 14).translate(0, 0.6, 0), iron()); b.add(new THREE.SphereGeometry(0.19, 16, 12).translate(0, 1.3, 0), col("brassK", "#e0a83a")); }
  else if (name === "crate") crate(b, I, 0, 0, 0, 0.9, 0.3);
  else if (name === "logs") { for (let k = 0; k < 3; k++) b.add(new THREE.CylinderGeometry(0.28, 0.28, 2.2, 18).rotateX(Math.PI / 2).translate(k === 2 ? 0 : (k - 0.5) * 0.6, k === 2 ? 0.8 : 0.28, 0), k % 2 ? wood() : woodD()); }
  else if (name === "tools") { b.add(boxGeo(V(-0.45, 0, -0.22), V(0.45, 0.34, 0.22), 0, true), col("otisR", "#d8452f")); rod(b, [-0.36, 0.3, 0], [-0.36, 0.7, 0], 0.03, woodD()); rod(b, [0.36, 0.3, 0], [0.36, 0.7, 0], 0.03, woodD()); rod(b, [-0.42, 0.7, 0], [0.42, 0.7, 0], 0.045, woodD()); rod(b, [0.1, 0.3, 0.05], [0.24, 0.62, 0.05], 0.03, wood()); b.add(boxGeo(V(0.13, 0.58, -0.02), V(0.38, 0.7, 0.12), 0, true), iron()); }
  else return null;
  b.build(g, false); g.scale.setScalar(s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => { setSight(rays); setSight([]); buildHouse(root); buildMill(root, kit); buildWork(root); buildFair(root, kit); buildStreet(root); buildCabinRoom(root); buildCity(root, kit); buildParis(root, kit); buildLift(root); buildSoft(root); buildArch(root, kit); };
export class ShortProps {
  group = new THREE.Group(); hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(p: PropPose) { this.hero.update(p); }
}
