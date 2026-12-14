// The sets of "Saved by Letting the Sea In", our own storybook versions: Kiel harbour in 1851 (a timber quay on the
// camera side with brick warehouses behind it, the water, a stone quay on the far bank with gabled warehouses, a church
// spire and two moored sailing ships), the bottom of the harbour (soft mud with ripples and pebbles, rocks, weed, old
// pier piles, a lost anchor, shafts of light from the bright surface far above, caustics wobbling on the mud), the
// inside of the boat as a cutaway (riveted iron walls and ribs, a plank floor, the hatch overhead with its ladder, a
// lantern, portholes glowing sea-green), the museum hall (polished floor, tall windows, a rope barrier), and the
// floating crane that lifts the boat years later. The boat, the water inside, the valves and the treadwheel are
// hero.ts, posed per frame.
import * as THREE from "three";
import { Batch, V, lam, Kit, Ray, setSight, prop, house } from "../../engine/build";
import { ctex, rng, planksHD, rep, jit, cobbleHD, stoneHD, roofHD, waterNear } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { D0, RIVER, RIVER_W, STAITHE, WATER_Y, UW, UW_H, IN, IN_Y, IN_R, IN_L, HATCH_X, WHEEL_X, MU, PropPose, V3 } from "./story";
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

// ---------------- materials + helpers ----------------
const glow = (key: string, col: string, k: number) => lam("glow" + key, () => ({ color: "#000000", emissive: new THREE.Color(col).multiplyScalar(k) }));
const wood = () => lam("plankWood", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#c49a70" }));
const woodD = () => lam("plankWoodD", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#8a6448" }));
const iron = () => lam("setIron", () => ({ color: "#4a4e5a" }));
const brass = () => lam("setBrass", () => ({ color: "#e8b04a" }));
const poolTex = (key: string, c0: string, c1: string) => ctex(key, 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, c0); gr.addColorStop(0.5, c1); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const lightPool = () => poolTex("lightPool", "rgba(255,214,150,0.85)", "rgba(255,190,120,0.3)");
const seaPool = () => poolTex("seaPool", "rgba(140,240,230,0.8)", "rgba(100,210,210,0.25)");
const glowPlane = (root: THREE.Object3D, p: V3, w: number, h: number, flat: boolean, k: number, yaw = Math.PI, tex = lightPool()) => {
  const g = new THREE.PlaneGeometry(w, h); if (flat) g.rotateX(-Math.PI / 2); else g.rotateY(yaw);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.position.set(...p); m.layers.set(NOINK); root.add(m);
  return m;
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
const I4 = new THREE.Matrix4();

export const hgt = (x: number, z: number) => 0.02 * (fbm(x * 0.3, z * 0.3) - 0.5);

// ---------------- Kiel harbour, 1851 ----------------
const waterTop = () => lam("riverWater", () => ({ color: "#3f86b0" }));
let glint: THREE.Mesh | null = null;
/** a moored sailing ship: dark hull with a yellow strake, three masts with furled sails and yards, bow toward -x */
const ship = (b: Batch, x: number, z: number, s: number, hullCol: string) => {
  const m = new THREE.Matrix4().compose(V(x, D0 + WATER_Y, z), new THREE.Quaternion(), V(s, s, s));
  b.add(new THREE.BoxGeometry(22, 2.6, 5.4).translate(0, 0.9, 0), lam("shipHull" + hullCol, () => ({ color: hullCol })), m);
  b.add(new THREE.ConeGeometry(2.7, 5, 4, 1).rotateZ(Math.PI / 2).rotateX(Math.PI / 4).scale(1, 0.68, 1).translate(-13.4, 1.05, 0), lam("shipHull" + hullCol, () => ({ color: hullCol })), m);
  b.add(new THREE.BoxGeometry(22.2, 0.35, 5.5).translate(0, 1.9, 0), lam("shipStrake", () => ({ color: "#e8c04a" })), m);
  b.add(new THREE.BoxGeometry(5, 1.4, 5.0).translate(8.4, 2.9, 0), lam("shipHouse", () => ({ color: "#8a5a38" })), m);
  for (const [mx, h] of [[-6, 17], [1, 19], [7, 14]] as const) {
    b.add(new THREE.CylinderGeometry(0.16, 0.24, h, 8).translate(mx, 2.2 + h / 2, 0), woodD(), m);
    for (const yy of [0.45, 0.72, 0.92]) {
      const w = 9 * (1.15 - yy);
      b.add(new THREE.CylinderGeometry(0.08, 0.08, w, 6).rotateX(Math.PI / 2).translate(mx, 2.2 + h * yy, 0), woodD(), m);
      b.add(new THREE.CylinderGeometry(0.22, 0.22, w * 0.9, 8).rotateX(Math.PI / 2).translate(mx + 0.1, 2.2 + h * yy - 0.25, 0), lam("furled", () => ({ color: "#efe4c8" })), m);
    }
  }
  b.add(new THREE.CylinderGeometry(0.1, 0.12, 8, 6).rotateZ(-1.2).translate(-15, 4.2, 0), woodD(), m);
};
const buildHarbour = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), r = rng(1851), [lx, , lz] = RIVER;
  const X0 = lx - 420, X1 = lx + 420, hw = RIVER_W / 2;
  // the water is wider here: the harbour basin runs 60 m out to the far quay
  const FAR = -48;
  b.add(new THREE.BoxGeometry(X1 - X0, 0.1, hw - FAR).translate((X0 + X1) / 2, D0 + WATER_Y - 0.05, lz + (hw + FAR) / 2), waterTop());
  // the camera-side quay: timber deck on piles, mooring posts, bollards, crates and nets
  const sx = lx + STAITHE;
  b.add(new THREE.BoxGeometry(90, 0.3, 7).translate(sx - 4, D0 + 0.32, lz + hw + 3.4), lam("quay", () => ({ map: rep(planksHD(), 9, 0.9), color: "#b8865a" })));
  b.add(new THREE.BoxGeometry(90, 0.7, 0.3).translate(sx - 4, D0 - 0.15, lz + hw - 0.05), woodD());
  for (let x = sx - 48; x <= sx + 40; x += 3) b.add(new THREE.CylinderGeometry(0.14, 0.16, 1.6, 8).translate(x, D0 + 0.1, lz + hw - 0.1), woodD());
  for (let x = sx - 40; x <= sx + 36; x += 9) { b.add(new THREE.CylinderGeometry(0.16, 0.2, 0.55, 10).translate(x, D0 + 0.74, lz + hw + 0.5), iron()); b.add(new THREE.SphereGeometry(0.2, 10, 6).scale(1, 0.5, 1).translate(x, D0 + 1.02, lz + hw + 0.5), iron()); }
  for (let k = 0; k < 9; k++) { const x = sx - 34 + k * 8.5 + r() * 3; barrel(b, I4, x, lz + hw + 5.8 + r() * 0.6, D0 + 0.47); if (k % 2) crate(b, I4, x + 1, lz + hw + 6.1, D0 + 0.47, 0.7, r()); }
  // brick warehouses behind the quay, gables to the water
  for (let k = 0; k < 9; k++) house(b, sx - 44 + k * 11 + r() * 1.5, lz + hw + 13.5, Math.PI, 9.5, 8, 9 + r() * 4, 2 + (k % 3));
  // the far quay: a stone wall, warehouses, a church spire, trees behind
  const fz = lz + FAR;
  b.add(new THREE.BoxGeometry(X1 - X0, 1.6, 6).translate((X0 + X1) / 2, D0 - 0.1, fz - 3), lam("farQuay", () => ({ map: rep(stoneHD("quayStone", ["#b8ad9c", "#a89c8a", "#c4b9a8", "#9c907e"], "#7a7062"), 60, 1), color: "#d0c4b0" })));
  for (let k = 0; k < 26; k++) house(b, sx - 130 + k * 10.5 + r() * 2, fz - 12, 0, 9, 9, 10 + r() * 6, k % 4);
  const ch = new THREE.Matrix4().setPosition(sx + 22, D0, fz - 26);
  b.add(new THREE.BoxGeometry(6, 24, 6).translate(0, 12, 0), lam("church", () => ({ map: rep(stoneHD("churchBrick", ["#b8573a", "#a84a32", "#c4644a", "#9c4430"], "#7a3a2a"), 2, 6), color: "#ffffff" })), ch);
  b.add(new THREE.ConeGeometry(4.4, 14, 4).rotateY(Math.PI / 4).translate(0, 31, 0), lam("spire", () => ({ color: "#4f8a78" })), ch);
  for (let i = 0; i < 60; i++) { const x = sx - 200 + i * 7 + r() * 4; prop(b, kit, i % 3 ? "tree_oak" : "tree_fat", x, D0, fz - 34 - r() * 20, 8 + r() * 4, r() * 6); }
  // two sailing ships moored at the far quay, a rowing boat
  ship(b, sx - 22, fz + 6, 1, "#2e3440");
  ship(b, sx + 34, fz + 7, 0.9, "#5a3a2a");
  const rb = new THREE.Matrix4().setPosition(sx + 10, D0 + WATER_Y, lz - 4);
  b.add(new THREE.BoxGeometry(4, 0.6, 1.4).translate(0, 0.1, 0), lam("rowboat", () => ({ color: "#c8573a" })), rb);
  b.add(new THREE.BoxGeometry(3.6, 0.1, 1.1).translate(0, 0.42, 0), wood(), rb);
  b.build(root, true);
  glint = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, hw - FAR).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: rep(waterNear(), 60, 8), transparent: true, opacity: 0.3, depthWrite: false }));
  glint.position.set((X0 + X1) / 2, D0 + WATER_Y + 0.006, lz + (hw + FAR) / 2); glint.layers.set(NOINK); root.add(glint);
};

