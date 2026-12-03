// The Piazza dei Miracoli in Pisa, our own cartoon version: a lawn crossed by white marble paths, the cathedral with its
// striped arcades and dome, the round baptistery, the long cemetery wall, the brick city wall and the terracotta roofs
// beyond, souvenir stalls; plus the hero props posed every frame from story.ts towerPose: the bell tower built floor
// by floor (8 floors, each its own group so the tower can lean and curve like a banana), the builders' scaffold, the
// 1990 barrier, the drilling rig with its soil pile, and the mattress for the one-leg analogy.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, prop, Kit, Ray, setSight, inTheWay } from "./build";
import { ctex, grassHD, roofHD, facadeHD, planksHD } from "./paint";
import { D0, TW, TowerPose, FLOOR_H, FLOOR_R, floorTilt, DUOMO, BAPT, MAT_AT, RIG_AT } from "./story";

const TAU = Math.PI * 2;
const MARBLE = "#f3efe6", VEIN = "150,140,130", SHADE = "#cfc6b6", DEEP = "#9c9284";

// ---------------- textures ----------------
const marble = (key = "marble", base = MARBLE) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  g.lineCap = "round";
  for (let i = 0; i < 40; i++) {
    let x = r() * 1024, y = r() * 1024;
    g.strokeStyle = `rgba(${VEIN},${0.08 + r() * 0.12})`; g.lineWidth = 1 + r() * 2.5; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (r() - 0.3) * 120; y += (r() - 0.5) * 70; g.lineTo(x, y); }
    g.stroke();
  }
  for (let y = 0; y < 1024; y += 64) { g.fillStyle = "rgba(120,110,100,0.10)"; g.fillRect(0, y, 1024, 2); }
});
/** a ring of n round arches unrolled around a cylinder (u = around), hm metres tall; open = galleries (deep shade) */
const arcadeTex = (key: string, n: number, open: boolean) => ctex(key, 2048, 512, (g, r) => {
  const W = 2048, H = 512, cw = W / n;
  g.drawImage(marble().image as HTMLCanvasElement, 0, 0, W, H);
  for (let i = 0; i < n; i++) {
    const x0 = i * cw + cw * 0.14, x1 = (i + 1) * cw - cw * 0.14, rr = (x1 - x0) / 2, cx = (x0 + x1) / 2, top = open ? 70 : 90;
    g.fillStyle = open ? DEEP : SHADE;
    g.beginPath(); g.moveTo(x0, H); g.lineTo(x0, top + rr); g.arc(cx, top + rr, rr, Math.PI, 0); g.lineTo(x1, H); g.closePath(); g.fill();
    if (open) { // a door / window at the back of the gallery
      g.fillStyle = "#5e554c"; g.beginPath(); g.moveTo(cx - rr * 0.35, H); g.lineTo(cx - rr * 0.35, top + rr * 1.6); g.arc(cx, top + rr * 1.6, rr * 0.35, Math.PI, 0); g.lineTo(cx + rr * 0.35, H); g.fill();
    }
    g.strokeStyle = "rgba(60,50,48,0.55)"; g.lineWidth = 4;
    g.beginPath(); g.arc(cx, top + rr, rr + 6, Math.PI, 0); g.stroke();
    // spandrel lozenge inlay (green-grey marble) between arches
    const sx = (i + 1) * cw, sy = top + rr * 0.35;
    g.fillStyle = i % 2 ? "#7f9a8a" : "#a9a39a"; g.beginPath(); g.moveTo(sx, sy - 18); g.lineTo(sx + 12, sy); g.lineTo(sx, sy + 18); g.lineTo(sx - 12, sy); g.fill();
  }
  g.fillStyle = "rgba(120,110,100,0.25)"; g.fillRect(0, 0, W, 10);
});
/** the striped cathedral wall: white/grey marble bands with tall blind arches and windows, wm x hm metres */
const stripeTex = (key: string, wm: number, hm: number, arches: number) => ctex(key, 1536, Math.round(1536 * hm / wm), (g, r) => {
  const W = 1536, H = Math.round(1536 * hm / wm), px = W / wm;
  g.drawImage(marble().image as HTMLCanvasElement, 0, 0, W, H);
  for (let y = 0, k = 0; y < H; y += px * 0.7, k++) if (k % 2) { g.fillStyle = "rgba(110,110,118,0.22)"; g.fillRect(0, y, W, px * 0.7); }
  const cw = W / arches;
  for (let i = 0; i < arches; i++) {
    const x0 = i * cw + cw * 0.12, x1 = (i + 1) * cw - cw * 0.12, rr = (x1 - x0) / 2, cx = (x0 + x1) / 2, top = H * 0.12;
    g.fillStyle = "rgba(170,160,148,0.55)"; g.beginPath(); g.moveTo(x0, H); g.lineTo(x0, top + rr); g.arc(cx, top + rr, rr, Math.PI, 0); g.lineTo(x1, H); g.fill();
    g.strokeStyle = "rgba(60,50,48,0.5)"; g.lineWidth = 5; g.beginPath(); g.arc(cx, top + rr, rr + 5, Math.PI, 0); g.stroke();
    if (i % 2 === 0) { g.fillStyle = "#4d5a78"; g.fillRect(cx - rr * 0.22, top + rr * 1.3, rr * 0.44, H * 0.28); }
  }
});
const brickWall = () => ctex("pisaWall", 1024, 512, (g, r) => {
  g.fillStyle = "#c98b5e"; g.fillRect(0, 0, 1024, 512);
  for (let y = 0, row = 0; y < 512; y += 24, row++) for (let x = -(row % 2) * 30; x < 1024; x += 60) {
    g.fillStyle = `rgb(${190 + r() * 40},${120 + r() * 30},${80 + r() * 25})`; g.fillRect(x + 2, y + 2, 56, 20);
  }
});
const ticking = () => ctex("ticking", 512, 512, (g) => {
  g.fillStyle = "#f1ece0"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#6f8fc0"; for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 18, 512);
  for (let y = 48; y < 512; y += 96) for (let x = 48; x < 512; x += 96) {
    const gr = g.createRadialGradient(x, y, 2, x, y, 46); gr.addColorStop(0, "rgba(50,50,80,0.45)"); gr.addColorStop(0.25, "rgba(50,50,80,0.12)"); gr.addColorStop(1, "rgba(255,255,255,0.10)");
    g.fillStyle = gr; g.fillRect(x - 48, y - 48, 96, 96);
  }
});
const signTex = (key: string, text: string, bg: string, fg: string) => ctex(key, 512, 256, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 512, 256); g.strokeStyle = fg; g.lineWidth = 12; g.strokeRect(10, 10, 492, 236);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 110px Arial Black, Arial, sans-serif"; g.fillText(text, 256, 132, 460);
});
const tapeTex = () => ctex("tapeRW", 256, 32, (g) => {
  for (let x = 0; x < 256; x += 32) { g.fillStyle = (x / 32) % 2 ? "#f4f1ea" : "#d6323a"; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 32, 0); g.lineTo(x + 16, 32); g.lineTo(x - 16, 32); g.fill(); }
});
const soilTex = () => ctex("soilPile", 512, 512, (g, r) => {
  g.fillStyle = "#8a6a4a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "60,44,30" : "170,140,104"},0.5)`; g.fillRect(r() * 512, r() * 512, 3, 3); }
});

