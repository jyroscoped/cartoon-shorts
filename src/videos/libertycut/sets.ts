// The sets of "Why the Statue of Liberty Turned Green", our own storybook New York Harbor: a round island of lawn and
// trees with a paved plaza, a stone sea wall and a pier, the excursion steamboat and sailing boats on the water, and the
// city across the water behind her (blocks with lit windows, spires, smoking chimneys); Bartholdi's workshop in Paris
// and the committee room in Washington (one room plan each). The statue, her pedestal and fort are hero.ts.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, tri, Kit, Ray, setSight, inTheWay, prop } from "../../engine/build";
import { ctex, rng, planksHD, rep, jit, cobbleHD, grassHD, stoneHD, roofHD, waterNear } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { D0, SHOP, HALL, ROOM_H, PropPose, V3, SHORE_Z, BOAT } from "./story";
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
/** a sailing boat on the water: a small hull with a white triangular sail */
const sailboat = (b: Batch, x: number, z: number, yaw: number, s = 1) => {
  const m = at([x, D0, z]).multiply(new THREE.Matrix4().makeRotationY(yaw)).multiply(new THREE.Matrix4().makeScale(s, s, s));
  b.add(new THREE.SphereGeometry(1, 16, 8, 0, TAU, Math.PI / 2, Math.PI / 2).scale(3.2, 1.0, 1.2).translate(0, 0.55, 0), lam("boatHull", () => ({ map: rep(planksHD(), 0.6, 0.3), color: "#6a4a3c" })), m);
  b.add(new THREE.CylinderGeometry(3.0, 3.0, 0.08, 16).scale(1, 1, 0.36).translate(0, 0.55, 0), lam("boatDeck", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#b08a5e" })), m);
  b.add(new THREE.CylinderGeometry(0.06, 0.08, 6, 8).translate(0.4, 3.5, 0), woodD(), m);
  b.add(tri(V(0.5, 1.0, 0), V(0.5, 6.3, 0), V(3.4, 1.2, 0)), lam("sailWhite", () => ({ color: "#f4efe2", side: THREE.DoubleSide })), m);
  b.add(tri(V(0.3, 1.0, 0), V(0.3, 5.2, 0), V(-2.2, 1.2, 0)), lam("sailWhite", () => ({ color: "#f4efe2", side: THREE.DoubleSide })), m);
};
/** an excursion steamboat: a white hull, a deck with rails, a cabin, a tall black-banded funnel, bunting */
export const steamboat = (b: Batch, x: number, z: number, yaw: number, s = 1) => {
  const m = at([x, D0, z]).multiply(new THREE.Matrix4().makeRotationY(yaw)).multiply(new THREE.Matrix4().makeScale(s, s, s));
  const hull = new THREE.Shape(); hull.moveTo(-8, -2.4); hull.lineTo(6, -2.4); hull.quadraticCurveTo(9.5, -1.6, 10.5, 0); hull.quadraticCurveTo(9.5, 1.6, 6, 2.4); hull.lineTo(-8, 2.4); hull.quadraticCurveTo(-9, 0, -8, -2.4);
  const hg = new THREE.ExtrudeGeometry(hull, { depth: 1.8, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 1 }); hg.rotateX(-Math.PI / 2).translate(0, -0.6, 0);
  b.add(hg, lam("steamHull", () => ({ color: "#f2ede2" })), m);
  box(b, m, -8.2, 0.85, -2.5, 6.5, 1.05, 2.5, lam("steamStripe", () => ({ color: "#b8323a" })));
  box(b, m, -7.8, 1.2, -2.2, 6, 1.3, 2.2, lam("boatDeck", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#b08a5e" })));
  for (const s2 of [-1, 1]) { for (let k = 0; k < 14; k++) box(b, m, -7.6 + k, 1.3, s2 * 2.15 - 0.03, -7.55 + k, 2.2, s2 * 2.15 + 0.03, woodD()); box(b, m, -7.7, 2.15, s2 * 2.15 - 0.05, 6, 2.25, s2 * 2.15 + 0.05, wood()); }
  box(b, m, -6.5, 1.3, -1.3, -2.5, 3.6, 1.3, lam("steamCabin", () => ({ color: "#efe6cf" })));
  box(b, m, -6.8, 3.6, -1.6, -2.2, 3.8, 1.6, lam("steamRoof", () => ({ color: "#4a5a6a" })));
  for (let k = 0; k < 4; k++) box(b, m, -6.2 + k, 2.2, 1.31, -5.7 + k, 3.0, 1.33, lam("steamWin", () => ({ color: "#3a4a5e" })));
  b.add(new THREE.CylinderGeometry(0.55, 0.6, 4.2, 16).translate(-4.4, 5.9, 0), lam("funnel", () => ({ color: "#2a2a30" })), m);
  b.add(new THREE.CylinderGeometry(0.62, 0.62, 0.6, 16).translate(-4.4, 6.6, 0), lam("steamStripe", () => ({ color: "#b8323a" })), m);
  b.add(new THREE.CylinderGeometry(0.05, 0.06, 6, 8).translate(3.5, 4.2, 0), woodD(), m);
  const flags = ["#2a4fa0", "#f4f1ea", "#d6323a", "#e8b440"];
  for (let k = 0; k < 9; k++) { const u = k / 8, xx = 3.5 + (-4.4 - 3.5) * u, yy = 7.2 - 1.3 * Math.sin(Math.PI * u); b.add(tri(V(xx, yy, 0), V(xx + 0.5, yy, 0), V(xx + 0.25, yy - 0.6, 0)), lam("bunting" + (k % 4), () => ({ color: flags[k % 4], side: THREE.DoubleSide })), m); }
  const rope = new THREE.CatmullRomCurve3(Array.from({ length: 17 }, (_, k) => { const u = k / 16; return V(3.5 + (-4.4 - 3.5) * u + 0.25, 7.22 - 1.3 * Math.sin(Math.PI * u), 0); }));
  b.add(new THREE.TubeGeometry(rope, 32, 0.035, 5, false), lam("buntingRope", () => ({ color: "#3a3440" })), m);
};
/** the island: a round lawn with a paved plaza in front of the fort, a stone sea wall, trees and lamp posts */
const buildHarbor = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), r = rng(1886), I = new THREE.Matrix4();
  const grassM = lam("islandGrass", () => ({ map: rep(grassHD(), 18, 18), color: "#a6c47a" }));
  b.add(new THREE.CircleGeometry(SHORE_Z + 2, 96).rotateX(-Math.PI / 2).translate(0, D0, 0), grassM, I);
  const pave = lam("plazaPave", () => ({ map: rep(cobbleHD(), 6, 6), color: "#e2d8c4" }));
  b.add(new THREE.PlaneGeometry(26, 24).rotateX(-Math.PI / 2).translate(0, D0 + 0.01, 33), pave, I);
  b.add(new THREE.PlaneGeometry(8, 14).rotateX(-Math.PI / 2).translate(0, D0 + 0.012, 21), pave, I);
  // the sea wall: a ring of granite blocks with a pier jutting out at the front
  b.add(new THREE.CylinderGeometry(SHORE_Z + 2.2, SHORE_Z + 3.2, 2.4, 96, 1, true).translate(0, D0 - 1.1, 0), lam("seaWall", () => ({ map: rep(stoneHD("seaWallHD", ["#b4a894", "#a89c88", "#c0b4a0", "#9c907c"], "#7f7466"), 30, 0.5), color: "#ffffff" })), I);
  b.add(new THREE.TorusGeometry(SHORE_Z + 2.1, 0.35, 6, 96).rotateX(Math.PI / 2).translate(0, D0 + 0.1, 0), lam("seaWallCap", () => ({ color: "#d4cab8" })), I);
  box(b, I, -5, D0 - 1.5, SHORE_Z, 5, D0 + 0.05, SHORE_Z + 16, lam("pierPlanks", () => ({ map: rep(planksHD(), 2, 4), color: "#b8946a" })));
  for (const x of [-4.8, 4.8]) for (let z = SHORE_Z + 1; z < SHORE_Z + 16; z += 3) b.add(new THREE.CylinderGeometry(0.25, 0.25, 4, 8).translate(x, D0 - 1.5, z), woodD(), I);
  // trees round the lawn (kept clear of the plaza, the stair and the pier)
  setSight([]);
  for (let k = 0; k < 46; k++) {
    const a = r() * TAU, d = 24 + r() * 17, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (z > 12 && Math.abs(x) < 16) continue;
    prop(b, kit, ["tree_oak", "tree_fat", "tree_default"][k % 3], x, D0, z, 5 + r() * 3, r() * TAU);
  }
  // lamp posts along the plaza
  for (const [x, z] of [[-12, 24], [12, 24], [-12, 38], [12, 38]] as const) lampPost(b, x, z);
  b.build(root, true);
  // the water, scrolled per frame, and surf round the sea wall
  const sea = seaTex(); sea.wrapS = sea.wrapT = THREE.RepeatWrapping; sea.repeat.set(120, 120); SEA.tex = sea;
  const seaM = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), lam("harborSeaM", () => ({ map: sea, color: "#ffffff" })));
  seaM.position.set(0, D0 - 0.6, 0); seaM.receiveShadow = true; root.add(seaM);
  for (const [dr, k] of [[3.6, 1], [6.5, 0.7]] as const) {
    const ft = foamTex(); ft.wrapS = THREE.RepeatWrapping; ft.repeat.set(40, 1);
    const fm = new THREE.Mesh(new THREE.RingGeometry(SHORE_Z + dr - 0.8 * k, SHORE_Z + dr + 0.8 * k, 96, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: ft, transparent: true, depthWrite: false, color: "#ffffff" }));
    fm.position.set(0, D0 - 0.55, 0); fm.layers.set(NOINK); fm.userData.s0 = 1; root.add(fm); SEA.foam.push(fm);
  }
  // boats across the harbour, the excursion steamboat in front of the island
  const bb = new Batch();
  steamboat(bb, BOAT[0], BOAT[2], 0.15);
  for (let k = 0; k < 22; k++) { const a = -1.2 + r() * 2.4 + (k % 2) * Math.PI, d = 85 + r() * 160; sailboat(bb, Math.sin(a) * d, Math.cos(a) * d * (a > Math.PI / 2 ? -1 : 1) + (k % 2 ? 0 : 40), r() * TAU, 0.9 + r() * 0.5); }
  for (const [x, z, y] of [[-70, 120, 0.6], [80, 150, -0.4], [-150, 60, 1.2]] as const) steamboat(bb, x, z, y, 1.2);
  bb.build(root, true);
  // the city across the water behind her: blocks of brick and stone with lit windows, church spires, chimneys
  const cb = new Batch();
  for (let k = 0; k < 90; k++) {
    const x = -520 + k * 11.5 + r() * 6, z = -420 - r() * 120, w = 9 + r() * 9, d = 9 + r() * 9, h = 14 + r() * 26 + (Math.abs(x) < 160 ? r() * 30 : 0);
    const wall = ["#a8684a", "#c4b49a", "#9a5a44", "#d0c4ae", "#8a7a6a"][k % 5];
    cb.add(new THREE.BoxGeometry(w, h, d).translate(x, D0 + h / 2, z), lam("tower" + (k % 5), () => ({ map: rep(windowsTex("t" + (k % 5), wall), 1, 1), color: "#ffffff" })), I);
    cb.add(new THREE.BoxGeometry(w + 0.6, 1.2, d + 0.6).translate(x, D0 + h + 0.6, z), lam("towerCap", () => ({ color: "#5c6472" })), I);
    if (k % 7 === 3) cb.add(new THREE.ConeGeometry(3, 26, 6).translate(x, D0 + h + 13, z), lam("spire", () => ({ color: "#4a5a6a" })), I);
    if (k % 6 === 1) { cb.add(new THREE.CylinderGeometry(1.4, 1.8, 18, 10).translate(x + 3, D0 + h + 9, z), lam("chimneyBrick", () => ({ color: "#7a4a3a" })), I); SMOKE.push([[x + 3, D0 + h + 18, z], 4]); }
  }
  cb.add(new THREE.PlaneGeometry(1400, 60).rotateX(-Math.PI / 2).translate(0, D0 - 0.4, -440), lam("cityQuay", () => ({ color: "#8a8478" })), I);
  cb.build(root, false);
};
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
/** the study (green walls), the hall with the back staircase (buff walls) and the experiment room (bare grey plaster,
 *  no hanging lamp over the balance, no desk) */