/** the floating crane (shot 25): a barge with a winch house and a tall timber A-frame leaning over the water */
let crane: THREE.Group | null = null;
const buildCrane = (root: THREE.Object3D) => {
  crane = new THREE.Group(); root.add(crane);
  const b = new Batch(), x = RIVER[0] + STAITHE - 14, z = RIVER[2] - 7.5;
  const m = new THREE.Matrix4().setPosition(x, D0 + WATER_Y, z);
  b.add(new THREE.BoxGeometry(14, 1.4, 7).translate(0, 0.2, 0), lam("barge", () => ({ color: "#4a3a30" })), m);
  b.add(new THREE.BoxGeometry(14.2, 0.2, 7.2).translate(0, 0.95, 0), wood(), m);
  b.add(new THREE.BoxGeometry(4, 2.6, 3.4).translate(4, 2.3, -1.4), lam("winchHouse", () => ({ color: "#c8573a" })), m);
  b.add(new THREE.BoxGeometry(4.4, 0.25, 3.8).translate(4, 3.7, -1.4), lam("winchRoof", () => ({ color: "#3a3440" })), m);
  // the A-frame: two legs from the deck's near edge leaning out over the boat, a back stay to the deck
  const top = V(0, 17.2, 6.3);
  for (const s of [-1, 1]) {
    const foot = V(s * 4.2, 1.0, 2.4), d = top.clone().sub(foot), L = d.length();
    const g = new THREE.CylinderGeometry(0.22, 0.3, L, 8).translate(0, L / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(foot.x, foot.y, foot.z);
    b.add(g, woodD(), m);
  }
  { const foot = V(0, 1.0, -3.2), d = top.clone().sub(foot), L = d.length(); const g = new THREE.CylinderGeometry(0.07, 0.07, L, 6).translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(foot.x, foot.y, foot.z); b.add(g, iron(), m); }
  b.add(new THREE.BoxGeometry(8.6, 0.4, 0.4).translate(0, 17.2, 6.3), woodD(), m);
  b.build(crane, true);
};

// ---------------- the bottom of the harbour ----------------
/** soft grey-green mud: ripples, pebbles, shell bits */
const mudTex = () => ctex("harbourMud", 1024, 1024, (g, r) => {
  g.fillStyle = "#8a9a78"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 900; i++) { g.fillStyle = jit(r, r() < 0.5 ? "#7e8e6c" : "#98a884", 0.08); const x = r() * 1024, y = r() * 1024, s = 10 + r() * 50; g.beginPath(); g.ellipse(x, y, s, s * 0.6, r() * 3, 0, TAU); g.fill(); }
  g.strokeStyle = "rgba(60,74,52,0.35)"; g.lineWidth = 4;
  for (let y = 0; y < 1024; y += 34) { g.beginPath(); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, y + 8 * Math.sin(x * 0.02 + y * 0.3)); g.stroke(); }
  for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.3 ? "#e8e0d0" : jit(r, "#6a6a62", 0.2); const x = r() * 1024, y = r() * 1024, s = 3 + r() * 8; g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, TAU); g.fill(); }
});
/** the bright rippled surface seen from below: a soft disc, mesh of light */
const surfTex = () => ctex("underSurface", 1024, 1024, (g, r) => {
  const gr = g.createRadialGradient(512, 512, 0, 512, 512, 512); gr.addColorStop(0, "rgba(220,255,250,1)"); gr.addColorStop(0.55, "rgba(160,235,235,0.85)"); gr.addColorStop(1, "rgba(80,170,190,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineWidth = 5;
  for (let i = 0; i < 140; i++) { const x = r() * 1024, y = r() * 1024, w = 40 + r() * 90; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + w * 0.3, y - 14, x + w * 0.7, y + 14, x + w, y); g.stroke(); }
});
/** caustics: a web of light lines (additive, scrolls) */
const causticTex = () => ctex("caustics", 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(210,255,235,0.55)"; g.lineWidth = 5; g.lineJoin = "round";
  const pts: [number, number][] = []; for (let i = 0; i < 46; i++) pts.push([r() * 512, r() * 512]);
  for (const [x, y] of pts) {
    const near = pts.map((q) => [q, Math.hypot(q[0] - x, q[1] - y)] as const).sort((a, b) => a[1] - b[1]).slice(1, 4);
    for (const [q] of near) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + q[0]) / 2 + (r() - 0.5) * 30, (y + q[1]) / 2 + (r() - 0.5) * 30, q[0], q[1]); g.stroke(); }
  }
});
/** a shaft of light from the surface: bright at the top, fading down, soft edges */
const shaftTex = () => ctex("lightShaft", 128, 512, (g) => {
  for (let x = 0; x < 128; x++) {
    const e = Math.sin((x / 127) * Math.PI) ** 2;
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, `rgba(200,255,245,${0.55 * e})`); gr.addColorStop(1, "rgba(200,255,245,0)");
    g.fillStyle = gr; g.fillRect(x, 0, 1, 512);
  }
});
let caustic: THREE.Mesh | null = null;
const shafts: { m: THREE.Mesh; k: number }[] = [];
const rock = (b: Batch, m: THREE.Matrix4, x: number, z: number, s: number, seed: number) => {
  const g = new THREE.IcosahedronGeometry(s, 2).scale(1.3, 0.55, 1).rotateY(seed * 2.1).translate(x, s * 0.22, z);
  b.add(g, lam("rockUW" + (seed % 3), () => ({ color: ["#6a7a72", "#7c8a7e", "#5e6c68"][seed % 3] })), m);
};
const weed = (b: Batch, m: THREE.Matrix4, x: number, z: number, h: number, seed: number) => {
  const cols = ["#3f8a4a", "#5aa84e", "#2f6e48", "#8ab84a"];
  for (let k = 0; k < 5; k++) {
    const a = seed * 1.7 + k * 1.3, hh = h * (0.6 + 0.4 * hash(seed, k)), lean = 0.12 * Math.sin(a);
    // a curved kelp ribbon: a tapering tube along a gentle S-curve
    const bend = 0.35 * (hash(seed, k + 9) - 0.5) + lean, pts: THREE.Vector3[] = [];
    for (let j = 0; j <= 6; j++) { const u = j / 6; pts.push(V(Math.sin(u * 2.4 + a) * 0.12 + bend * u * u * hh, u * hh, Math.cos(u * 2.0 + a) * 0.06)); }
    const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.06 + 0.03 * hash(k, seed), 6, false);
    const tp = tg.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < tp.count; i++) { const y = tp.getY(i), c = pts[Math.min(6, Math.round((y / hh) * 6))]; const f = 1 - 0.75 * Math.min(1, Math.max(0, y / hh)); tp.setX(i, c.x + (tp.getX(i) - c.x) * f); tp.setZ(i, c.z + (tp.getZ(i) - c.z) * f); }
    tg.computeVertexNormals();
    b.add(tg.translate(x + 0.18 * Math.cos(a), 0, z + 0.18 * Math.sin(a)), lam("weed" + (k % 4), () => ({ color: cols[k % 4] })), m);
  }
};
const buildUnder = (root: THREE.Object3D) => {
  const b = new Batch(), r = rng(16), [ux, uy, uz] = UW, m = new THREE.Matrix4().setPosition(ux, uy, uz);
  // the mud: a gently rolling plane
  const N = 90, S = 220, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = -S / 2 + (S * i) / N, z = -S / 2 + (S * j) / N, d = Math.hypot(x, z);
    const y = 0.5 * (fbm(x * 0.06 + 3, z * 0.06) - 0.5) * Math.min(1, d / 8) + 0.004 * Math.max(0, d - 30) ** 1.4;
    pos.push(x, y - 0.02, z); uv.push(x / 9, z / 9);
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, c = a + N + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
  const mg = new THREE.BufferGeometry(); mg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); mg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); mg.setIndex(idx); mg.computeVertexNormals();
  const mud = new THREE.Mesh(mg, lam("mudUW", () => ({ map: mudTex() }))); mud.position.set(ux, uy, uz); mud.receiveShadow = true; root.add(mud);
  // a dip where the boat lies, a small mound of silt pushed up round it
  b.add(new THREE.SphereGeometry(1, 20, 10).scale(5.2, 0.35, 2.0).translate(0.4, -0.12, 0), lam("silt", () => ({ map: rep(mudTex(), 0.4, 0.4), color: "#a8b494" })), m);
  // rocks, weed, shells
  for (let i = 0; i < 70; i++) {
    const a = r() * TAU, d = 4 + r() * 40, x = Math.cos(a) * d, z = Math.sin(a) * d - 2;
    if (Math.abs(x) < 5 && Math.abs(z) < 3) continue;
    if (i % 3) rock(b, m, x, z, 0.3 + r() * 1.1, i); else weed(b, m, x, z, 1.2 + r() * 2.2, i);
  }
  for (const [x, z, h] of [[-5.6, -2.4, 2.6], [-6.4, -1.4, 3.2], [5.8, -2.8, 2.2], [6.8, -1.6, 2.8], [-2.8, -3.8, 1.8], [3.2, -4.2, 2.4], [-8.4, 2.6, 2.2], [8.6, 3.4, 2.0]] as const) weed(b, m, x, z, h, Math.round(x * 7 + z));
  for (const [x, z, s] of [[-4.6, -3.2, 0.9], [4.6, -3.6, 1.2], [-7.2, 1.4, 0.7], [7.4, -0.4, 0.8], [2.2, -5.2, 0.6], [-1.6, 4.6, 0.5]] as const) rock(b, m, x, z, s, Math.round(s * 10));
  // old pier piles rising out of sight, crusted with mussels (far back, half lost in the murk)
  for (let k = 0; k < 0; k++) {
    const x = -20 + k * 5.2, z = -24 - (k % 2) * 1.6;
    b.add(new THREE.CylinderGeometry(0.3, 0.34, UW_H + 2, 10).translate(x, (UW_H + 2) / 2, z), lam("pileUW", () => ({ map: rep(timberTex(), 1, 4), color: "#6a5a48" })), m);
    for (let j = 0; j < 4; j++) b.add(new THREE.SphereGeometry(0.36, 8, 6).scale(1, 0.5, 1).translate(x, 0.6 + j * 0.9, z), lam("mussels", () => ({ color: "#2a2e3e" })), m);
  }
  // a lost anchor, a sunken barrel, a bottle
  const an = new THREE.Matrix4().compose(V(ux + 3.6, uy + 0.25, uz + 2.6), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2 - 0.25, 0.3, 0.2)), V(1, 1, 1));
  b.add(new THREE.CylinderGeometry(0.07, 0.07, 1.8, 8).translate(0, 0.9, 0), lam("anchorIron", () => ({ color: "#5a4a44" })), an);
  b.add(new THREE.TorusGeometry(0.62, 0.08, 6, 16, Math.PI).rotateZ(Math.PI).translate(0, 0.3, 0), lam("anchorIron", () => ({ color: "#5a4a44" })), an);
  b.add(new THREE.TorusGeometry(0.16, 0.04, 6, 12).translate(0, 1.95, 0), lam("anchorIron", () => ({ color: "#5a4a44" })), an);
  barrel(b, new THREE.Matrix4().compose(V(ux - 4.2, uy + 0.25, uz + 3.0), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0.6)), V(1, 1, 1)), 0, 0, -0.4);
  b.add(new THREE.CylinderGeometry(0.05, 0.07, 0.3, 8).rotateZ(1.4).translate(1.9, 0.07, 3.6), lam("bottle", () => ({ color: "#4a8a5a" })), m);
  // two ship hulls far above, dark against the bright surface
  for (const [x, z, s] of [[-10, -6, 1], [14, 4, 0.8]] as const) b.add(new THREE.SphereGeometry(1, 16, 8).scale(9 * s, 1.6 * s, 2.4 * s).translate(x, UW_H - 0.6, z), lam("hullBelow", () => ({ color: "#1e2a34" })), m);
  b.build(root, true);
  // the bright surface far above, the light shafts, the caustics
  const surf = new THREE.Mesh(new THREE.PlaneGeometry(140, 140).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: surfTex(), transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  surf.position.set(ux, uy + UW_H, uz); surf.layers.set(NOINK); root.add(surf);
  const st = shaftTex();
  for (let k = 0; k < 9; k++) {
    const w = 1.6 + 1.8 * hash(k, 3), g = new THREE.PlaneGeometry(w, UW_H + 4).translate(0, -(UW_H + 4) / 2, 0).rotateZ(0.32).rotateY(0.3 + k * 0.7);
    const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: st, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    mesh.position.set(ux - 12 + k * 3.2 + 2 * hash(k, 5), uy + UW_H, uz - 6 + 10 * hash(k, 7)); mesh.layers.set(NOINK); root.add(mesh);
    shafts.push({ m: mesh, k });
  }
  caustic = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: rep(causticTex(), 7, 7), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  caustic.position.set(ux, uy + 0.05, uz); caustic.layers.set(NOINK); root.add(caustic);
};

