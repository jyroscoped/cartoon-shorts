// The sets of "Fixed by a Bird", our own storybook Japan: a wooded hillside with a concrete tunnel mouth and the line
// running out of it along an embankment through rice fields, catenary poles and the contact wire overhead, a village
// of white-walled, dark-tiled houses beside the line, blue mountains beyond (one with snow); a river with reed banks
// and a branch over the water where the kingfisher sits; the railway's engineering office (one room plan: binders,
// a test pipe on the bench, a water tank on the desk). The train is hero.ts, posed per frame.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, tri, Kit, Ray, setSight, inTheWay, prop } from "../../engine/build";
import { ctex, rng, planksHD, rep, jit, cobbleHD, grassHD, stoneHD, roofHD, waterNear } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { D0, ROOM, ROOM_H, TUN, PORTAL_H, PORTAL_W, WIRE_Y, HOUSE, RIV, RIV_W, PERCH, END, PropPose, V3 } from "./story";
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
const paddyTex = () => ctex("paddy", 512, 512, (g, r) => {
  g.fillStyle = "#8fbf5a"; g.fillRect(0, 0, 512, 512);
  for (let y = 4; y < 512; y += 16) for (let x = (y / 16) % 2 ? 6 : 0; x < 512; x += 12) { g.fillStyle = jit(r, r() < 0.5 ? "#7aae4a" : "#a6cf6a", 0.1); g.fillRect(x, y, 3, 9); }
});
/** rice fields both sides of the line: green paddies between low earth ridges, a few still flooded (sky-blue) */
const buildValley = (root: THREE.Object3D) => {
  const b = new Batch(), r = rng(1997);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), lam("valleyGrass", () => ({ map: rep(grassHD(), 500, 500), color: "#a6c97a" })));
  grass.position.set(400, D0 - 0.06, 0); grass.receiveShadow = true; root.add(grass);
  const rice = lam("paddyRice", () => ({ map: rep(paddyTex(), 4, 4), color: "#ffffff" })), wet = lam("paddyWet", () => ({ color: "#9cc4d8" })), ridge = lam("paddyRidge", () => ({ color: "#9a7a52" }));
  for (let x = 60; x < 1500; x += 26) for (const side of [-1, 1]) for (let k = 0; k < 4; k++) {
    const z0 = side * (14 + k * 22), z1 = z0 + side * 20, w = 24;
    if (side > 0 && x < 110 && k < 2) continue; // the village
    const zc = (z0 + z1) / 2;
    b.add(new THREE.BoxGeometry(w, 0.06, 20).translate(x + 12, D0 - 0.02, zc), r() < 0.18 ? wet : rice);
    b.add(new THREE.BoxGeometry(w + 1.6, 0.22, 0.8).translate(x + 12, D0, z1 + side * 0.6), ridge);
    b.add(new THREE.BoxGeometry(0.8, 0.22, 21).translate(x + 25, D0, zc), ridge);
  }
  // blue mountains round the valley, one with a snow cap
  const m1 = lam("mtnA", () => ({ color: "#7f9cc0" })), m2 = lam("mtnB", () => ({ color: "#6d8bb4" })), snow = lam("mtnSnow", () => ({ color: "#f4f6fa" }));
  for (const [x, z, rad, h, i] of [[300, -700, 380, 260, 0], [900, -620, 300, 200, 1], [-300, -600, 280, 180, 1], [1400, -400, 320, 220, 0], [500, 700, 340, 210, 1], [1200, 650, 300, 180, 0], [-200, 650, 260, 170, 0]] as const)
    b.add(new THREE.ConeGeometry(rad, h, 18).translate(x, D0 + h / 2 - 4, z), i ? m2 : m1);
  b.add(new THREE.ConeGeometry(1, 1, 18).scale(380 * 0.3, 260 * 0.3, 380 * 0.3).translate(300, D0 - 4 + 260 - 260 * 0.15, -700), snow);
  b.build(root, true);
};

