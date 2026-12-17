// The sets of "He Flew a Lawn Chair to 16,000 Feet": a garden in Los Angeles (bungalows, palms, a pool, the Jeep), the
// city seen from three miles up, the street with the power lines, the surplus store, the eye test, the neighbours'
// living room, the officials' office, a museum hall and an airliner's cockpit. Things that move are in hero.ts.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, tri, Kit, Ray, setSight, inTheWay, prop } from "../../engine/build";
import { ctex, rng, planksHD, rep, grassHD, stoneHD } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { YARD, JEEP, POOL, SCALE, SKY, STREET, SHOP, EYE, LIVING, OFFICE, MUSEUM, COCKPIT, WIRE_Y, PropPose, V3 } from "./story";
import { TAU, at, box, wood, woodD, iron, crate, shell, books, glow, glowPlane, ROOM_GLOWS } from "./setlib";
import { Hero, rod, tubeM, chairGeo } from "./hero";
export { ROOM_GLOWS };

const IN = (o: V3, d: V3): V3 => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];
const col = (key: string, c: string, ds = false) => lam(key, () => ({ color: c, side: ds ? THREE.DoubleSide : THREE.FrontSide }));
const ground = (root: THREE.Object3D, o: V3, mat: THREE.Material, tile: number, w = 700, dy = -0.01) => {
  const g = new THREE.PlaneGeometry(w, w).rotateX(-Math.PI / 2), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w / tile), uv.getY(i) * (w / tile));
  const m = new THREE.Mesh(g, mat); m.position.set(o[0], o[1] + dy, o[2]); m.receiveShadow = true; root.add(m);
};

