// The Brooklyn Bridge (two granite towers with twin pointed arches, four great cables, hangers, diagonal stays, plank
// deck on a red truss) over our own storybook East River of 1883, its ships, and the brick cities on both banks.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, Kit, inTheWay, prop, house } from "../../engine/build";
import { ctex, rng, planksHD, rep, stoneHD } from "../../engine/paint";
import { D0, HW, WY, DY, BW, TZ, TOP, ANCHZ, CX, cableY, V3 } from "./pstory";
import { TAU, at, box, glow, wood, woodD, barrel, crate, waterMat, ribbon, wallStrip, coping, canalWall, cobbleM, dirtTex, fbm, mill, slateM } from "./setlib";

const X0 = -300, X1 = 300;
export const granite = () => lam("granite", () => ({ map: stoneHD("towerGranite", ["#d2c2ac", "#c6b59e", "#dccfba", "#bcab94"], "#8f8170") }));
export const cope = () => lam("graniteCope", () => ({ map: stoneHD("towerCope", ["#e4d8c4", "#dacdb8", "#ece2d0", "#d2c4ae"], "#a59682") }));
export const steelRed = () => lam("trussRed", () => ({ color: "#9a5540" }));
export const cableM = () => lam("mainCable", () => ({ color: "#d9d2c4" }));
export const stayM = () => lam("stay", () => ({ color: "#6b6f7c" }));
export const deckM = () => lam("bbDeck", () => ({ map: planksHD(), color: "#c9a581", side: THREE.DoubleSide }));
const uvK = (g: THREE.BufferGeometry, k: number) => { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * k, uv.getY(i) * k); return g; };
/** a thin rod from a to b */
export const rod = (b: Batch, p0: V3, p1: V3, r: number, mat: THREE.Material, m?: THREE.Matrix4, n = 5) => {
  const a = V(...p0), d = V(...p1).sub(a), len = d.length();
  const g = new THREE.CylinderGeometry(r, r, len, n, 1).translate(0, len / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())).translate(a.x, a.y, a.z);
  b.add(g, mat, m);
};
export const tube = (b: Batch, pts: V3[], r: number, mat: THREE.Material, m?: THREE.Matrix4) =>
  b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => V(...q))), pts.length * 2, r, 9, false), mat, m);

/** one granite tower: twin pointed arches over the deck, buttresses, string courses and a heavy cornice (z = its middle) */
export const tower = (b: Batch, m: THREE.Matrix4) => {
  const sh = new THREE.Shape(([[-8.4, DY - 3], [8.4, DY - 3], [8.4, TOP], [-8.4, TOP]] as const).map(([x, y]) => new THREE.Vector2(x, y)));
  for (const c of [-3.9, 3.9]) {
    const h = new THREE.Path(), hw = 2.75, y0 = DY - 0.8, ys = DY + 9.5, ya = DY + 14.6;
    h.moveTo(c - hw, y0); h.lineTo(c - hw, ys); h.quadraticCurveTo(c - hw, ys + 3.2, c, ya); h.quadraticCurveTo(c + hw, ys + 3.2, c + hw, ys); h.lineTo(c + hw, y0); h.lineTo(c - hw, y0);
    sh.holes.push(h);
  }
  const g = new THREE.ExtrudeGeometry(sh, { depth: 4.6, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 1, curveSegments: 10 }).translate(0, 0, -2.3);
  b.add(uvK(g, 0.2), granite(), m);
  b.add(boxGeo(V(-9.6, WY - 1, -3.6), V(9.6, DY - 3, 3.6), 5), granite(), m);
  b.add(boxGeo(V(-9.9, DY - 3.4, -3.9), V(9.9, DY - 2.7, 3.9), 3), cope(), m);
  for (const [x, w] of [[-7.6, 0.95], [0, 0.85], [7.6, 0.95]] as const) for (const s of [-1, 1])
    b.add(boxGeo(V(x - w, DY - 2.7, s > 0 ? 2.3 : -3.05), V(x + w, DY + 17.2, s > 0 ? 3.05 : -2.3), 5), granite(), m);
  b.add(boxGeo(V(-8.9, DY + 17.2, -3.2), V(8.9, DY + 18.0, 3.2), 3, true), cope(), m);
  b.add(boxGeo(V(-8.9, TOP - 0.9, -3.1), V(8.9, TOP - 0.2, 3.1), 3, true), cope(), m);
  b.add(boxGeo(V(-9.4, TOP - 0.2, -3.6), V(9.4, TOP + 0.75, 3.6), 3, true), cope(), m);
  for (const x of [-CX, -0.6, 0.6, CX]) b.add(boxGeo(V(x - 0.7, TOP + 0.75, -1.5), V(x + 0.7, TOP + 1.25, 1.5)), lam("saddle", () => ({ color: "#5d6270" })), m);
};

