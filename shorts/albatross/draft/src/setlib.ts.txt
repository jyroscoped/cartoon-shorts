// Shared pieces of this short's sets: noise, small props, light pools and the rooms' shell.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad } from "../../engine/build";
import { ctex, rng, planksHD, rep } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { V3 } from "./story";

export const TAU = Math.PI * 2;
// ---------------- noise ----------------
export const hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
export const vnoise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
export const fbm = (x: number, y: number) => 0.55 * vnoise(x, y) + 0.3 * vnoise(x * 2.03 + 5.1, y * 2.03 - 3.7) + 0.15 * vnoise(x * 4.1 - 9.3, y * 4.1 + 2.2);

// ---------------- materials + helpers ----------------
export const glow = (key: string, col: string, k: number) => lam("glow" + key, () => ({ color: "#000000", emissive: new THREE.Color(col).multiplyScalar(k) }));
export const wood = () => lam("plankWood", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#c49a70" }));
export const woodD = () => lam("plankWoodD", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#8a6448" }));
export const iron = () => lam("setIron", () => ({ color: "#4a4e5a" }));
export const at = (o: V3) => new THREE.Matrix4().setPosition(o[0], o[1], o[2]);
export const box = (b: Batch, m: THREE.Matrix4, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), mat, m);
export const lightPool = () => ctex("lightPool", 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,214,150,0.85)"); gr.addColorStop(0.5, "rgba(255,190,120,0.3)"); gr.addColorStop(1, "rgba(255,170,100,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
/** the light pools of the rooms (world.ts switches them off when the neighbourhood goes dark) */
export const ROOM_GLOWS: THREE.Mesh[] = [];
export const glowPlane = (root: THREE.Object3D, p: V3, w: number, h: number, flat: boolean, k: number, yaw = Math.PI) => {
  const g = new THREE.PlaneGeometry(w, h); if (flat) g.rotateX(-Math.PI / 2); else g.rotateY(yaw);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: lightPool(), transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.position.set(...p); m.layers.set(NOINK); root.add(m);
  return m;
};
export const timberTex = () => ctex("timberRough", 256, 512, (g, r) => {
  g.fillStyle = "#b08a62"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 60; i++) { g.strokeStyle = r() < 0.5 ? "rgba(90,60,40,0.3)" : "rgba(255,230,190,0.2)"; g.lineWidth = 1 + r() * 3; const x = r() * 256; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 10, 170, x - 10, 340, x + 5, 512); g.stroke(); }
});
export const barrel = (b: Batch, m: THREE.Matrix4, x: number, z: number, y = 0, s = 1) => {
  b.add(new THREE.CylinderGeometry(0.3 * s, 0.26 * s, 0.82 * s, 14).translate(x, y + 0.41 * s, z), lam("barrel", () => ({ map: rep(timberTex(), 1, 0.5), color: "#c08a5a" })), m);
  for (const yy of [0.16, 0.66]) b.add(new THREE.CylinderGeometry(0.3 * s, 0.3 * s, 0.05 * s, 14).translate(x, y + yy * s, z), iron(), m);
};
export const crate = (b: Batch, m: THREE.Matrix4, x: number, z: number, y = 0, s = 0.6, yaw = 0) =>
  b.add(new THREE.BoxGeometry(s, s, s).rotateY(yaw).translate(x, y + s / 2, z), lam("crate", () => ({ map: rep(planksHD(), 0.3, 0.3), color: "#c89a68" })), m);