// ---------------- static set ----------------
const flat = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y: number) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const PLASTER = ["#e9c48a", "#e7a77e", "#f0dcb0", "#d99a6c", "#f2e2c4", "#e6b9a0"];
/** a plastered Italian house with green shutters and a terracotta hip roof (front = local +z) */
const italHouse = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number) => {
  if (inTheWay(x - w / 2 - 1, x + w / 2 + 1, D0, D0 + h + 3, z - d / 2 - 1, z + d / 2 + 1)) return;
  const wall = PLASTER[si % PLASTER.length], st = { wall, shutter: si % 3 ? "#4f7a52" : "#7a5a3a" };
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, D0, z);
  const fr = lam(`ih${si % 6}_${w}_${h}`, () => ({ map: facadeHD(`ih${si % 6}_${w}_${h}`, w, h, { ...st, door: true }) }));
  const sd = lam(`is${si % 6}_${d}_${h}`, () => ({ map: facadeHD(`is${si % 6}_${d}_${h}`, d, h, st) }));
  const hw = w / 2, hd = d / 2;
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, h, hd), V(-hw, h, hd)), fr, m);
  b.add(quad(V(hw, 0, -hd), V(-hw, 0, -hd), V(-hw, h, -hd), V(hw, h, -hd)), fr, m);
  b.add(quad(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, h, hd), V(-hw, h, -hd)), sd, m);
  b.add(quad(V(hw, 0, hd), V(hw, 0, -hd), V(hw, h, -hd), V(hw, h, hd)), sd, m);
  const roof = lam("terracotta", () => ({ map: roofHD("#c8643f"), side: THREE.DoubleSide }));
  b.add(new THREE.ConeGeometry(1, 1, 4, 1, true).rotateY(Math.PI / 4).scale(hw * 1.5, d * 0.32, hd * 1.5).translate(0, h + d * 0.16, 0), roof, m);
};

