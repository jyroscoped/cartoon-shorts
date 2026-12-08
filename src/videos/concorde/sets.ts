// The sets of "Concorde Ate Their Hats", our own storybook world: the cloud deck far below the cruising plane, an
// airport apron (concrete slabs, a terminal with a glass front, a control tower, a hangar, boarding steps, the
// painters' scissor lift, grass and trees), and two interiors: the narrow passenger cabin (two-and-two seats, tiny
// windows, a speed dial on the front bulkhead) and the cockpit (small windscreen, instrument panel, the two pilots'
// seats, the flight engineer's console on the right wall with the bulkhead behind it). The plane, the moving bulkhead
// panel and the cap are hero.ts, posed per frame.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, Kit, Ray, setSight, prop } from "../../engine/build";
import { ctex, rng, rep, jit, grassHD } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { DECK_Y, AP, CAB, CK, CK_X, CON_Z1, FR, PARK_Y, PropPose, V3 } from "./story";
import { Hero } from "./hero";

const TAU = Math.PI * 2;

// ---------------- materials + helpers ----------------
const glow = (key: string, col: string, k: number) => lam("glow" + key, () => ({ color: "#000000", emissive: new THREE.Color(col).multiplyScalar(k) }));
const at = (o: V3) => new THREE.Matrix4().setPosition(o[0], o[1], o[2]);
const box = (b: Batch, m: THREE.Matrix4, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), mat, m);
const lightPool = () => ctex("lightPool", 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,214,150,0.85)"); gr.addColorStop(0.5, "rgba(255,190,120,0.3)"); gr.addColorStop(1, "rgba(255,170,100,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const glowPlane = (root: THREE.Object3D, p: V3, w: number, h: number, flat: boolean, k: number, yaw = Math.PI) => {
  const g = new THREE.PlaneGeometry(w, h); if (flat) g.rotateX(-Math.PI / 2); else g.rotateY(yaw);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: lightPool(), transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.position.set(...p); m.layers.set(NOINK); root.add(m);
  return m;
};

// ---------------- the cloud deck ----------------
/** cloud tops seen from above: soft white puffs with lavender shade, tiled (1024 = one 300 m tile) */
const deckTex = (golden: boolean) => ctex("cloudDeck" + (golden ? "G" : "D"), 1024, 1024, (g, r) => {
  const base = golden ? "#e9b3a4" : "#d9e0f0", shade = golden ? "#b996b8" : "#b4bfdc", lit = golden ? "#ffe0bc" : "#ffffff";
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  // billows in clumps: big soft mounds made of overlapping puffs, lit from the upper left, shaded lower right
  g.filter = "blur(3px)";
  for (let c = 0; c < 46; c++) {
    const cx = r() * 1024, cy = r() * 1024, n = 5 + Math.floor(r() * 8), R = 40 + r() * 90;
    for (let i = 0; i < n; i++) {
      const x = cx + (r() - 0.5) * R * 1.6, y = cy + (r() - 0.5) * R * 0.9, s = R * (0.35 + r() * 0.5);
      for (const [dx, dy] of [[0, 0], [1024, 0], [-1024, 0], [0, 1024], [0, -1024]]) {
        g.fillStyle = shade; g.beginPath(); g.ellipse(x + dx + s * 0.18, y + dy + s * 0.22, s, s * 0.78, 0, 0, TAU); g.fill();
        g.fillStyle = lit; g.beginPath(); g.ellipse(x + dx - s * 0.12, y + dy - s * 0.14, s * 0.8, s * 0.62, 0, 0, TAU); g.fill();
      }
    }
  }
  g.filter = "none";
});
let deckMesh: THREE.Mesh | null = null;
const DECK_MAT: { day?: THREE.MeshLambertMaterial; golden?: THREE.MeshLambertMaterial } = {};
const buildDeck = (root: THREE.Object3D) => {
  DECK_MAT.day = lam("cloudDeckD", () => ({ map: rep(deckTex(false), 9, 9) }));
  DECK_MAT.golden = lam("cloudDeckG", () => ({ map: rep(deckTex(true), 9, 9) }));
  deckMesh = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), DECK_MAT.day);
  deckMesh.position.set(0, DECK_Y, 0); deckMesh.receiveShadow = false; deckMesh.layers.set(NOINK);
  root.add(deckMesh);
};

