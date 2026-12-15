// The sets of "The Lighthouse That Outlived Its Rock", our own storybook Devon: the Eddystone reef in the open sea, a hill
// with a dry stone wall (its great oak is posed in hero.ts), the stone yard by the water, a harbour quay, a beach with a
// windbreak, the green Hoe with its plinth over the sea, Smeaton's study and a play room. No words anywhere.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, tri, Kit, Ray, prop } from "../../engine/build";
import { ctex, rng, planksHD, rep, jit, cobbleHD, grassHD, stoneHD, roofHD } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { D0, ROCK, ROCK_Y, ROCK2, OAK, YARD, QUAY, HOE, BEACH, STUDY, PLAY, ROOM_H, PropPose, V3 } from "./story";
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
const rockTex = () => ctex("rockDab", 512, 512, (g, r) => {
  g.fillStyle = "#f2ebe8"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 130; i++) { g.fillStyle = r() < 0.6 ? "rgba(90,70,90,0.14)" : "rgba(255,255,255,0.4)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 14 + r() * 46, 4 + r() * 9, -0.3, 0, TAU); g.fill(); }
});
const rockM = () => lam("rockSet", () => ({ map: rockTex(), color: "#94858c" }));
const weedM = () => lam("rockWeed", () => ({ map: rockTex(), color: "#5f7a5a" }));
const flatSeaTex = () => ctex("flatSea", 1024, 1024, (c, r) => {
  c.fillStyle = "#dfeef2"; c.fillRect(0, 0, 1024, 1024); c.lineCap = "round";
  for (let i = 0; i < 190; i++) { const x = r() * 1024, y = r() * 1024, w = 24 + r() * 90; c.strokeStyle = r() < 0.4 ? "rgba(255,255,255,0.9)" : "rgba(70,130,160,0.35)"; c.lineWidth = 2 + r() * 5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 10, x + w, y); c.stroke(); }
});
const flatSea = () => lam("flatSeaM", () => ({ map: rep(flatSeaTex(), 60, 60), color: "#3a93b4" }));
const turf = () => lam("turfM", () => ({ map: rep(grassHD(), 70, 70), color: "#a2c070" }));
const trimW = () => lam("trimW", () => ({ color: "#f4efe4" }));
const ashlar = () => lam("ashlarM", () => ({ map: rep(stoneHD("quayHD", ["#d8ccb8", "#cabda8", "#e2d7c4", "#bfb19b"]), 10, 10) }));
const cutStone = (k: number) => lam("cutStone" + (k % 4), () => ({ color: ["#ecd9b2", "#d8bd92", "#f3e6c8", "#c9ab84"][k % 4] }));
const hillG = (c: string) => lam("hillG" + c, () => ({ color: c }));

// ---------------- the reef: the tower's rock, the next rock, low teeth around them ----------------
const reefRock = (b: Batch, o: V3, top: number, R: number, seed: number) => {
  const r = rng(seed), m = new THREE.Matrix4().setPosition(o[0], 0, o[2]), g = new THREE.CylinderGeometry(R * 0.86, R * 1.2, top + 3.4, 13, 3), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) < top / 2 + 1.6) { const k = 1 + 0.12 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 5 + p.getY(i) * 2 + seed); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  b.add(facet(g).translate(0, (top - 3.4) / 2, 0), rockM(), m);
  for (let k = 0; k < 15; k++) { // shoulders and weed round the foot
    const a = (k / 15) * TAU + r() * 0.3, d = R * (0.98 + r() * 0.2), s = 0.7 + r() * 0.8;
    b.add(new THREE.DodecahedronGeometry(s, 0).rotateY(r() * 6).scale(1.25, 0.75 + r() * 0.35, 1).translate(Math.cos(a) * d, top * 0.34 - 0.2 + r() * 0.3, Math.sin(a) * d * 0.95), k % 4 === 1 ? weedM() : rockM(), m);
  }
};
const buildReef = (root: THREE.Object3D) => {
  const b = new Batch(), I = new THREE.Matrix4(), r = rng(1759);
  reefRock(b, ROCK, ROCK_Y, 5.6, 3); reefRock(b, ROCK2, 1.2, 5.0, 8);
  for (const [x, z, s] of [[-9.5, 3.4, 1.5], [-12.5, 6.2, 1.0], [-7.6, 6.8, 0.8], [8.4, 6.6, 1.2], [12.5, 3.0, 1.0], [-16, -6, 1.8], [-11, -12, 1.5], [20, -4, 1.6], [2, -19, 2.0]] as const)
    for (let k = 0; k < 4; k++) b.add(new THREE.DodecahedronGeometry(s * (0.6 + r() * 0.5), 0).rotateY(r() * 6).scale(1.1, 1.0 + r() * 0.5, 1).translate(x + (r() - 0.5) * s * 1.8, -0.1 + r() * 0.3, z + (r() - 0.5) * s * 1.4), k === 2 ? weedM() : rockM(), I);
  // the far coast: a low blue-green line
  for (const [x, w, h] of [[-260, 190, 16], [40, 240, 20], [330, 180, 15]] as const) b.add(new THREE.SphereGeometry(1, 32, 12).scale(w, h, 40).translate(x, -4, -620), lam("farCoast", () => ({ color: "#7f9c86" })), I);
  b.build(root, true);
};

