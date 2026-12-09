// The sets of "The Librarian Who Measured the World", our own storybook versions: an Alexandria courtyard with
// whitewashed flat-roofed houses, palms and market stalls round it and the Library's columned portico on its north
// side, desert dunes beyond; the Library reading room (one room plan, scrolls on the shelves); Syene, a desert village
// with a deep stone well whose water holds the noon sun. Eratosthenes' stick and its shadow are hero.ts, posed per
// frame.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, tri, Kit, Ray, setSight, inTheWay, prop, house } from "../../engine/build";
import { ctex, rng, planksHD, rep, jit, cobbleHD, grassHD, stoneHD, roofHD, waterNear, waterFar } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { D0, ROOM, ROOM_H, PZ, WELL, WELL_R, WELL_D, PropPose, V3 } from "./story";
const TRIB_Z = -12.5, TRIB_H = 1.7, TRIB_W = 22, RIVER: V3 = [700, D0, 700], RIVER_W = 96, WATER_Y = 0.05, SEA: V3 = [-700, D0, 1400], CLIFF_Z = -330, BEACH_Z = -312;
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

// ---------------- the square's ground ----------------
/** ground height: the square dead flat, a soft camber off its edge into the lanes */
export const hgt = (x: number, z: number) => 0.02 * (fbm(x * 0.3, z * 0.3) - 0.5);
/** the cobbles: the engine's granite setts times a vertex colour (worn paths, damp shade by the houses, dust by the
 *  rope line), so the 8 m repeat never reads */
const square = (root: THREE.Object3D) => {
  const NX = 140, NZ = 100, X0 = -60, X1 = 60, Z0 = -46, Z1 = 46;
  const pos = new Float32Array((NX + 1) * (NZ + 1) * 3), cl = new Float32Array((NX + 1) * (NZ + 1) * 3), uv = new Float32Array((NX + 1) * (NZ + 1) * 2);
  const c = new THREE.Color();
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const x = X0 + ((X1 - X0) * i) / NX, z = Z0 + ((Z1 - Z0) * j) / NZ, k = j * (NX + 1) + i;
    pos.set([x, D0 - 0.01 + hgt(x, z), z], k * 3);
    const n = fbm(x * 0.07 + 3, z * 0.07 - 2), n2 = vnoise(x * 0.5, z * 0.5);
    c.setRGB(1, 1, 1).multiplyScalar(0.93 + 0.12 * (n - 0.5) + 0.04 * (n2 - 0.5));
    // a worn sandy patch round the middle where the crowd stands, a cooler damp edge by the house fronts
    c.lerp(new THREE.Color("#f4e2c0"), 0.35 * (1 - sstep(8, 16, Math.hypot(x * 0.7, z))));
    const edge = Math.max(sstep(18, 24, -z), sstep(26, 30, z), sstep(38, 44, Math.abs(x)));
    c.lerp(new THREE.Color("#d8c4a0"), 0.3 * edge);
    cl.set([c.r, c.g, c.b], k * 3);
    uv.set([x / 4, z / 4], k * 2);
  }
  const idx: number[] = [];
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, d = a + NX + 1, e = d + 1; idx.push(a, d, b, b, d, e); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(cl, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, lam("squareCobble", () => ({ map: cobbleHD(), vertexColors: true, color: "#f2dfbc" })));
  m.receiveShadow = true; root.add(m);
  // meadow beyond the town
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2), lam("desert", () => ({ map: rep(sandTex(), 300, 300), color: "#f0d9a8" })));
  gr.position.set(0, D0 - 0.06, 0); gr.receiveShadow = true; root.add(gr);
};

