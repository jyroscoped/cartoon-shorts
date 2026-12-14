// The hero of "Mary Had a Little Machine", our own cartoon version (no plans copied): the tinfoil phonograph on a small
// table (a wooden base, two iron posts, a grooved brass cylinder on a threaded shaft with a crank, a speaking horn on an
// arm with its trembling disc and needle; the tinfoil wrap, whole or torn). Posed every frame from story.ts propPose.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { rep, planksHD } from "../../engine/paint";
import { TABLE, TABLE_H, PropPose, V3 } from "./story";

const wood = () => lam("phonoWood", () => ({ map: rep(planksHD(), 0.2, 0.2), color: "#8a5a3a" }));
const woodT = () => lam("tableWood", () => ({ map: rep(planksHD(), 0.4, 0.4), color: "#a8784e" }));
const iron = () => lam("phonoIron", () => ({ color: "#3a3e48" }));
const brass = () => lam("brass", () => ({ color: "#d9a441" }));
const brassD = () => lam("brassD", () => ({ color: "#a87a2a" }));
const foilM = () => lam("tinfoil", () => ({ color: "#dfe4ea" }));
const shadowAll = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
const cyl = (r0: number, r1: number, h: number, n = 24) => new THREE.CylinderGeometry(r0, r1, h, n);

const makeTable = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(new THREE.BoxGeometry(1.0, 0.05, 0.62).translate(0, TABLE_H - 0.025, 0), woodT());
  for (const [x, z] of [[-0.44, -0.26], [0.44, -0.26], [-0.44, 0.26], [0.44, 0.26]] as const) b.add(cyl(0.025, 0.02, TABLE_H - 0.05, 8).translate(x, (TABLE_H - 0.05) / 2, z), woodT());
  b.add(new THREE.BoxGeometry(0.9, 0.06, 0.02).translate(0, TABLE_H - 0.09, 0.28), woodT());
  b.build(g, true); shadowAll(g);
  return g;
};

/** the machine, origin at the table top, the shaft along x */
const makeMachine = () => {
  const g = new THREE.Group();
  const base = new THREE.Group(), bb = new Batch();
  bb.add(new THREE.BoxGeometry(0.62, 0.06, 0.3).translate(0, 0.03, 0), wood());
  for (const x of [-0.26, 0.26]) bb.add(new THREE.BoxGeometry(0.04, 0.2, 0.06).translate(x, 0.16, 0), iron());
  bb.build(base, true); g.add(base);
  // the cylinder and its threaded shaft (turn together)
  const drum = new THREE.Group(), db = new Batch();
  db.add(cyl(0.012, 0.012, 0.62, 10).rotateZ(Math.PI / 2), iron());
  db.add(cyl(0.07, 0.07, 0.3, 32).rotateZ(Math.PI / 2), brass());
  for (let k = 0; k < 14; k++) db.add(cyl(0.0712, 0.0712, 0.006, 32).rotateZ(Math.PI / 2).translate(-0.14 + k * 0.0215, 0, 0), brassD());
  db.add(new THREE.BoxGeometry(0.03, 0.02, 0.02).translate(0.1, 0.07, 0), brassD()); // a seam mark so the turn reads
  db.build(drum, true); drum.position.y = 0.2; g.add(drum);
  // the crank: an arm and a handle on the right end of the shaft (turns with the shaft)
  const crank = new THREE.Group(), cb = new Batch();
  cb.add(new THREE.BoxGeometry(0.012, 0.11, 0.02).translate(0, -0.045, 0), iron());
  cb.add(cyl(0.012, 0.012, 0.07, 10).rotateZ(Math.PI / 2).translate(0.035, -0.095, 0), lam("crankKnob", () => ({ color: "#2b2730" })));
  cb.build(crank, true); crank.position.set(0.32, 0.2, 0); g.add(crank);
  // the speaking arm: a bracket from the back, the disc and its mouthpiece horn, the needle under the disc
  const arm = new THREE.Group(), ab = new Batch();
  ab.add(new THREE.BoxGeometry(0.03, 0.2, 0.03).translate(0, 0.16, -0.13), iron());
  ab.add(new THREE.BoxGeometry(0.03, 0.03, 0.13).translate(0, 0.26, -0.07), iron());
  ab.add(cyl(0.045, 0.045, 0.02, 20).translate(0, 0.29, 0), brass());
  ab.build(arm, true); g.add(arm);
  const horn = new THREE.Group(), hb = new Batch();
  hb.add(cyl(0.16, 0.035, 0.34, 32, ).translate(0, 0.17, 0), lam("hornBrass", () => ({ color: "#e0b050", side: THREE.DoubleSide })));
  hb.add(cyl(0.161, 0.161, 0.015, 32, ).translate(0, 0.335, 0), brassD());
  hb.add(cyl(0.15, 0.03, 0.3, 32, ).translate(0, 0.19, 0), lam("hornThroat", () => ({ color: "#3a2a1a", side: THREE.BackSide })));
  hb.add(new THREE.TorusGeometry(0.162, 0.014, 8, 40).rotateX(Math.PI / 2).translate(0, 0.342, 0), brass());
  hb.build(horn, true); horn.position.set(0, 0.3, 0); horn.rotation.x = 0.95; arm.add(horn);
  const needle = new THREE.Group(), nb = new Batch();
  nb.add(new THREE.ConeGeometry(0.008, 0.03, 8).rotateX(Math.PI).translate(0, 0.27, 0), iron());
  nb.build(needle, true); arm.add(needle);
  // the tinfoil: a whole wrap, and a torn one (a strip gone, a curled flap)
  const foil = new THREE.Group(), fb = new Batch();
  fb.add(cyl(0.0735, 0.0735, 0.28, 32, ).rotateZ(Math.PI / 2), foilM());
  fb.build(foil, true); drum.add(foil);
  const torn = new THREE.Group(), tb = new Batch();
  tb.add(new THREE.CylinderGeometry(0.0735, 0.0735, 0.28, 32, 1, true, 0, 4.2).rotateZ(Math.PI / 2), lam("tinfoilT", () => ({ color: "#dfe4ea", side: THREE.DoubleSide })));
  tb.add(new THREE.PlaneGeometry(0.12, 0.08).rotateX(-0.6).translate(0.04, 0.09, 0.06), lam("tinfoilT", () => ({ color: "#dfe4ea", side: THREE.DoubleSide })));
  tb.build(torn, true); drum.add(torn);
  shadowAll(g);
  return { g, drum, crank, arm, horn, needle, foil, torn };
};

export class Hero {
  group = new THREE.Group();
  private table = makeTable();
  private m = makeMachine();
  constructor() { this.group.add(this.table, this.m.g); }
  update(_id: number, p: PropPose) {
    const at = p.place;
    this.table.visible = this.m.g.visible = !!at;
    if (!at) return;
    this.table.position.set(at[0] + TABLE[0], at[1], at[2] + TABLE[2]);
    this.m.g.position.set(at[0] + TABLE[0], at[1] + TABLE_H, at[2] + TABLE[2]);
    this.m.drum.visible = p.parts >= 1;
    this.m.crank.visible = p.parts >= 2;
    this.m.arm.visible = p.parts >= 3;
    this.m.needle.visible = p.parts >= 4;
    this.m.drum.rotation.x = -p.spin;
    this.m.crank.rotation.x = -p.spin;
    this.m.arm.position.x = 0.12 - 0.24 * p.arm;
    this.m.foil.visible = p.foil === 1;
    this.m.torn.visible = p.foil === 2;
  }
}
export type { V3 };
