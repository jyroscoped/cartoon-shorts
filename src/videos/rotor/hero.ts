// The heroes of "Concorde Ate Their Hats": our own storybook supersonic airliner (a slim white needle of a fuselage
// built in segments, a drooping nose, an ogival delta wing, four engines in two square nacelles, a tall swept fin, no
// airline name or logo), the cockpit bulkhead panel that slides back when the fuselage stretches, and the flight
// engineer's cap. Posed every frame from story.ts propPose: the plane stretches (exaggerated), its nose glows with
// heat, the paint sweeps from the nose to the tail, the gap opens and closes, the cap goes into it and gets squeezed.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { ctex } from "../../engine/paint";
import { twoTone } from "../../engine/shade";
import { LEN, FR, CK, CK_X, CON_Z1, GAP_MAX, PropPose } from "./story";

const TAU = Math.PI * 2;
const shadowAll = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !(m.material as THREE.Material).transparent) { m.castShadow = true; m.receiveShadow = true; } });
const dark = () => lam("cdDark", () => ({ color: "#232a3a" }));
const grey = () => lam("cdGrey", () => ({ color: "#b9bfc8" }));
const black = () => lam("cdBlack", () => ({ color: "#24242c" }));
const chrome = () => lam("cdChrome", () => ({ color: "#d8dde4" }));
const WHITE = "#f7f6f2", METAL = "#9aa4b0";

/** fuselage radius at x (nose tip at +LEN/2, tail at -LEN/2) */
const H = LEN / 2;
export const rAt = (x: number) => {
  if (x >= 20) { const u = Math.min(1, (x - 20) / (H - 20)); return Math.max(0.02, FR * (1 - u ** 1.7) ** 0.62); }
  if (x >= -20) return FR;
  const u = Math.min(1, (-20 - x) / (H - 20));
  return FR - (FR - 0.42) * u ** 1.4;
};
/** wing root height (low wing) */
export const WING_Y = -FR * 0.5;

/** a bare-metal panel texture: faint panel seams and rivet rows (the paint covers it) */
const metalTex = () => ctex("cdMetal", 512, 256, (g, r) => {
  g.fillStyle = METAL; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)"; g.fillRect(r() * 512, r() * 256, 20 + r() * 40, 2); }
  g.strokeStyle = "rgba(60,70,85,0.45)"; g.lineWidth = 3;
  for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  g.beginPath(); g.moveTo(0, 128); g.lineTo(512, 128); g.stroke();
  g.fillStyle = "rgba(50,60,75,0.5)"; for (let x = 6; x < 512; x += 12) for (const y of [8, 120, 136, 248]) g.fillRect(x, y, 3, 3);
});

