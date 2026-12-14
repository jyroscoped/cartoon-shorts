// The sets of "The Broom That Broke the Sound Barrier", our own storybook California desert of 1947: the cloud deck far
// below the flying plane; a pale dry lake bed with cracked mud, scrub and spiky desert trees, low purple hills far off,
// a big arched hangar, a little control tower, fuel drums and a wind sock; and inside the hangar (concrete floor,
// corrugated walls, roof trusses, hanging lamps with warm pools, the open doors bright with desert light, a workbench
// with tools along the back wall). The planes and the broom handle are hero.ts, posed per frame.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, Kit, Ray, setSight, inTheWay } from "../../engine/build";
import { ctex, rng, rep, jit } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { DECK_Y, AP, NT, HG, HG_X, HG_Z, HG_H, BENCH, PropPose, V3 } from "./story";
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
const iron = () => lam("setIron", () => ({ color: "#4a4e5a" }));

// ---------------- the cloud deck ----------------
/** cloud tops seen from above: soft white puffs with lavender shade, tiled (1024 = one 300 m tile) */
const deckTex = (golden: boolean) => ctex("cloudDeck" + (golden ? "G" : "D"), 1024, 1024, (g, r) => {
  const base = golden ? "#e9b3a4" : "#d9e0f0", shade = golden ? "#b996b8" : "#b4bfdc", lit = golden ? "#ffe0bc" : "#ffffff";
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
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
const buildDeck = (root: THREE.Object3D) => {
  deckMesh = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), lam("cloudDeckD", () => ({ map: rep(deckTex(false), 9, 9) })));
  deckMesh.position.set(0, DECK_Y, 0); deckMesh.receiveShadow = false; deckMesh.layers.set(NOINK);
  root.add(deckMesh);
};

// ---------------- the desert ----------------
/** the dry lake bed: pale clay broken into polygons by dark cracks, a few darker damp patches */
const lakeTex = () => ctex("lakeBed", 1024, 1024, (g, r) => {
  g.fillStyle = "#e6d3ae"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,248,230,0.25)" : "rgba(170,140,100,0.12)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 40 + r() * 120, 20 + r() * 60, r() * 3, 0, TAU); g.fill(); }
  // cracks: a jittered grid of cells, each outlined
  const n = 9, cell = 1024 / n, pts: [number, number][][] = [];
  for (let i = 0; i <= n; i++) { pts.push([]); for (let j = 0; j <= n; j++) pts[i].push([i * cell + (i % n ? (r() - 0.5) * cell * 0.5 : 0), j * cell + (j % n ? (r() - 0.5) * cell * 0.5 : 0)]); }
  g.strokeStyle = "rgba(120,90,60,0.55)"; g.lineWidth = 3;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const a = pts[i][j], b = pts[i + 1][j], c = pts[i + 1][j + 1], d = pts[i][j + 1];
    g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.stroke();
  }
  g.strokeStyle = "rgba(255,250,235,0.35)"; g.lineWidth = 2;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = pts[i][j]; g.beginPath(); g.moveTo(a[0] + 3, a[1] + 3); g.lineTo(pts[i + 1][j][0] + 3, pts[i + 1][j][1] + 3); g.stroke(); }
});
/** the scrubland around the lake: sandy with dots of grey-green brush */
const scrubTex = () => ctex("scrub", 512, 512, (g, r) => {
  g.fillStyle = "#d9bf92"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = jit(r, r() < 0.6 ? "#9aa07a" : "#b8a070", 0.15); g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 7, 2 + r() * 5, 0, 0, TAU); g.fill(); }
});
/** corrugated metal: vertical ribs */
const ribTex = (key: string, base: string) => ctex("rib" + key, 256, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 16) { g.fillStyle = "rgba(255,255,255,0.28)"; g.fillRect(x, 0, 5, 256); g.fillStyle = "rgba(0,0,0,0.26)"; g.fillRect(x + 9, 0, 5, 256); }
  g.fillStyle = "rgba(60,40,30,0.18)"; for (let i = 0; i < 6; i++) g.fillRect(0, 40 * i + 20, 256, 3);
});
/** a spiky desert tree (our own: a shaggy trunk, a few crooked arms, a tuft of spikes on each) */
const desertTree = (b: Batch, m: THREE.Matrix4, x: number, z: number, h: number, r: () => number) => {
  const bark = lam("dtBark", () => ({ color: "#8a7458" })), tuft = lam("dtTuft", () => ({ color: "#6f8a4a" }));
  b.add(new THREE.CylinderGeometry(0.16 * h / 5, 0.24 * h / 5, h * 0.6, 7).translate(x, h * 0.3, z), bark, m);
  const n = 2 + Math.floor(r() * 3);
  for (let k = 0; k < n; k++) {
    const a = r() * TAU, L = h * (0.25 + r() * 0.2), up = 0.6 + r() * 0.5, y0 = h * (0.45 + r() * 0.15);
    const dx = Math.cos(a) * L * 0.6, dz = Math.sin(a) * L * 0.6, dy = L * up;
    const geo = new THREE.CylinderGeometry(0.1 * h / 5, 0.13 * h / 5, Math.hypot(dx, dy, dz), 6);
    geo.translate(0, Math.hypot(dx, dy, dz) / 2, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(dx, dy, dz).normalize());
    geo.applyQuaternion(q); geo.translate(x, y0, z);
    b.add(geo, bark, m);
    b.add(new THREE.IcosahedronGeometry(0.45 * h / 5, 0).scale(1, 1.3, 1).translate(x + dx, y0 + dy + 0.2, z + dz), tuft, m);
  }
  b.add(new THREE.IcosahedronGeometry(0.5 * h / 5, 0).scale(1, 1.3, 1).translate(x, h * 0.62, z), tuft, m);
};
const brush = (b: Batch, m: THREE.Matrix4, x: number, z: number, s: number) =>
  b.add(new THREE.IcosahedronGeometry(0.5 * s, 0).scale(1.4, 0.6, 1.2).translate(x, 0.2 * s, z), lam("brush", () => ({ color: "#9aa07a" })), m);
