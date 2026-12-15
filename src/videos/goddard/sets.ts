// The sets of "The Apology That Took 49 Years", our own storybook America: a brick New York street of 1920 with awnings,
// lamp posts, a news stand and two black motor cars; Aunt Effie's farm under snow (farmhouse, red barn, rail fence,
// pines, the iron launch frame, a patch of cabbages); a hillside orchard with one big cherry tree; a green park with a
// path; the launch pad of 1969 with its red tower, the beach and the sea; the grey Moon with a little lander; and four
// rooms (newspaper office, college laboratory with the vacuum tank, schoolroom, the workshop at night). No words anywhere.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, tri, Kit, Ray, setSight, inTheWay, prop } from "../../engine/build";
import { ctex, rng, planksHD, rep, jit, cobbleHD, grassHD, stoneHD, roofHD } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { D0, FARM, ORCH, PARK, PAD, MOON, NEWS, LAB, CLASSR, WORK, ROOM_H, CRASH_X, SEAT, PropPose, V3 } from "./story";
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
const BRICKS = ["#b5674a", "#a65a44", "#c98e64", "#965446", "#cfae86", "#bb7a58"];
const brickTex = () => ctex("nyBrick", 256, 256, (g, r) => {
  g.fillStyle = "#d8c8b8"; g.fillRect(0, 0, 256, 256);
  for (let y = 0, row = 0; y < 256; y += 16, row++) for (let x = (row % 2) * -20; x < 256; x += 40) { g.fillStyle = jit(r, "#f2e6da", 0.09); g.fillRect(x + 1.5, y + 1.5, 37, 13); }
});
const slate = () => lam("lroof", () => ({ map: roofHD("#5c6472", true), color: "#ffffff" }));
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
  ground.material = lam("dirtGround", () => ({ map: rep(cobbleHD(), 400, 400), color: "#9a948a" }));
  // blocks of terraces on a loose grid, out to ~420 m, streets between (the street of Cavendish's house is built below)
  for (let gx = -300; gx <= 300; gx += 15) for (let gz = -300; gz <= 200; gz += 15) {
    if (Math.abs(gx) < 75 && gz > -30 && gz < 40) continue;
    if (r() < 0.1) continue;
    const w = 9 + r() * 4, d = 8 + r() * 3, h = 9 + r() * 4;
    lhouse(b, gx + r() * 2, gz + d / 2 + r() * 2, w, d, h, Math.floor(r() * 60), r() < 0.5, false);
  }
  b.build(root, true);
};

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
  // low gabled houses, trees between them, a white steeple far off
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
const buildRoom = (root: THREE.Object3D, o: V3, key: string, base: string, stripe: string, dusk: boolean, H = 4.0, floorKind: "parquet" | "marble" | "stone" = "parquet", stoneWalls = false, opt: { hang?: boolean; desk?: boolean; bench?: boolean; plain?: boolean; wains?: string } = {}) => {
  const { hang = true, desk = true, bench = true, plain = false } = opt;
  const b = new Batch(), m = at(o);
  const paper = lam("roomWall" + key, () => ({ map: rep(wallpaper(key, base, stripe), 3, 1.2) })), wains = lam("roomWains" + key, () => ({ map: rep(planksHD(), 1, 0.3), color: opt.wains ?? "#a87a52" }));
  const floor = floorKind === "marble" ? lam("marbleFloor", () => ({ map: rep(marble("mus", "#f2ece2", "#c9bfb2"), 3, 3) })) : floorKind === "stone" ? lam("cellarFloor", () => ({ map: rep(cobbleHD(), 3, 3), color: "#b8ac9c" })) : lam("parquet", () => ({ map: rep(parquet(), 2, 2) })), ceil = lam("roomCeil", () => ({ color: "#efe6d0" }));
  const paperW = stoneWalls ? lam("cellarWall", () => ({ map: stoneHD("cellarStoneHD", ["#b8aa94", "#a89a84", "#c4b6a0", "#9e907a"]) })) : paper;
  const trim = lam("roomTrim", () => ({ color: "#f4ecd8" })), beam = lam("roomBeam", () => ({ map: rep(planksHD(), 0.3, 2), color: "#8a6446" }));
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
  if (bench) {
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

// ---------------- shared outdoor pieces ----------------
const tubeB = (b: Batch, m: THREE.Matrix4, p0: V3, p1: V3, r0: number, r1: number, mat: THREE.Material, n = 10) => {
  const a = V(...p0), d = V(...p1).sub(a), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  b.add(new THREE.CylinderGeometry(r1, r0, L, n), mat, m.clone().multiply(new THREE.Matrix4().compose(a.clone().addScaledVector(d, 0.5), q, V(1, 1, 1))));
};
const ball = (b: Batch, m: THREE.Matrix4, x: number, y: number, z: number, r: number, mat: THREE.Material, sx = 1, sy = 1, sz = 1, n = 16) =>
  b.add(new THREE.SphereGeometry(r, n, Math.max(6, Math.round(n * 0.65))).scale(sx, sy, sz).translate(x, y, z), mat, m);
const snowTex = () => ctex("snowField", 512, 512, (g, r) => {
  g.fillStyle = "#f4f8fd"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.6 ? "rgba(190,208,232,0.22)" : "rgba(255,255,255,0.6)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 50, 5 + r() * 10, 0, 0, TAU); g.fill(); }
});
const snow = () => lam("snowM", () => ({ map: rep(snowTex(), 30, 30), color: "#d3dcea" }));
const snowP = () => lam("snowPlain", () => ({ color: "#dbe4f0" }));
const trimW = () => lam("trimW", () => ({ color: "#f4efe4" }));
const globeW = () => lam("globeW", () => ({ color: "#fff4da" }));
const postG = () => lam("postGreen", () => ({ color: "#34493f" }));
const disc = (b: Batch, m: THREE.Matrix4, r: number, mat: THREE.Material, y = 0.01) => b.add(new THREE.CircleGeometry(r, 64).rotateX(-Math.PI / 2).translate(0, y, 0), mat, m);
/** a gabled wooden building, ridge along x, front toward +z: w x d, walls h, roof rise */
const gable = (b: Batch, m: THREE.Matrix4, w: number, d: number, h: number, rise: number, wall: THREE.Material, roof: THREE.Material, trim: THREE.Material) => {
  b.add(boxGeo(V(-w / 2, 0, -d / 2), V(w / 2, h, d / 2), 2), wall, m);
  for (const s of [-1, 1]) {
    const x = (s * w) / 2;
    b.add(s > 0 ? tri(V(x, h, d / 2), V(x, h, -d / 2), V(x, h + rise, 0)) : tri(V(x, h, -d / 2), V(x, h, d / 2), V(x, h + rise, 0)), wall, m);
    const L = Math.hypot(d / 2 + 0.5, rise * (1 + 1 / d)), an = Math.atan2(rise, d / 2);
    b.add(new THREE.BoxGeometry(w + 0.9, 0.2, L + 0.1).rotateX(s * an).translate(0, h + rise / 2 - 0.08, s * (d / 4 + 0.2)), roof, m);
    b.add(boxGeo(V(x - 0.09, 0, d / 2 - 0.09), V(x + 0.09, h, d / 2 + 0.09)), trim, m);
  }
};
const winB = (b: Batch, m: THREE.Matrix4, x: number, y: number, z: number, w: number, h: number) => {
  b.add(new THREE.BoxGeometry(w + 0.2, h + 0.2, 0.1).translate(x, y, z), trimW(), m);
  b.add(new THREE.BoxGeometry(w, h, 0.12).translate(x, y, z + 0.01), lam("winBlue", () => ({ color: "#4a5f86" })), m);
  b.add(new THREE.BoxGeometry(w, 0.05, 0.14).translate(x, y, z + 0.02), trimW(), m); b.add(new THREE.BoxGeometry(0.05, h, 0.14).translate(x, y, z + 0.02), trimW(), m);
};
const pine = (b: Batch, m: THREE.Matrix4, x: number, z: number, s: number) => {
  b.add(new THREE.CylinderGeometry(0.16 * s, 0.2 * s, 1.2 * s, 8).translate(x, 0.5 * s, z), woodD(), m);
  for (let k = 0; k < 3; k++) {
    b.add(new THREE.ConeGeometry((1.5 - k * 0.36) * s, 1.9 * s, 12).translate(x, (1.7 + k * 1.05) * s, z), lam("leafPine", () => ({ color: "#3f6b54" })), m);
    b.add(new THREE.ConeGeometry((0.98 - k * 0.24) * s, 1.22 * s, 12).translate(x, (2.08 + k * 1.05) * s, z), snowP(), m);
  }
};
const bareTree = (b: Batch, m: THREE.Matrix4, x: number, z: number, s: number, seed: number) => {
  const r = rng(seed), bark = lam("barkGrey", () => ({ color: "#7a6250" }));
  tubeB(b, m, [x, 0, z], [x, 2.4 * s, z], 0.2 * s, 0.13 * s, bark);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU + r(), y0 = (1.5 + 0.18 * k) * s, e: V3 = [x + Math.cos(a) * 1.3 * s, y0 + (1.2 + r() * 0.8) * s, z + Math.sin(a) * 1.3 * s];
    tubeB(b, m, [x, y0, z], e, 0.09 * s, 0.045 * s, bark, 7);
    tubeB(b, m, [(x + e[0]) / 2, (y0 + e[1]) / 2, (z + e[2]) / 2], [e[0] + Math.cos(a + 1) * 0.5 * s, e[1] + 0.5 * s, e[2] + Math.sin(a + 1) * 0.5 * s], 0.05 * s, 0.025 * s, bark, 6);
  }
};
const cabbageM = () => lam("gCabbage", () => ({ color: "#7fae4e" })), cabbageD = () => lam("gCabbageD", () => ({ color: "#55873a" }));
const cabbageB = (b: Batch, m: THREE.Matrix4, x: number, z: number, s: number, a0 = 0) => {
  ball(b, m, x, 0.2 * s, z, 0.24 * s, cabbageM(), 1, 0.9, 1);
  for (let k = 0; k < 5; k++) b.add(new THREE.SphereGeometry(0.2 * s, 12, 8).scale(1.1, 0.85, 0.35).translate(0, 0, 0.2 * s), k % 2 ? cabbageM() : cabbageD(), m.clone().multiply(new THREE.Matrix4().makeTranslation(x, 0.17 * s, z)).multiply(new THREE.Matrix4().makeRotationY((k * TAU) / 5 + a0)));
};

// ---------------- New York, 1920 ----------------
const motorCar = (b: Batch, m: THREE.Matrix4) => {
  const blk = lam("carBlack", () => ({ color: "#2c2f3a" })), tyre = lam("carTyre", () => ({ color: "#1d1d24" })), hub = lam("brass", () => ({ color: "#d9a441" }));
  b.add(boxGeo(V(-1.7, 0.55, -0.6), V(1.6, 0.75, 0.6), 0, true), blk, m); b.add(boxGeo(V(0.5, 0.75, -0.42), V(1.5, 1.25, 0.42)), blk, m);
  b.add(boxGeo(V(-1.6, 0.75, -0.62), V(0.35, 1.2, 0.62)), blk, m); b.add(boxGeo(V(-1.75, 1.95, -0.72), V(0.55, 2.04, 0.72), 0, true), lam("carTop", () => ({ color: "#4a4038" })), m);
  for (const x of [-1.6, -0.6, 0.35]) for (const z of [-0.6, 0.6]) b.add(new THREE.BoxGeometry(0.06, 0.8, 0.06).translate(x, 1.58, z), blk, m);
  b.add(boxGeo(V(1.5, 0.7, -0.4), V(1.58, 1.25, 0.4)), hub, m);
  for (const z of [-0.42, 0.42]) ball(b, m, 1.62, 1.05, z, 0.14, hub);
  for (const x of [-1.15, 1.15]) for (const z of [-0.7, 0.7]) {
    b.add(new THREE.TorusGeometry(0.38, 0.07, 10, 24).translate(x, 0.45, z), tyre, m); b.add(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 10).rotateX(Math.PI / 2).translate(x, 0.45, z), hub, m);
    for (let k = 0; k < 5; k++) b.add(new THREE.BoxGeometry(0.72, 0.035, 0.03).rotateZ((k * Math.PI) / 5).translate(x, 0.45, z), hub, m);
  }
};
const buildStreet = (root: THREE.Object3D) => {
  const b = new Batch(), hs = [13, 16, 12, 18, 14.5, 12.5, 17], g0 = at([0, D0, 0]);
  for (let k = 0; k < 7; k++) for (const s of [-1, 1]) lhouse(b, s * (3.72 + 7.4 * k), 0, 7.4, 10, hs[(k * 2 + (s > 0 ? 0 : 1)) % 7], (k * 2 + (s > 0 ? 0 : 3)) % 6, false, false);
  for (let x = -52, k = 0; x <= 52; x += 7.4, k++) lhouse(b, x, 24, 7.4, 10, hs[k % 7], k % 6, true, true);
  b.add(new THREE.PlaneGeometry(120, 24).rotateX(-Math.PI / 2).translate(0, D0 - 0.03, 12), lam("nyStreet", () => ({ map: rep(cobbleHD(), 30, 6), color: "#9a948e" })));
  b.add(boxGeo(V(-60, D0 - 0.06, 0), V(60, D0 + 0.1, 3.2)), lam("nyPave", () => ({ map: rep(stoneHD("paveHD", ["#d0cac0", "#c4beb4", "#d8d2c8", "#bcb6ac"]), 30, 1), color: "#ffffff" })));
  // shop fronts with striped awnings
  const aw = [["r", "#c8443a", "#6a3a34"], ["g", "#3f8a5e", "#2f5a48"], ["b", "#3f6fb5", "#34507a"], ["y", "#dba23a", "#7a5a30"]] as const;
  for (let k = -3; k <= 3; k++) {
    const x = k * 7.4 - 3.7, [ky, c, dk] = aw[(k + 8) % 4];
    const st = lam("awn" + ky, () => ({ side: THREE.DoubleSide, map: ctex("awnT" + ky, 256, 64, (g) => { for (let q = 0; q < 8; q++) { g.fillStyle = q % 2 ? "#f4eedd" : c; g.fillRect(q * 32, 0, 32, 64); } }) }));
    b.add(boxGeo(V(x - 2.9, 0.1, 0.0), V(x + 2.9, 2.85, 0.12)), lam("shopF" + ky, () => ({ color: dk })), g0);
    b.add(boxGeo(V(x - 2.5, 0.85, 0.1), V(x + 1.1, 2.55, 0.16)), lam("shopGlass", () => ({ color: "#8fb2cc" })), g0);
    b.add(boxGeo(V(x + 1.5, 0.1, 0.1), V(x + 2.5, 2.5, 0.16)), lam("ldoor", () => ({ color: "#22222a" })), g0);
    b.add(quad(V(x - 3.0, 2.75, 1.6), V(x + 3.0, 2.75, 1.6), V(x + 3.0, 3.5, 0.1), V(x - 3.0, 3.5, 0.1)), st, g0);
    b.add(quad(V(x - 3.0, 2.5, 1.6), V(x + 3.0, 2.5, 1.6), V(x + 3.0, 2.76, 1.6), V(x - 3.0, 2.76, 1.6)), st, g0);
  }
  for (const x of [-9.4, -2.9, 5.6, 14]) { b.add(new THREE.CylinderGeometry(0.06, 0.1, 3.4, 10).translate(x, 1.8, 2.9), postG(), g0); ball(b, g0, x, 3.7, 2.9, 0.24, globeW()); }
  // the news stand: a green kiosk with stacks of papers
  const k = at([3.7, D0, 2.3]), kg = lam("kioskG", () => ({ color: "#3f7a5a" })), stack = lam("paperStack", () => ({ color: "#efe7d2" }));
  b.add(boxGeo(V(-1.1, 0, -0.5), V(1.1, 0.95, 0.5)), kg, k); b.add(boxGeo(V(-1.1, 0.95, -0.5), V(1.1, 2.3, -0.4)), lam("kioskIn", () => ({ color: "#2c4a3c" })), k);
  for (const s of [-1.05, 1.05]) b.add(boxGeo(V(s - 0.06, 0.95, -0.5), V(s + 0.06, 2.3, 0.5)), kg, k);
  b.add(boxGeo(V(-1.3, 2.3, -0.65), V(1.3, 2.46, 0.8), 0, true), lam("shopFr", () => ({ color: "#6a3a34" })), k);
  for (let i = 0; i < 5; i++) b.add(new THREE.BoxGeometry(0.34, 0.14 + 0.05 * (i % 3), 0.5).translate(-0.82 + i * 0.41, 1.02 + 0.02 * (i % 3), 0.15), stack, k);
  motorCar(b, at([-6.6, D0, 5.0]).multiply(new THREE.Matrix4().makeRotationY(0.08)));
  motorCar(b, at([9.6, D0, 6.6]).multiply(new THREE.Matrix4().makeRotationY(Math.PI)));
  b.build(root, true);
};

