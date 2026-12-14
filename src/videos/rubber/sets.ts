// The sets of "Goodyear's Bad Years", our own storybook Woburn, Massachusetts, of the 1830s: a street of painted
// clapboard houses (white, cream, barn red, grey-blue) with shingle roofs and chimney stacks, a dirt road; Goodyear's
// kitchen (one room plan: a bench of jars along the back wall, the stove by the window, posed in hero.ts) and the
// debtors' cell (stone walls, a cot, iron bars); and today: a grey asphalt road with white lane lines, pavements, a
// tyre shop with a tall glass front (no words anywhere), trees and town blocks behind.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, tri, Kit, Ray, setSight, inTheWay, prop } from "../../engine/build";
import { ctex, rng, planksHD, rep, jit, cobbleHD, grassHD, stoneHD, roofHD, waterNear } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { D0, HOME, GARDEN, STUDY, HALL, ROOM_H, PropPose, V3 } from "./story";
import { Hero } from "./hero";

const TAU = Math.PI * 2;
// ---------------- noise ----------------
const hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const vnoise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x: number, y: number) => 0.55 * vnoise(x, y) + 0.3 * vnoise(x * 2.03 + 5.1, y * 2.03 - 3.7) + 0.15 * vnoise(x * 4.1 - 9.3, y * 4.1 + 2.2);
const sstep = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------------- materials + helpers ----------------
const glow = (key: string, col: string, k: number) => lam("glow" + key, () => ({ color: "#000000", emissive: new THREE.Color(col).multiplyScalar(k) }));
const wood = () => lam("plankWood", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#c49a70" }));
const woodD = () => lam("plankWoodD", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#8a6448" }));
const iron = () => lam("setIron", () => ({ color: "#4a4e5a" }));
const at = (o: V3) => new THREE.Matrix4().setPosition(o[0], o[1], o[2]);
const box = (b: Batch, m: THREE.Matrix4, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), mat, m);
const lightPool = () => ctex("lightPool", 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,214,150,0.85)"); gr.addColorStop(0.5, "rgba(255,190,120,0.3)"); gr.addColorStop(1, "rgba(255,170,100,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const glowPlane = (root: THREE.Object3D, p: V3, w: number, h: number, flat: boolean, k: number, yaw = Math.PI) => {
  const g = new THREE.PlaneGeometry(w, h); if (flat) g.rotateX(-Math.PI / 2); else g.rotateY(yaw);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: lightPool(), transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.position.set(...p); m.layers.set(NOINK); root.add(m);
};
const timberTex = () => ctex("timberRough", 256, 512, (g, r) => {
  g.fillStyle = "#b08a62"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 60; i++) { g.strokeStyle = r() < 0.5 ? "rgba(90,60,40,0.3)" : "rgba(255,230,190,0.2)"; g.lineWidth = 1 + r() * 3; const x = r() * 256; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 10, 170, x - 10, 340, x + 5, 512); g.stroke(); }
});
const barrel = (b: Batch, m: THREE.Matrix4, x: number, z: number, y = 0, s = 1) => {
  b.add(new THREE.CylinderGeometry(0.3 * s, 0.26 * s, 0.82 * s, 14).translate(x, y + 0.41 * s, z), lam("barrel", () => ({ map: rep(timberTex(), 1, 0.5), color: "#c08a5a" })), m);
  for (const yy of [0.16, 0.66]) b.add(new THREE.CylinderGeometry(0.3 * s, 0.3 * s, 0.05 * s, 14).translate(x, y + yy * s, z), iron(), m);
};
const crate = (b: Batch, m: THREE.Matrix4, x: number, z: number, y = 0, s = 0.6, yaw = 0) =>
  b.add(new THREE.BoxGeometry(s, s, s).rotateY(yaw).translate(x, y + s / 2, z), lam("crate", () => ({ map: rep(planksHD(), 0.3, 0.3), color: "#c89a68" })), m);

// ---------------- the valley floor ----------------
/** ground height: flat (the rooms, the line and the river banks all sit at D0) */
export const hgt = (_x: number, _z: number) => 0;

// ---------------- the city ----------------
const BRICKS = ["#f2ede2", "#9aae8a", "#a8483a", "#8a9cae", "#f4efe6", "#c8a8a0"];
const brickTex = () => ctex("clapboard", 256, 256, (g, r) => {
  g.fillStyle = "#d8d2c8"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) { g.fillStyle = jit(r, "#f6f4ee", 0.04); g.fillRect(0, y + 3, 256, 13); }
});
const slate = () => lam("lroof", () => ({ map: roofHD("#6a5a50", false), color: "#ffffff" }));
const sash = () => lam("lsashFrame", () => ({ color: "#f4f1ea" }));
const pane = () => lam("lpane", () => ({ color: "#2e3440" }));
/** a Georgian brick terrace house, front facing +z (or -z when flip): flat brick front, white sash windows in rows,
 *  a black door with a white surround at street level, a low slate roof behind a parapet, chimney stacks */
