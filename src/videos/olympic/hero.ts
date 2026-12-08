// The heroes of "A Liner That Really Sucked", our own cartoon ships (no plans or liveries copied): the liner (a long
// black hull with a red boot-top and a gold line, white decks, rows of portholes, four raked buff funnels with black
// tops, lifeboats, two masts; the same model is her twin sister), HMS Hawke (a grey cruiser with a ram bow that
// crumples, two funnels, turrets), the New York (a smaller liner, black funnels with white bands, moored with ropes that
// snap), a rowing boat, and a dock crane swinging a propeller shaft. Posed every frame from story.ts propPose.
import * as THREE from "three";
import { Batch, lam, boxGeo } from "../../engine/build";
import { rep, planksHD } from "../../engine/paint";
import { D0, RIVER, STAITHE, RIVER_W, BERTH_Z, LL, LB, LDECK, LSUP, FUN_X, FUN_H, HL, HB, HDECK, NL, NB, NDECK, NY_X, NY_Z, LB as _LB, PropPose, ShipPose, shipPt, V3 } from "./story";
void _LB;

const hullBlack = () => lam("linerBlack", () => ({ color: "#262a34" }));
const hullRed = () => lam("hullRed", () => ({ color: "#c8382e" }));
const white = () => lam("hullWhite", () => ({ color: "#f2f0e8" }));
const gold = () => lam("goldLine", () => ({ color: "#e8c45a" }));
const buff = () => lam("funnelBuff", () => ({ color: "#e0a24a" }));
const black = () => lam("funnelTop", () => ({ color: "#22232a" }));
const deckWood = () => lam("deckWood", () => ({ map: rep(planksHD(), 0.6, 0.6), color: "#c99860" }));
const glass = () => lam("heroGlass", () => ({ color: "#3a5a7a" }));
const porthole = () => lam("porthole", () => ({ color: "#f2d27a" }));
const grey = () => lam("navyGrey", () => ({ color: "#8e97a2" }));
const greyD = () => lam("navyGreyD", () => ({ color: "#5e6670" }));
const brown = () => lam("heroBrown", () => ({ color: "#7a4a2a" }));
const rope = () => lam("rope", () => ({ color: "#6a5236" }));
const shadowAll = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });

/** a plan outline (top view): pointed bow at -L/2, rounded stern at +L/2, beam B */
const plan = (L: number, B: number, bluff = 0.5) => {
  const s = new THREE.Shape(), h = L / 2, w = B / 2;
  s.moveTo(-h, 0);
  s.bezierCurveTo(-h + L * 0.18 * bluff * 2, w * 0.95, -h + L * 0.3, w, -h + L * 0.4, w);
  s.lineTo(h - B * 0.6, w);
  s.quadraticCurveTo(h, w, h, 0);
  s.quadraticCurveTo(h, -w, h - B * 0.6, -w);
  s.lineTo(-h + L * 0.4, -w);
  s.bezierCurveTo(-h + L * 0.3, -w, -h + L * 0.18 * bluff * 2, -w * 0.95, -h, 0);
  return s;
};
/** extrude a plan outline into a slab from y0 to y1 (a zero-size bevel: r175 builds no caps without one) */
const slab = (sh: THREE.Shape, y0: number, y1: number, k = 1) =>
  new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: true, bevelSegments: 1, bevelSize: 0, bevelThickness: 0.01, curveSegments: 24 })
    .rotateX(-Math.PI / 2).scale(k, 1, k).translate(0, y0, 0);
const cyl = (r0: number, r1: number, h: number, n = 24) => new THREE.CylinderGeometry(r0, r1, h, n);
const foamOf = (L: number, B: number) => {
  const m = new THREE.Mesh(new THREE.ShapeGeometry(plan(L + 4, B + 3, 0.35), 24).rotateX(-Math.PI / 2).translate(0, 0.07, 0), lam("foam", () => ({ color: "#f4f8fa" })));
  m.castShadow = false;
  return m;
};

