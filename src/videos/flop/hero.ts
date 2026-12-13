// The heroes of "He Jumped Backwards and Won", our own cartoon versions: the high jump rig (two striped standards, a
// thin bar that rises and falls, the old sand-and-sawdust pit, the big blue foam mats that slide in), repeated in rows
// for the later Olympics. Posed every frame from story.ts propPose.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { BAR_HALF, PIT_X0, PIT_X1, PIT_W, PropPose, V3 } from "./story";

const white = () => lam("hjWhite", () => ({ color: "#f4f1ea" }));
const red = () => lam("hjRed", () => ({ color: "#d6323a" }));
const steel = () => lam("hjSteel", () => ({ color: "#9aa4b0" }));
const foam = () => lam("hjFoam", () => ({ color: "#2f6fc0" }));
const foamL = () => lam("hjFoamL", () => ({ color: "#4a8ae0" }));
const sand = () => lam("hjSand", () => ({ color: "#d8bf8a" }));
const shadowAll = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });

/** one rig at local origin: the bar along z at x = 0, standards at z = +-(BAR_HALF + 0.1), landing area on +x */
const makeRig = () => {
  const g = new THREE.Group(), b = new Batch();
  for (const s of [-1, 1]) {
    const z = s * (BAR_HALF + 0.12);
    b.add(new THREE.BoxGeometry(0.5, 0.06, 0.5).translate(0, 0.03, z), steel());
    for (let k = 0; k < 10; k++) b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 10).translate(0, 0.13 + k * 0.26, z), k % 2 ? red() : white());
  }
  b.build(g, true);
  // the bar: a striped pole (its own group: rises, falls)
  const bar = new THREE.Group(), bb = new Batch();
  for (let k = 0; k < 8; k++) bb.add(new THREE.CylinderGeometry(0.022, 0.022, (2 * BAR_HALF) / 8, 10).rotateX(Math.PI / 2).translate(0, 0, -BAR_HALF + ((k + 0.5) * 2 * BAR_HALF) / 8), k % 2 ? red() : white());
  bb.build(bar, true); g.add(bar);
  // pegs that hold the bar, riding on the standards
  const pegs = new THREE.Group(), pb = new Batch();
  for (const s of [-1, 1]) pb.add(new THREE.BoxGeometry(0.08, 0.04, 0.16).translate(0, -0.03, s * (BAR_HALF + 0.04)), steel());
  pb.build(pegs, true); g.add(pegs);
  // the old pit: a low sandy box with a wooden kerb
  const pit = new THREE.Group(), sb = new Batch();
  sb.add(new THREE.BoxGeometry(PIT_X1 - PIT_X0, 0.3, PIT_W).translate((PIT_X0 + PIT_X1) / 2, 0.15, 0), sand());
  for (const s of [-1, 1]) sb.add(new THREE.BoxGeometry(PIT_X1 - PIT_X0 + 0.3, 0.35, 0.15).translate((PIT_X0 + PIT_X1) / 2, 0.17, s * (PIT_W / 2 + 0.07)), lam("pitKerb", () => ({ color: "#a8784e" })));
  sb.build(pit, true); g.add(pit);
  // the foam mats: three thick blue blocks with a lighter top cover
  const mats = new THREE.Group(), mb = new Batch();
  for (let k = 0; k < 3; k++) {
    const x0 = PIT_X0 + 0.1 + k * 1.5;
    mb.add(new THREE.BoxGeometry(1.45, 0.62, PIT_W - 0.2).translate(x0 + 0.72, 0.31, 0), foam());
  }
  mb.add(new THREE.BoxGeometry(4.5, 0.08, PIT_W).translate(PIT_X0 + 2.35, 0.66, 0), foamL());
  mb.build(mats, true); g.add(mats);
  shadowAll(g);
  return { g, bar, pegs, pit, mats };
};

export class Hero {
  group = new THREE.Group();
  private rigs = [0, 1, 2, 3, 4].map(() => makeRig());
  constructor() { this.rigs.forEach((r) => this.group.add(r.g)); }
  update(_id: number, p: PropPose) {
    const zs = p.rows === 5 ? [-9, -4.5, 0, 4.5, 9] : p.rows === 3 ? [-4.5, 0, 4.5] : [0];
    this.rigs.forEach((r, k) => {
      r.g.visible = k < zs.length;
      if (!r.g.visible) return;
      r.g.position.set(p.at[0], p.at[1], p.at[2] + zs[k]);
      const h = p.bar;
      r.pegs.position.y = h;
      // the bar drops off its pegs when the legs tangle
      r.bar.position.set(0.25 * p.fall, h * (1 - p.fall) + 0.04 * p.fall, 0);
      r.bar.rotation.x = 0.12 * p.fall;
      r.pit.visible = p.mats < 0.99;
      r.mats.visible = p.mats > 0.01;
      r.mats.position.x = 9 * (1 - p.mats);
    });
  }
}
export type { V3 };
