// The sets of "Mom Took the Car", our own storybook Baden of 1888: a country road over a steep hill between fields, the
// family's yard with the window Karl sleeps at and the workshop, a half-timbered village (shoemaker, pharmacy, inn, pump),
// the parlour and the inside of the pharmacy. No words anywhere: the shops carry a boot and a mortar.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, tri, Kit, Ray, prop } from "../../engine/build";
import { ctex, rng, planksHD, rep, jit, cobbleHD, grassHD, stoneHD, roofHD } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { D0, YARD, ROAD, VILL, SHOP, HOME, ROOM_H, VHOUSES, VZ, winsOf, roadY, PropPose, V3 } from "./story";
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

/** ground height: flat (every set sits at D0) */
export const hgt = (_x: number, _z: number) => 0;
const brickTex = () => ctex("nyBrick", 256, 256, (g, r) => {
  g.fillStyle = "#d8c8b8"; g.fillRect(0, 0, 256, 256);
  for (let y = 0, row = 0; y < 256; y += 16, row++) for (let x = (row % 2) * -20; x < 256; x += 40) { g.fillStyle = jit(r, "#f2e6da", 0.09); g.fillRect(x + 1.5, y + 1.5, 37, 13); }
});
const pane = () => lam("lpane", () => ({ color: "#2e3440" }));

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
const disc = (b: Batch, m: THREE.Matrix4, r: number, mat: THREE.Material, y = 0.01) => b.add(new THREE.CircleGeometry(r, 64).rotateX(-Math.PI / 2).translate(0, y, 0), mat, m);
const tubeB = (b: Batch, m: THREE.Matrix4, p0: V3, p1: V3, r0: number, r1: number, mat: THREE.Material, n = 10) => {
  const a = V(...p0), d = V(...p1).sub(a), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  b.add(new THREE.CylinderGeometry(r1, r0, L, n), mat, m.clone().multiply(new THREE.Matrix4().compose(a.clone().addScaledVector(d, 0.5), q, V(1, 1, 1))));
};
const ball = (b: Batch, m: THREE.Matrix4, x: number, y: number, z: number, r: number, mat: THREE.Material, sx = 1, sy = 1, sz = 1, n = 16) =>
  b.add(new THREE.SphereGeometry(r, n, Math.max(6, Math.round(n * 0.65))).scale(sx, sy, sz).translate(x, y, z), mat, m);
const facet = (g: THREE.BufferGeometry) => { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); return q; };
const rockM = () => lam("rockSet", () => ({ color: "#a89c9c" }));
const turf = () => lam("turfM", () => ({ map: rep(grassHD(), 70, 70), color: "#a6c46c" }));
const trimW = () => lam("trimW", () => ({ color: "#f4efe4" }));
const hillG = (c: string) => lam("hillG" + c, () => ({ color: c }));
const cobbles = () => lam("cobblesM", () => ({ map: rep(cobbleHD(), 1, 1), color: "#dccdb4" }));
const beamM = () => lam("beamM", () => ({ map: rep(planksHD(), 0.5, 1), color: "#7a4e34" }));
const roofT = (c: string) => lam("tileRoof" + c, () => ({ map: roofHD(c, true) }));
const potM = () => lam("potM", () => ({ color: "#c8683e" }));
const leafG = (k: number) => lam("leafG" + (k % 3), () => ({ color: ["#5f9a48", "#76ac50", "#4f8840"][k % 3] }));
const bloom = (k: number) => lam("bloom" + (k % 4), () => ({ color: ["#e2453c", "#f6e3ea", "#f2c230", "#d8608a"][k % 4] }));
const plasterTex = () => ctex("plasterT", 512, 512, (g, q) => {
  g.fillStyle = "#fbf6ea"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 150; i++) { g.fillStyle = q() < 0.55 ? "rgba(150,110,70,0.10)" : "rgba(255,255,255,0.45)"; g.beginPath(); g.ellipse(q() * 512, q() * 512, 12 + q() * 44, 5 + q() * 12, 0.2, 0, TAU); g.fill(); }
});
const plaster = (c: string) => lam("plaster" + c, () => ({ map: rep(plasterTex(), 1, 1), color: c }));