const flagStars = () => ctex("stripesFlag", 320, 200, (g) => {
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f6f0e2" : "#c8383c"; g.fillRect(0, (i * 200) / 13, 320, 16); }
  g.fillStyle = "#2d4480"; g.fillRect(0, 0, 135, 108); g.fillStyle = "#f6f0e2";
  for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) { g.beginPath(); g.arc(14 + x * 21, 13 + y * 20, 5, 0, TAU); g.fill(); }
});
export const flag = (root: THREE.Object3D, b: Batch, p: V3, h: number, w: number) => {
  rod(b, p, [p[0], p[1] + h, p[2]], 0.09, lam("flagPole", () => ({ color: "#e8dcc4" })));
  const g = new THREE.PlaneGeometry(w, w * 0.62, 10, 1), q = g.attributes.position;
  for (let i = 0; i < q.count; i++) q.setZ(i, 0.12 * w * Math.sin((q.getX(i) / w + 0.5) * 5));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, lam("flagCloth", () => ({ map: flagStars(), side: THREE.DoubleSide })));
  m.position.set(p[0] + w / 2 + 0.08, p[1] + h - w * 0.33, p[2]); root.add(m);
};
export const streetLamp = (b: Batch, m: THREE.Matrix4, x: number, y: number, z: number, h = 3.4) => {
  const post = lam("lampPost", () => ({ color: "#33423f" }));
  b.add(new THREE.CylinderGeometry(0.05, 0.1, h, 8).translate(x, y + h / 2, z), post, m);
  b.add(new THREE.CylinderGeometry(0.16, 0.2, 0.3, 8).translate(x, y + 0.15, z), post, m);
  b.add(new THREE.SphereGeometry(0.2, 12, 10).translate(x, y + h + 0.16, z), glow("arcLamp", "#fff0c8", 2.4), m);
  b.add(new THREE.ConeGeometry(0.2, 0.16, 10).translate(x, y + h + 0.4, z), post, m);
};

