// The sets of "Why 21 Elephants Crossed the Brooklyn Bridge": the bridge over the East River (bridgeset.ts), the bridge
// stairs, Barnum's circus ground and the rig that hangs Jumbo from a cable's wires, the bridge office, Roebling's room
// with a model on the table, the wire yard, and the cable cut open. Things that move or change are in hero.ts.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, Kit, Ray, setSight, prop, house } from "../../engine/build";
import { ctex, rng, planksHD, rep, grassHD, stoneHD } from "../../engine/paint";
import { Pen } from "../../engine/toon";
import { D0, WY, DY, TOP, CX, STAIR, CIRCUS, OFFICE, STUDY, YARD, CUT, RIG, PropPose, V3 } from "./pstory";
import { TAU, at, box, wood, woodD, iron, barrel, crate, cobbleM, dirtTex, shell, books, mill } from "./setlib";
import { buildBridge, buildHarbour, tower, granite, cope, steelRed, cableM, stayM, deckM, rod, tube, flag, streetLamp } from "./bridgeset";
import { Hero, rollGeo, wireGood, wireBad } from "./hero";
export { WU } from "./setlib";

type P2 = [number, number];
const brass = () => lam("brass", () => ({ color: "#d9a441" }));
const ground = (root: THREE.Object3D, o: V3, mat: THREE.Material, tile: number, w = 700) => {
  const g = new THREE.PlaneGeometry(w, w).rotateX(-Math.PI / 2), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w / tile), uv.getY(i) * (w / tile));
  const m = new THREE.Mesh(g, mat); m.position.set(o[0], o[1] - 0.01, o[2]); m.receiveShadow = true; root.add(m);
};
const PICK = ["tree_oak", "tree_fat", "tree_default", "tree_cone"];

// ---------------- the stairs of the bridge ----------------
const buildStair = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(STAIR), r = rng(6), tread = lam("stairStone", () => ({ map: stoneHD("stairHD", ["#dccfbc", "#d2c4b0", "#e4d9c8", "#cabba6"], "#a39480") }));
  ground(root, STAIR, cobbleM(), 3);
  for (let i = 0; i < 10; i++) b.add(boxGeo(V(-4, 0, 3.78 - 0.42 * (i + 1)), V(4, 0.2 * (i + 1), 3.78 - 0.42 * i), 2.4), tread, m);
  b.add(boxGeo(V(-4, 0, -60), V(4, 1.98, -0.42), 4), granite(), m);
  const d = new THREE.PlaneGeometry(8, 60).rotateX(-Math.PI / 2).translate(0, 2.0, -30.4), uv = d.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 22);
  b.add(d, deckM(), m);
  for (const s of [-1, 1]) {
    b.add(boxGeo(V(s * 4.35 - 0.4, 0, -0.42), V(s * 4.35 + 0.4, 3.0, 4.3), 2.4), granite(), m);
    b.add(boxGeo(V(s * 4.35 - 0.5, 3.0, -0.5), V(s * 4.35 + 0.5, 3.18, 4.4), 2), cope(), m);
    b.add(boxGeo(V(s * 4.0 - 0.07, 3.0, -50), V(s * 4.0 + 0.07, 3.14, -0.4)), steelRed(), m);
    for (let z = -50; z < -0.5; z += 2.2) rod(b, [s * 4, 2, z], [s * 4, 3.1, z], 0.05, steelRed(), m);
    streetLamp(b, m, s * 4.35, 3.18, 3.8, 2.0);
    // the cables swoop down from the tower to the head of the stairs
    const topY = 2 + TOP - DY + 0.3, cab = (u: number): V3 => [s * (CX - 2.2 * u), topY + (3.3 - topY) * (1 - (1 - u) ** 1.7), -31 + 29.6 * u];
    tube(b, Array.from({ length: 12 }, (_, i) => cab(i / 11)), 0.24, cableM(), m);
    for (let i = 2; i < 17; i++) { const c = cab(i / 18); rod(b, c, [s * 4, 2, c[2]], 0.035, stayM(), m); }
  }
  tower(b, at([STAIR[0], STAIR[1] + 2.0 - DY, STAIR[2] - 31]));
  for (const [x, z, yaw, si, h] of [[-13, -6, 0.5, 1, 9], [13.5, -7, -0.5, 4, 10], [-15, -18, 0.3, 6, 10], [16, -19, -0.3, 2, 9], [-24, -10, 0.4, 3, 8], [25, -12, -0.4, 0, 9], [-17, -32, 0, 5, 12], [18, -33, 0, 7, 11], [-28, -30, 0, 0, 10], [29, -31, 0, 1, 10]] as const) house(b, STAIR[0] + x, STAIR[2] + z, yaw, 9, 8, h, si, STAIR[1]);
  for (let i = 0; i < 26; i++) prop(b, kit, PICK[i % 3], STAIR[0] + (i % 2 ? 1 : -1) * (12 + r() * 40), STAIR[1], STAIR[2] - 42 - r() * 50, 6 + r() * 5, r() * 6);
  b.build(root, true);
};