// ---------------- half-timbered houses ----------------
/** a beam of the front frame from (x0, y0) to (x1, y1) on the plane z */
const beam = (b: Batch, m: THREE.Matrix4, x0: number, y0: number, x1: number, y1: number, z: number, w = 0.17) => {
  const L = Math.hypot(x1 - x0, y1 - y0);
  b.add(new THREE.BoxGeometry(L, w, 0.12).rotateZ(Math.atan2(y1 - y0, x1 - x0)).translate((x0 + x1) / 2, (y0 + y1) / 2, z + 0.02), beamM(), m);
};
const flowerBox = (b: Batch, m: THREE.Matrix4, x: number, y: number, z: number, w: number, r: () => number) => {
  box(b, m, x - w / 2, y - 0.2, z, x + w / 2, y, z + 0.22, potM());
  for (let k = 0; k < Math.round(w * 9); k++) ball(b, m, x - w / 2 + 0.06 + r() * (w - 0.12), y + 0.05 + r() * 0.12, z + 0.11 + r() * 0.08, 0.06 + r() * 0.03, k % 2 ? bloom(0) : leafG(k), 1, 1, 1, 10);
};
const windowAt = (b: Batch, m: THREE.Matrix4, x: number, y: number, w: number, h: number, z: number, shut: string | null) => {
  box(b, m, x - w / 2 - 0.08, y - h / 2 - 0.08, z - 0.02, x + w / 2 + 0.08, y + h / 2 + 0.08, z + 0.07, trimW());
  box(b, m, x - w / 2, y - h / 2, z, x + w / 2, y + h / 2, z + 0.085, pane());
  box(b, m, x - 0.025, y - h / 2, z, x + 0.025, y + h / 2, z + 0.12, trimW()); box(b, m, x - w / 2, y + h * 0.1, z, x + w / 2, y + h * 0.1 + 0.045, z + 0.12, trimW());
  if (shut) for (const s of [-1, 1]) { const c = x + s * (w / 2 + 0.08 + w * 0.22); box(b, m, c - w * 0.2, y - h / 2 - 0.05, z, c + w * 0.2, y + h / 2 + 0.05, z + 0.08, lam("shut" + shut, () => ({ color: shut }))); for (const k of [-0.26, 0.26]) box(b, m, c - w * 0.15, y + k * h - 0.03, z, c + w * 0.15, y + k * h + 0.03, z + 0.1, trimW()); }
};
/** walls, frame, gable and roof of a house whose front stands at z; holes are left to the caller (front = false) */
const timbered = (b: Batch, m: THREE.Matrix4, x: number, w: number, h: number, z: number, d: number, col: string, roof: string, front = true) => {
  const pl = plaster(col), rise = w * 0.5, x0 = x - w / 2, x1 = x + w / 2, mid = h * 0.5;
  if (front) b.add(boxGeo(V(x0, 0, z - d), V(x1, h, z), 3), pl, m); else { box(b, m, x0, 0, z - d, x0 + 0.2, h, z, pl, 3); box(b, m, x1 - 0.2, 0, z - d, x1, h, z, pl, 3); }
  b.add(tri(V(x0, h, z), V(x1, h, z), V(x, h + rise, z)), pl, m);
  box(b, m, x0 - 0.03, 0, z, x1 + 0.03, 0.32, z + 0.09, lam("plinthS", () => ({ color: "#b8aca0" })));
  for (const xx of [x0 + 0.09, x1 - 0.09]) beam(b, m, xx, 0.3, xx, h, z);
  for (const yy of [mid, h]) beam(b, m, x0, yy, x1, yy, z, 0.2);
  beam(b, m, x, mid, x, h + rise * 0.96, z); beam(b, m, x - w * 0.27, h + rise * 0.42, x + w * 0.27, h + rise * 0.42, z, 0.15);
  for (const s of [-1, 1]) { beam(b, m, x + s * w * 0.48, mid + 0.1, x + s * w * 0.4, h - 0.1, z, 0.13); beam(b, m, x + s * w * 0.06, h + 0.1, x + s * w * 0.24, h + rise * 0.4, z, 0.13); }
  const L = Math.hypot(w / 2 + 0.45, rise * (1 + 0.9 / w)), an = Math.atan2(rise, w / 2);
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(L, 0.2, d + 0.9).rotateZ(-s * an).translate(x + s * (w / 4 + 0.15), h + rise / 2 - 0.02, z - d / 2 + 0.15), roofT(roof), m);
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(L, 0.24, 0.1).rotateZ(-s * an).translate(x + s * (w / 4 + 0.15), h + rise / 2 - 0.02, z + 0.62), beamM(), m);
  box(b, m, x + w * 0.2, h + rise * 0.5, z - d * 0.6, x + w * 0.2 + 0.6, h + rise + 0.7, z - d * 0.6 + 0.6, lam("chimB", () => ({ map: rep(brickTex(), 0.4, 0.6), color: "#b86a4e" })));
};
const doorAt = (b: Batch, m: THREE.Matrix4, x: number, z: number, col: string, w = 1.0, h = 2.15) => {
  box(b, m, x - w / 2 - 0.12, 0, z, x + w / 2 + 0.12, h + 0.14, z + 0.1, beamM()); box(b, m, x - w / 2, 0.1, z + 0.02, x + w / 2, h, z + 0.13, lam("door" + col, () => ({ map: rep(planksHD(), 0.5, 0.5), color: col })));
  ball(b, m, x + w * 0.34, 1.02, z + 0.17, 0.05, lam("brass", () => ({ color: "#d9a441" }))); box(b, m, x - w / 2 - 0.25, 0, z, x + w / 2 + 0.25, 0.12, z + 0.5, rockM());
};
const pot = (b: Batch, m: THREE.Matrix4, x: number, z: number, s: number, r: () => number, k0 = 0) => {
  b.add(new THREE.CylinderGeometry(0.2 * s, 0.14 * s, 0.34 * s, 18).translate(x, 0.17 * s, z), potM(), m); b.add(new THREE.CylinderGeometry(0.22 * s, 0.22 * s, 0.06 * s, 18).translate(x, 0.34 * s, z), potM(), m);
  for (let k = 0; k < 7; k++) ball(b, m, x + (r() - 0.5) * 0.3 * s, (0.45 + r() * 0.16) * s, z + (r() - 0.5) * 0.3 * s, 0.13 * s, leafG(k), 1, 0.9, 1, 12);
  for (let k = 0; k < 8; k++) ball(b, m, x + (r() - 0.5) * 0.42 * s, (0.56 + r() * 0.2) * s, z + 0.06 + (r() - 0.3) * 0.3 * s, 0.055 * s, bloom(k0), 1, 1, 1, 10);
};