const drum = (b: Batch, m: THREE.Matrix4, x: number, z: number, col: string, tip = false) => {
  const g = new THREE.CylinderGeometry(0.3, 0.3, 0.88, 14);
  if (tip) g.rotateX(Math.PI / 2).translate(x, 0.3, z); else g.translate(x, 0.44, z);
  b.add(g, lam("drum" + col, () => ({ color: col })), m);
  if (!tip) for (const y of [0.3, 0.6]) b.add(new THREE.CylinderGeometry(0.31, 0.31, 0.04, 14).translate(x, y, z), iron(), m);
};
const buildDesert = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(AP), r = rng(1947);
  b.add(new THREE.CircleGeometry(900, 64).rotateX(-Math.PI / 2).translate(40, 0.01, 60), lam("lakeBed", () => ({ map: rep(lakeTex(), 36, 36) })), m);
  b.add(new THREE.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), lam("scrub", () => ({ map: rep(scrubTex(), 500, 500), color: "#ffffff" })), m);
  // low hills far off: purple-brown humps in rings, paler with distance
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * TAU + r() * 0.1, d = 1100 + (i % 3) * 300 + r() * 120, h = 60 + r() * 140, w = 260 + r() * 260;
    const col = ["#a77f86", "#b48f8e", "#c4a39a"][i % 3];
    b.add(new THREE.SphereGeometry(1, 12, 6, 0, TAU, 0, Math.PI / 2).scale(w, h, w * 0.6).rotateY(-a).translate(Math.cos(a) * d, -2, Math.sin(a) * d), lam("hill" + (i % 3), () => ({ color: col })), m);
  }
  // the hangar: a long shed with an arched roof, its open front facing +z (dark inside), at (-22, -32)
  const hx = -22, hz = -32, hw = 36, hd = 28, hh = 10;
  const wall = lam("hangarWall", () => ({ map: rep(ribTex("W", "#b8c0b4"), 22, 4), color: "#ffffff" }));
  const roof = lam("hangarRoof", () => ({ map: rep(ribTex("R", "#8a9a90"), 12, 6), color: "#ffffff" }));
  box(b, m, hx - hw / 2, 0, hz - hd / 2, hx - hw / 2 + 0.3, hh, hz + hd / 2, wall);
  box(b, m, hx + hw / 2 - 0.3, 0, hz - hd / 2, hx + hw / 2, hh, hz + hd / 2, wall);
  box(b, m, hx - hw / 2, 0, hz - hd / 2, hx + hw / 2, hh, hz - hd / 2 + 0.3, wall);
  b.add(new THREE.CylinderGeometry(hw / 2, hw / 2, hd, 32, 1, true, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).scale(1, 0.35, 1).translate(hx, hh, hz), roof, m);
  b.add(new THREE.CylinderGeometry(hw / 2, hw / 2, 0.3, 32, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).scale(1, 0.35, 1).translate(hx, hh, hz + hd / 2 - 0.15), wall, m);
  box(b, m, hx - hw / 2 + 0.3, 0, hz - hd / 2 + 0.3, hx + hw / 2 - 0.3, hh, hz + hd / 2 - 1, lam("hangarDark", () => ({ color: "#2a2a30" })));
  // the big sliding doors pushed to the sides, and a lamp over the door
  for (const s of [-1, 1]) box(b, m, hx + s * (hw / 2 - 4), 0, hz + hd / 2, hx + s * (hw / 2 + 0.2), hh - 0.2, hz + hd / 2 + 0.4, lam("hangarDoor", () => ({ map: rep(ribTex("D", "#9aa8a0"), 3, 3), color: "#ffffff" })));
  // windows along the hangar's sides and over the doors, a painted round emblem (no lettering), red-white door posts
  const pane = lam("hangarPane", () => ({ color: "#2c4058" }));
  for (const s of [-1, 1]) for (let z = hz - hd / 2 + 3; z < hz + hd / 2 - 2; z += 3.2) box(b, m, hx + s * (hw / 2 + 0.02) - 0.05, 6.2, z - 1.0, hx + s * (hw / 2 + 0.02) + 0.05, 7.6, z + 1.0, pane);
  for (let x = hx - 10; x <= hx + 10; x += 2.6) box(b, m, x - 0.9, 8.0, hz + hd / 2 + 0.31, x + 0.9, 9.2, hz + hd / 2 + 0.36, pane);
  const emb = new THREE.Mesh(new THREE.CircleGeometry(2.0, 32), lam("hangarEmblem", () => ({ map: emblemTex() })));
  emb.position.set(AP[0] + hx, 12.2, AP[2] + hz + hd / 2 + 0.4); root.add(emb);
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) box(b, m, hx + s * (hw / 2 - 4) - 0.35, k * 1.9, hz + hd / 2 + 0.4, hx + s * (hw / 2 - 4) + 0.35, k * 1.9 + 1.9, hz + hd / 2 + 0.55, lam(k % 2 ? "postW" : "postR", () => ({ color: k % 2 ? "#f2f0ea" : "#c8323a" })));
  // the little control tower: a box on legs with a glass cab
  const tx = 26, tz = -44;
  for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]] as const) b.add(new THREE.CylinderGeometry(0.15, 0.15, 9, 6).translate(tx + dx, 4.5, tz + dz), iron(), m);
  box(b, m, tx - 2.6, 9, tz - 2.6, tx + 2.6, 9.4, tz + 2.6, lam("towerDeck", () => ({ color: "#d8d0c0" })));
  box(b, m, tx - 2.3, 9.4, tz - 2.3, tx + 2.3, 11.4, tz + 2.3, lam("towerGlass", () => ({ color: "#4f7898" })));
  box(b, m, tx - 2.6, 11.4, tz - 2.6, tx + 2.6, 11.8, tz + 2.6, lam("towerDeck", () => ({ color: "#d8d0c0" })));
  // the wind sock on its pole
  b.add(new THREE.CylinderGeometry(0.08, 0.08, 7, 6).translate(14, 3.5, -22), iron(), m);
  b.add(new THREE.CylinderGeometry(0.45, 0.18, 2.4, 12, 1, true).rotateZ(Math.PI / 2 - 0.25).translate(15.2, 6.7, -22), lam("sock", () => ({ color: "#f07a2c", side: THREE.DoubleSide })), m);
  // fuel drums near the hangar, a ladder cart
  for (const [x, z, c, tip] of [[-8, -15, "#c8323a", false], [-7.3, -15.4, "#c8323a", false], [-7.6, -14.4, "#3f6fb5", false], [-6.4, -14.8, "#c8323a", true], [4, -16, "#3f6fb5", false]] as const) drum(b, m, x, z, c, tip);
  b.build(root, true);
  // the spiky trees and brush, kept off the lake and out of every sight line
  const tb = new Batch();
  for (let i = 0; i < 160; i++) {
    const a = r() * TAU, d = 120 + r() * 700, x = 40 + Math.cos(a) * d, z = 60 + Math.sin(a) * d;
    if (Math.hypot(x - 40, z - 60) < 900 && Math.hypot(x - 40, z - 60) > 880) continue;
    const h = 4 + r() * 3;
    if (inTheWay(AP[0] + x - 3, AP[0] + x + 3, 0, h, AP[2] + z - 3, AP[2] + z + 3)) continue;
    desertTree(tb, m, x, z, h, r);
  }
  // brush and trees nearer the night ride spot (on the lake's edge there)
  for (let i = 0; i < 40; i++) {
    const x = 260 + (r() - 0.5) * 160, z = 300 + (r() - 0.5) * 120;
    if (inTheWay(AP[0] + x - 1.5, AP[0] + x + 1.5, 0, 2, AP[2] + z - 1.5, AP[2] + z + 1.5)) continue;
    if (i % 4 === 0) desertTree(tb, m, x - 30, z - 30, 4 + r() * 2, r); else brush(tb, m, x, z, 0.8 + r() * 0.8);
  }
  for (let i = 0; i < 60; i++) {
    const x = (r() - 0.5) * 120, z = (r() - 0.5) * 120 - 40;
    if (Math.abs(x) < 30 && z > -20) continue;
    if (inTheWay(AP[0] + x - 1.5, AP[0] + x + 1.5, 0, 2, AP[2] + z - 1.5, AP[2] + z + 1.5)) continue;
    brush(tb, m, x, z, 0.7 + r() * 0.6);
  }
  tb.build(root, true);
};

