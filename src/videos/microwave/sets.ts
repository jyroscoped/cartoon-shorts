// The sets of "A Pocketful of Radar", our own cartoon versions: the Raytheon lab in 1945 (a brick room with factory
// windows, the magnetron test bench with its horseshoe magnet and glowing tube, test gear, the giant first oven in the
// corner with its water pipes), the factory hall where the tables fill with magnetrons, the factory from outside, Percy's
// study at night (desk, books, oil lamp), and a kitchen in 1967 with the first countertop oven.
// Posed per frame (story.ts propPose): the magnetron's glow, the hall's rows of tubes, the kitchen oven's window.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, prop, Kit, Ray, setSight, house } from "./build";
import { ctex, grassHD, rng, planksHD, brick, rep } from "./paint";
import { D0, LAB, FAC, STUDY, EXT, KITCHEN, BENCH_Y, MAG, RANGE, COUNTER_Y, KIT_MW, DESK_Y, PropPose, V3 } from "./story";

const TAU = Math.PI * 2;
// ---------------- textures ----------------
const wallpaper = (key: string, base: string, stripe: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = stripe; g.fillRect(x + 22, 0, 20, 512); }
  for (let y = 0; y < 512; y += 64) for (let x = 0; x < 512; x += 64) { g.fillStyle = "rgba(255,240,200,0.18)"; g.beginPath(); g.arc(x + 10, y + 32, 5, 0, TAU); g.fill(); }
  for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)"; g.fillRect(r() * 512, r() * 512, 6, 4); }
});
const clapboard = (key: string, base: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) { g.fillStyle = "rgba(20,20,40,0.32)"; g.fillRect(0, y + 28, 512, 4); g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(0, y, 512, 4); }
  for (let i = 0; i < 200; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"; g.fillRect(r() * 512, r() * 512, 30, 3); }
});
const nightView = () => ctex("nightView", 1024, 612, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 612);
  sky.addColorStop(0, "#0a1230"); sky.addColorStop(0.7, "#1d2f60"); sky.addColorStop(1, "#2e4470");
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 612);
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(230,236,255,${0.4 + 0.6 * r()})`; g.fillRect(r() * 1024, r() * 360, 2, 2); }
  // rooftops across the street
  g.fillStyle = "#121a30";
  let x = -20;
  while (x < 1024) { const w = 150 + r() * 90, h = 120 + r() * 70; g.beginPath(); g.moveTo(x, 612); g.lineTo(x, 612 - h); g.lineTo(x + w / 2, 612 - h - 70); g.lineTo(x + w, 612 - h); g.lineTo(x + w, 612); g.fill();
    for (let k = 0; k < 2; k++) if (r() < 0.7) { g.fillStyle = "#ffcf80"; g.fillRect(x + 25 + k * (w / 2), 612 - h + 30, 22, 30); g.fillStyle = "#121a30"; }
    x += w + 6; }
});

/** a 1960s kitchen floor: cream and red checks */
const checks = () => ctex("checks", 512, 512, (g) => {
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#f1e8d2" : "#c8564a"; g.fillRect(x * 64, y * 64, 64, 64); }
});
/** an oscilloscope face: a green trace on black */
const scope = () => ctex("scope", 256, 192, (g) => {
  g.fillStyle = "#0c1a12"; g.fillRect(0, 0, 256, 192);
  g.strokeStyle = "#1f4a2a"; g.lineWidth = 2; for (let x = 32; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 192); g.stroke(); }
  g.strokeStyle = "#6af08a"; g.lineWidth = 6; g.beginPath(); for (let x = 0; x <= 256; x += 4) { const y = 96 - 50 * Math.sin(x * 0.07); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
});
/** a dial face */
const dial = () => ctex("dial", 128, 128, (g) => {
  g.fillStyle = "#f4ecd8"; g.beginPath(); g.arc(64, 64, 60, 0, TAU); g.fill();
  g.strokeStyle = "#2b2730"; g.lineWidth = 4; for (let k = 0; k < 9; k++) { const a = Math.PI * (0.8 + 1.4 * k / 8); g.beginPath(); g.moveTo(64 + 44 * Math.cos(a), 64 + 44 * Math.sin(a)); g.lineTo(64 + 54 * Math.cos(a), 64 + 54 * Math.sin(a)); g.stroke(); }
  g.strokeStyle = "#c0353a"; g.lineWidth = 5; g.beginPath(); g.moveTo(64, 64); g.lineTo(100, 34); g.stroke();
});

// ---------------- materials ----------------
const glow = (key: string, col: string, k: number) => {
  const c = new THREE.Color(col).multiplyScalar(k);
  return lam("glow" + key, () => ({ color: "#000000", emissive: c }));
};
const wood = () => lam("deskWood", () => ({ color: "#8a5a36" }));
const woodD = () => lam("deskWoodD", () => ({ color: "#5a3a22" }));
const brass = () => lam("brass", () => ({ color: "#d9a441" }));
export const iron = () => lam("iron", () => ({ color: "#3a3f4a" }));
const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y: number) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const at = (o: V3) => new THREE.Matrix4().setPosition(o[0], o[1], o[2]);

// ---------------- a telegraph office ----------------
/** the room (camera side open at z < -3.6), the desk and its instruments, the outside shell; window wall at z 2.4..2.6 */
const office = (root: THREE.Object3D, o: V3, v: number) => {
  const b = new Batch(), m = at(o);
  const paper = lam("wallpaper" + v, () => ({ map: rep(wallpaper("wp" + v, v ? "#5f8a6a" : "#b8704a", v ? "#567d60" : "#a8643f"), 2, 1) }));
  const wains = lam("wainscot", () => ({ color: "#6b4428" }));
  const floor = lam("officeFloor", () => ({ map: rep(planksHD(), 1.5, 1.5) }));
  const ceil = lam("ceiling", () => ({ color: "#d8c8a8" }));
  const outer = lam("clap" + v, () => ({ map: rep(clapboard("clap" + v, v ? "#d8c49a" : "#e2d6bc"), 2, 1) }));
  const trim = lam("officeTrim", () => ({ color: "#f1e8d2" }));
  // floor + ceiling
  b.add(boxGeo(V(-2.8, -0.1, -3.8), V(2.8, 0, 2.6)), floor, m);
  b.add(quad(V(-2.8, 3.2, 2.6), V(2.8, 3.2, 2.6), V(2.8, 3.2, -3.8), V(-2.8, 3.2, -3.8)), ceil, m);
  // inside faces: side walls, back wall, the window wall round a 2.6 x 1.5 m window
  const inside = (x0: number, x1: number, y0: number, y1: number) => {
    b.add(quad(V(x1, y0, 2.4), V(x0, y0, 2.4), V(x0, y1, 2.4), V(x1, y1, 2.4), (x1 - x0) / 2.5, (y1 - y0) / 3.2), y1 <= 0.95 ? wains : paper, m);
  };
  inside(-2.6, -1.3, 0.95, 3.2); inside(1.3, 2.6, 0.95, 3.2); inside(-1.3, 1.3, 2.5, 3.2); inside(-2.6, 2.6, 0, 0.95);
  for (const s of [-1, 1]) {
    const x = s * 2.6;
    b.add(s < 0 ? quad(V(x, 0.95, -3.8), V(x, 0.95, 2.4), V(x, 3.2, 2.4), V(x, 3.2, -3.8), 2.5, 1) : quad(V(x, 0.95, 2.4), V(x, 0.95, -3.8), V(x, 3.2, -3.8), V(x, 3.2, 2.4), 2.5, 1), paper, m);
    b.add(s < 0 ? quad(V(x, 0, -3.8), V(x, 0, 2.4), V(x, 0.95, 2.4), V(x, 0.95, -3.8)) : quad(V(x, 0, 2.4), V(x, 0, -3.8), V(x, 0.95, -3.8), V(x, 0.95, 2.4)), wains, m);
    b.add(boxGeo(V(s < 0 ? -2.62 : 2.52, 0.92, -3.8), V(s < 0 ? -2.52 : 2.62, 1.0, 2.4)), trim, m); // chair rail
  }
  // window: frame, muntins, sill
  for (const [x0, x1, y0, y1] of [[-1.38, -1.3, 0.95, 2.58], [1.3, 1.38, 0.95, 2.58], [-1.38, 1.38, 2.5, 2.58], [-1.45, 1.45, 0.9, 0.98], [-0.03, 0.03, 0.98, 2.5], [-1.3, 1.3, 1.72, 1.77]] as const)
    b.add(boxGeo(V(x0, y0, 2.36), V(x1, y1, 2.62)), trim, m);
  // the night outside as seen through the window (faces into the room only): sky, stars, rooftops
  b.add(quad(V(1.3, 0.95, 2.47), V(-1.3, 0.95, 2.47), V(-1.3, 2.5, 2.47), V(1.3, 2.5, 2.47)), lam("nightView", () => ({ color: "#000000", emissive: new THREE.Color(1, 1, 1), emissiveMap: nightView() })), m);
  // outside shell: front facade (+z) round the window, side walls, back, a gable roof
  const front = (x0: number, x1: number, y0: number, y1: number) => b.add(quad(V(x0, y0, 2.62), V(x1, y0, 2.62), V(x1, y1, 2.62), V(x0, y1, 2.62), (x1 - x0) / 2.5, (y1 - y0) / 2.5), outer, m);
  front(-2.8, -1.3, 0, 3.6); front(1.3, 2.8, 0, 3.6); front(-1.3, 1.3, 2.5, 3.6); front(-1.3, 1.3, 0, 0.95);
  for (const s of [-1, 1]) b.add(boxGeo(V(s < 0 ? -2.8 : 2.6, 0, -3.8), V(s < 0 ? -2.6 : 2.8, 3.6, 2.62), 2), outer, m);
  b.add(boxGeo(V(-2.8, 0, -4.0), V(2.8, 3.6, -3.8), 2), outer, m);
  const roofM = lam("officeRoof", () => ({ color: "#4a4f60", side: THREE.DoubleSide }));
  for (const s of [-1, 1]) b.add(s < 0 ? quad(V(-3.1, 3.6, 2.9), V(-3.1, 3.6, -4.3), V(0, 5.0, -4.3), V(0, 5.0, 2.9)) : quad(V(3.1, 3.6, -4.3), V(3.1, 3.6, 2.9), V(0, 5.0, 2.9), V(0, 5.0, -4.3)), roofM, m);
  b.add(boxGeo(V(-2.8, 3.6, 2.6), V(2.8, 3.75, 2.75)), trim, m);
  // a sign board over the door frame (plain, no words) and a door to the right of the window
  b.add(boxGeo(V(-1.6, 2.75, 2.62), V(1.6, 3.35, 2.72)), lam("signBoard", () => ({ color: "#2f4a6a" })), m);
  b.add(boxGeo(V(1.6, 0, 2.6), V(2.5, 2.2, 2.68)), lam("door", () => ({ color: "#5a3a22" })), m);
  // the desk: top, front panel (toward the room), sides; a chair behind it
  b.add(boxGeo(V(-1.1, DESK_Y - 0.05, 0.15), V(1.1, DESK_Y, 0.95)), wood(), m);
  b.add(boxGeo(V(-1.08, 0, 0.15), V(1.08, DESK_Y - 0.05, 0.22)), woodD(), m);
  for (const s of [-1, 1]) b.add(boxGeo(V(s * 1.08 - 0.04, 0, 0.15), V(s * 1.08 + 0.04, DESK_Y - 0.05, 0.95)), woodD(), m);
  b.add(boxGeo(V(-0.25, 0.45, 1.25), V(0.35, 0.5, 1.75)), woodD(), m);
  // a stack of books on the desk, one open
  const bk = ["#8a2e26", "#2f4a6a", "#5a6a3a", "#6b4428", "#3a3550"];
  for (let i = 0; i < 5; i++) b.add(boxGeo(V(-0.7 + (i % 2) * 0.03, DESK_Y + i * 0.06, 0.35), V(-0.35 + (i % 2) * 0.03, DESK_Y + 0.055 + i * 0.06, 0.62)), lam("book" + i, () => ({ color: bk[i] })), m);
  b.add(boxGeo(V(-0.15, DESK_Y, 0.4), V(0.35, DESK_Y + 0.02, 0.7)), lam("openBook", () => ({ color: "#f4ecd8" })), m);
  b.add(boxGeo(V(0.09, DESK_Y + 0.02, 0.4), V(0.11, DESK_Y + 0.025, 0.7)), lam("spine", () => ({ color: "#8a6a4a" })), m);
  // oil lamp on the desk (glowing chimney), a wall clock, a shelf with ledgers
  const lampAt: V3 = [0.92, DESK_Y, 0.4];
  b.add(new THREE.CylinderGeometry(0.07, 0.09, 0.12, 14).translate(lampAt[0], DESK_Y + 0.06, lampAt[2]), brass(), m);
  b.add(new THREE.CylinderGeometry(0.04, 0.06, 0.2, 14).translate(lampAt[0], DESK_Y + 0.22, lampAt[2]), glow("lamp", "#ffcf80", 2.2), m);
  b.add(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 24).rotateX(Math.PI / 2).translate(-1.9, 2.4, 2.37), lam("clockFace", () => ({ color: "#f4ecd8" })), m);
  b.add(boxGeo(V(-2.55, 1.5, -1.6), V(-2.25, 1.54, 0.2)), woodD(), m);
  const books = ["#8a2e26", "#2f4a6a", "#5a6a3a", "#6b4428"];
  for (let i = 0; i < 9; i++) b.add(boxGeo(V(-2.53, 1.54, -1.55 + i * 0.18), V(-2.3, 1.82 - (i % 3) * 0.04, -1.42 + i * 0.18)), lam("book" + (i % 4), () => ({ color: books[i % 4] })), m);
  b.build(root, false);
};


// ---------------- the static world ----------------
export const buildSets = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  setSight(rays);
  buildLab(root);
  buildHall(root);
  office(root, STUDY, 1);
  buildExt(root, kit);
  buildKitchen(root, kit);
};

const box = (b: Batch, m: THREE.Matrix4, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), mat, m);

/** the lab: brick walls, factory windows on the back wall, the test bench, test gear, shelves, the giant oven */
const buildLab = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(LAB);
  const brk = lam("labBrick", () => ({ map: rep(brick(), 3, 1.5) }));
  const floor = lam("labFloor", () => ({ map: rep(planksHD(), 3, 3) }));
  const paint = lam("labPaint", () => ({ color: "#d8cdb0" }));
  box(b, m, -6.2, -0.1, -5, 6.2, 0, 6.2, floor);
  box(b, m, -6.2, 4.2, -5, 6.2, 4.4, 6.2, paint);
  // back wall round three tall windows (x -4.6..-2.2, -1.2..1.2, 2.2..4.6; y 1.3..3.6)
  const wins: [number, number][] = [[-4.6, -2.2], [-1.2, 1.2], [2.2, 4.6]];
  const wb = (x0: number, x1: number, y0: number, y1: number) => b.add(quad(V(x1, y0, 6), V(x0, y0, 6), V(x0, y1, 6), V(x1, y1, 6), (x1 - x0) / 3, (y1 - y0) / 3), brk, m);
  wb(-6.2, 6.2, 0, 1.3); wb(-6.2, 6.2, 3.6, 4.2);
  let x = -6.2; for (const [a0, a1] of wins) { wb(x, a0, 1.3, 3.6); x = a1; } wb(x, 6.2, 1.3, 3.6);
  const sky = lam("labSky", () => ({ color: "#000000", emissive: new THREE.Color(0.75, 0.88, 1.05) })), frame = lam("labFrame", () => ({ color: "#3a4a5a" }));
  for (const [a0, a1] of wins) {
    b.add(quad(V(a1, 1.3, 6.15), V(a0, 1.3, 6.15), V(a0, 3.6, 6.15), V(a1, 3.6, 6.15)), sky, m);
    for (let k = 0; k <= 4; k++) box(b, m, a0 + (a1 - a0) * k / 4 - 0.03, 1.3, 5.95, a0 + (a1 - a0) * k / 4 + 0.03, 3.6, 6.05, frame);
    for (let k = 0; k <= 5; k++) box(b, m, a0, 1.3 + 2.3 * k / 5 - 0.03, 5.95, a1, 1.3 + 2.3 * k / 5 + 0.03, 6.05, frame);
    box(b, m, a0 - 0.1, 1.2, 5.75, a1 + 0.1, 1.3, 6.0, paint);
  }
  for (const s of [-1, 1]) b.add(s < 0 ? quad(V(-6.2, 0, -5), V(-6.2, 0, 6), V(-6.2, 4.2, 6), V(-6.2, 4.2, -5), 3.6, 1.4) : quad(V(6.2, 0, 6), V(6.2, 0, -5), V(6.2, 4.2, -5), V(6.2, 4.2, 6), 3.6, 1.4), brk, m);
  // hanging lamps
  const shade = lam("lampShade", () => ({ color: "#2f5a3a" }));
  for (const lx of [-3, 0, 3]) for (const lz of [-1, 3]) {
    b.add(new THREE.CylinderGeometry(0.008, 0.008, 0.9, 6).translate(lx, 3.75, lz), shade, m);
    b.add(new THREE.ConeGeometry(0.3, 0.22, 16, 1, true).translate(lx, 3.2, lz), shade, m);
    b.add(new THREE.SphereGeometry(0.09, 10, 8).translate(lx, 3.12, lz), glow("bulb", "#fff0c0", 2.2), m);
  }
  // the test bench and the magnetron: copper finned body between the poles of a red horseshoe magnet, a horn to -z
  const steel = lam("benchSteel", () => ({ color: "#5a6a7a" })), top = lam("benchTop", () => ({ color: "#3a3f4a" }));
  box(b, m, -1.1, BENCH_Y - 0.06, 1.6, 1.1, BENCH_Y, 2.4, top);
  for (const [bx, bz] of [[-1.05, 1.65], [1.05, 1.65], [-1.05, 2.35], [1.05, 2.35]]) box(b, m, bx - 0.03, 0, bz - 0.03, bx + 0.03, BENCH_Y - 0.06, bz + 0.03, steel);
  const cu = lam("copper", () => ({ color: "#c8743a" })), red = lam("magRed", () => ({ color: "#c0353a" }));
  b.add(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 20).translate(MAG[0], MAG[1] + 0.12, MAG[2]), cu, m);
  for (let k = 0; k < 6; k++) box(b, m, MAG[0] - 0.17, MAG[1] + 0.07 + k * 0.022, MAG[2] - 0.17, MAG[0] + 0.17, MAG[1] + 0.077 + k * 0.022, MAG[2] + 0.17, cu);
  for (const s of [-1, 1]) box(b, m, MAG[0] + s * 0.22 - 0.05, MAG[1], MAG[2] - 0.09, MAG[0] + s * 0.22 + 0.05, MAG[1] + 0.3, MAG[2] + 0.09, red);
  box(b, m, MAG[0] - 0.27, MAG[1], MAG[2] + 0.09, MAG[0] + 0.27, MAG[1] + 0.3, MAG[2] + 0.2, red);
  box(b, m, MAG[0] - 0.05, MAG[1] + 0.08, MAG[2] - 0.45, MAG[0] + 0.05, MAG[1] + 0.16, MAG[2] - 0.12, cu);
  b.add(new THREE.CylinderGeometry(0.03, 0.12, 0.2, 4, 1, true).rotateX(-Math.PI / 2).rotateZ(Math.PI / 4).translate(MAG[0], MAG[1] + 0.12, MAG[2] - 0.55), lam("horn", () => ({ color: "#c8743a", side: THREE.DoubleSide })), m);
  // test gear on the side benches: boxes with oscilloscope faces and dials, cables
  const gear = lam("gear", () => ({ color: "#4a5a4a" })), scr = lam("scope", () => ({ color: "#000000", emissive: new THREE.Color(1, 1, 1), emissiveMap: scope() })), dl = lam("dial", () => ({ map: dial() }));
  for (const sx of [-1, 1]) {
    const x0 = sx < 0 ? -6.1 : 5.3, x1 = sx < 0 ? -5.3 : 6.1;
    box(b, m, x0, BENCH_Y - 0.06, -2, x1, BENCH_Y, 4.5, top);
    box(b, m, x0, 0, -2, x1, BENCH_Y - 0.06, -1.94, steel);
    for (let k = 0; k < 3; k++) {
      const z = -1.2 + k * 1.9, fx = sx < 0 ? -5.3 : 5.3;
      box(b, m, x0 + 0.05, BENCH_Y, z - 0.4, x1 - 0.05, BENCH_Y + 0.55, z + 0.4, gear);
      const q = sx < 0 ? quad(V(fx + 0.01, BENCH_Y + 0.15, z + 0.25), V(fx + 0.01, BENCH_Y + 0.15, z - 0.25), V(fx + 0.01, BENCH_Y + 0.45, z - 0.25), V(fx + 0.01, BENCH_Y + 0.45, z + 0.25))
        : quad(V(fx - 0.01, BENCH_Y + 0.15, z - 0.25), V(fx - 0.01, BENCH_Y + 0.15, z + 0.25), V(fx - 0.01, BENCH_Y + 0.45, z + 0.25), V(fx - 0.01, BENCH_Y + 0.45, z - 0.25));
      b.add(q, k === 1 ? dl : scr, m);
    }
    // shelves of tubes above
    for (const y of [2.0, 2.6]) {
      box(b, m, x0, y, -2, x1, y + 0.04, 4.5, lam("shelf", () => ({ color: "#6b4428" })));
      for (let k = 0; k < 10; k++) b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 10).translate((x0 + x1) / 2, y + 0.15, -1.7 + k * 0.6), k % 3 ? cu : lam("tubeGlass", () => ({ color: "#9fcfc4" })), m);
    }
  }
  // the giant oven (the first one): a tall cabinet, a small door with a dark window, a dial panel, water pipes up the wall
  const R = RANGE, cab = lam("rangeCab", () => ({ color: "#d9dde2" })), dark = lam("rangeDark", () => ({ color: "#2b2f3a" }));
  const HW = 0.72, HD = 0.52, H = 2.25, FZ = R[2] - HD;
  box(b, m, R[0] - HW, 0, R[2] - HD, R[0] + HW, H, R[2] + HD, cab);
  box(b, m, R[0] - HW - 0.02, H, R[2] - HD - 0.02, R[0] + HW + 0.02, H + 0.08, R[2] + HD + 0.02, dark);
  // the door (on the -x half of the front), its dark window, a handle
  box(b, m, R[0] - 0.05, 0.85, FZ - 0.02, R[0] + 0.6, 1.55, FZ, dark);
  box(b, m, R[0] + 0.03, 0.92, FZ - 0.03, R[0] + 0.52, 1.48, FZ - 0.02, lam("rangeWin", () => ({ color: "#4a3a2a" })));
  box(b, m, R[0] - 0.02, 1.1, FZ - 0.08, R[0] + 0.0, 1.35, FZ - 0.02, lam("chromeH", () => ({ color: "#c9ced6" })));
  // the dial panel on the other half
  for (let k = 0; k < 3; k++) b.add(quad(V(R[0] - 0.2, 1.42 - k * 0.22, FZ - 0.005), V(R[0] - 0.55, 1.42 - k * 0.22, FZ - 0.005), V(R[0] - 0.55, 1.6 - k * 0.22, FZ - 0.005), V(R[0] - 0.2, 1.6 - k * 0.22, FZ - 0.005)), dl, m);
  box(b, m, R[0] - HW - 0.02, 0, R[2] - HD - 0.02, R[0] + HW + 0.02, 0.14, R[2] + HD + 0.02, dark);
  // rivets down the corners
  for (const sx of [-1, 1]) for (let k = 0; k < 6; k++) b.add(new THREE.SphereGeometry(0.018, 6, 4).translate(R[0] + sx * (HW - 0.05), 0.3 + k * 0.33, FZ - 0.01), dark, m);
  // water pipes up the back and along the ceiling to the wall
  for (const px of [-0.35, 0.35]) {
    b.add(new THREE.CylinderGeometry(0.05, 0.05, 4.2 - H, 10).translate(R[0] + px, (H + 4.2) / 2, R[2] + 0.25), cu, m);
    b.add(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 10).rotateX(Math.PI / 2).translate(R[0] + px, 4.1, R[2] + 1.4), cu, m);
    for (const y of [H + 0.5, H + 1.2]) b.add(new THREE.CylinderGeometry(0.075, 0.075, 0.1, 10).translate(R[0] + px, y, R[2] + 0.25), brass(), m);
  }
  // a parts trolley and crates
  box(b, m, -4.2, 0, 3.6, -3.2, 0.6, 4.4, lam("crate", () => ({ color: "#a8804a" })));
  box(b, m, -4.0, 0.6, 3.7, -3.4, 1.0, 4.2, lam("crate", () => ({ color: "#a8804a" })));
  b.build(root, false);
};

/** the factory hall: long tables in four rows, skylights; the tubes on them are posed (ShortProps) */
export const HALL_TABLES = [-6, -2, 2, 6];
const buildHall = (root: THREE.Object3D) => {
  const b = new Batch(), m = at(FAC);
  const brk = lam("labBrick", () => ({ map: rep(brick(), 3, 1.5) }));
  box(b, m, -12, -0.1, -10, 12, 0, 30, lam("hallFloor", () => ({ color: "#8a8478" })));
  for (const s of [-1, 1]) box(b, m, s * 12 - 0.2, 0, -10, s * 12 + 0.2, 7, 30, brk, 3);
  box(b, m, -12, 0, 30, 12, 7, 30.4, brk, 3);
  for (let k = 0; k < 6; k++) b.add(quad(V(-12, 7, k * 5 - 8), V(12, 7, k * 5 - 8), V(12, 7, k * 5 - 10), V(-12, 7, k * 5 - 10)), lam("hallRoof", () => ({ color: "#5a6070", side: THREE.DoubleSide })), m);
  for (let k = 0; k < 6; k++) b.add(quad(V(-12, 7, k * 5 - 5), V(12, 7, k * 5 - 5), V(12, 7, k * 5 - 8), V(-12, 7, k * 5 - 8)), lam("skylight", () => ({ color: "#000000", emissive: new THREE.Color(0.85, 0.95, 1.1), side: THREE.DoubleSide })), m);
  const top = lam("benchTop", () => ({ color: "#3a3f4a" })), steel = lam("benchSteel", () => ({ color: "#5a6a7a" }));
  for (const x of HALL_TABLES) {
    box(b, m, x - 0.6, 0.84, -2, x + 0.6, 0.9, 26, top);
    for (let z = -1.8; z < 26; z += 3) for (const s of [-1, 1]) box(b, m, x + s * 0.55 - 0.03, 0, z - 0.03, x + s * 0.55 + 0.03, 0.84, z + 0.03, steel);
  }
  b.build(root, false);
};

/** the factory from outside: three brick blocks with sawtooth roofs, a tall chimney, a yard and trees */
const buildExt = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(EXT), r = rng(1945);
  b.add(quadUp(EXT[0] - 400, EXT[0] + 400, EXT[2] - 400, EXT[2] + 400, 160, 160, D0 - 0.03), lam("lawnX", () => ({ map: grassHD() })));
  b.add(quadUp(EXT[0] - 40, EXT[0] + 40, EXT[2] + 4, EXT[2] + 20, 20, 4, D0 - 0.015), lam("yard", () => ({ color: "#9a948a" })));
  const brk = lam("extBrick", () => ({ map: rep(brick(), 1, 1) })), trim = lam("extTrim", () => ({ color: "#efe3c8" })), win = lam("extWin", () => ({ color: "#2f3a4a" }));
  for (const [x0, x1, z0, z1, h] of [[-26, -6, -14, 2, 9], [-4, 18, -16, 2, 11], [20, 34, -12, 0, 8]] as const) {
    box(b, m, x0, 0, z0, x1, h, z1, brk, 4);
    box(b, m, x0 - 0.2, h, z0 - 0.2, x1 + 0.2, h + 0.4, z1 + 0.2, trim);
    for (let x = x0 + 1.5; x < x1 - 1; x += 3) for (let y = 1.5; y < h - 1.5; y += 3.2) box(b, m, x, y, z1, x + 1.6, y + 2.0, z1 + 0.08, win);
    for (let x = x0; x < x1 - 2; x += 4) b.add(quad(V(x, h + 0.4, z1), V(x + 4, h + 0.4, z1), V(x + 4, h + 2.6, z1 - 1.5), V(x, h + 2.6, z1 - 1.5)), lam("sawRoof", () => ({ color: "#5a6070", side: THREE.DoubleSide })), m);
  }
  b.add(new THREE.CylinderGeometry(1.1, 1.5, 26, 16).translate(10, 13, -8), brk, m);
  b.build(root);
  const tb = new Batch();
  for (let i = 0; i < 40; i++) prop(tb, kit, i % 2 ? "tree_default" : "tree_oak", EXT[0] + (r() - 0.5) * 200, D0, EXT[2] - 30 - r() * 120, 7 + r() * 4, i);
  for (let i = 0; i < 6; i++) house(tb, EXT[0] - 60 + i * 11, EXT[2] + 34, Math.PI, 9, 7, 6 + r() * 2, i);
  tb.build(root);
};

/** a kitchen in 1967: checked floor, yellow walls, mint cabinets and counter, a fridge, a window; the oven on the counter */
const buildKitchen = (root: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), m = at(KITCHEN);
  box(b, m, -4, -0.1, -3, 4, 0, 5, lam("checks", () => ({ map: rep(checks(), 4, 4) })));
  const wall = lam("kitWall", () => ({ color: "#f2d98a" }));
  b.add(quad(V(-4, 0, -3), V(4, 0, -3), V(4, 3, -3), V(-4, 3, -3), 1, 1), wall, m);
  for (const s of [-1, 1]) b.add(s < 0 ? quad(V(-4, 0, 5), V(-4, 0, -3), V(-4, 3, -3), V(-4, 3, 5)) : quad(V(4, 0, -3), V(4, 0, 5), V(4, 3, 5), V(4, 3, -3)), wall, m);
  const mint = lam("mint", () => ({ color: "#8fd0b8" })), ctop = lam("ctop", () => ({ color: "#f4f1ea" }));
  box(b, m, -3.9, 0, -3, 2.4, COUNTER_Y - 0.05, -1.9, mint);
  box(b, m, -3.95, COUNTER_Y - 0.05, -3, 2.45, COUNTER_Y, -1.85, ctop);
  for (let x = -3.6; x < 2.2; x += 0.75) box(b, m, x, 0.35, -1.9, x + 0.06, 0.39, -1.86, lam("handle", () => ({ color: "#c9ced6" })));
  box(b, m, -3.9, 1.75, -3, 2.4, 2.5, -2.6, lam("upper", () => ({ color: "#f4ead2" })));
  for (let x = -3.6; x < 2.2; x += 0.75) box(b, m, x, 1.82, -2.6, x + 0.06, 1.86, -2.56, lam("handle", () => ({ color: "#c9ced6" })));
  // window over the sink with a sky view
  box(b, m, -2.3, 1.15, -3.0, -0.9, 1.65, -2.98, lam("kitSky", () => ({ color: "#000000", emissive: new THREE.Color(0.8, 0.92, 1.05) })));
  box(b, m, -2.36, 1.1, -2.99, -0.84, 1.15, -2.9, ctop);
  // the fridge
  box(b, m, 2.6, 0, -3, 3.6, 1.8, -2.1, lam("fridge", () => ({ color: "#f2a65a" })));
  box(b, m, 2.62, 1.1, -2.1, 3.58, 1.12, -2.08, lam("fridgeLine", () => ({ color: "#5a3a22" })));
  // the oven on the counter: wood-grain brown box, a chrome panel (its window is posed)
  const W0 = KIT_MW;
  box(b, m, W0[0] - 0.33, COUNTER_Y, W0[2] - 0.22, W0[0] + 0.33, COUNTER_Y + 0.36, W0[2] + 0.22, lam("mwBox", () => ({ color: "#6b4428" })));
  box(b, m, W0[0] + 0.14, COUNTER_Y + 0.04, W0[2] + 0.22, W0[0] + 0.3, COUNTER_Y + 0.32, W0[2] + 0.23, lam("chrome", () => ({ color: "#c9ced6" })));
  for (const y of [0.24, 0.13]) b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 14).rotateX(Math.PI / 2).translate(W0[0] + 0.22, COUNTER_Y + y, W0[2] + 0.24), lam("knob", () => ({ color: "#2b2730" })), m);
  // a table and two chairs
  box(b, m, -1.2, 0.72, 1.0, 0.4, 0.76, 2.0, lam("formica", () => ({ color: "#e86a5a" })));
  for (const [x, z] of [[-1.1, 1.1], [0.3, 1.1], [-1.1, 1.9], [0.3, 1.9]]) box(b, m, x - 0.02, 0, z - 0.02, x + 0.02, 0.72, z + 0.02, lam("chromeLeg", () => ({ color: "#c9ced6" })));
  b.build(root, false);
  void kit;
};

// ---------------- posed props ----------------
/** the magnetron's glowing tube on the bench, the hall's tubes appearing row by row, the kitchen oven's window */
export class ShortProps {
  group = new THREE.Group();
  private glowMat = new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color(0, 0, 0) });
  private rowsMesh: THREE.InstancedMesh; private n: number;
  private ovenMat = new THREE.MeshLambertMaterial({ color: "#2b1f18", emissive: new THREE.Color(0, 0, 0) });
  constructor() {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.18, 14), this.glowMat);
    tube.position.set(LAB[0] + MAG[0], LAB[1] + MAG[1] + 0.33, LAB[2] + MAG[2]); this.group.add(tube);
    // the hall: one small copper tube block per spot along each table
    const per = 40, g = new THREE.CylinderGeometry(0.1, 0.1, 0.16, 10);
    this.n = per * 4 * 2;
    this.rowsMesh = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: "#c8743a" }), this.n);
    const mm = new THREE.Matrix4(); let i = 0;
    for (let k = 0; k < per; k++) for (const x of [-6, -2, 2, 6]) for (const s of [-1, 1]) { mm.makeTranslation(FAC[0] + x + s * 0.3, FAC[1] + 0.98, FAC[2] + 25 - k * 0.68); this.rowsMesh.setMatrixAt(i++, mm); }
    this.rowsMesh.frustumCulled = false; this.group.add(this.rowsMesh);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.26), this.ovenMat);
    win.position.set(KITCHEN[0] + KIT_MW[0] - 0.08, KITCHEN[1] + COUNTER_Y + 0.18, KITCHEN[2] + KIT_MW[2] + 0.226); this.group.add(win);
  }
  update(p: PropPose, _t: number, _cam: THREE.Vector3) {
    const fl = 0.85 + 0.15 * Math.sin(p.t * 37);
    this.glowMat.emissive.setRGB(2.4 * p.mag * fl, 1.2 * p.mag * fl, 0.5 * p.mag * fl);
    // rows fill from the far end; the front ones appear last
    this.rowsMesh.count = Math.max(0, Math.min(this.n, Math.round(this.n * p.rows)));
    this.ovenMat.emissive.setRGB(1.6 * p.oven, 1.2 * p.oven, 0.6 * p.oven);
  }
}
