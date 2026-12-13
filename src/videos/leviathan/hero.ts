// The heroes of "The Ship That Refused to Launch", our own cartoon versions (no plans copied): the Great Eastern (a very
// long black hull with a red boot-top and a gold line, rows of portholes, five funnels, six masts with yards, big paddle
// boxes amidships, cradle blocks under her keel on the ways), the launch ways, the hydraulic rams (iron, then the red
// and gold Birmingham rams; one splits open), the chain checking drum, the capstan barge, and the telegraph cable paid
// out over her stern. Posed every frame from story.ts propPose.
import * as THREE from "three";
import { Batch, lam, boxGeo, V } from "../../engine/build";
import { rep, planksHD } from "../../engine/paint";
import { D0, RIVER, GL, GB, GD, GF, FUN_X, FUN_H, PADDLE_X, PADDLE_R, Z0, RAM_Z, RAM_X, DRUM, BARGE, PropPose, ShipPose, shipPt, V3 } from "./story";

const hullBlack = () => lam("geBlack", () => ({ color: "#262a34" }));
const hullRed = () => lam("hullRed", () => ({ color: "#c8382e" }));
const white = () => lam("hullWhite", () => ({ color: "#f2f0e8" }));
const gold = () => lam("goldLine", () => ({ color: "#e8c45a" }));
const funnelBlack = () => lam("geFunnel", () => ({ color: "#2e2f38" }));
const deckWood = () => lam("deckWood", () => ({ map: rep(planksHD(), 0.6, 0.6), color: "#c99860" }));
const porthole = () => lam("porthole", () => ({ color: "#f2d27a" }));
const brown = () => lam("heroBrown", () => ({ color: "#7a4a2a" }));
const timber = () => lam("waysTimber", () => ({ map: rep(planksHD(), 0.5, 0.5), color: "#a8784e" }));
const iron = () => lam("ramIron", () => ({ color: "#4a4e5a" }));
const ironL = () => lam("ramIronL", () => ({ color: "#8a909c" }));
const redRam = () => lam("ramRed", () => ({ color: "#c23a32" }));
const chainM = () => lam("chainIron", () => ({ color: "#3a3c44" }));
const rope = () => lam("rope", () => ({ color: "#6a5236" }));
const shadowAll = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
const cyl = (r0: number, r1: number, h: number, n = 24) => new THREE.CylinderGeometry(r0, r1, h, n);
/** a thick line between two points (a cylinder) */
const rod = (a: THREE.Vector3, c: THREE.Vector3, r: number, n = 8) => {
  const d = c.clone().sub(a), L = d.length();
  return new THREE.CylinderGeometry(r, r, L, n).translate(0, L / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(a.x, a.y, a.z);
};

/** a plan outline (top view): a straight stem at -L/2, a rounded stern at +L/2, beam B, long parallel sides */
const plan = (L: number, B: number) => {
  const s = new THREE.Shape(), h = L / 2, w = B / 2;
  s.moveTo(-h, 0);
  s.bezierCurveTo(-h + L * 0.06, w * 0.9, -h + L * 0.14, w, -h + L * 0.22, w);
  s.lineTo(h - B * 0.7, w);
  s.quadraticCurveTo(h, w, h, 0);
  s.quadraticCurveTo(h, -w, h - B * 0.7, -w);
  s.lineTo(-h + L * 0.22, -w);
  s.bezierCurveTo(-h + L * 0.14, -w, -h + L * 0.06, -w * 0.9, -h, 0);
  return s;
};
/** extrude a plan outline into a slab from y0 to y1 (a zero-size bevel: r175 builds no caps without one) */
const slab = (sh: THREE.Shape, y0: number, y1: number, k = 1) =>
  new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: true, bevelSegments: 1, bevelSize: 0, bevelThickness: 0.01, curveSegments: 24 })
    .rotateX(-Math.PI / 2).scale(k, 1, k).translate(0, y0, 0);