// ---------------- the hill and the tunnel mouth ----------------
const concrete = () => lam("portalConcrete", () => ({ map: stoneHD("concreteHD", ["#d4d0c8", "#ccc8c0", "#dcd8d0", "#c4c0b8"], "#b4b0a8"), color: "#ffffff" }));
const buildTunnel = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), r = rng(1990), [tx, , tz] = TUN;
  // the hill: a wooded mound swallowing the line, its face just behind the portal
  b.add(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2).scale(80, 46, 110).translate(tx - 80, D0 - 12, tz), lam("hillGreen", () => ({ map: rep(grassHD(), 30, 30), color: "#7fae5a" })));
  // the portal: a concrete face with a round-topped opening, wing walls
  const w2 = PORTAL_W / 2, top = PORTAL_H + 3;
  const face = new THREE.Shape([new THREE.Vector2(-w2 - 4, 0), new THREE.Vector2(w2 + 4, 0), new THREE.Vector2(w2 + 4, top), new THREE.Vector2(-w2 - 4, top)]);
  const hole = new THREE.Path(); hole.moveTo(-w2 + 1.4, 0); hole.lineTo(w2 - 1.4, 0); hole.lineTo(w2 - 1.4, PORTAL_H - (w2 - 1.4)); hole.absarc(0, PORTAL_H - (w2 - 1.4), w2 - 1.4, 0, Math.PI, false); hole.lineTo(-w2 + 1.4, 0);
  face.holes.push(hole);
  const fg = new THREE.ExtrudeGeometry(face, { depth: 1.2, bevelEnabled: true, bevelSegments: 1, bevelSize: 0, bevelThickness: 0.01, curveSegments: 20 });
  b.add(fg.rotateY(-Math.PI / 2).translate(tx + 0.2, D0, tz), concrete());
  b.add(new THREE.BoxGeometry(1.6, 0.8, PORTAL_W + 9).translate(tx - 0.2, D0 + top + 0.4, tz), concrete());
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(14, 4, 1).rotateY(s * 0.35).translate(tx + 6, D0 + 2, tz + s * (w2 + 9)), concrete());
  // trees on the hill
  for (let i = 0; i < 70; i++) {
    const a = r() * Math.PI * 2, d = 0.3 + 0.65 * r(), x = tx - 80 + Math.cos(a) * 80 * d, z = tz + Math.sin(a) * 110 * d;
    const y = D0 - 12 + 46 * Math.sqrt(Math.max(0, 1 - d * d)) - 0.5;
    if (x > tx - 4 && Math.abs(z - tz) < 14) continue;
    prop(b, kit, ["tree_oak", "tree_fat", "tree_default", "tree_cone"][i % 4], x, y, z, 7 + r() * 5, r() * 6);
  }
  b.build(root, true);
  // the dark opening: an arch of black just inside the portal (cameras all stand at +x, so the train behind it is hidden)
  const sh = new THREE.Shape(); sh.moveTo(-w2 + 1.4, 0); sh.lineTo(w2 - 1.4, 0); sh.lineTo(w2 - 1.4, PORTAL_H - (w2 - 1.4)); sh.absarc(0, PORTAL_H - (w2 - 1.4), w2 - 1.4, 0, Math.PI, false); sh.lineTo(-w2 + 1.4, 0);
  const dark = new THREE.Mesh(new THREE.ShapeGeometry(sh, 20).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#100c14" }));
  dark.position.set(tx - 0.6, D0 - 0.4, tz); dark.scale.set(1, 1.06, 1.04); root.add(dark);
  const rim = new THREE.Mesh(new THREE.PlaneGeometry(PORTAL_W, PORTAL_H).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0 }));
  void rim;
};