// ---------------- the country road ----------------
const dirtTex = () => ctex("dirtRoad", 512, 512, (g, q) => {
  g.fillStyle = "#f3e2bd"; g.fillRect(0, 0, 512, 512); // u runs across the road, v along it
  for (const x of [150, 362]) { g.fillStyle = "rgba(150,105,60,0.35)"; g.fillRect(x - 26, 0, 52, 512); g.fillStyle = "rgba(120,80,45,0.25)"; g.fillRect(x - 12, 0, 24, 512); }
  for (let i = 0; i < 150; i++) { g.fillStyle = q() < 0.55 ? "rgba(140,100,60,0.28)" : "rgba(255,250,235,0.6)"; g.beginPath(); g.ellipse(q() * 512, q() * 512, 4 + q() * 12, 3 + q() * 6, 0, 0, TAU); g.fill(); }
});
const fieldTex = () => ctex("fieldRows", 256, 256, (g) => { g.fillStyle = "#fff8e4"; g.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 32) { g.fillStyle = "rgba(120,90,30,0.22)"; g.fillRect(x, 0, 12, 256); } });
/** how high the land lies beside the road: the road's own height, rolling a little further away behind it */
const landY = (x: number, z: number) => roadY(x) * (z < -10 ? Math.max(0.35, 1 + (z + 10) / 90) : 1) + (z < -6 ? Math.min(1, (-z - 6) / 20) * 2.2 * (fbm(x * 0.045 + 3, z * 0.05) - 0.35) : 0);
const strip = (x0: number, x1: number, z0: number, z1: number, nx: number, nz: number, dy: number, f: (x: number, z: number) => number, uk: number, vk: number) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, f(x, z) + dy); uv.setXY(i, uk < 0 ? (z - z0) / (z1 - z0) : x * uk, uk < 0 ? x * vk : z * vk); }
  g.computeVertexNormals(); return g;
};
const buildRoad = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(ROAD), r = rng(1888), y = (x: number, z: number) => landY(x, z);
  b.add(strip(-90, 260, -90, 34, 280, 62, 0, landY, 0.2, 0.2), lam("roadTurf", () => ({ map: rep(grassHD(), 1, 1), color: "#a8c66a" })), m);
  b.add(strip(-90, 260, -1.75, 1.55, 280, 2, 0.035, (x) => roadY(x), -1, 0.22), lam("roadDirt", () => ({ map: rep(dirtTex(), 1, 1), color: "#e6c48e" })), m);
  // patchwork fields on the far slopes
  for (const [x0, x1, z0, z1, c] of [[-60, -34, -46, -20, "#ecc658"], [-26, 2, -40, -18, "#8fb456"], [8, 34, -50, -22, "#f0d070"], [40, 66, -44, -20, "#b8a04e"], [74, 100, -44, -22, "#ecc658"], [108, 132, -44, -20, "#86ac50"], [140, 168, -46, -19, "#f0d070"], [174, 204, -42, -20, "#9cba58"]] as const)
    b.add(strip(x0, x1, z0, z1, 26, 14, 0.07, landY, 0.5, 0.5), lam("field" + c, () => ({ map: rep(fieldTex(), 1, 1), color: c })), m);
  // the hills behind, a small castle on one of them
  for (const [x, w, h, z, c] of [[-120, 120, 36, -190, "#86a866"], [10, 130, 44, -230, "#7c9f68"], [120, 110, 38, -200, "#86a866"], [250, 140, 48, -240, "#759a68"]] as const) b.add(new THREE.SphereGeometry(1, 48, 20).scale(w, h, 60).translate(x, -6, z), hillG(c), m);
  const cs = lam("castleS", () => ({ color: "#e0b8a0" })), cr = lam("castleR", () => ({ color: "#a8503e" }));
  for (const [cx, cy, cz] of [[26, 37, -226], [128, 31, -196]] as const) { b.add(new THREE.BoxGeometry(17, 8, 8).translate(cx, cy + 3, cz), cs, m); for (const [dx, h, rr] of [[-8, 15, 2.8], [8, 12, 3], [1, 19, 2.4]] as const) { b.add(new THREE.CylinderGeometry(rr, rr, h, 14).translate(cx + dx, cy + h / 2, cz + 3), cs, m); b.add(new THREE.ConeGeometry(rr * 1.3, 5, 14).translate(cx + dx, cy + h + 2.5, cz + 3), cr, m); } }
  // trees along the road (behind it), a fence, stones, flowers on both verges
  for (let x = -70; x < 235; x += 7.5 + r() * 4) { const z = -5.6 - r() * 5; prop(b, kit, ["tree_default", "tree_fat", "tree_oak"][Math.floor(r() * 3)], ROAD[0] + x, D0 + y(x, z) - 0.05, ROAD[2] + z, 4.4 + r() * 2.6, r() * 6); }
  for (let k = 0; k < 60; k++) { const x = -80 + r() * 330, z = -16 - r() * 60; prop(b, kit, ["tree_default", "tree_fat", "tree_oak"][k % 3], ROAD[0] + x, D0 + y(x, z) - 0.1, ROAD[2] + z, 5 + r() * 3, r() * 6); }
  const rail = wood();
  for (let x = -60; x < 230; x += 2.2) { const z = -3.0; b.add(new THREE.BoxGeometry(0.13, 1.05, 0.13).translate(x, roadY(x) + 0.5, z), rail, m); for (const h of [0.5, 0.86]) tubeB(b, m, [x, roadY(x) + h, z + 0.08], [x + 2.2, roadY(x + 2.2) + h, z + 0.08], 0.045, 0.045, rail, 8); }
  for (let k = 0; k < 420; k++) { const x = -60 + r() * 290, z = r() < 0.55 ? -2.0 - r() * 0.8 : 1.85 + r() * 1.9; const fy = roadY(x), fh = 0.2 + r() * 0.12; tubeB(b, m, [x, fy, z], [x, fy + fh, z], 0.012, 0.012, leafG(k), 5); for (let j = 0; j < 5; j++) ball(b, m, x + 0.042 * Math.cos((j / 5) * TAU), fy + fh + 0.042 * Math.sin((j / 5) * TAU), z, 0.032, bloom(k), 1, 1, 0.6, 8); ball(b, m, x, fy + fh, z + 0.02, 0.026, lam("flHeart", () => ({ color: "#ffe27a" })), 1, 1, 0.8, 8); for (const q of [-1, 0, 1]) b.add(new THREE.ConeGeometry(0.03, 0.22, 4).rotateZ(-q * 0.4).translate(x + 0.07 + q * 0.05, fy + 0.1, z), leafG(k + 1), m); }
  for (let k = 0; k < 90; k++) { const x = -60 + r() * 290, z = r() < 0.5 ? -1.95 : 1.75 + r() * 0.5; b.add(new THREE.DodecahedronGeometry(0.08 + r() * 0.1, 0).rotateY(r() * 6).translate(x, roadY(x) + 0.05, z), rockM(), m); }
  b.build(root, true);
};