export const buildBridge = (root: THREE.Object3D) => {
  const b = new Batch(), I = new THREE.Matrix4(), END = 172;
  for (const s of [-1, 1]) tower(b, at([0, 0, s * TZ]));
  // the plank deck in pieces, its beams and the stiffening truss under it
  for (let z = -END; z < END; z += 8) {
    const g = new THREE.PlaneGeometry(2 * BW, 8).rotateX(-Math.PI / 2).translate(0, DY, z + 4), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 5, uv.getY(i) * 3 + z * 0.37);
    b.add(g, deckM());
  }
  b.add(boxGeo(V(-BW, DY - 0.5, -END), V(BW, DY - 0.02, END), 3, true), lam("deckDark", () => ({ color: "#7c5a42" })));
  for (const s of [-1, 1]) {
    const edge = s * (BW + 0.12), ch = s * (BW - 0.3), rl = s * BW;
    b.add(boxGeo(V(edge - 0.14, DY - 0.62, -END), V(edge + 0.14, DY + 0.12, END), 0, true), steelRed());
    b.add(boxGeo(V(ch - 0.14, DY - 2.5, -ANCHZ), V(ch + 0.14, DY - 2.2, ANCHZ), 0, true), steelRed());
    b.add(boxGeo(V(rl - 0.07, DY + 1.1, -END), V(rl + 0.07, DY + 1.22, END), 0, true), steelRed());
    for (let z = -ANCHZ; z < ANCHZ; z += 4) {
      const up = Math.round(z / 4) % 2 === 0;
      rod(b, [ch, DY - 0.5, z], [ch, DY - 2.3, z], 0.09, steelRed());
      rod(b, [ch, up ? DY - 0.5 : DY - 2.3, z], [ch, up ? DY - 2.3 : DY - 0.5, z + 4], 0.07, steelRed());
    }
    for (let z = -END + 1; z < END; z += 2.4) {
      if (Math.abs(Math.abs(z) - TZ) < 3.2) continue;
      rod(b, [rl, DY, z], [rl, DY + 1.14, z], 0.06, steelRed());
      if (Math.abs(z) < 92) { rod(b, [rl, DY + 0.12, z], [rl, DY + 1.1, z + 2.4], 0.025, steelRed(), undefined, 4); rod(b, [rl, DY + 1.1, z], [rl, DY + 0.12, z + 2.4], 0.025, steelRed(), undefined, 4); }
    }
  }
  b.add(boxGeo(V(-0.75, DY, -TZ + 3.2), V(0.75, DY + 0.22, TZ - 3.2), 2), lam("midCurb", () => ({ color: "#8c6448" })));
  // four main cables, their hangers and the fans of diagonal stays
  for (const x of [-CX, -0.6, 0.6, CX]) {
    const inner = Math.abs(x) < 2, pts: V3[] = [];
    for (let z = -ANCHZ; z <= ANCHZ; z += 4) pts.push([x, cableY(z), z]);
    tube(b, pts, inner ? 0.2 : 0.27, cableM());
    const fx = inner ? x : Math.sign(x) * (BW + 0.12), cr = inner ? 0.25 : 0.33;
    for (let z = -ANCHZ + 8; z <= ANCHZ - 8; z += inner ? 4.8 : 2.4) if (Math.abs(Math.abs(z) - TZ) > 3.4) rod(b, [x, cableY(z), z], [fx, DY, z], 0.035, stayM());
    for (let z = -ANCHZ + 10; z <= ANCHZ - 10; z += 4.8) if (Math.abs(Math.abs(z) - TZ) > 4) b.add(new THREE.CylinderGeometry(cr, cr, 0.22, 10).rotateX(Math.PI / 2).translate(x, cableY(z), z), stayM());
    if (!inner) for (const s of [-1, 1]) for (let d = 7; d <= 36; d += 4.8) for (const e of [-1, 1]) rod(b, [x, TOP - 0.4, s * TZ], [fx, DY, s * TZ + e * d], 0.04, stayM());
  }
  for (const s of [-1, 1]) {
    // the anchorage and the piers of the approach
    b.add(boxGeo(V(-8.6, D0 - 1, s * ANCHZ - 8), V(8.6, DY - 0.5, s * ANCHZ + 8), 5), granite());
    b.add(boxGeo(V(-9, DY - 1.2, s * ANCHZ - 8.4), V(9, DY - 0.45, s * ANCHZ + 8.4), 3), cope());
    for (const z of [146, 158, 170]) b.add(boxGeo(V(-7, D0 - 1, s * z - 1.6), V(7, DY - 0.5, s * z + 1.6), 5), granite());
    flag(root, b, [0, TOP + 0.7, s * TZ], 5.5, 4.2);
    for (let z = -104; z <= 104; z += 14.8) if (Math.abs(Math.abs(z) - TZ) > 4) streetLamp(b, I, s * (BW - 0.35), DY, z);
  }
  b.build(root, true);
};

// ---------------- ships ----------------
const hullGeo = (L: number, w: number, h: number) => {
  const sh = new THREE.Shape();
  sh.moveTo(-L / 2, -w / 2); sh.lineTo(L * 0.2, -w / 2); sh.quadraticCurveTo(L * 0.42, -w * 0.4, L / 2, 0); sh.quadraticCurveTo(L * 0.42, w * 0.4, L * 0.2, w / 2); sh.lineTo(-L / 2, w / 2); sh.closePath();
  return new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.2, bevelSegments: 2 }).rotateX(-Math.PI / 2);
};
const schooner = (b: Batch, x: number, z: number, yaw: number, s: number, col: string) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).scale(V(s, s, s)).setPosition(x, WY - 0.3, z), sail = lam("sailCloth", () => ({ color: "#f3e8cf", side: THREE.DoubleSide }));
  b.add(hullGeo(13, 3.2, 1.7), lam("hull" + col, () => ({ color: col })), m);
  b.add(hullGeo(12.6, 2.9, 0.2).translate(0, 1.75, 0), wood(), m);
  for (const [mx, mh] of [[-3, 9], [1.6, 10]] as const) {
    b.add(new THREE.CylinderGeometry(0.09, 0.15, mh, 8).translate(mx, 1.8 + mh / 2, 0), woodD(), m);
    for (const [y0, y1, w0, w1] of [[2.8, 7.0, 2.0, 1.7], [7.3, mh + 1.2, 1.6, 1.1]] as const) {
      const g = new THREE.PlaneGeometry(1, 1, 8, 1), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getY(i) + 0.5, w = w0 + (w1 - w0) * v; p.setXYZ(i, mx + 0.25 + 0.7 * Math.cos(u * 2.6), y0 + (y1 - y0) * v, u * 2 * w); }
      g.computeVertexNormals(); b.add(g, sail, m);
    }
  }
  b.add(quad(V(2.0, 9.4, 0), V(7.4, 2.6, 0), V(2.3, 3.2, 0), V(2.2, 3.4, 0)), sail, m);
};
const ferry = (b: Batch, x: number, z: number, yaw: number, s: number) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).scale(V(s, s, s)).setPosition(x, WY - 0.3, z), white = lam("ferryWhite", () => ({ color: "#f1e9d8" }));
  b.add(hullGeo(15, 5, 1.3), lam("hull#2f5f6a", () => ({ color: "#2f5f6a" })), m);
  box(b, m, -6, 1.4, -2.1, 4.6, 3.4, 2.1, white); box(b, m, -4.4, 3.5, -1.6, 3, 5.0, 1.6, white);
  for (const zz of [-2.13, 2.13]) for (let k = 0; k < 8; k++) box(b, m, -5.4 + k * 1.25, 2.0, zz - 0.04, -4.7 + k * 1.25, 2.8, zz + 0.04, lam("millWin", () => ({ color: "#39455e" })));
  for (const zz of [-2.7, 2.7]) b.add(new THREE.CylinderGeometry(1.7, 1.7, 0.9, 18).rotateX(Math.PI / 2).translate(-0.8, 1.5, zz), lam("paddleBox", () => ({ color: "#c8543e" })), m);
  b.add(new THREE.CylinderGeometry(0.4, 0.45, 4, 12).translate(0.6, 6.4, 0), lam("funnel", () => ({ color: "#2b2730" })), m);
};

