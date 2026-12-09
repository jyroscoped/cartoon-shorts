// The sets of "A Wagon Gone With the Wind", our own storybook Dutch coast of about 1600: a long flat beach of pale sand
// running along x, dark wet sand at the waterline and the North Sea toward -z with lines of surf; rolling dunes with
// marram grass toward +z, a few fishing boats pulled up on the sand, windmills and a church tower on the dunes; and
// Stevin's study at the prince's court (one room plan). The sailing wagon is hero.ts, posed per frame.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, tri, Kit, Ray, setSight, inTheWay, prop } from "../../engine/build";
import { ctex, rng, planksHD, rep, jit, cobbleHD, grassHD, stoneHD, roofHD, waterNear } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { D0, STUDY, ROOM_H, PropPose, V3, SHORE_Z, DUNE_Z } from "./story";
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

// ---------------- the beach ----------------
const sandTex = (key: string, base: string, dark: string, light: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 2600; k++) { g.fillStyle = r() < 0.5 ? dark : light; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 2); }
  // wind ripples
  g.strokeStyle = dark; g.globalAlpha = 0.55; g.lineWidth = 4;
  for (let y = 10; y < 512; y += 22) { g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + 5 * Math.sin(x * 0.05 + y)); g.stroke(); }
  g.globalAlpha = 1;
});
const seaTex = () => ctex("northSea", 512, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#3f86a8"); gr.addColorStop(1, "#4a96b0");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 90; k++) {
    const x = r() * 512, y = r() * 512, w = 30 + r() * 70;
    g.strokeStyle = r() < 0.5 ? "rgba(255,255,255,0.75)" : "rgba(30,80,110,0.45)"; g.lineWidth = 3 + r() * 3;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 6, x + w, y); g.stroke();
  }
});
const foamTex = () => ctex("surfFoam", 512, 64, (g, r) => {
  g.clearRect(0, 0, 512, 64);
  for (let k = 0; k < 220; k++) { g.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.5})`; g.beginPath(); g.ellipse(r() * 512, 20 + r() * 26, 6 + r() * 16, 3 + r() * 6, 0, 0, TAU); g.fill(); }
});
/** the sea and the surf, scrolled per frame (ShortProps) */
const SEA: { tex?: THREE.Texture; foam: THREE.Mesh[] } = { foam: [] };
const windmill = (b: Batch, x: number, z: number, y: number, s: number) => {
  const m = at([x, y, z]);
  b.add(new THREE.CylinderGeometry(1.2 * s, 1.9 * s, 7 * s, 8).translate(0, 3.5 * s, 0), lam("millBody", () => ({ color: "#7a5a44" })), m);
  b.add(new THREE.ConeGeometry(1.6 * s, 2.2 * s, 8).translate(0, 8.1 * s, 0), lam("millCap", () => ({ color: "#4a4e5a" })), m);
  const sail = lam("millSail", () => ({ color: "#e8dcc4" }));
  for (let k = 0; k < 4; k++) b.add(new THREE.BoxGeometry(0.7 * s, 6.5 * s, 0.08).translate(0.35 * s, 3.4 * s, 0).rotateZ((k * Math.PI) / 2 + 0.4).translate(0, 7.4 * s, 1.75 * s), sail, m);
};
const church = (b: Batch, x: number, z: number, y: number) => {
  const m = at([x, y, z]), brick = lam("churchBrick", () => ({ color: "#9a6450" })), roof = lam("churchRoof", () => ({ color: "#4a5a6a" }));
  b.add(new THREE.BoxGeometry(6, 18, 6).translate(0, 9, 0), brick, m);
  b.add(new THREE.ConeGeometry(4.4, 12, 4).rotateY(Math.PI / 4).translate(0, 24, 0), roof, m);
  b.add(new THREE.BoxGeometry(18, 9, 9).translate(-10, 4.5, 0), brick, m);
  b.add(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4).scale(19, 6, 12).translate(-10, 12, 0), roof, m);
  for (let k = -3; k <= 3; k++) b.add(new THREE.BoxGeometry(5, 5 + ((k * 7 + 9) % 3), 5).translate(-26 + k * 6, 2.5, 6 + (k % 2) * 2), lam("cottage" + (k & 1), () => ({ color: k & 1 ? "#b06a4c" : "#d8c8a8" })), m);
};
/** a beached fishing boat (a broad flat-bottomed hull lying on the sand, mast stepped) */
const boat = (b: Batch, x: number, z: number, yaw: number) => {
  const m = at([x, D0, z]).multiply(new THREE.Matrix4().makeRotationY(yaw));
  const hull = new THREE.SphereGeometry(1, 18, 10, 0, TAU, Math.PI / 2, Math.PI / 2).scale(4.2, 1.6, 2.0).translate(0, 1.55, 0);
  b.add(hull, lam("boatHull", () => ({ map: rep(planksHD(), 0.6, 0.3), color: "#5a4a3c" })), m);
  b.add(new THREE.CylinderGeometry(3.9, 3.9, 0.1, 18).scale(1, 1, 0.47).translate(0, 1.55, 0), lam("boatDeck", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#a07a54" })), m);
  b.add(new THREE.CylinderGeometry(0.08, 0.1, 6, 8).translate(0.6, 4.5, 0), woodD(), m);
};
const buildBeach = (root: THREE.Object3D) => {
  const b = new Batch(), r = rng(1600), I = new THREE.Matrix4();
  // dry sand everywhere, wet sand along the waterline
  const dry = lam("drySand", () => ({ map: rep(sandTex("drySand", "#dcc08e", "#c4a672", "#ead6aa"), 600, 120), color: "#ffffff" }));
  b.add(new THREE.PlaneGeometry(8000, 600).rotateX(-Math.PI / 2).translate(0, D0, 300 + SHORE_Z), dry, I);
  const wet = lam("wetSand", () => ({ map: rep(sandTex("wetSand", "#b8a88a", "#a49478", "#cfc4ac"), 900, 2), color: "#ffffff" }));
  b.add(new THREE.PlaneGeometry(8000, 10).rotateX(-Math.PI / 2).translate(0, D0 + 0.006, SHORE_Z + 5), wet, I);
  // dunes: rolling hills along the back of the beach, marram tufts on them
  const dg = new THREE.PlaneGeometry(8000, 220, 400, 22).rotateX(-Math.PI / 2), pa = dg.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pa.count; i++) {
    const x = pa.getX(i), z = pa.getZ(i) + 110, rise = sstep(0, 30, z);
    pa.setY(i, D0 - 0.05 + rise * (6 + 8 * fbm(x * 0.012, z * 0.03)) + rise * 0.04 * z);
    pa.setZ(i, z + DUNE_Z);
  }
  dg.computeVertexNormals();
  b.add(dg, lam("duneSand", () => ({ map: rep(sandTex("duneSand", "#d6bc88", "#bea06a", "#e6d0a2"), 500, 16), color: "#ffffff" })), I);
  const grass = lam("marram", () => ({ color: "#8aa858" })), grass2 = lam("marram2", () => ({ color: "#6e9048" }));
  for (let k = 0; k < 2600; k++) {
    const x = (r() - 0.5) * 3000, z = DUNE_Z + 4 + r() * 90, u = sstep(0, 30, z - DUNE_Z), y = D0 - 0.05 + u * (6 + 8 * fbm(x * 0.012, (z - DUNE_Z) * 0.03)) + u * 0.04 * (z - DUNE_Z);
    b.add(new THREE.ConeGeometry(0.5 + r() * 0.5, 0.9 + r() * 0.6, 5).translate(x, y + 0.35, z), k % 2 ? grass : grass2, I);
  }
  // a few loose tufts on the dry sand near the dune foot
  for (let k = 0; k < 500; k++) b.add(new THREE.ConeGeometry(0.3 + r() * 0.3, 0.5 + r() * 0.4, 5).translate((r() - 0.5) * 3000, D0 + 0.2, DUNE_Z - 8 + r() * 12), grass, I);
  // fishing boats pulled up on the sand, windmills and church towers along the dunes
  for (let k = -12; k <= 12; k++) { const x = k * 130 + (r() - 0.5) * 50; boat(b, x, SHORE_Z + 9 + r() * 4, 0.3 * (r() - 0.5)); if (r() < 0.6) boat(b, x + 14, SHORE_Z + 11 + r() * 3, Math.PI + 0.3 * (r() - 0.5)); }
  boat(b, 600 - 53, SHORE_Z + 10, 0.5);
  for (let k = -8; k <= 8; k++) windmill(b, k * 190 + 40, DUNE_Z + 55 + r() * 30, D0 + 12, 1.4 + r() * 0.3);
  for (const x of [-1100, -420, 260, 980]) church(b, x, DUNE_Z + 110, D0 + 12);
  b.build(root, true);
  // the sea and the surf (scrolled per frame)
  const sea = seaTex(); sea.wrapS = sea.wrapT = THREE.RepeatWrapping; sea.repeat.set(160, 30); SEA.tex = sea;
  const seaM = new THREE.Mesh(new THREE.PlaneGeometry(8000, 1500).rotateX(-Math.PI / 2), lam("northSeaM", () => ({ map: sea, color: "#ffffff" })));
  seaM.position.set(0, D0 - 0.02, SHORE_Z - 750); seaM.receiveShadow = true; root.add(seaM);
  for (const [dz, k] of [[0.2, 1], [-3.5, 0.8], [-8, 0.6]] as const) {
    const ft = foamTex(); ft.wrapS = THREE.RepeatWrapping; ft.repeat.set(400, 1);
    const fm = new THREE.Mesh(new THREE.PlaneGeometry(8000, 1.6 * k).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: ft, transparent: true, depthWrite: false, color: "#ffffff" }));
    fm.position.set(0, D0 + 0.01, SHORE_Z + dz); fm.layers.set(NOINK); fm.userData.z0 = SHORE_Z + dz; root.add(fm); SEA.foam.push(fm);
  }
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
const buildRooms = (root: THREE.Object3D) => {
  buildRoom(root, STUDY, "study", "#e4dcc4", "rgba(120,100,70,0.12)", false, ROOM_H, "parquet", false);
  // the study: a globe, a slate with a triangle chalked on it, instruments on the desk
  const b = new Batch(), sm = at(STUDY);
  b.add(new THREE.CylinderGeometry(0.03, 0.06, 0.9, 10).translate(-2.6, 0.45, 1.6), woodD(), sm);
  b.add(new THREE.SphereGeometry(0.32, 20, 14).translate(-2.6, 1.15, 1.6), lam("globe", () => ({ color: "#6a9ac0" })), sm);
  b.add(new THREE.BoxGeometry(1.4, 1.0, 0.05).translate(1.6, 1.8, -3.45), lam("slateBoard", () => ({ map: ctex("slateTri", 256, 192, (g) => { g.fillStyle = "#2e3a36"; g.fillRect(0, 0, 256, 192); g.strokeStyle = "#f4f1ea"; g.lineWidth = 6; g.beginPath(); g.moveTo(40, 160); g.lineTo(200, 160); g.lineTo(200, 40); g.closePath(); g.stroke(); g.beginPath(); g.arc(128, 96, 30, 0, TAU); g.stroke(); }), color: "#ffffff" })), sm);
  b.add(new THREE.BoxGeometry(1.5, 0.06, 0.08).translate(1.6, 1.27, -3.42), woodD(), sm);
  b.add(new THREE.BoxGeometry(0.5, 0.02, 0.36).translate(-0.6, 0.82, -2.6), lam("letterPaper", () => ({ color: "#f4ecd8" })), sm);
  b.build(root, false);
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), I = new THREE.Matrix4(), g = new THREE.Group();
  if (name === "grass") {
    const g1 = lam("marram", () => ({ color: "#8aa858" })), g2 = lam("marram2", () => ({ color: "#6e9048" })), sand = lam("duneSandFg", () => ({ color: "#e4cf9c" }));
    b.add(new THREE.SphereGeometry(1.2, 16, 8, 0, TAU, 0, Math.PI / 2).scale(1.4, 0.5, 1.0), sand, I);
    for (let k = 0; k < 22; k++) { const a = k * 2.4, rr = 0.25 + (k % 5) * 0.2; b.add(new THREE.ConeGeometry(0.06, 0.9 + (k % 3) * 0.3, 4).rotateZ(0.25 * Math.sin(k)).translate(rr * Math.cos(a) * 1.3, 0.7, rr * Math.sin(a)), k % 2 ? g1 : g2, I); }
  } else if (name === "pots") {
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
  buildBeach(root);
  buildRooms(root);
  void kit; void rays;
};
/** chimney smoke columns: [top, puffs] */
export const SMOKE: [V3, number][] = [];

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(id: number, p: PropPose) {
    this.hero.update(id, p);
    // the sea drifts in, the surf lines run up and back
    if (SEA.tex) SEA.tex.offset.set(p.t * 0.01, -p.t * 0.02);
    SEA.foam.forEach((m, k) => { m.position.z = (m.userData.z0 as number) + 0.6 * Math.sin(p.t * 0.9 + k * 1.7); ((m.material as THREE.MeshBasicMaterial).map as THREE.Texture).offset.x = p.t * 0.004 * (k + 1); });
  }
}
void wood; void barrel; void crate; void glowPlane; void TAU; void sstep; void fbm; void cobbleHD; void prop; void quad; void tri; void waterNear; void hash;
void setSight; void inTheWay; void grassHD; void roofHD; void stairs;