// ---------------- the oak's hill ----------------
const buildOak = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(OAK), r = rng(586);
  disc(b, m, 300, turf(), 0);
  for (const [x, z, w, h, c] of [[-70, -110, 90, 18, "#8fae64"], [60, -130, 110, 24, "#7fa062"], [150, -90, 80, 16, "#93ae68"]] as const) b.add(new THREE.SphereGeometry(1, 32, 12).scale(w, h, 40).translate(x, -3, z), hillG(c), m);
  for (let k = 0; k < 46; k++) ball(b, m, -30 + k * 1.3, 0.2, -13 + r() * 0.3, 0.36 + r() * 0.16, lam("wallStone" + (k % 3), () => ({ color: ["#b5aea2", "#a39c92", "#c4bdb0"][k % 3] })), 1.5, 0.8, 1, 10);
  for (let k = 0; k < 16; k++) prop(b, kit, ["tree_default", "tree_fat", "tree_oak"][k % 3], OAK[0] - 46 + k * 6 + r() * 3, D0, OAK[2] - 30 - r() * 16, 5 + r() * 3, r() * 6);
  for (let k = 0; k < 60; k++) ball(b, m, -9 + r() * 18, 0.1, 2 + r() * 13, 0.07, lam("meadow" + (k % 3), () => ({ color: ["#fff6da", "#f2c84a", "#d8708a"][k % 3] })), 1, 1, 1, 8);
  for (let k = 0; k < 40; k++) b.add(new THREE.ConeGeometry(0.07, 0.42, 5).translate(-9 + r() * 18, 0.18, 1 + r() * 14), lam("tuft", () => ({ color: "#7f9c4c" })), m);
  b.build(root, true);
};

