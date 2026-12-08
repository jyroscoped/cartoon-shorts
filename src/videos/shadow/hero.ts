// The hero objects of "The Pendulum That Never Turned", posed every frame from story.ts: the Pantheon pendulum (a long
// wire from the dome's crown, a brass ball, a pin under it), the scratch lines in the sand ring (one per half-swing,
// each a notch clockwise of the last), the room pendulums (cellar, Observatory, museum: the museum one drops when its
// wire snaps and leaves a crack in the marble), and the office chair with its spinning seat and a yo-yo that keeps its
// swing.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { D0, PAN, RING, ROOM3, ROOM4, NOTCH, THETA0, PropPose, Pend, ballOf, fallOf } from "./story";

const brass = () => lam("pendBrass", () => ({ color: "#d9a441" }));
const steel = () => lam("pendWire", () => ({ color: "#3a3e48" }));
const dark = () => lam("pendDark", () => ({ color: "#2b2730" }));
const scratchM = () => lam("sandScratch", () => ({ color: "#4a3420" }));
const crackM = () => lam("marbleCrack", () => ({ color: "#3a3540", side: THREE.DoubleSide }));
const UP = new THREE.Vector3(0, 1, 0);

/** a wire + ball + pin pendulum; the wire is a unit cylinder scaled along its length */
class Bob {
  g = new THREE.Group(); wire: THREE.Mesh; ball = new THREE.Group(); stub: THREE.Mesh;
  constructor(r: number, wireW: number) {
    this.wire = new THREE.Mesh(new THREE.CylinderGeometry(wireW, wireW, 1, 6).translate(0, -0.5, 0), steel());
    this.stub = new THREE.Mesh(new THREE.CylinderGeometry(wireW, wireW, 1, 6).translate(0, -0.5, 0), steel());
    const b = new Batch();
    b.add(new THREE.SphereGeometry(r, 28, 18), brass());
    b.add(new THREE.CylinderGeometry(r * 0.18, r * 0.24, r * 0.3, 12).translate(0, r * 1.05, 0), brass());
    b.add(new THREE.ConeGeometry(r * 0.08, r * 0.7, 10).rotateX(Math.PI).translate(0, -r * 1.25, 0), dark());
    b.build(this.ball, true);
    this.g.add(this.wire, this.ball, this.stub);
    this.wire.castShadow = true;
  }
  pose(p: Pend) {
    this.g.visible = !!p;
    if (!p) return;
    const piv = new THREE.Vector3(...p.pivot);
    if (p.fall === undefined) {
      const c = new THREE.Vector3(...ballOf(p)), d = c.clone().sub(piv), L = d.length() - p.r * 1.2;
      this.wire.visible = true; this.stub.visible = false;
      this.wire.position.copy(piv); this.wire.quaternion.setFromUnitVectors(UP.clone().negate(), d.normalize()); this.wire.scale.set(1, L, 1);
      this.ball.position.copy(c); this.ball.quaternion.copy(this.wire.quaternion);
    } else {
      // snapped: a short stub swings on, the ball falls
      const c = new THREE.Vector3(...fallOf(p, p.fall));
      this.wire.visible = false; this.stub.visible = true;
      this.stub.position.copy(piv); this.stub.rotation.set(0.25 * Math.sin(p.fall * 0.4) * Math.exp(-p.fall / 40), 0, 0); this.stub.scale.set(1, p.len * 0.3, 1);
      this.ball.position.copy(c); this.ball.rotation.set(0, 0, -Math.min(1.2, Math.max(0, p.fall - 25) * 0.04));
    }
  }
}

/** the scratch lines: n thin grooves across the ring, line i at THETA0 - i * NOTCH */
const makeLines = () => {
  const g = new THREE.Group(), n = 48;
  for (let i = 0; i < n; i++) {
    const th = THETA0 - i * NOTCH, m = new THREE.Mesh(new THREE.BoxGeometry(2 * (RING - 0.25), 0.03, 0.07), scratchM());
    m.rotation.y = th; m.position.set(PAN[0], D0 + 0.205, PAN[2]); m.receiveShadow = true; g.add(m);
  }
  return g;
};

/** a jagged crack in the museum floor: level 1 round the dent, level 2 running out toward the lens */
const crackShape = (len: number, seed: number) => {
  const pts: THREE.Vector2[] = [];
  let x = 0, y = 0;
  for (let i = 0; i <= 8; i++) { pts.push(new THREE.Vector2(x, y)); x += len / 8; y += 0.12 * Math.sin(i * 2.7 + seed) * (len / 2); }
  const s = new THREE.Shape(); s.moveTo(pts[0].x, pts[0].y + 0.02);
  for (const p of pts) s.lineTo(p.x, p.y + 0.025);
  for (const p of pts.slice().reverse()) s.lineTo(p.x, p.y - 0.025);
  return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2);
};
const makeCrack = () => {
  const small = new THREE.Group(), big = new THREE.Group();
  for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(crackShape(0.6 + 0.2 * (k % 3), k), crackM()); m.rotation.y = (k / 6) * Math.PI * 2 + 0.3; small.add(m); }
  for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(crackShape(2.6 + k * 0.6, 10 + k), crackM()); m.rotation.y = -Math.PI / 2 + 0.5 * (k - 1); big.add(m); }
  return { small, big };
};

