// The 1783 hot-air balloon, our own cartoon version: a sky-blue envelope painted with gold bands, suns and garlands,
// a gold neck skirt, a round wicker basket on eight ropes, built once and posed every frame. Local frame: the neck
// (open bottom of the envelope) at y = 0, the crown at y = H. `fill` 0 = empty cloth hanging from its top rope,
// 1 = round and tight. Also the launch stage (octagonal timber platform, two tall masts, a fire pit with a brazier).
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "./build";
import { ctex } from "./paint";
import { NOINK } from "./ink";

export type BalloonPose = { x: number; y: number; z: number; fill: number; roll: number; yaw: number; basket: boolean; t: number };
export const H = 17.5; // envelope height (m)
const PROFILE: [number, number][] = [[1.5, 0], [1.9, 1.2], [3.0, 3.6], [4.4, 6.4], [5.5, 9.2], [6.0, 11.6], [5.8, 13.6], [4.9, 15.4], [3.2, 16.8], [1.4, 17.35], [0.0, 17.5]];
export const BASKET_DROP = 3.2; // neck to basket rim (m)
export const BASKET_R = 0.9;

const envTex = () => ctex("balloonEnv", 1024, 1024, (g) => {
  // u around (8 gores), v from the neck (0) to the crown (1); the canvas y axis is flipped (v=1 at the top)
  const S = 1024, Y = (v: number) => S * (1 - v);
  g.fillStyle = "#3f8fd8"; g.fillRect(0, 0, S, S);
  const gold = "#f2c230", dk = "#c9902a";
  // gore seams
  g.strokeStyle = "rgba(20,40,90,0.35)"; g.lineWidth = 4;
  for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo((i * S) / 8, 0); g.lineTo((i * S) / 8, S); g.stroke(); }
  // bands
  for (const [v, h] of [[0.06, 26], [0.36, 18], [0.6, 30], [0.84, 16]] as const) { g.fillStyle = gold; g.fillRect(0, Y(v) - h / 2, S, h); g.fillStyle = dk; g.fillRect(0, Y(v) + h / 2 - 4, S, 4); }
  // suns in the wide middle zone
  for (let i = 0; i < 8; i++) {
    const cx = (i + 0.5) * (S / 8), cy = Y(0.48);
    g.fillStyle = gold;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      g.beginPath(); g.moveTo(cx + Math.cos(a - 0.16) * 30, cy + Math.sin(a - 0.16) * 30); g.lineTo(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52); g.lineTo(cx + Math.cos(a + 0.16) * 30, cy + Math.sin(a + 0.16) * 30); g.fill();
    }
    g.beginPath(); g.arc(cx, cy, 30, 0, Math.PI * 2); g.fill();
    g.fillStyle = dk; g.beginPath(); g.arc(cx - 9, cy - 4, 4, 0, 7); g.arc(cx + 9, cy - 4, 4, 0, 7); g.fill();
    g.strokeStyle = dk; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy + 4, 12, 0.3, Math.PI - 0.3); g.stroke();
  }
  // garlands (swags) under the top band
  g.strokeStyle = gold; g.lineWidth = 12;
  for (let i = 0; i < 16; i++) { const x0 = (i * S) / 16; g.beginPath(); g.moveTo(x0, Y(0.8)); g.quadraticCurveTo(x0 + S / 32, Y(0.73), x0 + S / 16, Y(0.8)); g.stroke(); }
  // stars near the crown
  g.fillStyle = gold;
  for (let i = 0; i < 16; i++) { const cx = (i + 0.5) * (S / 16), cy = Y(0.92); g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 7 : 16, a = (k / 10) * Math.PI * 2 - Math.PI / 2; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.fill(); }
  // flourishes in the lower cone
  g.strokeStyle = gold; g.lineWidth = 8;
  for (let i = 0; i < 8; i++) { const cx = (i + 0.5) * (S / 8); g.beginPath(); g.arc(cx - 18, Y(0.22), 18, 0, Math.PI * 1.5); g.stroke(); g.beginPath(); g.arc(cx + 18, Y(0.22), 18, Math.PI * 1.5, Math.PI * 3, true); g.stroke(); }
});
const wickerTex = () => ctex("wicker", 256, 128, (g, r) => {
  g.fillStyle = "#c9955a"; g.fillRect(0, 0, 256, 128);
  for (let y = 0; y < 128; y += 8) for (let x = 0; x < 256; x += 16) {
    g.fillStyle = ((x / 16 + y / 8) % 2) ? "#b07a42" : "#d9a868"; g.fillRect(x + r() * 2, y, 14, 7);
  }
  g.fillStyle = "rgba(60,30,10,0.5)"; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 3, 128);
});
const plankTex = () => ctex("stagePlank", 512, 256, (g, r) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = ["#a8763f", "#b9854a", "#9c6c3a", "#b27f46"][Math.floor(r() * 4)]; g.fillRect(0, i * 32, 512, 32); g.fillStyle = "rgba(40,20,10,.7)"; g.fillRect(0, i * 32, 512, 3); }
});