/** the Great Eastern: bow toward local -x, waterline y 0, keel at -GD, deck at +GF */
const makeShip = () => {
  const g = new THREE.Group(), b = new Batch(), sh = plan(GL, GB);
  b.add(slab(sh, -GD, GF), hullBlack());
  b.add(slab(sh, -GD - 0.02, 0.6, 1.006), hullRed());
  b.add(slab(sh, GF - 1.4, GF - 1.0, 1.006), gold());
  b.add(slab(plan(GL - 1.2, GB - 0.8), GF - 0.1, GF + 0.05), deckWood());
  // portholes: three rows along both sides; hull plate seams
  for (const y of [2.6, 4.8, 7.0]) for (let x = -84; x <= 86; x += 3.4) for (const s of [-1, 1]) if (Math.abs(x - PADDLE_X) > PADDLE_R + 1.5) b.add(cyl(0.32, 0.32, 0.08, 10).rotateX(Math.PI / 2).translate(x, y, s * (GB / 2 + 0.03)), porthole());
  for (let x = -86; x <= 88; x += 6) for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.08, GF + GD - 1.6, 0.04).translate(x, (GF - 1.4 - GD) / 2, s * (GB / 2 + 0.02)), lam("seam", () => ({ color: "#4a505e" })));
  // the paddle boxes: big half drums on both sides amidships, with a gold fan of spokes
  for (const s of [-1, 1]) {
    b.add(new THREE.CylinderGeometry(PADDLE_R, PADDLE_R, 3.6, 32, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2).rotateY(Math.PI / 2).translate(PADDLE_X, GF - 1.2, s * (GB / 2 + 1.8)), hullBlack());
    for (let k = 0; k < 7; k++) { const a = (k / 6) * Math.PI; b.add(new THREE.BoxGeometry(0.35, PADDLE_R * 0.92, 0.06).translate(0, PADDLE_R * 0.46, 0).rotateZ(a - Math.PI / 2).translate(PADDLE_X, GF - 1.2, s * (GB / 2 + 3.62)), gold()); }
    b.add(new THREE.CylinderGeometry(1.2, 1.2, 0.1, 18).rotateX(Math.PI / 2).translate(PADDLE_X, GF - 1.2, s * (GB / 2 + 3.64)), gold());
  }
  // low deckhouses, skylights, a rail along the deck edge, lifeboats
  for (const [x, l] of [[-70, 12], [-46, 10], [-20, 14], [6, 10], [28, 12], [54, 14], [76, 10]] as const) {
    b.add(new THREE.BoxGeometry(l, 2.2, 7).translate(x, GF + 1.1, 0), white());
    b.add(new THREE.BoxGeometry(l * 0.6, 0.4, 2.4).translate(x, GF + 2.4, 0), lam("skylight", () => ({ color: "#3a5a7a" })));
  }
  for (const s of [-1, 1]) {
    b.add(new THREE.BoxGeometry(GL * 0.86, 0.1, 0.1).translate(4, GF + 1.0, s * (GB / 2 - 0.3)), white());
    for (let x = -80; x <= 80; x += 16) if (Math.abs(x - PADDLE_X) > 12) b.add(new THREE.CapsuleGeometry(0.75, 4.2, 4, 10).rotateZ(Math.PI / 2).scale(1, 0.8, 1).translate(x, GF + 0.9, s * (GB / 2 - 1.4)), white());
  }
  // six masts with yards
  for (const [x, h] of [[-80, 34], [-60, 40], [-30, 40], [30, 38], [56, 36], [80, 30]] as const) {
    b.add(cyl(0.3, 0.5, h, 10).translate(x, GF + h / 2, 0), brown());
    for (const y of [0.55, 0.8]) b.add(cyl(0.16, 0.16, 14 - y * 6, 8).rotateX(Math.PI / 2).translate(x, GF + h * y, 0), brown());
  }
  // five funnels
  for (const x of FUN_X) {
    b.add(cyl(1.7, 1.9, FUN_H, 24).translate(x, GF + FUN_H / 2, 0), funnelBlack());
    b.add(cyl(1.72, 1.72, 0.6, 24).translate(x, GF + FUN_H - 2.2, 0), gold());
  }
  // the bowsprit and a figurehead block
  b.add(cyl(0.3, 0.5, 14, 8).rotateZ(-Math.PI / 2 + 0.3).translate(-GL / 2 - 5, GF + 2.5, 0), brown());
  b.build(g, true);
  // the cradle: timber blocks under the keel on two ways (hidden at sea)
  const cradle = new THREE.Group(), cb = new Batch();
  for (const z of [-GB * 0.28, GB * 0.28]) {
    cb.add(new THREE.BoxGeometry(GL * 0.84, 0.8, 4).translate(0, -GD - 0.4, z), timber());
    for (let x = -76; x <= 76; x += 8) cb.add(new THREE.BoxGeometry(1.2, 2.2, 3.6).rotateZ(0.2).translate(x, -GD + 0.4, z + (z > 0 ? 2.6 : -2.6)), timber());
  }
  cb.build(cradle, true); g.add(cradle);
  // cable tanks on deck and the stern sheave with its cable running down into the sea (shown at sea)
  const sea = new THREE.Group(), sb = new Batch();
  for (const x of [-40, 0, 40]) { sb.add(cyl(5.2, 5.2, 2.4, 28).translate(x, GF + 1.2, 0), lam("cableTank", () => ({ color: "#3a3a44" }))); sb.add(cyl(4.4, 4.4, 0.1, 28).translate(x, GF + 2.45, 0), lam("cableCoil", () => ({ color: "#1d1e24" }))); }
  sb.add(cyl(1.4, 1.4, 0.9, 20).rotateX(Math.PI / 2).translate(GL / 2 + 1.2, GF + 1.2, 0), ironL());
  sb.add(new THREE.BoxGeometry(3.4, 0.5, 2.4).translate(GL / 2 - 0.2, GF + 0.3, 0), iron());
  sb.add(rod(V(GL / 2 - 30, GF + 2.5, 0), V(GL / 2 + 1.2, GF + 2.5, 0), 0.18), chainM());
  sb.add(rod(V(GL / 2 + 2.4, GF + 1.2, 0), V(GL / 2 + 13, -1.5, 0), 0.18), chainM());
  sb.build(sea, true); g.add(sea);
  shadowAll(g);
  return { g, cradle, sea };
};