// ---------------- the stand of the great and good ----------------
/** red cloth with a gold fringe and a woven border (drapes the stand's front) */
const drapeTex = () => ctex("drape", 1024, 256, (g, r) => {
  g.fillStyle = "#a8262e"; g.fillRect(0, 0, 1024, 256);
  for (let x = 0; x < 1024; x += 64) { const gr = g.createLinearGradient(x, 0, x + 64, 0); gr.addColorStop(0, "rgba(60,0,10,0.28)"); gr.addColorStop(0.5, "rgba(255,180,170,0.12)"); gr.addColorStop(1, "rgba(60,0,10,0.28)"); g.fillStyle = gr; g.fillRect(x, 0, 64, 256); }
  g.fillStyle = "#e3b23c"; g.fillRect(0, 20, 1024, 14); g.fillRect(0, 196, 1024, 10);
  for (let x = 32; x < 1024; x += 128) { g.fillStyle = "#e3b23c"; g.beginPath(); g.moveTo(x, 80); g.lineTo(x + 30, 112); g.lineTo(x, 144); g.lineTo(x - 30, 112); g.closePath(); g.fill(); g.fillStyle = "#1f3f7a"; g.beginPath(); g.arc(x, 112, 9, 0, TAU); g.fill(); }
  for (let x = 0; x < 1024; x += 10) { g.fillStyle = jit(r, "#e3b23c", 0.1); g.fillRect(x, 206, 6, 50); }
});
/** striped canopy cloth, red and cream, scalloped hem */
const canopyTex = () => ctex("canopy", 512, 256, (g) => {
  for (let x = 0; x < 512; x += 64) { g.fillStyle = (x / 64) % 2 ? "#f2e6c8" : "#b8323a"; g.fillRect(x, 0, 64, 256); }
  g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, 200, 512, 56);
});
const buildStand = (b: Batch) => {
  const m = at([0, D0, 0]), hw = TRIB_W / 2, z0 = TRIB_Z - 6, z1 = TRIB_Z, H = TRIB_H;
  const drape = lam("drape", () => ({ map: rep(drapeTex(), 2, 1), side: THREE.DoubleSide }));
  // deck, front and side skirts
  box(b, m, -hw, H - 0.12, z0, hw, H, z1, wood());
  b.add(quad(V(-hw, 0, z1 + 0.02), V(hw, 0, z1 + 0.02), V(hw, H, z1 + 0.02), V(-hw, H, z1 + 0.02), 5.5, 1), drape, m);
  for (const s of [-1, 1]) b.add(s < 0 ? quad(V(-hw - 0.02, 0, z0), V(-hw - 0.02, 0, z1), V(-hw - 0.02, H, z1), V(-hw - 0.02, H, z0), 1.5, 1) : quad(V(hw + 0.02, 0, z1), V(hw + 0.02, 0, z0), V(hw + 0.02, H, z0), V(hw + 0.02, H, z1), 1.5, 1), drape, m);
  // three rising tiers of benches
  for (let k = 0; k < 3; k++) {
    const zz = z1 - 1.4 - k * 1.5, yy = H + k * 0.45;
    if (k) box(b, m, -hw + 0.3, H, zz - 0.75, hw - 0.3, yy, zz + 0.75, woodD());
    box(b, m, -hw + 0.6, yy + 0.4, zz - 0.15, hw - 0.6, yy + 0.48, zz + 0.25, lam("benchCushion", () => ({ color: "#1f3f7a" })));
    for (let x = -hw + 1; x < hw - 0.6; x += 2.4) box(b, m, x, yy, zz - 0.1, x + 0.1, yy + 0.4, zz + 0.2, woodD());
  }
  // the canopy on carved posts, the back cloth with a gold sun
  for (let x = -hw; x <= hw + 0.01; x += hw / 2) for (const z of [z1 - 0.2, z0 + 0.2]) b.add(new THREE.CylinderGeometry(0.1, 0.12, 4.6, 10).translate(x, H + 2.3, z), lam("standPost", () => ({ color: "#e8d6ae" })), m);
  const cm = lam("canopy", () => ({ map: rep(canopyTex(), 4, 1), side: THREE.DoubleSide }));
  b.add(quad(V(-hw - 0.4, H + 4.3, z1 + 0.6), V(hw + 0.4, H + 4.3, z1 + 0.6), V(hw + 0.4, H + 5.4, (z0 + z1) / 2), V(-hw - 0.4, H + 5.4, (z0 + z1) / 2), 4, 1), cm, m);
  b.add(quad(V(hw + 0.4, H + 4.3, z0 - 0.4), V(-hw - 0.4, H + 4.3, z0 - 0.4), V(-hw - 0.4, H + 5.4, (z0 + z1) / 2), V(hw + 0.4, H + 5.4, (z0 + z1) / 2), 4, 1), cm, m);
  b.add(quad(V(-hw - 0.4, H + 3.7, z1 + 0.6), V(hw + 0.4, H + 3.7, z1 + 0.6), V(hw + 0.4, H + 4.3, z1 + 0.6), V(-hw - 0.4, H + 4.3, z1 + 0.6), 4, 0.3), cm, m);
  b.add(quad(V(hw, H, z0), V(-hw, H, z0), V(-hw, H + 4.3, z0), V(hw, H + 4.3, z0), 5.5, 2), drape, m);
  b.add(new THREE.CircleGeometry(1.1, 24).translate(0, H + 3.0, z0 + 0.03), lam("standSun", () => ({ color: "#e3b23c" })), m);
  b.add(new THREE.CircleGeometry(0.8, 24).translate(0, H + 3.0, z0 + 0.04), lam("standSunIn", () => ({ color: "#1f3f7a" })), m);
  // steps up at the east end
  for (let k = 0; k < 6; k++) box(b, m, hw + 0.1, 0, z1 - 1.2 - k * 0.0, hw + 1.6 - k * 0.24, H * (k + 1) / 6, z1 - 0.2, wood());
};

// ---------------- the cathedral towers (over the north roofs) ----------------
const buildCathedral = (b: Batch) => {
  const st = lam("cathStone", () => ({ map: stoneHD("cathStoneHD", ["#d8cdb8", "#cdbfa8", "#e0d4bf", "#c7b9a2"]) }));
  const sl = lam("cathRoof", () => ({ map: roofHD("#8f97a8", true), side: THREE.DoubleSide }));
  const x0 = 14, z0 = -78;
  for (const dx of [-7, 7]) {
    const cx = x0 + dx;
    b.add(boxGeo(V(cx - 3.6, D0, z0 - 3.6), V(cx + 3.6, D0 + 34, z0 + 3.6), 6), st);
    b.add(boxGeo(V(cx - 3.2, D0 + 34, z0 - 3.2), V(cx + 3.2, D0 + 44, z0 + 3.2), 5), st);
    for (const [px, pz] of [[-3.4, -3.4], [3.4, -3.4], [-3.4, 3.4], [3.4, 3.4]]) b.add(new THREE.ConeGeometry(0.5, 3.4, 4).translate(cx + px, D0 + 45.6, z0 + pz), st);
    const sp = new THREE.ConeGeometry(3.6, 22, 8, 1); b.add(sp.translate(cx, D0 + 55, z0), st);
    b.add(new THREE.ConeGeometry(0.35, 2.2, 6).translate(cx, D0 + 67, z0), lam("gold", () => ({ color: "#e3b23c" })));
    // lancet windows: dark slits on the front faces
    for (let k = 0; k < 4; k++) for (const s of [-1.3, 1.3]) b.add(boxGeo(V(cx + s - 0.4, D0 + 8 + k * 7.5, z0 + 3.6), V(cx + s + 0.4, D0 + 12.5 + k * 7.5, z0 + 3.7)), lam("lancet", () => ({ color: "#3a3550" })));
  }
  // the nave between and behind
  b.add(boxGeo(V(x0 - 3.6, D0, z0 - 46), V(x0 + 3.6 + 6, D0 + 22, z0 - 3.6), 6), st);
  b.add(quad(V(x0 - 4.4, D0 + 22, z0 - 3.6), V(x0 - 4.4, D0 + 22, z0 - 46), V(x0 + 6.8, D0 + 31, z0 - 46), V(x0 + 6.8, D0 + 31, z0 - 3.6), 8, 2), sl);
  b.add(tri(V(x0 - 3.6, D0 + 22, z0 - 3.6), V(x0 + 9.6, D0 + 22, z0 - 3.6), V(x0 + 6.8, D0 + 31, z0 - 3.6)), st);
  // the rose window
  b.add(new THREE.CircleGeometry(2.6, 24).translate(x0, D0 + 22, z0 + 3.62), lam("rose", () => ({ color: "#4a5a8a" })));
};

