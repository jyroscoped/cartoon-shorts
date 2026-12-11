// The sets of "How Duct Tape Saved Apollo 13": the lunar lander's cramped cabin (beige panels, black instrument panels
// full of dials and switches, two small triangular windows on the stars, the round filter port), Mission Control in
// Houston (rows of consoles with glowing screens, a big wall screen of the flight from the Earth to the Moon and back,
// strip lights, the build table) and the Pacific with the recovery ship far off. The spacecraft, the Earth, the Moon and
// all the moving things are hero.ts.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, tri, Kit, Ray, setSight, inTheWay, prop } from "../../engine/build";
import { ctex, rng, planksHD, rep, jit, cobbleHD, grassHD, stoneHD, roofHD, waterNear } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { D0, CAB, MC, OCEAN, TABLE, ROOM_H, PropPose, V3 } from "./story";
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

// ---------------- the harbour ----------------
const seaTex = () => ctex("harborSea", 512, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#3a7f9e"); gr.addColorStop(1, "#4790a8");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 110; k++) {
    const x = r() * 512, y = r() * 512, w = 24 + r() * 60;
    g.strokeStyle = r() < 0.55 ? "rgba(255,255,255,0.7)" : "rgba(24,70,96,0.45)"; g.lineWidth = 3 + r() * 3;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 6, x + w, y); g.stroke();
  }
});
const foamTex = () => ctex("surfFoam", 512, 64, (g, r) => {
  g.clearRect(0, 0, 512, 64);
  for (let k = 0; k < 220; k++) { g.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.5})`; g.beginPath(); g.ellipse(r() * 512, 20 + r() * 26, 6 + r() * 16, 3 + r() * 6, 0, 0, TAU); g.fill(); }
});
const SEA: { tex?: THREE.Texture; foam: THREE.Mesh[] } = { foam: [] };
const windowsTex = (key: string, wall: string) => ctex("sky" + key, 256, 512, (g, r) => {
  g.fillStyle = wall; g.fillRect(0, 0, 256, 512);
  for (let y = 16; y < 500; y += 34) for (let x = 14; x < 240; x += 30) { g.fillStyle = r() < 0.18 ? "#f4e2a8" : "#3a4256"; g.fillRect(x, y, 16, 22); }
  g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, 0, 256, 10);
});
const lampPost = (b: Batch, x: number, z: number) => {
  const m = at([x, D0, z]), ir = lam("lampIron", () => ({ color: "#2e3a34" }));
  b.add(new THREE.CylinderGeometry(0.09, 0.14, 3.8, 10).translate(0, 1.9, 0), ir, m);
  b.add(new THREE.CylinderGeometry(0.25, 0.2, 0.4, 10).translate(0, 0.2, 0), ir, m);
  b.add(new THREE.CylinderGeometry(0.2, 0.32, 0.6, 6).translate(0, 4.05, 0), lam("lampGlass", () => ({ color: "#f4e6b8" })), m);
  b.add(new THREE.ConeGeometry(0.4, 0.4, 6).translate(0, 4.55, 0), ir, m);
};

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
  // a crowd of brick fronts with slate roofs and chimneys, a grey dome far off
  g.fillStyle = "#b8bcc4"; g.beginPath(); g.arc(150, 330, 70, Math.PI, 0); g.fill(); g.fillRect(80, 330, 140, 120);
  for (let x = -20, k = 0; x < 540; x += 58, k++) {
    const h = 90 + ((k * 37) % 4) * 18, y = 512 - h;
    g.fillStyle = ["#9a5a44", "#a8684a", "#8a5040"][k % 3]; g.fillRect(x, y, 54, h);
    g.fillStyle = "#5c6472"; g.fillRect(x, y - 10, 54, 10); g.fillRect(x + 8, y - 34, 12, 26);
    g.fillStyle = "#f4f1ea"; for (let yy = y + 14; yy < 500; yy += 30) for (let xx = x + 8; xx < x + 48; xx += 18) g.fillRect(xx, yy, 11, 18);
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
const buildRoom = (root: THREE.Object3D, o: V3, key: string, base: string, stripe: string, dusk: boolean, H = 4.0, floorKind: "parquet" | "marble" | "stone" = "parquet", stoneWalls = false, opt: { hang?: boolean; desk?: boolean; bench?: boolean } = {}) => {
  const { hang = true, desk = true, bench = true } = opt;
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
    box(b, m, s < 0 ? -X : X - 0.05, 1.6, 0.4, s < 0 ? -X + 0.05 : X, 2.6, 1.8, lam("frameGold", () => ({ color: "#c9983a" })));
    box(b, m, s < 0 ? -X + 0.05 : X - 0.07, 1.7, 0.5, s < 0 ? -X + 0.07 : X - 0.05, 2.5, 1.7, lam("painting" + s, () => ({ color: s < 0 ? "#4a6a5a" : "#6a4a3a" })));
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
  if (key !== "shop") { for (const y of [1.75, 2.35]) { box(b, m, -3.4, y, -3.6, 0.6, y + 0.04, -3.3, woodD()); bottles(b, m, -3.3, 0.5, y + 0.04, -3.45, y * 100 + key.length); }
  bottles(b, m, -3.2, -2.75, 0.95, -3.0, 77 + key.length); }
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
  for (const lx of [-3.4, 3.4]) {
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
  for (const lx of [-3.4, 3.4]) glowPlane(root, [o[0] + lx * 0.98, o[1] + 2.4, o[2] + 1.2], 1.6, 1.6, false, 0.5, lx < 0 ? Math.PI / 2 : -Math.PI / 2);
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
const metalTex = (key: string, base: string, line: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 170) {
    g.strokeStyle = line; g.lineWidth = 3; g.strokeRect(x + 2, y + 2, 166, 124);
    g.fillStyle = line; for (const [dx, dy] of [[8, 8], [158, 8], [8, 116], [158, 116]]) { g.beginPath(); g.arc(x + dx, y + dy, 3, 0, TAU); g.fill(); }
    if (r() < 0.4) { g.fillStyle = "rgba(0,0,0,0.06)"; g.fillRect(x + 5, y + 5, 160, 118); }
  }
});
/** an instrument panel: black, rows of round dials with white needles, toggle switches, a few lit indicators */
const panelFace = (key: string, seed: number) => ctex("instr" + key, 512, 512, (g) => {
  const r = rng(seed);
  g.fillStyle = "#24262c"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#4a4e58"; g.lineWidth = 4; for (let y = 0; y < 512; y += 128) g.strokeRect(4, y + 4, 504, 120);
  for (let y = 0; y < 512; y += 128) for (let x = 20; x < 500; x += 80) {
    const k = r();
    if (k < 0.4) { g.fillStyle = "#e8e6de"; g.beginPath(); g.arc(x + 30, y + 60, 26, 0, TAU); g.fill(); g.strokeStyle = "#24262c"; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 30, y + 60); const a = -2.4 + r() * 2.2; g.lineTo(x + 30 + 20 * Math.cos(a), y + 60 + 20 * Math.sin(a)); g.stroke(); }
    else if (k < 0.8) for (let j = 0; j < 3; j++) { g.fillStyle = "#c8c8c4"; g.fillRect(x + 8 + j * 22, y + 40, 8, 36); g.fillStyle = "#8a8e98"; g.fillRect(x + 6 + j * 22, y + 70, 12, 12); }
    else { g.fillStyle = r() < 0.5 ? "#f0c040" : "#58d070"; g.fillRect(x + 10, y + 40, 40, 22); g.fillStyle = "#e05040"; g.fillRect(x + 10, y + 72, 40, 22); }
  }
});
const starsTex = () => ctex("winStars", 256, 256, (g, r) => {
  g.fillStyle = "#04060c"; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.6})`; const s = r() < 0.1 ? 2.5 : 1.3; g.fillRect(r() * 256, r() * 256, s, s); }
});
/** the lander's cabin at CAB: about 3.6 m across, 2.6 m high; the crew stand facing the back wall (-z) */
const buildCabin = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(CAB), X = 2.2, Z0 = -1.5, Z1 = 4.6, H = 2.55;
  const wall = lam("cabWall", () => ({ map: rep(metalTex("cabMetal", "#8e9aac", "#5e6a7e"), 1.5, 1.2), color: "#ffffff" }));
  const floor = lam("cabFloor", () => ({ map: rep(metalTex("cabFloorM", "#6a6a66", "#4a4a48"), 2, 2), color: "#ffffff" }));
  b.add(boxGeo(V(-X, -0.1, Z0), V(X, 0, Z1)), floor, m);
  b.add(boxGeo(V(-X, H, Z0), V(X, H + 0.06, Z1), 0, true), wall, m);
  b.add(quad(V(-X, 0, Z0), V(X, 0, Z0), V(X, H, Z0), V(-X, H, Z0), 2, 1.5), wall, m);
  b.add(quad(V(-X, 0, Z1), V(-X, 0, Z0), V(-X, H, Z0), V(-X, H, Z1), 2, 1.5), wall, m);
  b.add(quad(V(X, 0, Z0), V(X, 0, Z1), V(X, H, Z1), V(X, H, Z0), 2, 1.5), wall, m);
  b.add(quad(V(X, 0, Z1), V(-X, 0, Z1), V(-X, H, Z1), V(X, H, Z1), 2, 1.5), wall, m);
  // the instrument panels on the back wall (a centre block between the windows, two side blocks), a console shelf
  box(b, m, -0.75, 0.9, Z0, 0.75, 2.2, Z0 + 0.25, lam("instrC", () => ({ map: panelFace("c", 13), color: "#ffffff" })));
  for (const s2 of [-1, 1]) box(b, m, s2 < 0 ? -X : 1.3, 0.5, Z0, s2 < 0 ? -1.3 : X, 1.4, Z0 + 0.35, lam("instr" + s2, () => ({ map: panelFace("s" + s2, 20 + s2), color: "#ffffff" })));
  box(b, m, -X, 0.85, Z0 + 0.25, X, 0.9, Z0 + 0.6, lam("cabShelf", () => ({ color: "#8a8678" })));
  // the two triangular windows, tilted, with the stars beyond
  for (const s2 of [-1, 1]) {
    const x0 = s2 * 0.95, x1 = s2 * 1.65;
    b.add(tri(V(x0, 1.55, Z0 + 0.02), V(x1, 1.55, Z0 + 0.02), V(x1, 2.35, Z0 + 0.02)), lam("cabWinStars", () => ({ map: starsTex(), color: "#000000", emissive: new THREE.Color(1, 1, 1), emissiveMap: starsTex() })), m);
    const fr = lam("cabWinFrame", () => ({ color: "#3a3c42" }));
    box(b, m, Math.min(x0, x1) - 0.04, 1.5, Z0, Math.max(x0, x1) + 0.04, 1.56, Z0 + 0.06, fr);
  }
  // the overhead hatch the crew crawled through: a dark round tunnel in the ceiling, its rim
  b.add(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 28).translate(0, H - 0.01, 0.6), lam("hatchDark", () => ({ color: "#14161c" })), m);
  b.add(new THREE.TorusGeometry(0.46, 0.05, 8, 28).rotateX(Math.PI / 2).translate(0, H - 0.04, 0.6), lam("portRim", () => ({ color: "#8a909a" })), m);
  // hoses and cable bundles along the side walls, stowage lockers, a hand rail
  for (const s2 of [-1, 1]) {
    for (let k = 0; k < 3; k++) box(b, m, s2 < 0 ? -X : X - 0.3, 1.6 + k * 0.32, -0.6, s2 < 0 ? -X + 0.3 : X, 1.88 + k * 0.32, 0.6, lam("locker", () => ({ color: "#7c889a" })));
    b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(s2 * 1.75, 0.4, Z0 + 0.4), V(s2 * 1.65, 1.0, 0.2), V(s2 * 1.75, 1.3, 1.6)]), 20, 0.05, 8), lam("hoseGrey", () => ({ color: "#6a7078" })), m);
    box(b, m, s2 * 1.55 - 0.02, 1.15, 0.9, s2 * 1.55 + 0.02, 1.19, 2.2, lam("handRail", () => ({ color: "#d8d4c8" })));
  }
  for (let k = 0; k < 4; k++) b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-X, 2.3 - k * 0.05, Z0 + 0.08), V(-0.8, 2.25 - k * 0.07, Z0 + 0.12), V(0.9, 2.32 - k * 0.04, Z0 + 0.1), V(X, 2.28 - k * 0.06, Z0 + 0.08)]), 24, 0.025, 6), lam("cable" + (k % 2), () => ({ color: ["#2a2c34", "#8a3a30"][k % 2] })), m);
  b.build(root, false);
  // cool panel glow and a warm work-light pool on the floor
  glowPlane(root, [CAB[0], CAB[1] + 0.012, CAB[2] + 0.2], 3.0, 2.6, true, 0.35);
};
/** the big wall screen: the flight drawn as a figure of eight from the Earth round the Moon and back */
const flightTex = () => ctex("flightScreen", 1024, 512, (g) => {
  g.fillStyle = "#0a1630"; g.fillRect(0, 0, 1024, 512);
  g.strokeStyle = "rgba(90,140,220,0.25)"; g.lineWidth = 2;
  for (let x = 0; x < 1024; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  for (let y = 0; y < 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  g.fillStyle = "#3a8ae0"; g.beginPath(); g.arc(230, 256, 80, 0, TAU); g.fill();
  g.fillStyle = "#58c070"; g.beginPath(); g.ellipse(210, 230, 34, 24, 0.4, 0, TAU); g.fill();
  g.fillStyle = "#c8c8c0"; g.beginPath(); g.arc(820, 256, 40, 0, TAU); g.fill();
  g.strokeStyle = "#f4e070"; g.lineWidth = 6; g.setLineDash([16, 12]);
  g.beginPath(); g.moveTo(300, 220); g.bezierCurveTo(500, 120, 760, 150, 880, 230); g.bezierCurveTo(900, 330, 760, 350, 700, 300); g.bezierCurveTo(560, 200, 420, 380, 305, 300); g.stroke();
  g.setLineDash([]);
});
const consoleScreen = (k: number) => ctex("consoleScr" + k, 256, 192, (g) => {
  const r = rng(k + 3);
  g.fillStyle = "#06140c"; g.fillRect(0, 0, 256, 192);
  g.fillStyle = "#58e090";
  for (let y = 16; y < 180; y += 16) { const w = 40 + r() * 170; g.fillRect(14, y, w, 6); if (r() < 0.4) g.fillRect(30 + w, y, 20, 6); }
});
/** Mission Control at MC: rows of consoles facing the big screen (-z), strip lights, the build table at TABLE */
const buildMC = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(MC), X = 4.4, Z0 = -3.8, Z1 = 5.4, H = ROOM_H;
  const wall = lam("mcWall", () => ({ map: rep(wallpaper("mc", "#56607a", "rgba(20,30,50,0.12)"), 3, 1.2), color: "#ffffff" }));
  const carpet = lam("mcCarpet", () => ({ map: rep(metalTex("mcCarpet", "#5a6470", "#4a5460"), 3, 3), color: "#ffffff" }));
  b.add(boxGeo(V(-X, -0.1, Z0), V(X, 0, Z1)), carpet, m);
  b.add(boxGeo(V(-X, H, Z0), V(X, H + 0.06, Z1), 0, true), lam("mcCeil", () => ({ color: "#7a8090" })), m);
  b.add(quad(V(-X, 0, Z0), V(X, 0, Z0), V(X, H, Z0), V(-X, H, Z0), 3, 1.2), wall, m);
  b.add(quad(V(-X, 0, Z1), V(-X, 0, Z0), V(-X, H, Z0), V(-X, H, Z1), 3, 1.2), wall, m);
  b.add(quad(V(X, 0, Z0), V(X, 0, Z1), V(X, H, Z1), V(X, H, Z0), 3, 1.2), wall, m);
  b.add(quad(V(X, 0, Z1), V(-X, 0, Z1), V(-X, H, Z1), V(X, H, Z1), 3, 1.2), wall, m);
  // the big screen, framed, and two smaller screens beside it
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.2).translate(0, 2.1, Z0 + 0.03), new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color(1, 1, 1), emissiveMap: flightTex() }));
  scr.position.set(MC[0], MC[1], MC[2]); root.add(scr);
  box(b, m, -2.35, 0.9, Z0, 2.35, 3.3, Z0 + 0.02, lam("scrFrame", () => ({ color: "#2a2e38" })));
  for (const s2 of [-1, 1]) {
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.9).translate(s2 * 3.3, 2.3, Z0 + 0.03), new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color(0.9, 0.9, 0.9), emissiveMap: consoleScreen(40 + s2) }));
    sm.position.set(MC[0], MC[1], MC[2]); root.add(sm);
  }
  // two rows of consoles: a grey base, a sloping top with a glowing screen and rows of buttons
  const grey = lam("consoleGrey", () => ({ color: "#9aa0aa" })), greyD = lam("consoleGreyD", () => ({ color: "#6a707a" }));
  let k = 0;
  for (const [z, y0] of [[-1.3, 0], [0.7, 0.2]] as const) {
    if (y0) box(b, m, -X, 0, z - 0.7, X, y0, Z1, lam("mcStep", () => ({ color: "#4e5864" })));
    for (let x = -3.4; x <= 3.41; x += 1.0) {
      box(b, m, x - 0.48, y0, z - 0.4, x + 0.48, y0 + 0.74, z + 0.4, grey);
      const top = new THREE.Matrix4().compose(V(x, y0 + 0.98, z - 0.25), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.45, 0, 0)), V(1, 1, 1)).premultiply(m);
      b.add(new THREE.BoxGeometry(0.94, 0.5, 0.3), greyD, top);
      const sc2 = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.3), new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color(1, 1, 1), emissiveMap: consoleScreen(k++) }));
      sc2.applyMatrix4(new THREE.Matrix4().makeTranslation(-0.15, 0.02, 0.152).premultiply(top)); root.add(sc2);
      for (let j = 0; j < 3; j++) b.add(new THREE.BoxGeometry(0.06, 0.04, 0.02).translate(0.18 + (j % 2) * 0.1, 0.1 - j * 0.08, 0.155), lam("btn" + j, () => ({ color: ["#e05040", "#f0c040", "#58a0e0"][j] })), top);
      box(b, m, x - 0.5, y0 + 0.74, z + 0.18, x + 0.5, y0 + 0.78, z + 0.5, lam("consoleDesk", () => ({ color: "#b8bcc4" })));
    }
  }
  // strip lights in the ceiling
  for (let x = -3; x <= 3; x += 2) b.add(new THREE.BoxGeometry(0.3, 0.04, 7.5).translate(x, H - 0.03, 0.8), glow("mcStrip", "#f4f6ff", 2.2), m);
  b.build(root, false);
  // the build table
  const tb = new Batch(), tm = at([TABLE[0], MC[1], TABLE[2]]);
  box(tb, tm, -0.95, 0.8, -0.5, 0.95, 0.86, 0.5, lam("tableTop", () => ({ color: "#c9c4b4" })));
  for (const [x, z] of [[-0.88, -0.43], [0.88, -0.43], [-0.88, 0.43], [0.88, 0.43]] as const) box(tb, tm, x - 0.03, 0, z - 0.03, x + 0.03, 0.8, z + 0.03, lam("tableLeg", () => ({ color: "#4a4e58" })));
  // the clutter they pulled together: manuals, mugs, spare tape, a coil of hose, a desk lamp
  for (const [x, z, w, d, h, c] of [[-0.8, -0.38, 0.3, 0.22, 0.05, "#c84a3a"], [-0.78, -0.36, 0.26, 0.2, 0.04, "#e8e2d0"], [0.62, -0.4, 0.28, 0.2, 0.06, "#3a6ab0"], [0.85, 0.36, 0.22, 0.3, 0.03, "#f0c040"]] as const)
    box(tb, tm, x - w / 2, 0.86, z - d / 2, x + w / 2, 0.86 + h, z + d / 2, lam("manual" + c, () => ({ color: c })));
  for (const [x, z] of [[-0.45, -0.42], [0.88, -0.05]] as const) { tb.add(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 14).translate(x, 0.91, z), lam("mug", () => ({ color: "#f4f1ea" })), tm); tb.add(new THREE.TorusGeometry(0.03, 0.01, 6, 12).translate(x + 0.05, 0.91, z), lam("mug", () => ({ color: "#f4f1ea" })), tm); }
  tb.add(new THREE.TorusGeometry(0.07, 0.04, 10, 22).rotateX(Math.PI / 2).translate(-0.86, 0.9, 0.3), lam("ductTape", () => ({ color: "#9a9ea6" })), tm);
  tb.add(new THREE.TorusGeometry(0.14, 0.03, 8, 22).rotateX(Math.PI / 2).translate(0.35, 0.89, -0.38), lam("hoseGrey", () => ({ color: "#6a7078" })), tm);
  tb.add(new THREE.CylinderGeometry(0.08, 0.1, 0.03, 14).translate(0.8, 0.875, -0.15), iron(), tm);
  tb.add(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 6).rotateZ(-0.35).translate(0.73, 1.08, -0.15), iron(), tm);
  tb.add(new THREE.ConeGeometry(0.1, 0.14, 14, 1, true).translate(0.62, 1.28, -0.15), lam("lampShade", () => ({ color: "#2e5a3e", side: THREE.DoubleSide })), tm);
  tb.add(new THREE.SphereGeometry(0.04, 10, 8).translate(0.62, 1.22, -0.15), glow("deskBulb", "#ffd9a0", 2.4), tm);
  tb.build(root, true);
  glowPlane(root, [TABLE[0], TABLE[1] + 0.005, TABLE[2]], 2.4, 1.6, true, 0.35);
  glowPlane(root, [TABLE[0] + 0.55, TABLE[1] + 0.008, TABLE[2] - 0.1], 1.1, 1.1, true, 0.6);
  glowPlane(root, [MC[0], MC[1] + 0.012, MC[2] - 0.3], 7, 5, true, 0.25);
};
/** the Pacific at OCEAN: the sea and the recovery ship far off */
const buildOcean = (root: THREE.Object3D) => {
  const sea = seaTex(); sea.wrapS = sea.wrapT = THREE.RepeatWrapping; sea.repeat.set(160, 160); SEA.tex = sea;
  const seaM = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000).rotateX(-Math.PI / 2), lam("pacificM", () => ({ map: sea, color: "#ffffff" })));
  seaM.position.set(OCEAN[0], D0 - 0.05, OCEAN[2]); seaM.receiveShadow = true; root.add(seaM);
  const b = new Batch(), m = at([OCEAN[0] - 70, D0, OCEAN[2] - 160]).multiply(new THREE.Matrix4().makeRotationY(0.5));
  box(b, m, -40, -2, -6, 40, 6, 6, lam("shipHull", () => ({ color: "#7a8490" })));
  box(b, m, -40, 6, -6, 40, 6.6, 6, lam("shipDeck", () => ({ color: "#5a6270" })));
  box(b, m, 4, 6.6, -4, 18, 16, 4, lam("shipIsland", () => ({ color: "#8a94a0" })));
  b.add(new THREE.CylinderGeometry(0.4, 0.4, 10, 8).translate(12, 21, 0), lam("shipMast", () => ({ color: "#5a6270" })), m);
  box(b, m, 6, 16, -3, 16, 19, 3, lam("shipBridge", () => ({ color: "#9aa4b0" })));
  for (let k = 0; k < 8; k++) box(b, m, 6.5 + k * 1.2, 17, 3.01, 7.3 + k * 1.2, 18, 3.05, lam("shipWin", () => ({ color: "#2a3448" })));
  box(b, m, -40, 1.5, 6.01, 40, 2.3, 6.05, lam("shipStripe", () => ({ color: "#4a525e" })));
  for (const x of [-30, -18, -6, 26]) { box(b, m, x, 6.6, -2, x + 6, 7.6, 2, lam("shipHeli", () => ({ color: "#6a7480" }))); }
  b.add(new THREE.BoxGeometry(5, 0.3, 0.6).translate(12, 25.5, 0), lam("shipMast", () => ({ color: "#5a6270" })), m);
  b.build(root, false);
};
// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (_name: string, _s: number): THREE.Object3D | null => null;

// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, _kit: Kit, rays: Ray[]) => {
  buildCabin(root);
  buildMC(root);
  buildOcean(root);
  void rays;
};
/** chimney smoke columns: [top, puffs] (filled by buildHarbor: the city's chimneys) */
export const SMOKE: [V3, number][] = [];

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(id: number, p: PropPose) {
    this.hero.update(id, p);
    // the Pacific drifts
    if (SEA.tex) SEA.tex.offset.set(p.t * 0.008, -p.t * 0.012);
  }
}
void wood; void barrel; void crate; void glowPlane; void TAU; void sstep; void fbm; void cobbleHD; void prop; void quad; void tri; void waterNear; void hash;
void setSight; void inTheWay; void grassHD; void roofHD; void stairs; void vnoise; void foamTex; void windowsTex; void lampPost; void buildRoom;