// ---------------- Barnum's circus ground ----------------
const stripes = () => ctex("tentStripes", 1024, 256, (g) => {
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#f6ead2" : "#c9403c"; g.fillRect(i * 64, 0, 64, 256); }
  g.fillStyle = "rgba(90,40,40,0.16)"; for (let i = 0; i < 32; i++) g.fillRect(i * 32 + 28, 0, 5, 256);
});
const bigTop = (root: THREE.Object3D, b: Batch, o: V3, R: number, h: number) => {
  const m = at(o), cloth = lam("tentCloth", () => ({ map: stripes(), side: THREE.DoubleSide }));
  b.add(new THREE.CylinderGeometry(R, R, h * 0.36, 48, 1, true).translate(0, h * 0.18, 0), cloth, m);
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector2((R + 0.5) * (1 - u) + 0.15, h * 0.35 + h * 0.65 * u ** 1.5)); }
  b.add(new THREE.LatheGeometry(pts, 48), cloth, m);
  b.add(new THREE.TorusGeometry(R + 0.42, 0.14, 6, 48).rotateX(Math.PI / 2).translate(0, h * 0.35, 0), brass(), m);
  b.add(boxGeo(V(-1.6, 0, R - 0.5), V(1.6, 3.2, R + 0.06)), lam("tentDoor", () => ({ color: "#3a2230" })), m);
  flag(root, b, [o[0], o[1] + h - 0.1, o[2]], 2.6, 2.4);
};
const drumStand = (b: Batch, m: THREE.Matrix4, x: number, z: number, s = 1) => {
  b.add(new THREE.CylinderGeometry(0.62 * s, 0.8 * s, 0.6 * s, 20).translate(x, 0.3 * s, z), lam("drumBlue", () => ({ color: "#2f62a8" })), m);
  for (const [y, r0] of [[0.05, 0.82], [0.57, 0.66]] as const) b.add(new THREE.CylinderGeometry(r0 * s, r0 * s, 0.09 * s, 20).translate(x, y * s, z), brass(), m);
  for (let k = 0; k < 8; k++) b.add(new THREE.SphereGeometry(0.07 * s, 8, 6).translate(x + 0.72 * s * Math.cos((k * TAU) / 8), 0.31 * s, z + 0.72 * s * Math.sin((k * TAU) / 8)), lam("drumStud", () => ({ color: "#f6ead2" })), m);
};
const pennant = (x: number, y: number, z: number, s: number) => quad(V(x - s / 2, y, z), V(x, y - s, z), V(x + s / 2, y, z), V(x, y + 0.001, z));
const buildCircus = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), r = rng(21), m = at(CIRCUS), o = CIRCUS;
  ground(root, o, lam("circusGrass", () => ({ map: grassHD(), color: "#c2c98e" })), 7);
  bigTop(root, b, [o[0] - 2, o[1], o[2] - 20], 9, 12); bigTop(root, b, [o[0] + 19, o[1], o[2] - 27], 6, 9); bigTop(root, b, [o[0] - 21, o[1], o[2] - 25], 6, 8.4);
  drumStand(b, m, -2.9, -1.6); drumStand(b, m, 5.4, -4.4, 1.2);
  for (const s of [-1, 1]) for (let k = 0; k < 7; k++) {
    const x = s * (4.6 + k * 2.4), z = -8 - k * 0.4;
    rod(b, [x, 0, z], [x, 3.6, z], 0.07, woodD(), m);
    if (k < 6) for (let j = 0; j < 5; j++) b.add(pennant(x + s * (0.25 + j * 0.45), 3.5 - 0.35 * Math.sin((Math.PI * (j + 0.5)) / 5), z - 0.03 * j, 0.36), lam("pennant" + (j % 3), () => ({ color: ["#c9403c", "#e8b43a", "#2f62a8"][j % 3], side: THREE.DoubleSide })), m);
  }
  for (let i = 0; i < 60; i++) { const x = -60 + r() * 130, z = -38 - r() * 60; prop(b, kit, PICK[i % 4], o[0] + x, o[1], o[2] + z, 5 + r() * 6, r() * 6); }
  // the rig: a short length of giant cable on two posts, its wires down to a platform
  const R = at(RIG);
  b.add(new THREE.CylinderGeometry(0.55, 0.55, 8.6, 20).rotateZ(Math.PI / 2).translate(0, 8.0, 0), cableM(), R);
  for (const s of [-1, 1]) { b.add(boxGeo(V(s * 4.1 - 0.4, 0, -0.5), V(s * 4.1 + 0.4, 8.9, 0.5), 3), granite(), R); b.add(boxGeo(V(s * 4.1 - 0.6, 8.9, -0.7), V(s * 4.1 + 0.6, 9.3, 0.7), 3), cope(), R); }
  b.add(boxGeo(V(-2.7, 1.1, -1.0), V(2.7, 1.4, 1.0), 2, true), wood(), R);
  for (let k = 0; k < 27; k++) for (const zz of [-0.92, 0.92]) if (zz < 0 || Math.abs(k - 13) > 9) rod(b, [-2.6 + k * 0.2, 7.7, zz * 0.4], [-2.6 + k * 0.2, 1.4, zz], 0.014, lam("rigWire", () => ({ color: "#dfe6ee" })), R, 4);
  bigTop(root, b, [RIG[0] - 9, RIG[1], RIG[2] - 24], 8, 11);
  b.build(root, true);
};