const lhouse = (b: Batch, x: number, z: number, w: number, d: number, h: number, si: number, flip = false, door = true) => {
  const r2 = Math.max(w, d) / 2 + 1;
  if (inTheWay(x - r2, x + r2, D0, D0 + h + 3, z - r2, z + r2)) return;
  const m = new THREE.Matrix4().compose(V(x, D0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, flip ? Math.PI : 0, 0)), V(1, 1, 1));
  const wall = lam("lwall" + (si % 6), () => ({ map: rep(brickTex(), 1, 1), color: BRICKS[si % 6] }));
  b.add(boxGeo(V(-w / 2, 0, -d), V(w / 2, h, 0), 2), wall, m);
  b.add(new THREE.BoxGeometry(w + 0.1, 0.35, 0.25).translate(0, h - 0.2, 0.05), lam("lcornice", () => ({ color: "#ece4d4" })), m);
  b.add(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).scale(w - 0.4, 2.2, d - 0.4).translate(0, h + 1.0, -d / 2), slate(), m);
  for (const sx of [-1, 1]) {
    b.add(new THREE.BoxGeometry(1.0, 2.2, 0.7).translate(sx * (w / 2 - 0.6), h + 1.1, -d / 2), wall, m);
    for (const k of [-0.25, 0.25]) b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.45, 8).translate(sx * (w / 2 - 0.6) + k, h + 2.4, -d / 2), lam("lpot", () => ({ color: "#b8683e" })), m);
  }
  const n = Math.max(2, Math.round(w / 1.9));
  for (let k = 0; k < n; k++) for (let y = 1.6; y < h - 1.2; y += 3.1) {
    const px = ((k + 0.5) / n - 0.5) * w;
    if (door && y < 3 && Math.abs(px) < 1.2) continue;
    b.add(new THREE.BoxGeometry(0.95, 1.75, 0.08).translate(px, y + 0.4, 0.02), sash(), m);
    b.add(new THREE.BoxGeometry(0.75, 1.55, 0.1).translate(px, y + 0.4, 0.03), pane(), m);
    b.add(new THREE.BoxGeometry(0.75, 0.05, 0.12).translate(px, y + 0.4, 0.04), sash(), m);
    b.add(new THREE.BoxGeometry(1.05, 0.12, 0.16).translate(px, y - 0.5, 0.05), sash(), m);
  }
  if (door) {
    b.add(new THREE.BoxGeometry(1.5, 3.0, 0.12).translate(0, 1.5, 0.05), sash(), m);
    b.add(new THREE.BoxGeometry(1.0, 2.2, 0.14).translate(0, 1.1, 0.06), lam("ldoor", () => ({ color: "#22222a" })), m);
    b.add(new THREE.CylinderGeometry(0.5, 0.5, 0.15, 16, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(0, 2.45, 0.07), pane(), m);
  }
};
const buildCity = (root: THREE.Object3D) => {
  const b = new Batch(), r = rng(1797);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), lam("cityGround", () => ({ map: rep(cobbleHD(), 400, 400), color: "#857a72" })));
  ground.position.set(0, D0 - 0.06, 0); ground.receiveShadow = true; root.add(ground);
  ground.material = lam("dirtGround", () => ({ map: rep(cobbleHD(), 400, 400), color: "#b49a78" }));
  // blocks of terraces on a loose grid, out to ~420 m, streets between (the street of Cavendish's house is built below)
  for (let gx = -300; gx <= 300; gx += 15) for (let gz = -300; gz <= 200; gz += 15) {
    if (Math.abs(gx) < 75 && gz > -30 && gz < 40) continue;
    if (r() < 0.1) continue;
    const w = 8 + r() * 4, d = 8 + r() * 3, h = 6 + r() * 3;
    lhouse(b, gx + r() * 2, gz + d / 2 + r() * 2, w, d, h, Math.floor(r() * 60), r() < 0.5, false);
  }
  // a white church steeple far off
  const white = lam("steepleWhite", () => ({ color: "#f4f1ea" })), roofS = lam("steepleRoof", () => ({ color: "#5c6472" }));
  b.add(new THREE.BoxGeometry(14, 12, 24).translate(-60, D0 + 6, -160), white);
  b.add(new THREE.BoxGeometry(6, 20, 6).translate(-60, D0 + 10, -146), white);
  b.add(new THREE.ConeGeometry(3.6, 14, 4).rotateY(Math.PI / 4).translate(-60, D0 + 27, -146), roofS);
  b.build(root, true);
};