/** a round painted emblem: a blue disc, a white star, a red ring (no lettering) */
const emblemTex = () => ctex("emblem", 256, 256, (g) => {
  g.fillStyle = "#c8323a"; g.beginPath(); g.arc(128, 128, 126, 0, TAU); g.fill();
  g.fillStyle = "#2b4a8a"; g.beginPath(); g.arc(128, 128, 104, 0, TAU); g.fill();
  g.fillStyle = "#ffffff"; g.beginPath();
  for (let k = 0; k < 10; k++) { const r = k % 2 ? 36 : 88, a = -Math.PI / 2 + (k * Math.PI) / 5; g.lineTo(128 + r * Math.cos(a), 128 + r * Math.sin(a)); }
  g.fill();
});
/** the night ride's ground: sandy scrub (off the pale lake), and a far ranch with one lit window */
const buildNight = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(NT), r = rng(51);
  b.add(new THREE.CircleGeometry(140, 48).rotateX(-Math.PI / 2).translate(0, 0.03, -40), lam("nightSand", () => ({ map: rep(scrubTex(), 30, 30), color: "#d8c4a0" })), m);
  for (let i = 0; i < 70; i++) {
    const x = (r() - 0.5) * 120, z = -r() * 90 + 6;
    if (Math.abs(x) < 9 && z > -6) continue;
    if (i % 5 === 0) desertTree(b, m, x, z, 4 + r() * 2.5, r); else brush(b, m, x, z, 0.7 + r() * 0.9);
  }
  // the ranch: a low house far off, a warm window and a porch lamp
  box(b, m, -18, 0, -70, -6, 3.2, -64, lam("ranch", () => ({ color: "#7a6a5a" })));
  b.add(new THREE.ConeGeometry(9.2, 2.4, 4).rotateY(Math.PI / 4).scale(1, 1, 0.5).translate(-12, 4.4, -67), lam("ranchRoof", () => ({ color: "#5a3a2a" })), m);
  b.add(new THREE.BoxGeometry(1.6, 1.1, 0.1).translate(-14, 1.7, -63.95), glow("ranchWin", "#ffb860", 2.6), m);
  b.add(new THREE.BoxGeometry(1.6, 1.1, 0.1).translate(-9.5, 1.7, -63.95), glow("ranchWin", "#ffb860", 2.6), m);
  b.build(root, true);
  glowPlane(root, [NT[0] - 12, NT[1] + 2, NT[2] - 63.8], 9, 6, false, 0.5, 0);
};

