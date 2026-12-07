// The heroes of "Slower Than Watching Paint Dry": our own cartoon pitch-drop rig in every room (a small table, a brass
// retort stand with a ring, a glass funnel filled with black pitch, a beaker with the pile of fallen drops, the hanging
// drop on its neck), a wooden chair, and the video camera on its tripod (Mainstone's office from 2000). Posed every
// frame from story.ts propPose: the funnel fills, the tip is snipped, drops stretch, fall and pile up, and the 2014 drop
// stretches all the way down without letting go.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { rep, planksHD } from "../../engine/paint";
import { D0, ROOMS, ROOM2, ROOM4, FUN, TABLE_Y, TIP_Y, MOUTH_Y, PILE_Y, TRIPOD, CHAIR, PropPose, V3 } from "./story";

const iron = () => lam("ironHero", () => ({ color: "#3a3e48" }));
const brass = () => lam("brassHero", () => ({ color: "#d9a441" }));
const pitchM = () => lam("pitchBlack", () => ({ color: "#0e0a09" }));
const pitchHi = () => lam("pitchHi", () => ({ color: "#2a2220" }));
const glass = () => lam("glassHero", () => ({ color: "#bfeaf4", transparent: true, opacity: 0.15, depthWrite: false }));
const glassRim = () => lam("glassRim", () => ({ color: "#9fd3e0" }));
const wood = () => lam("heroWood", () => ({ map: rep(planksHD(), 0.4, 0.4), color: "#a8744a" }));
const shadowAll = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !(m.material as THREE.Material).transparent) { m.castShadow = true; m.receiveShadow = true; } });
const CONE_H = MOUTH_Y - 0.18, R_TOP = 0.12, R_STEM = 0.016;

/** the rig at a room's funnel spot (local origin = floor under the stem) */
const makeRig = () => {
  const g = new THREE.Group(), b = new Batch();
  // the table
  b.add(new THREE.BoxGeometry(0.62, 0.05, 0.62).translate(0, TABLE_Y - 0.025, 0), wood());
  for (const [x, z] of [[-0.27, -0.27], [0.27, -0.27], [-0.27, 0.27], [0.27, 0.27]]) b.add(new THREE.BoxGeometry(0.05, TABLE_Y - 0.05, 0.05).translate(x, (TABLE_Y - 0.05) / 2, z), wood());
  // the retort stand: a heavy base, a rod, a ring clamp holding the funnel, a second clamp on the stem
  b.add(new THREE.BoxGeometry(0.2, 0.025, 0.3).translate(0.24, TABLE_Y + 0.0125, 0), iron());
  b.add(new THREE.CylinderGeometry(0.012, 0.012, 1.0, 8).translate(0.28, TABLE_Y + 0.5, 0), iron());
  b.add(new THREE.TorusGeometry(R_TOP * 0.92, 0.008, 6, 32).rotateX(Math.PI / 2).translate(0, CONE_H + 0.12, 0), brass());
  b.add(new THREE.BoxGeometry(0.27, 0.014, 0.014).translate(0.15, CONE_H + 0.12, 0), brass());
  b.add(new THREE.BoxGeometry(0.27, 0.012, 0.012).translate(0.15, CONE_H - 0.06, 0), brass());
  b.add(new THREE.TorusGeometry(R_STEM * 1.6, 0.006, 6, 16).rotateX(Math.PI / 2).translate(0, CONE_H - 0.06, 0), brass());
  // the beaker under the tip
  b.add(new THREE.TorusGeometry(0.1, 0.006, 6, 32).rotateX(Math.PI / 2).translate(0, PILE_Y + 0.26, 0), glassRim());
  b.add(new THREE.CircleGeometry(0.1, 32).rotateX(-Math.PI / 2).translate(0, PILE_Y - 0.035, 0), glassRim());
  b.build(g, false);
  // glass (transparent, its own meshes): the funnel cone, the stem, the beaker wall
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(R_TOP, R_STEM, MOUTH_Y - CONE_H, 32, 1, true).translate(0, (MOUTH_Y + CONE_H) / 2, 0), glass());
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(R_STEM, R_STEM, CONE_H - TIP_Y, 12, 1, true).translate(0, (CONE_H + TIP_Y) / 2, 0), glass());
  const beak = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 32, 1, true).translate(0, PILE_Y + 0.11, 0), glass());
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R_TOP, 0.006, 6, 32).rotateX(Math.PI / 2).translate(0, MOUTH_Y, 0), glassRim());
  for (const m of [cone, stem, beak]) m.renderOrder = 2;
  g.add(cone, stem, beak, rim);
  // the pitch in the funnel (a cone scaled by fill), in the stem, the seal on the tip
  const fillM = new THREE.Mesh(new THREE.CylinderGeometry(1, 0, 1, 32).translate(0, 0.5, 0), pitchM());
  const stemP = new THREE.Mesh(new THREE.CylinderGeometry(R_STEM * 0.8, R_STEM * 0.8, CONE_H - TIP_Y, 10).translate(0, (CONE_H + TIP_Y) / 2, 0), pitchM());
  const seal = new THREE.Mesh(new THREE.SphereGeometry(R_STEM * 1.3, 12, 8).translate(0, TIP_Y, 0), glassRim());
  // the drop: a neck (unit cylinder scaled) and a teardrop blob
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 12).translate(0, -0.5, 0), pitchM());
  const blob = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), pitchM());
  const hi = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), pitchHi());
  // the pile: nine flattened blobs in a mound
  const pile: THREE.Mesh[] = [];
  for (let k = 0; k < 10; k++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), pitchM());
    const a = k * 2.4, r = k === 0 ? 0 : 0.03 + 0.012 * (k % 3);
    m.position.set(Math.cos(a) * r, PILE_Y - 0.02 + 0.016 * k, Math.sin(a) * r * 0.8); m.scale.set(0.045, 0.022, 0.045);
    pile.push(m); g.add(m);
  }
  g.add(fillM, stemP, seal, neck, blob, hi);
  shadowAll(g);
  return { g, fillM, stemP, seal, neck, blob, hi, pile };
};