// ---------------- California bungalows, palms, streets ----------------
const stucco = (c: string) => lam("stucco" + c, () => ({ map: ctex("stucco", 512, 512, (g, r) => {
  g.fillStyle = "#f4efe6"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1500; i++) { g.fillStyle = r() < 0.5 ? "rgba(120,100,80,0.07)" : "rgba(255,255,255,0.2)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 10, 2 + r() * 5, r() * 3, 0, TAU); g.fill(); }
}), color: c }));
const tiles = (c: string) => lam("clayTile" + c, () => ({ side: THREE.DoubleSide, color: c, map: ctex("clayTile", 512, 512, (g, r) => {
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const v = 205 + Math.floor(r() * 45); g.fillStyle = `rgb(${v},${v - 8},${v - 14})`; g.fillRect(x * 64, y * 64, 64, 64);
    g.fillStyle = "rgba(60,20,20,0.3)"; g.fillRect(x * 64, y * 64 + 54, 64, 10); g.fillRect(x * 64 + 56, y * 64, 8, 64); g.fillStyle = "rgba(255,240,220,0.28)"; g.fillRect(x * 64 + 10, y * 64, 12, 52);
  }
}) }));
const WALLS = ["#f2d9b0", "#e9b9a0", "#bcd4c4", "#f4ecd8", "#c9cfe4", "#ecd08a"], ROOFS = ["#b4573c", "#8a5a48", "#6f6a78", "#a8663a"];
/** a low stucco bungalow: front toward +z, a hipped tile roof, a wide window, a door with a porch, shutters, a chimney */
const bungalow = (b: Batch, x: number, z: number, yaw: number, si: number, y: number, w = 11, d = 8) => {
  const R = Math.max(w, d) / 2 + 1;
  if (inTheWay(x - R, x + R, y, y + 5.2, z - R, z + R)) return;
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z), hw = w / 2, hd = d / 2, h = 3.1, e = 0.6, rh = 1.75;
  const trim = col("bungTrim", "#f8f2e2"), glass = col("bungGlass", "#4f6f90"), sh = col("bungShut" + (si % 4), ["#3f7a78", "#b5553f", "#4a6a9a", "#6a8a4a"][si % 4]);
  b.add(boxGeo(V(-hw, 0, -hd), V(hw, h, hd), 3), stucco(WALLS[si % 6]), m);
  b.add(boxGeo(V(-hw - 0.06, 0, -hd - 0.06), V(hw + 0.06, 0.4, hd + 0.06), 2), lam("bungPlinth", () => ({ map: stoneHD("bungPlinthT", ["#c9bda8", "#bfb29c", "#d4c9b4"], "#948870") })), m);
  const A = V(-hw - e, h, hd + e), B = V(hw + e, h, hd + e), C = V(hw + e, h, -hd - e), D = V(-hw - e, h, -hd - e), P = V(-hw + 2.2, h + rh, 0), Q = V(hw - 2.2, h + rh, 0), rf = tiles(ROOFS[si % 4]);
  b.add(quad(A, B, Q, P, w / 3, 1.6), rf, m); b.add(quad(C, D, P, Q, w / 3, 1.6), rf, m); b.add(tri(B, C, Q), rf, m); b.add(tri(D, A, P), rf, m);
  b.add(boxGeo(V(-hw - e, h - 0.16, -hd - e), V(hw + e, h + 0.02, hd + e)), trim, m);
  const win = (wx: number, ww: number, zf: number, s: number) => {
    box(b, m, wx - ww / 2 - 0.1, 0.95, Math.min(zf, zf + s * 0.07), wx + ww / 2 + 0.1, 2.5, Math.max(zf, zf + s * 0.07), trim);
    box(b, m, wx - ww / 2, 1.05, Math.min(zf, zf + s * 0.1), wx + ww / 2, 2.4, Math.max(zf, zf + s * 0.1), glass);
    for (const q of [-1, 1]) box(b, m, wx + q * (ww / 2 + 0.34) - 0.2, 0.95, Math.min(zf, zf + s * 0.09), wx + q * (ww / 2 + 0.34) + 0.2, 2.5, Math.max(zf, zf + s * 0.09), sh);
    box(b, m, wx - 0.03, 1.05, Math.min(zf, zf + s * 0.13), wx + 0.03, 2.4, Math.max(zf, zf + s * 0.13), trim);
    box(b, m, wx - ww / 2 - 0.2, 0.84, Math.min(zf, zf + s * 0.2), wx + ww / 2 + 0.2, 0.95, Math.max(zf, zf + s * 0.2), trim);
  };
  win(-w * 0.27, 2.2, hd, 1); win(w * 0.33, 1.3, hd, 1); win(-w * 0.25, 1.4, -hd, -1); win(w * 0.25, 1.4, -hd, -1);
  box(b, m, 0.35, 0, hd, 1.45, 2.35, hd + 0.08, trim); box(b, m, 0.45, 0, hd, 1.35, 2.25, hd + 0.12, sh);
  b.add(new THREE.SphereGeometry(0.06, 8, 6).translate(1.22, 1.1, hd + 0.16), col("brassK", "#d9a441"), m);
  box(b, m, -0.1, 0, hd, 1.9, 0.18, hd + 1.1, col("bungStep", "#cdbfa8"));
  for (const q of [0, 1.8]) b.add(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 8).translate(q, 1.5, hd + 1.0), trim, m);
  b.add(boxGeo(V(-0.25, 2.8, hd), V(2.05, 2.92, hd + 1.2)), rf, m);
  b.add(boxGeo(V(-hw + 2.6, h + 0.4, -0.9), V(-hw + 3.3, h + rh + 0.7, -0.2), 1), stucco("#d9c8b0"), m);
};
/** a fan palm: a leaning ringed trunk and a crown of drooping fronds */
const palm = (b: Batch, x: number, y: number, z: number, h: number, seed: number) => {
  if (inTheWay(x - 1.6, x + 1.6, y, y + h + 1, z - 1.6, z + 1.6)) return;
  const r = rng(seed + 5), lean = (r() - 0.5) * 1.4, pts = [0, 0.35, 0.7, 1].map((u) => V(x + lean * u * u, y + h * u, z));
  b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.16, 8), col("palmTrunk", "#9a7a58"));
  const cx = x + lean, cy = y + h, g1 = col("palmLeafA", "#4f8f4a", true), g2 = col("palmLeafB", "#6aa653", true);
  b.add(new THREE.SphereGeometry(0.3, 10, 8).translate(cx, cy, z), col("palmCore", "#7a6a44"));
  for (let k = 0; k < 13; k++) {
    const a = (k / 13) * TAU + r(), L = 1.9 + r() * 0.6, up = 0.9 - 0.9 * (k % 3) * 0.6, c = Math.cos(a), s = Math.sin(a), pos: number[] = [];
    const P = (u: number, wd: number): number[] => [cx + c * L * u - s * wd, cy + up * Math.sin(u * 2.2) - 1.1 * u * u, z + s * L * u + c * wd];
    for (let i = 0; i < 4; i++) {
      const u0 = i / 4, u1 = (i + 1) / 4, w0 = 0.3 * Math.sin(Math.PI * (0.12 + 0.85 * u0)), w1 = 0.3 * Math.sin(Math.PI * Math.min(1, 0.12 + 0.88 * u1));
      pos.push(...P(u0, -w0), ...P(u1, -w1), ...P(u1, w1), ...P(u0, -w0), ...P(u1, w1), ...P(u0, w0));
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    b.add(g, k % 2 ? g1 : g2);
  }
};
const asphaltTex = () => ctex("asphaltHD", 1024, 1024, (g, r) => {
  g.fillStyle = "#77747f"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { g.fillStyle = i % 3 ? "rgba(50,46,62,0.35)" : "rgba(190,186,200,0.35)"; g.beginPath(); g.arc(r() * 1024, r() * 1024, 1 + r() * 2.2, 0, TAU); g.fill(); }
  for (let i = 0; i < 5; i++) { g.fillStyle = "rgba(60,56,72,0.22)"; g.beginPath(); g.ellipse(120 + r() * 780, 120 + r() * 780, 60 + r() * 70, 30 + r() * 40, r() * 3, 0, TAU); g.fill(); } // old patches
  g.strokeStyle = "rgba(40,34,50,0.75)"; g.lineWidth = 4; g.lineCap = "round";
  for (let i = 0; i < 5; i++) { let x = 100 + r() * 800, y = 100 + r() * 800; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (r() - 0.35) * 70; y += (r() - 0.5) * 80; g.lineTo(x, y); } g.stroke(); } // cracks
});
const asphalt = () => lam("asphalt", () => ({ map: rep(asphaltTex(), 1, 1) }));
/** a street along x between z0 and z1: asphalt, kerbs, pavements, a dashed line */
const road = (b: Batch, o: V3, z0: number, z1: number, X = 160) => {
  const m = at(o), k = col("kerb", "#d6cdbd");
  b.add(quad(V(-X, 0.03, z1), V(X, 0.03, z1), V(X, 0.03, z0), V(-X, 0.03, z0), X / 4, 2), asphalt(), m);
  for (const [a, c] of [[z0 - 1.7, z0], [z1, z1 + 1.7]] as const) b.add(boxGeo(V(-X, 0, a), V(X, 0.13, c), 2), k, m);
  for (let x = -X; x < X; x += 5) box(b, m, x, 0.035, (z0 + z1) / 2 - 0.07, x + 2.2, 0.045, (z0 + z1) / 2 + 0.07, col("roadLine", "#f2d27a"));
};
const car = (b: Batch, m: THREE.Matrix4, c: string, roof = c) => {
  const body = col("car" + c, c), glass = col("carGlass", "#3f5a74"), tyre = col("tyre2", "#2a2830"), chrome = col("chrome", "#d4d8de");
  b.add(boxGeo(V(-2.35, 0.38, -0.92), V(2.35, 0.95, 0.92), 0, true), body, m); b.add(boxGeo(V(-1.15, 0.95, -0.8), V(1.25, 1.5, 0.8)), glass, m); b.add(boxGeo(V(-1.05, 1.5, -0.8), V(1.1, 1.6, 0.8)), col("car" + roof, roof), m);
  for (const x of [-1.15, 0.05, 1.2]) for (const z of [-0.8, 0.8]) box(b, m, x - 0.04, 0.95, z - 0.03, x + 0.04, 1.52, z + 0.03, body);
  for (const x of [-2.4, 2.34]) box(b, m, x, 0.42, -0.94, x + 0.08, 0.58, 0.94, chrome);
  for (const z of [-0.6, 0.6]) b.add(new THREE.SphereGeometry(0.13, 10, 8).translate(2.34, 0.76, z), col("headLamp", "#fff6d8"), m);
  for (const x of [-1.45, 1.5]) for (const z of [-0.88, 0.88]) { b.add(new THREE.CylinderGeometry(0.37, 0.37, 0.24, 18).rotateX(Math.PI / 2).translate(x, 0.37, z), tyre, m); b.add(new THREE.CylinderGeometry(0.17, 0.17, 0.27, 12).rotateX(Math.PI / 2).translate(x, 0.37, z), chrome, m); }
};
/** Larry's Jeep (front toward +x): an open tub, flat wings, round lamps, a roll bar, a spare wheel, a steel bumper */
const jeep = (b: Batch, m: THREE.Matrix4) => {
  const g = col("jeepGreen", "#6f8a4e"), dk = col("jeepDark", "#2c2a30"), seat = col("jeepSeat", "#b08a5a"), chrome = col("chrome", "#d4d8de"), glass = lam("jeepGlass", () => ({ color: "#a9c8de" }));
  box(b, m, -1.55, 0.55, -0.78, 0.5, 1.12, 0.78, g); box(b, m, 0.5, 0.62, -0.62, 1.7, 1.12, 0.62, g); box(b, m, 1.68, 0.6, -0.62, 1.78, 1.1, 0.62, g);
  for (const z of [-1, 1]) { box(b, m, 0.62, 0.92, z > 0 ? 0.6 : -0.92, 1.72, 1.0, z > 0 ? 0.92 : -0.6, g); box(b, m, -1.5, 0.92, z > 0 ? 0.76 : -0.92, -0.5, 1.0, z > 0 ? 0.92 : -0.76, g); }
  for (let k = 0; k < 7; k++) box(b, m, 1.77, 0.68, -0.33 + k * 0.1, 1.8, 1.0, -0.28 + k * 0.1, dk);
  for (const z of [-0.47, 0.47]) b.add(new THREE.CylinderGeometry(0.12, 0.12, 0.07, 14).rotateZ(Math.PI / 2).translate(1.81, 0.9, z), col("headLamp", "#fff6d8"), m);
  for (const x of [-1.72, 1.88]) box(b, m, x, 0.46, -0.85, x + 0.12, 0.62, 0.85, chrome);
  for (const z of [-0.72, 0.72]) rod(b, [0.48, 1.12, z], [0.36, 1.72, z], 0.035, g, m); rod(b, [0.36, 1.72, -0.72], [0.36, 1.72, 0.72], 0.035, g, m);
  b.add(quad(V(0.47, 1.14, 0.7), V(0.47, 1.14, -0.7), V(0.37, 1.7, -0.7), V(0.37, 1.7, 0.7)), glass, m);
  tubeM(b, [[-0.75, 1.1, -0.7], [-0.75, 1.75, -0.62], [-0.75, 1.85, 0], [-0.75, 1.75, 0.62], [-0.75, 1.1, 0.7]], 0.045, dk, m);
  for (const z of [-0.36, 0.36]) { box(b, m, -0.55, 1.08, z - 0.24, -0.05, 1.24, z + 0.24, seat); box(b, m, -0.6, 1.2, z - 0.24, -0.48, 1.62, z + 0.24, seat); }
  b.add(new THREE.TorusGeometry(0.2, 0.028, 8, 20).rotateY(Math.PI / 2).rotateZ(-0.5).translate(0.16, 1.36, 0.36), dk, m);
  const wheel = (x: number, y: number, z: number, side: boolean) => { const t = new THREE.CylinderGeometry(0.44, 0.44, 0.3, 20), h = new THREE.CylinderGeometry(0.2, 0.2, 0.33, 12); for (const [q, mm] of [[t, dk], [h, chrome]] as const) b.add((side ? q.rotateZ(Math.PI / 2) : q.rotateX(Math.PI / 2)).translate(x, y, z), mm, m); };
  for (const x of [-1.0, 1.18]) for (const z of [-0.76, 0.76]) wheel(x, 0.44, z, false);
  wheel(-1.74, 1.02, 0.1, true);
};