// ---------------- the stone yard by the water ----------------
const shed = (b: Batch, m: THREE.Matrix4, w: number, d: number, h: number, wall: THREE.Material, rf: THREE.Material) => {
  b.add(boxGeo(V(-w / 2, 0, -d / 2), V(w / 2, h, d / 2), 2), wall, m);
  for (const s of [-1, 1]) {
    const x = (s * w) / 2, rise = d * 0.4, an = Math.atan2(rise, d / 2), L = Math.hypot(d / 2 + 0.5, rise * (1 + 1 / d));
    b.add(s > 0 ? tri(V(x, h, d / 2), V(x, h, -d / 2), V(x, h + rise, 0)) : tri(V(x, h, -d / 2), V(x, h, d / 2), V(x, h + rise, 0)), wall, m);
    b.add(new THREE.BoxGeometry(w + 0.8, 0.2, L + 0.1).rotateX(s * an).translate(0, h + rise / 2 - 0.08, s * (d / 4 + 0.2)), rf, m);
  }
  b.add(new THREE.BoxGeometry(1.5, 2.3, 0.1).translate(0, 1.15, d / 2 + 0.03), woodD(), m);
  for (const x of [-w * 0.32, w * 0.32]) { b.add(new THREE.BoxGeometry(1.1, 1.0, 0.1).translate(x, h * 0.55, d / 2 + 0.03), trimW(), m); b.add(new THREE.BoxGeometry(0.9, 0.8, 0.12).translate(x, h * 0.55, d / 2 + 0.04), pane(), m); }
};
const placed = (o: V3, x: number, z: number, yaw: number) => at([o[0] + x, o[1], o[2] + z]).multiply(new THREE.Matrix4().makeRotationY(yaw));
const buildYard = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(YARD), r = rng(709), dust = lam("yardDust", () => ({ map: rep(cobbleHD(), 1, 1), color: "#e2cfa6" }));
  b.add(boxGeo(V(-60, -2, -13), V(60, 0, 40), 6), dust, m); b.add(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2).translate(0, -1.1, -460), flatSea(), m);
  const lime = lam("limeWall", () => ({ map: rep(stoneHD("limeHD", ["#f0e6d2", "#e6dac4", "#f6eedd", "#dccfb8"]), 1, 1) })), rf = lam("slateRoof", () => ({ map: roofHD("#5c6472", true) }));
  shed(b, placed(YARD, -6.6, -8, 0.2), 7, 5, 3.1, lime, rf); shed(b, placed(YARD, 8.6, -9, -0.25), 8, 5, 3.3, lam("brickWall", () => ({ map: rep(brickTex(), 1, 1), color: "#c07a58" })), rf);
  // the trestle the two big stones sit on
  box(b, m, -1.25, 0.74, -0.3, 1.45, 0.82, 0.6, wood()); for (const x of [-1.05, 1.25]) for (const z of [-0.2, 0.5]) tubeB(b, m, [x + (x > 0 ? 0.14 : -0.14), 0, z], [x, 0.76, z], 0.05, 0.05, woodD(), 8);
  // finished stones in rows, rough blocks, chips on the ground, a timber hoist
  for (let k = 0; k < 13; k++) { const x = -5.2 + (k % 7) * 1.7, z = -3.4 - (k > 6 ? 1.6 : 0); if (Math.abs(x) < 0.4) continue; b.add(new THREE.BoxGeometry(1.15, 0.62, 0.8).rotateY((r() - 0.5) * 0.2).translate(x, 0.31, z), cutStone(k), m); if (k % 3 === 0) b.add(new THREE.BoxGeometry(1.0, 0.55, 0.75).translate(x, 0.9, z), cutStone(k + 1), m); }
  for (let k = 0; k < 46; k++) b.add(new THREE.DodecahedronGeometry(0.04 + r() * 0.07, 0).translate(-2.6 + r() * 5.2, 0.03, -0.8 + r() * 3), cutStone(k), m);
  for (const s of [-1, 1]) tubeB(b, m, [3.4 + s * 1.2, 0, -5], [3.4, 5.6, -5.6], 0.11, 0.08, woodD(), 8);
  tubeB(b, m, [3.4, 5.5, -5.6], [3.4, 2.3, -5.2], 0.025, 0.025, lam("ropeS", () => ({ color: "#d8b888" })), 6); b.add(new THREE.BoxGeometry(1.0, 0.7, 0.8).translate(3.4, 1.9, -5.2), cutStone(2), m);
  barrel(b, m, -3.1, -1.2); barrel(b, m, -3.7, -0.7, 0, 0.9);
  b.build(root, true);
};