// ---------------- Aunt Effie's farm, March 1926 ----------------
const buildFarm = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(FARM), r = rng(1926), trim = trimW();
  disc(b, m, 300, snow(), 0.0);
  const clap = lam("clapWhite", () => ({ map: ctex("clapboard", 128, 256, (g) => { g.fillStyle = "#fbf6ea"; g.fillRect(0, 0, 128, 256); g.fillStyle = "rgba(110,100,110,0.35)"; for (let y = 0; y < 256; y += 26) g.fillRect(0, y, 128, 3); }), color: "#f0dfae" }));
  const barnM = lam("barnRed", () => ({ map: ctex("barnBoard", 256, 128, (g) => { g.fillStyle = "#f4ece4"; g.fillRect(0, 0, 256, 128); g.fillStyle = "rgba(60,20,20,0.4)"; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 3, 128); }), color: "#c04a38" }));
  const shut = lam("shutGreen", () => ({ color: "#3f6f5a" }));
  // the farmhouse: pale yellow boards, green shutters, a porch
  const hm = at([FARM[0] - 9.5, D0, FARM[2] - 15]).multiply(new THREE.Matrix4().makeRotationY(0.28));
  gable(b, hm, 9, 7, 5, 2.9, clap, snowP(), trim);
  for (const x of [-3.2, 0, 3.2]) winB(b, hm, x, 3.8, 3.52, 0.95, 1.2);
  for (const x of [-3.2, 3.2]) { winB(b, hm, x, 1.45, 3.52, 0.95, 1.4); for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.4, 1.55, 0.08).translate(x + s * 0.82, 1.45, 3.54), shut, hm); }
  b.add(new THREE.BoxGeometry(1.2, 2.2, 0.1).translate(0, 1.25, 3.54), shut, hm);
  b.add(boxGeo(V(-2.0, 0, 3.5), V(2.0, 0.22, 5.1)), wood(), hm); b.add(new THREE.BoxGeometry(4.4, 0.16, 2.0).rotateX(0.2).translate(0, 2.75, 4.4), snowP(), hm);
  for (const x of [-1.8, 1.8]) b.add(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 10).translate(x, 1.35, 5.0), trim, hm);
  b.add(new THREE.BoxGeometry(0.9, 2.6, 0.9).translate(2.6, 7.6, -0.4), lam("chimBrick", () => ({ map: rep(brickTex(), 0.5, 1), color: "#b0604a" })), hm); b.add(new THREE.BoxGeometry(1.0, 0.18, 1.0).translate(2.6, 8.95, -0.4), snowP(), hm);
  // the barn
  const bm = at([FARM[0] + 10.5, D0, FARM[2] - 25]).multiply(new THREE.Matrix4().makeRotationY(-0.22));
  gable(b, bm, 13, 9, 6, 4.2, barnM, snowP(), trim);
  b.add(new THREE.BoxGeometry(3.6, 4.0, 0.12).translate(0, 2.0, 4.55), lam("barnDoor", () => ({ color: "#8f3428" })), bm);
  for (const [x0, y0, x1, y1] of [[-1.7, 0.1, 1.7, 3.9], [1.7, 0.1, -1.7, 3.9], [-1.75, 0.1, -1.75, 3.9], [1.75, 0.1, 1.75, 3.9], [-1.75, 3.95, 1.75, 3.95]] as const) tubeB(b, bm, [x0, y0, 4.64], [x1, y1, 4.64], 0.1, 0.1, trim, 4);
  for (const x of [-4.4, 4.4]) winB(b, bm, x, 3.2, 4.52, 1.1, 1.1);
  // a rail fence across the back, with snow on the rails
  for (let x = -40; x <= 44; x += 2.6) {
    b.add(new THREE.BoxGeometry(0.16, 1.25, 0.16).translate(x, 0.6, -7.5), woodD(), m); b.add(new THREE.BoxGeometry(0.2, 0.07, 0.2).translate(x, 1.26, -7.5), snowP(), m);
    for (const y of [0.45, 0.92]) b.add(new THREE.BoxGeometry(2.6, 0.11, 0.07).translate(x + 1.3, y, -7.5), woodD(), m);
    b.add(new THREE.BoxGeometry(2.5, 0.05, 0.1).translate(x + 1.3, 1.0, -7.5), snowP(), m);
  }
  // hills and woods behind, bare trees, low drifts
  for (const [x, z, w, h] of [[-70, -120, 90, 17], [30, -140, 110, 22], [110, -110, 80, 15], [-140, -80, 70, 14]] as const) b.add(new THREE.SphereGeometry(1, 32, 12).scale(w, h, 40).translate(x, -2, z), snow(), m);
  for (let k = 0; k < 46; k++) pine(b, m, -80 + r() * 160, -38 - r() * 60, 1.5 + r() * 1.3);
  for (const [x, z, s] of [[-17.5, -10, 1.9], [4.6, -13, 1.6], [24, -14, 2.0], [-25, -4, 1.7]] as const) bareTree(b, m, x, z, s, Math.round(x * 7 + 400));
  for (let k = 0; k < 26; k++) b.add(new THREE.SphereGeometry(1, 16, 8).scale(0.7 + r() * 1.1, 0.14 + r() * 0.12, 0.4 + r() * 0.3).translate(-22 + r() * 50, 0.02, -6.4 + r() * 1.8), snowP(), m);
  // footprints across the snow to the rocket, low drifts in the foreground
  for (let k = 0; k < 15; k++) for (const s of [-1, 1]) { const x = 4.2 - k * 0.36 + s * 0.12, z = 9.4 - k * 0.56 + s * 0.14; b.add(new THREE.CircleGeometry(0.11, 14).rotateX(-Math.PI / 2).scale(0.8, 1, 1.5).translate(x, 0.02, z), lam("footSnow", () => ({ color: "#9fb0cc" })), m); }
  for (const [x, z, w] of [[-2.6, 4.6, 1.5], [2.6, 3.4, 1.1], [-0.6, 6.2, 0.9], [3.6, 6.0, 1.3], [-4.6, 2.6, 1.4]] as const) b.add(new THREE.SphereGeometry(1, 24, 8).scale(w, 0.13, 0.42).translate(x, 0, z), snowP(), m);
  // the launch frame: two iron A-frames and a crossbar, open at the front
  const ir = lam("frameIron", () => ({ color: "#4e5868" }));
  for (const x of [-0.62, 0.62]) { tubeB(b, m, [x * 1.35, 0, -0.75], [x, 2.35, -0.22], 0.035, 0.035, ir); tubeB(b, m, [x * 1.35, 0, 0.3], [x, 2.35, -0.22], 0.035, 0.035, ir); tubeB(b, m, [x * 1.26, 0.6, -0.62], [x * 1.26, 0.6, 0.17], 0.028, 0.028, ir); }
  tubeB(b, m, [-0.66, 2.35, -0.22], [0.66, 2.35, -0.22], 0.035, 0.035, ir); tubeB(b, m, [-0.8, 0.6, -0.62], [0.8, 0.6, -0.62], 0.028, 0.028, ir);
  b.add(boxGeo(V(-0.45, 0, -0.35), V(0.45, 0.12, 0.35)), wood(), m);
  // the cabbage patch: brown furrows showing through the snow, rows of cabbages, a low white fence behind
  for (let k = 0; k < 6; k++) b.add(new THREE.SphereGeometry(1, 24, 8).scale(5.4, 0.13, 0.36).translate(CRASH_X, 0.0, -3.6 + k * 1.3), lam("soilB", () => ({ color: "#8a6a52" })), m);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) {
    const x = CRASH_X - 4.7 + i * 1.18 + (r() - 0.5) * 0.2, z = -3.6 + j * 1.3 + (r() - 0.5) * 0.15, s = 0.85 + r() * 0.35;
    if (Math.hypot(x - CRASH_X, z - 0.3) < 2.15) continue; // the nine in the middle are posed by hero.ts
    cabbageB(b, m, x, z, s, r());
    if (r() < 0.55) ball(b, m, x, 0.39 * s, z, 0.17 * s, snowP(), 1, 0.4, 1, 12);
  }
  for (let x = -5.6; x <= 5.7; x += 0.8) b.add(new THREE.BoxGeometry(0.1, 0.7, 0.06).translate(CRASH_X + x, 0.3, -4.9), trim, m);
  b.add(new THREE.BoxGeometry(11.6, 0.09, 0.05).translate(CRASH_X, 0.45, -4.9), trim, m);
  b.build(root, true);
};