/** Goodyear's street in Woburn, built outside the sight-line cull (the camera looks straight at it) */
const buildStreet = (root: THREE.Object3D) => {
  const b = new Batch(), r = rng(1839);
  for (let k = 0; k < 9; k++) for (const s of [-1, 1]) {
    const x = s * (6.4 + 7.4 * k);
    lhouse(b, x, 0, 6.8, 9, 6.5 + (k % 3) * 0.9, k * 2 + (s > 0 ? 1 : 4), false, true);
  }
  for (let x = -66; x <= 66; x += 7.4) lhouse(b, x, 17, 6.8, 9, 6.5 + (Math.round(x) % 2 ? 0.9 : 0), Math.floor(Math.abs(x) * 7) + 2, true, true);
  // plank sidewalks both sides, a dirt road between, hitching posts, a few barrels and crates by the doors
  const plank = lam("walkPlank", () => ({ map: rep(planksHD(), 12, 0.6), color: "#a88a68" }));
  for (const [z0, z1] of [[0, 2.0], [15, 17]] as const) b.add(boxGeo(V(-70, D0 - 0.06, z0), V(70, D0 + 0.1, z1)), plank);
  b.add(new THREE.PlaneGeometry(140, 13).rotateX(-Math.PI / 2).translate(0, D0 - 0.03, 8.5), lam("dirtRoad", () => ({ map: rep(cobbleHD(), 40, 4), color: "#a89c8c" })));
  for (const x of [-12, -4.5, 9, 17]) { b.add(new THREE.CylinderGeometry(0.08, 0.09, 1.1, 8).translate(x, D0 + 0.55, 2.2), woodD()); b.add(new THREE.CylinderGeometry(0.08, 0.09, 1.1, 8).translate(x + 1.6, D0 + 0.55, 2.2), woodD()); b.add(new THREE.BoxGeometry(1.7, 0.08, 0.08).translate(x + 0.8, D0 + 1.0, 2.2), woodD()); }
  for (const x of [-8, 3.5, 13]) barrel(b, at([0, 0, 0]), x + r(), 1.3, D0 + 0.1, 0.7);
  // the street lamps of the time: plain posts with a lantern box
  for (const x of [-11, 6, 22, -28]) {
    b.add(new THREE.CylinderGeometry(0.06, 0.09, 3.2, 8).translate(x, D0 + 1.7, 1.8), iron());
    b.add(new THREE.BoxGeometry(0.34, 0.45, 0.34).translate(x, D0 + 3.5, 1.8), lam("lanternBox", () => ({ color: "#2a2830" })));
  }
  // Goodyear's house: a modest cream house, two steps up to the door
  const hm = at([HOME[0], D0, HOME[2]]);
  lhouse(b, HOME[0], HOME[2], 6.0, 9, 7.2, 1, false, true);
  for (let k = 0; k < 2; k++) b.add(new THREE.BoxGeometry(2.0, 0.16, 0.42 - k * 0.12).translate(0, 0.08 + k * 0.16, 0.25 + (0.42 - k * 0.12) / 2), lam("lstep", () => ({ color: "#d6d0c4" })), hm);
  b.build(root, true);
};

// ---------------- today: a road and the tyre shop ----------------
const buildRoad = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(GARDEN), r = rng(2026);
  const asphalt = lam("asphalt", () => ({ map: rep(stoneHD("asphaltHD", ["#5a5e66", "#545860", "#60646c", "#585c64"], "#50545c"), 40, 4), color: "#ffffff" }));
  b.add(new THREE.PlaneGeometry(400, 9).rotateX(-Math.PI / 2).translate(0, 0.0, 5.8), asphalt, m);
  const white = lam("laneWhite", () => ({ color: "#f4f1ea" }));
  for (let x = -200; x < 200; x += 6) b.add(new THREE.PlaneGeometry(3, 0.16).rotateX(-Math.PI / 2).translate(x, 0.01, 5.8), white, m);
  for (const z of [1.5, 10.1]) b.add(new THREE.PlaneGeometry(400, 0.14).rotateX(-Math.PI / 2).translate(0, 0.01, z), white, m);
  const pave = lam("lpave", () => ({ map: rep(stoneHD("paveHD", ["#c8c2b8", "#bcb6ac", "#d0cac0", "#b4aea4"]), 30, 1), color: "#ffffff" }));
  b.add(boxGeo(V(-200, -0.06, -3), V(200, 0.14, 1.3)), pave, m);
  b.add(boxGeo(V(-200, -0.06, 10.3), V(200, 0.14, 14)), pave, m);
  // the tyre shop: a low block with a tall glass front, a striped awning, stacks of tyres in the window
  const wallM = lam("shopWall", () => ({ color: "#e8e2d6" })), glass = lam("shopGlass", () => ({ color: "#4a6a8a" })), dark = lam("shopDark", () => ({ color: "#2a2e36" }));
  b.add(boxGeo(V(-9, 0, -12), V(9, 6, -3), 2), wallM, m);
  b.add(new THREE.BoxGeometry(14, 3.6, 0.08).translate(-1, 2.0, -2.97), glass, m);
  b.add(new THREE.BoxGeometry(18.4, 0.5, 0.3).translate(0, 4.4, -2.9), lam("shopBand", () => ({ color: "#3f6fb5" })), m);
  b.add(new THREE.BoxGeometry(18.4, 0.3, 0.3).translate(0, 6.0, -2.9), dark, m);
  for (let k = 0; k < 6; k++) for (let j = 0; j < 4; j++) b.add(new THREE.TorusGeometry(0.34, 0.14, 8, 18).rotateX(Math.PI / 2).translate(-6.5 + k * 2.2, 0.15 + j * 0.3, -3.6), RUBS(), m);
  // town blocks behind and across, trees on the pavement, lamp posts
  const blk = ["#c8b8a0", "#a8b0bc", "#d8ccb4", "#b89c84", "#e0d8c8"];
  for (let k = 0; k < 14; k++) { const x = -90 + k * 13 + r() * 3; if (Math.abs(x) < 12) continue; const h = 8 + r() * 14; b.add(boxGeo(V(x - 5.5, 0, -16), V(x + 5.5, h, -4), 2), lam("block" + (k % 5), () => ({ color: blk[k % 5] })), m);
    for (let y = 2; y < h - 1; y += 3) b.add(new THREE.BoxGeometry(9, 1.2, 0.06).translate(x, y, -3.97), glass, m); }
  for (let k = 0; k < 14; k++) { const x = -90 + k * 13 + r() * 3, h = 10 + r() * 16; b.add(boxGeo(V(x - 5.5, 0, 16), V(x + 5.5, h, 28), 2), lam("block" + (k % 5), () => ({ color: blk[k % 5] })), m); }
  const leaf = lam("treeLeaf", () => ({ color: "#5f9a4a" })), leaf2 = lam("treeLeaf2", () => ({ color: "#4a8240" })), trunk = woodD();
  for (const x of [-22, -14, 14, 22, 30, -30]) {
    b.add(new THREE.CylinderGeometry(0.16, 0.22, 3, 10).translate(x, 1.5, 0), trunk, m);
    for (let k = 0; k < 3; k++) b.add(new THREE.SphereGeometry(1.3 + r() * 0.5, 14, 10).translate(x + (r() - 0.5) * 1.4, 3.6 + r(), (r() - 0.5) * 1.4), k % 2 ? leaf : leaf2, m);
  }
  for (const x of [-18, 0.5, 18]) { b.add(new THREE.CylinderGeometry(0.07, 0.1, 6, 8).translate(x, 3, 1.0), iron(), m); b.add(new THREE.BoxGeometry(1.2, 0.12, 0.3).translate(x + 0.5, 6.0, 1.0), iron(), m); }
  b.build(root, true);
};
const RUBS = () => lam("tyreRubber", () => ({ color: "#26262a" }));

