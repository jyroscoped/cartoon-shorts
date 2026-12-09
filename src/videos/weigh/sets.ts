// The sets of "The Frog That Wasn't Electric", our own storybook Bologna: a town of ochre and terracotta houses with
// low red-tiled roofs and green shutters, two tall brick towers (one leaning), a domed church, green hills beyond;
// Galvani's palazzo with its roof terrace, a tiled floor, lemon trees in pots and an iron railing along the edge; his
// study and Volta's laboratory (one room plan each: a bench with jars and books, a desk by the window). The pile is
// hero.ts, posed per frame.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, tri, Kit, Ray, setSight, inTheWay, prop } from "../../engine/build";
import { ctex, rng, planksHD, rep, jit, cobbleHD, grassHD, stoneHD, roofHD, waterNear } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { D0, TER, TER_Y, RAIL_Z, RAIL_H, TOWER_A, TOWER_G, STUDY, LAB, ROOM_H, PropPose, V3 } from "./story";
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
const WALLS = ["#e8b878", "#d99a62", "#efcf98", "#d88a5a", "#e6bf88", "#c97a52"];
const tileTex = () => ctex("terraTile", 256, 256, (g, r) => {
  for (let y = 0; y < 256; y += 32) for (let x = 0; x < 256; x += 32) { g.fillStyle = jit(r, "#c8744a", 0.08); g.fillRect(x + 1, y + 1, 30, 30); }
});
/** an Italian town house: ochre / terracotta plaster, a low hipped roof of red tiles, rows of windows with green shutters */
const ihouse = (b: Batch, x: number, z: number, w: number, d: number, h: number, si: number) => {
  const r2 = Math.max(w, d) / 2 + 1;
  if (inTheWay(x - r2, x + r2, D0, D0 + h + 3, z - r2, z + r2)) return;
  const m = at([x, D0, z]);
  const wall = lam("iwall" + (si % 6), () => ({ map: stoneHD("plasterHD", ["#fbf8f2", "#f4f0e6", "#f8f4ec", "#efe9dc"], "#e8e2d4"), color: WALLS[si % 6] }));
  const roof = lam("iroof", () => ({ map: roofHD("#c0603a", true), color: "#ffffff" }));
  b.add(boxGeo(V(-w / 2, 0, -d / 2), V(w / 2, h, d / 2), 3), wall, m);
  // a hipped roof: a four-sided pyramid squashed low, eaves 0.6 m out
  b.add(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).scale(w + 1.2, Math.min(w, d) * 0.28, d + 1.2).translate(0, h + Math.min(w, d) * 0.14, 0), roof, m);
  // windows on the four faces: dark panes with green shutters (only on the larger faces, rows every 3 m)
  const pane = lam("iwin", () => ({ color: "#3a2e34" })), shut = lam("ishut", () => ({ color: "#4a7a4a" }));
  for (const [nx, nz, len] of [[0, 1, w], [0, -1, w], [1, 0, d], [-1, 0, d]] as const) {
    const n = Math.max(1, Math.floor(len / 2.6));
    for (let k = 0; k < n; k++) for (let y = 2.0; y < h - 0.6; y += 3) {
      const u = (k + 0.5) / n - 0.5, px = nx ? (nx * w) / 2 : u * len, pz = nz ? (nz * d) / 2 : u * len;
      const sx = nx ? 0.06 : 0.8, sz = nx ? 0.8 : 0.06;
      b.add(new THREE.BoxGeometry(sx, 1.3, sz).translate(px + nx * 0.03, y, pz + nz * 0.03), pane, m);
      for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(nx ? 0.08 : 0.36, 1.3, nx ? 0.36 : 0.08).translate(px + nx * 0.05 + (nx ? 0 : s * 0.6), y, pz + nz * 0.05 + (nx ? s * 0.6 : 0)), shut, m);
    }
  }
};
/** a brick tower: a tall tapering shaft, a lean, a crenellated top */
const tower = (b: Batch, o: V3, w: number, h: number, lean: number) => {
  const brick = lam("towerBrick", () => ({ map: rep(cobbleHD(), 2, 16), color: "#c0704a" })), brickD = lam("towerBrickD", () => ({ color: "#9a5038" }));
  const m = new THREE.Matrix4().compose(V(o[0], o[1], o[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, lean)), V(1, 1, 1));
  const g = new THREE.CylinderGeometry(w * 0.62, w * 0.72, h, 4, 1).rotateY(Math.PI / 4).translate(0, h / 2, 0);
  b.add(g, brick, m);
  b.add(new THREE.BoxGeometry(w * 1.0, 1.2, w * 1.0).translate(0, h + 0.6, 0), brickD, m);
  for (let k = 0; k < 4; k++) for (const s of [-1, 1]) {
    const a = k < 2, off = (k % 2 ? 1 : -1) * w * 0.35;
    b.add(new THREE.BoxGeometry(a ? 0.9 : 0.5, 1.1, a ? 0.5 : 0.9).translate(a ? off : s * w * 0.45, h + 1.7, a ? s * w * 0.45 : off), brickD, m);
  }
  // a little roofed belfry on the tall one
  if (h > 80) b.add(new THREE.ConeGeometry(w * 0.4, 4, 4).rotateY(Math.PI / 4).translate(0, h + 3.2, 0), lam("iroof", () => ({ map: roofHD("#c0603a", true), color: "#ffffff" })), m);
};
const buildCity = (root: THREE.Object3D) => {
  const b = new Batch(), r = rng(1791);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), lam("cityGround", () => ({ map: rep(cobbleHD(), 400, 400), color: "#7e7268" })));
  ground.position.set(0, D0 - 0.06, 0); ground.receiveShadow = true; root.add(ground);
  // the town: blocks of houses on a loose grid round the palazzo, out to ~420 m, streets between
  for (let gx = -420; gx <= 420; gx += 15) for (let gz = -440; gz <= 300; gz += 14) {
    if (Math.abs(gx) < 17 && gz > -9 && gz < 18) continue; // the palazzo and its square
    if (r() < 0.12) continue;
    const w = 10 + r() * 3, d = 9 + r() * 3, h = 9 + r() * 6 + (Math.hypot(gx, gz) < 80 ? 2 : 0);
    ihouse(b, gx + r() * 2, gz + r() * 2, w, d, h, Math.floor(r() * 60));
  }
  // the two towers and a great church with a dome
  tower(b, TOWER_A, 7.5, 97, 0.012);
  tower(b, TOWER_G, 6.5, 48, -0.05);
  const domeM = lam("dome", () => ({ color: "#c46a44" })), church = lam("churchWall", () => ({ map: stoneHD("plasterHD", ["#fbf8f2", "#f4f0e6", "#f8f4ec", "#efe9dc"], "#e8e2d4"), color: "#e0b480" }));
  b.add(new THREE.BoxGeometry(40, 26, 70).translate(80, D0 + 13, -260), church);
  b.add(new THREE.CylinderGeometry(13, 13, 10, 24).translate(80, D0 + 31, -250), church);
  b.add(new THREE.SphereGeometry(13, 24, 12, 0, TAU, 0, Math.PI / 2).translate(80, D0 + 36, -250), domeM);
  b.add(new THREE.ConeGeometry(2, 6, 12).translate(80, D0 + 51, -250), domeM);
  for (const [x, z, h] of [[-160, -300, 40], [200, -140, 34], [-260, -120, 30], [140, -380, 44]] as const) tower(b, [x, D0, z], 5, h, 0);
  // green hills to the south, beyond the town
  const hill = lam("hillGreen", () => ({ map: rep(grassHD(), 30, 30), color: "#8fb06a" })), hill2 = lam("hillGreen2", () => ({ color: "#7a9c6a" }));
  for (const [x, z, rad, h, k] of [[-500, -900, 420, 160, 0], [200, -1000, 520, 200, 1], [800, -820, 380, 140, 0], [-1000, -700, 380, 130, 1], [1200, -600, 360, 120, 1]] as const)
    b.add(new THREE.SphereGeometry(1, 24, 12, 0, TAU, 0, Math.PI / 2).scale(rad, h, rad * 0.7).translate(x, D0 - 2, z), k ? hill2 : hill);
  b.build(root, true);
};