// ---------------- the bridge office and Roebling's room ----------------
const bridgeArt = (key: string, sky: string) => ctex(key, 640, 440, (g) => {
  const p = new Pen(g), gr = g.createLinearGradient(0, 0, 0, 300);
  gr.addColorStop(0, sky); gr.addColorStop(1, "#e2e6e0"); g.fillStyle = gr; g.fillRect(0, 0, 640, 440);
  g.fillStyle = "#b9836a"; for (let i = 0; i < 22; i++) g.fillRect(i * 30, 262 - ((i * 37) % 34), 26, 80);
  g.fillStyle = "#3f7c88"; g.fillRect(0, 306, 640, 134);
  for (const x of [170, 470]) { p.poly([[x - 34, 70], [x + 34, 70], [x + 38, 352], [x - 38, 352]], "#d2c2ac", 6); for (const c of [-15, 15]) p.poly([[x + c - 9, 250], [x + c - 9, 150], [x + c, 122], [x + c + 9, 150], [x + c + 9, 250]], "#9cc0da", 4); }
  const ch: P2[] = []; for (let i = 0; i <= 30; i++) { const u = i / 30; ch.push([170 + 300 * u, 228 - 160 * (2 * u - 1) ** 2]); }
  for (let i = 2; i < 30; i += 2) p.line([ch[i], [ch[i][0], 250]], "#4a4e5a", 3, false);
  p.line(ch, "#241726", 8, false); p.line([[0, 238], [170, 68]], "#241726", 8, false); p.line([[640, 238], [470, 68]], "#241726", 8, false);
  p.poly([[-10, 246], [650, 246], [650, 262], [-10, 262]], "#9a5540", 5);
});
const framed = (root: THREE.Object3D, b: Batch, o: V3, x: number, y: number, w: number, h: number, tex: THREE.Texture, key: string) => {
  box(b, at(o), x - w / 2 - 0.09, y - h / 2 - 0.09, -3.39, x + w / 2 + 0.09, y + h / 2 + 0.09, -3.31, brass());
  const q2 = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam(key, () => ({ map: tex }))); q2.position.set(o[0] + x, o[1] + y, o[2] - 3.29); root.add(q2);
};
const desk = (b: Batch, m: THREE.Matrix4, x0: number, x1: number, z0: number, z1: number, h = 0.9) => {
  box(b, m, x0, h - 0.09, z0, x1, h, z1, woodD());
  box(b, m, x0 + 0.08, 0, z0 + 0.08, x1 - 0.08, h - 0.09, z1 - 0.08, lam("deskPanel", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#7a4a34" })));
};
const buildRooms = (root: THREE.Object3D) => {
  const b = new Batch(), paperM = lam("plans", () => ({ color: "#f2e8cc" }));
  let m = shell(root, b, OFFICE, "officePaper", "#5f7f86", "#8a5a3a");
  framed(root, b, OFFICE, -1.4, 2.75, 1.9, 1.3, bridgeArt("officeArt", "#8fb4d8"), "officeArtM");
  desk(b, m, -2.3, 0.9, -1.0, -0.2);
  for (const [x, z] of [[-1.7, -0.6], [-0.6, -0.65], [0.3, -0.5]] as const) box(b, m, x, 0.9, z, x + 0.36, 0.92, z + 0.26, paperM);
  b.add(new THREE.CylinderGeometry(0.05, 0.07, 0.1, 10).translate(0.02, 0.95, -0.35), brass(), m);
  books(b, m, -3.8, -2.9, 1.7, -3.22, 11); books(b, m, -3.8, -2.9, 2.3, -3.22, 12);
  m = shell(root, b, STUDY, "roeblingPaper", "#8a6f52", "#7c5236", bridgeArt("windowBridge", "#7fb0de"));
  books(b, m, -3.8, -2.6, 1.7, -3.22, 14); books(b, m, -3.8, -2.6, 2.3, -3.22, 16);
  framed(root, b, STUDY, -1.4, 2.65, 1.1, 0.8, bridgeArt("planArt", "#e8d8b4"), "planArtM");
  desk(b, m, -0.55, 1.95, -1.75, -0.75);
  // the model on the table: two little towers and a deck (its cables are hero.ts)
  for (const x of [-0.2, 1.6]) { box(b, m, x - 0.1, 0.9, -1.45, x + 0.1, 1.72, -1.05, granite(), 1.2); box(b, m, x - 0.13, 1.72, -1.48, x + 0.13, 1.78, -1.02, cope(), 1); }
  box(b, m, -0.5, 1.12, -1.42, 1.9, 1.18, -1.08, wood());
  b.build(root, false);
};

// ---------------- the wire yard ----------------
const buildYard = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), r = rng(80), m = at(YARD), o = YARD;
  ground(root, o, lam("yardDirt", () => ({ map: dirtTex(), color: "#e2d2ba" })), 6);
  for (const [x, w, h] of [[-9, 24, 8], [15, 20, 10], [37, 22, 8]] as const) mill(b, o[0] + x, o[2] - 12, w, h, 9, x > 0, 1);
  for (let i = 0; i < 10; i++) house(b, o[0] - 50 + i * 13, o[2] - 34, 0, 9, 8, [8, 10, 9, 12][i % 4], i, o[1]);
  // stacks of good rolls, the cart, and a heap of rusty rolls round the back
  const pile = (x: number, z: number, n: number, mat: THREE.Material, y = 0) => { for (let k = 0; k < n; k++) for (const g of rollGeo(1)) b.add(g.translate(x + 0.05 * ((k * 7) % 3), y + k * 0.38, z), mat, m); };
  for (const [x, z, n] of [[-2.6, -1.6, 4], [-3.7, -1.3, 3], [-3.1, -2.7, 5], [4.2, -3.0, 4], [5.2, -2.6, 3]] as const) pile(x, z, n, wireGood());
  for (const [x, z, n] of [[-1.5, -3.0, 3], [-0.6, -3.5, 4], [0.5, -3.6, 2]] as const) pile(x, z, n, wireBad());
  box(b, m, 1.0, 0.62, -1.1, 3.4, 0.76, 0.5, wood(), 2);
  for (const z of [-1.2, 0.6]) for (const x of [1.5, 2.9]) {
    b.add(new THREE.TorusGeometry(0.42, 0.07, 8, 24).translate(x, 0.49, z), woodD(), m);
    for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.84, 5).rotateZ((k * Math.PI) / 4).translate(x, 0.49, z), woodD(), m);
  }
  rod(b, [1.0, 0.7, -0.8], [-0.3, 0.35, -0.7], 0.05, woodD(), m); rod(b, [1.0, 0.7, 0.2], [-0.3, 0.35, 0.1], 0.05, woodD(), m);
  pile(2.75, -0.3, 2, wireGood(), 0.76);
  // the rack: 8 x 10 pegs (its rolls are hero.ts) and the testing bench
  box(b, m, 22.4, 0, -1.75, 27.6, 6.3, -1.55, lam("rackWood", () => ({ map: rep(planksHD(), 1, 1), color: "#8f6a4c" })), 3);
  for (const x of [22.4, 27.4]) box(b, m, x, 0, -1.7, x + 0.22, 6.5, -1.3, woodD());
  box(b, m, 22.3, 6.4, -1.8, 27.7, 6.62, -1.25, woodD());
  desk(b, m, 24.2, 26.2, 1.0, 1.7, 0.85);
  for (const x of [24.6, 25.8]) b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 8).translate(x, 1.1, 1.35), iron(), m);
  rod(b, [24.6, 1.3, 1.35], [25.8, 1.3, 1.35], 0.02, wireGood(), m);
  barrel(b, m, 28.2, -1.2); barrel(b, m, 21.6, -0.9); crate(b, m, 21.5, 0.4, 0, 0.7, 0.3);
  for (let i = 0; i < 14; i++) prop(b, kit, PICK[i % 3], o[0] - 40 + r() * 100, o[1], o[2] - 24 - r() * 5, 6 + r() * 3, r() * 6);
  b.build(root, true);
};