// ---------------- inside the boat (a cutaway: the near half of the hull is left off) ----------------
const wallTex = () => ctex("insideIron", 512, 512, (g, r) => {
  g.fillStyle = "#4e5a66"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 200; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,240,0.05)" : "rgba(0,0,0,0.07)"; g.fillRect(r() * 512, r() * 512, 10 + r() * 40, 6 + r() * 20); }
  for (let k = 0; k < 10; k++) { const x = r() * 512, y = r() * 512, h = 60 + r() * 120, gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, "rgba(140,80,40,0.4)"); gr.addColorStop(1, "rgba(140,80,40,0)"); g.fillStyle = gr; g.fillRect(x, y, 10, h); }
  g.strokeStyle = "#3a4442"; g.lineWidth = 6;
  for (let y = 0; y <= 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  g.fillStyle = "#a8b4b0";
  for (let y = 0; y <= 512; y += 128) for (let x = 8; x < 512; x += 22) { g.beginPath(); g.arc(x, y + 12, 4.5, 0, TAU); g.fill(); }
  for (let x = 0; x <= 512; x += 128) for (let y = 8; y < 512; y += 22) { g.beginPath(); g.arc(x + 12, y, 4.5, 0, TAU); g.fill(); }
});
/** the lantern's light on the walls, and the glow of the portholes */
let lanternGlow: THREE.Mesh | null = null;
const buildInside = (root: THREE.Object3D) => {
  const b = new Batch(), [ix, iy, iz] = IN, m = new THREE.Matrix4().setPosition(ix, iy, iz);
  const ax = iy + IN_Y; // the hull's axis height
  // the shell (inside faces only, so the near half never shows from the cutaway side), end walls
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(IN_R, IN_R, IN_L, 48, 1, true).rotateZ(Math.PI / 2), lam("insideWall", () => ({ map: rep(wallTex(), 3, 2), side: THREE.BackSide })));
  shell.position.set(ix, ax, iz); shell.receiveShadow = true; root.add(shell);
  for (const s of [-1, 1]) b.add(new THREE.CircleGeometry(IN_R, 40).rotateY(s * -Math.PI / 2).translate(s * IN_L / 2, IN_Y, 0), lam("insideEnd", () => ({ map: rep(wallTex(), 1.2, 1.2), color: "#d8d8d0" })), m);
  // ribs round the far half and over the top
  for (let x = -IN_L / 2 + 0.6; x <= IN_L / 2 - 0.5; x += 0.9) {
    if (Math.abs(x - HATCH_X) < 0.4) continue;
    b.add(new THREE.TorusGeometry(IN_R - 0.05, 0.06, 6, 30, Math.PI * 1.25).rotateZ(-Math.PI * 0.75).rotateY(Math.PI / 2).translate(x, IN_Y, 0), lam("rib", () => ({ color: "#4a5654" })), m);
  }
  // the plank floor on its beams; the bilge below in shadow
  const half = Math.sqrt(IN_R * IN_R - IN_Y * IN_Y);
  b.add(new THREE.BoxGeometry(IN_L - 0.05, 0.14, 2 * half).translate(0, -0.07, 0), lam("insideFloor", () => ({ map: rep(planksHD(), 1.4, 0.5), color: "#b8885a" })), m);
  // portholes along the far wall, glowing sea-green
  for (const x of [-1.6, 0.6, 2.8]) {
    const y = IN_Y + 0.55, z = -Math.sqrt(IN_R * IN_R - 0.55 * 0.55) + 0.04;
    b.add(new THREE.TorusGeometry(0.16, 0.045, 8, 18).rotateX(-0.34).translate(x, y, z + 0.02), brass(), m);
    b.add(new THREE.CircleGeometry(0.14, 18).rotateX(-0.34).translate(x, y, z + 0.015), glow("porthole", "#7ff0e0", 1.4), m);
    glowPlane(root, [ix + x, iy + y, iz + z + 0.06], 1.3, 1.3, false, 0.35, Math.atan2(0, 1) + 0 * 1, seaPool()).rotation.x = -0.34;
  }
  // the hatch: a short round tower in the roof, the lid from below, a ladder down to the floor
  const top = IN_Y + IN_R;
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.5, 24, 1, true), lam("hatchTower", () => ({ map: rep(wallTex(), 1, 0.4), side: THREE.BackSide })));
  tower.position.set(ix + HATCH_X, iy + top - 0.08, iz); root.add(tower);
  b.add(new THREE.CylinderGeometry(0.52, 0.52, 0.08, 24).translate(HATCH_X, top + 0.1, 0), lam("lidBelow", () => ({ color: "#3a4442" })), m);
  b.add(new THREE.TorusGeometry(0.14, 0.03, 6, 14).rotateX(Math.PI / 2).translate(HATCH_X, top + 0.03, 0), brass(), m);
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.06, top + 0.2, 0.06).translate(HATCH_X + 0.42 + s * 0.0, (top + 0.2) / 2, s * 0.24), woodD(), m);
  for (let y = 0.35; y < top; y += 0.36) b.add(new THREE.BoxGeometry(0.05, 0.05, 0.5).translate(HATCH_X + 0.42, y, 0), woodD(), m);
  // the lantern hanging from the roof, and its warm light on the walls and floor
  const lx = -0.55;
  b.add(new THREE.CylinderGeometry(0.01, 0.01, 0.4, 4).translate(lx, top - 0.25, -0.5), iron(), m);
  b.add(new THREE.BoxGeometry(0.2, 0.26, 0.2).translate(lx, top - 0.58, -0.5), glow("lantern", "#ffcf7a", 2.4), m);
  b.add(new THREE.ConeGeometry(0.17, 0.12, 4).rotateY(Math.PI / 4).translate(lx, top - 0.4, -0.5), iron(), m);
  b.add(new THREE.BoxGeometry(0.24, 0.03, 0.24).translate(lx, top - 0.73, -0.5), iron(), m);
  lanternGlow = glowPlane(root, [ix + lx, iy + 0.02, iz - 0.1], 4.2, 3.0, true, 0.5);
  glowPlane(root, [ix + lx, iy + top - 0.9, iz - IN_R + 0.35], 4.4, 3.4, false, 0.75, 0);
  glowPlane(root, [ix + lx, iy + top - 0.6, iz - 0.45], 1.2, 1.2, false, 0.9, 0);
  // the things the three brought down: a bench along the far wall, a bucket, coils of rope, tools, a crate
  b.add(new THREE.BoxGeometry(2.4, 0.08, 0.38).translate(-0.6, 0.48, -1.0), wood(), m);
  for (const x of [-1.6, 0.4]) b.add(new THREE.BoxGeometry(0.08, 0.48, 0.3).translate(x, 0.24, -1.0), woodD(), m);
  b.add(new THREE.CylinderGeometry(0.17, 0.14, 0.32, 12).translate(2.4, 0.16, -0.7), lam("bucket", () => ({ color: "#8a6a48" })), m);
  b.add(new THREE.TorusGeometry(0.22, 0.07, 8, 16).rotateX(Math.PI / 2).translate(2.9, 0.07, -0.5), lam("rope", () => ({ color: "#c8a86a" })), m);
  b.add(new THREE.TorusGeometry(0.18, 0.07, 8, 16).rotateX(Math.PI / 2).translate(2.9, 0.19, -0.5), lam("rope", () => ({ color: "#c8a86a" })), m);
  crate(b, m, 3.4, -0.8, 0, 0.5, 0.3);
  for (const [x, y] of [[-1.9, 1.75], [-1.65, 1.8], [-1.4, 1.72]] as const) b.add(new THREE.BoxGeometry(0.05, 0.38, 0.03).translate(x, y, -IN_R + 0.28), iron(), m);
  b.build(root, false);
};