// ---------------- the airport ----------------
const slabTex = () => ctex("apronSlab", 512, 512, (g, r) => {
  g.fillStyle = "#c9c6bd"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)"; g.fillRect(r() * 512, r() * 512, 3 + r() * 10, 2 + r() * 5); }
  g.fillStyle = "rgba(90,85,80,0.35)"; for (let k = 0; k <= 512; k += 128) { g.fillRect(k, 0, 3, 512); g.fillRect(0, k, 512, 3); }
  for (let i = 0; i < 12; i++) { g.fillStyle = "rgba(80,70,60,0.08)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 50, 12 + r() * 20, r() * 3, 0, TAU); g.fill(); }
});
const glassTex = () => ctex("terminalGlass", 512, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#9fc2dc"); gr.addColorStop(1, "#5d86a8");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "rgba(255,255,255,0.25)"; for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x + 8, 0); g.lineTo(x + 30, 0); g.lineTo(x + 8, 120); g.fill(); }
  g.fillStyle = "#e8e6df"; for (let x = 0; x <= 512; x += 64) g.fillRect(x - 3, 0, 6, 256); g.fillRect(0, 124, 512, 8);
  for (let i = 0; i < 10; i++) { g.fillStyle = jit(r, "#3a4a6a", 0.2); g.fillRect(r() * 500, 170 + r() * 40, 10, 40); }
});
const buildAirport = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(AP), r = rng(1976);
  b.add(new THREE.PlaneGeometry(900, 500).rotateX(-Math.PI / 2).translate(0, 0.005, 40), lam("apron", () => ({ map: rep(slabTex(), 60, 34) })), m);
  b.add(new THREE.PlaneGeometry(5000, 5000).rotateX(-Math.PI / 2), lam("airGrass", () => ({ map: rep(grassHD(), 300, 300), color: "#bcd59a" })), m);
  // the taxi line (yellow) under the nose and the stand marks
  b.add(new THREE.BoxGeometry(160, 0.02, 0.35).translate(-40, 0.02, 0), lam("taxiYellow", () => ({ color: "#f2c230" })), m);
  for (const x of [8, 20, 32]) b.add(new THREE.BoxGeometry(0.35, 0.02, 6).translate(x, 0.02, 0), lam("taxiYellow", () => ({ color: "#f2c230" })), m);
  // the terminal: a long low block, glass front facing -z (toward the plane), a white roof edge
  const tw = lam("termWall", () => ({ color: "#ece8de" })), glass = lam("termGlass", () => ({ map: rep(glassTex(), 10, 1) }));
  box(b, m, -90, 0, 66, 110, 10, 92, tw);
  b.add(quad(V(110, 1, 65.95), V(-90, 1, 65.95), V(-90, 8.5, 65.95), V(110, 8.5, 65.95)), glass, m);
  box(b, m, -92, 10, 64, 112, 11.2, 94, lam("termRoof", () => ({ color: "#f6f4ee" })));
  // a jet bridge stub and a red-and-white wind sock pole
  box(b, m, 60, 4, 50, 64, 7, 66, tw);
  // the control tower
  b.add(new THREE.CylinderGeometry(3.2, 3.8, 34, 16).translate(80, 17, 120), tw, m);
  b.add(new THREE.CylinderGeometry(7.5, 6.0, 6, 16).translate(80, 37, 120), lam("towerGlass", () => ({ color: "#4f7898" })), m);
  b.add(new THREE.CylinderGeometry(8.0, 8.0, 1.2, 16).translate(80, 40.6, 120), lam("termRoof", () => ({ color: "#f6f4ee" })), m);
  b.add(new THREE.CylinderGeometry(0.2, 0.2, 6, 6).translate(80, 44, 120), lam("cdGreyD", () => ({ color: "#6a707a" })), m);
  // the hangar: a big arched shed far off on the left
  box(b, m, -185, 0, -125, -115, 12, -55, lam("hangar", () => ({ color: "#9fb0bf" })));
  b.add(new THREE.CylinderGeometry(35, 35, 70, 24, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).scale(1, 0.45, 1).translate(-150, 12, -90), lam("hangarRoof", () => ({ color: "#7f93a6" })), m);
  b.add(new THREE.PlaneGeometry(56, 11).rotateY(Math.PI / 2).translate(-114.9, 5.5, -90), lam("hangarDoor", () => ({ color: "#3e4a58" })), m);
  // the boarding steps at the front door (left side, +z): steps up to the sill on a little truck
  const sill = PARK_Y - 0.75, x0 = 16.75, x1 = 17.65, z0 = FR + 0.3, steps = 14, L = 5.6;
  const stepMat = lam("stepGrey", () => ({ color: "#d8dbe0" })), rail = lam("stepRail", () => ({ color: "#f4f1ea" })), truck = lam("stepTruck", () => ({ color: "#f2c230" }));
  for (let i = 0; i < steps; i++) { const y = sill * (1 - i / steps), z = z0 + (L * i) / steps; box(b, m, x0, y - 0.08, z, x1, y, z + L / steps + 0.05, stepMat); }
  box(b, m, x0 - 0.2, sill - 0.1, z0 - 0.3, x1 + 0.2, sill, z0 + 0.2, stepMat);
  for (const x of [x0 - 0.05, x1 + 0.05]) {
    const g = new THREE.BoxGeometry(0.06, 0.06, Math.hypot(L, sill)); g.rotateX(Math.atan2(sill, L)); g.translate(x, sill / 2 + 0.95, z0 + L / 2); b.add(g, rail, m);
    for (let i = 0; i <= 4; i++) { const zz = z0 + (L * i) / 4, y = sill * (1 - i / 4); box(b, m, x - 0.03, y, zz - 0.03, x + 0.03, y + 0.95, zz + 0.03, rail); }
  }
  box(b, m, x0 - 0.5, 0.3, z0 + 1.5, x1 + 0.5, 1.3, z0 + L + 1.2, truck);
  for (const z of [z0 + 2.2, z0 + L + 0.4]) for (const x of [x0 - 0.5, x1 + 0.5]) b.add(new THREE.CylinderGeometry(0.35, 0.35, 0.25, 12).rotateZ(Math.PI / 2).translate(x, 0.35, z), lam("cdBlack", () => ({ color: "#24242c" })), m);
  // the painters' scissor lift beside the fuselage (shot 9): a platform at the body's middle height, X legs below
  const lx = -2, lz = FR + 1.15, ly = PARK_Y - 0.6, lift = lam("liftOrange", () => ({ color: "#f08a2c" }));
  box(b, m, lx - 2.2, ly - 0.15, lz - 0.7, lx + 2.2, ly, lz + 0.7, lift);
  for (const z of [lz - 0.7, lz + 0.7]) { box(b, m, lx - 2.2, ly, z - 0.03, lx + 2.2, ly + 1.0, z + 0.03, rail); }
  box(b, m, lx - 2.4, 0, lz - 0.8, lx + 2.4, 0.5, lz + 0.8, lift);
  for (const s of [-1, 1]) for (const z of [lz - 0.6, lz + 0.6]) {
    const g = new THREE.BoxGeometry(Math.hypot(4.0, ly - 0.6), 0.12, 0.08); g.rotateZ(s * Math.atan2(ly - 0.6, 4.0)); g.translate(lx, (ly + 0.5) / 2, z); b.add(g, lam("liftGrey", () => ({ color: "#6a707a" })), m);
  }
  // paint buckets on the lift
  for (const dx of [-1.6, 1.5]) b.add(new THREE.CylinderGeometry(0.16, 0.14, 0.32, 12).translate(lx + dx, ly + 0.16, lz + 0.35), lam("bucket", () => ({ color: "#f4f1ea" })), m);
  // a baggage cart and a tug off to the right
  box(b, m, 34, 0.4, -24, 38, 1.4, -21.5, lam("cartBlue", () => ({ color: "#3f6fb5" })));
  box(b, m, 40, 0.4, -23.8, 42.6, 1.8, -21.7, lam("tugWhite", () => ({ color: "#ece8de" })));
  b.build(root, true);
  // trees and lamp posts along the grass beyond the apron
  const tb = new Batch();
  for (let x = -260; x < 260; x += 20 + r() * 16) for (const z of [-170, -210]) prop(tb, kit, r() < 0.5 ? "tree_oak" : "tree_fat", AP[0] + x, 0, AP[2] + z + r() * 20, 9 + r() * 4, r() * 6);
  for (let x = -140; x < 200; x += 26 + r() * 12) prop(tb, kit, r() < 0.5 ? "tree_cone" : "tree_default", AP[0] + x, 0, AP[2] + 112 + r() * 14, 8 + r() * 3, r() * 6);
  tb.build(root, true);
};

