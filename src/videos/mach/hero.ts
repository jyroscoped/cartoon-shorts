// The heroes of "The Broom That Broke the Sound Barrier": our own storybook rocket plane (a bright orange bullet of a
// fuselage, thin straight wings, a tailplane set high on the fin, small flush windows on the nose, a door on its right
// side, four rocket nozzles in the tail; no markings or numbers), a big silver four-engined bomber with a glazed round
// nose that carries it, the white shock cone off the rocket plane's nose, the rocket flame, and the sawn-off broom
// handle that levers the door shut. Posed every frame from story.ts propPose.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { ctex } from "../../engine/paint";
import { twoTone } from "../../engine/shade";
import { NOINK } from "../../engine/ink";
import { LEN, FR, DOOR_X, PropPose } from "./story";

const TAU = Math.PI * 2;
const shadowAll = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !(m.material as THREE.Material).transparent) { m.castShadow = true; m.receiveShadow = true; } });
const dark = () => lam("x1Dark", () => ({ color: "#232a3a" }));
const black = () => lam("x1Black", () => ({ color: "#24242c" }));
const chrome = () => lam("x1Chrome", () => ({ color: "#d8dde4" }));
const ORANGE = "#ff7a08";

/** fuselage radius at x (nose tip at +LEN/2, tail at -LEN/2): a bullet, ogive nose, slight taper to the tail */
const HL = LEN / 2;
export const rAt = (x: number) => {
  if (x >= 1.4) { const u = Math.min(1, (x - 1.4) / (HL - 1.4)); return Math.max(0.03, FR * (1 - u ** 2.2) ** 0.55); }
  if (x >= -1.6) return FR;
  const u = Math.min(1, (-1.6 - x) / (HL - 1.6));
  return FR - (FR - 0.4) * u ** 1.3;
};
/** orange paint with faint panel seams */
const skinTex = () => ctex("x1Skin", 512, 256, (g, r) => {
  g.fillStyle = ORANGE; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 240; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)"; g.fillRect(r() * 512, r() * 256, 16 + r() * 40, 2); }
  g.strokeStyle = "rgba(120,50,10,0.35)"; g.lineWidth = 3;
  for (let x = 0; x <= 512; x += 170) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
});
/** the door: the same orange with a dark seam all round, rivets and a chrome latch plate */
const doorTex = () => ctex("x1DoorT", 256, 172, (g) => {
  g.fillStyle = ORANGE; g.fillRect(0, 0, 256, 172);
  g.strokeStyle = "#3a1a0a"; g.lineWidth = 10; g.strokeRect(5, 5, 246, 162);
  g.fillStyle = "#7a3a10"; for (let x = 22; x < 240; x += 26) { g.beginPath(); g.arc(x, 20, 3, 0, 6.3); g.fill(); g.beginPath(); g.arc(x, 152, 3, 0, 6.3); g.fill(); }
  g.fillStyle = "#e8ecf0"; g.fillRect(30, 70, 40, 32); g.strokeStyle = "#3a3a44"; g.lineWidth = 4; g.strokeRect(30, 70, 40, 32);
});
const skin = () => twoTone(new THREE.MeshLambertMaterial({ map: skinTex(), color: "#ffffff" }));