/** painted leaf dabs for the cherry tree */
const leafTex = () => ctex("leafDabs", 512, 512, (g, q) => {
  g.fillStyle = "#f4efe6"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) { g.save(); g.translate(q() * 512, q() * 512); g.rotate(q() * TAU); g.fillStyle = q() < 0.5 ? "rgba(150,90,40,0.20)" : "rgba(255,255,240,0.55)"; g.beginPath(); g.ellipse(0, 0, 15, 7, 0, 0, TAU); g.fill(); g.restore(); }
});
// ---------------- the orchard ----------------
const buildOrchard = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(ORCH), r = rng(1899);
  disc(b, m, 300, lam("orchGrass", () => ({ map: rep(grassHD(), 70, 70), color: "#c4b264" })), 0.0);
  for (const [x, z, w, h, c] of [[-60, -110, 90, 20, "#8fa860"], [50, -130, 110, 26, "#7f9c62"], [130, -90, 80, 18, "#93a866"]] as const) b.add(new THREE.SphereGeometry(1, 32, 12).scale(w, h, 40).translate(x, -3, z), lam("orchHill" + c, () => ({ color: c })), m);
  // the big cherry tree: a forked trunk, the boy's branch to the right, round leaf clumps full of cherries
  const bark = lam("barkCherry", () => ({ color: "#8a5a48" }));
  const L = (a: V3, c: V3, r0: number, r1: number) => tubeB(b, m, a, c, r0, r1, bark, 14);
  L([0, -0.1, 0], [0.12, 1.7, 0], 0.46, 0.33); L([0.12, 1.65, 0], [-0.55, 3.6, -0.25], 0.32, 0.22); L([0.12, 1.65, 0], [0.75, 3.35, 0.15], 0.28, 0.2);
  L([0.72, 3.3, 0.15], [SEAT[0] + 1.35, SEAT[1] + 0.12, SEAT[2]], 0.16, 0.1); L([-0.55, 3.55, -0.25], [-1.6, 4.9, -0.5], 0.2, 0.1); L([-0.55, 3.55, -0.25], [0.15, 5.6, -0.6], 0.2, 0.1); L([0.75, 3.3, 0.15], [1.5, 5.2, -0.7], 0.14, 0.08);
  for (const [x, z] of [[0.5, 0.35], [-0.5, 0.3], [0.1, -0.6], [-0.35, -0.4]] as const) L([x * 0.4, 0.35, z * 0.4], [x * 1.5, -0.08, z * 1.5], 0.2, 0.1);
  const leaf = ["#e6a23c", "#f0be4e", "#d8843a"].map((c, i) => lam("leafCh" + i, () => ({ map: leafTex(), color: c }))), ch = lam("cherryRed", () => ({ color: "#d8303a" }));
  const C: [number, number, number, number][] = [[-1.9, 5.3, -0.6, 1.25], [-0.6, 6.2, -0.9, 1.45], [0.9, 6.6, -1.0, 1.35], [2.2, 6.1, -1.0, 1.15], [-2.7, 4.3, -0.4, 0.9], [-1.3, 4.6, -1.3, 1.1], [0.3, 6.5, -1.9, 1.2], [-1.5, 3.6, 0.3, 0.6]];
  C.forEach(([x, y, z, s], i) => {
    b.add(new THREE.IcosahedronGeometry(s, 3).translate(x, y, z), leaf[i % 3], m);
    for (let k = 0; k < 4; k++) { const a = r() * TAU; b.add(new THREE.IcosahedronGeometry(s * 0.55, 2).translate(x + Math.cos(a) * s * 0.8, y + (r() - 0.35) * s, z + Math.sin(a) * s * 0.6), leaf[(i + k) % 3], m); }
    for (let k = 0; k < 5; k++) { const a = r() * Math.PI, e = (r() - 0.45) * 2.2; ball(b, m, x + Math.cos(a) * s * 1.06 * Math.cos(e), y + Math.sin(e) * s * 1.06, z + Math.sin(a) * s * 1.1 * Math.cos(e), 0.085, ch, 1, 1, 1, 10); }
  });
  // the ladder he climbed, a basket of cherries
  const ld = lam("ladderW", () => ({ color: "#d0a06a" })); for (const s of [-0.22, 0.22]) tubeB(b, m, [2.5 + s, 0, 1.5], [2.15 + s * 0.8, 3.45, 0.62], 0.04, 0.035, ld, 8);
  for (let k = 1; k < 9; k++) { const u = k / 9.4; tubeB(b, m, [2.29 - 0.35 * u, 3.45 * u, 1.5 - 0.88 * u], [2.71 - 0.35 * u, 3.45 * u, 1.5 - 0.88 * u], 0.028, 0.028, ld, 8); }
  b.add(new THREE.CylinderGeometry(0.34, 0.25, 0.36, 16).translate(3.4, 0.18, 2.0), lam("basketW", () => ({ color: "#b98a52" })), m);
  for (let k = 0; k < 22; k++) { const a = r() * TAU, d = r() * 0.27; ball(b, m, 3.4 + d * Math.cos(a), 0.39 + 0.05 * (0.27 - d), 2.0 + d * Math.sin(a), 0.075, ch, 1, 1, 1, 10); }
  // rows of small trees, a stone wall, flowers in the grass
  for (let j = 0; j < 4; j++) for (let i = -4; i <= 5; i++) { const x = i * 8 + (j % 2) * 4, z = -14 - j * 9; prop(b, kit, i % 2 ? "tree_default" : "tree_fat", ORCH[0] + x, D0, ORCH[2] + z, 4.2 + r(), r() * 6); }
  for (let k = 0; k < 60; k++) ball(b, m, -28 + k * 0.95, 0.18 + (k % 3) * 0.1, -9.5 + r() * 0.3, 0.3 + r() * 0.14, lam("wallStone" + (k % 3), () => ({ color: ["#b5aea2", "#a39c92", "#c4bdb0"][k % 3] })), 1.3, 0.8, 1, 10);
  for (let k = 0; k < 40; k++) ball(b, m, -5 + r() * 12, 0.12, 0.5 + r() * 5, 0.055, lam("daisy" + (k % 2), () => ({ color: k % 2 ? "#fff6da" : "#f2c84a" })), 1, 1, 1, 8);
  b.build(root, true);
};