/** the launch ways: two broad timber ramps down the bank into the river, under the hull's whole slide */
const makeWays = () => {
  const g = new THREE.Group(), b = new Batch();
  for (const zz of [-GB * 0.28, GB * 0.28]) {
    // each way runs along z (the slide) under the keel line at local z = zz, from the landward end into the water
    const z0 = Z0 + zz - 4, z1 = Z0 + zz + 46, y0 = D0 + 0.6 - 0.8 + 0.1 * 4, y1 = y0 - 0.1 * 50;
    const L = Math.hypot(z1 - z0, y1 - y0), a = Math.atan2(y0 - y1, z1 - z0);
    void a;
    for (const x of [-72, -36, 0, 36, 72]) b.add(new THREE.BoxGeometry(6, 0.8, L).rotateX(Math.atan2(y0 - y1, z1 - z0)).translate(x, (y0 + y1) / 2 - 0.4, (z0 + z1) / 2), timber());
  }
  // shoring posts along the landward side
  for (let x = -88; x <= 88; x += 11) b.add(new THREE.BoxGeometry(0.6, 6, 0.6).rotateX(-0.5).translate(x, D0 + 2.6, Z0 - GB / 2 - 1.8), timber());
  b.build(g, true);
  g.position.set(RIVER[0], 0, RIVER[2]);
  shadowAll(g);
  return g;
};