/** the rocket plane in its own frame: nose +x, up +y, wings along z */
const makeX1 = () => {
  const g = new THREE.Group(), body = new THREE.Group(), b = new Batch(), sk = skin();
  const xs = [HL, 4.2, 3.6, 3.0, 2.4, 1.4, 0, -1.6, -2.6, -3.6, -HL];
  for (let i = 0; i < xs.length - 1; i++) {
    const x1 = xs[i], x0 = xs[i + 1];
    b.add(new THREE.CylinderGeometry(rAt(x1), rAt(x0), x1 - x0, 28, 1).rotateZ(-Math.PI / 2).translate((x0 + x1) / 2, 0, 0), sk);
  }
  // the little flush windows on top of the nose
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.5, 0.16, 0.22).rotateX(s * 0.7).translate(2.65, FR * 0.72, s * 0.36), dark());
  b.add(new THREE.BoxGeometry(0.42, 0.06, 0.3).translate(2.7, FR * 0.93, 0), dark());
  // the wings: thin and straight, a slight taper, mid-low on the body
  const wing = (s: number) => {
    const sh = new THREE.Shape();
    sh.moveTo(0.8, s * 0.6); sh.lineTo(0.4, s * 4.2); sh.lineTo(-0.5, s * 4.2); sh.lineTo(-1.0, s * 0.6); sh.closePath();
    return new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: true, bevelSegments: 1, bevelSize: 0, bevelThickness: 0.01 }).rotateX(Math.PI / 2).translate(0, -0.12, 0);
  };
  for (const s of [-1, 1]) b.add(wing(s), sk);
  // the fin and the tailplane set on it
  const fs = new THREE.Shape();
  fs.moveTo(-2.9, FR * 0.5); fs.lineTo(-3.9, 1.75); fs.lineTo(-4.5, 1.75); fs.lineTo(-4.6, 0.2); fs.closePath();
  b.add(new THREE.ExtrudeGeometry(fs, { depth: 0.07, bevelEnabled: true, bevelSegments: 1, bevelSize: 0, bevelThickness: 0.01 }).translate(0, 0, -0.035), sk);
  for (const s of [-1, 1]) {
    const ts = new THREE.Shape();
    ts.moveTo(-3.6, s * 0.1); ts.lineTo(-4.1, s * 1.7); ts.lineTo(-4.55, s * 1.7); ts.lineTo(-4.5, s * 0.1); ts.closePath();
    b.add(new THREE.ExtrudeGeometry(ts, { depth: 0.06, bevelEnabled: true, bevelSegments: 1, bevelSize: 0, bevelThickness: 0.01 }).rotateX(Math.PI / 2).translate(0, 0.95, 0), sk);
  }
  // four rocket nozzles in the tail
  for (const [y, z] of [[0.14, 0.14], [0.14, -0.14], [-0.14, 0.14], [-0.14, -0.14]] as const) {
    b.add(new THREE.CylinderGeometry(0.1, 0.13, 0.2, 12).rotateZ(Math.PI / 2).translate(-HL - 0.05, y, z), lam("x1Nozzle", () => ({ color: "#4a4e58" })));
    b.add(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 12).rotateZ(Math.PI / 2).translate(-HL - 0.16, y, z), black());
  }
  b.build(body, false);
  // the door on the right side (+z): a panel hinged at its front edge (x = DOOR_X + 0.42), swinging out
  const door = new THREE.Group(), db = new Batch();
  db.add(new THREE.BoxGeometry(0.84, 0.56, 0.05).translate(-0.42, 0, 0.025), twoTone(new THREE.MeshLambertMaterial({ map: doorTex(), color: "#ffffff" })));
  db.add(new THREE.BoxGeometry(0.14, 0.05, 0.06).translate(-0.7, 0, 0.06), chrome());
  db.build(door, false);
  door.position.set(DOOR_X + 0.42, 0.12, FR - 0.01);
  body.add(door);
  // the dark doorway behind the door
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.54), lam("x1Hole", () => ({ color: "#151218" })));
  hole.position.set(DOOR_X, 0.12, FR - 0.025); body.add(hole);
  // the broom handle: wedged through the door seam, angled up and out
  const handle = new THREE.Group(), hb = new Batch();
  hb.add(new THREE.CylinderGeometry(0.036, 0.036, 0.72, 10).translate(0, 0.36, 0), lam("broomWood", () => ({ color: "#c08a5a" })));
  hb.add(new THREE.CylinderGeometry(0.037, 0.037, 0.012, 10).translate(0, 0.72, 0), lam("broomCut", () => ({ color: "#f2d9a8" })));
  hb.build(handle, false);
  handle.position.set(DOOR_X - 0.75, -0.25, FR + 0.09); handle.rotation.set(0.1, 0, -0.904); // through the latch plate
  body.add(handle);
  // the short landing legs
  const gear = new THREE.Group(), gb = new Batch(), legH = 1.25 - 0.28 - 0.3;
  for (const s of [-1, 1]) {
    gb.add(new THREE.CylinderGeometry(0.05, 0.05, legH, 8).translate(-0.4, -0.3 - legH / 2, s * 0.55), chrome());
    gb.add(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 16).rotateX(Math.PI / 2).translate(-0.4, -1.25 + 0.28, s * 0.55), black());
  }
  gb.add(new THREE.CylinderGeometry(0.04, 0.04, legH, 8).translate(3.0, -0.3 - legH / 2, 0), chrome());
  gb.add(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 14).rotateX(Math.PI / 2).translate(3.0, -1.25 + 0.2, 0), black());
  gb.build(gear, false);
  body.add(gear);
  g.add(body);
  shadowAll(g);
  // the rocket flame: four glowing cones off the nozzles (no ink, additive)
  const flame = new THREE.Group();
  const fm = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.9, 0.35), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  const fc = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.6, 1.2), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const [y, z] of [[0.14, 0.14], [0.14, -0.14], [-0.14, 0.14], [-0.14, -0.14]] as const) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.12, 1.6, 12).rotateZ(Math.PI / 2).translate(-HL - 0.95, y, z), fm);
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.8, 10).rotateZ(Math.PI / 2).translate(-HL - 0.55, y, z), fc);
    m.layers.set(NOINK); c.layers.set(NOINK); flame.add(m, c);
  }
  g.add(flame);
  // the shock cone: a pale see-through cone opening back from the nose tip, with a brighter ring where it meets the air
  const coneMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 1.0, 1.0), transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false });
  const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 1.0, 1.0), transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false });
  const cone = new THREE.Group();
  const cm = new THREE.Mesh(new THREE.ConeGeometry(5.2, 7.2, 48, 1, true).rotateZ(Math.PI / 2).translate(HL - 3.6, 0, 0), coneMat);
  const rm = new THREE.Mesh(new THREE.TorusGeometry(5.1, 0.12, 6, 64).rotateY(Math.PI / 2).translate(HL - 7.2, 0, 0), ringMat);
  for (const m of [cm]) { m.layers.set(NOINK); cone.add(m); }
  void rm;
  g.add(cone);
  return { g, door, handle, gear, flame, fm, fc, cone, coneMat, ringMat };
};