// ---------------- a park today ----------------
const buildPark = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(PARK), r = rng(7);
  disc(b, m, 300, lam("parkGrass", () => ({ map: rep(grassHD(), 70, 70), color: "#9cc472" })), 0.0);
  b.add(new THREE.PlaneGeometry(200, 2.6).rotateX(-Math.PI / 2).translate(0, 0.02, 0.1), lam("parkPath", () => ({ color: "#d9cdb6" })), m);
  for (const z of [-1.25, 1.45]) b.add(new THREE.BoxGeometry(200, 0.08, 0.12).translate(0, 0.03, z), lam("parkKerb", () => ({ color: "#b5aa96" })), m);
  for (let k = 0; k < 14; k++) prop(b, kit, ["tree_oak", "tree_default", "tree_fat"][k % 3], PARK[0] - 26 + k * 4.4 + r() * 2, D0, PARK[2] - 6 - r() * 9, 4.5 + r() * 2.5, r() * 6);
  for (const x of [-4.6, 3.8]) { const w = lam("benchG", () => ({ color: "#4a8a62" })); for (const [y, z] of [[0.45, -2.2], [0.45, -2.45], [0.72, -2.62], [0.92, -2.66]] as const) b.add(new THREE.BoxGeometry(1.7, 0.07, 0.19).translate(x, y, z), w, m); for (const s of [-0.7, 0.7]) b.add(new THREE.BoxGeometry(0.07, 0.9, 0.5).translate(x + s, 0.45, -2.5), iron(), m); }
  for (const x of [-8.4, -2.2, 7.6]) { b.add(new THREE.CylinderGeometry(0.05, 0.08, 3.0, 10).translate(x, 1.5, -1.9), postG(), m); ball(b, m, x, 3.1, -1.9, 0.2, globeW()); }
  for (let k = 0; k < 50; k++) ball(b, m, -10 + r() * 20, 0.1, -1.6 - r() * 3, 0.065, lam("tulip" + (k % 3), () => ({ color: ["#e2453c", "#f2c230", "#f4f1ea"][k % 3] })), 1, 1, 1, 8);
  // blocks of flats far behind the trees
  for (let k = 0; k < 9; k++) {
    const h = 14 + r() * 16, x = -58 + k * 14, w = 8 + r() * 4;
    b.add(boxGeo(V(x, 0, -62), V(x + w, h, -52)), lam("flat" + (k % 4), () => ({ color: ["#d8a888", "#e8dcc4", "#b8c4d0", "#cf8f74"][k % 4] })), m);
    for (let y = 3; y < h - 2; y += 3) for (let q = 1.2; q < w - 1; q += 2) b.add(new THREE.BoxGeometry(1.0, 1.5, 0.1).translate(x + q + 0.3, y, -51.98), lam("flatWin", () => ({ color: "#5a7a9a" })), m);
  }
  b.build(root, true);
};