/** the liner: bow toward local -x, waterline y 0 */
const makeLiner = () => {
  const g = new THREE.Group(), b = new Batch(), sh = plan(LL, LB, 0.3);
  b.add(slab(sh, -5, LDECK), hullBlack());
  b.add(slab(sh, -0.5, 0.7, 1.008), hullRed());
  b.add(slab(sh, LDECK - 1.5, LDECK - 1.15, 1.006), gold());
  b.add(slab(plan(LL - 1.2, LB - 0.8, 0.3), LDECK - 0.1, LDECK + 0.05), deckWood());
  // portholes: two rows along both sides
  for (const y of [3.8, 5.8]) for (let x = -52; x <= 55; x += 3.2) for (const s of [-1, 1]) b.add(cyl(0.3, 0.3, 0.08, 10).rotateX(Math.PI / 2).translate(x, y, s * (LB / 2 + 0.03)), porthole());
  // the white decks: a long house, a shorter boat-deck house, the bridge with wings
  b.add(new THREE.BoxGeometry(84, LSUP - LDECK, LB - 1.6).translate(-2, (LDECK + LSUP) / 2, 0), white());
  b.add(new THREE.BoxGeometry(70, 2.4, LB - 5).translate(-4, LSUP + 1.2, 0), white());
  b.add(new THREE.BoxGeometry(4, 2.6, LB + 3).translate(-40, LSUP + 1.3, 0), white());
  b.add(new THREE.BoxGeometry(4.2, 0.3, LB + 3.2).translate(-40, LSUP + 2.75, 0), brown());
  b.add(boxGeo(new THREE.Vector3(-42.1, LSUP + 2.9, -LB / 2 - 1.6), new THREE.Vector3(-37.9, LSUP + 2.93, LB / 2 + 1.6), 1.6), deckWood());
  // hull plate seams down both sides
  for (let x = -54; x <= 56; x += 5.5) for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.07, LDECK - 2.2, 0.04).translate(x, (LDECK - 1.5 + 0.7) / 2, s * (LB / 2 + 0.02)), lam("seam", () => ({ color: "#4a505e" })));
  for (const s of [-1, 1]) {
    // window rows on the white decks
    for (const y of [LDECK + 1.6, LDECK + 3.8]) b.add(new THREE.BoxGeometry(80, 0.8, 0.06).translate(-2, y, s * (LB / 2 - 0.77)), glass());
    b.add(new THREE.BoxGeometry(3.4, 0.9, 0.06).translate(-40, LSUP + 1.6, s * (LB / 2 + 1.53)), glass());
    // lifeboats along the boat deck
    for (let x = -34; x <= 30; x += 8) if (Math.abs(x - 6) > 3 && Math.abs(x + 12) > 3) {
      b.add(new THREE.CapsuleGeometry(0.7, 3.4, 4, 10).rotateZ(Math.PI / 2).scale(1, 0.8, 1).translate(x, LSUP + 0.9, s * (LB / 2 - 1.2)), white());
      b.add(new THREE.BoxGeometry(4.6, 0.12, 1.2).translate(x, LSUP + 1.3, s * (LB / 2 - 1.2)), lam("boatCover", () => ({ color: "#c8c0a8" })));
    }
    // a rail along the main deck edge
    b.add(new THREE.BoxGeometry(LL * 0.78, 0.08, 0.08).translate(0, LDECK + 1.0, s * (LB / 2 - 0.3)), white());
  }
  // masts and a forecastle deckhouse
  b.add(cyl(0.25, 0.4, 30, 10).translate(-50, LDECK + 15, 0), brown());
  b.add(cyl(0.25, 0.4, 26, 10).translate(48, LDECK + 13, 0), brown());
  b.add(new THREE.BoxGeometry(8, 1.8, 6).translate(-50, LDECK + 0.9, 0), white());
  b.build(g, true);
  // the funnels (each a group, so an unfinished sister can show fewer)
  const funnels = FUN_X.map((x) => {
    const f = new THREE.Group(), fb = new Batch();
    fb.add(cyl(2.0, 2.2, FUN_H, 24).scale(1.25, 1, 1).translate(0, FUN_H / 2, 0), buff());
    fb.add(cyl(2.02, 2.02, 2.6, 24).scale(1.25, 1, 1).translate(0, FUN_H - 1.3, 0), black());
    fb.build(f, true); f.position.set(x, LSUP + 2.2, 0); f.rotation.z = -0.1; g.add(f); return f;
  });
  // two holes torn in the starboard quarter (shown after the crunch)
  const holes = new THREE.Group();
  const holeShape = (cx: number, cy: number, w: number, h: number, seed: number) => {
    const s = new THREE.Shape(), n = 11;
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, r = 0.7 + 0.3 * Math.abs(Math.sin(a * 3 + seed)); const p: [number, number] = [cx + Math.cos(a) * w * r, cy + Math.sin(a) * h * r]; if (i) s.lineTo(...p); else s.moveTo(...p); }
    return s;
  };
  for (const [x, y, w, h, sd] of [[36, 4.2, 2.6, 2.4, 1], [42.5, 5.2, 2.0, 2.9, 4]] as const) {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(holeShape(x, y, w, h, sd)), lam("hole", () => ({ color: "#0e0f14", side: THREE.DoubleSide })));
    m.position.z = LB / 2 + 0.06; holes.add(m);
    const rim = new THREE.Mesh(new THREE.ShapeGeometry(holeShape(x, y, w * 1.25, h * 1.2, sd + 0.3)), lam("holeRim", () => ({ color: "#6a5a54", side: THREE.DoubleSide })));
    rim.position.z = LB / 2 + 0.04; holes.add(rim);
  }
  g.add(holes);
  const foam = foamOf(LL, LB); g.add(foam);
  shadowAll(g); foam.castShadow = false; holes.traverse((o) => { o.castShadow = false; });
  return { g, funnels, holes, foam };
};

