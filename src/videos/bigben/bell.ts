// The Great Bell, our own cartoon version: a bronze lathe bell (whole / cracked / cracked with a sticking plaster),
// hung from a timber headstock on two trestles, with the clock hammer on its own post (head size = hammer weight),
// a haul rope; posed every frame from story.ts bellPose. Local frame: the crown (top of the bell) at y = 0.
// Also the clock tower (buildTower): square honey-stone shaft, clock stage with four dials, an open belfry (corner
// piers, mullions, pointed arches) with three quarter bells, and the slate spire with a gold lantern.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, tri, quad } from "./build";
import { ctex, roofHD, planksHD } from "./paint";
import { BellPose, HAMMER_ANG, QUARTER, D0, BF } from "./story";

const PROFILE: [number, number][] = [[1.37, -2.2], [1.36, -2.06], [1.25, -1.82], [1.06, -1.52], [0.91, -1.16], [0.85, -0.82], [0.83, -0.46], [0.79, -0.2], [0.62, -0.06], [0.32, 0], [0, 0]];
export const LIP = 1.37, BELL_H = 2.2;
const CRACK_U = 0.25 - HAMMER_ANG / (2 * Math.PI);

/** bronze, u around (0 at +z, 0.25 at +x), v from the lip (canvas bottom) to the crown (top) */
const bronzeTex = (crack: boolean, plaster: boolean) => ctex(`bell${+crack}${+plaster}`, 1024, 512, (g, r) => {
  const S = 1024, H = 512, Y = (v: number) => H * (1 - v);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#c68c3c"); gr.addColorStop(0.55, "#d9a14c"); gr.addColorStop(1, "#b67b33");
  g.fillStyle = gr; g.fillRect(0, 0, S, H);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,220,150" : "120,70,25"},0.07)`; g.fillRect(r() * S, r() * H, 20 + r() * 60, 3 + r() * 6); }
  // raised bands (lip, sound bow, waist, shoulder) and an inscription band of tick marks
  for (const [v, h] of [[0.05, 8], [0.16, 14], [0.62, 8], [0.86, 12]] as const) { g.fillStyle = "#e6b765"; g.fillRect(0, Y(v) - h / 2, S, h); g.fillStyle = "#8f5f24"; g.fillRect(0, Y(v) + h / 2 - 3, S, 3); }
  g.fillStyle = "#8f5f24";
  for (let x = 6; x < S; x += 14) g.fillRect(x, Y(0.74) - 9, 6, 18);
  if (crack) {
    const cx = CRACK_U * S, zz: [number, number][] = [[0, 0.1], [10, 0.17], [-8, 0.25], [14, 0.33], [-4, 0.41], [12, 0.48], [0, 0.55], [9, 0.61]];
    g.strokeStyle = "#241726"; g.lineCap = "round"; g.lineJoin = "round";
    for (const [w, c] of [[16, "#241726"], [7, "#4a2618"]] as const) {
      g.lineWidth = w; g.strokeStyle = c; g.beginPath();
      zz.forEach(([dx, v], i) => (i ? g.lineTo(cx + dx * 2.2, Y(v)) : g.moveTo(cx + dx * 2.2, Y(v) + 4)));
      g.stroke();
    }
    if (plaster) {
      // a big pink sticking plaster across the crack, slightly crooked, with its little pad and air holes
      g.save(); g.translate(cx + 10, Y(0.36)); g.rotate(-0.35);
      g.fillStyle = "#241726"; g.fillRect(-92, -36, 184, 72);
      g.fillStyle = "#f2b48e"; g.fillRect(-86, -30, 172, 60);
      g.fillStyle = "#fbe0c8"; g.fillRect(-34, -30, 68, 60);
      g.fillStyle = "#d9906c"; for (const [x, y] of [[-66, -12], [-66, 12], [-50, 0], [50, 0], [66, -12], [66, 12]]) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
      g.restore();
    }
  }
});
const timberTex = () => ctex("bellTimber", 256, 256, (g, r) => {
  g.fillStyle = "#7a5233"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "60,35,18" : "150,105,65"},0.35)`; g.fillRect(0, r() * 256, 256, 1 + r() * 3); }
});

export class Bell {
  group = new THREE.Group();
  private sway = new THREE.Group();
  private bell: THREE.Mesh;
  private mats: THREE.Material[];
  private frame = new THREE.Group();
  private hammer = new THREE.Group();
  private arm = new THREE.Group();
  private armBar: THREE.Mesh;
  private head = new THREE.Group();
  private rope: THREE.Mesh;
  constructor() {
    const pts = PROFILE.map(([r, y]) => new THREE.Vector2(r, y));
    this.mats = [[false, false], [true, false], [true, true]].map(([c, p]) =>
      lam(`bellM${+c}${+p}`, () => ({ map: bronzeTex(c, p), side: THREE.DoubleSide })));
    this.bell = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), this.mats[0]);
    this.bell.castShadow = true; this.bell.receiveShadow = true;
    this.sway.add(this.bell);
    // crown block + canons
    const iron = lam("bellIron", () => ({ color: "#3a3640" })), wood = lam("bellTimber", () => ({ map: timberTex() }));
    const crown = new THREE.Mesh(boxGeo(V(-0.32, -0.02, -0.22), V(0.32, 0.28, 0.22)), iron);
    this.sway.add(crown);
    this.group.add(this.sway);
    // trestles at x = +-2.9 and a headstock beam along x
    const fb = new Batch();
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) fb.add(boxGeo(V(sx * 2.9 - 0.14, -3.9, sz * 0.75 - 0.14), V(sx * 2.9 + 0.14, 0.55, sz * 0.75 + 0.14)), wood);
      fb.add(boxGeo(V(sx * 2.9 - 0.16, 0.3, -0.95), V(sx * 2.9 + 0.16, 0.62, 0.95)), wood);
      fb.add(boxGeo(V(sx * 2.9 - 0.12, -2.6, -0.9), V(sx * 2.9 + 0.12, -2.35, 0.9)), wood);
    }
    fb.add(boxGeo(V(-3.1, 0.28, -0.2), V(3.1, 0.62, 0.2)), wood);
    fb.add(boxGeo(V(-0.12, 0.0, -0.12), V(0.12, 0.3, 0.12)), iron);
    fb.build(this.frame);
    this.group.add(this.frame);
    // the hammer: its own post at the pivot, an arm swinging in the vertical plane at HAMMER_ANG, a head whose face
    // rests on the lip (scaled by weight, growing outward)
    this.hammer.rotation.y = -HAMMER_ANG;
    const hb = new Batch();
    hb.add(boxGeo(V(2.45, -3.9, -0.13), V(2.71, -0.5, 0.13)), wood);
    hb.add(boxGeo(V(2.4, -0.95, -0.2), V(2.76, -0.55, 0.2)), iron);
    hb.build(this.hammer);
    this.arm.position.set(2.58, -0.75, 0);
    this.armBar = new THREE.Mesh(new THREE.BoxGeometry(1, 0.09, 0.09), iron);
    this.arm.add(this.armBar);
    const hc = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.42, 20).rotateZ(Math.PI / 2).translate(0.21, 0, 0), iron);
    hc.castShadow = true;
    this.head.add(hc);
    this.arm.add(this.head);
    this.hammer.add(this.arm);
    this.group.add(this.hammer);
    this.rope = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6).translate(0, 0.5, 0), lam("rope", () => ({ color: "#c9a874" })));
    this.group.add(this.rope);
  }
  update(p: BellPose) {
    this.group.position.set(p.x, p.y, p.z);
    this.bell.rotation.y = p.yaw;
    this.bell.material = this.mats[p.crack ? (p.plaster ? 2 : 1) : 0];
    this.sway.rotation.set(0.006 * p.shake, 0, 0.012 * p.shake);
    this.frame.visible = p.frame;
    this.hammer.visible = p.hammer > 0;
    if (p.hammer > 0) {
      const s = p.hammer;
      // head face on the lip at (LIP + 0.02, -2.0) in hammer space; the arm runs from the pivot to the head's top centre
      const face = new THREE.Vector2(LIP + 0.03 - 2.58, -2.0 + 0.75), hcx = face.x + 0.21 * s, hcy = face.y;
      this.head.position.set(face.x, face.y, 0); this.head.scale.setScalar(s);
      const ay = hcy + 0.2 * s, len = Math.hypot(hcx, ay);
      this.armBar.scale.set(len, 1, 1); this.armBar.position.set(hcx / 2, ay / 2, 0); this.armBar.rotation.z = Math.atan2(ay, hcx);
      this.arm.rotation.z = p.strike * 0.6;
    }
    this.rope.visible = p.rope;
    if (p.rope) { const top = BF + 9 - p.y; this.rope.scale.set(1, Math.max(0.1, top), 1); this.rope.position.set(0, 0.28, 0); }
  }
}

/** a small quarter bell with its own little hammer; ring = shiver amount, strike = 0 rest .. 1 raised */
export class Quarter {
  group = new THREE.Group();
  private sway = new THREE.Group();
  private arm = new THREE.Group();
  constructor(at: [number, number, number], s: number) {
    const m = lam("bellM000", () => ({ map: bronzeTex(false, false), side: THREE.DoubleSide }));
    const b = new THREE.Mesh(new THREE.LatheGeometry(PROFILE.map(([r, y]) => new THREE.Vector2(r * s, y * s)), 40), m);
    b.castShadow = true; b.receiveShadow = true;
    this.sway.add(b);
    const iron = lam("bellIron", () => ({ color: "#3a3640" })), wood = lam("bellTimber", () => ({ map: timberTex() }));
    const fb = new Batch();
    fb.add(boxGeo(V(-1.6 * s - 0.1, 0.05, -0.1), V(1.6 * s + 0.1, 0.25, 0.1)), wood);
    for (const sx of [-1, 1]) fb.add(boxGeo(V(sx * 1.6 * s - 0.1, BF - at[1], -0.1), V(sx * 1.6 * s + 0.1, 0.25, 0.1)), wood);
    fb.build(this.group);
    this.group.add(this.sway);
    // little hammer on the side facing the room centre (+x for the left-hand bells, -x for the right)
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.2, 12).rotateZ(Math.PI / 2), iron);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.75, 0.05).translate(0, -0.375, 0), iron);
    head.position.set(-0.12, -0.75, 0); this.arm.add(bar, head);
    this.arm.position.set(1.37 * s + 0.25, -2.2 * s + 0.75 + 0.1, 0);
    const side = new THREE.Group(); side.add(this.arm);
    side.rotation.y = at[0] < 0 ? 0 : Math.PI;
    this.group.add(side);
    this.group.position.set(...at);
  }
  update(strike: number, ring: number) {
    this.arm.rotation.z = strike * 0.7;
    this.sway.rotation.z = 0.03 * ring;
  }
}
export const QUARTER_S = [0.46, 0.38, 0.42];
export const quarters = () => QUARTER.map((at, i) => new Quarter(at, QUARTER_S[i]));

// ---------------- the tower ----------------
/** honey limestone with gothic panelling: ribs, string courses, paired lancets; 11 m x 22 m per tile */
const towerTex = () => ctex("towerStone", 512, 1024, (g, r) => {
  const W = 512, H = 1024, m = W / 11;
  g.fillStyle = "#d8bd84"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "250,232,190" : "150,115,60"},0.12)`; g.fillRect(r() * W, r() * H, 10 + r() * 30, 4 + r() * 8); }
  // panels: vertical ribs every 1.1 m
  for (let x = 0.55 * m; x < W; x += 1.1 * m) { g.fillStyle = "rgba(120,88,40,0.55)"; g.fillRect(x, 0, 3, H); g.fillStyle = "rgba(255,240,205,0.5)"; g.fillRect(x + 3, 0, 2, H); }
  // string courses every 3.67 m (6 bands per tile)
  for (let k = 0; k < 6; k++) {
    const y = (k * H) / 6;
    g.fillStyle = "#c9a96b"; g.fillRect(0, y, W, 0.25 * m); g.fillStyle = "rgba(110,80,40,0.7)"; g.fillRect(0, y + 0.25 * m, W, 3);
    // trefoil arch heads over each panel
    g.strokeStyle = "rgba(120,88,40,0.55)"; g.lineWidth = 2;
    for (let x = 0.55 * m; x < W - m; x += 1.1 * m) { g.beginPath(); g.arc(x + 0.55 * m, y + 0.95 * m, 0.5 * m, Math.PI, 0); g.stroke(); }
  }
  // paired lancet windows in the middle three panels, every other band
  for (let k = 0; k < 6; k += 2) for (const cx of [W / 2 - 1.1 * m, W / 2, W / 2 + 1.1 * m]) {
    const y0 = (k * H) / 6 + 1.1 * m, w = 0.42 * m, h = 1.9 * m;
    g.fillStyle = "#3d4660";
    g.beginPath(); g.moveTo(cx - w, y0 + h); g.lineTo(cx - w, y0 + 0.4 * m); g.quadraticCurveTo(cx - w, y0, cx, y0 - 0.2 * m); g.quadraticCurveTo(cx + w, y0, cx + w, y0 + 0.4 * m); g.lineTo(cx + w, y0 + h); g.fill();
    g.fillStyle = "rgba(170,200,230,0.35)"; g.fillRect(cx - w + 3, y0 + 0.5 * m, w * 0.6, h - 0.6 * m);
    g.fillStyle = "#c9a96b"; g.fillRect(cx - 2, y0, 4, h);
  }
});
/** a clock face: gilded square surround, opal dial, black hour bars, ornate hands at about ten past ten */
const dialTex = () => ctex("bbDial", 1024, 1024, (g) => {
  const c = 512;
  g.fillStyle = "#cfa64a"; g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = "#b8893a"; for (let i = 0; i < 1024; i += 64) { g.fillRect(i, 0, 6, 1024); g.fillRect(0, i, 1024, 6); }
  g.fillStyle = "#2b2730"; g.beginPath(); g.arc(c, c, 470, 0, 7); g.fill();
  g.fillStyle = "#f8f3e4"; g.beginPath(); g.arc(c, c, 440, 0, 7); g.fill();
  g.strokeStyle = "#2b2730"; g.lineWidth = 10; g.beginPath(); g.arc(c, c, 330, 0, 7); g.stroke();
  for (let k = 0; k < 60; k++) { const a = (k / 60) * Math.PI * 2; g.lineWidth = k % 5 ? 5 : 0; if (k % 5) { g.beginPath(); g.moveTo(c + 420 * Math.cos(a), c + 420 * Math.sin(a)); g.lineTo(c + 395 * Math.cos(a), c + 395 * Math.sin(a)); g.stroke(); } }
  g.fillStyle = "#2b2730";
  for (let k = 0; k < 12; k++) { g.save(); g.translate(c, c); g.rotate((k / 12) * Math.PI * 2); g.fillRect(-14, -425, 28, 85); if (k % 3 === 0) g.fillRect(-34, -425, 14, 85), g.fillRect(20, -425, 14, 85); g.restore(); }
  const hand = (a: number, L: number, w: number) => { g.save(); g.translate(c, c); g.rotate(a); g.beginPath(); g.moveTo(-w, 40); g.lineTo(-w * 0.6, -L * 0.7); g.lineTo(-w * 1.6, -L * 0.78); g.lineTo(0, -L); g.lineTo(w * 1.6, -L * 0.78); g.lineTo(w * 0.6, -L * 0.7); g.lineTo(w, 40); g.fill(); g.restore(); };
  hand(-Math.PI * 2 * (1.83 / 12), 260, 14); hand(Math.PI * 2 * (10 / 60), 390, 9);
  g.fillStyle = "#cfa64a"; g.beginPath(); g.arc(c, c, 30, 0, 7); g.fill();
});
export const TOWER_TOP = BF + 9 + 17;
/** the clock tower centred at (x, z): shaft, clock stage, open belfry, spire */
export const buildTower = (root: THREE.Object3D, x: number, z: number) => {
  const b = new Batch(), roofB = new Batch(), h = 5.5;
  const st = lam("towerStone", () => ({ map: towerTex() }));
  const trim = lam("towerTrim", () => ({ color: "#cfae70" }));
  const gold = lam("towerGold", () => ({ color: "#e2b244" }));
  const slate = lam("spireSlate", () => ({ map: roofHD("#5f6e8c", true) }));
  const dial = lam("bbDial", () => ({ map: dialTex() }));
  const floor = lam("belfryFloor", () => ({ map: planksHD() }));
  const S = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material = st, tile = 0, bb = b) => bb.add(boxGeo(V(x + x0, y0, z + z0), V(x + x1, y1, z + z1), tile), m);
  // shaft with corner buttresses
  const y0 = D0 - 0.2, yC = D0 + 50, yB = BF;
  // shaft faces: towerTex tile is 11 x 22 m
  for (const [a, bq, c, d] of [
    [V(x - h, y0, z + h), V(x + h, y0, z + h), V(x + h, yC, z + h), V(x - h, yC, z + h)],
    [V(x + h, y0, z - h), V(x - h, y0, z - h), V(x - h, yC, z - h), V(x + h, yC, z - h)],
    [V(x - h, y0, z - h), V(x - h, y0, z + h), V(x - h, yC, z + h), V(x - h, yC, z - h)],
    [V(x + h, y0, z + h), V(x + h, y0, z - h), V(x + h, yC, z - h), V(x + h, yC, z + h)],
  ] as THREE.Vector3[][]) b.add(quad(a, bq, c, d, 1, (yC - y0) / 22), st);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) S(sx * h - 0.45, sx * h + 0.45, y0, yC + 0.4, sz * h - 0.45, sz * h + 0.45, trim);
  S(-h - 0.4, h + 0.4, y0, D0 + 1.2, -h - 0.4, h + 0.4, trim);
  // clock stage, a little wider, four dials
  S(-h - 0.5, h + 0.5, yC, yC + 0.6, -h - 0.5, h + 0.5, trim);
  S(-h - 0.3, h + 0.3, yC + 0.6, yB - 0.6, -h - 0.3, h + 0.3, st, 11);
  const dy0 = yC + 1.0, dy1 = yB - 1.0, dw = 5.1, o = h + 0.31;
  b.add(quad(V(x - dw, dy0, z + o), V(x + dw, dy0, z + o), V(x + dw, dy1, z + o), V(x - dw, dy1, z + o)), dial);
  b.add(quad(V(x + dw, dy0, z - o), V(x - dw, dy0, z - o), V(x - dw, dy1, z - o), V(x + dw, dy1, z - o)), dial);
  b.add(quad(V(x - o, dy0, z - dw), V(x - o, dy0, z + dw), V(x - o, dy1, z + dw), V(x - o, dy1, z - dw)), dial);
  b.add(quad(V(x + o, dy0, z + dw), V(x + o, dy0, z - dw), V(x + o, dy1, z - dw), V(x + o, dy1, z + dw)), dial);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    S(sx * (h + 0.3) - 0.5, sx * (h + 0.3) + 0.5, yC, yB + 0.2, sz * (h + 0.3) - 0.5, sz * (h + 0.3) + 0.5, trim);
    roofB.add(new THREE.ConeGeometry(0.55, 2.4, 4).rotateY(Math.PI / 4).translate(x + sx * (h + 0.3), yB + 1.4, z + sz * (h + 0.3)), slate);
  }
  // belfry: floor, a low sill, corner piers, two mullions per face, pointed-arch spandrels, a cornice and ceiling
  S(-h - 0.6, h + 0.6, yB - 0.6, yB, -h - 0.6, h + 0.6, trim);
  S(-h + 0.2, h - 0.2, yB - 0.02, yB + 0.02, -h + 0.2, h - 0.2, floor, 4);
  const top = yB + 9, sp0 = yB + 5.4, sp1 = yB + 7.0;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) S(sx * h - 0.7, sx * h + 0.7, yB, top, sz * h - 0.7, sz * h + 0.7, st, 2);
  const arch = lam("archStone", () => ({ color: "#d2b67c", side: THREE.DoubleSide }));
  const bays: [number, number][] = [[-h + 0.7, -1.95], [-1.45, 1.45], [1.95, h - 0.7]];
  for (const face of [0, 1, 2, 3]) {
    const M = new THREE.Matrix4().makeRotationY((face * Math.PI) / 2).setPosition(x, 0, z);
    for (const m of [-1.7, 1.7]) b.add(boxGeo(V(m - 0.25, yB, h - 0.45), V(m + 0.25, top, h + 0.05), 2), st, M);
    b.add(boxGeo(V(-h, sp1, h - 0.45), V(h, top, h + 0.1), 3), st, M);
    b.add(boxGeo(V(-h, yB, h - 0.4), V(h, yB + 0.45, h + 0.1), 3), trim, M);
    for (const [a0, a1] of bays) {
      const mid = (a0 + a1) / 2;
      b.add(tri(V(a0, sp0, h - 0.2), V(mid, sp1, h - 0.2), V(a0, sp1, h - 0.2)), arch, M);
      b.add(tri(V(a1, sp0, h - 0.2), V(a1, sp1, h - 0.2), V(mid, sp1, h - 0.2)), arch, M);
    }
  }
  S(-h - 0.6, h + 0.6, top, top + 0.7, -h - 0.6, h + 0.6, trim, 0, roofB);
  // spire: steep slate pyramid, gold ridges, a lantern and a finial
  roofB.add(new THREE.ConeGeometry((h + 0.4) * Math.SQRT2, 13, 4, 1, true).rotateY(Math.PI / 4).translate(x, top + 0.7 + 6.5, z), slate);
  roofB.add(boxGeo(V(x - 1.0, top + 10.5, z - 1.0), V(x + 1.0, top + 13.2, z + 1.0)), gold);
  roofB.add(new THREE.ConeGeometry(1.25, 3.6, 4).rotateY(Math.PI / 4).translate(x, top + 15.0, z), slate);
  roofB.add(new THREE.CylinderGeometry(0.08, 0.12, 2.0, 6).translate(x, top + 17.6, z), gold);
  roofB.add(new THREE.SphereGeometry(0.28, 10, 8).translate(x, top + 16.9, z), gold);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) roofB.add(new THREE.ConeGeometry(0.45, 3.2, 4).rotateY(Math.PI / 4).translate(x + sx * (h + 0.3), top + 2.2, z + sz * (h + 0.3)), gold);
  b.build(root);
  roofB.build(root, false); // the roof does not shade the belfry: the bell room reads lit
};
