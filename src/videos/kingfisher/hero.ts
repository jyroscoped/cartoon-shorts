// The hero of "Fixed by a Bird", posed every frame from story.ts: the bullet train, built twice: the old train with a
// short blunt dome of a nose, and the new one with a long pointed kingfisher beak (a paraboloid, slightly squashed
// top to bottom). White tube cars with a dark window band and a blue stripe, dark bellows between the cars, bogies
// under a skirt, and on the second car the roof arm that touches the wire: a single post with a wing on top whose
// edge carries a row of small teeth (the owl's feather comb). The train moves along +x at z = 0; its nose tip is at
// the group origin.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { BODY_Y, BODY_H, BODY_W, CAR_L, CARS, PANTO_BACK, WIRE_Y, PropPose } from "./story";

const R = BODY_W / 2, CY = BODY_Y + BODY_H / 2;
/** a nose of length L along -x from the tip at x = 0: radius r(u) = R * u^k, u = distance / L */
const noseGeo = (L: number, k: number, seg: number, squash: number) => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(new THREE.Vector2(Math.max(0.001, R * u ** k), u * L)); }
  // lathe axis is y: tip at y = 0, base at y = L; turn it so +y runs along -x, then squash the height
  return new THREE.LatheGeometry(pts, seg).rotateZ(Math.PI / 2).scale(1, squash, 1).translate(0, CY, 0);
};

const build = (kind: number) => {
  const g = new THREE.Group(), b = new Batch();
  const white = lam("trainWhite", () => ({ color: "#eef1f4" })), blue = lam("trainBlue", () => ({ color: kind ? "#3a68b8" : "#2c4f9a" }));
  const glass = lam("trainGlass", () => ({ color: "#26324a" })), dark = lam("trainDark", () => ({ color: "#2a2a34" })), grey = lam("trainGrey", () => ({ color: "#8a909c" }));
  const Ln = kind ? 14 : 4.5;
  // the nose: blunt dome (k .35) or long beak (k .5: a paraboloid), with a cab window
  b.add(noseGeo(Ln, kind ? 0.5 : 0.32, 20, kind ? 0.86 : 1), white);
  if (kind) {
    b.add(new THREE.SphereGeometry(1, 20, 12).scale(2.6, 0.5, 0.75).translate(-Ln * 0.62, CY + R * 0.62, 0), glass);
    // the stripe runs right out along the beak, narrowing
    for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(Ln * 0.82, 0.28, 0.04).translate(-Ln * 0.55, CY - 0.38, s * (R * 0.78)).rotateY(0), blue);
  } else {
    b.add(new THREE.SphereGeometry(1, 20, 12).scale(1.0, 0.55, 1.1).translate(-Ln * 0.7, CY + R * 0.55, 0), glass);
    b.add(new THREE.SphereGeometry(0.22, 12, 8).translate(-0.35, CY - 0.5, 0), lam("trainLamp", () => ({ color: "#000000", emissive: new THREE.Color(1.6, 1.5, 1.2) })));
  }
  for (let i = 0; i < CARS; i++) {
    const x1 = -Ln - i * CAR_L, x0 = x1 - CAR_L + 0.5, cx = (x0 + x1) / 2, len = x1 - x0;
    b.add(new THREE.CylinderGeometry(R, R, len, 28, 1, true).rotateZ(Math.PI / 2).translate(cx, CY, 0), white);
    // skirt and underframe
    b.add(new THREE.BoxGeometry(len, 0.9, BODY_W * 0.96).translate(cx, BODY_Y + 0.45, 0), white);
    b.add(new THREE.BoxGeometry(len, 0.18, BODY_W * 0.97).translate(cx, BODY_Y + 0.12, 0), blue);
    // window band and stripe on both sides
    for (const s of [-1, 1]) {
      b.add(new THREE.BoxGeometry(len - 1.6, 0.46, 0.05).translate(cx, CY + 0.35, s * (R - 0.02)), glass);
      b.add(new THREE.BoxGeometry(len, 0.3, 0.05).translate(cx, CY - 0.4, s * (R - 0.03)), blue);
      for (const dx of [-len / 2 + 1.6, len / 2 - 1.6]) b.add(new THREE.BoxGeometry(0.9, 1.9, 0.05).translate(cx + dx, CY - 0.1, s * (R - 0.01)), grey);
    }
    // bogies
    for (const dx of [-len / 2 + 3, len / 2 - 3]) b.add(new THREE.BoxGeometry(2.6, 0.6, BODY_W * 0.8).translate(cx + dx, BODY_Y - 0.25, 0), dark);
    // bellows to the next car
    if (i < CARS - 1) b.add(new THREE.CylinderGeometry(R * 0.86, R * 0.86, 0.6, 18).rotateZ(Math.PI / 2).translate(x0 - 0.2, CY, 0), dark);
  }
  // the tail: a plain dome at the end of the last car
  const xe = -Ln - CARS * CAR_L + 0.5;
  b.add(noseGeo(4, 0.32, 20, 1).rotateY(Math.PI).translate(xe - 4, 0, 0), white);
  // the roof arm: a post and a wing that touches the wire, a comb of small teeth along the wing's front edge
  const px = -PANTO_BACK, top = BODY_Y + BODY_H, wingY = WIRE_Y - 0.08;
  b.add(new THREE.BoxGeometry(1.6, 0.3, 1.2).translate(px, top + 0.1, 0), grey);
  b.add(new THREE.BoxGeometry(0.16, wingY - top - 0.2, 0.3).translate(px, (top + wingY) / 2, 0), grey);
  b.add(new THREE.BoxGeometry(0.34, 0.12, 2.2).translate(px, wingY, 0), dark);
  for (let k = 0; k < 11; k++) b.add(new THREE.ConeGeometry(0.05, 0.16, 4).rotateZ(Math.PI / 2).translate(px + 0.24, wingY, -1.0 + k * 0.2), dark);
  b.build(g, true);
  return g;
};

export class Hero {
  group = new THREE.Group();
  private trains: THREE.Group[];
  constructor() {
    this.trains = [build(0), build(1)];
    for (const t of this.trains) { t.visible = false; this.group.add(t); }
  }
  update(_id: number, p: PropPose) {
    this.trains.forEach((t, k) => {
      t.visible = p.show && p.kind === k;
      t.position.set(p.nose, 0, 0);
    });
  }
}