// ---------------- the launch pad, July 1969 ----------------
const buildPad = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(PAD), r = rng(1969);
  const conc = lam("padConc", () => ({ color: "#c9c4ba" })), tw = lam("towerRed", () => ({ color: "#cf4a38" })), gr = lam("padGrey", () => ({ color: "#8a929e" })), yel = lam("padYellow", () => ({ color: "#e8b83a" }));
  disc(b, m, 420, lam("padSand", () => ({ map: rep(grassHD(), 60, 60), color: "#c3bd88" })), 0.0);
  b.add(new THREE.PlaneGeometry(1400, 300).rotateX(-Math.PI / 2).translate(0, 0.06, -210), lam("padSea", () => ({ color: "#4f94bd" })), m);
  b.add(new THREE.PlaneGeometry(1400, 9).rotateX(-Math.PI / 2).translate(0, 0.1, -58), lam("padBeach", () => ({ color: "#eadcb4" })), m); b.add(new THREE.PlaneGeometry(1400, 1.6).rotateX(-Math.PI / 2).translate(0, 0.14, -63), lam("padFoam", () => ({ color: "#f2f6fa" })), m);
  b.add(new THREE.CylinderGeometry(15, 19, 1.5, 8).rotateY(Math.PI / 8).translate(0, 0.75, 0), conc, m);
  b.add(new THREE.PlaneGeometry(9, 76).rotateX(-Math.PI / 2).translate(0, 0.07, 53), conc, m); for (const x of [-4.2, 4.2]) b.add(new THREE.BoxGeometry(0.2, 0.06, 76).translate(x, 0.1, 53), yel, m);
  // the red tower with its arms
  const X = -7.2; for (const [dx, dz] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]] as const) b.add(new THREE.BoxGeometry(0.4, 44, 0.4).translate(X + dx, 23.5, dz), tw, m);
  for (let y = 3, k = 0; y < 44; y += 4.2, k++) {
    const s = k % 2 ? 1 : -1;
    b.add(new THREE.BoxGeometry(3.7, 0.28, 3.7).translate(X, y, 0), tw, m);
    tubeB(b, m, [X - 1.6 * s, y, 1.7], [X + 1.6 * s, y + 4.2, 1.7], 0.12, 0.12, tw, 6); tubeB(b, m, [X + 1.7, y, -1.6 * s], [X + 1.7, y + 4.2, 1.6 * s], 0.12, 0.12, tw, 6);
  }
  for (const y of [14.5, 22.5, 30.5, 38.5]) b.add(new THREE.BoxGeometry(3.2, 0.7, 0.9).translate(X + 3.3, y, 0), gr, m);
  b.add(new THREE.BoxGeometry(5, 0.4, 0.4).translate(X + 1.6, 47.2, 0), yel, m); b.add(new THREE.BoxGeometry(0.5, 3, 0.5).translate(X, 46.5, 0), tw, m);
  // fuel balls, low sheds, palms, scrub
  for (const x of [22, 31]) { ball(b, m, x, 5, -8, 4, lam("tankWhite", () => ({ color: "#eef0f2" })), 1, 1, 1, 24); for (const s of [-2.2, 2.2]) b.add(new THREE.CylinderGeometry(0.25, 0.25, 3, 8).translate(x + s, 1.5, -6.6), gr, m); }
  b.add(boxGeo(V(-34, 0, -14), V(-20, 4, -6)), conc, m); b.add(boxGeo(V(-34.4, 4, -14.4), V(-19.6, 4.5, -5.6)), gr, m);
  for (const [x, z, s] of [[-13, 46, 1.2], [11.5, 40, 1.35], [19, 50, 1.0], [-20, 34, 1.4], [26, 30, 1.3], [-9.5, 60, 0.9]] as const) {
    tubeB(b, m, [x, 0, z], [x + 0.5 * s, 4.6 * s, z], 0.2 * s, 0.13 * s, lam("palmTrunk", () => ({ color: "#a8845a" })), 9);
    for (let k = 0; k < 8; k++) b.add(new THREE.SphereGeometry(1, 10, 6).scale(1.15 * s, 0.07 * s, 0.26 * s).translate(1.05 * s, 0, 0).rotateZ(-0.42), lam("leafPalm" + (k % 2), () => ({ color: k % 2 ? "#4f9a58" : "#6ab05c" })), m.clone().multiply(new THREE.Matrix4().makeTranslation(x + 0.5 * s, 4.65 * s, z)).multiply(new THREE.Matrix4().makeRotationY((k / 8) * TAU)));
  }
  for (let k = 0; k < 60; k++) { const x = -40 + r() * 80; if (Math.abs(x) < 6) continue; ball(b, m, x, 0.1, 22 + r() * 40, 0.4 + r() * 0.5, lam("scrub" + (k % 2), () => ({ color: k % 2 ? "#8aa860" : "#a0b26a" })), 1.4, 0.7, 1, 10); }
  b.build(root, true);
};