/** Bartholdi's workshop (copper sheets, a giant copper hand, an anvil) and the committee room (a long desk, flags) */
const buildRooms = (root: THREE.Object3D) => {
  buildRoom(root, SHOP, "shop", "#9a8468", "rgba(120,90,60,0.12)", false, ROOM_H, "stone", true, { hang: true, desk: false, bench: true });
  const b = new Batch(), sm = at(SHOP);
  const cu = lam("statueP0b", () => ({ color: "#e08c52" })), cuD = lam("copperDark", () => ({ color: "#b8693c" }));
  // copper sheets leaning on the bench and one on the anvil, a giant hand of the statue on a trestle behind
  for (let k = 0; k < 4; k++) b.add(new THREE.BoxGeometry(1.0, 1.4, 0.03).rotateX(-0.25).translate(-3.2 + k * 0.28, 0.72, -2.0 + k * 0.05), k % 2 ? cu : cuD, sm);
  b.add(new THREE.CylinderGeometry(0.22, 0.3, 0.6, 12).translate(-0.9, 0.3, -1.2), iron(), sm);
  b.add(new THREE.BoxGeometry(0.8, 0.22, 0.36).translate(-0.9, 0.7, -1.2), iron(), sm);
  b.add(new THREE.ConeGeometry(0.11, 0.42, 12).rotateZ(Math.PI / 2).translate(-1.51, 0.74, -1.2), iron(), sm); // the anvil horn
  b.add(new THREE.BoxGeometry(0.9, 0.02, 0.7).rotateY(0.3).translate(-0.9, 0.82, -1.2), cu, sm);
  // the giant hand: a palm and four fingers and a thumb, cupped upward, on a trestle
  const hand = new THREE.Matrix4().compose(V(0.45, 0.9, -3.0), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.3, 0.3, 0.2)), V(1, 1, 1)).premultiply(sm);
  b.add(new THREE.BoxGeometry(1.3, 0.4, 1.4).translate(0, 0.3, 0), cu, hand);
  for (let k = 0; k < 4; k++) b.add(new THREE.CapsuleGeometry(0.17, 1.0, 4, 8).rotateX(Math.PI / 2 - 0.4).translate(-0.48 + k * 0.32, 0.55, 1.1), cu, hand);
  b.add(new THREE.CapsuleGeometry(0.19, 0.7, 4, 8).rotateZ(1.1).translate(0.85, 0.5, 0.2), cu, hand);
  for (const x of [-0.25, 1.15]) box(b, sm, x - 0.06, 0, -3.5, x + 0.06, 0.9, -2.5, woodD());
  box(b, sm, -0.45, 0.88, -3.55, 1.35, 0.98, -2.4, wood());
  b.build(root, false);
  buildRoom(root, HALL, "hall", "#8a3a36", "rgba(40,10,10,0.18)", false, ROOM_H, "parquet", false, { hang: true, desk: false, bench: false });
  const h = new Batch(), hm = at(HALL);
  // the long committee desk with green baize, an inkwell, papers, a gavel; the flag on a pole
  box(h, hm, -1.6, 0.78, -1.4, 2.2, 0.86, -0.4, lam("baize", () => ({ color: "#3e6a4a" })));
  box(h, hm, -1.65, 0.0, -1.45, 2.25, 0.78, -1.35, woodD());
  for (const x of [-1.55, 2.15]) box(h, hm, x - 0.05, 0, -1.4, x + 0.05, 0.78, -0.4, woodD());
  h.add(new THREE.BoxGeometry(0.34, 0.005, 0.24).rotateY(0.2).translate(-0.6, 0.865, -0.8), lam("letterPaper", () => ({ color: "#f4ecd8" })), hm);
  h.add(new THREE.BoxGeometry(0.34, 0.005, 0.24).rotateY(-0.3).translate(1.4, 0.865, -0.9), lam("letterPaper", () => ({ color: "#f4ecd8" })), hm);
  h.add(new THREE.CylinderGeometry(0.05, 0.06, 0.06, 10).translate(-1.1, 0.89, -0.7), lam("inkwell", () => ({ color: "#2a2a3a" })), hm);
  h.add(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 8).translate(-3.2, 1.3, -2.8), lam("brass", () => ({ color: "#d9a441" })), hm);
  h.add(new THREE.PlaneGeometry(1.1, 0.7).translate(-2.6, 2.2, -2.8), lam("usFlag", () => ({ map: ctex("usFlag", 256, 160, (g) => { for (let k = 0; k < 13; k++) { g.fillStyle = k % 2 ? "#f4f1ea" : "#c8323a"; g.fillRect(0, (k * 160) / 13, 256, 160 / 13 + 1); } g.fillStyle = "#2a3e7a"; g.fillRect(0, 0, 110, 86); g.fillStyle = "#f4f1ea"; for (let y = 10; y < 80; y += 14) for (let x = 10; x < 104; x += 16) g.fillRect(x, y, 4, 4); }), color: "#ffffff", side: THREE.DoubleSide })), hm);
  h.build(root, false);
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), I = new THREE.Matrix4(), g = new THREE.Group();
  if (name === "lamp") lampPost(b, 0, 0);
  else if (name === "bench") {
    const ir = lam("lampIron", () => ({ color: "#2e3a34" }));
    for (let k = 0; k < 4; k++) box(b, I, -1, 0.42 + (k > 1 ? 0.2 * (k - 1) : 0), -0.25 + (k > 1 ? 0.3 : k * 0.18), 1, 0.47 + (k > 1 ? 0.2 * (k - 1) : 0), -0.12 + (k > 1 ? 0.33 : k * 0.18), wood());
    for (const x of [-0.85, 0.85]) box(b, I, x - 0.05, 0, -0.25, x + 0.05, 0.9, 0.35, ir);
  } else if (name === "buckets") {
    const can = lam("paintCan", () => ({ color: "#c9ccd6" })), paint = lam("paintWet", () => ({ color: "#6a4a32" }));
    for (const [x, z, k] of [[0, 0, 1], [0.7, 0.3, 0.85], [-0.6, 0.4, 0.9]] as const) {
      b.add(new THREE.CylinderGeometry(0.3 * k, 0.27 * k, 0.55 * k, 16).translate(x, 0.275 * k, z), can, I);
      b.add(new THREE.CircleGeometry(0.27 * k, 16).rotateX(-Math.PI / 2).translate(x, 0.53 * k, z), paint, I);
    }
    box(b, I, -1.2, 0, -0.6, 1.2, 0.08, 0.9, lam("dropCloth", () => ({ color: "#e8e0cc" })));
  } else if (name === "flags") {
    for (const [x, z, c] of [[0, 0, "#c8323a"], [0.5, 0.4, "#2a4fa0"]] as const) {
      b.add(new THREE.CylinderGeometry(0.025, 0.025, 2.2, 6).translate(x, 1.1, z), woodD(), I);
      b.add(new THREE.PlaneGeometry(0.7, 0.45).translate(x + 0.36, 1.95, z), lam("flag" + c, () => ({ color: c, side: THREE.DoubleSide })), I);
    }
  } else if (name === "ladder") {
    for (const x of [-0.3, 0.3]) b.add(new THREE.BoxGeometry(0.08, 7, 0.08).translate(x, 3.5, 0), wood(), I);
    for (let y = 0.3; y < 7; y += 0.4) b.add(new THREE.BoxGeometry(0.6, 0.05, 0.06).translate(0, y, 0), wood(), I);
    g.rotation.x = -0.25;
  } else return null;
  b.build(g, false);
  g.scale.setScalar(s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.castShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};

// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  buildHarbor(root, kit);
  buildRooms(root);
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
    // the harbour drifts, the surf round the sea wall breathes
    if (SEA.tex) SEA.tex.offset.set(p.t * 0.008, -p.t * 0.012);
    SEA.foam.forEach((m, k) => { const s = 1 + 0.008 * Math.sin(p.t * 0.9 + k * 1.7); m.scale.set(s, 1, s); ((m.material as THREE.MeshBasicMaterial).map as THREE.Texture).offset.x = p.t * 0.004 * (k + 1); });
  }
}
void wood; void barrel; void crate; void glowPlane; void TAU; void sstep; void fbm; void cobbleHD; void prop; void quad; void tri; void waterNear; void hash;
void setSight; void inTheWay; void grassHD; void roofHD; void stairs; void vnoise; void steamboat;