// ---------------- the line ----------------
const buildLine = (root: THREE.Object3D) => {
  const b = new Batch(), X0 = -2, X1 = 1600;
  const ballast = lam("ballast", () => ({ map: rep(cobbleHD(), 400, 1), color: "#b8b0a4" })), slab = lam("trackSlab", () => ({ color: "#c8c4bc" }));
  b.add(new THREE.BoxGeometry(X1 - X0, 0.5, 7.0).translate((X0 + X1) / 2, D0 + 0.0, 0), ballast);
  b.add(new THREE.BoxGeometry(X1 - X0, 0.2, 3.0).translate((X0 + X1) / 2, D0 + 0.32, 0), slab);
  for (const z of [-0.72, 0.72]) b.add(new THREE.BoxGeometry(X1 - X0, 0.14, 0.12).translate((X0 + X1) / 2, D0 + 0.49, z), iron());
  // sleepers where the camera comes close
  for (const [a, c] of [[-2, 120], [560, 780]] as const) for (let x = a; x < c; x += 0.7) b.add(new THREE.BoxGeometry(0.26, 0.1, 2.6).translate(x, D0 + 0.44, 0), slab);
  // catenary poles on the far side every 50 m, an arm over the line, the contact wire
  const pole = lam("catPole", () => ({ color: "#9aa0a8" }));
  for (let x = 25; x < X1; x += 50) {
    b.add(new THREE.CylinderGeometry(0.18, 0.22, WIRE_Y + 1.2 - D0, 10).translate(x, (WIRE_Y + 1.2 + D0) / 2, -4.2), pole);
    b.add(new THREE.BoxGeometry(0.14, 0.14, 4.6).translate(x, WIRE_Y + 0.9, -2.0), pole);
    b.add(new THREE.BoxGeometry(0.06, 0.9, 0.06).translate(x, WIRE_Y + 0.45, 0), pole);
  }
  b.add(new THREE.BoxGeometry(X1 - X0, 0.035, 0.035).translate((X0 + X1) / 2, WIRE_Y, 0), iron());
  b.add(new THREE.BoxGeometry(X1 - X0, 0.03, 0.03).translate((X0 + X1) / 2, WIRE_Y + 0.9, 0), iron());
  // a low fence along the village side
  for (let x = 4; x < 160; x += 2.5) b.add(new THREE.BoxGeometry(0.1, 1.0, 0.1).translate(x, D0 + 0.5, 4.6), woodD());
  for (const y of [0.45, 0.85]) b.add(new THREE.BoxGeometry(156, 0.06, 0.05).translate(82, D0 + y, 4.6), wood());
  b.build(root, true);
};