// ---------------- the Moon ----------------
const moonDust = () => ctex("moonDust", 512, 512, (g, q) => {
  g.fillStyle = "#f2f0ea"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = q() < 0.5 ? "rgba(120,118,124,0.16)" : "rgba(255,255,255,0.3)"; g.beginPath(); g.ellipse(q() * 512, q() * 512, 4 + q() * 26, 3 + q() * 12, 0, 0, TAU); g.fill(); }
});
const buildMoon = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(MOON), r = rng(1961), g0 = lam("moonGround", () => ({ map: rep(moonDust(), 40, 40), color: "#a3a19e" })), g1 = lam("moonRim", () => ({ color: "#b0aeaa" })), g2 = lam("moonPit", () => ({ color: "#7c7b80" }));
  disc(b, m, 320, g0, 0);
  for (const [x, z, s] of [[-3.4, -3.5, 1.1], [3.8, -6, 1.7], [-7, -12, 2.6], [1.0, -13, 1.3], [9, -18, 3.2], [-1.6, 1.5, 0.45], [2.6, 1.0, 0.36], [-14, -26, 4.5], [5, -32, 5]] as const) {
    b.add(new THREE.TorusGeometry(s, s * 0.17, 8, 32).rotateX(Math.PI / 2).scale(1, 0.75, 1).translate(x, 0, z), g1, m); b.add(new THREE.CircleGeometry(s * 0.9, 32).rotateX(-Math.PI / 2).translate(x, 0.015, z), g2, m);
  }
  for (let k = 0; k < 40; k++) b.add(new THREE.DodecahedronGeometry(0.08 + r() * 0.24, 0).translate(-10 + r() * 20, 0.04, -1.5 - r() * 16), k % 2 ? g1 : g2, m);
  for (const [x, z, w, h] of [[-60, -110, 60, 15], [30, -120, 70, 20], [100, -100, 50, 14], [-120, -90, 50, 18]] as const) b.add(new THREE.SphereGeometry(1, 28, 12).scale(w, h, 26).translate(x, -2, z), g1, m);
  // our own little lander: a gold box on four legs, a grey cabin with a window, a dish
  const l = at([MOON[0] - 3.9, D0, MOON[2] - 7.2]).multiply(new THREE.Matrix4().makeRotationY(0.45)), gold = lam("landerGold", () => ({ color: "#dca542" })), gy = lam("landerGrey", () => ({ color: "#c2c8d0" }));
  b.add(new THREE.CylinderGeometry(1.5, 1.5, 1.15, 8).translate(0, 1.5, 0), gold, l); b.add(new THREE.CylinderGeometry(0.4, 0.62, 0.6, 14).translate(0, 0.7, 0), iron(), l);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU + 0.78, c = Math.cos(a), s = Math.sin(a);
    tubeB(b, l, [c * 1.35, 1.9, s * 1.35], [c * 2.35, 0.1, s * 2.35], 0.07, 0.07, gold, 8); tubeB(b, l, [c * 1.35, 1.1, s * 1.35], [c * 2.1, 0.55, s * 2.1], 0.045, 0.045, gold, 8);
    b.add(new THREE.CylinderGeometry(0.34, 0.4, 0.1, 14).translate(c * 2.35, 0.06, s * 2.35), gold, l);
  }
  b.add(new THREE.CylinderGeometry(0.95, 1.2, 1.5, 8).translate(0, 2.85, 0), gy, l); b.add(new THREE.BoxGeometry(1.0, 0.8, 0.7).translate(0, 2.7, 0.95), gy, l); b.add(new THREE.BoxGeometry(0.62, 0.36, 0.06).translate(0, 2.86, 1.32), lam("landerWin", () => ({ color: "#26304a" })), l);
  tubeB(b, l, [0.5, 3.5, 0], [0.7, 4.3, 0], 0.035, 0.035, gy, 6); b.add(new THREE.SphereGeometry(0.36, 16, 8).scale(1, 1, 0.3).translate(0.7, 4.3, 0.1), gold, l);
  b.build(root, true);
};