// ---------------- the Pantheon, outside and in ----------------
const panStone = () => lam("panStone", () => ({ map: stoneHD("panStoneHD", ["#eee4cf", "#e6dbc4", "#f2e9d6", "#ddd0b8"]) }));
const panPale = () => lam("panPale", () => ({ color: "#f3ead8" }));
const domeLead = () => lam("panDome", () => ({ map: roofHD("#9aa6b8", true) }));
/** a fluted column (a slightly tapered cylinder with a square cap and base) */
const column = (b: Batch, x: number, y: number, z: number, h: number, r: number, m: THREE.Matrix4 = new THREE.Matrix4()) => {
  b.add(new THREE.CylinderGeometry(r * 0.88, r, h, 16).translate(x, y + h / 2, z), panPale(), m);
  b.add(new THREE.BoxGeometry(r * 2.6, r * 0.5, r * 2.6).translate(x, y + h + r * 0.25, z), panPale(), m);
  b.add(new THREE.BoxGeometry(r * 2.6, r * 0.4, r * 2.6).translate(x, y + r * 0.2, z), panPale(), m);
};
/** outside on the square's north side: steps, a portico of columns under a pediment, the main block, the drum ringed
 *  by columns, the dome and its lantern */
const buildLibrary = (b: Batch) => {
  const z0 = PZ, st = panStone();
  for (let k = 0; k < 4; k++) b.add(boxGeo(V(-17 + k * 0.5, D0, z0 + 6 - k * 0.6), V(17 - k * 0.5, D0 + 0.3 * (k + 1), z0 + 8 - k * 0.6)), st);
  const top = D0 + 1.2;
  b.add(boxGeo(V(-16, D0, z0 - 6), V(16, top, z0 + 6)), st);
  for (let i = 0; i < 6; i++) column(b, -12.5 + i * 5, top, z0 + 4.5, 15, 0.95);
  for (const x of [-12.5, 12.5]) column(b, x, top, z0 - 0.5, 15, 0.95);
  b.add(boxGeo(V(-16, top + 15.6, z0 - 6), V(16, top + 18, z0 + 6.2)), st);
  b.add(tri(V(-16.5, top + 18, z0 + 6.2), V(16.5, top + 18, z0 + 6.2), V(0, top + 25, z0 + 6.2)), st);
  b.add(quad(V(-16.5, top + 18, z0 + 6.2), V(0, top + 25, z0 + 6.2), V(0, top + 25, z0 - 6), V(-16.5, top + 18, z0 - 6)), domeLead());
  b.add(quad(V(0, top + 25, z0 + 6.2), V(16.5, top + 18, z0 + 6.2), V(16.5, top + 18, z0 - 6), V(0, top + 25, z0 - 6)), domeLead());
  // the main block behind, the drum and the dome
  b.add(boxGeo(V(-22, D0, z0 - 46), V(22, D0 + 24, z0 - 6), 6), st);
  // a flat roof with a low parapet and a gilded acroterion on each corner of the pediment
  b.add(boxGeo(V(-22.4, D0 + 24, z0 - 46.4), V(22.4, D0 + 25.2, z0 - 5.6)), panPale());
  for (const x of [-16.5, 16.5]) b.add(new THREE.SphereGeometry(0.9, 12, 8).translate(x, top + 18.6, z0 + 6.2), lam("gold", () => ({ color: "#e3b23c" })));
  b.add(new THREE.SphereGeometry(1.1, 12, 8).translate(0, top + 25.6, z0 + 6.2), lam("gold", () => ({ color: "#e3b23c" })));
  // banners of the Library between the columns
  for (const x of [-10, 10]) b.add(new THREE.PlaneGeometry(2.4, 8).translate(x, top + 9, z0 + 4.0), lam("libBanner", () => ({ color: "#2f6f8f", side: THREE.DoubleSide })));
};
const marble = (key: string, a: string, c: string) => ctex("marble" + key, 512, 512, (g, r) => {
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? a : c; g.fillRect(i * 128, j * 128, 128, 128); }
  g.strokeStyle = "rgba(90,80,90,0.18)"; g.lineWidth = 2;
  for (let k = 0; k < 14; k++) { g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (r() - 0.5) * 120; y += r() * 60; g.lineTo(x, y); } g.stroke(); }
});
const sandTex = () => ctex("sand", 512, 512, (g, r) => {
  g.fillStyle = "#e8cf98"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 3000; k++) { g.fillStyle = r() < 0.5 ? "rgba(180,140,80,0.25)" : "rgba(255,240,200,0.3)"; g.fillRect(r() * 512, r() * 512, 2, 2); }
});
// ---------------- the courtyard ----------------
const WASH = ["#f4ecdc", "#efe2c6", "#f2e6d0", "#e9d6b4", "#f6efe2", "#e4cfa8"];
const DOOR = ["#2f6f8f", "#8a4a2a", "#4a7a5a", "#b8863a"];
/** a whitewashed flat-roofed house facing yaw: a block, a parapet, a door and dark windows, an awning now and then */
const flatHouse = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number) => {
  const across = Math.abs(Math.sin(yaw)) > 0.5, hx = (across ? d : w) / 2 + 0.6, hz = (across ? w : d) / 2 + 0.6;
  if (inTheWay(x - hx, x + hx, D0, D0 + h + 1.2, z - hz, z + hz)) return;
  const m = new THREE.Matrix4().compose(V(x, D0, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(1, 1, 1));
  const hh = h * 0.62, wall = lam("wash" + (si % 6), () => ({ map: stoneHD("washHD", ["#f6efe2", "#efe6d4", "#f8f2e6", "#ebe0cc"]), color: WASH[si % 6] }));
  b.add(boxGeo(V(-w / 2, 0, -d / 2), V(w / 2, hh, d / 2), 4), wall, m);
  b.add(boxGeo(V(-w / 2 - 0.1, hh, -d / 2 - 0.1), V(w / 2 + 0.1, hh + 0.5, d / 2 + 0.1)), wall, m);
  const dark = lam("winDark", () => ({ color: "#3a3046" })), door = lam("door" + (si % 4), () => ({ color: DOOR[si % 4] }));
  b.add(new THREE.BoxGeometry(1.1, 2.1, 0.08).translate(-w * 0.2, 1.05, d / 2 + 0.02), door, m);
  for (const fx of [-0.3, 0.25]) b.add(new THREE.BoxGeometry(0.7, 0.9, 0.06).translate(w * fx + 0.6, hh * 0.68, d / 2 + 0.02), dark, m);
  if (si % 3 === 0) b.add(new THREE.BoxGeometry(w * 0.6, 0.06, 1.2).rotateX(0.25).translate(w * 0.1, 2.6, d / 2 + 0.55), lam("awning" + (si % 4), () => ({ color: DOOR[(si + 1) % 4] })), m);
};
/** a date palm: a leaning ringed trunk and a crown of drooping fronds */
const palm = (b: Batch, x: number, z: number, h: number, seed: number) => {
  const lean = 0.12 * Math.sin(seed * 3.1), dir = seed * 1.7, trunk = lam("palmTrunk", () => ({ color: "#9a7a52" })), leaf = lam("palmLeaf", () => ({ color: "#4f9a4a", side: THREE.DoubleSide }));
  const m = new THREE.Matrix4().compose(V(x, D0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(lean * Math.cos(dir), 0, lean * Math.sin(dir))), V(1, 1, 1));
  b.add(new THREE.CylinderGeometry(0.22, 0.32, h, 8).translate(0, h / 2, 0), trunk, m);
  for (let k = 0; k < 4; k++) b.add(new THREE.TorusGeometry(0.27, 0.04, 4, 10).rotateX(Math.PI / 2).translate(0, h * (0.2 + 0.2 * k), 0), trunk, m);
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * TAU + seed, L = 2.6 + 0.5 * Math.sin(k + seed);
    const g = new THREE.PlaneGeometry(L, 0.5).translate(L / 2, 0, 0).rotateZ(-0.45 - 0.15 * Math.sin(k * 2.3)).rotateY(a).translate(0, h, 0);
    b.add(g, leaf, m);
  }
};
// ---------------- the square ----------------
const buildSquare = (root: THREE.Object3D, kit: Kit) => {
  square(root);
  const b = new Batch(), r = rng(1654), pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  // the houses: north fronts at z = -24 (gaps for two lanes), south at z = 30, west and east at |x| = 44
  const row = (x0: number, x1: number, place: (cx: number, w: number, h: number, si: number) => void, gaps: [number, number][]) => {
    let x = x0;
    while (x < x1) {
      const w = pick([7, 8, 9]), h = pick([9.8, 11.2, 12.6]), cx = x + w / 2;
      if (!gaps.some(([a, c]) => cx > a && cx < c)) place(cx, w, h, Math.floor(r() * 8));
      x += w + 0.25;
    }
  };
  row(-44, 44, (cx, w, h, si) => flatHouse(b, cx, -24 - 4.5, 0, w, 9, h, si), [[-21, 21]]);
  row(-44, 44, (cx, w, h, si) => flatHouse(b, cx, 30 + 4.5, Math.PI, w, 9, h, si), [[-6, -1]]);
  row(-30, 34, (cz, w, h, si) => flatHouse(b, -44 - 4.5, cz, Math.PI / 2, w, 9, h, si), [[-4, 2]]);
  row(-30, 34, (cz, w, h, si) => flatHouse(b, 44 + 4.5, cz, -Math.PI / 2, w, 9, h, si), [[-2, 4]]);
  // the next rows of roofs behind (seen from the crane)
  row(-80, 80, (cx, w, h, si) => flatHouse(b, cx, -42 - r() * 3, 0, w, 9, h + 1.4, si), [[-34, 34]]);
  row(-80, 80, (cx, w, h, si) => flatHouse(b, cx, 48 + r() * 3, Math.PI, w, 9, h, si), []);
  row(-40, 44, (cz, w, h, si) => flatHouse(b, -64 - r() * 3, cz, Math.PI / 2, w, 9, h, si), []);
  row(-40, 44, (cz, w, h, si) => flatHouse(b, 64 + r() * 3, cz, -Math.PI / 2, w, 9, h, si), []);
  buildLibrary(b);
  // stalls, barrels, crates and carts by the houses; lime trees at the corners; banners on the stand
  const I = new THREE.Matrix4();
  for (const [x, z, yaw, n] of [[-30, 22, Math.PI, "stall-red"], [-22, 23, Math.PI, "stall-green"], [26, 22, Math.PI, "stall-green"], [33, 21, Math.PI, "stall-red"], [-34, -17, 0, "stall-green"], [32, -17, 0, "stall-red"]] as const) prop(b, kit, n, x, D0, z, 3.2, yaw);
  for (let i = 0; i < 26; i++) {
    const side = i % 4, x = side < 2 ? -40 + r() * 80 : (side === 2 ? -1 : 1) * (39 + r() * 2), z = side === 0 ? 25.5 + r() * 2 : side === 1 ? -19.5 - r() * 2 : -18 + r() * 40;
    if (inTheWay(x - 0.8, x + 0.8, D0, D0 + 1.5, z - 0.8, z + 0.8, true)) continue;
    if (Math.abs(x) < 22 && z < -10) continue;
    const k = r();
    if (k < 0.4) barrel(b, I, x, z, D0); else if (k < 0.7) { crate(b, I, x, z, D0, 0.6, r()); crate(b, I, x + 0.2, z, D0 + 0.6, 0.45, r()); } else prop(b, kit, "cart", x, D0, z, 2.0, r() * 6);
  }
  for (const [x, z] of [[-36, -16], [36, -15], [-38, 22], [38, 23], [-24, -19], [22, -20], [-14, -20], [14, -21]] as const) if (!inTheWay(x - 1, x + 1, D0, D0 + 8, z - 1, z + 1, true)) palm(b, x, z, 7 + r() * 2, x + z);
  // hills and woods beyond the roofs
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, TAU, 0, Math.PI / 2);
  const hm = [lam("duneA", () => ({ color: "#e8c88e" })), lam("duneB", () => ({ color: "#ddb97c" })), lam("duneC", () => ({ color: "#f0d39c" }))];
  ([[-360, 250, 190, 52, 120], [140, 380, 240, 64, 140], [430, 150, 170, 48, 130], [-440, -130, 190, 44, 150], [-90, -390, 250, 58, 140],
    [320, -330, 210, 54, 130], [520, -60, 160, 40, 120], [-560, 60, 200, 46, 140]] as const).forEach(([x, z, sx, sy, sz], i) =>
    b.add(hill, hm[i % 3], new THREE.Matrix4().compose(V(x, D0 - 2, z), new THREE.Quaternion(), V(sx, sy, sz))));
  for (let i = 0; i < 60; i++) { const a = r() * TAU, d = 100 + r() * 160; palm(b, Math.cos(a) * d * 1.3, Math.sin(a) * d, 8 + r() * 4, i); }
  b.build(root, true);
};