export const buildPiazza = (root: THREE.Object3D, kit: Kit, rays: Ray[]) => {
  setSight(rays);
  const b = new Batch();
  const lawn = lam("grassHD", () => ({ map: grassHD(), color: "#e2eccf" }));
  const path = lam("pathMarble", () => ({ map: marble("pathMarble", "#ebe5d8") }));
  const mar = lam("marble", () => ({ map: marble() }));
  b.add(flat(-900, 900, -900, 900, 225, 225, D0), lawn);
  // paths: a ring round the tower, the long walk past the cathedral, a spur to the stalls
  const ring = new THREE.RingGeometry(9.5, 13, 64, 1).rotateX(-Math.PI / 2).translate(TW[0], D0 + 0.02, TW[2]);
  b.add(ring, path);
  b.add(flat(-140, 70, 16, 22, 52, 1.5, D0 + 0.021), path);
  b.add(flat(-4, 4, 12, 16, 2, 1, D0 + 0.021), path);
  b.add(flat(40, 46, 22, 60, 1.5, 9.5, D0 + 0.021), path);
  // the cathedral: nave + aisles along x, transept along z, a dome on a drum at the crossing, gabled facade at -x
  const [dx, , dz] = DUOMO, L = 64, nave = 10, aisle = 9, hN = 24, hA = 14;
  const naveM = lam("duomoNave", () => ({ map: stripeTex("duomoNave", L, hN - hA, 16) })), aisleM = lam("duomoAisle", () => ({ map: stripeTex("duomoAisle", L, hA, 14) }));
  const roofM = lam("duomoRoof", () => ({ color: "#9aa0a8" }));
  const x0 = dx - L / 2, x1 = dx + L / 2;
  for (const s of [-1, 1]) {
    const zA = dz + s * (nave + aisle), zN = dz + s * nave;
    b.add(s > 0 ? quad(V(x0, D0, zA), V(x1, D0, zA), V(x1, D0 + hA, zA), V(x0, D0 + hA, zA), 1, 1) : quad(V(x1, D0, zA), V(x0, D0, zA), V(x0, D0 + hA, zA), V(x1, D0 + hA, zA), 1, 1), aisleM);
    b.add(s > 0 ? quad(V(x0, D0 + hA, zN), V(x1, D0 + hA, zN), V(x1, D0 + hN, zN), V(x0, D0 + hN, zN), 1, 1) : quad(V(x1, D0 + hA, zN), V(x0, D0 + hA, zN), V(x0, D0 + hN, zN), V(x1, D0 + hN, zN), 1, 1), naveM);
    b.add(s > 0 ? quad(V(x0, D0 + hA, zA), V(x1, D0 + hA, zA), V(x1, D0 + hA + 2.5, zN), V(x0, D0 + hA + 2.5, zN), 8, 1) : quad(V(x1, D0 + hA, zA), V(x0, D0 + hA, zA), V(x0, D0 + hA + 2.5, zN), V(x1, D0 + hA + 2.5, zN), 8, 1), roofM);
    b.add(s > 0 ? quad(V(x0, D0 + hN, zN), V(x1, D0 + hN, zN), V(x1, D0 + hN + 4, dz), V(x0, D0 + hN + 4, dz), 8, 1) : quad(V(x1, D0 + hN, zN), V(x0, D0 + hN, zN), V(x0, D0 + hN + 4, dz), V(x1, D0 + hN + 4, dz), 8, 1), roofM);
  }
  for (const xe of [x0, x1]) b.add(boxGeo(V(xe - 0.3, D0, dz - nave - aisle), V(xe + 0.3, D0 + hN, dz + nave + aisle), 0), mar);
  const tx = dx + 8; // transept arms
  b.add(boxGeo(V(tx - 8, D0, dz - 30), V(tx + 8, D0 + hN - 2, dz + 30), 4), lam("duomoTrans", () => ({ map: stripeTex("duomoTrans", 16, hN - 2, 4) })));
  b.add(new THREE.CylinderGeometry(7.5, 7.5, 6, 24).translate(tx, D0 + hN + 3, dz), mar);
  b.add(new THREE.SphereGeometry(7.6, 24, 10, 0, TAU, 0, Math.PI / 2).scale(1, 1.15, 1).translate(tx, D0 + hN + 6, dz), roofM);
  b.add(new THREE.ConeGeometry(0.8, 3.5, 8).translate(tx, D0 + hN + 6 + 8.7 + 1.7, dz), lam("gold", () => ({ color: "#d8b24a" })));
  // the baptistery: a round drum with two arcade rings and a dome
  const [bx, , bz] = BAPT;
  b.add(new THREE.CylinderGeometry(15, 15.5, 12, 48, 1, true).translate(bx, D0 + 6, bz), lam("baptLow", () => ({ map: arcadeTex("baptLow", 20, false) })));
  b.add(new THREE.CylinderGeometry(14, 15, 9, 48, 1, true).translate(bx, D0 + 16.5, bz), lam("baptUp", () => ({ map: arcadeTex("baptUp", 30, true) })));
  b.add(new THREE.SphereGeometry(14, 32, 12, 0, TAU, 0, Math.PI / 2).scale(1, 1.25, 1).translate(bx, D0 + 21, bz), roofM);
  // the long cemetery wall behind, the brick city wall with merlons, terracotta Pisa beyond
  b.add(boxGeo(V(-170, D0, -46), V(-12, D0 + 9, -43), 3), lam("campo", () => ({ map: stripeTex("campo", 40, 9, 12) })));
  const bw = lam("pisaWall", () => ({ map: brickWall() }));
  b.add(boxGeo(V(-400, D0, -72), V(400, D0 + 11, -68), 6), bw);
  for (let x = -400; x < 400; x += 3) b.add(boxGeo(V(x, D0 + 11, -72), V(x + 1.6, D0 + 12.6, -68)), bw);
  for (const xt of [-150, -40, 70, 180]) b.add(boxGeo(V(xt - 5, D0, -75), V(xt + 5, D0 + 17, -65), 4), bw);
  b.build(root);
  const hb = new Batch();
  let si = 0;
  for (const zr of [-82, -98, -116, -136, -160]) for (let x = -320; x < 320; x += 13 + (si % 3) * 3) { si++; italHouse(hb, x + (si % 5), zr + (si % 4) * 2, 0, 9 + (si % 3) * 2, 8, 8 + (si % 4) * 2.5, si); }
  for (let z = -40; z < 60; z += 14) { si++; italHouse(hb, 92 + (si % 3) * 2, z, -Math.PI / 2, 10, 8, 9 + (si % 3) * 2, si); }
  // cypresses and umbrella pines along the walls, souvenir stalls, benches
  for (let i = 0; i < 14; i++) prop(hb, kit, i % 2 ? "tree_cone" : "tree-high-round", -180 + i * 26, D0, -58 + (i % 3) * 3, 10 + (i % 3) * 2, i);
  for (let i = 0; i < 6; i++) prop(hb, kit, i % 2 ? "stall-red" : "stall-green", 52 + i * 6.5, D0, 28 + (i % 2) * 0.6, 3.2, Math.PI);
  for (const [x, z] of [[-20, 24], [-60, 24], [20, 24]]) prop(hb, kit, "stall-bench", x, D0, z, 0.9, Math.PI);
  hb.build(root);
};