// ---------------- interiors ----------------
export const wallpaper = (key: string, col: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = "rgba(255,245,220,0.16)"; g.fillRect(x, 0, 28, 512); }
  for (let i = 0; i < 400; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)"; g.fillRect(r() * 512, r() * 512, 10, 3); }
});
export const skyView = () => ctex("roomSky", 512, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#7fa8dc"); gr.addColorStop(0.7, "#d6e2ee"); gr.addColorStop(1, "#e8e0cc");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "rgba(255,255,255,0.85)"; for (const [x, y, s] of [[120, 140, 50], [170, 130, 40], [360, 210, 60], [410, 200, 44]]) { g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
  g.fillStyle = "#7aa84e"; g.fillRect(0, 410, 512, 102); g.fillStyle = "#5f8a3a"; for (let x = 0; x < 512; x += 70) { g.beginPath(); g.arc(x, 410, 34, 0, TAU); g.fill(); }
});
/** the room's shell: floor, walls with a wainscot, a window right of centre, lamps; paper colour per room */
export const shell = (root: THREE.Object3D, b: Batch, o: V3, key: string, paperCol: string, floorCol: string, view: THREE.Texture = skyView()) => {
  const m = at(o);
  const paper = lam(key, () => ({ map: rep(wallpaper(key, paperCol), 3, 1.2) })), wains = lam("wains", () => ({ map: rep(planksHD(), 1, 0.3), color: "#5a3a2a" }));
  const floor = lam("floor" + key, () => ({ map: rep(planksHD(), 1.6, 1.6), color: floorCol }));
  const trim = lam("roomTrim", () => ({ color: "#f4ecd8" }));
  const X = 4.0, Z0 = -3.4, Z1 = 5.2, H = 4.2;
  b.add(boxGeo(V(-X, -0.1, Z0), V(X, 0, Z1)), floor, m);
  b.add(quad(V(-X, H, Z1), V(X, H, Z1), V(X, H, Z0), V(-X, H, Z0)), lam("ceil", () => ({ color: "#efe6d0" })), m);
  const back = (x0: number, x1: number, y0: number, y1: number) => b.add(quad(V(x0, y0, Z0), V(x1, y0, Z0), V(x1, y1, Z0), V(x0, y1, Z0), (x1 - x0) / 2.4, (y1 - y0) / 3), y1 <= 1.0 ? wains : paper, m);
  back(-X, X, 1.0, H + 2.6); back(-X, X, 0, 1.0);
  for (const s of [-1, 1]) {
    const x = s * X;
    b.add(s < 0 ? quad(V(x, 1.0, Z1), V(x, 1.0, Z0), V(x, H + 2.6, Z0), V(x, H + 2.6, Z1), 2.4, 1.8) : quad(V(x, 1.0, Z0), V(x, 1.0, Z1), V(x, H + 2.6, Z1), V(x, H + 2.6, Z0), 2.4, 1.8), paper, m);
    b.add(s < 0 ? quad(V(x, 0, Z1), V(x, 0, Z0), V(x, 1.0, Z0), V(x, 1.0, Z1)) : quad(V(x, 0, Z0), V(x, 0, Z1), V(x, 1.0, Z1), V(x, 1.0, Z0)), wains, m);
    box(b, m, s < 0 ? -X : X - 0.08, 0.96, Z0, s < 0 ? -X + 0.08 : X, 1.04, Z1, trim);
  }
  box(b, m, -X, 0.96, Z0, X, 1.04, Z0 + 0.08, trim);
  b.add(boxGeo(V(-X, 0, Z0 - 0.3), V(X, H + 2.6, Z0 - 0.05)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  // a lit window on the back wall, right of centre
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.7).translate(1.75, 2.35, Z0 + 0.02), new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color(1.1, 1.1, 1.1), emissiveMap: view }));
  win.position.set(...o); root.add(win);
  for (const [x0, x1, y0, y1] of [[1.0, 1.08, 1.44, 3.26], [2.42, 2.5, 1.44, 3.26], [1.0, 2.5, 3.2, 3.3], [0.95, 2.55, 1.4, 1.5], [1.72, 1.78, 1.5, 3.2], [1.07, 2.43, 2.34, 2.39]] as const) box(b, m, x0, y0, Z0, x1, y1, Z0 + 0.1, trim);
  // a hanging lamp and two wall lamps
  b.add(new THREE.CylinderGeometry(0.015, 0.015, 0.8, 6).translate(-0.9, H - 0.05, -1.2), iron(), m);
  b.add(new THREE.SphereGeometry(0.2, 16, 12).translate(-0.9, H - 0.55, -1.2), glow("roomLamp" + key, "#ffd9a0", 2.2), m);
  ROOM_GLOWS.push(glowPlane(root, [o[0] - 0.9, o[1] + H - 0.55, o[2] - 1.1], 1.8, 1.8, false, 0.55));
  for (const lx of [-3.8, 3.8]) b.add(new THREE.SphereGeometry(0.13, 14, 10).translate(lx, 2.35, -1.0), glow("roomLamp" + key, "#ffd9a0", 2.2), m);
  ROOM_GLOWS.push(glowPlane(root, [o[0] - 0.9, o[1] + 0.012, o[2] - 1.0], 3.6, 3.2, true, 0.25));
  for (const lx of [-3.9, 3.9]) ROOM_GLOWS.push(glowPlane(root, [o[0] + lx, o[1] + 2.35, o[2] - 1.0], 1.7, 1.7, false, 0.5, lx < 0 ? Math.PI / 2 : -Math.PI / 2));
  return m;
};
export const books = (b: Batch, m: THREE.Matrix4, x0: number, x1: number, y: number, z: number, seed: number) => {
  const r = rng(seed), cols = ["#8c3b4a", "#2f5f6a", "#c9983a", "#3a5a3a", "#5a3a6a", "#a8542e"];
  box(b, m, x0 - 0.05, y - 0.05, z - 0.14, x1 + 0.05, y, z + 0.14, woodD());
  for (let x = x0; x < x1; ) { const w = 0.05 + r() * 0.06, h = 0.24 + r() * 0.14, i = Math.floor(r() * 6); box(b, m, x, y, z - 0.11, x + w - 0.006, y + h, z + 0.1, lam("book" + i, () => ({ color: cols[i] }))); x += w; }
};