// ---------------- the laboratory and the study (interiors, one plan) ----------------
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
  // a canal-side row of gables (Leiden) or roofs and a dome (Paris)
  g.fillStyle = dusk ? "#3a3550" : "#9a8a7a"; g.fillRect(0, 430, 512, 82);
  for (let x = 0; x < 512; x += 60) { g.fillStyle = dusk ? "#4a4560" : "#b8a890"; g.fillRect(x, 380 - (x % 120 ? 20 : 50), 50, 140); g.beginPath(); g.moveTo(x, 380 - (x % 120 ? 20 : 50)); g.lineTo(x + 25, 350 - (x % 120 ? 20 : 50)); g.lineTo(x + 50, 380 - (x % 120 ? 20 : 50)); g.fill(); }
  if (dusk) for (let i = 0; i < 9; i++) { g.fillStyle = "#ffd98a"; g.fillRect(20 + i * 55, 420, 8, 10); }
});
/** a shelf of rolled scrolls lying in stacks (pale papyrus with red and blue tags) */
const bottles = (b: Batch, m: THREE.Matrix4, x0: number, x1: number, y: number, z: number, seed: number) => {
  const r = rng(seed), paper = ["#efe2c0", "#e6d4a8", "#f4ead0", "#dcc89a"], tags = ["#b8483a", "#3a5a8a", "#c9a46a"];
  for (let x = x0; x < x1 - 0.06; x += 0.13 + r() * 0.05) {
    const n = 1 + Math.floor(r() * 3), c = paper[Math.floor(r() * paper.length)], tg = tags[Math.floor(r() * tags.length)];
    for (let k = 0; k < n; k++) {
      const rr = 0.045 + r() * 0.01, yy = y + rr + k * rr * 1.9, len = 0.3 + r() * 0.08;
      b.add(new THREE.CylinderGeometry(rr, rr, len, 10).rotateX(Math.PI / 2).translate(x, yy, z), lam("scroll" + c, () => ({ color: c })), m);
      b.add(new THREE.CylinderGeometry(rr * 1.06, rr * 1.06, 0.03, 10).rotateX(Math.PI / 2).translate(x, yy, z + len * 0.32), lam("tag" + tg, () => ({ color: tg })), m);
    }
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
  glowPlane(root, [o[0] - 0.8, o[1] + 0.012, o[2] - 1.0], 3.4, 3.0, true, dusk ? 0.35 : 0.22);
  for (const lx of [-3.4, 3.4]) glowPlane(root, [o[0] + lx * 0.98, o[1] + 2.4, o[2] + 1.2], 1.6, 1.6, false, 0.5, lx < 0 ? Math.PI / 2 : -Math.PI / 2);
  glowPlane(root, [o[0] + 2.4, o[1] + 0.012, o[2] - 1.6], 2.2, 2.8, true, dusk ? 0.1 : 0.35);
  glowPlane(root, [o[0] + 1.9, o[1] + 0.81, o[2] - 0.6], 1.0, 1.0, true, dusk ? 0.5 : 0.2);
};

// ---------------- the monastery meadow ----------------
/** a Dutch windmill: a tapering octagonal body, a cap, four lattice sails (static, angled) */
const windmill = (b: Batch, x: number, z: number, s: number, ang: number) => {
  const m = new THREE.Matrix4().compose(V(x, D0, z), new THREE.Quaternion(), V(s, s, s));
  b.add(new THREE.CylinderGeometry(2.2, 3.4, 9, 8).translate(0, 4.5, 0), lam("millBody", () => ({ color: "#6a5a4e" })), m);
  b.add(new THREE.ConeGeometry(2.6, 2.6, 8).translate(0, 10.3, 0), lam("millCap", () => ({ color: "#3a3440" })), m);
  b.add(new THREE.BoxGeometry(1.2, 2.0, 0.1).translate(0, 1.0, 3.2), lam("millDoor", () => ({ color: "#2f5a3a" })), m);
  for (let k = 0; k < 4; k++) {
    const a = ang + (k * Math.PI) / 2;
    const sail = new THREE.BoxGeometry(0.9, 7.5, 0.08).translate(0.55, 4.0, 0).rotateZ(a).translate(0, 9.2, 2.7);
    b.add(sail, lam("millSail", () => ({ color: "#f1ebdc" })), m);
    b.add(new THREE.BoxGeometry(0.16, 8.0, 0.14).translate(0, 4.0, 0).rotateZ(a).translate(0, 9.2, 2.8), woodD(), m);
  }
};
/** the Norfolk river: water between reed banks, a timber staithe on the camera side with the boathouse and the hire
 *  boats' moorings, a slipway, drainage windmills over the flat marsh, alders and willows */
const waterTop = () => lam("riverWater", () => ({ color: "#4f93bf" }));
const waterGlint = () => {
  const m = new THREE.MeshBasicMaterial({ map: rep(waterNear(), 60, 6), transparent: true, opacity: 0.3, depthWrite: false });
  return m;
};
let glint: THREE.Mesh | null = null, seaGlint: THREE.Mesh | null = null;
const buildRiver = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), r = rng(1955), [lx, , lz] = RIVER;
  const X0 = lx - 420, X1 = lx + 420, hw = RIVER_W / 2;
  b.add(new THREE.BoxGeometry(X1 - X0, 0.1, RIVER_W).translate((X0 + X1) / 2, D0 + WATER_Y - 0.05, lz), waterTop());
  // reed banks: a low green lip each side, reed clumps
  const reed = lam("reeds", () => ({ color: "#8aa65a" })), reedD = lam("reedsD", () => ({ color: "#6a8a48" }));
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(X1 - X0, 0.18, 1.2).translate((X0 + X1) / 2, D0 + 0.02, lz + s * (hw + 0.4)), reedD);
  for (let x = X0; x < X1; x += 1.6 + r() * 2.5) for (const s of [-1, 1]) {
    if (s > 0) continue; // the camera bank is the docks
    const h = 0.8 + r() * 0.9;
    b.add(new THREE.ConeGeometry(0.35 + r() * 0.3, h, 5).translate(x, D0 + h / 2, lz + s * (hw + 0.2 + r() * 0.8)), r() < 0.5 ? reed : reedD);
  }
  // Southampton's docks along the camera bank: a long stone-edged quay with bollards, a paved apron behind it
  const qx = lx - 20, qz = lz + hw + 3.0;
  b.add(new THREE.BoxGeometry(320, 0.25, 6).translate(qx, D0 + 0.35, qz), lam("quay", () => ({ map: rep(planksHD(), 30, 0.8), color: "#b8865a" })));
  b.add(new THREE.BoxGeometry(320, 2.2, 0.6).translate(qx, D0 - 0.7, lz + hw - 0.1), lam("quayWall", () => ({ map: stoneHD("quayStoneHD", ["#b8b0a0", "#a8a090", "#c4bcac", "#9c9484"]), color: "#ffffff" })));
  b.add(new THREE.BoxGeometry(320, 0.25, 50).translate(qx, D0 + 0.35, qz + 28), lam("apron", () => ({ map: rep(cobbleHD(), 40, 6), color: "#d8ccb4" })));
  for (let x = qx - 150; x <= qx + 150; x += 8) { b.add(new THREE.CylinderGeometry(0.22, 0.28, 0.7, 10).translate(x, D0 + 0.82, lz + hw + 0.6), iron()); b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 10).translate(x, D0 + 1.18, lz + hw + 0.6), iron()); }
  // railway lines and a few carts along the apron
  for (const z of [qz + 9, qz + 10.4]) b.add(new THREE.BoxGeometry(320, 0.06, 0.1).translate(qx, D0 + 0.5, z), iron());
  // the marsh beyond: drainage ditches, fences, a few farms
  const ditch = lam("ditch", () => ({ color: "#5b8fae" }));
  for (const z of [lz - hw - 24, lz - hw - 52]) b.add(new THREE.BoxGeometry(X1 - X0, 0.04, 1.6).translate((X0 + X1) / 2, D0 + 0.01, z), ditch);
  for (let x = X0; x < X1; x += 3) b.add(new THREE.BoxGeometry(0.1, 1.0, 0.1).translate(x, D0 + 0.5, lz - hw - 15), woodD());
  for (const yy of [0.45, 0.85]) b.add(new THREE.BoxGeometry(X1 - X0, 0.06, 0.05).translate((X0 + X1) / 2, D0 + yy, lz - hw - 15), wood());
  for (let i = 0; i < 50; i++) { const x = X0 + 17 * i; prop(b, kit, i % 3 ? "tree_oak" : "tree_fat", x, D0, lz - hw - 30 + (i % 2) * 3, 7 + r() * 3, r() * 6); }
  // dock sheds and warehouses behind the apron; a town of roofs beyond
  for (let x = -160; x <= 120; x += 22) house(b, lx + x + 6 * r(), lz + hw + 30 + 4 * r(), Math.PI, 16 + 4 * r(), 12, 9 + 4 * r(), 1 + Math.floor(r() * 3));
  for (let i = 0; i < 24; i++) house(b, lx - 200 + 18 * i + 6 * r(), lz + hw + 60 + 20 * r(), Math.PI + 0.3 * (r() - 0.5), 9, 8, 7 + 5 * r(), 1 + (i % 4));
  for (const [x, z] of [[-120, -90], [80, -100], [210, -110]] as const) house(b, lx + x, lz + z, r() * 6, 9, 7, 8, 3 + (Math.abs(x) % 3));
  void windmill;
  for (let i = 0; i < 90; i++) { const a = Math.PI + r() * Math.PI, d = 170 + r() * 160; prop(b, kit, ["tree_default", "tree_oak", "tree_fat"][i % 3], lx + Math.cos(a) * d, D0, lz + Math.sin(a) * d, 8 + r() * 5, r() * 6); }
  b.build(root, true);
  glint = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, RIVER_W).rotateX(-Math.PI / 2), waterGlint());
  glint.position.set((X0 + X1) / 2, D0 + WATER_Y + 0.006, lz); glint.layers.set(NOINK); root.add(glint);
};