/** HMS Hawke: bow toward local -x; the ram bow is its own group (crumples) */
const makeHawke = () => {
  const g = new THREE.Group(), b = new Batch();
  const BX = -HL / 2 + 8, w = HB / 2;
  // the hull behind the bow: square shoulders at BX, a rounded stern
  const sh = new THREE.Shape();
  sh.moveTo(BX, -w); sh.lineTo(HL / 2 - HB * 0.6, -w); sh.quadraticCurveTo(HL / 2, -w, HL / 2, 0); sh.quadraticCurveTo(HL / 2, w, HL / 2 - HB * 0.6, w); sh.lineTo(BX, w); sh.lineTo(BX, -w);
  b.add(slab(sh, -3, HDECK), grey());
  b.add(slab(sh, -0.4, 0.4, 1.01), hullRed());
  b.add(slab(sh, HDECK - 0.05, HDECK + 0.06, 0.98), deckWood());
  // superstructure: the bridge, two funnels, masts, two turrets with guns
  b.add(new THREE.BoxGeometry(3.6, 3.2, 5.8).translate(-13, HDECK + 1.6, 0), greyD());
  // the open bridge: a platform over the house, a weather screen along its front, the wheel pedestal
  b.add(new THREE.BoxGeometry(5.0, 0.3, HB + 1.2).translate(-13, HDECK + 3.3, 0), grey());
  b.add(new THREE.BoxGeometry(0.4, 1.1, HB + 1.2).translate(-15.3, HDECK + 4.0, 0), grey());
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(5.0, 0.9, 0.12).translate(-13, HDECK + 3.9, s * (HB / 2 + 0.55)), greyD());
  b.add(cyl(0.15, 0.2, 1.0, 8).translate(-14.2, HDECK + 3.95, 0.6), brown());
  for (const x of [-4, 5]) { b.add(cyl(1.3, 1.4, 8, 18).translate(x, HDECK + 4, 0), grey()); b.add(cyl(1.32, 1.32, 1.2, 18).translate(x, HDECK + 7.4, 0), black()); }
  b.add(cyl(0.2, 0.3, 16, 8).translate(-16, HDECK + 8, 0), greyD());
  b.add(cyl(0.2, 0.3, 14, 8).translate(15, HDECK + 7, 0), greyD());
  for (const [x, d] of [[-19, -1], [20, 1]] as const) {
    b.add(cyl(1.6, 1.8, 1.4, 16).translate(x, HDECK + 0.7, 0), greyD());
    b.add(cyl(0.18, 0.2, 5, 8).rotateZ(Math.PI / 2).translate(x + d * 3.2, HDECK + 1.0, 0), greyD());
  }
  for (let x = -10; x < 22; x += 4) for (const s of [-1, 1]) b.add(cyl(0.3, 0.3, 0.08, 10).rotateX(Math.PI / 2).translate(x, 2.2, s * (w + 0.03)), porthole());
  // a white ensign staff aft
  b.add(cyl(0.05, 0.05, 3.5, 6).translate(HL / 2 - 1, HDECK + 1.7, 0), white());
  b.build(g, true);
  // the ram bow: a wedge from BX forward to the stem, the ram jutting under the waterline
  const bow = new THREE.Group(), bb = new Batch(), bs = new THREE.Shape();
  bs.moveTo(BX + 0.05, -w); bs.quadraticCurveTo(-HL / 2 + 2, -w * 0.8, -HL / 2, 0); bs.quadraticCurveTo(-HL / 2 + 2, w * 0.8, BX + 0.05, w); bs.lineTo(BX + 0.05, -w);
  bb.add(slab(bs, -3, HDECK), grey());
  bb.add(slab(bs, -0.4, 0.4, 1.01), hullRed());
  const ram = new THREE.Shape(); ram.moveTo(BX, -1.4); ram.lineTo(-HL / 2 - 3, 0); ram.lineTo(BX, 1.4); ram.lineTo(BX, -1.4);
  bb.add(slab(ram, -2.0, -0.6), greyD());
  bb.build(bow, true);
  // the crumpled bow: folded plates, dents and a tangle of bent rails
  const crushed = new THREE.Group(), cb = new Batch();
  for (let i = 0; i < 9; i++) {
    const a = i * 1.7, x = -HL / 2 + 4 + (i % 3) * 1.6, y = -1 + (i % 4) * 1.4, z = (i % 2 ? 1 : -1) * (0.6 + (i % 3) * 0.9);
    cb.add(new THREE.BoxGeometry(2.4, 1.6, 0.25).rotateY(a).rotateX(a * 0.7).translate(x, y, z), i % 3 ? greyD() : grey());
  }
  cb.add(new THREE.SphereGeometry(2.2, 8, 6).scale(1.2, 1.4, 1.4).translate(-HL / 2 + 6, 1.4, 0), lam("crushDark", () => ({ color: "#4a5058", flatShading: true })));
  cb.build(crushed, true);
  g.add(bow, crushed);
  const foam = foamOf(HL, HB); g.add(foam);
  shadowAll(g); foam.castShadow = false;
  return { g, bow, crushed, foam };
};