/** the bomber in its own frame (nose +x): a long silver tube, a glazed round nose, tapered wings, four engines with
 *  propellers, a tall fin */
const makeBomber = () => {
  const g = new THREE.Group(), b = new Batch(), silver = lam("b29Silver", () => ({ color: "#c9ced6" })), grey = lam("b29Grey", () => ({ color: "#8a909a" }));
  b.add(new THREE.CylinderGeometry(1.45, 1.45, 24, 28).rotateZ(Math.PI / 2).translate(1, 0, 0), silver);
  b.add(new THREE.SphereGeometry(1.45, 24, 16, 0, TAU, 0, Math.PI / 2).rotateZ(-Math.PI / 2).translate(13, 0, 0), lam("b29Glass", () => ({ color: "#9fc2dc" })));
  for (let k = 0; k < 6; k++) b.add(new THREE.TorusGeometry(1.45 * Math.sin(((k + 1) / 7) * Math.PI / 2) + 0.01, 0.03, 4, 28).rotateY(Math.PI / 2).translate(13 + 1.45 * Math.cos(((k + 1) / 7) * Math.PI / 2), 0, 0), grey);
  b.add(new THREE.CylinderGeometry(0.4, 1.45, 6, 24).rotateZ(Math.PI / 2).translate(-14, 0.3, 0), silver);
  const wing = (s: number) => {
    const sh = new THREE.Shape();
    sh.moveTo(4.2, s * 1.3); sh.lineTo(1.2, s * 21.5); sh.lineTo(-0.6, s * 21.5); sh.lineTo(-1.6, s * 1.3); sh.closePath();
    return new THREE.ExtrudeGeometry(sh, { depth: 0.36, bevelEnabled: true, bevelSegments: 1, bevelSize: 0, bevelThickness: 0.01 }).rotateX(Math.PI / 2).translate(0, 0.1, 0);
  };
  for (const s of [-1, 1]) b.add(wing(s), silver);
  for (const s of [-1, 1]) for (const z of [6, 11.5]) {
    b.add(new THREE.CylinderGeometry(0.75, 0.6, 4.2, 18).rotateZ(Math.PI / 2).translate(3.0, -0.1, s * z), silver);
    b.add(new THREE.CylinderGeometry(0.55, 0.55, 0.2, 18).rotateZ(Math.PI / 2).translate(5.15, -0.1, s * z), black());
  }
  const fs = new THREE.Shape();
  fs.moveTo(-9, 1.2); fs.lineTo(-14.5, 8.6); fs.lineTo(-16.6, 8.6); fs.lineTo(-17, 0.6); fs.closePath();
  b.add(new THREE.ExtrudeGeometry(fs, { depth: 0.3, bevelEnabled: true, bevelSegments: 1, bevelSize: 0, bevelThickness: 0.01 }).translate(0, 0, -0.15), silver);
  for (const s of [-1, 1]) {
    const ts = new THREE.Shape();
    ts.moveTo(-12.5, s * 0.8); ts.lineTo(-15.2, s * 7); ts.lineTo(-16.8, s * 7); ts.lineTo(-16.8, s * 0.8); ts.closePath();
    b.add(new THREE.ExtrudeGeometry(ts, { depth: 0.2, bevelEnabled: true, bevelSegments: 1, bevelSize: 0, bevelThickness: 0.01 }).rotateX(Math.PI / 2).translate(0, 0.6, 0), silver);
  }
  // the bomb bay: a dark slot under the belly where the rocket plane hangs
  b.add(new THREE.BoxGeometry(7, 0.1, 1.6).translate(0.6, -1.42, 0), dark());
  b.build(g, false);
  // spinning propellers (blurred discs)
  const props: THREE.Mesh[] = [];
  const pm = new THREE.MeshBasicMaterial({ color: "#7a808a", transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide });
  for (const s of [-1, 1]) for (const z of [6, 11.5]) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(2.1, 32).rotateY(Math.PI / 2), pm);
    m.position.set(5.3, -0.1, s * z); m.layers.set(NOINK); g.add(m); props.push(m);
  }
  shadowAll(g);
  return { g, props };
};