/** the Channel: open sea to the horizon, the white cliffs of Dover with green tops, a shingle beach under them */
const buildSea = (root: THREE.Object3D) => {
  const b = new Batch(), [sx, , sz] = SEA;
  b.add(new THREE.BoxGeometry(2400, 0.1, 2400).translate(sx, D0 + WATER_Y - 0.05, sz), lam("seaWater", () => ({ color: "#3f86b4" })));
  const chalk = lam("chalk", () => ({ map: stoneHD("chalkHD", ["#f4f1e6", "#ebe6d6", "#f8f6ee", "#e2dccb"], "#cfc7b2"), color: "#ffffff" })), top = lam("cliffTop", () => ({ map: grassHD(), color: "#a8c47e" }));
  for (let k = -12; k <= 12; k++) {
    const x = sx + k * 24, h = 36 + 8 * Math.sin(k * 1.7) + 4 * Math.cos(k * 3.1), z = sz + CLIFF_Z - 6 * Math.cos(k * 0.9);
    b.add(new THREE.BoxGeometry(25, h, 30).translate(x, D0 + h / 2, z - 15), chalk);
    b.add(new THREE.BoxGeometry(25.4, 1.2, 30.4).translate(x, D0 + h + 0.5, z - 15), top);
  }
  b.add(new THREE.BoxGeometry(620, 0.5, 26).translate(sx, D0 + 0.0, sz + BEACH_Z - 4), lam("shingle", () => ({ map: rep(cobbleHD(), 60, 3), color: "#c9bca0" })));
  b.build(root, true);
  seaGlint = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: rep(waterFar(), 140, 140), transparent: true, opacity: 0.18, depthWrite: false }));
  seaGlint.position.set(sx, D0 + WATER_Y + 0.006, sz); seaGlint.layers.set(NOINK); root.add(seaGlint);
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), I = new THREE.Matrix4(), g = new THREE.Group();
  if (name === "barrels") { barrel(b, I, 0, 0); barrel(b, I, 0.66, 0.18, 0, 0.92); crate(b, I, -0.3, 0.7, 0, 0.62, 0.3); }
  else if (name === "post") { b.add(new THREE.CylinderGeometry(0.08, 0.1, 1.2, 8).translate(0, 0.6, 0), woodD(), I); b.add(new THREE.TorusGeometry(0.08, 0.02, 6, 12).translate(0.1, 1.0, 0), iron(), I); }
  else if (name === "well") {
    b.add(new THREE.CylinderGeometry(0.75, 0.8, 0.8, 18).translate(0, 0.4, 0), lam("wellStone", () => ({ map: stoneHD("monkStoneHD", ["#e8dcc4", "#ddd0b6", "#efe4ce", "#d6c8ac"]) })), I);
    for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.1, 1.6, 0.1).translate(s * 0.7, 1.2, 0), woodD(), I);
    b.add(new THREE.BoxGeometry(1.7, 0.1, 0.12).translate(0, 2.0, 0), woodD(), I);
    b.add(new THREE.CylinderGeometry(0.16, 0.13, 0.26, 10).translate(0.1, 1.45, 0), lam("barrel", () => ({ color: "#c08a5a" })), I);
  }
  else if (name === "books") {
    const cols = ["#8a3a3a", "#3a5a8a", "#4a7a4a", "#c9a46a"];
    for (let k = 0; k < 6; k++) b.add(new THREE.BoxGeometry(0.42 - k * 0.02, 0.09, 0.3).rotateY(k * 0.3).translate(0, 0.045 + k * 0.09, 0), lam("book" + cols[k % 4], () => ({ color: cols[k % 4] })), I);
  }
  else if (name === "crates") { crate(b, I, 0, 0, 0, 0.7, 0.2); crate(b, I, 0.75, 0.1, 0, 0.6, 0.5); crate(b, I, 0.3, 0.05, 0.7, 0.5, 0.9); barrel(b, I, -0.7, 0.3); }
  else return null;
  b.build(g, false);
  g.scale.setScalar(s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};