// ---------------- Larry's garden ----------------
const fenceM = () => lam("fenceWood", () => ({ map: rep(planksHD(), 0.5, 1), color: "#d8ab7c" }));
const buildYard = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(YARD), r = rng(1982), o = YARD;
  ground(root, o, lam("laLawn", () => ({ map: grassHD(), color: "#b9cf86" })), 6, 900);
  bungalow(b, -4.6, -10.5, 0, 0, o[1], 12, 8);
  // the plank fence behind and beside the lawn, a driveway for the Jeep
  for (let x = -17; x < 17; x += 0.42) if (x < -0.2 - 10.6 || x > 2.6) box(b, m, x, 0, -7.1, x + 0.38, 1.75 + 0.05 * Math.sin(x * 9), -7.02, fenceM());
  for (const x of [-17, 17]) for (let z = -7; z < 12; z += 0.42) box(b, m, x, 0, z, x + 0.07, 1.75 + 0.05 * Math.sin(z * 9), z + 0.38, fenceM());
  for (const s of [-1, 1]) box(b, m, s < 0 ? -17 : 2.6, 1.25, -7.0, s < 0 ? -10.8 : 17, 1.37, -6.95, woodD());
  b.add(quad(V(2.2, 0.015, -0.1), V(17, 0.015, -0.1), V(17, 0.015, -3.1), V(2.2, 0.015, -3.1), 5, 1), lam("drive", () => ({ map: stoneHD("driveT", ["#d8cfc0", "#cfc5b4", "#dfd7ca"], "#b0a592") })), m);
  jeep(b, new THREE.Matrix4().makeRotationY(Math.PI).setPosition(...IN(o, JEEP)));
  // garden things: a parasol table, a barbecue, a hose, flower beds, the paddling pool is below
  const tx = -7.6, tz = -3.4;
  rod(b, [tx, 0, tz], [tx, 2.5, tz], 0.035, col("chrome", "#d4d8de"), m); b.add(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 20).translate(tx, 0.78, tz), col("tableTop", "#f4efe2"), m);
  for (let k = 0; k < 8; k++) { const a0 = (k / 8) * TAU, a1 = ((k + 1) / 8) * TAU; b.add(tri(V(tx + 1.5 * Math.sin(a0), 2.1, tz + 1.5 * Math.cos(a0)), V(tx + 1.5 * Math.sin(a1), 2.1, tz + 1.5 * Math.cos(a1)), V(tx, 2.6, tz)), col(k % 2 ? "parR" : "parW", k % 2 ? "#e0584a" : "#f8f0dc", true), m); }
  b.add(new THREE.SphereGeometry(0.36, 18, 12).scale(1, 0.85, 1).translate(1.9, 0.92, -5.4), col("bbq", "#c4443c"), m); for (const [x, z] of [[-0.25, -0.2], [0.25, -0.2], [0, 0.28]] as const) rod(b, [1.9 + x, 0, -5.4 + z], [1.9 + x * 0.6, 0.75, -5.4 + z * 0.6], 0.025, iron(), m);
  for (let i = 0; i < 46; i++) prop(b, kit, ["flower_redA", "flower_yellowA", "flower_purpleA"][i % 3], o[0] - 16 + r() * 13 + (i % 2 ? 18 : 0), o[1], o[2] - 6.6 + r() * 0.8, 0.35 + r() * 0.2, r() * 6);
  for (let i = 0; i < 9; i++) prop(b, kit, i % 2 ? "plant_bushLarge" : "plant_bushDetailed", o[0] - 15.6 + i * 3.6, o[1], o[2] - 6.3, 0.9 + r() * 0.4, r() * 6);
  // the streets around, with their bungalows and palms
  for (const z of [-27, 24]) road(b, IN(o, [0, 0, z]), -3, 3);
  for (let k = -7; k <= 7; k++) for (const [z, yaw] of [[-38, 0], [-18.5, Math.PI], [-57, Math.PI], [34, Math.PI], [-72, 0], [53, 0]] as const) if (!(z === -18.5 && k === 0) || true) bungalow(b, o[0] + k * 15 + (z % 7), o[2] + z + (z === -18.5 ? -2.5 : 0), yaw, Math.abs(k * 5 + Math.round(z)) % 23, o[1], 10 + (Math.abs(k) % 3), 7.5);
  for (const s of [-1, 1]) for (const z of [-9, 7]) bungalow(b, o[0] + s * 25, o[2] + z, -s * Math.PI / 2, 3 + z + 10 * s + 20, o[1], 10, 7.5);
  for (let k = 0; k < 26; k++) palm(b, o[0] - 62 + k * 5.1, o[1], o[2] + (k % 2 ? -31.4 : -22.6), 6.5 + (k * 7 % 5) * 0.8, k);
  for (const [x, z, h] of [[-13.5, -5.2, 7.2], [13.2, -5.4, 8.0], [9.4, -9.5, 6.4], [-19.5, 3, 7.5], [19, 4, 7]] as const) palm(b, o[0] + x, o[1], o[2] + z, h, Math.round(x));
  for (const [x, z, c] of [[-14, -25.4, "#d8584a"], [9, -28.6, "#f0c04a"], [24, -25.4, "#5a8ac0"]] as const) car(b, new THREE.Matrix4().setPosition(o[0] + x, o[1], o[2] + z), c);
  b.build(root, true);

  // ---- the pool: a tank with an open front, its water one clear block ----
  const p = new Batch(), pm = at(IN(o, POOL)), wall = lam("poolWall", () => ({ map: ctex("poolTiles", 512, 512, (g, q) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = q(); g.fillStyle = v < 0.33 ? "#8fd8e0" : v < 0.66 ? "#7ccad8" : "#a2e2e6"; g.fillRect(x * 64, y * 64, 62, 62); } }), color: "#ffffff" })), rim = col("poolRim", "#f6ead2");
  box(p, pm, -2.1, 0, -1.25, 2.1, 1.35, -1.1, wall, 2); box(p, pm, -2.1, 0, -1.1, -1.95, 1.35, 1.0, wall, 2); box(p, pm, 1.95, 0, -1.1, 2.1, 1.35, 1.0, wall, 2); box(p, pm, -1.95, 0, -1.1, 1.95, 0.06, 1.0, wall, 2);
  box(p, pm, -2.25, 1.35, -1.4, 2.25, 1.47, -1.0, rim); for (const s of [-1, 1]) box(p, pm, s < 0 ? -2.25 : 1.85, 1.35, -1.0, s < 0 ? -1.85 : 2.25, 1.47, 1.1, rim);
  for (const x of [-2.15, 2.0]) box(p, pm, x, 0, 0.95, x + 0.15, 1.4, 1.1, rim); box(p, pm, -2.15, 0, 0.95, 2.15, 0.12, 1.1, rim);
  // a ladder at the side
  for (const z of [-0.3, 0.2]) rod(p, [2.35, 0, z], [2.35, 2.0, z], 0.03, col("chrome", "#d4d8de"), pm); for (const y of [0.35, 0.75, 1.15]) rod(p, [2.35, y, -0.3], [2.35, y, 0.2], 0.025, col("chrome", "#d4d8de"), pm);
  p.build(root, true);
  const wm = new THREE.MeshBasicMaterial({ color: "#4fb4d8", transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide });
  const front = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 1.06).translate(0, 0.59, 0.92), wm), top = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 2.0).rotateX(-Math.PI / 2).translate(0, 1.12, -0.08), new THREE.MeshBasicMaterial({ color: "#bfeef6", transparent: true, opacity: 0.55, depthWrite: false }));
  const line = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.035, 0.02).translate(0, 1.12, 0.93), new THREE.MeshBasicMaterial({ color: "#f2ffff" }));
  for (const w of [front, top, line]) { w.position.set(...IN(o, POOL)); w.layers.set(NOINK); w.renderOrder = 3; root.add(w); }
};