export class Hero {
  group = new THREE.Group();
  private x1 = makeX1();
  private b29 = makeBomber();
  constructor() { this.group.add(this.x1.g, this.b29.g); }
  update(_id: number, p: PropPose) {
    const P = p.plane, x = this.x1;
    x.g.visible = P.show;
    if (P.show) {
      x.g.position.set(...P.pos);
      x.g.rotation.set(P.roll, P.yaw, P.pitch, "YZX");
      x.gear.visible = P.gear;
      x.door.rotation.y = (1 - P.door) * 1.9; // swings out about its front hinge
      x.handle.visible = P.handle;
      const fl = P.flame;
      x.flame.visible = fl > 0.01;
      const flick = 0.85 + 0.15 * Math.sin(p.t * 47) * Math.sin(p.t * 31);
      x.flame.scale.set(fl * flick, 1, 1);
      x.fm.opacity = 0.85 * fl; x.fc.opacity = 0.9 * fl;
      const c = P.cone;
      x.cone.visible = c > 0.01;
      x.cone.scale.set(0.4 + 0.6 * c, 0.15 + 0.85 * c, 0.15 + 0.85 * c);
      x.coneMat.opacity = 0.1 * c; x.ringMat.opacity = 0.3 * c;
    }
    const B = p.bomber;
    this.b29.g.visible = B.show;
    if (B.show) {
      this.b29.g.position.set(...B.pos);
      this.b29.props.forEach((m, i) => { m.rotation.x = p.t * 30 + i; });
    }
  }
}