// ---------------- the quay ----------------
const buildQuay = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(QUAY), r = rng(859), post = lam("bollard", () => ({ color: "#3c4254" })), rope = lam("ropeS", () => ({ color: "#d8b888" }));
  b.add(boxGeo(V(-60, -4, -4.2), V(60, 0, 40), 24), ashlar(), m); box(b, m, -60, -0.02, -4.5, 60, 0.16, -4.0, lam("quayEdge", () => ({ color: "#e6dac2" })));
  b.add(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2).translate(0, -1.0, -454), flatSea(), m);
  for (const x of [-6.2, -2.4, 2.9, 6.8]) { b.add(new THREE.CylinderGeometry(0.17, 0.22, 0.6, 16).translate(x, 0.3, -3.5), post, m); ball(b, m, x, 0.64, -3.5, 0.24, post, 1, 0.6, 1); }
  for (const [x, z, s] of [[-3.3, -2.2, 1.1], [-3.9, -1.5, 1], [-3.0, -1.4, 0.9], [4.2, -2.4, 1.1]] as const) barrel(b, m, x, z, 0, s);
  crate(b, m, 3.4, -1.7, 0, 0.8, 0.2); crate(b, m, 4.2, -1.3, 0, 0.7, -0.3); crate(b, m, 3.4, -1.7, 0.8, 0.6, 0.5);
  for (const y of [0.06, 0.17]) b.add(new THREE.TorusGeometry(0.34 - y * 0.4, 0.06, 8, 24).rotateX(Math.PI / 2).translate(-1.6, y, -2.9), rope, m);
  // the headland across the harbour with a row of painted houses
  b.add(new THREE.SphereGeometry(1, 32, 12).scale(120, 20, 40).translate(-30, -4, -120), hillG("#8fae64"), m);
  for (let k = 0; k < 12; k++) {
    const x = -52 + k * 8.6, h = 6 + r() * 3;
    b.add(boxGeo(V(x, 0, -78), V(x + 6.6, h, -72)), lam("harb" + (k % 5), () => ({ color: ["#f0dcae", "#d88a6a", "#a8c4d0", "#f4ede0", "#c8a05a"][k % 5] })), m);
    b.add(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).scale(7.2, 2.8, 6.6).translate(x + 3.3, h + 1.4, -75), lam("harbRoof", () => ({ color: "#6a6472" })), m);
    for (const q of [1.6, 4.4]) b.add(new THREE.BoxGeometry(1.1, 1.5, 0.1).translate(x + q + 0.3, h * 0.6, -71.95), pane(), m);
  }
  b.add(boxGeo(V(-60, -3, -79), V(60, 0.1, -71), 24), ashlar(), m);
  b.build(root, true);
};

// ---------------- the beach ----------------
const sandTex = () => ctex("sandT", 512, 512, (g, q) => {
  g.fillStyle = "#f8f0dc"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = q() < 0.5 ? "rgba(180,140,90,0.22)" : "rgba(255,255,255,0.5)"; g.beginPath(); g.ellipse(q() * 512, q() * 512, 3 + q() * 22, 2 + q() * 3, 0, 0, TAU); g.fill(); }
});
const buildBeach = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(BEACH), r = rng(1210), sand = lam("sandM", () => ({ map: rep(sandTex(), 40, 40), color: "#f0d292" })), sandC = lam("sandC", () => ({ color: "#e6c684" }));
  b.add(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2).translate(0, -0.12, 0), flatSea(), m);
  b.add(new THREE.CylinderGeometry(150, 151, 0.4, 96).translate(147.6, -0.2, 22), sand, m);
  b.add(new THREE.SphereGeometry(1, 32, 12).scale(60, 17, 26).translate(62, -2, -70), hillG("#8fae64"), m); b.add(new THREE.SphereGeometry(1, 24, 10).scale(40, 10, 16).translate(30, -2, -56), lam("cliffC", () => ({ color: "#e2c49a" })), m);
  for (let k = 0; k < 26; k++) { const x = -1.2 + r() * 6, z = -3 + r() * 6; if (Math.abs(x) < 1 && Math.abs(z) < 1) continue; ball(b, m, x, 0.02, z, 0.05 + r() * 0.06, lam("peb" + (k % 3), () => ({ color: ["#b8a8a0", "#e8dcd0", "#d89a7a"][k % 3] })), 1.3, 0.6, 1, 10); }
  // a striped windbreak and a sandcastle
  for (let k = 0; k < 6; k++) b.add(new THREE.BoxGeometry(0.5, 1.1, 0.04).translate(2.0 + k * 0.5, 0.6, -2.4), lam(k % 2 ? "brkR" : "brkW", () => ({ color: k % 2 ? "#d8503c" : "#f6f0de" })), m);
  for (const k of [0, 2, 4, 6]) tubeB(b, m, [1.75 + k * 0.5, 0, -2.36], [1.75 + k * 0.5, 1.35, -2.36], 0.03, 0.03, woodD(), 8);
  for (const [x, z, h] of [[2.4, 0.0, 0.4], [2.75, 0.2, 0.34], [2.6, -0.3, 0.55]] as const) { b.add(new THREE.CylinderGeometry(0.15, 0.19, h, 14).translate(x, h / 2, z), sandC, m); b.add(new THREE.ConeGeometry(0.16, 0.2, 14).translate(x, h + 0.1, z), sandC, m); }
  b.build(root, true);
};