// ---------------- the city from above ----------------
/** one 640 m tile of Los Angeles from the air: a street grid, blocks of little roofs, trees, pools, a freeway */
const cityTex = () => ctex("laFromAbove", 2048, 2048, (g, r) => {
  g.fillStyle = "#b8b0a6"; g.fillRect(0, 0, 2048, 2048);
  const roofs = ["#c98a70", "#e6d8c0", "#b8a08c", "#d8b48c", "#9a94a0", "#f0e8da", "#b87860"];
  for (let by = 0; by < 8; by++) for (let bx = 0; bx < 8; bx++) {
    const x0 = bx * 256 + 14, y0 = by * 256 + 14, S = 228, big = r() < 0.16, park = r() < 0.1;
    g.fillStyle = park ? "#7fa860" : big ? "#c4bcb0" : "#a4b67c"; g.fillRect(x0, y0, S, S);
    if (park) { for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? "#5a8a48" : "#6f9c54"; g.beginPath(); g.arc(x0 + r() * S, y0 + r() * S, 6 + r() * 9, 0, TAU); g.fill(); } continue; }
    if (big) { for (let i = 0; i < 4; i++) { const w = 60 + r() * 34, h = 60 + r() * 34, x = x0 + 10 + (i % 2) * 110, y = y0 + 10 + (i >> 1) * 110; g.fillStyle = "rgba(50,50,90,0.35)"; g.fillRect(x + 9, y + 9, w, h); g.fillStyle = roofs[Math.floor(r() * 7)]; g.fillRect(x, y, w, h); } continue; }
    for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) {
      const x = x0 + 5 + i * 37, y = y0 + 6 + row * 56, w = 24 + r() * 6, h = 28 + r() * 10;
      g.fillStyle = "rgba(50,50,90,0.35)"; g.fillRect(x + 5, y + 5, w, h); g.fillStyle = roofs[Math.floor(r() * 7)]; g.fillRect(x, y, w, h);
      g.fillStyle = "rgba(70,40,40,0.25)"; g.fillRect(x, y + h / 2, w, h / 2);
      if (r() < 0.3) { g.fillStyle = "#5cc4dc"; g.beginPath(); g.ellipse(x + w + 4, y + h + 5, 6, 4, 0, 0, TAU); g.fill(); }
      if (r() < 0.6) { g.fillStyle = "#5a8a48"; g.beginPath(); g.arc(x + w * r(), y + h + 8, 5 + r() * 3, 0, TAU); g.fill(); }
    }
  }
  g.fillStyle = "#8e8a92"; g.fillRect(0, 1010, 2048, 54); g.fillStyle = "#e8e2d4"; g.fillRect(0, 1034, 2048, 5);
  for (let x = 0; x < 2048; x += 46) { g.fillStyle = ["#d8584a", "#f4efe4", "#4a7ab8", "#f0c04a"][Math.floor(r() * 4)]; g.fillRect(x + r() * 20, r() < 0.5 ? 1018 : 1046, 13, 7); }
});
const buildCity = (root: THREE.Object3D) => {
  const tex = cityTex(); tex.anisotropy = 16;
  const g = new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 15, uv.getY(i) * 15);
  const m = new THREE.Mesh(g, lam("laTop", () => ({ map: tex }))); m.position.set(...SKY); m.layers.set(NOINK); root.add(m);
  // the Pacific to the west with its beach, hills to the north
  for (const [x0, x1, y, c] of [[-4400, -520, 0.8, "#4a90b8"], [-520, -455, 0.8, "#f0dfb8"], [-545, -520, 1.2, "#d8f0f0"]] as const) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 7600).rotateX(-Math.PI / 2), lam("sea" + c, () => ({ color: c }))); s.position.set(SKY[0] + (x0 + x1) / 2, y, SKY[2]); s.layers.set(NOINK); root.add(s);
  }
  const b = new Batch(), r = rng(33);
  for (let k = 0; k < 24; k++) b.add(new THREE.SphereGeometry(1, 14, 8).scale(260 + r() * 220, 60 + r() * 90, 180).translate(SKY[0] - 400 + k * 130 + r() * 60, -8, SKY[2] - 2100 - (k % 3) * 200), col("hill" + (k % 2), k % 2 ? "#a8a27a" : "#948e70"));
  // a clump of tall downtown towers
  for (let k = 0; k < 16; k++) { const x = SKY[0] + 420 + (k % 4) * 34, z = SKY[2] - 900 - Math.floor(k / 4) * 38, h = 50 + r() * 90; b.add(boxGeo(V(x, 0, z), V(x + 22, h, z + 22)), col("towerC" + (k % 3), ["#c8d0dc", "#a9b6c8", "#d8cdbf"][k % 3])); }
  b.build(root, false);
};