// ---------------- the interiors ----------------
/** the sky through a small window at altitude: deep blue above, the white cloud deck below the horizon; golden: a
 *  low orange sun glow over pink clouds */
export const winView = (key: string, golden: boolean) => ctex("winView" + key + (golden ? "G" : "D"), 256, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 256);
  if (golden) { gr.addColorStop(0, "#c88a8a"); gr.addColorStop(0.45, "#ffb46a"); gr.addColorStop(0.6, "#ffd89a"); gr.addColorStop(1, "#e7a9a0"); }
  else { gr.addColorStop(0, "#2a5ab8"); gr.addColorStop(0.45, "#7aaee8"); gr.addColorStop(0.58, "#dfeaf6"); gr.addColorStop(1, "#ffffff"); }
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = golden ? "rgba(255,226,200,0.7)" : "rgba(255,255,255,0.85)"; g.beginPath(); g.ellipse(r() * 256, 160 + r() * 96, 18 + r() * 30, 8 + r() * 10, 0, 0, TAU); g.fill(); }
});
/** a round dial with a needle (no numerals): the cabin speed display, the cockpit gauges */
const dialTex = () => ctex("speedDial", 256, 256, (g) => {
  g.fillStyle = "#1d2230"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#e9e4d6"; g.beginPath(); g.arc(128, 128, 104, 0, TAU); g.fill();
  g.fillStyle = "#1d2230"; g.beginPath(); g.arc(128, 128, 92, 0, TAU); g.fill();
  g.strokeStyle = "#e9e4d6"; g.lineWidth = 6;
  for (let k = 0; k <= 10; k++) { const a = Math.PI * 0.8 + (k / 10) * Math.PI * 1.4; g.beginPath(); g.moveTo(128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70); g.lineTo(128 + Math.cos(a) * 88, 128 + Math.sin(a) * 88); g.stroke(); }
  g.strokeStyle = "#f2b630"; g.lineWidth = 9; const a = Math.PI * 0.8 + 0.92 * Math.PI * 1.4; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80); g.stroke();
  g.fillStyle = "#f2b630"; g.beginPath(); g.arc(128, 128, 10, 0, TAU); g.fill();
});
/** a panel of gauges and switches (512 x 256) */
const gaugeTex = (key: string, seed: number) => ctex("gauges" + key, 512, 256, (g, r) => {
  g.fillStyle = "#3a4048"; g.fillRect(0, 0, 512, 256);
  void seed;
  for (let y = 30; y < 256; y += 62) for (let x = 30; x < 512; x += 62) {
    if (r() < 0.25) { for (let k = 0; k < 4; k++) { g.fillStyle = r() < 0.5 ? "#e9e4d6" : "#c9ced6"; g.fillRect(x - 20 + k * 11, y - 10, 6, 22); } continue; }
    g.fillStyle = "#e9e4d6"; g.beginPath(); g.arc(x, y, 24, 0, TAU); g.fill();
    g.fillStyle = "#151820"; g.beginPath(); g.arc(x, y, 20, 0, TAU); g.fill();
    const a = r() * TAU; g.strokeStyle = r() < 0.2 ? "#f2b630" : "#ffffff"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); g.stroke();
    if (r() < 0.2) { g.fillStyle = r() < 0.5 ? "#e8483c" : "#5ad46a"; g.beginPath(); g.arc(x + 26, y - 22, 4, 0, TAU); g.fill(); }
  }
});
/** the window meshes of the interiors, their day and golden views (switched per shot) */
const WINS: { m: THREE.Mesh; day: THREE.Texture; gold: THREE.Texture }[] = [];
const winPane = (root: THREE.Object3D, o: V3, geo: THREE.BufferGeometry, key: string, k = 1.15) => {
  const day = winView(key, false), gold = winView(key, true);
  const mat = new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color(k, k, k), emissiveMap: day });
  const mm = new THREE.Mesh(geo, mat); mm.position.set(...o); mm.layers.set(NOINK); root.add(mm);
  WINS.push({ m: mm, day, gold });
};
/** the golden-only glow patches of the cockpit */
export const GOLD: THREE.Mesh[] = [];
export const DAYG: THREE.Mesh[] = [];