/** a plain wooden chair facing -z (toward the funnel) */
const makeChair = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(new THREE.BoxGeometry(0.46, 0.05, 0.44).translate(0, 0.46, 0), wood());
  for (const [x, z] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) b.add(new THREE.BoxGeometry(0.04, 0.46, 0.04).translate(x, 0.23, z), wood());
  for (const x of [-0.2, 0.2]) b.add(new THREE.BoxGeometry(0.04, 0.5, 0.04).translate(x, 0.71, 0.2), wood());
  b.add(new THREE.BoxGeometry(0.44, 0.12, 0.03).translate(0, 0.88, 0.2), wood());
  b.build(g, false); shadowAll(g);
  return g;
};

/** the video camera on a tripod, lens toward local -z */
const makeTripod = () => {
  const g = new THREE.Group(), b = new Batch(), blk = lam("camBlack", () => ({ color: "#2a2a30" }));
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2, x = Math.cos(a) * 0.32, z = Math.sin(a) * 0.32;
    const v = new THREE.Vector3(-x, 1.25, -z), L = v.length();
    const geo = new THREE.CylinderGeometry(0.012, 0.016, L, 6).translate(0, L / 2, 0);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize())).translate(x, 0, z);
    b.add(geo, iron());
  }
  b.add(new THREE.BoxGeometry(0.16, 0.16, 0.3).translate(0, 1.34, 0), blk);
  b.add(new THREE.CylinderGeometry(0.05, 0.055, 0.12, 16).rotateX(Math.PI / 2).translate(0, 1.36, -0.2), blk);
  b.add(new THREE.CircleGeometry(0.04, 16).translate(0, 1.36, -0.261).rotateY(0), lam("camLens", () => ({ color: "#5a7aa0" })));
  b.add(new THREE.BoxGeometry(0.1, 0.07, 0.02).translate(0.09, 1.38, 0.0), lam("camSide", () => ({ color: "#55555e" })));
  b.build(g, false); shadowAll(g);
  return g;
};

const at = (o: V3, d: V3): V3 => [o[0] + d[0], D0 + d[1], o[2] + d[2]];
export class Hero {
  group = new THREE.Group();
  private rigs = ROOMS.map(() => makeRig());
  private tripods = [makeTripod(), makeTripod()];
  constructor() {
    ROOMS.forEach((o, i) => {
      const r = this.rigs[i]; r.g.position.set(...at(o, FUN)); this.group.add(r.g);
      const ch = makeChair(); ch.position.set(...at(o, CHAIR)); ch.rotation.y = 0.3; this.group.add(ch);
    });
    [ROOM2, ROOM4].forEach((o, i) => {
      const tp = this.tripods[i]; const p = at(o, TRIPOD); tp.position.set(...p);
      tp.rotation.y = Math.atan2(p[0] - (o[0] + FUN[0]), p[2] - (o[2] + FUN[2]));
      this.group.add(tp);
    });
  }
  update(_id: number, p: PropPose) {
    const d = p.drip, pileTop = PILE_Y - 0.02 + 0.016 * Math.max(0, d.pile + (d.fall >= 1 ? 1 : 0) - 1) + 0.02;
    for (const r of this.rigs) {
      // pitch level: a cone from the stem top up to the fill height
      const h = (MOUTH_Y - 0.03 - CONE_H) * Math.max(0.001, d.fill), rr = R_STEM + (R_TOP - 0.01 - R_STEM) * Math.max(0.001, d.fill);
      r.fillM.visible = d.fill > 0.01;
      r.fillM.scale.set(rr, h, rr); r.fillM.position.y = CONE_H;
      r.stemP.visible = d.fill > 0.6;
      r.seal.visible = !d.open;
      // the drop: neck from the tip down; blob at its end; falling = blob drops to the pile, neck snaps back
      const reach = TIP_Y - pileTop;
      let len = d.len + (reach - d.len) * d.touch;
      const falling = d.fall > 0 && d.fall < 1, gone = d.fall >= 1;
      if (gone) len = 0.015;
      const br = 0.022 + 0.012 * Math.min(1, d.len / 0.15) * (gone ? 0.3 : 1);
      r.neck.visible = d.open && len > 0.004 && !falling;
      r.neck.scale.set(R_STEM * (0.75 - 0.3 * Math.min(1, len / 0.2)), Math.max(0.001, len - br * 0.6), R_STEM * (0.75 - 0.3 * Math.min(1, len / 0.2)));
      r.neck.position.y = TIP_Y;
      let by = TIP_Y - len, sy = 1.25 + 0.6 * Math.min(1, len / 0.15);
      if (falling) { const u = d.fall; by = TIP_Y - d.len - (TIP_Y - d.len - pileTop) * u * u; sy = 1.6 - 0.4 * u; }
      if (d.touch > 0) sy = 1 + 0.3 * (1 - d.touch);
      r.blob.visible = r.hi.visible = d.open && len > 0.004;
      r.blob.position.set(0, by, 0); r.blob.scale.set(br, br * sy, br);
      r.hi.position.set(-br * 0.35, by + br * 0.4, br * 0.55); r.hi.scale.setScalar(br * 0.28);
      // the pile
      const n = d.pile + (d.fall >= 1 ? 1 : 0);
      r.pile.forEach((m, k) => (m.visible = k < n));
    }
    this.tripods.forEach((tp) => (tp.visible = d.cam > 0));
  }
}