// ---------------- the Benz yard: the house with Karl's window, the workshop ----------------
/** the open window he sleeps at: [x0, x1, y0, y1] */
const KW = [0.15, 1.75, 1.15, 2.75] as const, YZ = -2.2;
const buildYard = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(YARD), r = rng(1886);
  b.add(boxGeo(V(-60, -0.6, -60), V(60, 0, 40), 5), cobbles(), m);
  const hx = 0.6, hw = 7.2, hh = 5.6, col = "#f6dfae", x0 = hx - hw / 2, x1 = hx + hw / 2;
  timbered(b, m, hx, hw, hh, YZ, 6, col, "#b4533a", false);
  // the wall round the window; its only upright seams end behind the middle beam (y 2.8)
  box(b, m, x0, 0, YZ - 0.2, KW[0], 2.8, YZ, plaster(col), 3); box(b, m, KW[1], 0, YZ - 0.2, x1, 2.8, YZ, plaster(col), 3); box(b, m, KW[0], 0, YZ - 0.2, KW[1], KW[2], YZ, plaster(col), 3); box(b, m, x0, 2.8, YZ - 0.2, x1, hh, YZ, plaster(col), 3); box(b, m, KW[0], KW[3], YZ - 0.2, KW[1], 2.8, YZ, plaster(col), 3);
  // the room behind the open window, its frame, sill, pillow, curtains and open casements
  box(b, m, KW[0] - 1, 0, YZ - 2.2, KW[1] + 1, 3.4, YZ - 2.1, lam("bedroom", () => ({ color: "#5c5a86" }))); box(b, m, KW[0] - 0.4, KW[2] - 0.3, YZ - 1.4, KW[1] + 0.4, KW[2] - 0.25, YZ - 0.2, woodD());
  for (const [a, c, d, e] of [[KW[0] - 0.1, KW[0], KW[2] - 0.1, KW[3] + 0.1], [KW[1], KW[1] + 0.1, KW[2] - 0.1, KW[3] + 0.1], [KW[0] - 0.1, KW[1] + 0.1, KW[3], KW[3] + 0.1]] as const) box(b, m, a, d, YZ - 0.2, c, e, YZ + 0.07, trimW());
  box(b, m, KW[0] - 0.18, KW[2] - 0.1, YZ - 0.25, KW[1] + 0.18, KW[2], YZ + 0.24, woodD());
  b.add(new THREE.BoxGeometry(1.0, 0.2, 0.42, 1, 1, 1).translate(0.95, KW[2] + 0.1, YZ + 0.02), trimW(), m); for (const q of [-1, 1]) ball(b, m, 0.95 + q * 0.5, KW[2] + 0.1, YZ + 0.02, 0.1, trimW(), 0.7, 1, 2.1, 14); for (const q of [-0.3, 0, 0.3]) box(b, m, 0.95 + q - 0.035, KW[2] + 0.005, YZ + 0.228, 0.95 + q + 0.035, KW[2] + 0.195, YZ + 0.236, lam("pillowS", () => ({ color: "#7fa6d8" })));
  for (const s of [-1, 1]) { const x = s < 0 ? KW[0] - 0.14 : KW[1] + 0.14; box(b, m, x - 0.5 * (s < 0 ? 1 : 0), KW[2] - 0.05, YZ + 0.08, x + 0.5 * (s > 0 ? 1 : 0), KW[3] + 0.05, YZ + 0.14, lam("shutG", () => ({ color: "#4f8a6a" }))); for (const q of [0.3, 0.75]) box(b, m, x + s * 0.06 - (s < 0 ? 0.38 : 0), KW[2] + q * 1.6 - 0.2, YZ + 0.14, x + s * 0.06 + (s > 0 ? 0.38 : 0), KW[2] + q * 1.6 + 0.12, YZ + 0.16, trimW()); }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) b.add(new THREE.CylinderGeometry(0.06, 0.08, 1.5, 12).translate(s < 0 ? KW[0] + 0.07 + k * 0.1 : KW[1] - 0.07 - k * 0.1, 1.95, YZ - 0.28), lam("curtR", () => ({ color: "#d86a5a" })), m);
  doorAt(b, m, -1.55, YZ, "#3f7a6a"); windowAt(b, m, 3.0, 1.75, 0.95, 1.2, YZ, "#4f8a6a"); flowerBox(b, m, 3.0, 1.1, YZ + 0.08, 1.2, r);
  for (const x of [-1.55, 0.95, 3.0]) { windowAt(b, m, x, 4.15, 0.95, 1.15, YZ, x > 0 && x < 2 ? null : "#4f8a6a"); flowerBox(b, m, x, 3.52, YZ + 0.1, 1.15, r); }
  // the workshop: brick, double doors standing open on a dark inside with a bench
  const bx0 = -9.4, bx1 = -3.6; b.add(boxGeo(V(bx0, 0, YZ - 6), V(bx1, 3.2, YZ - 0.6), 1.2), lam("shopBrick", () => ({ map: rep(brickTex(), 1, 1), color: "#cf8260" })), m);
  b.add(new THREE.BoxGeometry(6.4, 0.2, 4.2).rotateX(0.5).translate(-6.5, 4.0, YZ - 2.3), roofT("#6a6472"), m); box(b, m, -7.9, 0, YZ - 0.62, -5.1, 2.6, YZ - 0.55, lam("shopDark", () => ({ color: "#3a3244" })));
  for (const [x, s] of [[-8.6, -1], [-4.4, 1]] as const) { box(b, m, x - 0.65, 0.05, YZ - 0.5, x + 0.65, 2.6, YZ - 0.4, wood()); beam(b, m, x - 0.6, 0.3, x + 0.6, 2.4, YZ - 0.38, 0.12); void s; }
  barrel(b, m, -3.2, YZ + 0.5); barrel(b, m, -2.6, YZ + 0.35, 0, 0.8); crate(b, m, 4.9, YZ + 0.6, 0, 0.7, 0.2); pot(b, m, -2.45, YZ + 0.9, 0.9, r, 2); pot(b, m, 2.2, YZ + 0.55, 1.0, r); pot(b, m, 3.8, YZ + 0.5, 1.15, r, 3);
  // neighbours' roofs and trees behind
  timbered(b, m, 9.2, 6.2, 5.2, YZ - 1.4, 6, "#e8cfa8", "#a84c38"); windowAt(b, m, 7.9, 1.7, 0.95, 1.2, YZ - 1.4, "#8a4a3a"); windowAt(b, m, 10.4, 3.9, 0.95, 1.1, YZ - 1.4, "#8a4a3a");
  timbered(b, m, -14.5, 6.6, 5.6, YZ - 2.2, 6, "#f0e2c8", "#b4533a"); windowAt(b, m, -13.2, 1.8, 0.95, 1.2, YZ - 2.2, "#3f6f8a");
  for (const [x, z, s] of [[5.6, -9, 7], [-3.4, -11, 8], [13.6, -12, 8], [-10.5, -12, 7]] as const) prop(b, kit, "tree_oak", YARD[0] + x, D0, YARD[2] + z, s, x);
  b.build(root, true);
};