/** the passenger cabin: a narrow tube, two-and-two seats facing the front (-z), tiny windows, the speed dial */
const buildCabin = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(CAB);
  const X = 1.35, H = 2.0, Z0 = -5.2, Z1 = 4.4;
  const wall = lam("cabWall", () => ({ color: "#ece6d8" })), ceil = lam("cabCeil", () => ({ color: "#f4f0e6" })), carpet = lam("cabCarpet", () => ({ color: "#3f5a8a" }));
  b.add(boxGeo(V(-X, -0.1, Z0), V(X, 0, Z1)), carpet, m);
  // side walls: upright to 1.35 m, then curving in to the ceiling (two slanted strips)
  for (const s of [-1, 1]) {
    const x = s * X, xi = s * (X - 0.32);
    b.add(s < 0 ? quad(V(x, 0, Z1), V(x, 0, Z0), V(x, 1.4, Z0), V(x, 1.4, Z1)) : quad(V(x, 0, Z0), V(x, 0, Z1), V(x, 1.4, Z1), V(x, 1.4, Z0)), wall, m);
    b.add(s < 0 ? quad(V(x, 1.4, Z1), V(x, 1.4, Z0), V(xi, H, Z0), V(xi, H, Z1)) : quad(V(x, 1.4, Z0), V(x, 1.4, Z1), V(xi, H, Z1), V(xi, H, Z0)), wall, m);
    // overhead bins
    box(b, m, s < 0 ? -X + 0.05 : X - 0.55, 1.62, Z0, s < 0 ? -X + 0.55 : X - 0.05, 1.82, Z1, lam("cabBin", () => ({ color: "#d9d2c2" })));
    // the tiny windows
    for (let z = Z0 + 0.9; z < Z1 - 0.3; z += 0.86) {
      box(b, m, s < 0 ? -X : X - 0.02, 1.0, z - 0.14, s < 0 ? -X + 0.02 : X, 1.34, z + 0.14, lam("winSurround", () => ({ color: "#c9c2b0" })));
      winPane(root, [CAB[0] + s * (X - 0.03), CAB[1] + 1.17, CAB[2] + z], new THREE.PlaneGeometry(0.17, 0.25).rotateY(-s * Math.PI / 2), "cab");
    }
  }
  b.add(quad(V(-X + 0.32, H, Z0), V(X - 0.32, H, Z0), V(X - 0.32, H, Z1), V(-X + 0.32, H, Z1)), ceil, m);
  // ceiling light strip (a visible source)
  b.add(new THREE.BoxGeometry(0.3, 0.03, Z1 - Z0 - 0.6).translate(0, H - 0.02, (Z0 + Z1) / 2), glow("cabStrip", "#fff1d0", 1.4), m);
  // the front bulkhead with the speed dial, the back wall
  b.add(quad(V(-X, 0, Z0), V(X, 0, Z0), V(X, H, Z0), V(-X, H, Z0)), lam("cabBulk", () => ({ color: "#d8cdb6" })), m);
  b.add(quad(V(X, 0, Z1), V(-X, 0, Z1), V(-X, H, Z1), V(X, H, Z1)), lam("cabBulk", () => ({ color: "#d8cdb6" })), m);
  const dial = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color(1, 1, 1), emissiveMap: dialTex() }));
  dial.position.set(CAB[0], CAB[1] + 1.55, CAB[2] + Z1 - 0.01); dial.rotation.y = Math.PI; root.add(dial);
  // the seats: rows facing -z, cushions, high backs (the back toward +z)
  const seat = lam("seatLeather", () => ({ color: "#5a6f9a" })), cover = lam("seatCover", () => ({ color: "#f4f1ea" }));
  for (let z = Z0 + 2.15; z < Z1 - 0.4; z += 0.95) for (const x of [-0.95, -0.47, 0.47, 0.95]) {
    box(b, m, x - 0.22, 0.38, z - 0.25, x + 0.22, 0.5, z + 0.22, seat);
    box(b, m, x - 0.22, 0.38, z + 0.18, x + 0.22, 1.2, z + 0.3, seat);
    box(b, m, x - 0.16, 1.0, z + 0.17, x + 0.16, 1.18, z + 0.31, cover);
    box(b, m, x - 0.04, 0, z - 0.04, x + 0.04, 0.38, z + 0.04, lam("seatLeg", () => ({ color: "#6a707a" })));
  }
  // outer shell
  b.add(boxGeo(V(-X - 0.2, -0.2, Z0 - 0.2), V(X + 0.2, H + 0.3, Z0 - 0.01)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.add(boxGeo(V(-X - 0.2, -0.2, Z1 + 0.01), V(X + 0.2, H + 0.3, Z1 + 0.2)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  for (const s of [-1, 1]) b.add(boxGeo(V(s < 0 ? -X - 0.2 : X + 0.01, -0.2, Z0), V(s < 0 ? -X - 0.01 : X + 0.2, H + 0.3, Z1)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.add(boxGeo(V(-X, H + 0.01, Z0), V(X, H + 0.3, Z1)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.build(root, false);
  // light pools from the windows on the seats and the aisle
  for (const s of [-1, 1]) for (let z = Z0 + 0.9; z < Z1 - 0.3; z += 1.72) glowPlane(root, [CAB[0] + s * 0.95, CAB[1] + 0.52, CAB[2] + z], 0.7, 0.9, true, 0.35);
  glowPlane(root, [CAB[0], CAB[1] + 0.012, CAB[2] - 0.4], 0.6, Z1 - Z0 - 1, true, 0.25);
};

/** the cockpit: windscreen at -z, the pilots' seats, the engineer's console on the right wall */
const buildCockpit = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(CK);
  const X = 1.5, H = 2.1, Z0 = -2.6, Z1 = 2.4;
  const wall = lam("ckWall", () => ({ color: "#d9d2c0" })), floor = lam("ckFloor", () => ({ color: "#4a4e5a" })), ceilM = lam("ckCeil", () => ({ color: "#c9c2b0" }));
  b.add(boxGeo(V(-X, -0.1, Z0), V(X, 0, Z1)), floor, m);
  b.add(quad(V(-X, H, Z0), V(X, H, Z0), V(X, H, Z1), V(-X, H, Z1)), ceilM, m);
  // left wall (whole), right wall ahead of the console (the console and the moving bulkhead cover the rest)
  b.add(quad(V(-X, 0, Z1), V(-X, 0, Z0), V(-X, H, Z0), V(-X, H, Z1)), wall, m);
  b.add(quad(V(X, 0, Z0), V(X, 0, -0.7), V(X, H, -0.7), V(X, H, Z0)), wall, m);
  b.add(quad(V(X, 0, -0.7), V(X, 0, CON_Z1), V(X, 0.72, CON_Z1), V(X, 0.72, -0.7)), wall, m);
  // the dark space behind the gap (seen when the bulkhead slides back)
  box(b, m, CK_X + 0.07, 0, CON_Z1 - 0.05, CK_X + 0.5, H, CON_Z1 + 0.4, lam("gapDark", () => ({ color: "#141218" })));
  b.add(quad(V(X, 0, CON_Z1 + 1.4), V(X, 0, Z1), V(X, H, Z1), V(X, H, CON_Z1 + 1.4)), wall, m);
  // the back wall with a door
  b.add(quad(V(X, 0, Z1), V(-X, 0, Z1), V(-X, H, Z1), V(X, H, Z1)), wall, m);
  box(b, m, -0.45, 0, Z1 - 0.04, 0.45, 1.9, Z1, lam("ckDoor", () => ({ color: "#b8ae98" })));
  // the front: a sloped glare shield and the instrument panel, the windscreen above it
  const panel = lam("ckGauges", () => ({ map: gaugeTex("main", 1) })), pdark = lam("ckPanelD", () => ({ color: "#2e333c" }));
  box(b, m, -X, 0, Z0, X, 0.62, Z0 + 0.7, pdark);
  b.add(quad(V(-X + 0.1, 0.62, Z0 + 0.55), V(X - 0.1, 0.62, Z0 + 0.55), V(X - 0.1, 1.2, Z0 + 0.35), V(-X + 0.1, 1.2, Z0 + 0.35)), panel, m);
  box(b, m, -X, 1.2, Z0, X, 1.28, Z0 + 0.5, pdark);
  b.add(quad(V(-X, 1.28, Z0 + 0.25), V(X, 1.28, Z0 + 0.25), V(X, H, Z0 + 0.1), V(-X, H, Z0 + 0.1)), wall, m);
  for (const x of [-1.05, -0.38, 0.38, 1.05]) winPane(root, [CK[0] + x, CK[1] + 1.55, CK[2] + Z0 + 0.3], new THREE.PlaneGeometry(0.5, 0.36).rotateX(-0.25), "ck", 1.3);
  for (const s of [-1, 1]) winPane(root, [CK[0] + s * (X - 0.02), CK[1] + 1.45, CK[2] + Z0 + 0.95], new THREE.PlaneGeometry(0.6, 0.34).rotateY(-s * Math.PI / 2), "ckS", 1.2);
  // the overhead panel, the centre pedestal with four throttle levers
  b.add(quad(V(-0.9, H - 0.02, Z0 + 0.3), V(0.9, H - 0.02, Z0 + 0.3), V(0.9, H - 0.02, -0.9), V(-0.9, H - 0.02, -0.9)), lam("ckOver", () => ({ map: gaugeTex("over", 2) })), m);
  box(b, m, -0.22, 0, -1.9, 0.22, 0.75, -0.8, pdark);
  for (let k = 0; k < 4; k++) box(b, m, -0.15 + k * 0.1, 0.75, -1.5, -0.12 + k * 0.1, 0.95, -1.42, lam("ckLever", () => ({ color: "#e9e4d6" })));
  // the pilots' seats (high backs toward +z), the pilots' heads and caps showing over them
  const seatM = lam("ckSeat", () => ({ color: "#5a4a40" }));
  for (const x of [-0.6, 0.6]) {
    box(b, m, x - 0.3, 0.42, -1.55, x + 0.3, 0.55, -1.0, seatM);
    box(b, m, x - 0.3, 0.42, -1.05, x + 0.3, 1.25, -0.88, seatM);
    b.add(new THREE.SphereGeometry(0.16, 16, 12).translate(x, 1.36, -1.08), lam("pilotHair", () => ({ color: x < 0 ? "#8a8a8a" : "#5a3b2a" })), m);
    b.add(new THREE.CylinderGeometry(0.16, 0.15, 0.08, 16).translate(x, 1.5, -1.1), lam("capNavy", () => ({ color: "#26314f" })), m);
    box(b, m, x - 0.26, 1.08, -1.2, x + 0.26, 1.24, -1.02, lam("pilotJacket", () => ({ color: "#26314f" })));
  }
  // the flight engineer's station: a tall panel of gauges on the right wall, a desk, a cabinet below, a desk lamp
  const conX = 1.0;
  box(b, m, conX, 0.72, -0.7, CK_X + 0.06, 0.8, CON_Z1, lam("ckDesk", () => ({ color: "#6a6458" })));
  box(b, m, conX + 0.1, 0, -0.6, CK_X + 0.06, 0.72, CON_Z1, pdark);
  b.add(quad(V(CK_X - 0.01, 0.82, -0.7), V(CK_X - 0.01, 0.82, CON_Z1), V(CK_X - 0.01, 1.95, CON_Z1), V(CK_X - 0.01, 1.95, -0.7)), lam("ckEngPanel", () => ({ map: gaugeTex("eng", 3) })), m);
  box(b, m, CK_X - 0.06, 0.8, CON_Z1 - 0.04, CK_X + 0.07, H, CON_Z1, lam("ckEdge", () => ({ color: "#8f8a7c" })));
  b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.32, 8).translate(1.15, 0.96, -0.5), lam("cdBlack", () => ({ color: "#24242c" })), m);
  b.add(new THREE.SphereGeometry(0.07, 12, 8).scale(1, 0.7, 1).translate(1.15, 1.13, -0.5), glow("deskLamp", "#ffd890", 2.4), m);
  // the engineer's swivel seat (turned toward the room)
  box(b, m, 0.35, 0.42, 0.15, 0.85, 0.54, 0.65, seatM);
  box(b, m, 0.35, 0.42, 0.62, 0.85, 1.05, 0.74, seatM);
  b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 8).translate(0.6, 0.21, 0.4), lam("seatLeg", () => ({ color: "#6a707a" })), m);
  // outer shell
  for (const s of [-1, 1]) b.add(boxGeo(V(s < 0 ? -X - 0.3 : X + 0.5, -0.2, Z0 - 0.3), V(s < 0 ? -X - 0.01 : X + 0.7, H + 0.3, Z1 + 0.3)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.add(boxGeo(V(-X, -0.2, Z0 - 0.3), V(X + 0.5, H + 0.3, Z0 - 0.01)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.add(boxGeo(V(-X, -0.2, Z1 + 0.01), V(X + 0.5, H + 0.3, Z1 + 0.3)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.add(boxGeo(V(-X, H + 0.01, Z0), V(X + 0.5, H + 0.3, Z1)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.build(root, false);
  // window light on the panel and floor; the desk lamp's warm pool; golden: low sun patches on the left wall
  DAYG.push(glowPlane(root, [CK[0], CK[1] + 0.012, CK[2] - 1.0], 2.4, 1.6, true, 0.35));
  glowPlane(root, [CK[0] + 1.2, CK[1] + 0.81, CK[2] - 0.3], 0.7, 0.9, true, 0.6);
  GOLD.push(glowPlane(root, [CK[0] - 1.48, CK[1] + 1.2, CK[2] - 0.6], 1.2, 0.7, false, 0.6, Math.PI / 2));
  GOLD.push(glowPlane(root, [CK[0] + 0.2, CK[1] + 0.014, CK[2] - 0.2], 1.4, 2.6, true, 0.55));
  GOLD.push(glowPlane(root, [CK[0] + CK_X - 0.03, CK[1] + 1.25, CK[2] + 1.5], 0.9, 0.6, false, 0.4, -Math.PI / 2));
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), I = new THREE.Matrix4(), g = new THREE.Group();
  if (name === "seat") {
    const seat = lam("seatLeather", () => ({ color: "#5a6f9a" })), cover = lam("seatCover", () => ({ color: "#f4f1ea" }));
    box(b, I, -0.22, 0.38, -0.25, 0.22, 0.5, 0.22, seat);
    box(b, I, -0.22, 0.38, 0.18, 0.22, 1.25, 0.3, seat);
    box(b, I, -0.16, 1.02, 0.3, 0.16, 1.22, 0.32, cover);
  } else if (name === "cones") {
    for (const [x, z] of [[0, 0], [1.2, 0.6], [-1.0, 0.9]] as const) {
      b.add(new THREE.ConeGeometry(0.22, 0.7, 14).translate(x, 0.35 + 0.04, z), lam("cone", () => ({ color: "#f07a2c" })), I);
      b.add(new THREE.CylinderGeometry(0.15, 0.17, 0.1, 14).translate(x, 0.4, z), lam("coneWhite", () => ({ color: "#f4f1ea" })), I);
      b.add(new THREE.BoxGeometry(0.5, 0.04, 0.5).translate(x, 0.02, z), lam("cone", () => ({ color: "#f07a2c" })), I);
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
  buildAirport(root, kit);
  setSight([]);
  buildDeck(root);
  buildCabin(root);
  buildCockpit(root);
};
/** no chimney smoke in this short */
export const SMOKE: [V3, number][] = [];
export const hgt = (_x: number, _z: number) => 0;

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(id: number, p: PropPose) {
    this.hero.update(id, p);
    for (const g of GOLD) g.visible = p.golden;
    for (const g of DAYG) g.visible = !p.golden;
    for (const w of WINS) { const mat = w.m.material as THREE.MeshLambertMaterial, t = p.golden ? w.gold : w.day; if (mat.emissiveMap !== t) { mat.emissiveMap = t; mat.needsUpdate = true; } }
    if (deckMesh) {
      const mat = p.golden ? DECK_MAT.golden! : DECK_MAT.day!;
      deckMesh.material = mat;
      mat.map!.offset.set(-p.plane.clouds / 667, 0);
    }
  }
}