// ---------------- the palazzo and its roof terrace ----------------
const buildPalazzo = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at([TER[0], D0, TER[2]]), H = TER_Y - D0;
  const wall = lam("palWall", () => ({ map: stoneHD("plasterHD", ["#fbf8f2", "#f4f0e6", "#f8f4ec", "#efe9dc"], "#e8e2d4"), color: "#e6b47c" }));
  const stoneM = lam("palStone", () => ({ color: "#efe4cc" })), ironM = iron();
  b.add(boxGeo(V(-9, 0, RAIL_Z), V(9, H - 0.02, 8), 3), wall, m);
  // the terrace floor of terracotta tiles, a stone kerb round the edge
  b.add(new THREE.BoxGeometry(18, 0.04, 14).translate(0, H, 1), lam("terraFloor", () => ({ map: rep(tileTex(), 6, 5), color: "#ffffff" })), m);
  for (const [x0, z0, x1, z1] of [[-9, RAIL_Z, 9, RAIL_Z + 0.3], [-9, RAIL_Z, -8.7, 8], [8.7, RAIL_Z, 9, 8]] as const) b.add(boxGeo(V(x0, H, z0), V(x1, H + 0.14, z1)), stoneM, m);
  // a cornice under the terrace, window rows on the street face
  b.add(new THREE.BoxGeometry(18.6, 0.4, 0.5).translate(0, H - 0.3, RAIL_Z - 0.1), stoneM, m);
  const pane = lam("iwin", () => ({ color: "#3a2e34" })), shut = lam("ishut", () => ({ color: "#4a7a4a" }));
  for (let x = -7.5; x <= 7.5; x += 2.5) for (const y of [2.4, 6.0, 9.6]) {
    b.add(new THREE.BoxGeometry(0.9, 1.6, 0.06).translate(x, y, RAIL_Z - 0.03), pane, m);
    for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.4, 1.6, 0.08).translate(x + s * 0.66, y, RAIL_Z - 0.05), shut, m);
  }
  // the iron railing on the front edge and both sides: top and bottom rails, thin bars every 12 cm, scrolls between posts
  const y0 = H + 0.14, y1 = H + RAIL_H;
  const rail = (ax: number, az: number, bx: number, bz: number) => {
    const L = Math.hypot(bx - ax, bz - az), yaw = Math.atan2(-(bz - az), bx - ax), cx = (ax + bx) / 2, cz = (az + bz) / 2;
    for (const y of [y0 + 0.06, y1]) b.add(new THREE.BoxGeometry(L, 0.045, 0.05).rotateY(yaw).translate(cx, y, cz), ironM, m);
    for (let u = 0; u <= L; u += 0.12) { const k = u / L; b.add(new THREE.BoxGeometry(0.018, y1 - y0, 0.018).translate(ax + (bx - ax) * k, (y0 + y1) / 2, az + (bz - az) * k), ironM, m); }
    for (let u = 0; u <= L + 0.01; u += 1.5) { const k = u / L; b.add(new THREE.BoxGeometry(0.06, y1 - y0 + 0.08, 0.06).translate(ax + (bx - ax) * k, (y0 + y1) / 2 + 0.04, az + (bz - az) * k), ironM, m); }
  };
  rail(-8.85, RAIL_Z + 0.15, 8.85, RAIL_Z + 0.15);
  rail(-8.85, RAIL_Z + 0.15, -8.85, 7.8); rail(8.85, RAIL_Z + 0.15, 8.85, 7.8);
  // a stair hut at the back with a door, potted lemon trees, a bench, a table with a jar
  b.add(boxGeo(V(-8.6, H, 4.6), V(-4.0, H + 2.8, 7.8), 3), wall, m);
  b.add(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).scale(5.6, 1.0, 4.2).translate(-6.3, H + 3.3, 6.2), lam("iroof", () => ({ map: roofHD("#c0603a", true), color: "#ffffff" })), m);
  b.add(new THREE.BoxGeometry(1.0, 2.0, 0.06).translate(-6.3, H + 1.0, 4.57), lam("palDoor", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#6a4430" })), m);
  const pot = lam("potClay", () => ({ color: "#b8683e" })), leaf = lam("lemonLeaf", () => ({ color: "#4f8a3e" })), lemon = lam("lemon", () => ({ color: "#f2d23a" }));
  const rr = rng(33);
  for (const [x, z] of [[-7.6, -4.6], [7.4, -4.4], [7.6, 3.6], [3.4, 6.8]] as const) {
    b.add(new THREE.CylinderGeometry(0.42, 0.3, 0.6, 14).translate(x, H + 0.3, z), pot, m);
    b.add(new THREE.CylinderGeometry(0.05, 0.06, 0.8, 8).translate(x, H + 1.0, z), woodD(), m);
    b.add(new THREE.SphereGeometry(0.75, 14, 10).translate(x, H + 1.7, z), leaf, m);
    for (let k = 0; k < 7; k++) { const a = rr() * TAU, e = rr() * 1.2 - 0.3; b.add(new THREE.SphereGeometry(0.07, 8, 6).translate(x + Math.cos(a) * 0.7 * Math.cos(e), H + 1.7 + 0.6 * Math.sin(e), z + Math.sin(a) * 0.7 * Math.cos(e)), lemon, m); }
  }
  box(b, m, 2.0, H + 0.74, 2.6, 3.4, H + 0.78, 3.6, wood());
  for (const [x, z] of [[2.1, 2.7], [3.3, 2.7], [2.1, 3.5], [3.3, 3.5]] as const) box(b, m, x - 0.03, H, z - 0.03, x + 0.03, H + 0.74, z + 0.03, woodD());
  b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 12).translate(2.5, H + 0.89, 3.0), lam("jarGlass", () => ({ color: "#bcd8e6" })), m);
  b.build(root, true);
  void kit;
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
  // green hills, the two towers and a crowd of red roofs
  g.fillStyle = "#a7bfa0"; g.beginPath(); g.ellipse(380, 440, 300, 110, 0, 0, TAU); g.fill();
  g.fillStyle = "#b8643e"; g.fillRect(150, 150, 34, 300); g.fillRect(200, 260, 30, 200);
  for (let x = -20, k = 0; x < 540; x += 58, k++) {
    const h = 70 + ((k * 37) % 4) * 18, y = 512 - h;
    g.fillStyle = ["#e8b878", "#d99a62", "#efcf98"][k % 3]; g.fillRect(x, y, 54, h);
    g.fillStyle = "#c0603a"; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 27, y - 22); g.lineTo(x + 60, y); g.fill();
    g.fillStyle = "#4a7a4a"; for (let yy = y + 14; yy < 500; yy += 26) for (let xx = x + 8; xx < x + 48; xx += 16) g.fillRect(xx, yy, 8, 12);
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
const buildRoom = (root: THREE.Object3D, o: V3, key: string, base: string, stripe: string, dusk: boolean, H = 4.0, floorKind: "parquet" | "marble" | "stone" = "parquet", stoneWalls = false) => {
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
  } else {
  box(b, m, -3.4, 0.9, -3.2, 0.8, 0.95, -2.3, top);
  for (const x of [-3.3, -1.3, 0.7]) box(b, m, x - 0.05, 0, -3.15, x + 0.05, 0.9, -2.35, woodD());
  box(b, m, -3.3, 0.35, -3.15, 0.7, 0.4, -2.35, woodD());
  for (const y of [1.75, 2.35]) { box(b, m, -3.4, y, -3.6, 0.6, y + 0.04, -3.3, woodD()); bottles(b, m, -3.3, 0.5, y + 0.04, -3.45, y * 100 + key.length); }
  bottles(b, m, -3.2, -2.75, 0.95, -3.0, 77 + key.length);
  }
  // a writing desk by the window with a candlestick and an inkwell
  box(b, m, 1.6, 0.75, -0.9, 3.0, 0.8, -0.1, top);
  for (const [x, z] of [[1.7, -0.8], [2.9, -0.8], [1.7, -0.2], [2.9, -0.2]] as const) box(b, m, x - 0.04, 0, z - 0.04, x + 0.04, 0.75, z + 0.04, woodD());
  b.add(new THREE.CylinderGeometry(0.05, 0.06, 0.06, 10).translate(2.6, 0.83, -0.6), lam("inkwell", () => ({ color: "#2a2a3a" })), m);
  b.add(new THREE.BoxGeometry(0.3, 0.005, 0.22).rotateY(0.2).translate(2.2, 0.805, -0.5), lam("letterPaper", () => ({ color: "#f4ecd8" })), m);
  b.add(new THREE.CylinderGeometry(0.03, 0.05, 0.22, 10).translate(1.85, 0.91, -0.7), lam("brass", () => ({ color: "#d9a441" })), m);
  b.add(new THREE.SphereGeometry(0.05, 10, 8).scale(0.7, 1.2, 0.7).translate(1.85, 1.08, -0.7), glow("candle", "#ffd27a", 3.0), m);
  // brass lamps on the walls and a hanging lamp
  for (const lx of [-3.4, 3.4]) {
    b.add(new THREE.CylinderGeometry(0.1, 0.13, 0.25, 12).translate(lx, 2.2, 1.2), lam("brass", () => ({ color: "#d9a441" })), m);
    b.add(new THREE.SphereGeometry(0.15, 14, 10).translate(lx, 2.46, 1.2), glow("roomLamp", "#ffd9a0", 2.4), m);
  }
  b.add(new THREE.CylinderGeometry(0.015, 0.015, 1.0, 6).translate(-0.8, H - 0.5, -1.0), iron(), m);
  b.add(new THREE.SphereGeometry(0.22, 16, 12).translate(-0.8, H - 1.1, -1.0), glow("roomHang", "#ffe0b0", 2.0), m);
  // outer shell so nothing leaks
  // (set 5 cm off the inner walls so the two never z-fight)
  for (const s of [-1, 1]) b.add(boxGeo(V(s < 0 ? -X - 0.25 : X + 0.05, 0, Z0 - 0.25), V(s < 0 ? -X - 0.05 : X + 0.25, H + 0.2, Z1 + 0.25)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.add(boxGeo(V(-X, 0, Z0 - 0.25), V(X, H + 0.2, Z0 - 0.05)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.add(boxGeo(V(-X, 0, Z1 + 0.05), V(X, H + 0.2, Z1 + 0.25)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.build(root, false);
  // warm light pools: under the hanging lamp, by the wall lamps, the window patch on the floor, the candle on the desk
  glowPlane(root, [o[0] - 0.8, o[1] + 0.012, o[2] - 1.0], 4.2, 3.8, true, dusk ? 0.5 : 0.5);
  for (const lx of [-3.4, 3.4]) glowPlane(root, [o[0] + lx * 0.98, o[1] + 2.4, o[2] + 1.2], 1.6, 1.6, false, 0.5, lx < 0 ? Math.PI / 2 : -Math.PI / 2);
  glowPlane(root, [o[0] + 2.4, o[1] + 0.012, o[2] - 1.6], 2.2, 2.8, true, dusk ? 0.1 : 0.55);
  glowPlane(root, [o[0] - 1.4, o[1] + 0.97, o[2] - 2.75], 3.4, 1.0, true, 0.45);
  glowPlane(root, [o[0] + 1.9, o[1] + 0.81, o[2] - 0.6], 1.0, 1.0, true, dusk ? 0.5 : 0.2);
};

/** Galvani's study (green walls, a frog-leg hook stand on the desk) and Volta's laboratory (blue-grey walls) */
const buildRooms = (root: THREE.Object3D) => {
  buildRoom(root, STUDY, "study", "#dfe6cf", "rgba(110,140,90,0.12)", false, ROOM_H, "parquet", false);
  buildRoom(root, LAB, "lab", "#d9e0e6", "rgba(90,110,150,0.10)", false, ROOM_H, "parquet", false);
  // a brass stand with a little hook on Galvani's desk, and jars on both benches
  const b = new Batch(), brass = lam("brass", () => ({ color: "#d9a441" })), jar = lam("jarGlass", () => ({ color: "#bcd8e6" }));
  for (const o of [STUDY, LAB]) {
    const m = at(o);
    for (const [x, h] of [[-3.1, 0.24], [-2.9, 0.18], [-0.3, 0.2], [0.3, 0.26]] as const) b.add(new THREE.CylinderGeometry(0.07, 0.07, h, 12).translate(x, 0.95 + h / 2, -2.95), jar, m);
  }
  // the frog-leg stand on Volta's bench: a wooden foot, a brass post, an arm with a hook; a small iron plate under it
  const m = at(LAB);
  b.add(new THREE.BoxGeometry(0.22, 0.03, 0.16).translate(-2.1, 0.965, -2.65), woodD(), m);
  b.add(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 8).translate(-2.18, 1.19, -2.65), brass, m);
  b.add(new THREE.BoxGeometry(0.16, 0.012, 0.012).translate(-2.11, 1.4, -2.65), brass, m);
  b.add(new THREE.BoxGeometry(0.14, 0.006, 0.1).translate(-2.05, 0.983, -2.65), iron(), m);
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
  buildPalazzo(root, kit);
  buildRooms(root);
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
void barrel; void crate; void glowPlane; void TAU; void sstep; void fbm; void cobbleHD; void prop; void quad; void tri; void waterNear; void hash;