type Seg = { m: THREE.Mesh; white: THREE.MeshLambertMaterial; metal: THREE.MeshLambertMaterial; x: number };
/** the plane in its own frame: nose +x, up +y, wings along z. Returns the parts the pose moves */
const makePlane = () => {
  const g = new THREE.Group(), body = new THREE.Group(), nose = new THREE.Group();
  const segs: Seg[] = [];
  const xs = [H, 29, 27, 25, 23, 20, 15, 10, 5, 0, -5, -10, -15, -20, -24, -28, -H];
  const NOSE_X = 23, NOSE_Y = -FR * 0.35;
  nose.position.set(NOSE_X, NOSE_Y, 0);
  for (let i = 0; i < xs.length - 1; i++) {
    const x1 = xs[i], x0 = xs[i + 1], len = x1 - x0;
    const geo = new THREE.CylinderGeometry(rAt(x1), rAt(x0), len, 28, 1).rotateZ(-Math.PI / 2).translate((x0 + x1) / 2, 0, 0);
    const white = twoTone(new THREE.MeshLambertMaterial({ color: WHITE }));
    const metal = twoTone(new THREE.MeshLambertMaterial({ map: metalTex(), color: "#ffffff" }));
    const m = new THREE.Mesh(geo, white);
    if (x0 >= NOSE_X - 0.01) { geo.translate(-NOSE_X, -NOSE_Y, 0); nose.add(m); } else body.add(m);
    segs.push({ m, white, metal, x: (x0 + x1) / 2 });
  }
  body.add(nose);
  // the cockpit windscreen (a dark visor band on top, just behind the nose hinge) and side windows
  const b = new Batch();
  for (const s of [-1, 1]) {
    b.add(new THREE.BoxGeometry(2.0, 0.34, 0.5).rotateX(s * 0.55).translate(21.6, FR * 0.62, s * 0.62), dark());
    // the tiny passenger windows
    for (let x = 18.5; x > -16; x -= 1.05) b.add(new THREE.BoxGeometry(0.26, 0.34, 0.06).translate(x, 0.28, s * (FR - 0.01)), dark());
    // doors (a darker outline)
    for (const x of [17.2, -1.0]) b.add(new THREE.BoxGeometry(0.9, 1.7, 0.04).translate(x, 0.1, s * (FR + 0.005)), lam("cdDoor", () => ({ color: "#dfe3e8" })));
  }
  b.build(body, false);
  // the wing: an ogival delta, low on the body (one shape per side, extruded thin)
  const LE: [number, number][] = [[12, 1.2], [6, 2.0], [0, 3.3], [-6, 5.4], [-11, 8.0], [-16, 10.4], [-21, 12.1], [-25.5, 12.8]];
  const wingGeo = (s: number) => {
    const sh = new THREE.Shape();
    sh.moveTo(LE[0][0], s * LE[0][1]);
    for (const [x, z] of LE.slice(1)) sh.lineTo(x, s * z);
    sh.lineTo(-28.6, s * 12.5); sh.lineTo(-28.6, s * 1.2); sh.closePath();
    return new THREE.ExtrudeGeometry(sh, { depth: 0.42, bevelEnabled: true, bevelSegments: 1, bevelSize: 0, bevelThickness: 0.01, curveSegments: 4 }).rotateX(Math.PI / 2).translate(0, WING_Y + 0.42, 0);
  };
  const wingMat = lam("cdWing", () => ({ color: WHITE }));
  const w = new Batch();
  for (const s of [-1, 1]) w.add(wingGeo(s), wingMat);
  // elevons: a grey hinge line along the trailing edge
  for (const s of [-1, 1]) w.add(new THREE.BoxGeometry(0.5, 0.44, 11).translate(-28.4, WING_Y + 0.2, s * 6.9), grey());
  // the engines: two square nacelles under the wing, two engines each (intakes ahead, nozzles behind)
  for (const s of [-1, 1]) {
    const zc = s * 4.6, y1 = WING_Y, y0 = WING_Y - 1.7;
    w.add(new THREE.BoxGeometry(18.5, y1 - y0, 4.0).translate(-18.0, (y0 + y1) / 2, zc), lam("cdNacelle", () => ({ color: "#e9eaee" })));
    w.add(new THREE.BoxGeometry(18.5, 0.25, 4.05).translate(-18.0, y0 + 0.05, zc), grey());
    for (const dz of [-1, 1]) {
      w.add(new THREE.BoxGeometry(0.1, 1.2, 1.6).translate(-8.72, (y0 + y1) / 2, zc + dz * 0.98), dark());
      w.add(new THREE.CylinderGeometry(0.62, 0.7, 1.2, 14).rotateZ(Math.PI / 2).translate(-27.6, (y0 + y1) / 2, zc + dz * 0.98), lam("cdNozzle", () => ({ color: "#4a4e58" })));
      w.add(new THREE.CylinderGeometry(0.45, 0.45, 0.1, 14).rotateZ(Math.PI / 2).translate(-28.25, (y0 + y1) / 2, zc + dz * 0.98), black());
    }
  }
  w.build(body, false);
  // the fin: tall and swept, its own segment so the paint reaches it last
  const fs = new THREE.Shape();
  fs.moveTo(-16.5, FR * 0.6); fs.lineTo(-26.6, 8.4); fs.lineTo(-29.6, 8.4); fs.lineTo(-31.2, FR * 0.3); fs.closePath();
  const finGeo = new THREE.ExtrudeGeometry(fs, { depth: 0.36, bevelEnabled: true, bevelSegments: 1, bevelSize: 0, bevelThickness: 0.01 }).translate(0, 0, -0.18);
  const finW = twoTone(new THREE.MeshLambertMaterial({ color: WHITE })), finM = twoTone(new THREE.MeshLambertMaterial({ map: metalTex(), color: "#ffffff" }));
  const fin = new THREE.Mesh(finGeo, finW);
  body.add(fin);
  segs.push({ m: fin, white: finW, metal: finM, x: -27 });
  // a rudder line on the fin
  const rb = new Batch();
  rb.add(new THREE.BoxGeometry(0.2, 7.2, 0.4).rotateZ(0.12).translate(-29.6, 4.6, 0), grey());
  rb.build(body, false);
  // the landing gear: tall legs, a four-wheel bogie under each wing, a twin nose wheel
  const gear = new THREE.Group(), gb = new Batch(), legH = 4.6 - 0.55 + WING_Y; // wheels (r 0.55) on the apron with the body at PARK_Y = 4.6
  for (const s of [-1, 1]) {
    gb.add(new THREE.CylinderGeometry(0.16, 0.16, legH, 10).translate(-13.5, WING_Y - legH / 2, s * 7.6), chrome());
    for (const dx of [-0.8, 0.8]) for (const dz of [-0.45, 0.45]) gb.add(new THREE.CylinderGeometry(0.55, 0.55, 0.36, 18).rotateX(Math.PI / 2).translate(-13.5 + dx, WING_Y - legH, s * 7.6 + dz), black());
  }
  gb.add(new THREE.CylinderGeometry(0.13, 0.13, 4.6 - 0.5 - FR, 10).translate(17.0, -FR - (4.6 - 0.5 - FR) / 2, 0), chrome());
  for (const dz of [-0.3, 0.3]) gb.add(new THREE.CylinderGeometry(0.45, 0.45, 0.28, 16).rotateX(Math.PI / 2).translate(17.0, -4.6 + 0.45, dz), black());
  gb.build(gear, false);
  body.add(gear);
  g.add(body);
  shadowAll(g);
  return { g, body, nose, segs, gear };
};