// ---------------- the village ----------------
const WALL = ["#f6f2e8", "#f2ead8", "#efe8dc", "#f8f4ec"];
const ROOFC = ["#4a5468", "#3e4658", "#5a6070", "#46505e"];
/** a Japanese house facing yaw: white walls on a dark timber base, a deep tiled gable roof, sliding doors */
const jhouse = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number) => {
  const r2 = Math.max(w, d) / 2 + 1;
  if (inTheWay(x - r2, x + r2, D0, D0 + h + 3, z - r2, z + r2)) return;
  const m = new THREE.Matrix4().compose(V(x, D0, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(1, 1, 1));
  const wall = lam("jwall" + (si % 4), () => ({ map: stoneHD("plasterHD", ["#fbf8f2", "#f4f0e6", "#f8f4ec", "#efe9dc"], "#e8e2d4"), color: WALL[si % 4] }));
  const timber = lam("jtimber", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#6a4a34" })), roof = lam("jroof" + (si % 4), () => ({ map: roofHD(ROOFC[si % 4], true), color: "#ffffff" }));
  b.add(boxGeo(V(-w / 2, 0, -d / 2), V(w / 2, 0.8, d / 2)), timber, m);
  b.add(boxGeo(V(-w / 2, 0.8, -d / 2), V(w / 2, h, d / 2), 3), wall, m);
  // timber posts at the corners and a band under the eaves
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(new THREE.BoxGeometry(0.22, h, 0.22).translate(sx * w / 2, h / 2, sz * d / 2), timber, m);
  b.add(new THREE.BoxGeometry(w + 0.1, 0.25, d + 0.1).translate(0, h - 0.12, 0), timber, m);
  // the gable roof, eaves 0.8 m out, ridge along x
  const ov = 0.8, rh = d * 0.42, y0 = h, xe = w / 2 + ov, ze = d / 2 + ov;
  b.add(quad(V(-xe, y0, ze), V(xe, y0, ze), V(xe, y0 + rh, 0), V(-xe, y0 + rh, 0), 3, 2), roof, m);
  b.add(quad(V(xe, y0, -ze), V(-xe, y0, -ze), V(-xe, y0 + rh, 0), V(xe, y0 + rh, 0), 3, 2), roof, m);
  for (const s of [-1, 1]) b.add(tri(V(s * w / 2, y0, s * d / 2), V(s * w / 2, y0, -s * d / 2), V(s * w / 2, y0 + rh * (d / 2) / ze, 0)), wall, m);
  b.add(new THREE.BoxGeometry(2 * xe + 0.2, 0.3, 0.4).translate(0, y0 + rh + 0.08, 0), lam("jridge", () => ({ color: "#2e3442" })), m);
  // sliding doors (wood lattice and paper) and a dark window on the front (+z)
  b.add(new THREE.BoxGeometry(1.8, 2.0, 0.06).translate(-w * 0.15, 1.0 + 0.0, d / 2 + 0.03), lam("shoji", () => ({ color: "#efe4c8" })), m);
  for (const fx of [-w * 0.15 - 0.45, -w * 0.15, -w * 0.15 + 0.45]) b.add(new THREE.BoxGeometry(0.05, 2.0, 0.08).translate(fx, 1.0, d / 2 + 0.04), timber, m);
  b.add(new THREE.BoxGeometry(1.4, 0.9, 0.06).translate(w * 0.22, h * 0.6, d / 2 + 0.03), lam("winDark", () => ({ color: "#3a3046" })), m);
};
const buildVillage = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), r = rng(400);
  // the resident's house by the tunnel mouth, its door to the line
  jhouse(b, HOUSE[0], HOUSE[2] + 4, Math.PI, 9, 7, 3.4, 1);
  for (const [x, z, yaw, w] of [[16, 24, Math.PI, 8], [44, 20, Math.PI, 10], [58, 26, Math.PI + 0.1, 8], [22, 38, Math.PI, 9], [38, 40, Math.PI - 0.1, 8], [70, 22, Math.PI, 9], [84, 30, Math.PI, 8],
    [52, 46, Math.PI, 10], [12, 52, Math.PI, 8], [30, -26, 0, 9], [50, -30, 0.1, 10], [72, -24, 0, 8], [96, -34, 0, 9]] as const)
    jhouse(b, x, z, yaw, w, 7, 3.2 + r() * 0.6, Math.floor(r() * 8));
  // garden trees, a few bushes
  for (const [x, z] of [[24, 14], [40, 13], [52, 15], [10, 30], [64, 34], [78, 16], [34, 50], [60, -20], [86, -22]] as const) prop(b, kit, r() < 0.5 ? "tree_fat" : "tree_default", x, D0, z, 4 + r() * 3, r() * 6);
  b.build(root, true);
};