// ---------------- the river and the two cities ----------------
const spire = (b: Batch, x: number, z: number, h: number) => {
  if (inTheWay(x - 4, x + 4, D0, D0 + h * 1.6, z - 4, z + 4)) return;
  b.add(boxGeo(V(x - 2.6, D0, z - 2.6), V(x + 2.6, D0 + h, z + 2.6), 4), lam("churchStone", () => ({ map: stoneHD("churchHD", ["#b59a86", "#a88c78", "#c0a692", "#9c806c"]) })));
  b.add(new THREE.ConeGeometry(3.3, h * 0.85, 4).rotateY(Math.PI / 4).translate(x, D0 + h * 1.42, z), slateM());
};
export const buildHarbour = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), r = rng(1883), flat = (v: number) => () => v, I = new THREE.Matrix4();
  ribbon(root, X0, X1, 5, flat(-HW), flat(HW), WY, waterMat(), 1, 14);
  for (const [a, c] of [[-900, X0], [X1, 900]]) ribbon(root, a, c, 30, flat(-300), flat(300), WY - 0.05, waterMat(), 1, 4);
  for (const s of [-1, 1]) {
    wallStrip(root, X0, X1, 4, flat(s * HW), WY - 0.7, D0 + 0.04, canalWall());
    ribbon(root, X0, X1, 4, flat(s < 0 ? -HW - 0.7 : HW), flat(s < 0 ? -HW : HW + 0.7), D0 + 0.05, coping(), 2.4);
    ribbon(root, X0, X1, 6, flat(s < 0 ? -HW - 9 : HW + 0.7), flat(s < 0 ? -HW - 0.7 : HW + 9), D0 + 0.01, cobbleM(), 3);
  }
  const patch = (x: number, z: number) => 0.8 + 0.4 * fbm(x * 0.06, z * 0.06);
  const street = lam("streets", () => ({ map: dirtTex(), color: "#dccbb4", vertexColors: true, side: THREE.DoubleSide }));
  ribbon(root, X0, X1, 6, flat(-340), flat(-HW - 9), D0, street, 6, 30, patch); ribbon(root, X0, X1, 6, flat(HW + 9), flat(340), D0, street, 6, 30, patch);
  // brick blocks, row behind row
  const HS = [7, 8.5, 10, 7.8, 9.2, 11, 8, 12];
  for (const s of [-1, 1]) for (let j = 0; j < 7; j++) for (let x = -165; x <= 165; x += 10.4) {
    const xx = x + (j % 2) * 4.6 + (r() - 0.5) * 1.6, z = s * (HW + 15 + j * 12.5), si = Math.floor(r() * 8), k = r(), u = r(), v = r();
    if (Math.abs(xx) < 14 || k < 0.07) continue;
    if (k < 0.2) { mill(b, xx, z, 9.6, 10 + Math.floor(u * 4) * 1.9, 9, v < 0.35, -s); continue; }
    house(b, xx, z, s > 0 ? Math.PI : 0, 9, 8, HS[si], si);
  }
  for (const [x, z, h] of [[-46, -106, 24], [62, -128, 28], [38, 112, 22], [-70, 128, 26], [112, 104, 20]] as const) spire(b, x, z, h);
  // piers with sheds, clutter and lamps on the quays
  for (const [x, s] of [[-58, -1], [-96, -1], [52, -1], [96, -1], [-44, 1], [-88, 1], [74, 1], [118, 1]] as const) {
    const za = s > 0 ? HW - 22 : -HW, zb = za + 22;
    if (inTheWay(x - 4, x + 4, WY, 6, za, zb, true)) continue;
    b.add(boxGeo(V(x - 4, D0 - 0.5, za), V(x + 4, D0 + 0.02, zb), 3), wood());
    for (let k = 0; k < 5; k++) for (const e of [-3.8, 3.8]) b.add(new THREE.CylinderGeometry(0.22, 0.22, 2.6, 7).translate(x + e, D0 - 0.9, s * (HW - 2 - k * 4.6)), woodD());
    b.add(boxGeo(V(x - 3, D0, za + 5), V(x + 3, D0 + 3.4, zb - 5), 3), lam("shed", () => ({ map: rep(planksHD(), 1, 1), color: "#b5634a" })));
    for (const e of [-1, 1]) b.add(e > 0 ? quad(V(x + 3.4, D0 + 3.2, zb - 4.6), V(x + 3.4, D0 + 3.2, za + 4.6), V(x, D0 + 5, za + 4.6), V(x, D0 + 5, zb - 4.6)) : quad(V(x - 3.4, D0 + 3.2, za + 4.6), V(x - 3.4, D0 + 3.2, zb - 4.6), V(x, D0 + 5, zb - 4.6), V(x, D0 + 5, za + 4.6)), lam("shedRoof", () => ({ color: "#5a6078", side: THREE.DoubleSide })));
  }
  for (const [x, s] of [[16, 1], [19, 1], [33, 1], [-20, 1], [-17, -1], [22, -1]] as const) { barrel(b, I, x, s * (HW + 1.6), D0); barrel(b, I, x + 0.7, s * (HW + 1.9), D0, 0.92); crate(b, I, x + 1.7, s * (HW + 1.9), D0, 0.8, 0.3); }
  for (const s of [-1, 1]) for (let x = -120; x <= 120; x += 16) { const z = s * (HW + 1.2); if (Math.abs(x) > 11 && !inTheWay(x - 0.4, x + 0.4, D0, D0 + 4, z - 0.4, z + 0.4)) streetLamp(b, I, x, D0, z); }
  for (const [x, z, yaw, s, c] of [[-34, 18, 0.3, 1.0, "#3b3f52"], [44, -28, 2.8, 1.1, "#6a3a30"], [-74, -30, 0.1, 1.2, "#2f4a3a"], [92, 22, 3.3, 1.2, "#3b3f52"], [-128, 26, 0.4, 1.3, "#6a3a30"], [150, -16, 2.9, 1.3, "#2f4a3a"]] as const) schooner(b, x, z, yaw, s, c);
  ferry(b, 26, 34, 2.7, 0.95); ferry(b, -54, 2, 0.2, 1.1); ferry(b, 118, 46, 3.0, 1.1);
  for (let i = 0; i < 60; i++) { const x = -140 + r() * 280, s = r() < 0.5 ? -1 : 1, d = r(), h = r(), y = r(); if (Math.abs(x) > 13) prop(b, kit, ["tree_oak", "tree_fat", "tree_default"][i % 3], x, D0, s * (HW + 8 + d * 1.2), 4 + h * 2.5, y * 6); }
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, TAU, 0, Math.PI / 2), hm = [lam("hillA", () => ({ color: "#86a878" })), lam("hillB", () => ({ color: "#789c74" })), lam("hillC", () => ({ color: "#96b486" }))];
  ([[-560, 330, 260, 40, 140], [-620, -260, 240, 46, 170], [560, 300, 260, 42, 150], [620, -260, 250, 48, 150], [0, 520, 340, 40, 150], [0, -520, 340, 42, 150], [880, 20, 160, 36, 220], [-880, 20, 160, 36, 220]] as const).forEach(([x, z, sx, sy, sz], i) =>
    b.add(hill, hm[i % 3], new THREE.Matrix4().compose(V(x, WY - 0.5, z), new THREE.Quaternion(), V(sx, sy, sz))));
  b.build(root, true);
};