/** the New York: bow toward local -x; two black funnels with white bands */
const makeNY = () => {
  const g = new THREE.Group(), b = new Batch(), sh = plan(NL, NB, 0.35);
  b.add(slab(sh, -4, NDECK), hullBlack());
  b.add(slab(sh, -0.4, 0.5, 1.008), hullRed());
  b.add(slab(plan(NL - 1, NB - 0.6, 0.35), NDECK - 0.1, NDECK + 0.05), deckWood());
  b.add(new THREE.BoxGeometry(40, 3.2, NB - 1.6).translate(-2, NDECK + 1.6, 0), white());
  b.add(new THREE.BoxGeometry(3, 2, NB + 1.6).translate(-20, NDECK + 4.2, 0), white());
  for (const s of [-1, 1]) {
    b.add(new THREE.BoxGeometry(38, 0.7, 0.06).translate(-2, NDECK + 1.8, s * (NB / 2 - 0.77)), glass());
    for (let x = -28; x <= 30; x += 3) b.add(cyl(0.26, 0.26, 0.08, 10).rotateX(Math.PI / 2).translate(x, 4.0, s * (NB / 2 + 0.03)), porthole());
  }
  for (const x of [-6, 6]) { b.add(cyl(1.5, 1.6, 9, 18).translate(x, NDECK + 3.2 + 4.5, 0), black()); b.add(cyl(1.52, 1.52, 1.0, 18).translate(x, NDECK + 3.2 + 6.4, 0), white()); }
  b.add(cyl(0.2, 0.3, 20, 8).translate(-28, NDECK + 10, 0), brown());
  b.add(cyl(0.2, 0.3, 18, 8).translate(28, NDECK + 9, 0), brown());
  b.build(g, true);
  shadowAll(g);
  return { g };
};