// ---------------- the river ----------------
let glint: THREE.Mesh | null = null;
const buildRiver = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), r = rng(974), [rx, , rz] = RIV, hw = RIV_W / 2;
  b.add(new THREE.BoxGeometry(600, 0.1, RIV_W).translate(rx, D0 - 0.03, rz), lam("riverWater", () => ({ color: "#4f93bf" })));
  // muddy lips and pebbles at the water's edge, reeds and long grass on both banks
  const mud = lam("riverMud", () => ({ color: "#9a8a6a" })), reed = lam("reeds", () => ({ color: "#8aa65a" })), reedD = lam("reedsD", () => ({ color: "#6a8a48" }));
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(600, 0.12, 1.4).translate(rx, D0 - 0.02, rz + s * (hw + 0.4)), mud);
  for (let x = rx - 300; x < rx + 300; x += 0.9 + r() * 1.6) for (const s of [-1, 1]) {
    const z = rz + s * (hw + 0.6 + r() * 1.6);
    if (s > 0 && Math.abs(x - rx) < 6 && z < rz + hw + 4) continue; // the camera's gap in the reeds
    const h = 0.7 + r() * 1.0;
    b.add(new THREE.ConeGeometry(0.18 + r() * 0.2, h, 5).translate(x, D0 + h / 2, z), r() < 0.5 ? reed : reedD);
  }
  for (let i = 0; i < 26; i++) b.add(new THREE.SphereGeometry(0.12 + r() * 0.2, 8, 6).scale(1, 0.6, 1).translate(rx - 10 + r() * 20, D0, rz + hw + 0.3 + r() * 0.8), lam("pebble", () => ({ color: "#b8b0a0" })));
  // the branch over the water: a bent bough from an alder on the near bank, its tip the kingfisher's perch
  const bark = lam("bark", () => ({ color: "#6a5040" }));
  const root0 = V(PERCH[0] + 1.6, D0 + 0.6, rz + hw + 2.6), mid = V(PERCH[0] + 0.6, PERCH[1] - 0.1, PERCH[2] + 1.6), tip = V(PERCH[0] - 0.25, PERCH[1] - 0.06, PERCH[2] - 0.2);
  const curve = new THREE.QuadraticBezierCurve3(root0, mid, tip);
  b.add(new THREE.TubeGeometry(curve, 16, 0.07, 8, false), bark);
  b.add(new THREE.CylinderGeometry(0.22, 0.34, 4.2, 10).translate(root0.x + 0.4, D0 + 2.1, root0.z + 0.4), bark);
  prop(b, kit, "tree_oak", root0.x + 0.6, D0 + 2.8, root0.z + 0.6, 5.5, 1.2);
  // trees along both banks, fields and hills beyond
  for (let i = 0; i < 40; i++) { const x = rx - 120 + i * 6 + r() * 3, z = rz - hw - 4 - r() * 6; prop(b, kit, ["tree_default", "tree_oak", "tree_fat"][i % 3], x, D0, z, 6 + r() * 4, r() * 6); }
  for (let i = 0; i < 20; i++) { const x = rx - 80 + i * 8 + r() * 3, z = rz + hw + 12 + r() * 10; if (Math.abs(x - rx) < 12) continue; prop(b, kit, ["tree_default", "tree_fat"][i % 2], x, D0, z, 5 + r() * 3, r() * 6); }
  b.build(root, true);
  glint = new THREE.Mesh(new THREE.PlaneGeometry(600, RIV_W).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: rep(waterNear(), 80, 2), transparent: true, opacity: 0.32, depthWrite: false }));
  glint.position.set(rx, D0 + 0.03, rz); glint.layers.set(NOINK); root.add(glint);
};

// ---------------- the ending: a rise by the line with a fence ----------------
const buildEnd = (root: THREE.Object3D) => {
  const b = new Batch(), [ex, , ez] = END;
  for (let x = ex - 20; x < ex + 20; x += 2.6) b.add(new THREE.CylinderGeometry(0.08, 0.1, 1.2, 8).translate(x, D0 + 0.6, ez - 2.6), woodD());
  for (const y of [0.55, 1.0]) b.add(new THREE.BoxGeometry(40, 0.07, 0.06).translate(ex, D0 + y, ez - 2.6), wood());
  b.add(new THREE.BoxGeometry(46, 0.06, 1.2).translate(ex, D0 - 0.01, ez - 1.0), lam("pathDirt", () => ({ color: "#c8b48a" })));
  b.build(root, true);
};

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
  // a city of office blocks and a hill beyond
  g.fillStyle = dusk ? "#3a3550" : "#a7bfa0"; g.beginPath(); g.ellipse(380, 470, 260, 120, 0, 0, TAU); g.fill();
  for (let x = 0, k = 0; x < 512; x += 46, k++) {
    const h = 90 + ((k * 37) % 5) * 28;
    g.fillStyle = dusk ? "#4a4560" : ["#c8ccd4", "#b4bcc8", "#d8d4cc"][k % 3]; g.fillRect(x, 512 - h, 40, h);
    g.fillStyle = dusk ? "#ffd98a" : "#8aa6c8"; for (let yy = 512 - h + 12; yy < 500; yy += 18) for (let xx = x + 6; xx < x + 36; xx += 11) g.fillRect(xx, yy, 6, 9);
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
  glowPlane(root, [o[0] + 2.4, o[1] + 0.012, o[2] - 1.6], 2.2, 2.8, true, dusk ? 0.1 : 0.35);
  glowPlane(root, [o[0] + 1.9, o[1] + 0.81, o[2] - 0.6], 1.0, 1.0, true, dusk ? 0.5 : 0.2);
};