// ---------------- the village: the shoemaker, the pharmacy, the inn round a small square with a pump ----------------
const buildVillage = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(VILL), r = rng(1754), roofs = ["#b4533a", "#a84c38", "#c0603f"], shuts = ["#4f8a6a", "#8a4a3a", "#3f6f8a", "#b8862f"], brassM = lam("brass", () => ({ color: "#d9a441" }));
  b.add(boxGeo(V(-70, -0.6, -60), V(70, 0, 40), 5), cobbles(), m);
  VHOUSES.forEach((h, k) => {
    timbered(b, m, h.x, h.w, h.h, VZ, 6, h.c, roofs[k % 3]); const ws = winsOf(h);
    ws.forEach(([x, y, w, hh], j) => {
      if (j < 2 || h.k === "house" || h.k === "inn") { windowAt(b, m, x, y, w, hh, VZ, shuts[k % 4]); flowerBox(b, m, x, y - hh / 2 - 0.06, VZ + 0.1, w + 0.2, r); return; }
      // a shop window with its goods
      windowAt(b, m, x, y, w, hh, VZ, null);
      for (let q = 0; q < 7; q++) { const gx = x - w * 0.42 + q * w * 0.14, gy = y - hh / 2 + 0.08; if (h.k === "shoe") { const bt = lam("boot" + (q % 3), () => ({ color: ["#8a4a2a", "#4a3e58", "#b8683a"][q % 3] })), d = q % 2 ? 1 : -1; // round laced boots in turned-about pairs, so a row never reads as letters
        b.add(new THREE.CylinderGeometry(0.062, 0.05, 0.19, 14).translate(gx - d * 0.03, gy + 0.145, VZ + 0.17), bt, m); ball(b, m, gx + d * 0.025, gy + 0.055, VZ + 0.17, 0.062, bt, 1.55, 0.85, 0.9, 14); ball(b, m, gx - d * 0.03, gy + 0.235, VZ + 0.17, 0.066, trimW(), 1, 0.35, 1, 12); } else { const hg = 0.2 + 0.12 * (q % 3); b.add(new THREE.CylinderGeometry(0.075, 0.075, hg, 14).translate(gx, gy + hg / 2, VZ + 0.17), lam("jarC" + (q % 4), () => ({ color: JARS[q % 4] })), m); ball(b, m, gx, gy + hg + 0.04, VZ + 0.17, 0.04, brassM, 1, 1, 1, 10); } }
      // a striped awning
      for (let q = 0; q < 8; q++) { const ax = x - w / 2 - 0.1 + ((w + 0.2) * (q + 0.5)) / 8; b.add(new THREE.BoxGeometry((w + 0.2) / 8, 0.05, 0.85).rotateX(0.5).translate(ax, y + hh / 2 + 0.16, VZ + 0.45), q % 2 ? trimW() : lam("awn" + h.k, () => ({ color: h.k === "shoe" ? "#c8584a" : "#3f9a7a" })), m); }
    });
    doorAt(b, m, h.x - h.w * 0.29, VZ, ["#3f7a6a", "#8a4a3a", "#3f5f8a", "#a8622f"][k % 4], 0.95);
  });
  // hanging signs without words: a boot, a mortar with its pestle
  const bracket = (x: number, y: number) => { tubeB(b, m, [x, y, VZ], [x, y, VZ + 1.15], 0.03, 0.03, iron(), 8); tubeB(b, m, [x, y - 0.5, VZ], [x, y, VZ + 0.7], 0.022, 0.022, iron(), 8); for (const z of [0.65, 1.05]) tubeB(b, m, [x, y, VZ + z], [x, y - 0.16, VZ + z], 0.015, 0.015, iron(), 6); };
  const sx = -5.4 + 2.35, px = 6.8 - 2.6; bracket(sx, 3.35); bracket(px, 3.45);
  { const l = lam("signBoot", () => ({ color: "#a8562e" })); box(b, m, sx - 0.07, 2.62, VZ + 0.62, sx + 0.07, 3.2, VZ + 0.86, l); box(b, m, sx - 0.07, 2.62, VZ + 0.62, sx + 0.07, 2.82, VZ + 1.14, l); }
  b.add(new THREE.CylinderGeometry(0.26, 0.17, 0.42, 20).translate(px, 2.9, VZ + 0.85), brassM, m); b.add(new THREE.CylinderGeometry(0.2, 0.22, 0.08, 20).translate(px, 2.68, VZ + 0.85), brassM, m); tubeB(b, m, [px - 0.02, 3.0, VZ + 0.85], [px + 0.24, 3.4, VZ + 0.85], 0.045, 0.06, trimW(), 10);
  // the pump with its stone trough
  { const x = -2.35, z = -0.25, st = lam("troughS", () => ({ map: rep(stoneHD("troughHD", ["#c4bcb0", "#b4aca0", "#d0c8bc", "#a8a094"]), 0.6, 0.6) }));
    box(b, m, x - 0.2, 0, z - 0.2, x + 0.2, 1.5, z + 0.2, lam("pumpG", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#4f8a7a" }))); b.add(new THREE.ConeGeometry(0.34, 0.3, 4).rotateY(Math.PI / 4).translate(x, 1.64, z), iron(), m);
    tubeB(b, m, [x + 0.1, 1.1, z + 0.1], [x + 0.46, 1.04, z + 0.2], 0.05, 0.045, iron(), 10); tubeB(b, m, [x - 0.15, 1.3, z], [x - 0.62, 0.8, z + 0.15], 0.032, 0.032, iron(), 8);
    box(b, m, x + 0.16, 0, z - 0.1, x + 0.84, 0.42, z + 0.5, st); box(b, m, x + 0.24, 0.4, z - 0.02, x + 0.76, 0.43, z + 0.42, lam("troughW", () => ({ color: "#6fbfe0" }))); }
  // street lanterns, barrels, pots, a church tower and hills behind
  for (const x of [-8.4, 3.7, 10.0, 16.4]) { b.add(new THREE.CylinderGeometry(0.05, 0.08, 2.9, 12).translate(x, 1.45, -3.4), iron(), m); b.add(new THREE.BoxGeometry(0.26, 0.36, 0.26).translate(x, 3.05, -3.4), glow("street", "#ffd58a", 1.3), m); b.add(new THREE.ConeGeometry(0.26, 0.2, 4).rotateY(Math.PI / 4).translate(x, 3.33, -3.4), iron(), m); }
  for (const [x, z, s] of [[-8.0, -4.4, 1], [-7.5, -4.2, 0.8], [2.9, -4.4, 1], [15.7, -4.4, 1]] as const) barrel(b, m, x, z, 0, s); for (const [x, k] of [[-3.0, 0], [4.35, 2], [9.4, 3], [10.7, 0], [-9.1, 2]] as const) pot(b, m, x, -4.55, 1.05, r, k);
  b.add(boxGeo(V(-2.2, 0, -26), V(2.2, 15, -22), 3), plaster("#f0e6d4"), m); b.add(new THREE.ConeGeometry(3.4, 9, 4).rotateY(Math.PI / 4).translate(0, 19.5, -24), roofT("#6a6472"), m); b.add(new THREE.CylinderGeometry(1.1, 1.1, 0.12, 30).rotateX(Math.PI / 2).translate(0, 12.4, -21.96), trimW(), m); tubeB(b, m, [0, 12.4, -21.85], [0.68, 12.8, -21.85], 0.07, 0.05, iron(), 8); tubeB(b, m, [0, 12.4, -21.85], [-0.45, 12.67, -21.85], 0.08, 0.06, iron(), 8); // ten past ten, with hour marks: never an L
  for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; tubeB(b, m, [Math.cos(a) * 0.86, 12.4 + Math.sin(a) * 0.86, -21.86], [Math.cos(a) * 1.0, 12.4 + Math.sin(a) * 1.0, -21.86], 0.04, 0.04, iron(), 6); }
  for (let k = 0; k < 14; k++) prop(b, kit, ["tree_default", "tree_oak"][k % 2], VILL[0] - 40 + k * 6 + r() * 3, D0, VILL[2] - 16 - r() * 8, 7 + r() * 3, r() * 6);
  for (const [x, w, h] of [[-90, 110, 26], [70, 130, 32]] as const) b.add(new THREE.SphereGeometry(1, 40, 16).scale(w, h, 50).translate(x, -4, -150), hillG("#86a866"), m);
  b.build(root, true);
  for (const x of [-8.4, 3.7, 10.0, 16.4]) glowPlane(root, [VILL[0] + x, VILL[1] + 0.02, VILL[2] - 2.8], 4.4, 3.6, true, 0.22);
};