// ---------------- the rooms (interior, one plan) ----------------
// ---------------- the office (interior, one plan) ----------------
const marble = (key: string, a: string, c: string) => stoneHD("marble" + key, [a, a, c, c]);
const wallpaper = (key: string, base: string, stripe: string) => ctex("wall" + key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = stripe; g.fillRect(x, 0, 28, 512); }
  for (let i = 0; i < 400; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"; g.fillRect(r() * 512, r() * 512, 10, 3); }
});
const parquet = () => ctex("parquet", 512, 512, (g, r) => {
  for (let y = 0; y < 512; y += 64) for (let x = 0; x < 512; x += 64) {
    const v = ((x + y) / 64) % 2;
    for (let k = 0; k < 4; k++) { g.fillStyle = jit(r, "#9a6a42", 0.08); if (v) g.fillRect(x + k * 16, y, 15, 63); else g.fillRect(x, y + k * 16, 63, 15); }
  }
});
const skyView = (key: string, dusk: boolean) => ctex("roomSky" + key, 512, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  if (dusk) { gr.addColorStop(0, "#2a3a6a"); gr.addColorStop(0.7, "#5a5a8a"); gr.addColorStop(1, "#7a6a7a"); }
  else { gr.addColorStop(0, "#7fa8dc"); gr.addColorStop(0.7, "#d6e2ee"); gr.addColorStop(1, "#e8e0cc"); }
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  if (!dusk) { g.fillStyle = "rgba(255,255,255,0.85)"; for (const [x, y, s] of [[120, 140, 50], [170, 130, 40], [360, 210, 60], [410, 200, 44]]) { g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); } }
  else { g.fillStyle = "#f4ecd0"; g.beginPath(); g.arc(380, 120, 26, 0, TAU); g.fill(); }
  // low gabled clapboard houses of 1830s Woburn, trees between them, a white steeple far off
  g.fillStyle = "#f4f1ea"; g.fillRect(300, 260, 22, 120); g.beginPath(); g.moveTo(296, 262); g.lineTo(311, 200); g.lineTo(326, 262); g.fill();
  for (let x = -30, k = 0; x < 540; x += 96, k++) {
    g.fillStyle = "#5f9a4a"; g.beginPath(); g.arc(x + 88, 420, 34, 0, TAU); g.fill();
    const h = 70 + (k % 2) * 16, y = 512 - h;
    g.fillStyle = ["#f2ede2", "#a8483a", "#8a9cae", "#e8d9a8", "#9aae8a"][k % 5]; g.fillRect(x, y, 76, h);
    g.fillStyle = "#6a5a50"; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 38, y - 40); g.lineTo(x + 82, y); g.fill(); g.fillRect(x + 50, y - 46, 10, 26);
    g.fillStyle = "#3a4a62"; for (const xx of [x + 12, x + 50]) g.fillRect(xx, y + 16, 14, 20);
  }
});
/** a shelf of ring binders standing upright (blue, grey, red and buff spines with a white label patch) */
const bottles = (b: Batch, m: THREE.Matrix4, x0: number, x1: number, y: number, z: number, seed: number) => {
  const r = rng(seed), cols = ["#3a5a9a", "#8a929e", "#b8483a", "#d9c49a", "#4a7a5a"];
  for (let x = x0; x < x1 - 0.06; x += 0.085 + r() * 0.01) {
    if (r() < 0.08) { x += 0.1; continue; }
    const c = cols[Math.floor(r() * cols.length)], h = 0.3 + r() * 0.04;
    b.add(new THREE.BoxGeometry(0.075, h, 0.28).translate(x, y + h / 2, z), lam("binder" + c, () => ({ color: c })), m);
    b.add(new THREE.BoxGeometry(0.05, 0.07, 0.005).translate(x, y + h * 0.7, z + 0.142), lam("binderLabel", () => ({ color: "#f4f1ea" })), m);
  }
};
const buildRoom = (root: THREE.Object3D, o: V3, key: string, base: string, stripe: string, dusk: boolean, H = 4.0, floorKind: "parquet" | "marble" | "stone" = "parquet", stoneWalls = false, opt: { hang?: boolean; desk?: boolean; bench?: boolean; plain?: boolean } = {}) => {
  const { hang = true, desk = true, bench = true, plain = false } = opt;
  const b = new Batch(), m = at(o);
  const paper = lam("roomWall" + key, () => ({ map: rep(wallpaper(key, base, stripe), 3, 1.2) })), wains = lam("roomWains", () => ({ map: rep(planksHD(), 1, 0.3), color: "#5a3a2a" }));
  const floor = floorKind === "marble" ? lam("marbleFloor", () => ({ map: rep(marble("mus", "#f2ece2", "#c9bfb2"), 3, 3) })) : floorKind === "stone" ? lam("cellarFloor", () => ({ map: rep(cobbleHD(), 3, 3), color: "#b8ac9c" })) : lam("parquet", () => ({ map: rep(parquet(), 2, 2) })), ceil = lam("roomCeil", () => ({ color: "#efe6d0" }));
  const paperW = stoneWalls ? lam("cellarWall", () => ({ map: stoneHD("cellarStoneHD", ["#b8aa94", "#a89a84", "#c4b6a0", "#9e907a"]) })) : paper;
  const trim = lam("roomTrim", () => ({ color: "#f4ecd8" })), beam = lam("roomBeam", () => ({ map: rep(planksHD(), 0.3, 2), color: "#6a4a34" }));
  const X = 4.0, Z0 = -3.6, Z1 = 4.0;
  b.add(boxGeo(V(-X, -0.1, Z0), V(X, 0, Z1)), floor, m);
  b.add(boxGeo(V(-X, H, Z0), V(X, H + 0.06, Z1), 0, true), ceil, m);
  for (let z = Z0 + 0.8; z < Z1; z += 1.6) box(b, m, -X, H - 0.22, z - 0.11, X, H, z + 0.11, beam);
  // back wall (z = Z0, facing +z) with a tall window right of centre
  const back = (x0: number, x1: number, y0: number, y1: number) => b.add(quad(V(x0, y0, Z0), V(x1, y0, Z0), V(x1, y1, Z0), V(x0, y1, Z0), (x1 - x0) / 2.4, (y1 - y0) / 3), y1 <= 1.0 ? wains : paperW, m);
  back(-X, 1.4, 1.0, H); back(3.4, X, 1.0, H); back(1.4, 3.4, 3.3, H); back(-X, X, 0, 1.0);
  for (const [x0, x1, y0, y1] of [[1.3, 1.4, 1.0, 3.35], [3.4, 3.5, 1.0, 3.35], [1.3, 3.5, 3.28, 3.38], [1.2, 3.6, 0.94, 1.04], [2.37, 2.43, 1.04, 3.3], [1.4, 3.4, 2.14, 2.18]] as const)
    box(b, m, x0, y0, Z0 - 0.04, x1, y1, Z0 + 0.12, trim);
  for (const s of [-1, 1]) {
    const x = s * X;
    b.add(s < 0 ? quad(V(x, 1.0, Z1), V(x, 1.0, Z0), V(x, H, Z0), V(x, H, Z1), 2.4, 1) : quad(V(x, 1.0, Z0), V(x, 1.0, Z1), V(x, H, Z1), V(x, H, Z0), 2.4, 1), paperW, m);
    b.add(s < 0 ? quad(V(x, 0, Z1), V(x, 0, Z0), V(x, 1.0, Z0), V(x, 1.0, Z1)) : quad(V(x, 0, Z0), V(x, 0, Z1), V(x, 1.0, Z1), V(x, 1.0, Z0)), wains, m);
    box(b, m, s < 0 ? -X : X - 0.08, 0.96, Z0, s < 0 ? -X + 0.08 : X, 1.04, Z1, trim);
    // a framed painting on each side wall (a landscape in plain shapes, no words)
    if (!plain) box(b, m, s < 0 ? -X : X - 0.05, 1.6, 0.4, s < 0 ? -X + 0.05 : X, 2.6, 1.8, lam("frameGold", () => ({ color: "#c9983a" })));
    if (!plain) box(b, m, s < 0 ? -X + 0.05 : X - 0.07, 1.7, 0.5, s < 0 ? -X + 0.07 : X - 0.05, 2.5, 1.7, lam("painting" + s, () => ({ color: s < 0 ? "#4a6a5a" : "#6a4a3a" })));
  }
  // the window: an emissive view of the town
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.3).translate(2.4, 2.15, Z0 + 0.01), new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color(1.1, 1.1, 1.1), emissiveMap: skyView(key, dusk) }));
  win.position.set(o[0], o[1], o[2]); root.add(win);
  // the bench along the back wall, left of the window, and shelves of bottles and books over it
  const top = lam("benchTop", () => ({ map: rep(planksHD(), 0.6, 0.3), color: "#a8784e" }));
  if (key === "museum") {
    // a museum wall instead: two big framed pictures, plinths with old instruments, a red rope on brass posts
    const gold = lam("frameGold", () => ({ color: "#c9983a" }));
    for (const [x0, x1, c] of [[-3.5, -1.7, "#3e5a7a"], [-1.3, 0.9, "#7a4a3a"]] as const) {
      box(b, m, x0, 1.3, Z0, x1, 3.3, Z0 + 0.06, gold);
      box(b, m, x0 + 0.12, 1.42, Z0 + 0.06, x1 - 0.12, 3.18, Z0 + 0.08, lam("museumPic" + c, () => ({ color: c })));
      b.add(new THREE.CircleGeometry(0.35, 20).translate((x0 + x1) / 2, 2.4, Z0 + 0.09), lam("museumPicSun", () => ({ color: "#e8c46a" })), m);
    }
    for (const x of [-2.6, -0.2]) {
      box(b, m, x - 0.35, 0, -2.9, x + 0.35, 1.0, -2.2, lam("plinth", () => ({ color: "#e8e0d0" })));
      b.add(new THREE.SphereGeometry(0.22, 18, 12).translate(x, 1.3, -2.55), lam("brass", () => ({ color: "#d9a441" })), m);
      b.add(new THREE.TorusGeometry(0.32, 0.025, 8, 24).translate(x, 1.3, -2.55), lam("brass", () => ({ color: "#d9a441" })), m);
    }
    for (const x of [-3.2, -1.4, 0.4]) b.add(new THREE.CylinderGeometry(0.04, 0.06, 0.9, 10).translate(x, 0.45, -1.7), lam("brass", () => ({ color: "#d9a441" })), m);
    box(b, m, -3.2, 0.78, -1.73, 0.4, 0.84, -1.67, lam("ropeRed", () => ({ color: "#b02a30" })));
  } else if (bench) {
  box(b, m, -3.4, 0.9, -3.2, 0.8, 0.95, -2.3, top);
  for (const x of [-3.3, -1.3, 0.7]) box(b, m, x - 0.05, 0, -3.15, x + 0.05, 0.9, -2.35, woodD());
  box(b, m, -3.3, 0.35, -3.15, 0.7, 0.4, -2.35, woodD());
  for (const y of [1.75, 2.35]) { box(b, m, -3.4, y, -3.6, 0.6, y + 0.04, -3.3, woodD()); bottles(b, m, -3.3, 0.5, y + 0.04, -3.45, y * 100 + key.length); }
  bottles(b, m, -3.2, -2.75, 0.95, -3.0, 77 + key.length);
  }
  // a writing desk by the window with a candlestick and an inkwell
  if (desk) {
  box(b, m, 1.6, 0.75, -0.9, 3.0, 0.8, -0.1, top);
  for (const [x, z] of [[1.7, -0.8], [2.9, -0.8], [1.7, -0.2], [2.9, -0.2]] as const) box(b, m, x - 0.04, 0, z - 0.04, x + 0.04, 0.75, z + 0.04, woodD());
  b.add(new THREE.CylinderGeometry(0.05, 0.06, 0.06, 10).translate(2.6, 0.83, -0.6), lam("inkwell", () => ({ color: "#2a2a3a" })), m);
  b.add(new THREE.BoxGeometry(0.3, 0.005, 0.22).rotateY(0.2).translate(2.2, 0.805, -0.5), lam("letterPaper", () => ({ color: "#f4ecd8" })), m);
  b.add(new THREE.CylinderGeometry(0.03, 0.05, 0.22, 10).translate(1.85, 0.91, -0.7), lam("brass", () => ({ color: "#d9a441" })), m);
  b.add(new THREE.SphereGeometry(0.05, 10, 8).scale(0.7, 1.2, 0.7).translate(1.85, 1.08, -0.7), glow("candle", "#ffd27a", 3.0), m);
  }
  // brass lamps on the walls and a hanging lamp
  for (const lx of plain ? [] : [-3.4, 3.4]) {
    b.add(new THREE.CylinderGeometry(0.1, 0.13, 0.25, 12).translate(lx, 2.2, 1.2), lam("brass", () => ({ color: "#d9a441" })), m);
    b.add(new THREE.SphereGeometry(0.15, 14, 10).translate(lx, 2.46, 1.2), glow("roomLamp", "#ffd9a0", 2.4), m);
  }
  if (hang) {
  b.add(new THREE.CylinderGeometry(0.015, 0.015, 1.0, 6).translate(-0.8, H - 0.5, -1.0), iron(), m);
  b.add(new THREE.SphereGeometry(0.22, 16, 12).translate(-0.8, H - 1.1, -1.0), glow("roomHang", "#ffe0b0", 2.0), m);
  }
  // outer shell so nothing leaks
  // (set 5 cm off the inner walls so the two never z-fight)
  for (const s of [-1, 1]) b.add(boxGeo(V(s < 0 ? -X - 0.25 : X + 0.05, 0, Z0 - 0.25), V(s < 0 ? -X - 0.05 : X + 0.25, H + 0.2, Z1 + 0.25)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.add(boxGeo(V(-X, 0, Z0 - 0.25), V(X, H + 0.2, Z0 - 0.05)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.add(boxGeo(V(-X, 0, Z1 + 0.05), V(X, H + 0.2, Z1 + 0.25)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.build(root, false);
  // warm light pools: under the hanging lamp, by the wall lamps, the window patch on the floor, the candle on the desk
  if (hang) glowPlane(root, [o[0] - 0.8, o[1] + 0.012, o[2] - 1.0], 4.2, 3.8, true, dusk ? 0.5 : 0.5);
  for (const lx of plain ? [] : [-3.4, 3.4]) glowPlane(root, [o[0] + lx * 0.98, o[1] + 2.4, o[2] + 1.2], 1.6, 1.6, false, 0.5, lx < 0 ? Math.PI / 2 : -Math.PI / 2);
  glowPlane(root, [o[0] + 2.4, o[1] + 0.012, o[2] - 1.6], 2.2, 2.8, true, dusk ? 0.1 : 0.55);
  if (bench) glowPlane(root, [o[0] - 1.4, o[1] + 0.97, o[2] - 2.75], 3.4, 1.0, true, 0.45);
  if (desk) glowPlane(root, [o[0] + 1.9, o[1] + 0.81, o[2] - 0.6], 1.0, 1.0, true, dusk ? 0.5 : 0.2);
};

/** the back staircase in the hall: a flight along the back wall, climbing to the left into a dark opening in the ceiling */
const stairs = (b: Batch, m: THREE.Matrix4, H: number) => {
  const tread = lam("stairTread", () => ({ map: rep(planksHD(), 0.3, 0.3), color: "#8a6040" })), rail = woodD();
  const N = 15, xb = -0.5, xt = -3.95, z0 = -3.58, z1 = -2.55, sw = (xb - xt) / N;
  for (let k = 0; k < N; k++) box(b, m, xb - (k + 1) * sw, 0, z0, xb - k * sw, ((k + 1) / N) * H, z1, tread);
  for (let k = 0; k < N; k += 2) { const x = xb - (k + 0.5) * sw, y = ((k + 1) / N) * H; box(b, m, x - 0.03, y, z1 - 0.06, x + 0.03, y + 0.9, z1, rail); }
  const L = Math.hypot(H, xb - xt);
  b.add(new THREE.BoxGeometry(L, 0.07, 0.07).rotateZ(-Math.atan2(H, xb - xt)).translate((xb + xt) / 2, H / 2 + 0.9, z1 - 0.03), rail, m);
  b.add(new THREE.BoxGeometry(1.6, 0.02, 1.1).translate(-3.2, H - 0.005, -3.05), lam("stairHole", () => ({ color: "#1a1418" })), m);
};
/** Goodyear's kitchen (STUDY: cream walls, plank floor, the bench of jars and pots, shelves, a table, the stove in
 *  hero.ts) and the debtors' cell (HALL: stone walls and floor, a cot, a barred window, a wall of iron bars) */
const buildRooms = (root: THREE.Object3D) => {
  buildRoom(root, STUDY, "kitchen", "#ecdcb8", "rgba(150,110,70,0.10)", true, ROOM_H, "parquet", false, { desk: false, hang: false });
  buildRoom(root, HALL, "cell", "#b8aa94", "rgba(0,0,0,0)", true, ROOM_H, "stone", true, { bench: false, desk: false, hang: false, plain: true });
  const b = new Batch(), r = rng(1839), jar = lam("jarGlass", () => ({ color: "#bcd8e6" })), bottle = ["#6a9a5a", "#8a5a3a", "#3f6fb5", "#c9a46a"];
  const lm = at(STUDY), shelf = lam("benchTop", () => ({ map: rep(planksHD(), 0.6, 0.3), color: "#a8784e" }));
  for (const [x, h] of [[-3.1, 0.24], [-2.9, 0.18], [-0.3, 0.2], [0.3, 0.26]] as const) b.add(new THREE.CylinderGeometry(0.07, 0.07, h, 12).translate(x, 0.95 + h / 2, -2.95), jar, lm);
  // a mixing bowl, a pestle, a pan, sacks of powder under the bench
  b.add(new THREE.SphereGeometry(0.2, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).translate(-1.3, 1.15, -2.75), lam("bowlClay", () => ({ color: "#c8885a" })), lm);
  b.add(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 18).translate(-1.3, 1.0, -2.75), lam("bowlFill", () => ({ color: "#c8a46a" })), lm);
  b.add(new THREE.CylinderGeometry(0.025, 0.04, 0.3, 8).rotateZ(0.5).translate(-1.15, 1.1, -2.7), woodD(), lm);
  for (const [x, c] of [[-2.6, "#b8986a"], [-2.0, "#c8a878"], [-0.9, "#a88a60"]] as const) b.add(new THREE.SphereGeometry(0.17, 12, 10).scale(1, 0.9, 0.8).translate(x, 0.15, -2.75), lam("sack" + c, () => ({ color: c })), lm);
  for (const sx of [-1]) for (const y of [1.3, 1.8, 2.3]) {
    box(b, lm, sx * 3.95, y - 0.03, -2.6, sx * 3.95 + 0.35, y, 1.8, shelf);
    for (let k = 0; k < 9; k++) { const z = -2.4 + k * 0.48 + r() * 0.1, hh = 0.16 + r() * 0.14; b.add(new THREE.CylinderGeometry(0.045, 0.05, hh, 10).translate(sx * 3.78, y + hh / 2, z), lam("bottle" + (k % 4), () => ({ color: bottle[k % 4] })), lm); }
  }
  // a failed batch on the bench: a puddle of melted goo dripping over the edge
  b.add(new THREE.CircleGeometry(0.28, 20).scale(1.4, 1, 1).rotateX(-Math.PI / 2).translate(-2.3, 0.955, -2.6), lam("gooTan", () => ({ color: "#b8904e" })), lm);
  for (const x of [-2.55, -2.2]) b.add(new THREE.CapsuleGeometry(0.03, 0.18, 4, 8).translate(x, 0.82, -2.33), lam("gooTan", () => ({ color: "#b8904e" })), lm);
  // a kitchen table with a cloth, two chairs, a basket
  box(b, lm, -0.6, 0.72, 0.6, 0.6, 0.77, 1.4, shelf);
  for (const [x, z] of [[-0.55, 0.65], [0.55, 0.65], [-0.55, 1.35], [0.55, 1.35]] as const) box(b, lm, x - 0.04, 0, z - 0.04, x + 0.04, 0.72, z + 0.04, woodD());
  b.add(new THREE.BoxGeometry(0.9, 0.01, 0.9).translate(0, 0.78, 1.0), lam("clothCheck", () => ({ color: "#d86a5a" })), lm);
  // the cell: a cot, a bucket, a wall of bars across the front (z = 2.3), bars over the window
  const om = at(HALL), ironM = iron();
  box(b, om, -3.3, 0, -3.4, -1.5, 0.45, -2.6, woodD());
  box(b, om, -3.25, 0.45, -3.35, -1.55, 0.55, -2.65, lam("blanketGrey", () => ({ color: "#7a7a84" })));
  b.add(new THREE.CylinderGeometry(0.16, 0.13, 0.3, 14).translate(-0.4, 0.15, -3.2), ironM, om);
  for (let x = -3.9; x <= 3.9; x += 0.32) b.add(new THREE.CylinderGeometry(0.035, 0.035, ROOM_H, 8).translate(x, ROOM_H / 2, 1.0), ironM, om);
  for (const y of [0.2, 2.2, ROOM_H - 0.2]) b.add(new THREE.BoxGeometry(8, 0.08, 0.08).translate(0, y, 1.0), ironM, om);
  for (let x = 1.6; x < 3.4; x += 0.3) b.add(new THREE.CylinderGeometry(0.03, 0.03, 2.3, 8).translate(x, 2.15, -3.55), ironM, om);
  b.build(root, false);
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), I = new THREE.Matrix4(), g = new THREE.Group();
  if (name === "pots") {
    const pot = lam("potClay", () => ({ color: "#b8683e" })), leaf = lam("potLeaf", () => ({ color: "#4f8a3e" })), flower = lam("geranium", () => ({ color: "#e2453c" }));
    for (const [x, z, k] of [[0, 0, 1], [0.6, 0.2, 0.8], [-0.5, 0.4, 0.7]] as const) {
      b.add(new THREE.CylinderGeometry(0.26 * k, 0.18 * k, 0.4 * k, 12).translate(x, 0.2 * k, z), pot, I);
      b.add(new THREE.SphereGeometry(0.34 * k, 12, 8).translate(x, 0.55 * k, z), leaf, I);
      for (let i = 0; i < 5; i++) b.add(new THREE.SphereGeometry(0.07 * k, 8, 6).translate(x + 0.22 * k * Math.cos(i * 1.3), 0.72 * k + 0.05 * (i % 2), z + 0.22 * k * Math.sin(i * 1.3)), flower, I);
    }
  } else if (name === "crate") {
    crate(b, I, 0, 0, 0, 0.7, 0.2); crate(b, I, 0.75, 0.1, 0, 0.6, -0.3); crate(b, I, 0.3, 0.05, 0.7, 0.5, 0.5);
    barrel(b, I, -0.7, 0.3, 0, 0.8);
  } else return null;
  b.build(g, false);
  g.scale.setScalar(s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};

// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  setSight(rays);
  buildCity(root);
  setSight([]);
  buildStreet(root);
  buildRoad(root);
  buildRooms(root);
  void kit;
};
/** chimney smoke columns: [top, puffs] */
export const SMOKE: [V3, number][] = [];

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(id: number, p: PropPose) { this.hero.update(id, p); }
}
void wood; void grassHD; void glowPlane; void TAU; void sstep; void fbm; void cobbleHD; void prop; void quad; void tri; void waterNear; void hash;
void stairs;