// ---------------- the Hoe: a green headland over the sea ----------------
const buildHoe = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(HOE), r = rng(1884), path = lam("hoePath", () => ({ color: "#e6d8bc" }));
  b.add(boxGeo(V(-120, -8, -22), V(120, 0, 60), 240), turf(), m); b.add(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2).translate(0, -6, -720), flatSea(), m);
  for (const [x, w, h] of [[-160, 120, 20], [190, 130, 24]] as const) b.add(new THREE.SphereGeometry(1, 32, 12).scale(w, h, 40).translate(x, -8, -260), lam("farCoast", () => ({ color: "#7f9c86" })), m);
  b.add(new THREE.CylinderGeometry(2.6, 3.0, 1.15, 40).translate(0, 0.575, 0), lam("hoePlinth", () => ({ map: rep(stoneHD("plinHD", ["#b8c0c6", "#aab2ba", "#c6ccd2", "#9ea8b0"]), 3, 0.5) })), m);
  b.add(new THREE.RingGeometry(3.4, 5.4, 64).rotateX(-Math.PI / 2).translate(0, 0.02, 0), path, m); b.add(new THREE.PlaneGeometry(2.2, 30).rotateX(-Math.PI / 2).translate(0, 0.018, 19), path, m);
  for (let x = -60; x <= 60; x += 2.4) b.add(new THREE.CylinderGeometry(0.04, 0.05, 1.0, 8).translate(x, 0.5, -18), trimW(), m);
  for (const y of [0.55, 0.95]) b.add(new THREE.BoxGeometry(122, 0.05, 0.05).translate(0, y, -18), trimW(), m);
  for (const [x, z] of [[-7.5, -5], [7.8, -6]] as const) { b.add(new THREE.CylinderGeometry(0.05, 0.09, 3.6, 10).translate(x, 1.8, z), iron(), m); ball(b, m, x, 3.75, z, 0.24, lam("globeW", () => ({ color: "#fff4da" }))); }
  for (let k = 0; k < 70; k++) { const a = r() * TAU, d = 6 + r() * 1.4; ball(b, m, Math.cos(a) * d, 0.12, Math.sin(a) * d, 0.1, lam("bed" + (k % 3), () => ({ color: ["#e2453c", "#f2c230", "#f4f1ea"][k % 3] })), 1, 1, 1, 8); }
  b.build(root, true);
};