// ---------------- the rooms ----------------
/** a chalk drawing on the blackboard: a rocket among stars, crossed out */
const chalkTex = () => ctex("chalkNo", 768, 448, (g, r) => {
  g.fillStyle = "#3f5f55"; g.fillRect(0, 0, 768, 448);
  for (let i = 0; i < 26; i++) { g.fillStyle = "rgba(230,240,235,0.035)"; g.beginPath(); g.ellipse(r() * 768, r() * 448, 90, 26, r(), 0, TAU); g.fill(); }
  g.strokeStyle = "#f2efe2"; g.lineWidth = 9; g.lineCap = g.lineJoin = "round";
  const P = (pts: number[][], close = false) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); g.stroke(); };
  P([[384, 70], [430, 150], [430, 280], [338, 280], [338, 150]], true); P([[338, 230], [290, 310], [338, 285]]); P([[430, 230], [478, 310], [430, 285]]); g.beginPath(); g.arc(384, 170, 22, 0, TAU); g.stroke();
  for (const x of [356, 384, 412]) P([[x, 300], [x, 350]]);
  for (const [x, y] of [[120, 90], [640, 120], [200, 260], [600, 300], [90, 350]]) { P([[x - 16, y], [x + 16, y]]); P([[x, y - 16], [x, y + 16]]); }
  g.strokeStyle = "#ff8f80"; g.lineWidth = 16; P([[230, 60], [540, 390]]); P([[540, 60], [230, 390]]);
});
const buildRooms = (root: THREE.Object3D) => {
  buildRoom(root, NEWS, "news", "#f0cd84", "rgba(150,110,60,0.14)", false, ROOM_H, "parquet", false, { desk: false, bench: false, hang: false });
  buildRoom(root, LAB, "lab", "#a8dcc4", "rgba(255,255,255,0.10)", false, ROOM_H, "parquet", false, { desk: false, bench: true, hang: false, plain: true, wains: "#b98c62" });
  buildRoom(root, CLASSR, "school", "#ffd27c", "rgba(255,255,255,0.10)", false, ROOM_H, "parquet", false, { desk: false, bench: false, hang: false, plain: true, wains: "#7fa07e" });
  buildRoom(root, WORK, "work", "#b98f66", "rgba(90,50,30,0.14)", true, ROOM_H, "parquet", false, { desk: true, bench: true, plain: false, wains: "#8a5c3c" });
  const b = new Batch(), r = rng(1920), nm = at(NEWS), lm = at(LAB), cm = at(CLASSR), wm = at(WORK);
  const brassM = lam("brass", () => ({ color: "#d9a441" })), blk = lam("typeBlack", () => ({ color: "#2b2d38" })), top = lam("benchTop", () => ({ map: rep(planksHD(), 0.6, 0.3), color: "#a8784e" })), paperS = lam("paperStack", () => ({ color: "#efe7d2" }));
  const oak = lam("deskOak", () => ({ map: rep(planksHD(), 0.4, 0.4), color: "#b5804e" }));
  // ---- the newspaper office: the editor's desk with a typewriter, a green lamp and stacks of papers; a pin board; a filing cabinet
  box(b, nm, -1.0, 0.72, -0.62, 1.0, 0.8, 0.12, top); box(b, nm, -0.98, 0, -0.6, -0.6, 0.72, 0.08, oak); box(b, nm, 0.6, 0, -0.6, 0.98, 0.72, 0.08, oak); box(b, nm, -0.62, 0.15, 0.02, 0.62, 0.72, 0.08, oak);
  for (const x of [-0.79, 0.79]) for (const y of [0.2, 0.42, 0.62]) b.add(new THREE.BoxGeometry(0.12, 0.03, 0.03).translate(x, y, 0.1), brassM, nm);
  box(b, nm, -0.78, 0.8, -0.38, -0.36, 0.92, -0.02, blk); b.add(new THREE.CylinderGeometry(0.045, 0.045, 0.5, 14).rotateZ(Math.PI / 2).translate(-0.57, 0.99, -0.34), blk, nm); b.add(new THREE.BoxGeometry(0.32, 0.26, 0.01).rotateX(-0.2).translate(-0.57, 1.1, -0.37), paperS, nm);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) ball(b, nm, -0.72 + i * 0.06, 0.93, -0.16 + j * 0.05, 0.018, lam("keyW", () => ({ color: "#f4efe2" })), 1, 1, 1, 8);
  b.add(new THREE.CylinderGeometry(0.09, 0.11, 0.03, 16).translate(0.72, 0.815, -0.3), brassM, nm); b.add(new THREE.CylinderGeometry(0.014, 0.014, 0.36, 8).translate(0.72, 0.99, -0.3), brassM, nm);
  b.add(new THREE.CylinderGeometry(0.09, 0.2, 0.13, 20).translate(0.72, 1.2, -0.28), lam("lampGreen", () => ({ color: "#3f9a6a" })), nm); ball(b, nm, 0.72, 1.12, -0.28, 0.075, glow("deskBulb", "#ffe2a0", 2.6));
  for (let k = 0; k < 3; k++) b.add(new THREE.BoxGeometry(0.42, 0.05, 0.3).rotateY(0.1 * k - 0.1).translate(0.22, 0.83 + k * 0.05, -0.15), paperS, nm);
  b.add(new THREE.BoxGeometry(2.6, 1.5, 0.05).translate(-2.0, 2.2, -3.56), lam("corkB", () => ({ color: "#c4986a" })), nm);
  for (let k = 0; k < 12; k++) b.add(new THREE.BoxGeometry(0.34, 0.42, 0.02).rotateZ((r() - 0.5) * 0.3).translate(-3.05 + (k % 6) * 0.42, k < 6 ? 2.55 : 1.9, -3.52), k % 4 === 1 ? lam("pinBlue", () => ({ color: "#8fb8d8" })) : paperS, nm);
  box(b, nm, 0.2, 0, -3.5, 1.1, 1.5, -2.9, lam("cabGreen", () => ({ color: "#5f8270" }))); for (const y of [0.35, 0.8, 1.25]) b.add(new THREE.BoxGeometry(0.22, 0.05, 0.05).translate(0.65, y, -2.87), brassM, nm);
  for (const x of [-3.2, -2.2]) { box(b, nm, x - 0.4, 0.68, -2.7, x + 0.4, 0.75, -2.0, top); for (const s of [-0.35, 0.35]) box(b, nm, x + s - 0.03, 0, -2.65, x + s + 0.03, 0.68, -2.05, woodD()); box(b, nm, x - 0.18, 0.75, -2.5, x + 0.18, 0.9, -2.2, blk); }
  b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 28).rotateX(Math.PI / 2).translate(1.2, 2.75, -3.55), lam("clockFace", () => ({ color: "#f4f1ea" })), nm); b.add(new THREE.BoxGeometry(0.03, 0.2, 0.02).translate(1.2, 2.83, -3.51), blk, nm); b.add(new THREE.BoxGeometry(0.15, 0.03, 0.02).translate(1.26, 2.75, -3.51), blk, nm);
  // ---- the laboratory: the vacuum tank (a steel boiler on cradles with a big round window), its gauge, the pump and its hose
  const st = lam("tankSteel", () => ({ color: "#8fa3b4" })), sd = lam("tankDark", () => ({ color: "#5c6a7a" })), T: V3 = [0.62, 1.16, -1.6];
  b.add(new THREE.CylinderGeometry(0.62, 0.62, 2.1, 36).rotateZ(Math.PI / 2).translate(...T), st, lm);
  for (const x of [-0.43, 1.67]) ball(b, lm, x, T[1], T[2], 0.62, st, 0.35, 1, 1, 28);
  for (const x of [-0.4, 0.02, 1.22, 1.64]) b.add(new THREE.TorusGeometry(0.63, 0.035, 8, 40).rotateY(Math.PI / 2).translate(x, T[1], T[2]), sd, lm);
  for (const x of [-0.2, 1.44]) box(b, lm, x - 0.12, 0, -2.04, x + 0.12, 0.75, -1.16, woodD());
  b.add(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 36, 1, true).rotateX(Math.PI / 2).translate(T[0], T[1], -0.8), lam("portTube", () => ({ color: "#5c6a7a", side: THREE.DoubleSide })), lm);
  // the window stands proud of the boiler: a dark disc, then (hero.ts) the little engine, then the brass ring with its bolts
  b.add(new THREE.CylinderGeometry(0.49, 0.49, 0.2, 36).rotateX(Math.PI / 2).translate(T[0], T[1], -0.98), lam("portDark", () => ({ color: "#28303f" })), lm); b.add(new THREE.TorusGeometry(0.5, 0.055, 10, 40).translate(T[0], T[1], -0.65), brassM, lm);
  for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; ball(b, lm, T[0] + 0.5 * Math.cos(a), T[1] + 0.5 * Math.sin(a), -0.6, 0.028, sd, 1, 1, 1, 8); }
  b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.25, 10).translate(1.52, 1.66, -0.92), sd, lm); b.add(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 28).rotateX(Math.PI / 2).translate(1.52, 1.83, -0.74), brassM, lm); b.add(new THREE.CircleGeometry(0.185, 28).translate(1.52, 1.83, -0.685), lam("clockFace", () => ({ color: "#f4f1ea" })), lm);
  for (let k = 0; k < 7; k++) b.add(new THREE.BoxGeometry(0.014, 0.045, 0.008).translate(0, 0.15, 0).rotateZ(-1.9 + (k / 6) * 3.8).translate(1.52, 1.83, -0.675), k > 4 ? lam("gRed", () => ({ color: "#c8392f" })) : blk, lm);
  box(b, lm, -1.1, 0, -1.0, -0.5, 0.34, -0.6, lam("pumpGreen", () => ({ color: "#4a7a68" }))); b.add(new THREE.CylinderGeometry(0.12, 0.12, 0.6, 16).translate(-0.8, 0.62, -0.8), sd, lm); b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8).rotateX(Math.PI / 2).translate(-0.78, 0.62, -0.62), sd, lm);
  for (let k = 0; k < 10; k++) { const P = (u: number): V3 => [-0.8 + 0.42 * u, 0.92 + 0.32 * Math.sin(u * Math.PI) + 0.2 * u, -0.8 - 0.4 * u]; tubeB(b, lm, P(k / 10), P((k + 1) / 10), 0.045, 0.045, lam("hoseR", () => ({ color: "#a8473a" })), 8); }
  // a table of glassware on the left
  box(b, lm, -3.5, 0.8, -1.9, -2.2, 0.86, -1.1, top); for (const [x, z] of [[-3.4, -1.8], [-2.3, -1.8], [-3.4, -1.2], [-2.3, -1.2]] as const) box(b, lm, x - 0.04, 0, z - 0.04, x + 0.04, 0.8, z + 0.04, woodD());
  for (const [c, x] of [["#6ab8d8", -3.2], ["#e8a04a", -2.85], ["#7ac07a", -2.5]] as const) { b.add(new THREE.ConeGeometry(0.14, 0.3, 16).translate(x, 1.0, -1.5), lam("flask" + c, () => ({ color: c })), lm); b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 10).translate(x, 1.16, -1.5), lam("flaskN", () => ({ color: "#dfeaf0" })), lm); }
  // ---- the schoolroom: the blackboard, the globe, two rows of little desks
  box(b, cm, -3.0, 1.25, -3.6, 1.0, 3.2, -3.5, woodD()); b.add(quad(V(-2.9, 1.35, -3.49), V(0.9, 1.35, -3.49), V(0.9, 3.1, -3.49), V(-2.9, 3.1, -3.49)), lam("chalkM", () => ({ map: chalkTex() })), cm); box(b, cm, -2.9, 1.2, -3.5, 0.9, 1.26, -3.36, wood());
  for (const [x, z] of [[-1.25, -0.2], [0.1, -0.35], [1.45, -0.2], [-0.6, -1.5], [0.85, -1.5]] as const) {
    const k = Math.round(x * 4) & 3;
    box(b, cm, x - 0.42, 0.56, z + 0.1, x + 0.42, 0.62, z + 0.56, lam("deskPine", () => ({ map: rep(planksHD(), 0.3, 0.3), color: "#d6a468" }))); for (const s of [-0.36, 0.36]) box(b, cm, x + s - 0.025, 0, z + 0.16, x + s + 0.025, 0.56, z + 0.5, iron());
    b.add(new THREE.BoxGeometry(0.3, 0.04, 0.22).rotateY(0.15).translate(x - 0.12, 0.64, z + 0.34), lam("schoolBook" + k, () => ({ color: ["#c8443a", "#3f6fb5", "#3f8a5e", "#dba23a"][k] })), cm);
  }
  ball(b, cm, 2.6, 1.2, -2.2, 0.24, lam("globeBlue", () => ({ color: "#4f94bd" })), 1, 1, 1, 22); for (const [a, c] of [[0.3, 0.5], [1.8, -0.2], [2.6, 0.7]] as const) ball(b, cm, 2.6 + 0.16 * Math.cos(a), 1.2 + 0.14 * c, -2.2 + 0.17 * Math.sin(a), 0.1, lam("globeLand", () => ({ color: "#6aa850" })), 1, 1, 1, 10);
  b.add(new THREE.CylinderGeometry(0.04, 0.16, 0.3, 12).translate(2.6, 0.9, -2.2), brassM, cm); box(b, cm, 2.2, 0, -2.6, 3.0, 0.76, -1.8, top);
  // ---- the workshop at night: pipes against the wall, a vice, tools, a lit oil lamp on the table, a wooden stand for the rocket
  for (let k = 0; k < 5; k++) tubeB(b, wm, [-3.75 + k * 0.1, 0, -2.0 + k * 0.16], [-3.9, 2.4 + 0.2 * (k % 3), -2.0 + k * 0.16], 0.03, 0.03, k % 2 ? st : lam("gCopper", () => ({ color: "#c97a48" })), 8);
  b.add(new THREE.CylinderGeometry(0.09, 0.11, 0.1, 16).translate(2.9, 0.85, -0.78), brassM, wm); b.add(new THREE.CylinderGeometry(0.065, 0.065, 0.2, 14).translate(2.9, 1.02, -0.78), glow("oilLamp", "#ffcf7a", 2.6), wm); b.add(new THREE.CylinderGeometry(0.03, 0.05, 0.05, 12).translate(2.9, 1.15, -0.78), brassM, wm);
  box(b, wm, -2.2, 0.95, -3.0, -1.9, 1.15, -2.6, sd); for (const [x, y] of [[-0.6, 1.35], [-0.25, 1.4], [0.1, 1.36]] as const) { b.add(new THREE.BoxGeometry(0.05, 0.34, 0.03).translate(x, y, -3.56), woodD(), wm); b.add(new THREE.BoxGeometry(0.2, 0.09, 0.05).translate(x, y + 0.2, -3.55), sd, wm); }
  box(b, wm, -0.45, 0, -1.1, 0.75, 0.03, -0.4, wood());
  b.build(root, false);
  glowPlane(root, [NEWS[0] + 0.62, NEWS[1] + 0.812, NEWS[2] - 0.25], 1.1, 0.8, true, 0.8);
  glowPlane(root, [WORK[0] + 2.8, WORK[1] + 0.812, WORK[2] - 0.6], 1.4, 1.1, true, 0.9);
  glowPlane(root, [WORK[0] + 0.1, WORK[1] + 0.04, WORK[2] - 0.4], 3.6, 3.0, true, 0.45);
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), I = new THREE.Matrix4(), g = new THREE.Group();
  if (name === "papers") { // a tied bundle of newspapers on a crate
    crate(b, I, 0, 0, 0, 0.55, 0.1);
    for (let k = 0; k < 7; k++) b.add(new THREE.BoxGeometry(0.5, 0.05, 0.36).rotateY((k % 3) * 0.05).translate(0, 0.58 + k * 0.052, 0), lam(k % 2 ? "paperStack" : "paperStack2", () => ({ color: k % 2 ? "#efe7d2" : "#ded4ba" })), I);
    b.add(new THREE.BoxGeometry(0.04, 0.4, 0.38).translate(0, 0.74, 0), lam("stringB", () => ({ color: "#a8784e" })), I);
  } else if (name === "bucket") { // a tin bucket of pipes in the snow
    b.add(new THREE.CylinderGeometry(0.2, 0.15, 0.34, 18).translate(0, 0.17, 0), lam("tinB", () => ({ color: "#a4b0bc" })), I); b.add(new THREE.TorusGeometry(0.2, 0.018, 8, 24).rotateX(Math.PI / 2).translate(0, 0.34, 0), iron(), I);
    for (const [x, z, a] of [[0.05, 0, 0.25], [-0.07, 0.04, -0.3], [0, -0.06, 0.05]] as const) b.add(new THREE.BoxGeometry(0.045, 0.5, 0.03).rotateZ(a).translate(x, 0.42, z), lam("gCopper", () => ({ color: "#c97a48" })), I);
  } else if (name === "cabbages") {
    cabbageB(b, I, -1.3, 0, 1.25); cabbageB(b, I, 2.5, 0, 1.1, 0.5);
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
  buildFarm(root);
  buildOrchard(root, kit);
  buildPark(root, kit);
  buildPad(root);
  buildMoon(root);
  buildRooms(root);
};
/** chimney smoke columns: [top, puffs] */
export const SMOKE: [V3, number][] = [[[FARM[0] - 7.0, D0 + 9.1, FARM[2] - 15.9], 6]];

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(id: number, p: PropPose) { this.hero.update(id, p); }
}
void sstep; void fbm; void barrel;