// ---------------- the museum hall ----------------
const museumWall = () => ctex("museumWall", 512, 512, (g, r) => {
  g.fillStyle = "#e9ddc6"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.08)" : "rgba(120,90,60,0.05)"; g.fillRect(r() * 512, r() * 512, 20 + r() * 50, 10 + r() * 30); }
  g.fillStyle = "#7a4a34"; g.fillRect(0, 380, 512, 132); g.fillStyle = "#a8674a"; g.fillRect(0, 380, 512, 10);
  g.strokeStyle = "rgba(60,30,20,0.4)"; g.lineWidth = 4; for (let x = 0; x < 512; x += 128) g.strokeRect(x + 12, 404, 104, 90);
});
const warmShaft = () => ctex("warmShaft", 128, 512, (g) => {
  for (let x = 0; x < 128; x++) {
    const e = Math.sin((x / 127) * Math.PI) ** 2;
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, `rgba(255,214,150,${0.5 * e})`); gr.addColorStop(1, "rgba(255,200,130,0)");
    g.fillStyle = gr; g.fillRect(x, 0, 1, 512);
  }
});
const buildMuseum = (root: THREE.Object3D) => {
  const b = new Batch(), [mx, my, mz] = MU, m = new THREE.Matrix4().setPosition(mx, my, mz);
  const WX = 16, ZB = -7, ZF = 12, H = 8;
  b.add(new THREE.BoxGeometry(2 * WX, 0.1, ZF - ZB).translate(0, -0.05, (ZB + ZF) / 2), lam("museumFloor", () => ({ map: rep(planksHD(), 5, 3), color: "#c8945e" })), m);
  b.add(new THREE.BoxGeometry(2 * WX, H, 0.3).translate(0, H / 2, ZB), lam("museumBack", () => ({ map: rep(museumWall(), 6, 1.5) })), m);
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.3, H, ZF - ZB).translate(s * WX, H / 2, (ZB + ZF) / 2), lam("museumSide", () => ({ map: rep(museumWall(), 3, 1.5) })), m);
  // tall arched windows on the back wall, glowing with the evening sun
  for (const x of [-11, -5.5, 5.5, 11]) {
    b.add(new THREE.BoxGeometry(2.4, 4.4, 0.1).translate(x, 4.4, ZB + 0.2), glow("museumWin", "#ffd9a0", 1.3), m);
    b.add(new THREE.CircleGeometry(1.2, 20, 0, Math.PI).translate(x, 6.6, ZB + 0.26), glow("museumWin", "#ffd9a0", 1.3), m);
    // a warm shaft of evening light slanting in from each window
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 9).translate(0, -4.5, 0).rotateX(-0.75), new THREE.MeshBasicMaterial({ map: warmShaft(), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    sh.position.set(mx + x, my + 6.8, mz + ZB + 0.4); sh.layers.set(NOINK); root.add(sh);
    for (const yy of [3.0, 4.6]) b.add(new THREE.BoxGeometry(2.4, 0.08, 0.14).translate(x, yy, ZB + 0.24), woodD(), m);
    b.add(new THREE.BoxGeometry(0.08, 4.4, 0.14).translate(x, 4.4, ZB + 0.24), woodD(), m);
    glowPlane(root, [mx + x * 0.9, my + 0.02, mz + ZB + 5.6], 3.0, 7.5, true, 0.42);
  }
  // ceiling beams
  for (let x = -WX + 2; x < WX; x += 4) b.add(new THREE.BoxGeometry(0.4, 0.5, ZF - ZB).translate(x, H - 0.25, (ZB + ZF) / 2), woodD(), m);
  // the cradle the boat sits on
  for (const x of [-2.4, 2.4]) { b.add(new THREE.BoxGeometry(0.5, 0.95, 2.4).translate(x, 0.475, 0), lam("cradle", () => ({ color: "#3a4048" })), m); b.add(new THREE.BoxGeometry(0.6, 0.12, 2.6).translate(x, 0.95, 0), lam("cradleTop", () => ({ color: "#7a4a34" })), m); }
  // the rope barrier: brass posts and red ropes in a ring round the boat
  const posts: [number, number][] = [[-5.6, 2.8], [-1.9, 3.1], [1.9, 3.1], [5.6, 2.8], [5.6, -2.6], [-5.6, -2.6]];
  for (const [x, z] of posts) { b.add(new THREE.CylinderGeometry(0.05, 0.12, 0.95, 10).translate(x, 0.48, z), brass(), m); b.add(new THREE.SphereGeometry(0.08, 10, 8).translate(x, 0.98, z), brass(), m); }
  for (let k = 0; k < 4; k++) {
    const [x0, z0] = posts[k], [x1, z1] = posts[k + 1], N = 12;
    for (let i = 0; i < N; i++) {
      const u0 = i / N, u1 = (i + 1) / N, s0 = 0.85 - 0.18 * Math.sin(Math.PI * u0), s1 = 0.85 - 0.18 * Math.sin(Math.PI * u1);
      const a = V(x0 + (x1 - x0) * u0, s0, z0 + (z1 - z0) * u0), c = V(x0 + (x1 - x0) * u1, s1, z0 + (z1 - z0) * u1), d = c.clone().sub(a), L = d.length();
      const g = new THREE.CylinderGeometry(0.025, 0.025, L, 6).translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(a.x, a.y, a.z);
      b.add(g, lam("museumRope", () => ({ color: "#c8323a" })), m);
    }
  }
  // a little stand with a blank plaque, a bench for visitors
  b.add(new THREE.BoxGeometry(0.08, 1.0, 0.08).translate(-6.6, 0.5, 3.4), brass(), m);
  b.add(new THREE.BoxGeometry(0.8, 0.5, 0.06).rotateX(-0.5).translate(-6.6, 1.05, 3.45), lam("plaque", () => ({ color: "#2a3a5a" })), m);
  b.add(new THREE.BoxGeometry(2.6, 0.12, 0.6).translate(7.6, 0.5, 4.4), wood(), m);
  for (const x of [6.6, 8.6]) b.add(new THREE.BoxGeometry(0.12, 0.5, 0.5).translate(x, 0.25, 4.4), woodD(), m);
  b.build(root, true);
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), I = new THREE.Matrix4(), g = new THREE.Group();
  if (name === "barrels") { barrel(b, I, 0, 0); barrel(b, I, 0.66, 0.18, 0, 0.92); crate(b, I, -0.3, 0.7, 0, 0.62, 0.3); }
  else if (name === "crates") { crate(b, I, 0, 0, 0, 0.7, 0.2); crate(b, I, 0.75, 0.1, 0, 0.6, 0.5); crate(b, I, 0.3, 0.05, 0.7, 0.5, 0.9); barrel(b, I, -0.7, 0.3); }
  else if (name === "weed") { weed(b, I, 0, 0, 2.4, 3); weed(b, I, 0.5, 0.3, 1.8, 8); rock(b, I, 0.3, -0.2, 0.5, 4); }
  else if (name === "rocks") { rock(b, I, 0, 0, 0.8, 2); rock(b, I, 0.9, 0.3, 0.5, 5); weed(b, I, -0.5, 0.2, 1.6, 11); }
  else return null;
  b.build(g, false);
  g.scale.setScalar(s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};

// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  setSight(rays);
  buildHarbour(root, kit);
  setSight([]);
  buildCrane(root);
  buildUnder(root);
  buildInside(root);
  buildMuseum(root);
};
/** chimney smoke columns: [top, puffs] (Kiel's warehouses) */
export const SMOKE: [V3, number][] = [[[RIVER[0] - 90, D0 + 17, RIVER[2] - 60], 4], [[RIVER[0] - 40, D0 + 18, RIVER[2] - 60], 4]];

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(id: number, p: PropPose) {
    this.hero.update(id, p);
    const m = (glint?.material as THREE.MeshBasicMaterial | undefined)?.map;
    if (m) m.offset.set(p.t * 0.02, p.t * 0.01);
    const c = (caustic?.material as THREE.MeshBasicMaterial | undefined)?.map;
    if (c) c.offset.set(0.03 * Math.sin(p.t * 0.7), p.t * 0.025);
    for (const s of shafts) (s.m.material as THREE.MeshBasicMaterial).opacity = 0.32 + 0.2 * Math.sin(p.t * 0.9 + s.k * 1.7);
    if (crane) crane.visible = id === 25;
    if (lanternGlow) (lanternGlow.material as THREE.MeshBasicMaterial).opacity = 0.48 + 0.04 * Math.sin(p.t * 7) + 0.03 * Math.sin(p.t * 13);
  }
}
void cobbleHD; void roofHD; void WHEEL_X; void wood;
