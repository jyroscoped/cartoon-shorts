// The hero of "A Carpenter Beat the Astronomers", our own cartoon versions (no plans copied): Harrison's workbench; a tall wooden case
// clock on the workshop's back wall; three sea clocks standing on the floor behind the bench, each a wooden cabinet with a
// white dial and two brass dumbbell balances on top that rock to and fro (they grow in one by one); the Board's long
// table with a green cloth, papers and an inkpot; an astronomer's telescope on a tripod by the window. Posed every frame
// from story.ts propPose.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { rep, planksHD } from "../../engine/paint";
import { TABLE, TABLE_H, CASE, BOARD, PropPose, V3 } from "./story";

const woodT = () => lam("tableWood", () => ({ map: rep(planksHD(), 0.4, 0.4), color: "#a8784e" }));
const woodD = () => lam("standWood", () => ({ map: rep(planksHD(), 0.2, 0.2), color: "#6a4a32" }));
const woodR = () => lam("caseWood", () => ({ map: rep(planksHD(), 0.25, 0.5), color: "#8a5a36" }));
const iron = () => lam("standIron", () => ({ color: "#3a3e48" }));
const brass = () => lam("brass", () => ({ color: "#d9a441" }));
const dialM = () => lam("dialWhite", () => ({ color: "#f6f0e0" }));
const inkM = () => lam("dialInk", () => ({ color: "#2b2730" }));
const shadowAll = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
const cyl = (r0: number, r1: number, h: number, n = 24) => new THREE.CylinderGeometry(r0, r1, h, n);
/** a clock dial facing +z at (x, y, z), radius r: white disc, a brass rim, two hands */
const dial = (b: Batch, x: number, y: number, z: number, r: number, hA = 0.6, hB = 2.4) => {
  b.add(cyl(r * 1.08, r * 1.08, 0.012, 32).rotateX(Math.PI / 2).translate(x, y, z), brass());
  b.add(cyl(r, r, 0.016, 32).rotateX(Math.PI / 2).translate(x, y, z + 0.002), dialM());
  for (const [a, L, w] of [[hA, 0.55, 0.05], [hB, 0.8, 0.035]] as const)
    b.add(new THREE.BoxGeometry(w * r * 2, L * r, 0.006).translate(0, (L * r) / 2, 0).rotateZ(-a).translate(x, y, z + 0.014), inkM());
  b.add(cyl(r * 0.08, r * 0.08, 0.02, 12).rotateX(Math.PI / 2).translate(x, y, z + 0.014), inkM());
};

const makeBench = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(new THREE.BoxGeometry(1.1, 0.06, 0.66).translate(0, TABLE_H - 0.03, 0), woodT());
  for (const [x, z] of [[-0.48, -0.28], [0.48, -0.28], [-0.48, 0.28], [0.48, 0.28]] as const) b.add(new THREE.BoxGeometry(0.06, TABLE_H - 0.06, 0.06).translate(x, (TABLE_H - 0.06) / 2, z), woodT());
  // tools: a little vice, gear wheels, a file
  b.add(new THREE.BoxGeometry(0.1, 0.08, 0.08).translate(0.36, TABLE_H + 0.04, -0.15), iron());
  for (const [x, r] of [[-0.2, 0.07], [-0.05, 0.045], [0.1, 0.06]] as const) b.add(cyl(r, r, 0.012, 20).translate(x, TABLE_H + 0.006, 0.1), brass());
  b.add(new THREE.BoxGeometry(0.2, 0.012, 0.025).translate(0.25, TABLE_H + 0.006, 0.18), iron());
  b.build(g, true); shadowAll(g);
  return g;
};

/** the tall wooden case clock (against the back wall, facing +z) with a swinging pendulum seen through a window */
const makeCase = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(new THREE.BoxGeometry(0.56, 0.4, 0.34).translate(0, 0.2, 0), woodR());
  b.add(new THREE.BoxGeometry(0.44, 1.2, 0.28).translate(0, 1.0, 0), woodR());
  b.add(new THREE.BoxGeometry(0.56, 0.5, 0.34).translate(0, 1.85, 0), woodR());
  b.add(new THREE.BoxGeometry(0.62, 0.06, 0.38).translate(0, 2.13, 0), woodD());
  b.add(new THREE.BoxGeometry(0.2, 0.8, 0.01).translate(0, 1.0, 0.141), lam("caseWindow", () => ({ color: "#3a2a20" })));
  dial(b, 0, 1.85, 0.172, 0.19, 0.9, 3.6);
  b.build(g, true);
  const pend = new THREE.Group(), pb = new Batch();
  pb.add(new THREE.BoxGeometry(0.012, 0.6, 0.01).translate(0, -0.3, 0), brass());
  pb.add(cyl(0.06, 0.06, 0.02, 20).rotateX(Math.PI / 2).translate(0, -0.62, 0), brass());
  pb.build(pend, true);
  pend.position.set(0, 1.55, 0.15);
  g.add(pend);
  shadowAll(g);
  return { g, pend };
};