// ---------------- the street with the power lines ----------------
const buildStreet = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(STREET), o = STREET, r = rng(44);
  ground(root, o, lam("laLawn", () => ({ map: grassHD(), color: "#b9cf86" })), 6);
  road(b, IN(o, [0, 0, 1.5]), -3.2, 3.6);
  for (let k = -5; k <= 5; k++) { bungalow(b, o[0] + k * 14.5 + 2.5, o[2] - 13, 0, Math.abs(k * 3 + 1), o[1], 11, 8); bungalow(b, o[0] + k * 15 - 3, o[2] - 31, 0, Math.abs(k * 5 + 2), o[1], 11, 8); }
  for (let k = 0; k < 12; k++) palm(b, o[0] - 56 + k * 10.3, o[1], o[2] - 5.6 - (k % 2) * 13, 6 + (k % 4) * 0.8, k + 40);
  for (let k = 0; k < 14; k++) prop(b, kit, k % 2 ? "plant_bushLarge" : "plant_bushDetailed", o[0] - 40 + k * 6 + r(), o[1], o[2] - 7.4, 1.0 + r() * 0.5, r() * 6);
  // poles with cross arms, glass insulators and a transformer; three wires between them
  const P = [-46, -28, -10, 8.5, 27, 45], glassI = col("insul", "#7fc4b4");
  for (const x of P) {
    rod(b, [x, 0, 0], [x, WIRE_Y + 1.0, 0], 0.14, woodD(), m); box(b, m, x - 0.07, WIRE_Y - 0.05, -1.3, x + 0.07, WIRE_Y + 0.1, 1.3, woodD());
    for (const z of [-1.15, 0, 1.15]) b.add(new THREE.CylinderGeometry(0.07, 0.09, 0.2, 10).translate(x, WIRE_Y + 0.2, z), glassI, m);
  }
  b.add(new THREE.CylinderGeometry(0.34, 0.34, 0.95, 16).translate(8.5 + 0.48, WIRE_Y - 1.0, 0), col("transf", "#8f98a4"), m);
  for (let i = 0; i + 1 < P.length; i++) for (const z of [-1.15, 0, 1.15]) tubeM(b, [0, 0.25, 0.5, 0.75, 1].map((u): V3 => [P[i] + (P[i + 1] - P[i]) * u, WIRE_Y + 0.3 - 4 * 0.55 * u * (1 - u), z]), 0.028, col("wireBlack", "#2c2832"), m);
  car(b, new THREE.Matrix4().setPosition(o[0] + 13, o[1], o[2] + 3.3), "#d8584a"); car(b, new THREE.Matrix4().setPosition(o[0] - 17, o[1], o[2] - 0.3), "#f0c04a");
  // the police car: black and white, a bar of lamps on the roof (they flash in hero.ts)
  const pm = new THREE.Matrix4().makeRotationY(-0.35).setPosition(o[0] + 2.35, o[1], o[2] - 1.0);
  car(b, pm, "#2c3040", "#f4f1ea"); box(b, pm, -0.5, 0.45, -0.95, 1.15, 0.97, 0.95, col("polWhite", "#f4f1ea"));
  b.build(root, true);
};