/** an office chair: five-star base on casters, a gas lift, the seat and back (turning group) */
const makeChair = () => {
  const g = new THREE.Group(), seat = new THREE.Group(), b = new Batch(), s = new Batch();
  const black = lam("chairBlack", () => ({ color: "#2b2d36" })), fab = lam("chairFabric", () => ({ color: "#3f6fb5" })), chrome = lam("chairChrome", () => ({ color: "#b8bcc6" }));
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    b.add(new THREE.BoxGeometry(0.34, 0.05, 0.06).translate(0.17, 0.12, 0).rotateY(a), black);
    b.add(new THREE.SphereGeometry(0.045, 10, 8).translate(0.33 * Math.cos(a), 0.05, -0.33 * Math.sin(a)), black);
  }
  b.add(new THREE.CylinderGeometry(0.03, 0.035, 0.32, 12).translate(0, 0.3, 0), chrome);
  s.add(new THREE.BoxGeometry(0.5, 0.09, 0.48).translate(0, 0.5, 0), fab);
  s.add(new THREE.BoxGeometry(0.46, 0.55, 0.07).translate(0, 0.86, -0.24), fab);
  s.add(new THREE.BoxGeometry(0.05, 0.3, 0.05).translate(0, 0.6, -0.24), black);
  for (const x of [-0.27, 0.27]) s.add(new THREE.BoxGeometry(0.05, 0.05, 0.3).translate(x, 0.7, -0.02), black);
  b.build(g, true); s.build(seat, true); g.add(seat);
  return { g, seat };
};

export class Hero {
  group = new THREE.Group();
  private big = new Bob(0.42, 0.018);
  private small = new Bob(0.22, 0.012);
  private lines = makeLines();
  private crack = makeCrack();
  private chair = makeChair();
  private yoyo = new THREE.Group();
  private yoyoStr: THREE.Mesh;
  constructor() {
    this.group.add(this.big.g, this.small.g, this.lines, this.crack.small, this.crack.big, this.chair.g, this.yoyo);
    for (const c of [this.crack.small, this.crack.big]) c.position.set(ROOM3[0], D0 + 0.012, ROOM3[2] - 0.6);
    this.chair.g.position.set(ROOM4[0], D0, ROOM4[2]);
    const yb = new Batch();
    yb.add(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 20).rotateX(Math.PI / 2), lam("yoyoRed", () => ({ color: "#d6323a" })));
    yb.build(this.yoyo, true);
    this.yoyoStr = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 4).translate(0, -0.5, 0), lam("yoyoString", () => ({ color: "#f4f1ea" })));
    this.group.add(this.yoyoStr);
  }
  update(id: number, p: PropPose) {
    this.big.pose(p.big);
    // the small pendulum's ball scales by its radius (one mesh for all three rooms)
    this.small.pose(p.small);
    if (p.small) this.small.ball.scale.setScalar(p.small.r / 0.22);
    this.lines.visible = !!p.big;
    this.lines.children.forEach((m, i) => { m.visible = i < p.lines; });
    this.crack.small.visible = p.crack >= 1; this.crack.big.visible = p.crack >= 2;
    // the office chair turns; the yo-yo hangs from the boy's hand (turning with him) but swings in one world plane
    this.chair.g.visible = id === 15;
    this.yoyo.visible = this.yoyoStr.visible = id === 15 && p.yoyo > 0;
    if (id === 15) {
      this.chair.seat.rotation.y = p.chair;
      const a = p.chair, hand = new THREE.Vector3(ROOM4[0] + 0.42 * Math.sin(a), D0 + 1.05, ROOM4[2] + 0.42 * Math.cos(a));
      const phi = 0.5 * Math.sin(p.t * 2 * Math.PI / 1.4), L = 0.55;
      const end = hand.clone().add(new THREE.Vector3(L * Math.sin(phi), -L * Math.cos(phi), 0));
      this.yoyoStr.position.copy(hand); this.yoyoStr.quaternion.setFromUnitVectors(UP.clone().negate(), end.clone().sub(hand).normalize()); this.yoyoStr.scale.set(1, L, 1);
      this.yoyo.position.copy(end); this.yoyo.rotation.set(0, 0, phi);
    }
    void NOTCH;
  }
}