export class Balloon {
  group = new THREE.Group();
  env: THREE.Mesh;
  private base: Float32Array;
  private basket = new THREE.Group();
  private ropes: THREE.Mesh[] = [];

  constructor() {
    const G = this.group;
    const pts = PROFILE.map(([r, y]) => new THREE.Vector2(r, y));
    const geo = new THREE.LatheGeometry(pts, 48);
    // LatheGeometry v runs along the profile; remap uv.y to height so the painted bands stay level
    const uv = geo.attributes.uv as THREE.BufferAttribute, pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setY(i, pos.getY(i) / H);
    geo.computeVertexNormals();
    this.base = Float32Array.from(pos.array as Float32Array);
    this.env = new THREE.Mesh(geo, lam("balloonEnv", () => ({ map: envTex(), side: THREE.DoubleSide })));
    this.env.castShadow = true; this.env.receiveShadow = true;
    G.add(this.env);
    const b = new Batch();
    const goldM = lam("balloonGold", () => ({ color: "#f2c230" })), redM = lam("balloonRed", () => ({ color: "#c0353a" }));
    // neck skirt
    b.add(new THREE.CylinderGeometry(1.55, 1.7, 0.7, 24, 1, true).translate(0, -0.2, 0), redM);
    b.add(new THREE.TorusGeometry(1.68, 0.08, 6, 32).rotateX(Math.PI / 2).translate(0, -0.55, 0), goldM);
    b.build(G);
    // basket + ropes (own group so it can hide)
    const wick = lam("wicker", () => ({ map: wickerTex() }));
    const bb = new Batch(), by = -BASKET_DROP;
    bb.add(new THREE.CylinderGeometry(BASKET_R, BASKET_R * 0.85, 1.0, 20, 1, true).translate(0, by - 0.5, 0), wick);
    bb.add(new THREE.CylinderGeometry(BASKET_R * 0.85, BASKET_R * 0.85, 0.08, 20).translate(0, by - 1.0, 0), wick);
    bb.add(new THREE.TorusGeometry(BASKET_R, 0.07, 6, 24).rotateX(Math.PI / 2).translate(0, by, 0), lam("wickRim", () => ({ color: "#8a5a35" })));
    bb.build(this.basket);
    const rope = lam("bRope", () => ({ color: "#4a3426" }));
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2, top = V(Math.cos(a) * 1.6, -0.5, Math.sin(a) * 1.6), bot = V(Math.cos(a) * BASKET_R, by, Math.sin(a) * BASKET_R);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, top.distanceTo(bot), 4), rope);
      m.position.copy(top).add(bot).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), bot.clone().sub(top).normalize());
      m.layers.set(NOINK); this.basket.add(m); this.ropes.push(m);
    }
    G.add(this.basket);
    G.rotation.order = "YXZ";
    G.traverse((o) => { o.frustumCulled = false; const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = true; });
  }

  /** fill 0..1: cloth hangs from the crown in folds at 0, round at 1; breathing ripple on the cloth while filling */
  update(p: BalloonPose) {
    const G = this.group;
    G.position.set(p.x, p.y, p.z); G.rotation.set(0, p.yaw, p.roll, "YXZ");
    this.basket.visible = p.basket;
    const a = this.env.geometry.attributes.position as THREE.BufferAttribute, B = this.base, f = p.fill;
    for (let i = 0; i < a.count; i++) {
      const x0 = B[i * 3], y0 = B[i * 3 + 1], z0 = B[i * 3 + 2], r0 = Math.hypot(x0, z0), th = Math.atan2(z0, x0);
      const sag = 1 - f, h = y0 / H;
      // empty: a limp cloth hanging from the top rope, the neck ring held open, deep vertical folds
      const rE = 0.2 + 0.6 * (1 - Math.min(1, h / 0.15)) ** 2;
      const fold = 1 + sag * 0.35 * Math.sin(th * 8 + h * 3) + (f > 0.02 && f < 0.98 ? 0.03 * Math.sin(th * 5 + p.t * 3 + h * 6) : 0);
      const rs = (rE + (1 - rE) * f ** 0.8) * fold, yy = y0 - sag * 0.6 * Math.sin(h * Math.PI);
      a.setXYZ(i, Math.cos(th) * r0 * rs, yy, Math.sin(th) * r0 * rs);
    }
    a.needsUpdate = true; this.env.geometry.computeVertexNormals();
  }
}