/** a hydraulic ram: thrust block, iron cylinder along +z, piston reaching to the hull; strong = red with gold bands */
const makeRam = (strong: boolean) => {
  const g = new THREE.Group(), b = new Batch(), body = strong ? redRam() : iron();
  b.add(new THREE.BoxGeometry(2.6, 2.4, 1.2).translate(0, 1.2, -0.6), timber());
  b.add(cyl(0.75, 0.75, 3.2, 20).rotateX(Math.PI / 2).translate(0, 1.3, 1.6), body);
  for (const z of [0.4, 2.8]) b.add(cyl(0.82, 0.82, 0.25, 20).rotateX(Math.PI / 2).translate(0, 1.3, z), strong ? gold() : ironL());
  b.add(new THREE.BoxGeometry(0.5, 1.0, 0.5).translate(-1.3, 0.5, 1.4), body);
  b.add(cyl(0.05, 0.05, 1.4, 6).rotateZ(0.6).translate(-1.6, 1.3, 1.4), ironL());
  b.build(g, true);
  const piston = new THREE.Group(), pb = new Batch();
  pb.add(cyl(0.42, 0.42, 1, 16).rotateX(Math.PI / 2).translate(0, 0, 0.5), ironL());
  pb.add(new THREE.BoxGeometry(1.4, 1.4, 0.3).translate(0, 0, 1.0), timber());
  pb.build(piston, true); piston.position.set(0, 1.3, 3.2); g.add(piston);
  // the split cylinder (shot 10): torn plates splayed open
  const split = new THREE.Group(), xb = new Batch();
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; xb.add(new THREE.BoxGeometry(0.5, 0.08, 1.4).translate(0, 0.9, 0).rotateZ(a).rotateX(0.5 * Math.sin(a * 3)).translate(0, 1.3, 1.6), iron()); }
  xb.build(split, true); split.visible = false; g.add(split);
  shadowAll(g);
  return { g, piston, split };
};

/** the chain checking drum: a big iron drum on a timber frame, its chain running to the hull */
const makeDrum = () => {
  const g = new THREE.Group(), b = new Batch();
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.5, 2.6, 2.4).translate(s * 1.4, 1.3, 0), timber());
  b.add(new THREE.BoxGeometry(3.6, 0.4, 2.6).translate(0, 0.2, 0), timber());
  b.add(new THREE.BoxGeometry(0.3, 2.2, 0.3).rotateZ(0.5).translate(-2.0, 1.6, 1.2), lam("brakeLever", () => ({ color: "#b8483a" })));
  b.build(g, true);
  const drum = new THREE.Group(), db = new Batch();
  db.add(cyl(1.1, 1.1, 2.2, 24).rotateZ(Math.PI / 2), iron());
  for (const x of [-1.15, 1.15]) db.add(cyl(1.4, 1.4, 0.12, 24).rotateZ(Math.PI / 2).translate(x, 0, 0), ironL());
  for (let k = 0; k < 8; k++) db.add(new THREE.BoxGeometry(2.0, 0.22, 0.18).translate(0, 1.12, 0).applyMatrix4(new THREE.Matrix4().makeRotationX((k / 8) * Math.PI * 2)), chainM());
  db.build(drum, true); drum.position.y = 1.7; g.add(drum);
  g.position.set(RIVER[0] + DRUM[0], D0, RIVER[2] + DRUM[2]);
  shadowAll(g);
  return { g, drum };
};

/** the capstan barge in the river (shot 9): a flat barge, a capstan with four bars, chains to the hull */
const makeBarge = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(new THREE.BoxGeometry(16, 1.6, 8).translate(0, 0.1, 0), lam("bargeHull", () => ({ color: "#5a4636" })));
  b.add(new THREE.BoxGeometry(15.4, 0.12, 7.4).translate(0, 0.95, 0), deckWood());
  b.build(g, true);
  const cap = new THREE.Group(), cb = new Batch();
  cb.add(cyl(0.7, 0.9, 1.4, 16).translate(0, 0.7, 0), brown());
  cb.add(cyl(0.95, 0.95, 0.2, 16).translate(0, 1.4, 0), ironL());
  for (let k = 0; k < 4; k++) cb.add(new THREE.BoxGeometry(4.4, 0.14, 0.14).translate(0, 1.15, 0).rotateY((k * Math.PI) / 4), timber());
  cb.build(cap, true); cap.position.set(0, 1.0, 0); g.add(cap);
  g.position.set(RIVER[0] + BARGE[0], D0 + 0.05, RIVER[2] + BARGE[2]);
  shadowAll(g);
  return { g, cap };
};