// ---------------- Syene: the desert village and its well ----------------
const buildWell = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(WELL), r = rng(240);
  const stone = lam("wellStone", () => ({ map: stoneHD("wellStoneHD", ["#e2cfa8", "#d6c098", "#ead8b4", "#ccb48a"]) }));
  // the well: a ring wall a metre high, the shaft (seen from inside), dark water with the sun in it
  b.add(new THREE.CylinderGeometry(WELL_R + 0.3, WELL_R + 0.35, 1.0, 28, 1, true).translate(0, 0.5, 0), stone, m);
  b.add(new THREE.CylinderGeometry(WELL_R, WELL_R, WELL_D + 1.0, 28, 1, true).translate(0, 1.0 - (WELL_D + 1.0) / 2, 0), lam("wellShaft", () => ({ map: stoneHD("wellStoneHD", ["#e2cfa8", "#d6c098", "#ead8b4", "#ccb48a"]), color: "#a89878", side: THREE.BackSide })), m);
  b.add(new THREE.RingGeometry(WELL_R, WELL_R + 0.3, 28).rotateX(-Math.PI / 2).translate(0, 1.0, 0), stone, m);
  b.add(new THREE.CircleGeometry(WELL_R, 28).rotateX(-Math.PI / 2).translate(0, -WELL_D, 0), lam("wellWater", () => ({ color: "#2f5f7f" })), m);
  b.add(new THREE.CircleGeometry(WELL_R * 0.45, 24).rotateX(-Math.PI / 2).translate(0.05, -WELL_D + 0.01, 0.02), glow("wellSun", "#fff2b0", 2.2), m);
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.12, 1.9, 0.12).translate(s * (WELL_R + 0.15), 1.9, 0), woodD(), m);
  b.add(new THREE.BoxGeometry(2 * WELL_R + 0.6, 0.12, 0.14).translate(0, 2.85, 0), woodD(), m);
  b.add(new THREE.CylinderGeometry(0.16, 0.13, 0.26, 10).translate(-0.6, 1.15, 0.9), lam("barrel", () => ({ color: "#c08a5a" })), m);
  // mud-brick houses round a dusty yard, palms, a road running east to west south of the well
  const mud = ["#d9b47e", "#cfa66e", "#e2c08c"];
  for (const [x, z, w, d, h, yaw] of [[-7, -6, 5, 4, 3.2, 0.2], [-1, -9, 6, 4, 3.6, 0], [6, -7, 5, 5, 3.0, -0.3], [9, 1, 4, 4, 2.8, -1.2], [-10.5, -2.6, 4, 4, 3.0, 1.3]] as const) {
    const mm = new THREE.Matrix4().compose(V(WELL[0] + x, D0, WELL[2] + z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(1, 1, 1));
    const wall = lam("mud" + (Math.abs(x) % 3), () => ({ map: stoneHD("mudHD", ["#f0dcb4", "#e8d2a6", "#f4e2c0", "#e2caa0"]), color: mud[Math.abs(x) % 3] }));
    b.add(boxGeo(V(-w / 2, 0, -d / 2), V(w / 2, h, d / 2), 3), wall, mm);
    b.add(new THREE.BoxGeometry(0.9, 1.8, 0.06).translate(0, 0.9, d / 2 + 0.02), lam("winDark", () => ({ color: "#3a3046" })), mm);
  }
  for (const [x, z] of [[-4, -3], [4.5, -4], [-11, -9], [12, -3], [-6, 8], [7, 9], [-16, 4], [16, 7]] as const) palm(b, WELL[0] + x, WELL[2] + z, 6 + 2 * r(), x * z);
  b.build(root, true);
  glowPlane(root, [WELL[0], WELL[1] - WELL_D + 0.02, WELL[2]], WELL_R * 1.6, WELL_R * 1.6, true, 0.6);
};

// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  setSight(rays);
  buildSquare(root, kit);
  setSight([]);
  buildRoom(root, ROOM, "library", "#d9c49a", "rgba(120,90,50,0.12)", false, ROOM_H, "stone", true);
  buildWell(root);
};
void buildRiver; void buildSea; void buildStand; void buildCathedral; void TRIB_W; void CLIFF_Z; void BEACH_Z; void RIVER_W; void WATER_Y; void SEA; void RIVER;
/** chimney smoke columns: [top, puffs] */
export const SMOKE: [V3, number][] = [];

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(id: number, p: PropPose) {
    this.hero.update(id, p);
    const m = (glint?.material as THREE.MeshBasicMaterial | undefined)?.map, n = (seaGlint?.material as THREE.MeshBasicMaterial | undefined)?.map;
    if (m) m.offset.set(p.t * 0.02, p.t * 0.01);
    if (n) n.offset.set(p.t * 0.004, p.t * 0.003);
  }
}
void wood;