// ---------------- the cockpit bulkhead panel and the cap ----------------
/** the bulkhead behind the engineer's console: a cream panel with a fire extinguisher and a grab handle; its front
 *  edge sits at z = CON_Z1 + gap */
const makeBulkhead = () => {
  const g = new THREE.Group(), b = new Batch(), Lz = 1.4;
  const panel = lam("ckPanel", () => ({ color: "#d9d2c0" }));
  b.add(new THREE.BoxGeometry(0.12, 2.0, Lz).translate(0, 1.0, Lz / 2), panel);
  b.add(new THREE.BoxGeometry(0.16, 2.0, 0.06).translate(0, 1.0, 0.03), lam("ckEdge", () => ({ color: "#8f8a7c" })));
  b.add(new THREE.CylinderGeometry(0.075, 0.075, 0.42, 14).translate(-0.12, 0.62, 0.55), lam("ckRed", () => ({ color: "#d23a32" })));
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 8).translate(-0.12, 0.87, 0.55), black());
  b.add(new THREE.BoxGeometry(0.06, 0.06, 0.4).translate(-0.1, 1.45, 0.4), chrome());
  b.build(g, false);
  shadowAll(g);
  return g;
};
const makeCap = () => {
  const g = new THREE.Group(), b = new Batch(), navy = lam("capNavy", () => ({ color: "#26314f" }));
  b.add(new THREE.CylinderGeometry(0.115, 0.1, 0.075, 20).translate(0, 0.04, 0), navy);
  b.add(new THREE.CylinderGeometry(0.135, 0.115, 0.03, 20).translate(0, 0.09, 0), navy);
  b.add(new THREE.CylinderGeometry(0.102, 0.102, 0.022, 20).translate(0, 0.02, 0), lam("capGold", () => ({ color: "#e0b24a" })));
  b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.012, 20, 1, false, -Math.PI / 2, Math.PI).scale(1, 1, 0.9).translate(0, 0.0, 0.07), black());
  b.add(new THREE.SphereGeometry(0.022, 10, 8).translate(0, 0.06, 0.1), lam("capBadge", () => ({ color: "#f0d070" })));
  b.build(g, false);
  shadowAll(g);
  return g;
};

export class Hero {
  group = new THREE.Group();
  private plane = makePlane();
  private bulk = makeBulkhead();
  private cap = makeCap();
  constructor() {
    this.bulk.position.set(CK[0] + CK_X, CK[1], CK[2] + CON_Z1);
    this.group.add(this.plane.g, this.bulk, this.cap);
  }
  update(_id: number, p: PropPose) {
    const P = p.plane, pl = this.plane;
    pl.g.visible = P.show;
    if (P.show) {
      pl.g.position.set(...P.pos);
      pl.g.rotation.set(P.roll, P.yaw, P.pitch, "YZX");
      pl.body.scale.set(1 + 0.05 * P.stretch, 1, 1);
      pl.nose.rotation.z = -P.droop;
      pl.gear.visible = P.gear > 0.5;
      const xp = H - P.paint * (LEN + 2); // the paint line sweeps from the nose to the tail
      for (const s of pl.segs) {
        const painted = s.x >= xp;
        s.m.material = painted ? s.white : s.metal;
        const k = P.heat * Math.max(0, (s.x + 8) / (H + 8)) ** 0.9;
        s.white.emissive.setRGB(1.0 * k * 1.25, 0.4 * k * 1.25, 0.08 * k * 1.25);
      }
    }
    // the bulkhead slides back with the gap
    this.bulk.position.z = CK[2] + CON_Z1 + p.gap * GAP_MAX;
    // the cap: from the engineer's hand into the gap, then squeezed edge-on
    const C = p.cap;
    this.cap.visible = C.show;
    if (C.show) {
      const a: [number, number, number] = [CK[0] + 0.75, 1.12, CK[2] + 0.62], b: [number, number, number] = [CK[0] + CK_X - 0.06, 1.02, CK[2] + CON_Z1 + 0.1];
      const u = C.u, arc = 0.12 * Math.sin(Math.PI * u);
      this.cap.position.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + arc, a[2] + (b[2] - a[2]) * u);
      this.cap.rotation.set(u * Math.PI / 2, 0, 0.3 * (1 - u));
      this.cap.scale.set(1, 1 - 0.55 * C.squash, 1);
    }
  }
}
void TAU;