const poseShip = (g: THREE.Object3D, s: NonNullable<ShipPose>) => { g.position.set(s.at[0], s.at[1], s.at[2]); g.rotation.set(s.roll, s.yaw, s.pitch, "YXZ"); };

export class Hero {
  group = new THREE.Group();
  private ship = makeShip();
  private ways = makeWays();
  private rams = RAM_X.map(() => makeRam(false));
  private strong = RAM_X.map(() => makeRam(true));
  private drum = makeDrum();
  private barge = makeBarge();
  private chains = new THREE.Group();
  private taut = new THREE.Group();
  private slack = new THREE.Group();
  constructor() {
    this.group.add(this.ship.g, this.ways, this.drum.g, this.barge.g, this.chains, this.taut, this.slack);
    [...this.rams, ...this.strong].forEach((r, k) => { r.g.position.set(RIVER[0] + RAM_X[k % RAM_X.length], D0, RIVER[2] + RAM_Z); this.group.add(r.g); });
    // the checking chain: taut from the drum to the hull before "go", sagging after
    const tb = new Batch(), sb = new Batch(), d = new THREE.Vector3(RIVER[0] + DRUM[0], D0 + 1.7, RIVER[2] + DRUM[2]), h = new THREE.Vector3(RIVER[0] + DRUM[0], D0 + 2.4, RIVER[2] + Z0 - GB / 2);
    tb.add(rod(d, h, 0.12), chainM());
    const mid = d.clone().lerp(h, 0.5).add(new THREE.Vector3(0, -1.6, 0));
    sb.add(rod(d, mid, 0.12), chainM()); sb.add(rod(mid, h.clone().add(new THREE.Vector3(0, 0, 1.2)), 0.12), chainM());
    tb.build(this.taut, false); sb.build(this.slack, false);
    void rope; void white;
  }
  update(id: number, p: PropPose) {
    const s = p.ship;
    this.ship.g.visible = !!s;
    if (s) {
      poseShip(this.ship.g, s);
      this.ship.cradle.visible = !s.sea && id < 17 || (id === 17 && p.f < 1500);
      this.ship.sea.visible = !!s.sea;
    }
    const yard = id <= 17;
    this.ways.visible = yard;
    this.drum.g.visible = yard;
    this.drum.drum.rotation.x = -p.drum;
    this.taut.visible = yard && id <= 7 && p.chainSlack < 0.5;
    this.slack.visible = yard && id <= 16 && p.chainSlack >= 0.5;
    this.barge.g.visible = p.barge;
    this.barge.cap.rotation.y = p.capstan;
    // the chains from the capstan to the hull's river side
    this.chains.clear();
    if (p.barge && s) {
      const cb = new Batch(), c = new THREE.Vector3(RIVER[0] + BARGE[0], D0 + 1.6, RIVER[2] + BARGE[2]);
      for (const x of [-12, 12]) cb.add(rod(c, new THREE.Vector3(...shipPt(s, [x, -1, GB / 2])), 0.12), chainM());
      cb.build(this.chains, false);
    }
    // the rams: pistons reach the hull's landward side; the strong ones replace the iron ones from shot 12
    const hullZ = s ? s.at[2] - GB / 2 : 0;
    const show = p.rams.on && yard;
    this.rams.forEach((r, k) => {
      r.g.visible = show && !p.rams.strong;
      r.piston.position.z = 3.2; r.piston.scale.z = Math.max(0.3, hullZ - (RIVER[2] + RAM_Z + 3.2) - 0.15 - 0.05 * (1 - p.rams.push));
      const br = k === 1 && p.rams.broken > 0.5;
      r.split.visible = br; r.piston.visible = !br;
    });
    this.strong.forEach((r) => {
      r.g.visible = show && p.rams.strong;
      r.piston.position.z = 3.2; r.piston.scale.z = Math.max(0.3, hullZ - (RIVER[2] + RAM_Z + 3.2) - 0.15);
    });
  }
}
export type { V3 };
void boxGeo; void hullRed;