// ---------------- rooms ----------------
const counter = (b: Batch, m: THREE.Matrix4, x0: number, x1: number, z0: number, z1: number, h = 0.95, c = "#8a5f42") => {
  box(b, m, x0, h - 0.08, z0, x1, h, z1, woodD()); box(b, m, x0 + 0.06, 0, z0 + 0.06, x1 - 0.06, h - 0.08, z1 - 0.06, lam("counter" + c, () => ({ map: rep(planksHD(), 0.5, 0.5), color: c })));
};
const buildShop = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, SHOP, "shopPaper", "#a9a678", "#9a6f4c"), ol = col("olive", "#6f7a48"), kh = col("khaki", "#c4a972"), r = rng(5);
  counter(b, m, -1.9, 1.5, -0.95, -0.35);
  // shelves: helmets, boxes, boots, rolled blankets
  for (const y of [1.25, 2.0, 2.75]) box(b, m, -3.9, y - 0.06, -3.35, 0.75, y, -2.85, woodD());
  for (let k = 0; k < 6; k++) b.add(new THREE.SphereGeometry(0.2, 16, 8, 0, TAU, 0, Math.PI / 2).scale(1, 0.85, 1.1).translate(-3.5 + k * 0.72, 2.75, -3.1), ol, m);
  for (let k = 0; k < 9; k++) b.add(new THREE.CylinderGeometry(0.13, 0.13, 0.42, 14).rotateX(Math.PI / 2).translate(-3.6 + k * 0.48, 2.13, -3.08), k % 3 ? kh : ol, m);
  for (let k = 0; k < 8; k++) { const x = -3.6 + k * 0.54; box(b, m, x, 1.25, -3.2, x + 0.14, 1.6, -3.05, col("boot", "#4a3830")); box(b, m, x, 1.25, -3.05, x + 0.14, 1.37, -2.9, col("boot", "#4a3830")); }
  for (const [x, z, y, s] of [[-3.3, -2.1, 0, 0.8], [-3.2, -2.1, 0.8, 0.6], [3.1, -2.4, 0, 0.9], [3.2, -2.3, 0.9, 0.6], [2.2, -2.8, 0, 0.7]] as const) crate(b, m, x, z, y, s, r());
  // a parachute hung under the ceiling, a canoe paddle, flags of plain colours, a propeller on the wall
  for (let k = 0; k < 12; k++) { const a0 = (k / 12) * TAU, a1 = ((k + 1) / 12) * TAU, c = V(1.6, 4.0, -1.8), p = (a: number, q: number, y: number) => V(1.6 + q * Math.cos(a), y, -1.8 + q * Math.sin(a)); b.add(quad(p(a1, 1.5, 3.2), p(a0, 1.5, 3.2), p(a0, 1.0, 3.75), p(a1, 1.0, 3.75)), col(k % 2 ? "chuteO" : "chuteW", k % 2 ? "#e8813a" : "#f6ecd6", true), m); b.add(tri(p(a1, 1.0, 3.75), p(a0, 1.0, 3.75), c), col(k % 2 ? "chuteO" : "chuteW", k % 2 ? "#e8813a" : "#f6ecd6", true), m); }
  for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(1, 14, 8).scale(0.62, 0.11, 0.05).rotateZ(0.5).translate(-1.5 + s * 0.52, 3.42 + s * 0.28, -3.32), wood(), m);
  b.add(new THREE.SphereGeometry(0.11, 12, 8).translate(-1.5, 3.42, -3.28), col("brassK", "#d9a441"), m);
  // folded balloons in an open box on the counter
  crate(b, m, -1.35, -0.65, 0.95, 0.5, 0.15);
  b.build(root, false);
};
const eyeTex = () => ctex("eyeRings", 384, 640, (g) => {
  g.fillStyle = "#fbf8ee"; g.fillRect(0, 0, 384, 640); g.strokeStyle = "#241726";
  // rings with a gap (no letters), smaller row by row
  [[1, 74, 120], [2, 48, 268], [3, 32, 378], [4, 21, 462], [5, 14, 530], [6, 9, 585]].forEach(([n, R, y], row) => { for (let k = 0; k < n; k++) { const a = ((k * 3 + row) % 4) * (Math.PI / 2); g.lineWidth = R * 0.42; g.beginPath(); g.arc(192 + (k - (n - 1) / 2) * R * 2.9, y, R * 0.78, a + 0.28, a + TAU - 0.28); g.stroke(); } });
});
const buildEye = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, EYE, "eyePaper", "#9cbcb4", "#b08a68");
  box(b, m, -1.66, 1.28, -3.39, -0.14, 3.62, -3.3, col("chartFrame", "#4a3a34")); const c = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 2.2), lam("eyeChart", () => ({ map: eyeTex() }))); c.position.set(...IN(EYE, [-0.9, 2.45, -3.28])); root.add(c);
  for (const x of [-3.6, 3.5]) { box(b, m, x - 0.3, 0, -3.2, x + 0.3, 1.9, -2.7, col("cabW", "#e8ede8")); box(b, m, x - 0.25, 1.0, -2.7, x + 0.25, 1.8, -2.66, col("cabG", "#9cc4d4")); }
  counter(b, m, 2.1, 3.1, -2.9, -2.3, 0.85, "#c9a27a"); b.add(new THREE.SphereGeometry(0.14, 14, 10).translate(2.6, 1.08, -2.6), col("eyeBall", "#fbf8ee"), m); b.add(new THREE.SphereGeometry(0.07, 10, 8).translate(2.6, 1.08, -2.49), col("eyeIris", "#4a7ab8"), m);
  b.build(root, false);
};
const duskView = () => ctex("duskView", 512, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#3a3f72"); gr.addColorStop(0.55, "#a8688a"); gr.addColorStop(0.8, "#f09a68"); gr.addColorStop(1, "#6a4a5a"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#33304e"; g.fillRect(0, 430, 512, 82); for (const [x, h] of [[90, 190], [330, 240], [430, 160]] as const) { g.fillRect(x, 430 - h, 8, h); for (let k = 0; k < 9; k++) { g.save(); g.translate(x + 4, 430 - h); g.rotate(-Math.PI + (k / 8) * Math.PI); g.beginPath(); g.ellipse(30, 0, 32, 7, 0, 0, TAU); g.fill(); g.restore(); } }
});
const buildLiving = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, LIVING, "livingPaper", "#c98f5a", "#8a5a3a", duskView()), sofa = col("sofa", "#5f8a78"), sofaD = col("sofaD", "#4a7060");
  box(b, m, -1.75, 0.12, -1.95, 1.75, 0.5, -0.95, sofa); box(b, m, -1.85, 0.12, -2.2, 1.85, 1.12, -1.9, sofaD); for (const s of [-1, 1]) box(b, m, s < 0 ? -2.05 : 1.75, 0.1, -2.1, s < 0 ? -1.75 : 2.05, 0.78, -0.95, sofaD);
  for (const x of [-0.6, 0.6]) box(b, m, x - 0.01, 0.5, -1.9, x + 0.01, 1.05, -1.88, sofaD);
  b.add(new THREE.CylinderGeometry(1.7, 1.7, 0.03, 32).scale(1.2, 1, 0.7).translate(0, 0.015, 0.5), col("rug", "#e2c48a"), m); b.add(new THREE.CylinderGeometry(1.35, 1.35, 0.035, 32).scale(1.2, 1, 0.7).translate(0, 0.02, 0.5), col("rug2", "#c4664a"), m);
  // a standard lamp, a plant, pictures
  rod(b, [2.75, 0, -2.2], [2.75, 1.75, -2.2], 0.03, iron(), m); b.add(new THREE.CylinderGeometry(0.2, 0.36, 0.42, 20, 1, true).translate(2.75, 1.85, -2.2), glow("roomLamplivingPaper", "#ffd9a0", 2.2), m);
  ROOM_GLOWS.push(glowPlane(root, IN(LIVING, [2.75, 1.85, -2.1]), 2.4, 2.4, false, 0.6, 0));
  b.add(new THREE.CylinderGeometry(0.24, 0.18, 0.42, 14).translate(-3.2, 0.21, -2.5), col("potT", "#b8684a"), m); for (let k = 0; k < 9; k++) b.add(new THREE.SphereGeometry(1, 8, 6).scale(0.09, 0.62, 0.03).translate(0, 0.6, 0).rotateZ(0.5 * Math.sin(k * 2.4)).rotateX(0.4 * Math.cos(k * 2.4)).translate(-3.2, 0.4, -2.5), col("leafIn", "#4f8f4a"), m);
  for (const [x, w, h, c] of [[-1.5, 1.2, 0.85, "#7fb0c8"], [-0.1, 0.7, 0.9, "#e8b45a"]] as const) { box(b, m, x - w / 2 - 0.07, 2.35 - h / 2 - 0.07, -3.39, x + w / 2 + 0.07, 2.35 + h / 2 + 0.07, -3.33, col("brassK", "#d9a441")); box(b, m, x - w / 2, 2.35 - h / 2, -3.35, x + w / 2, 2.35 + h / 2, -3.31, col("pic" + c, c)); }
  b.build(root, false);
  // the television stands between us and them: only its blue light shows
  ROOM_GLOWS.push(glowPlane(root, IN(LIVING, [0, 0.03, 0.9]), 3.4, 2.0, true, 0.35));
};
const bookStack = (b: Batch, m: THREE.Matrix4, x: number, z: number, n: number, seed: number, y = 0) => {
  const r = rng(seed), cs = ["#8c3b4a", "#2f5f6a", "#b8862e", "#3a5a3a", "#5a3a6a", "#a8542e", "#34507a"];
  for (let k = 0; k < n; k++) { const i = Math.floor(r() * 7), h = 0.1 + r() * 0.07, w = 0.34 + r() * 0.1, d = 0.26 + r() * 0.06, mm = m.clone().multiply(new THREE.Matrix4().makeRotationY((r() - 0.5) * 0.7).setPosition(x + (r() - 0.5) * 0.07, y, z)); box(b, mm, -w / 2, 0, -d / 2, w / 2, h, d / 2, col("lawBook" + i, cs[i])); box(b, mm, -w / 2 + 0.02, 0.018, d / 2 - 0.01, w / 2 + 0.005, h - 0.018, d / 2 + 0.006, col("pages", "#f2e8cc")); y += h; }
  return y;
};
const buildOffice = (root: THREE.Object3D) => {
  const b = new Batch(), m = shell(root, b, OFFICE, "lawPaper", "#5f7f86", "#8a5a3a");
  counter(b, m, -1.6, 1.6, -0.85, -0.05, 0.86, "#7a4a34");
  for (const y of [0.9, 1.6, 2.3, 3.0]) { box(b, m, -3.95, y - 0.07, -3.35, 0.7, y - 0.02, -2.95, woodD()); if (y > 0.9) books(b, m, -3.85, 0.6, y, -3.15, Math.round(y * 10)); }
  bookStack(b, m, -1.25, -0.45, 6, 3, 0.86); bookStack(b, m, 1.25, -0.5, 4, 8, 0.86);
  for (const [x, z, n, s] of [[-2.2, -0.6, 13, 4], [-2.7, -1.2, 17, 5], [2.15, -0.9, 12, 6], [2.7, -1.5, 16, 7], [-2.5, 0.3, 8, 9], [2.6, -0.2, 7, 11]] as const) bookStack(b, m, x, z, n, s);
  b.build(root, false);
};
// ---------------- the museum ----------------
const buildMuseum = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(MUSEUM), wh = stucco("#f2ece0"), steel = col("steelW", "#9aa4b4"), X = 11, Z = -9, H = 9;
  const fl = lam("museumFloor", () => ({ map: stoneHD("museumFloorT", ["#e8ded0", "#dfd4c4", "#efe6da"], "#c4b8a6") }));
  b.add(quad(V(-X, 0, 14), V(X, 0, 14), V(X, 0, Z), V(-X, 0, Z), 6, 6), fl, m);
  // a back wall of big windows onto the sky, side walls, roof girders
  const sky = lam("museumSky", () => ({ color: "#000000", emissive: new THREE.Color(1.05, 1.05, 1.05), emissiveMap: ctex("museumSkyT", 512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#5f98dc"); gr.addColorStop(1, "#cfe2f2"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); g.fillStyle = "rgba(255,255,255,0.9)"; for (const [x, y, s] of [[110, 180, 44], [160, 170, 56], [215, 190, 38], [360, 300, 40], [410, 290, 50]]) { g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); } }) }));
  b.add(quad(V(-X, 1.1, Z), V(X, 1.1, Z), V(X, H, Z), V(-X, H, Z)), sky, m); box(b, m, -X, 0, Z - 0.1, X, 1.1, Z + 0.1, wh, 3);
  for (let x = -X; x <= X; x += 2.75) box(b, m, x - 0.09, 1.1, Z - 0.05, x + 0.09, H, Z + 0.16, steel); for (const y of [3.6, 6.2]) box(b, m, -X, y - 0.07, Z, X, y + 0.07, Z + 0.14, steel);
  for (const s of [-1, 1]) b.add(s < 0 ? quad(V(-X, 0, 14), V(-X, 0, Z), V(-X, H, Z), V(-X, H, 14), 6, 3) : quad(V(X, 0, Z), V(X, 0, 14), V(X, H, 14), V(X, H, Z), 6, 3), wh, m);
  for (let z = Z + 1; z < 14; z += 3) { box(b, m, -X, H - 0.3, z - 0.1, X, H, z + 0.1, steel); for (let x = -X; x < X; x += 2) rod(b, [x, H, z], [x + 1, H - 0.9, z], 0.04, steel, m); }
  // the plinth with the chair, two steps
  for (const [R, y0, y1, c] of [[1.75, 0, 0.2, "#4f6f9a"], [1.4, 0.2, 0.62, "#f4ecd8"]] as const) b.add(new THREE.CylinderGeometry(R, R, y1 - y0, 40).translate(0, (y0 + y1) / 2, 0), col("plinth" + c, c), m);
  chairGeo(b, m.clone().multiply(new THREE.Matrix4().makeRotationY(0.22).setPosition(0, 0.62, 0)));
  // a little red biplane hung on wires and a rocket in the corner
  const red = col("planeRed", "#d8584a"), cr = col("planeCream", "#f6ecd6"), pm = m.clone().multiply(new THREE.Matrix4().makeRotationY(0.6).multiply(new THREE.Matrix4().makeRotationZ(0.12)).setPosition(-2.6, 5.6, -3.8));
  b.add(new THREE.CylinderGeometry(0.22, 0.5, 4.2, 16).rotateZ(Math.PI / 2).translate(-0.4, 0, 0), red, pm); b.add(new THREE.SphereGeometry(0.5, 16, 10).scale(0.7, 1, 1).translate(1.72, 0, 0), cr, pm);
  for (const y of [-0.42, 0.95]) box(b, pm, 0.2, y, -3.1, 1.35, y + 0.09, 3.1, cr); for (const z of [-2.3, -1.2, 1.2, 2.3]) rod(b, [0.75, -0.4, z], [0.75, 1.0, z], 0.035, woodD(), pm);
  box(b, pm, -2.5, 0.1, -0.95, -1.95, 0.17, 0.95, cr); box(b, pm, -2.55, 0.1, -0.04, -1.95, 0.95, 0.04, red); box(b, pm, 2.06, -0.95, -0.08, 2.11, 0.95, 0.08, woodD());
  for (const z of [-1.5, 1.5]) rod(b, [0.7, 1.0, z], [0.2, 3.6, z], 0.015, iron(), pm);
  const rx = 5.4, rz = -5.2; b.add(new THREE.CylinderGeometry(0.75, 0.75, 4.6, 24).translate(rx, 3.2, rz), cr, m); b.add(new THREE.ConeGeometry(0.75, 1.5, 24).translate(rx, 6.25, rz), red, m);
  for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.5; b.add(boxGeo(V(0.6, 0.35, -0.06), V(1.5, 1.6, 0.06)), red, m.clone().multiply(new THREE.Matrix4().makeRotationY(a).setPosition(rx, 0, rz))); } for (const y of [2.0, 4.4]) b.add(new THREE.CylinderGeometry(0.77, 0.77, 0.22, 24).translate(rx, y, rz), col("plinth#4f6f9a", "#4f6f9a"), m);
  // rope barrier
  const PT = [0, 1, 2, 3, 4, 5].map((k) => { const a = -0.9 + (k / 5) * (Math.PI + 1.8); return [2.6 * Math.cos(a), 2.6 * Math.sin(a)]; });
  PT.forEach(([x, z], k) => { stanchion(b, m, x, z); if (k) { const [a, c] = PT[k - 1]; tubeM(b, [0, 0.5, 1].map((u): V3 => [a + (x - a) * u, 0.92 - 0.8 * u * (1 - u), c + (z - c) * u]), 0.035, col("velvet", "#b8343c"), m); } });
  b.build(root, true);
  glowPlane(root, IN(MUSEUM, [0, 0.64, 0]), 3.4, 3.4, true, 0.4);
};
const stanchion = (b: Batch, m: THREE.Matrix4, x: number, z: number) => { const br = col("brassK", "#d9a441"); b.add(new THREE.CylinderGeometry(0.17, 0.2, 0.06, 18).translate(x, 0.03, z), br, m); b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.95, 10).translate(x, 0.5, z), br, m); b.add(new THREE.SphereGeometry(0.07, 12, 8).translate(x, 1.0, z), br, m); };