/** a rowing boat, 4.2 m, bow toward local -x */
const makeRow = () => {
  const g = new THREE.Group(), b = new Batch(), sh = plan(4.2, 1.5, 0.6);
  b.add(slab(sh, -0.25, 0.55), lam("rowHull", () => ({ color: "#2f6a9a" })));
  b.add(slab(sh, 0.45, 0.6, 1.02), white());
  b.add(slab(plan(3.8, 1.2, 0.6), 0.12, 0.2), deckWood());
  b.add(new THREE.BoxGeometry(0.35, 0.08, 1.3).translate(0.2, 0.42, 0), deckWood());
  for (const s of [-1, 1]) b.add(cyl(0.035, 0.035, 2.6, 6).rotateX(Math.PI / 2 - s * 0.5).rotateZ(-0.25).translate(0.2, 0.42, s * 1.15), brown());
  b.build(g, true);
  shadowAll(g);
  return g;
};

/** a dock crane at the berth (shot 18) and the shaft it swings */
const makeCrane = () => {
  const g = new THREE.Group(), b = new Batch(), m = lam("craneRed", () => ({ color: "#b8483a" }));
  for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]] as const) b.add(new THREE.BoxGeometry(0.5, 30, 0.5).translate(x, 15, z), m);
  for (let y = 3; y < 30; y += 4) { b.add(new THREE.BoxGeometry(4.5, 0.3, 0.3).translate(0, y, -2), m); b.add(new THREE.BoxGeometry(4.5, 0.3, 0.3).translate(0, y, 2), m); b.add(new THREE.BoxGeometry(0.3, 0.3, 4.5).translate(-2, y, 0), m); b.add(new THREE.BoxGeometry(0.3, 0.3, 4.5).translate(2, y, 0), m); }
  b.add(new THREE.BoxGeometry(5, 3, 5).translate(0, 31.5, 0), lam("craneCab", () => ({ color: "#e8d6ae" })));
  b.build(g, true);
  const jib = new THREE.Group(), jb = new Batch();
  jb.add(new THREE.BoxGeometry(1.0, 1.0, 46).translate(0, 0, -20), m);
  jb.add(new THREE.BoxGeometry(2, 2, 4).translate(0, 0, 4), lam("craneWeight", () => ({ color: "#3a3e48" })));
  jb.build(jib, true); jib.position.y = 33; g.add(jib);
  const shaft = new THREE.Group(), sb = new Batch();
  sb.add(cyl(0.6, 0.6, 18, 16).rotateZ(Math.PI / 2), lam("shaftSteel", () => ({ color: "#b4bcc6" })));
  for (const x of [-9, 9]) sb.add(cyl(1.1, 1.1, 0.6, 16).rotateZ(Math.PI / 2).translate(x, 0, 0), lam("shaftSteel", () => ({ color: "#b4bcc6" })));
  for (const x of [-6, 6]) sb.add(cyl(0.03, 0.03, 6, 4).rotateZ(x > 0 ? 0.45 : -0.45).translate(x * 0.75, 2.7, 0), rope());
  sb.add(cyl(0.05, 0.05, 30, 4).translate(0, 5.4 + 15, 0), rope());
  sb.build(shaft, true); g.add(shaft);
  shadowAll(g);
  return { g, jib, shaft };
};

type LinerParts = ReturnType<typeof makeLiner>;
const poseShip = (g: THREE.Object3D, s: NonNullable<ShipPose>) => { g.position.set(s.at[0], s.at[1], s.at[2]); g.rotation.set(s.roll, s.yaw, s.pitch, "YXZ"); };
const poseLiner = (L: LinerParts, s: ShipPose, id: number) => {
  L.g.visible = !!s;
  if (!s) return;
  poseShip(L.g, s);
  L.holes.visible = (s.holes ?? 0) > 0.5;
  const nf = Math.round(4 * (s.funnels ?? 1));
  L.funnels.forEach((f, k) => { f.visible = k < nf; });
  L.foam.visible = id !== 2 && id !== 18;
};