/** a sea clock: a wooden cabinet (w x h) with a dial, and two brass dumbbell balances on top that rock */
const makeSea = (w: number, h: number, wood: string) => {
  const g = new THREE.Group(), b = new Batch(), LG = 0.55;
  const m = lam("sea" + wood, () => ({ map: rep(planksHD(), 0.25, 0.4), color: wood }));
  for (const [x, z] of [[-w / 2 + 0.04, -0.16], [w / 2 - 0.04, -0.16], [-w / 2 + 0.04, 0.16], [w / 2 - 0.04, 0.16]] as const) b.add(new THREE.BoxGeometry(0.05, LG, 0.05).translate(x, LG / 2, z), m);
  b.add(new THREE.BoxGeometry(w, h, 0.42).translate(0, LG + h / 2, 0), m);
  b.add(new THREE.BoxGeometry(w + 0.06, 0.05, 0.48).translate(0, LG + h, 0), woodD());
  dial(b, 0, LG + h * 0.55, 0.215, Math.min(w, h) * 0.3, 1.2, 4.4);
  b.build(g, true);
  const bal: THREE.Group[] = [];
  for (const sx of [-1, 1]) {
    const k = new THREE.Group(), kb = new Batch();
    kb.add(cyl(0.012, 0.012, w * 0.8, 8).rotateZ(Math.PI / 2), brass());
    for (const e of [-1, 1]) kb.add(new THREE.SphereGeometry(0.06, 16, 12).translate((e * w * 0.4), 0, 0), brass());
    kb.add(cyl(0.015, 0.015, 0.2, 8).translate(0, -0.1, 0), brass());
    kb.build(k, true);
    k.position.set(0, LG + h + 0.22, sx * 0.1);
    g.add(k); bal.push(k);
  }
  shadowAll(g);
  return { g, bal };
};

/** the Board's long table (green cloth, papers, an inkpot and quill) */
const makeBoard = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(new THREE.BoxGeometry(2.4, 0.06, 0.8).translate(0, 0.78, 0), woodD());
  b.add(new THREE.BoxGeometry(2.42, 0.4, 0.82).translate(0, 0.56, 0), lam("baize", () => ({ color: "#3f6a4a" })));
  for (const [x, a] of [[-0.7, 0.2], [-0.15, -0.1], [0.5, 0.15], [0.85, -0.25]] as const) b.add(new THREE.BoxGeometry(0.3, 0.008, 0.22).rotateY(a).translate(x, 0.815, 0.05), lam("letterPaper", () => ({ color: "#f4ecd8" })));
  b.add(cyl(0.04, 0.05, 0.07, 12).translate(0.2, 0.845, -0.15), inkM());
  b.add(cyl(0.006, 0.014, 0.3, 6).translate(0, 0.15, 0).rotateZ(-0.35).translate(0.2, 0.83, -0.15), lam("quill", () => ({ color: "#f6f2ea" })));
  b.build(g, true); shadowAll(g);
  return g;
};
/** the astronomer's telescope: a brass tube on a wooden tripod, pointing up at the window */
const makeScope = () => {
  const g = new THREE.Group(), b = new Batch();
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; b.add(cyl(0.015, 0.02, 1.3, 8).translate(0, 0.65, 0).rotateZ(0.25).rotateY(a), woodD()); }
  b.add(cyl(0.05, 0.065, 1.0, 20).rotateX(-1.0).translate(0, 1.4, -0.2), brass());
  b.add(cyl(0.07, 0.07, 0.06, 20).rotateX(-1.0).translate(0, 1.82, -0.48), brass());
  b.build(g, true); shadowAll(g);
  return g;
};

export class Hero {
  group = new THREE.Group();
  private bench = makeBench();
  private cas = makeCase();
  private sea = [makeSea(0.6, 0.75, "#d8a060"), makeSea(0.5, 0.6, "#c88a50"), makeSea(0.4, 0.45, "#e0b070")];
  private board = makeBoard();
  private scope = makeScope();
  constructor() { this.group.add(this.bench, this.cas.g, ...this.sea.map((s) => s.g), this.board, this.scope); }
  update(_id: number, p: PropPose) {
    const at = p.place;
    const put = (o: THREE.Object3D, v: boolean, d: V3) => { o.visible = !!at && v; if (at) o.position.set(at[0] + d[0], at[1] + d[1], at[2] + d[2]); };
    put(this.bench, p.shop, TABLE);
    put(this.cas.g, p.shop, CASE);
    this.cas.pend.rotation.z = 0.12 * Math.sin(p.t * Math.PI);
    const xs = [-0.3, 0.25, 0.75];
    this.sea.forEach((s, i) => {
      const k = p.h[i];
      put(s.g, p.shop && k > 0.02, [TABLE[0] + xs[i], 0, TABLE[2] - 1.0]);
      s.g.scale.setScalar(Math.max(0.02, k));
      s.bal.forEach((b, j) => { b.rotation.y = 0.35 * Math.sin(p.t * 2.4 + j * Math.PI + i); });
    });
    put(this.board, p.board, BOARD);
    put(this.scope, p.scope, [0.5, 0, -1.6]);
  }
}
export type { V3 };