// ---------------- the airliner's cockpit, seen from the dashboard ----------------
const gaugeTex = () => ctex("gauges", 512, 256, (g, r) => {
  g.fillStyle = "#5f7068"; g.fillRect(0, 0, 512, 256);
  for (let y = 30; y < 256; y += 62) for (let x = 30; x < 512; x += 62) {
    if (r() < 0.3) { for (let k = 0; k < 4; k++) { g.fillStyle = ["#e9e4d6", "#e8a03c", "#c9ced6"][Math.floor(r() * 3)]; g.fillRect(x - 20 + k * 11, y - 10, 6, 20); } continue; }
    g.fillStyle = "#e9e4d6"; g.beginPath(); g.arc(x, y, 24, 0, TAU); g.fill(); g.fillStyle = "#1d2230"; g.beginPath(); g.arc(x, y, 20, 0, TAU); g.fill();
    const a = r() * TAU; g.strokeStyle = "#ffffff"; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 15 * Math.cos(a), y + 15 * Math.sin(a)); g.stroke();
  }
});
const buildCockpit = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(COCKPIT), X = 1.75, H = 2.35, Z0 = -1.7, Z1 = 3.6, wall = col("ckWall", "#d6d2c0"), dark = col("ckDark", "#3a4048"), ga = lam("ckGauge", () => ({ map: gaugeTex() })), seat = col("ckSeat", "#7a5a44");
  b.add(quad(V(-X, 0, Z0), V(X, 0, Z0), V(X, H, Z0), V(-X, H, Z0)), wall, m); b.add(quad(V(-X, 0, Z1), V(X, 0, Z1), V(X, 0, Z0), V(-X, 0, Z0)), dark, m); b.add(quad(V(-X, H, Z0), V(X, H, Z0), V(X, H, Z1), V(-X, H, Z1)), col("ckCeil", "#b8b4a4"), m);
  box(b, m, -0.42, 0, Z0, 0.42, 2.0, Z0 + 0.05, col("ckDoor", "#a9a594")); b.add(new THREE.SphereGeometry(0.05, 8, 6).translate(0.3, 1.0, Z0 + 0.09), col("brassK", "#d9a441"), m);
  for (const s of [-1, 1]) {
    b.add(s < 0 ? quad(V(-X, 0, Z1), V(-X, 0, Z0), V(-X, 1.15, Z0), V(-X, 1.15, Z1)) : quad(V(X, 0, Z0), V(X, 0, Z1), V(X, 1.15, Z1), V(X, 1.15, Z0)), wall, m);
    box(b, m, s < 0 ? -X : X - 0.05, 1.95, Z0, s < 0 ? -X + 0.05 : X, H, Z1, wall); for (const z of [-1.1, 0.35, 1.8]) box(b, m, s < 0 ? -X : X - 0.06, 1.1, z - 0.09, s < 0 ? -X + 0.06 : X, 2.0, z + 0.09, dark); box(b, m, s < 0 ? -X : X - 0.05, 1.1, Z0, s < 0 ? -X + 0.05 : X, 1.95, -1.1, wall);
    b.add(quad(V(s * 1.05 - 0.5, 1.05, Z0 + 0.06), V(s * 1.05 + 0.5, 1.05, Z0 + 0.06), V(s * 1.05 + 0.5, 1.85, Z0 + 0.06), V(s * 1.05 - 0.5, 1.85, Z0 + 0.06)), ga, m);
    box(b, m, s * 0.72 - 0.36, 0.42, -0.5, s * 0.72 + 0.36, 0.56, 0.25, seat); box(b, m, s * 0.72 - 0.36, 0.5, -0.62, s * 0.72 + 0.36, 1.5, -0.42, seat); box(b, m, s * 0.72 - 0.2, 1.5, -0.6, s * 0.72 + 0.2, 1.78, -0.45, seat);
    // a control wheel in front of each seat
    rod(b, [s * 0.72, 0.3, 1.0], [s * 0.72, 0.86, 0.78], 0.035, dark, m); tubeM(b, [[s * 0.72 - 0.2, 1.06, 0.76], [s * 0.72 - 0.2, 0.86, 0.78], [s * 0.72 + 0.2, 0.86, 0.78], [s * 0.72 + 0.2, 1.06, 0.76]], 0.032, dark, m);
  }
  b.add(quad(V(-0.7, H - 0.03, -0.7), V(0.7, H - 0.03, -0.7), V(0.7, H - 0.03, 1.0), V(-0.7, H - 0.03, 1.0)), ga, m);
  box(b, m, -0.17, 0, -0.1, 0.17, 0.72, 1.2, dark); for (const x of [-0.09, 0, 0.09]) box(b, m, x - 0.02, 0.7, 0.4, x + 0.02, 0.95, 0.46, col("lever", "#f4f1ea"));
  // the top of the dashboard along the bottom of the frame
  box(b, m, -X, 0.4, 1.25, X, 0.82, 1.6, dark);
  b.build(root, false);
  const day = ctex("ckSkyT", 256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#3f7fd0"); gr.addColorStop(0.75, "#a8ccec"); gr.addColorStop(1, "#f4f6f8"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.95).rotateY(-s * Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color(1.1, 1.1, 1.1), emissiveMap: day })); w.position.set(...IN(COCKPIT, [s * (X + 0.02), 1.55, 1.2])); w.layers.set(NOINK); root.add(w); glowPlane(root, IN(COCKPIT, [s * 1.0, 0.58, -0.1]), 0.9, 1.1, true, 0.35); }
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), I = new THREE.Matrix4(), g = new THREE.Group();
  if (name === "crates") { crate(b, I, 0, 0, 0, 0.7, 0.2); crate(b, I, 0.3, 0.05, 0.7, 0.5, 0.9); }
  else if (name === "cooler") { box(b, I, -0.42, 0, -0.26, 0.42, 0.42, 0.26, col("coolR", "#d8584a")); box(b, I, -0.44, 0.42, -0.28, 0.44, 0.54, 0.28, col("coolW", "#f8f2e4")); tubeM(b, [[-0.4, 0.4, 0], [-0.36, 0.72, 0], [0.36, 0.72, 0], [0.4, 0.4, 0]], 0.025, col("coolW", "#f8f2e4"), I); }
  else if (name === "hydrant") { const h = col("hydrant", "#e0b83c"); b.add(new THREE.CylinderGeometry(0.17, 0.2, 0.62, 16).translate(0, 0.31, 0), h); b.add(new THREE.SphereGeometry(0.19, 16, 8, 0, TAU, 0, Math.PI / 2).translate(0, 0.62, 0), h); b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 8).translate(0, 0.85, 0), h); b.add(new THREE.CylinderGeometry(0.08, 0.08, 0.56, 12).rotateZ(Math.PI / 2).translate(0, 0.45, 0), h); b.add(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 16).translate(0, 0.035, 0), h); }
  else if (name === "books") { bookStack(b, I, 0, 0, 10, 21); bookStack(b, I, 0.45, -0.15, 7, 22); }
  else if (name === "stanchion") stanchion(b, I, 0, 0);
  else return null;
  b.build(g, false);
  g.scale.setScalar(s);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.receiveShadow = true; mm.matrixAutoUpdate = true; } });
  return g;
};

// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  setSight(rays); buildYard(root, kit); setSight([]);
  buildCity(root); buildStreet(root, kit); buildShop(root); buildEye(root); buildLiving(root); buildOffice(root); buildMuseum(root); buildCockpit(root);
  void SCALE;
};

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(p: PropPose) { this.hero.update(p); }
}