/** the launch stage at (x, z): octagonal deck 1.4 m up with a square hole over the fire pit, steps, two 22 m masts */
export const STAGE_H = 1.4;
export const buildStage = (root: THREE.Object3D, x: number, z: number, y0: number) => {
  const b = new Batch();
  const plank = lam("stagePlank", () => ({ map: plankTex() })), post = lam("stagePost", () => ({ color: "#7a4e2e" }));
  const red = lam("stageRed", () => ({ color: "#b5323a" })), gold = lam("stageGold", () => ({ color: "#e6b23a" }));
  const R = 6.2, top = y0 + STAGE_H;
  // deck as 4 slabs around a 2.4 m hole
  for (const [x0, z0, x1, z1] of [[-R, -R, R, -1.2], [-R, 1.2, R, R], [-R, -1.2, -1.2, 1.2], [1.2, -1.2, R, 1.2]] as const)
    b.add(boxGeo(V(x + x0, top - 0.2, z + z0), V(x + x1, top, z + z1), 2), plank);
  // red skirt with a gold band
  for (const [ax, az, bx, bz] of [[-R, -R, R, -R], [R, -R, R, R], [R, R, -R, R], [-R, R, -R, -R]] as const) {
    const g = new THREE.PlaneGeometry(Math.hypot(bx - ax, bz - az), STAGE_H - 0.2);
    const m = new THREE.Matrix4().makeRotationY(-Math.atan2(bz - az, bx - ax)).setPosition(x + (ax + bx) / 2, y0 + (STAGE_H - 0.2) / 2, z + (az + bz) / 2);
    const n = V(-(bz - az), 0, bx - ax).normalize().multiplyScalar(0.01);
    m.elements[12] += n.x; m.elements[14] += n.z;
    b.add(g, red, m);
  }
  for (const s of [-1, 1]) {
    b.add(boxGeo(V(x - R - 0.05, top - 0.35, z + s * R - 0.05), V(x + R + 0.05, top - 0.2, z + s * R + 0.05)), gold);
    b.add(boxGeo(V(x + s * R - 0.05, top - 0.35, z - R - 0.05), V(x + s * R + 0.05, top - 0.2, z + R + 0.05)), gold);
  }
  // steps on the -z side
  for (let k = 0; k < 4; k++) b.add(boxGeo(V(x - 1.2, y0, z - R - 1.6 + k * 0.4), V(x + 1.2, y0 + 0.35 * (k + 1), z - R - 1.2 + k * 0.4)), plank);
  // masts on +-x with a crossbar rope at the top
  for (const s of [-1, 1]) {
    b.add(new THREE.CylinderGeometry(0.22, 0.32, 23, 10).translate(0, 11.5, 0), post, new THREE.Matrix4().makeTranslation(x + s * 8.5, y0, z));
    b.add(new THREE.SphereGeometry(0.4, 10, 8), gold, new THREE.Matrix4().makeTranslation(x + s * 8.5, y0 + 23.2, z));
  }
  // fire pit: stone ring + brazier on the ground under the hole
  b.add(new THREE.CylinderGeometry(1.0, 1.15, 0.6, 16).translate(0, 0.3, 0), lam("pitStone", () => ({ color: "#8a8076" })), new THREE.Matrix4().makeTranslation(x, y0, z));
  b.add(new THREE.CylinderGeometry(0.85, 0.85, 0.1, 16).translate(0, 0.62, 0), lam("pitCoal", () => ({ color: "#2a1c16" })), new THREE.Matrix4().makeTranslation(x, y0, z));
  b.build(root);
  const rope = lam("mastRope", () => ({ color: "#3a2a20" }));
  const g = new THREE.CylinderGeometry(0.04, 0.04, 17, 4).rotateZ(Math.PI / 2);
  const m = new THREE.Mesh(g, rope); m.position.set(x, y0 + 22.6, z); m.layers.set(NOINK); root.add(m);
  return m;
};