// ---------------- the rooms: the family's parlour, the pharmacy ----------------
const JARS = ["#4f9ac4", "#e8b84a", "#c8584a", "#6aa86a"];
const buildRooms = (root: THREE.Object3D) => {
  buildRoom(root, HOME, "home", "#e8b878", "rgba(255,255,255,0.15)", false, ROOM_H, "parquet", false, { desk: false, bench: false, hang: false, wains: "#9a5e3e" });
  buildRoom(root, SHOP, "pharm", "#a8ccb4", "rgba(255,255,255,0.14)", false, ROOM_H, "marble", false, { desk: false, bench: false, hang: true, plain: true, wains: "#8a5a3e" });
  const b = new Batch(), m = at(HOME), p = at(SHOP), r = rng(1849), top = lam("benchTop", () => ({ map: rep(planksHD(), 0.6, 0.3), color: "#a8784e" })), oak = lam("deskOak", () => ({ map: rep(planksHD(), 0.4, 0.4), color: "#b5804e" })), brassM = lam("brass", () => ({ color: "#d9a441" }));
  // the parlour: a table with a cloth, a lamp, a dresser with plates, a tiled stove, a family picture without faces to read
  b.add(new THREE.CylinderGeometry(0.78, 0.78, 0.05, 40).translate(0, 0.76, -0.45), top, m); b.add(new THREE.CylinderGeometry(0.8, 0.86, 0.28, 40, 1, true).translate(0, 0.65, -0.45), lam("cloth", () => ({ color: "#f6efe0", side: THREE.DoubleSide })), m); b.add(new THREE.CylinderGeometry(0.79, 0.79, 0.02, 40).translate(0, 0.795, -0.45), lam("clothT", () => ({ color: "#f6efe0" })), m); b.add(new THREE.CylinderGeometry(0.07, 0.1, 0.72, 16).translate(0, 0.36, -0.45), oak, m); b.add(new THREE.CylinderGeometry(0.4, 0.45, 0.07, 24).translate(0, 0.035, -0.45), oak, m);
  b.add(new THREE.CylinderGeometry(0.09, 0.12, 0.12, 18).translate(-0.56, 0.86, -0.5), brassM, m); b.add(new THREE.CylinderGeometry(0.06, 0.075, 0.16, 18).translate(-0.56, 0.99, -0.5), glow("oilLamp", "#ffd08a", 1.5), m); b.add(new THREE.CylinderGeometry(0.07, 0.15, 0.13, 20).translate(-0.56, 1.13, -0.5), lam("lampSh", () => ({ color: "#4f9a7a" })), m);
  box(b, m, -2.9, 0, -3.5, -1.3, 1.0, -3.0, oak); for (const y of [1.45, 1.95]) { box(b, m, -2.85, y, -3.55, -1.35, y + 0.04, -3.25, oak); for (let k = 0; k < 5; k++) b.add(new THREE.CylinderGeometry(0.14, 0.14, 0.025, 24).rotateX(Math.PI / 2 - 0.15).translate(-2.65 + k * 0.28, y + 0.19, -3.46), k % 2 ? trimW() : lam("plateB", () => ({ color: "#7fb0d4" })), m); }
  box(b, m, -0.62, 1.5, -3.58, 0.78, 2.45, -3.52, lam("frameGold", () => ({ color: "#c9983a" }))); box(b, m, -0.52, 1.6, -3.52, 0.68, 2.35, -3.5, lam("picSky", () => ({ color: "#bcd8e4" }))); for (const [x, w2, h2, c] of [[-0.2, 0.6, 0.3, "#8fae64"], [0.35, 0.6, 0.4, "#7fa062"]] as const) b.add(new THREE.CircleGeometry(1, 30, 0, Math.PI).scale(w2 * 0.55, h2, 1).translate(x, 1.6, -3.49), hillG(c), m);
  b.add(new THREE.CylinderGeometry(1.6, 1.6, 0.02, 48).translate(0, 0.01, -0.3), lam("rugR", () => ({ color: "#a8484a" })), m); b.add(new THREE.CylinderGeometry(1.3, 1.3, 0.024, 48).translate(0, 0.012, -0.3), lam("rugC", () => ({ color: "#e8c890" })), m);
  // the pharmacy: a long counter, walls of jars and small drawers, scales, a mortar
  box(b, p, -2.4, 0, -1.15, 2.4, 0.9, -0.7, oak); box(b, p, -2.5, 0.9, -1.22, 2.5, 0.97, -0.62, trimW()); for (let k = 0; k < 8; k++) { box(b, p, -2.25 + k * 0.6, 0.14, -0.7, -1.75 + k * 0.6, 0.78, -0.675, top); ball(b, p, -2.0 + k * 0.6, 0.48, -0.66, 0.035, brassM, 1, 1, 1, 10); }
  for (const y of [1.15, 1.62, 2.09, 2.56]) {
    box(b, p, -3.5, y - 0.05, -3.58, 1.2, y, -3.2, oak);
    for (let x = -3.38; x < 1.1; x += 0.21) { const h = 0.2 + 0.1 * r(), k = Math.floor(r() * 4), w = 0.07 + r() * 0.02; b.add(new THREE.CylinderGeometry(w, w, h, 16).translate(x, y + h / 2, -3.36), lam("jarC" + k, () => ({ color: JARS[k] })), p); b.add(new THREE.CylinderGeometry(w * 0.6, w * 0.75, 0.05, 14).translate(x, y + h + 0.025, -3.36), trimW(), p); if (k % 2) b.add(new THREE.BoxGeometry(w * 1.3, 0.08, 0.02).translate(x, y + h * 0.5, -3.36 + w), trimW(), p); }
  }
  for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { box(b, p, -3.45 + i * 0.39, 0.34 + j * 0.36, -3.3, -3.1 + i * 0.39, 0.64 + j * 0.36, -3.18, top); ball(b, p, -3.27 + i * 0.39, 0.49 + j * 0.36, -3.16, 0.028, brassM, 1, 1, 1, 8); }
  tubeB(b, p, [-1.0, 0.97, -0.95], [-1.0, 1.42, -0.95], 0.022, 0.018, brassM, 10); tubeB(b, p, [-1.26, 1.4, -0.95], [-0.74, 1.4, -0.95], 0.016, 0.016, brassM, 8); for (const s of [-1, 1]) { tubeB(b, p, [-1 + s * 0.26, 1.4, -0.95], [-1 + s * 0.26, 1.14, -0.95], 0.007, 0.007, brassM, 6); b.add(new THREE.CylinderGeometry(0.13, 0.08, 0.035, 20).translate(-1 + s * 0.26, 1.13, -0.95), brassM, p); }
  b.add(new THREE.CylinderGeometry(0.13, 0.085, 0.2, 20).translate(1.02, 1.07, -0.92), trimW(), p); tubeB(b, p, [1.02, 1.1, -0.92], [1.14, 1.36, -0.92], 0.028, 0.02, trimW(), 10);
  for (const x of [0.78, 1.3, 1.46]) b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.24, 16).translate(x, 1.09, -0.98), lam("jarC" + (x > 1.4 ? 0 : 2), () => ({ color: JARS[2] })), p);
  b.build(root, false);
  glowPlane(root, [HOME[0] - 0.56, HOME[1] + 0.81, HOME[2] - 0.45], 1.3, 1.0, true, 0.6);
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), I = new THREE.Matrix4(), g = new THREE.Group(), r = rng(name.length * 7 + 3);
  if (name === "pots") { pot(b, I, 0, 0, 1.25, r); pot(b, I, 0.42, -0.12, 0.95, r, 2); }
  else if (name === "flowers") { for (let k = 0; k < 22; k++) { const x = (r() - 0.5) * 0.8, z = (r() - 0.5) * 0.4, h = 0.3 + r() * 0.45; tubeB(b, I, [x * 0.7, 0, z], [x, h, z], 0.012, 0.01, leafG(k), 6); if (k % 2) { for (let j = 0; j < 5; j++) ball(b, I, x + 0.045 * Math.cos((j / 5) * TAU), h + 0.045 * Math.sin((j / 5) * TAU), z, 0.032, bloom(k > 11 ? 3 : 0), 1, 1, 0.6, 10); ball(b, I, x, h, z + 0.02, 0.028, bloom(2), 1, 1, 0.7, 10); } else b.add(new THREE.ConeGeometry(0.035, h * 0.9, 5).translate(x, h * 0.45, z), leafG(k + 1), I); } }
  else if (name === "barrel") { barrel(b, I, 0, 0); for (const [x, z] of [[-0.1, 0], [0.12, 0.05], [0, -0.12]] as const) b.add(new THREE.BoxGeometry(0.34, 0.03, 0.2).rotateY(x * 6).translate(x, 0.84 + z * 0.2 + 0.02, z), lam("hideM" + (x > 0 ? 1 : 0), () => ({ color: x > 0 ? "#a8582e" : "#8a4426" })), I); }
  else return null;
  b.build(g, false);
  g.scale.setScalar(s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};

// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, kit: Kit, _rays: Ray[]) => { buildRoad(root, kit); buildYard(root, kit); buildVillage(root, kit); buildRooms(root); };
/** chimney smoke columns: [top, puffs] */
export const SMOKE: [V3, number][] = [];

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(id: number, p: PropPose) { this.hero.update(id, p); }
}
void sstep; void turf; void facet;
void disc;