// ---------------- the cable cut open (its wires are hero.ts) ----------------
const buildCut = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(CUT);
  b.add(new THREE.CylinderGeometry(2.24, 2.24, 70, 40, 1, true).rotateX(Math.PI / 2).translate(0, 0, -36.4), cableM(), m);
  for (let z = -1.5; z > -30; z -= 0.42) b.add(new THREE.TorusGeometry(2.24, 0.06, 5, 40).translate(0, 0, z), lam("wrapWire", () => ({ color: "#bdb6a8" })), m);
  b.add(new THREE.TorusGeometry(2.24, 0.17, 8, 44).translate(0, 0, -1.35), lam("cableBand", () => ({ color: "#6d7382" })), m);
  b.add(new THREE.CircleGeometry(2.2, 40).translate(0, 0, -1.4), lam("bundleDark", () => ({ color: "#3a3f4c" })), m);
  tower(b, at([CUT[0], CUT[1] - TOP - 4.5, CUT[2] - 62]));
  b.build(root, true);
};

// ---------------- foreground framing props (story.ts FOREGROUND) ----------------
export const fgProp = (name: string, s: number): THREE.Object3D | null => {
  const b = new Batch(), I = new THREE.Matrix4(), g = new THREE.Group();
  if (name === "barrels") { barrel(b, I, 0, 0); barrel(b, I, 0.66, 0.18, 0, 0.92); crate(b, I, -0.3, 0.7, 0, 0.62, 0.3); }
  else if (name === "post") { b.add(new THREE.CylinderGeometry(0.12, 0.15, 1.1, 10).translate(0, 0.55, 0), woodD(), I); for (const y of [0.7, 0.8, 0.9]) b.add(new THREE.TorusGeometry(0.15, 0.04, 6, 14).rotateX(Math.PI / 2).translate(0, y, 0), lam("coil", () => ({ color: "#c9a46a" })), I); }
  else if (name === "crates") { crate(b, I, 0, 0, 0, 0.7, 0.2); crate(b, I, 0.3, 0.05, 0.7, 0.5, 0.9); }
  else if (name === "drum") drumStand(b, I, 0, 0, 1);
  else if (name === "lamp") streetLamp(b, I, 0, 0, 0, 2.6);
  else if (name === "reel") { for (let k = 0; k < 3; k++) for (const q of rollGeo(1)) b.add(q.translate(0.04 * k, k * 0.38, 0), wireBad(), I); }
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
  buildBridge(root); buildStair(root, kit); buildCircus(root, kit); buildRooms(root); buildYard(root, kit); buildCut(root);
};
/** smoke columns: [top, puffs] (ferry funnels, a chimney) */
export const SMOKE: [V3, number][] = [[[25.6, WY + 7.6, 33.8], 3], [[-53.4, WY + 9, 2], 3], [[YARD[0] + 26.6, D0 + 20.4, YARD[2] - 12], 3]];

// ---------------- posed props ----------------
export class ShortProps {
  group = new THREE.Group();
  hero = new Hero();
  constructor() { this.group.add(this.hero.group); }
  update(id: number, p: PropPose) { this.hero.update(id, p); }
}