// ---------------- inside the hangar ----------------
/** the bright desert seen through the open doors */
const doorView = () => ctex("doorView", 512, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#9cc4ec"); gr.addColorStop(0.55, "#e8f0f6"); gr.addColorStop(0.6, "#c4a39a"); gr.addColorStop(0.66, "#efe0c0"); gr.addColorStop(1, "#f2e4c6");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 9; i++) { g.fillStyle = "rgba(167,127,134,0.6)"; g.beginPath(); g.ellipse(r() * 512, 152, 50 + r() * 60, 12 + r() * 10, 0, Math.PI, TAU); g.fill(); }
});
const concreteTex = () => ctex("hangarFloor", 512, 512, (g, r) => {
  g.fillStyle = "#b4aea4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 700; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"; g.fillRect(r() * 512, r() * 512, 3 + r() * 9, 2 + r() * 5); }
  g.fillStyle = "rgba(70,65,60,0.35)"; for (let k = 0; k <= 512; k += 256) { g.fillRect(k, 0, 3, 512); g.fillRect(0, k, 512, 3); }
  for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(60,50,40,0.12)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 40, 14 + r() * 20, r() * 3, 0, TAU); g.fill(); }
});
const LAMPS: V3[] = [[-6, 0, -3], [0, 0, -3], [6, 0, -3], [-6, 0, 4], [6, 0, 4]];
const buildHangar = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(HG), X = HG_X, Z = HG_Z, Hh = HG_H;
  const wall = lam("hgWall", () => ({ map: rep(ribTex("HW", "#9aa898"), 8, 3), color: "#ffffff" }));
  b.add(boxGeo(V(-X, -0.1, -Z), V(X, 0, Z)), lam("hgFloor", () => ({ map: rep(concreteTex(), 6, 5) })), m);
  // painted lines on the floor
  for (const z of [-2.2, 2.2]) b.add(new THREE.BoxGeometry(16, 0.01, 0.12).translate(0, 0.006, z), lam("floorLine", () => ({ color: "#e8c040" })), m);
  b.add(quad(V(-X, 0, Z), V(-X, 0, -Z), V(-X, Hh, -Z), V(-X, Hh, Z)), wall, m);
  b.add(quad(V(X, 0, -Z), V(X, 0, Z), V(X, Hh, Z), V(X, Hh, -Z)), wall, m);
  b.add(quad(V(-X, 0, -Z), V(X, 0, -Z), V(X, Hh, -Z), V(-X, Hh, -Z)), wall, m);
  // the front (+z): wall either side of the open doors, the bright opening, a header above
  b.add(quad(V(X, 0, Z), V(4, 0, Z), V(4, Hh, Z), V(X, Hh, Z)), wall, m);
  b.add(quad(V(-4, 0, Z), V(-X, 0, Z), V(-X, Hh, Z), V(-4, Hh, Z)), wall, m);
  b.add(quad(V(4, 5.2, Z), V(-4, 5.2, Z), V(-4, Hh, Z), V(4, Hh, Z)), wall, m);
  const dv = new THREE.Mesh(new THREE.PlaneGeometry(8, 5.2), new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color(1.15, 1.15, 1.15), emissiveMap: doorView() }));
  dv.rotation.y = Math.PI; dv.position.set(HG[0], HG[1] + 2.6, HG[2] + Z - 0.01); dv.layers.set(NOINK); root.add(dv);
  // the roof: a flat ceiling with trusses across
  b.add(quad(V(-X, Hh, -Z), V(-X, Hh, Z), V(X, Hh, Z), V(X, Hh, -Z)), lam("hgCeil", () => ({ color: "#6a7470" })), m);
  for (let z = -Z + 2; z < Z; z += 4) {
    box(b, m, -X, Hh - 0.6, z - 0.1, X, Hh - 0.4, z + 0.1, iron());
    for (let x = -X + 2; x < X; x += 4) { const g = new THREE.BoxGeometry(0.08, 1.4, 0.08); g.rotateZ(((x / 4) % 2 ? 1 : -1) * 0.8); g.translate(x, Hh - 0.9, z); b.add(g, iron(), m); }
  }
  // hanging lamps: a cord, a green enamel shade, a glowing bulb
  for (const [x, , z] of LAMPS) {
    b.add(new THREE.CylinderGeometry(0.015, 0.015, 3.2, 4).translate(x, Hh - 1.6, z), iron(), m);
    b.add(new THREE.ConeGeometry(0.55, 0.4, 16, 1, true).translate(x, Hh - 3.3, z), lam("lampShade", () => ({ color: "#3f6a4a", side: THREE.DoubleSide })), m);
    b.add(new THREE.SphereGeometry(0.16, 12, 8).translate(x, Hh - 3.5, z), glow("hgBulb", "#ffe0a0", 3.0), m);
  }
  // the workbench along the back wall: a heavy top, a pegboard of tools above, a vice, a toolbox, a broom leaning
  const bx = BENCH[0], bz = BENCH[2];
  const wood = lam("benchWood", () => ({ color: "#a8784e" }));
  box(b, m, bx - 2, 0.9, bz - 0.5, bx + 2, 1.0, bz + 0.5, wood);
  for (const [dx, dz] of [[-1.9, -0.4], [1.9, -0.4], [-1.9, 0.4], [1.9, 0.4]] as const) box(b, m, bx + dx - 0.05, 0, bz + dz - 0.05, bx + dx + 0.05, 0.9, bz + dz + 0.05, wood);
  box(b, m, bx - 2, 1.2, -Z + 0.02, bx + 2, 2.6, -Z + 0.06, lam("pegboard", () => ({ color: "#c9a878" })));
  for (let k = 0; k < 7; k++) box(b, m, bx - 1.7 + k * 0.5, 1.6 + (k % 2) * 0.3, -Z + 0.06, bx - 1.62 + k * 0.5, 2.3, -Z + 0.1, iron());
  box(b, m, bx + 1.2, 1.0, bz - 0.2, bx + 1.5, 1.18, bz + 0.1, iron());
  box(b, m, bx - 1.5, 1.0, bz - 0.3, bx - 0.8, 1.3, bz + 0.1, lam("toolRed", () => ({ color: "#c8323a" })));
  // a lamp over the bench
  b.add(new THREE.ConeGeometry(0.3, 0.25, 14, 1, true).translate(bx, 2.9, bz + 0.1), lam("lampShade", () => ({ color: "#3f6a4a", side: THREE.DoubleSide })), m);
  b.add(new THREE.SphereGeometry(0.1, 10, 8).translate(bx, 2.8, bz + 0.1), glow("hgBulb", "#ffe0a0", 3.0), m);
  // a ladder up to the plane's door, a tool trolley, drums along the left wall
  const lad = lam("ladder", () => ({ color: "#d8c068" }));
  for (const dz of [-0.25, 0.25]) { const g = new THREE.BoxGeometry(0.06, 1.4, 0.06); g.rotateX(-0.25); g.translate(0.6 + dz, 0.68, 1.35); b.add(g, lad, m); }
  for (let k = 0; k < 4; k++) box(b, m, 0.33, 0.25 + k * 0.32, 1.42 - k * 0.08, 0.87, 0.29 + k * 0.32, 1.46 - k * 0.08, lad);
  for (const [x, z] of [[-11.5, -6], [-11.5, -5.2], [-10.8, -5.6]] as const) drum(b, m, x, z, "#c8323a");
  // outer shell
  b.add(boxGeo(V(-X - 0.3, -0.3, -Z - 0.3), V(X + 0.3, Hh + 0.3, -Z - 0.01)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.add(boxGeo(V(-X - 0.3, -0.3, Z + 0.01), V(X + 0.3, Hh + 0.3, Z + 0.3)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  for (const s of [-1, 1]) b.add(boxGeo(V(s < 0 ? -X - 0.3 : X + 0.01, -0.3, -Z), V(s < 0 ? -X - 0.01 : X + 0.3, Hh + 0.3, Z)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.add(boxGeo(V(-X, Hh + 0.01, -Z), V(X, Hh + 0.3, Z)), lam("roomOuter", () => ({ color: "#5a4a40" })), m);
  b.build(root, false);
  // the warm pools under the lamps, the bench light, the daylight spilling in at the doors; dark corners stay dark
  for (const [x, , z] of LAMPS) glowPlane(root, [HG[0] + x, HG[1] + 0.012, HG[2] + z], 5.5, 5.5, true, 0.55);
  glowPlane(root, [HG[0] + bx, HG[1] + 1.01, HG[2] + bz + 0.1], 3.2, 1.6, true, 0.8);
  glowPlane(root, [HG[0] + bx, HG[1] + 0.013, HG[2] + bz + 1.4], 4.0, 3.0, true, 0.4);
  glowPlane(root, [HG[0], HG[1] + 0.014, HG[2] + Z - 2.5], 8, 5, true, 0.45);
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), I = new THREE.Matrix4(), g = new THREE.Group();
  if (name === "barrels") {
    drum(b, I, 0, 0, "#c8323a"); drum(b, I, 0.7, 0.3, "#3f6fb5"); drum(b, I, 0.3, 0.8, "#c8323a", true);
  } else if (name === "chocks") {
    for (const z of [-0.4, 0.4]) b.add(new THREE.BoxGeometry(0.5, 0.22, 0.25).translate(0, 0.11, z), lam("chock", () => ({ color: "#f2c230" })), I);
    b.add(new THREE.BoxGeometry(0.06, 0.06, 1.0).translate(0, 0.2, 0), lam("chockRope", () => ({ color: "#e8e0c8" })), I);
    b.add(new THREE.IcosahedronGeometry(0.5, 0).scale(1.4, 0.6, 1.2).translate(1.2, 0.2, 0.6), lam("brush", () => ({ color: "#9aa07a" })), I);
  } else if (name === "toolbox") {
    b.add(new THREE.BoxGeometry(0.7, 0.35, 0.35).translate(0, 0.18, 0), lam("toolRed", () => ({ color: "#c8323a" })), I);
    b.add(new THREE.BoxGeometry(0.4, 0.05, 0.05).translate(0, 0.42, 0), iron(), I);
    b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.88, 14).translate(0.9, 0.44, -0.3), lam("drum#3f6fb5", () => ({ color: "#3f6fb5" })), I);
  } else if (name === "cactus") {
    desertTree(b, I, 0, 0, 3.6, rng(7));
    b.add(new THREE.IcosahedronGeometry(0.5, 0).scale(1.4, 0.6, 1.2).translate(1.0, 0.2, 0.5), lam("brush", () => ({ color: "#9aa07a" })), I);
  } else return null;
  b.build(g, false);
  g.scale.setScalar(s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.castShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};

// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, _kit: Kit, rays: Ray[]) => {
  setSight(rays);
  buildDesert(root);
  setSight([]);
  buildNight(root);
  buildDeck(root);
  buildHangar(root);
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
    if (deckMesh) (deckMesh.material as THREE.MeshLambertMaterial).map!.offset.set(-p.plane.clouds / 667, 0);
  }
}