/** the office extras: a long clear test pipe on the bench, a glass water tank on the desk, two grey computers */
const buildOffice = (root: THREE.Object3D) => {
  buildRoom(root, ROOM, "office", "#e9e4d6", "rgba(140,150,170,0.10)", false, ROOM_H, "parquet", false);
  const b = new Batch(), m = at(ROOM);
  const pipe = lam("testPipe", () => ({ color: "#bcd8e6" })), glass = lam("tankGlass", () => ({ color: "#a8d4e8" })), grey = lam("pcGrey", () => ({ color: "#d4d0c4" })), scr = lam("pcScreen", () => ({ color: "#000000", emissive: new THREE.Color(0.25, 0.55, 0.5) }));
  b.add(new THREE.CylinderGeometry(0.11, 0.11, 3.6, 16).rotateZ(Math.PI / 2).translate(-1.4, 1.12, -2.75), pipe, m);
  for (const x of [-3.0, -1.4, 0.2]) b.add(new THREE.BoxGeometry(0.08, 0.17, 0.2).translate(x, 1.03, -2.75), iron(), m);
  b.add(new THREE.BoxGeometry(0.6, 0.45, 0.4).translate(2.6, 1.03, -0.5), glass, m);
  b.add(new THREE.BoxGeometry(0.56, 0.02, 0.36).translate(2.6, 1.12, -0.5), lam("tankWater", () => ({ color: "#4f93bf" })), m);
  for (const [x, z] of [[-2.6, -2.85], [1.95, -0.65]] as const) {
    b.add(new THREE.BoxGeometry(0.42, 0.36, 0.38).translate(x, 1.14 - (z > -1 ? 0.15 : 0), z), grey, m);
    b.add(new THREE.BoxGeometry(0.32, 0.24, 0.01).translate(x, 1.15 - (z > -1 ? 0.15 : 0), z + 0.195), scr, m);
  }
  b.build(root, false);
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), I = new THREE.Matrix4(), g = new THREE.Group();
  if (name === "pots") {
    const pot = lam("potClay", () => ({ color: "#b8683e" })), leaf = lam("potLeaf", () => ({ color: "#4f8a3e" }));
    for (const [x, z, k] of [[0, 0, 1], [0.6, 0.2, 0.8], [-0.5, 0.4, 0.7]] as const) {
      b.add(new THREE.CylinderGeometry(0.26 * k, 0.18 * k, 0.4 * k, 12).translate(x, 0.2 * k, z), pot, I);
      b.add(new THREE.SphereGeometry(0.34 * k, 12, 8).translate(x, 0.55 * k, z), leaf, I);
    }
  } else if (name === "reeds") {
    const r = rng(7), reed = lam("reeds", () => ({ color: "#8aa65a" })), reedD = lam("reedsD", () => ({ color: "#6a8a48" }));
    for (let k = 0; k < 9; k++) { const h = 0.9 + r() * 0.9; b.add(new THREE.ConeGeometry(0.12 + r() * 0.1, h, 5).translate(r() * 1.2 - 0.6, h / 2, r() * 0.8 - 0.4), k % 2 ? reed : reedD, I); }
  } else if (name === "binders") {
    const cols = ["#3a5a9a", "#b8483a", "#d9c49a", "#4a7a5a"];
    for (let k = 0; k < 5; k++) b.add(new THREE.BoxGeometry(0.3, 0.06, 0.24).rotateY(k * 0.25).translate(0, 0.03 + k * 0.06, 0), lam("binder" + cols[k % 4], () => ({ color: cols[k % 4] })), I);
  } else return null;
  b.build(g, false);
  g.scale.setScalar(s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};

// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  buildValley(root);
  setSight(rays);
  buildVillage(root, kit);
  buildTunnel(root, kit);
  setSight([]);
  buildLine(root);
  buildRiver(root, kit);
  buildEnd(root);
  buildOffice(root);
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
    const m = (glint?.material as THREE.MeshBasicMaterial | undefined)?.map;
    if (m) m.offset.set(p.t * 0.02, p.t * 0.01);
  }
}
void barrel; void crate; void glowPlane; void TAU; void sstep; void fbm; void cobbleHD;