// ---------------- the posed props ----------------
export class PisaProps {
  group = new THREE.Group();
  private floors: THREE.Group[] = [];
  private scaffold = new THREE.Group();
  private barrier = new THREE.Group();
  private rig = new THREE.Group();
  private pile: THREE.Mesh;
  private mattress: THREE.Mesh;
  constructor() {
    const mar = lam("marble", () => ({ map: marble() }));
    const cor = lam("cornice", () => ({ color: "#ece6da" }));
    const base = new THREE.Group(); base.position.set(TW[0], TW[1], TW[2]); this.group.add(base);
    for (let k = 0; k < 8; k++) {
      const g = new THREE.Group(), fb = new Batch(), h = FLOOR_H[k], R = FLOOR_R[k];
      if (k === 0) { // ground floor: blind arcade of 15
        fb.add(new THREE.CylinderGeometry(R, R, h, 64, 1, true).translate(0, h / 2, 0), lam("tw0", () => ({ map: arcadeTex("tw0", 15, false) })));
        fb.add(new THREE.CylinderGeometry(R + 0.45, R + 0.55, 0.9, 64).translate(0, 0.45, 0), cor);
      } else { // galleries: inner wall, floor slab, ring of columns, arch band, cornice
        const n = k === 7 ? 12 : 30, Ri = R - 1.3;
        fb.add(new THREE.CylinderGeometry(Ri, Ri, h, 48, 1, true).translate(0, h / 2, 0), lam("twIn" + (k === 7 ? 7 : 1), () => ({ map: arcadeTex("twIn" + (k === 7 ? 7 : 1), k === 7 ? 6 : 15, true) })));
        fb.add(new THREE.CylinderGeometry(R + 0.15, R + 0.15, 0.4, 64).translate(0, 0.2, 0), cor);
        for (let i = 0; i < n; i++) { const a = (i / n) * TAU; fb.add(new THREE.CylinderGeometry(0.2, 0.24, h - 1.65, 8).translate(Math.cos(a) * (R - 0.25), 0.4 + (h - 1.65) / 2, Math.sin(a) * (R - 0.25)), mar); }
        fb.add(new THREE.CylinderGeometry(R, R, 1.25, 64, 1, true).translate(0, h - 0.625 - 0.3, 0), lam("twBand" + n, () => ({ map: arcadeTex("twBand" + n, n, true), side: THREE.DoubleSide })));
      }
      fb.add(new THREE.CylinderGeometry(R + 0.3, R + 0.3, 0.32, 64).translate(0, h - 0.16, 0), cor);
      if (k === 7) fb.add(new THREE.CylinderGeometry(R * 0.55, R * 0.55, 0.6, 32).translate(0, h + 0.3, 0), cor);
      fb.build(g);
      this.floors.push(g); base.add(g);
    }
    // scaffold: 12 poles + 3 rings of planks round the top of the build (moved to the top floor every frame)
    const pole = lam("scaffPole", () => ({ color: "#8a5f3c" })), plank = lam("planksHD", () => ({ map: planksHD() }));
    const sb = new Batch();
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; sb.add(boxGeo(V(Math.cos(a) * 9.2 - 0.12, -1, Math.sin(a) * 9.2 - 0.12), V(Math.cos(a) * 9.2 + 0.12, 9, Math.sin(a) * 9.2 + 0.12)), pole); }
    for (const y of [1.5, 4.5, 7.5]) sb.add(new THREE.RingGeometry(7.9, 9.5, 24, 1).rotateX(-Math.PI / 2).translate(0, y, 0), plank);
    sb.build(this.scaffold); this.group.add(this.scaffold);
    // the 1990 barrier: posts, red-white tape, a CLOSED board facing the camera side (+z)
    const bb = new Batch(), post = lam("postGrey", () => ({ color: "#6a6670" }));
    for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; bb.add(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 6).translate(TW[0] + Math.cos(a) * 14, D0 + 0.55, TW[2] + Math.sin(a) * 14), post); }
    bb.add(new THREE.CylinderGeometry(14, 14, 0.12, 64, 1, true).translate(TW[0], D0 + 0.95, TW[2]), lam("tapeRW", () => ({ map: tapeTex(), side: THREE.DoubleSide })));
    const sm = new THREE.Matrix4().setPosition(TW[0] + 2.0, D0, TW[2] + 14.2);
    bb.add(boxGeo(V(-0.06, 0, -0.06), V(0.06, 1.9, 0.06)), post, sm);
    bb.add(new THREE.PlaneGeometry(1.6, 0.8).translate(0, 1.55, 0.07), lam("signClosed", () => ({ map: signTex("signClosed", "CLOSED", "#d6323a", "#f4f1ea") })), sm);
    bb.build(this.barrier); this.group.add(this.barrier);
    // the drilling rig on the high side: a yellow body, a mast angled down under the tower, the auger; a soil pile
    const yel = lam("rigYel", () => ({ color: "#f2b632" })), steel = lam("steel", () => ({ color: "#7a8490" }));
    const rb = new Batch();
    rb.add(boxGeo(V(-1.6, 0, -1.1), V(1.6, 1.6, 1.1)), yel);
    rb.add(boxGeo(V(-1.0, 1.6, -0.8), V(0.6, 2.6, 0.8)), lam("glassBlue", () => ({ color: "#8fb2d6" })));
    const mast = new THREE.Matrix4().makeTranslation(1.9, 0, 0).multiply(new THREE.Matrix4().makeRotationZ(0.62));
    rb.add(boxGeo(V(-0.25, 0.6, -0.25), V(0.25, 8.0, 0.25)), steel, mast);
    rb.add(new THREE.CylinderGeometry(0.22, 0.22, 7, 10).translate(0.45, 2.2, 0), lam("auger", () => ({ color: "#4a4650" })), mast);
    for (let k = 0; k < 9; k++) rb.add(new THREE.TorusGeometry(0.34, 0.06, 5, 12).rotateX(Math.PI / 2).translate(0.45, 0.2 + k * 0.6, 0), lam("auger", () => ({ color: "#4a4650" })), mast);
    rb.add(new THREE.CircleGeometry(1.0, 20).rotateX(-Math.PI / 2).translate(2.7, 0.03, 0), lam("hole", () => ({ color: "#4a3322" })));
    rb.build(this.rig);
    this.rig.position.set(RIG_AT[0], RIG_AT[1], RIG_AT[2]); this.group.add(this.rig);
    this.pile = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 8, 0, TAU, 0, Math.PI / 2), lam("soilPile", () => ({ map: soilTex() })));
    this.pile.position.set(RIG_AT[0] + 1.2, D0 - 0.02, RIG_AT[2] + 3.4); this.pile.castShadow = true; this.pile.receiveShadow = true;
    this.group.add(this.pile);
    // the mattress
    const mg = new THREE.BoxGeometry(2.0, 0.36, 1.4, 24, 4, 18), mp = mg.attributes.position;
    for (let i = 0; i < mp.count; i++) {
      const x = mp.getX(i) / 1.0, y = mp.getY(i) / 0.18, z = mp.getZ(i) / 0.7, edge = (1 - x ** 6) * (1 - z ** 6);
      mp.setY(i, mp.getY(i) * (0.55 + 0.45 * edge) + (y > 0 ? 0.06 * edge : 0));
      const side = 1 - y * y; mp.setX(i, mp.getX(i) * (1 + 0.04 * side)); mp.setZ(i, mp.getZ(i) * (1 + 0.05 * side));
    }
    mg.computeVertexNormals();
    this.mattress = new THREE.Mesh(mg, lam("ticking", () => ({ map: ticking() })));
    this.mattress.position.set(MAT_AT[0], D0 + 0.16, MAT_AT[2]); this.mattress.castShadow = true; this.mattress.receiveShadow = true;
    this.group.add(this.mattress);
  }
  update(p: TowerPose) {
    // stack the floors: each sits on the one below, tilted about z by its own angle (lean toward +x)
    let x = 0, y = 0, top = 0;
    for (let k = 0; k < 8; k++) {
      const g = this.floors[k], vis = p.floors - k;
      g.visible = vis > 0.001;
      const a = -floorTilt(p, k), s = Math.min(1, Math.max(0.001, vis));
      g.position.set(x, y, 0); g.rotation.set(0, 0, a); g.scale.set(1, s, 1);
      if (g.visible) top = k;
      x += -Math.sin(a) * FLOOR_H[k] * s; y += Math.cos(a) * FLOOR_H[k] * s;
    }
    const tg = this.floors[top];
    this.scaffold.visible = p.scaffold;
    this.scaffold.position.set(TW[0] + tg.position.x, TW[1] + tg.position.y, TW[2]); this.scaffold.rotation.set(0, 0, tg.rotation.z);
    this.barrier.visible = p.barrier;
    this.rig.visible = p.rig;
    this.pile.visible = p.pile > 0.01;
    this.pile.scale.set(2.2 * (0.4 + 0.6 * p.pile), 1.5 * p.pile, 1.8 * (0.4 + 0.6 * p.pile));
    this.mattress.visible = p.mattress;
  }
}