// ---------------- the rooms ----------------
const planTex = () => ctex("planT", 512, 320, (g) => { // the tower drawn in brown ink beside an oak, on cream paper
  g.fillStyle = "#f8efd6"; g.fillRect(0, 0, 512, 320); g.strokeStyle = "#6a4a3a"; g.lineWidth = 7; g.lineJoin = g.lineCap = "round";
  g.beginPath(); g.moveTo(290, 290); g.quadraticCurveTo(345, 220, 348, 70); g.lineTo(402, 70); g.quadraticCurveTo(405, 220, 460, 290); g.closePath(); g.stroke(); g.strokeRect(356, 34, 38, 36);
  g.beginPath(); g.moveTo(70, 290); g.quadraticCurveTo(125, 240, 120, 160); g.moveTo(230, 290); g.quadraticCurveTo(175, 240, 180, 160); g.stroke(); g.beginPath(); g.arc(150, 100, 70, 0, TAU); g.stroke();
});
const TOYS = ["#e2604a", "#3f8fb8", "#f2c24a", "#5fa860", "#d88a3c", "#8a6ab0"];
const toyM = (k: number) => lam("toyS" + (k % 6), () => ({ color: TOYS[k % 6] }));
const BOOKS = ["#a8483a", "#3f6f8a", "#d9a441", "#5a7a4a", "#7a5a8a"];
const buildRooms = (root: THREE.Object3D) => {
  buildRoom(root, STUDY, "study", "#8fc0b0", "rgba(255,255,255,0.12)", false, ROOM_H, "parquet", false, { desk: false, bench: false, hang: false, wains: "#a8744c" });
  buildRoom(root, PLAY, "play", "#f4cf86", "rgba(255,255,255,0.16)", false, ROOM_H, "parquet", false, { desk: false, bench: false, hang: false, plain: true, wains: "#7fa6a0" });
  const b = new Batch(), m = at(STUDY), p = at(PLAY), r = rng(1756), top = lam("benchTop", () => ({ map: rep(planksHD(), 0.6, 0.3), color: "#a8784e" })), oak = lam("deskOak", () => ({ map: rep(planksHD(), 0.4, 0.4), color: "#b5804e" })), brassM = lam("brass", () => ({ color: "#d9a441" }));
  // the desk: plans, an inkwell with a quill, a candle, rolled drawings
  box(b, m, -1.0, 0.72, -0.62, 1.0, 0.8, 0.12, top); box(b, m, -0.98, 0, -0.6, -0.6, 0.72, 0.08, oak); box(b, m, 0.6, 0, -0.6, 0.98, 0.72, 0.08, oak); box(b, m, -0.62, 0.15, 0.02, 0.62, 0.72, 0.08, oak);
  b.add(new THREE.PlaneGeometry(0.8, 0.5).rotateX(-Math.PI / 2).translate(-0.05, 0.806, -0.22), lam("planM", () => ({ map: planTex() })), m);
  b.add(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 14).translate(0.55, 0.84, -0.3), lam("inkwell", () => ({ color: "#2a2a3a" })), m); b.add(new THREE.ConeGeometry(0.035, 0.36, 8).rotateZ(-0.4).translate(0.62, 1.03, -0.3), trimW(), m);
  b.add(new THREE.CylinderGeometry(0.1, 0.11, 0.025, 18).translate(-0.78, 0.815, -0.2), brassM, m); b.add(new THREE.CylinderGeometry(0.035, 0.04, 0.24, 12).translate(-0.78, 0.94, -0.2), trimW(), m); ball(b, m, -0.78, 1.11, -0.2, 0.035, glow("candle", "#ffd27a", 3.0), 0.8, 1.6, 0.8, 10);
  for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.62, 12).rotateZ(Math.PI / 2).rotateY(0.15 * k).translate(0.6, 0.84 + (k > 1 ? 0.06 : 0), -0.5 + (k % 2) * 0.08), lam("rollP", () => ({ color: "#f4e8c8" })), m);
  // book shelves on the back wall, a framed picture of the reef
  for (const y of [1.3, 1.85, 2.4]) {
    box(b, m, -3.3, y - 0.05, -3.58, -1.0, y, -3.25, woodD());
    for (let x = -3.2; x < -1.15; x += 0.1 + r() * 0.03) { const h = 0.3 + r() * 0.12, c = Math.floor(r() * 5); b.add(new THREE.BoxGeometry(0.085, h, 0.24).translate(x, y + h / 2, -3.42), lam("bk" + c, () => ({ color: BOOKS[c] })), m); }
  }
  box(b, m, -0.7, 1.35, -3.58, 1.0, 2.5, -3.52, lam("frameGold", () => ({ color: "#c9983a" }))); box(b, m, -0.6, 1.45, -3.52, 0.9, 2.4, -3.5, lam("seaPic", () => ({ color: "#5a9ab4" })));
  for (const [x, s] of [[-0.2, 0.16], [0.15, 0.24], [0.5, 0.14]] as const) b.add(new THREE.ConeGeometry(s, s * 1.8, 4).scale(1, 1, 0.1).translate(x, 1.5 + s * 0.8, -3.48), lam("picRock", () => ({ color: "#5a4c5c" })), m);
  // the play room: a low table for the jigsaw, shelves of toys, a rug
  box(b, p, -1.2, 0.7, -1.1, 1.2, 0.76, -0.15, top); for (const x of [-1.1, 1.1]) for (const z of [-1.0, -0.25]) box(b, p, x - 0.04, 0, z - 0.04, x + 0.04, 0.7, z + 0.04, oak);
  b.add(new THREE.CylinderGeometry(1.7, 1.7, 0.02, 48).translate(0, 0.01, 0.6), lam("rugR", () => ({ color: "#c8584a" })), p); b.add(new THREE.CylinderGeometry(1.4, 1.4, 0.024, 48).translate(0, 0.012, 0.6), lam("rugC", () => ({ color: "#f2dcae" })), p);
  for (const y of [1.5, 2.1]) box(b, p, -3.2, y - 0.05, -3.58, 0.9, y, -3.2, woodD());
  for (let k = 0; k < 6; k++) {
    const x = -2.8 + k * 0.65;
    if (k % 3 === 0) ball(b, p, x, 1.67, -3.38, 0.17, toyM(k)); else if (k % 3 === 1) b.add(new THREE.BoxGeometry(0.3, 0.3, 0.25).translate(x, 1.65, -3.38), toyM(k), p); else b.add(new THREE.ConeGeometry(0.17, 0.36, 16).translate(x, 1.68, -3.38), toyM(k), p);
    b.add(new THREE.BoxGeometry(0.34, 0.22 + 0.05 * (k % 3), 0.25).translate(x + 0.1, 2.23, -3.38), toyM(k + 2), p);
  }
  for (let k = 0; k < 4; k++) b.add(new THREE.BoxGeometry(0.2, 0.2, 0.2).rotateY(k).translate(-0.98 + (k % 2) * 0.22, 0.86 + Math.floor(k / 2) * 0.2, -0.42), toyM(k), p);
  b.build(root, false);
  glowPlane(root, [STUDY[0] - 0.7, STUDY[1] + 0.812, STUDY[2] - 0.2], 1.1, 0.8, true, 0.7);
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), I = new THREE.Matrix4(), g = new THREE.Group();
  if (name === "tools") { // a rough block with a mallet and a chisel on it
    b.add(new THREE.BoxGeometry(0.8, 0.5, 0.55).translate(0, 0.25, 0), cutStone(1), I); b.add(new THREE.CylinderGeometry(0.1, 0.12, 0.2, 14).rotateZ(Math.PI / 2).translate(-0.1, 0.61, 0.05), wood(), I);
    tubeB(b, I, [0.0, 0.6, 0.05], [0.34, 0.56, 0.1], 0.026, 0.026, woodD(), 8); tubeB(b, I, [-0.3, 0.53, 0.2], [0.1, 0.53, 0.24], 0.024, 0.024, iron(), 8);
  } else if (name === "barrel") {
    barrel(b, I, 0, 0); b.add(new THREE.TorusGeometry(0.2, 0.045, 8, 24).rotateX(Math.PI / 2).translate(0, 0.86, 0), lam("ropeS", () => ({ color: "#d8b888" })), I);
  } else if (name === "bucket") {
    b.add(new THREE.CylinderGeometry(0.19, 0.14, 0.3, 20).translate(0, 0.15, 0), lam("bkt", () => ({ color: "#3f8fb8" })), I); b.add(new THREE.TorusGeometry(0.19, 0.02, 8, 24).rotateX(Math.PI / 2).translate(0, 0.3, 0), trimW(), I);
    tubeB(b, I, [0.05, 0.2, 0], [0.2, 0.62, 0], 0.02, 0.02, lam("spade", () => ({ color: "#d8503c" })), 8);
  } else return null;
  b.build(g, false);
  g.scale.setScalar(s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};

// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, kit: Kit, _rays: Ray[]) => {
  buildReef(root); buildOak(root, kit); buildYard(root); buildQuay(root); buildBeach(root); buildHoe(root); buildRooms(root);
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
void fbm; void sstep;