export class Hero {
  group = new THREE.Group();
  private liner = makeLiner();
  private twin = makeLiner();
  private hawke = makeHawke();
  private ny = makeNY();
  private row = makeRow();
  private crane = makeCrane();
  private ropes = new THREE.Group();
  private stubs = new THREE.Group();
  constructor() {
    this.group.add(this.liner.g, this.twin.g, this.hawke.g, this.ny.g, this.row, this.crane.g, this.ropes, this.stubs);
    this.crane.g.position.set(RIVER[0] + STAITHE + 10, D0 + 0.47, RIVER[2] + RIVER_W / 2 + 4);
    // the New York's mooring ropes: from quay bollards to her bow and stern (built once: she only moves after they snap)
    const nyS: NonNullable<ShipPose> = { at: [RIVER[0] + NY_X, D0, RIVER[2] + NY_Z], yaw: 0, pitch: 0, roll: 0 };
    const rb = new Batch(), sb = new Batch(), r = rope();
    const line = (bt: Batch, a: THREE.Vector3, c: THREE.Vector3, w = 0.09) => { const d = c.clone().sub(a), L = d.length(); bt.add(new THREE.CylinderGeometry(w, w, L, 6).translate(0, L / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(a.x, a.y, a.z), r); };
    for (const lx of [-NL / 2 + 4, -NL / 2 + 10, NL / 2 - 10, NL / 2 - 4]) {
      const ship = new THREE.Vector3(...shipPt(nyS, [lx, NDECK - 0.5, NB / 2])), quay = new THREE.Vector3(RIVER[0] + NY_X + lx + (lx < 0 ? -6 : 6), D0 + 0.8, RIVER[2] + RIVER_W / 2 + 1.0);
      line(rb, quay, ship);
      // after the snap: the quay end dangles in the water, the ship end hangs down her side
      line(sb, quay, quay.clone().add(new THREE.Vector3(lx < 0 ? 2 : -2, -0.8, -2.6)));
    }
    rb.build(this.ropes, false); sb.build(this.stubs, false);
    for (const b of [rb, sb]) void b;
    for (const L of [this.liner, this.twin]) shadowAll(L.g);
    void BERTH_Z; void LL;
  }
  update(id: number, p: PropPose) {
    poseLiner(this.liner, p.liner, id);
    poseLiner(this.twin, p.twin, id);
    const h = p.hawke, H = this.hawke;
    H.g.visible = !!h;
    if (h) { poseShip(H.g, h); const c = (h.crumple ?? 0) > 0.5; H.bow.visible = !c; H.crushed.visible = c; }
    this.ny.g.visible = !!p.ny;
    if (p.ny) {
      // she pivots about her bow (local x = -NL/2 + 6)
      const s = p.ny, px = -NL / 2 + 6, c = Math.cos(s.yaw), sn = Math.sin(s.yaw);
      this.ny.g.position.set(s.at[0] + px - (px * c), s.at[1], s.at[2] - (-px * sn));
      this.ny.g.rotation.set(s.roll, s.yaw, 0, "YXZ");
    }
    this.ropes.visible = !!p.ny && p.ropes > 0.5;
    this.stubs.visible = !!p.ny && p.ropes <= 0.5;
    const r = p.row;
    this.row.visible = !!r;
    if (r) poseShip(this.row, r);
    this.crane.g.visible = id === 18;
    if (id === 18) {
      // the jib swings from over the sister (outboard, -z) to over the Olympic's stern; the shaft hangs under its tip
      const u = p.shaft, a = 0.25 - 0.5 * u;
      this.crane.jib.rotation.y = a;
      const tipZ = -40 + 16 * u, tip = new THREE.Vector3(Math.sin(a) * tipZ, 33, Math.cos(a) * tipZ);
      this.crane.shaft.position.set(tip.x, 33 - 22 + 6 * Math.sin(Math.PI * u), tip.z);
      this.crane.shaft.rotation.y = a;
    }
  }
}
export type { V3 };
