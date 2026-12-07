// The heroes of "Is It a Boat or a Plane?": our own cartoon hovercraft (an oval white hull with a red band, a big fan
// in a round duct amidships, a small glazed cockpit at the bow, a guard rail; it hovers on its air with a ring of
// spray), the hire rowing boats on the Norfolk river, the two tins and the kitchen scales (the pan sinks), the balsa
// model (in the kitchen and on a stand in the ministry), and the steel filing cabinet whose top drawer swallows the
// folder. Posed every frame from story.ts propPose.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { rep, planksHD } from "../../engine/paint";
import { D0, ROOM, ROOM2, RIVER, BOAT_Z, boatX, SCALES, TINS, MODEL_K, CABINET, STAND, WATER_Y, PropPose, V3 } from "./story";

const iron = () => lam("ironHero", () => ({ color: "#3a3e48" }));
const white = () => lam("hullWhite", () => ({ color: "#eef0ee" }));
const red = () => lam("hullRed", () => ({ color: "#c8382e" }));
const grey = () => lam("hullGrey", () => ({ color: "#8a929c" }));
const tinMat = () => lam("tinSilver", () => ({ color: "#c9ced6" }));
const wood = () => lam("heroWood", () => ({ map: rep(planksHD(), 0.4, 0.4), color: "#d49a5a" }));
const balsa = () => lam("balsa", () => ({ color: "#f0d9a8" }));
const shadowAll = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
const put = (o: THREE.Object3D, base: V3, d: V3, yaw = 0) => { o.position.set(base[0] + d[0], base[1] + d[1], base[2] + d[2]); o.rotation.y = yaw; };

/** the craft: centre at local 0, bow toward -x, hull bottom at y = 0; deck at y = 0.9. Returns the fan rotor too */
const makeCraft = (mini = false) => {
  const g = new THREE.Group(), b = new Batch();
  const hullW = mini ? balsa() : white(), band = mini ? lam("balsaD", () => ({ color: "#d8b77a" })) : red();
  b.add(new THREE.CylinderGeometry(1, 1.06, 0.7, 48).scale(4.6, 1, 3.6).translate(0, 0.35, 0), hullW);
  b.add(new THREE.CylinderGeometry(1.07, 1.07, 0.2, 48).scale(4.6, 1, 3.6).translate(0, 0.78, 0), band);
  b.add(new THREE.CylinderGeometry(1, 1, 0.04, 48).scale(4.4, 1, 3.4).translate(0, 0.9, 0), mini ? balsa() : grey());
  // the fan duct amidships (slightly aft), dark inside
  b.add(new THREE.CylinderGeometry(1.25, 1.25, 1.3, 32, 1, true).translate(0.6, 1.5, 0), hullW);
  b.add(new THREE.TorusGeometry(1.25, 0.08, 8, 32).rotateX(Math.PI / 2).translate(0.6, 2.15, 0), band);
  b.add(new THREE.CircleGeometry(1.2, 32).rotateX(-Math.PI / 2).translate(0.6, 1.0, 0), iron());
  // the cockpit at the bow: a low cabin with a glazed front
  b.add(new THREE.BoxGeometry(1.4, 0.9, 1.8).translate(-3.0, 1.35, 0), hullW);
  b.add(new THREE.BoxGeometry(0.06, 0.45, 1.6).translate(-3.72, 1.5, 0), lam("cockpitGlass", () => ({ color: "#9fd0e8" })));
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(1.0, 0.4, 0.06).translate(-3.0, 1.5, s * 0.92), lam("cockpitGlass", () => ({ color: "#9fd0e8" })));
  // a guard rail round the deck edge
  for (let k = 0; k < 20; k++) {
    const a = (k / 20) * Math.PI * 2, x = Math.cos(a) * 4.3, z = Math.sin(a) * 3.3;
    if (x < -2.2 && Math.abs(z) < 1.2) continue;
    b.add(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 6).translate(x, 1.25, z), iron());
  }
  b.add(new THREE.TorusGeometry(1, 0.025, 6, 64).rotateX(Math.PI / 2).scale(4.3, 1, 3.3).translate(0, 1.6, 0), iron());
  b.build(g, false);
  const rotor = new THREE.Group(); rotor.position.set(0.6, 1.45, 0);
  const rb = new Batch();
  for (let k = 0; k < 6; k++) rb.add(new THREE.BoxGeometry(2.2, 0.04, 0.32).rotateX(0.35).rotateY((k * Math.PI) / 3).translate(0, 0, 0), grey());
  rb.add(new THREE.CylinderGeometry(0.25, 0.25, 0.3, 16), iron());
  rb.build(rotor, false);
  g.add(rotor);
  shadowAll(g);
  return { g, rotor };
};

/** a hire rowing boat: pointed bow toward -x, oars shipped */
const makeBoat = (col: string) => {
  const g = new THREE.Group(), b = new Batch();
  const sh = new THREE.Shape();
  sh.moveTo(-1.8, 0); sh.quadraticCurveTo(-0.6, 0.62, 1.4, 0.58); sh.lineTo(1.4, -0.58); sh.quadraticCurveTo(-0.6, -0.62, -1.8, 0);
  const hull = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, 0.5, 0);
  b.add(hull, lam("boat" + col, () => ({ color: col })));
  const inner = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false }).rotateX(Math.PI / 2).scale(0.9, 1, 0.85).translate(0, 0.3, 0);
  b.add(inner, wood());
  for (const x of [-0.3, 0.7]) b.add(new THREE.BoxGeometry(0.22, 0.05, 1.0).translate(x, 0.42, 0), wood());
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(2.4, 0.04, 0.08).rotateY(s * 0.08).translate(0.1, 0.5, s * 0.5), wood());
  b.build(g, false);
  shadowAll(g);
  return g;
};

/** the kitchen scales: a base, a column and the pan (returned to sink) */
const makeScales = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(new THREE.BoxGeometry(0.3, 0.06, 0.22).translate(0, 0.03, 0), lam("scaleBase", () => ({ color: "#d8443a" })));
  b.add(new THREE.CylinderGeometry(0.03, 0.04, 0.16, 10).translate(0, 0.14, 0), iron());
  b.add(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 24).rotateX(Math.PI / 2).translate(0, 0.11, 0.115), lam("dialFace", () => ({ color: "#f6f1e2" })));
  b.build(g, false);
  const pan = new THREE.Group(), pb = new Batch();
  pb.add(new THREE.CylinderGeometry(0.15, 0.11, 0.035, 28), lam("panBrass", () => ({ color: "#d9a441" })));
  pb.build(pan, false);
  pan.position.y = 0.24;
  g.add(pan);
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.06, 0.004).translate(0, 0.03, 0), lam("needle", () => ({ color: "#2a2a3a" })));
  needle.position.set(0, 0.11, 0.128); g.add(needle);
  shadowAll(g);
  return { g, pan, needle };
};

/** the two tins upside down on a wire stand over the pan, the cat food tin inside the coffee tin, a tube in the top */
const makeTins = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.17, 24, 1, true).translate(0, 0.085, 0), tinMat());
  b.add(new THREE.CylinderGeometry(0.101, 0.101, 0.06, 24, 1, true).translate(0, 0.09, 0), lam("coffeeLabel", () => ({ color: "#6a3a28" })));
  b.add(new THREE.CircleGeometry(0.1, 24).rotateX(-Math.PI / 2).translate(0, 0.17, 0), tinMat());
  b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 20).translate(0, 0.03, 0), lam("catLabel", () => ({ color: "#3a7ab8" })));
  b.add(new THREE.CircleGeometry(0.07, 20).rotateX(Math.PI / 2).translate(0, -0.001, 0), tinMat());
  b.add(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 8).translate(0, 0.28, 0), lam("tube", () => ({ color: "#5a5a62" })));
  b.add(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 8).rotateZ(Math.PI / 2).translate(-0.25, 0.39, 0), lam("tube", () => ({ color: "#5a5a62" })));
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.006, 0.006, 0.42, 6).translate(s * 0.11, -0.12, 0), iron());
  b.build(g, false);
  shadowAll(g);
  return g;
};

/** a grey steel filing cabinet (3 drawers); the top drawer slides out along +z with a folder in it */
const makeCabinet = () => {
  const g = new THREE.Group(), b = new Batch(), st = lam("cabinetSteel", () => ({ color: "#7d8a86" }));
  b.add(new THREE.BoxGeometry(0.62, 1.32, 0.66).translate(0, 0.66, 0), st);
  for (const y of [0.25, 0.68]) { b.add(new THREE.BoxGeometry(0.56, 0.38, 0.02).translate(0, y, 0.335), st); b.add(new THREE.BoxGeometry(0.16, 0.03, 0.04).translate(0, y + 0.08, 0.35), iron()); }
  b.build(g, false);
  const dr = new THREE.Group(), db = new Batch();
  db.add(new THREE.BoxGeometry(0.56, 0.38, 0.02).translate(0, 0, 0.335), st);
  db.add(new THREE.BoxGeometry(0.16, 0.03, 0.04).translate(0, 0.08, 0.35), iron());
  db.add(new THREE.BoxGeometry(0.54, 0.3, 0.6).translate(0, -0.02, 0.03), lam("drawerIn", () => ({ color: "#5d6864" })));
  db.add(new THREE.BoxGeometry(0.46, 0.28, 0.03).rotateX(-0.15).translate(0, 0.08, 0.1), lam("folder", () => ({ color: "#e2c98a" })));
  db.build(dr, false);
  dr.position.y = 1.12;
  g.add(dr);
  shadowAll(g);
  return { g, dr };
};

/** a spray ring under the craft: a flat translucent white ring at the waterline */
const sprayRing = () => {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.25, 48).rotateX(-Math.PI / 2).scale(4.6, 1, 3.6), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55, depthWrite: false }));
  return m;
};

export class Hero {
  group = new THREE.Group();
  private craft = makeCraft();
  private spray = sprayRing();
  private boats: THREE.Group[] = [];
  private scales = makeScales();
  private models = [makeCraft(true), makeCraft(true)];
  private cab = makeCabinet();
  constructor() {
    this.group.add(this.craft.g, this.spray);
    ["#2f6a9a", "#c8573a", "#3a7a5a", "#d9a441", "#7a4a8a"].forEach((c) => { const bt = makeBoat(c); this.boats.push(bt); this.group.add(bt); });
    put(this.scales.g, ROOM, SCALES); this.group.add(this.scales.g);
    const tins = makeTins(); put(tins, ROOM, [TINS[0] + 0.55, TINS[1] + 0.47, TINS[2]]); this.group.add(tins);
    this.models.forEach((m) => { m.g.scale.setScalar(0.07); this.group.add(m.g); });
    put(this.models[0].g, ROOM, MODEL_K);
    // the ministry: a little stand for the model, and the cabinet
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 0.85, 20).translate(0, 0.425, 0), wood());
    put(stand, ROOM2, STAND); stand.castShadow = stand.receiveShadow = true; this.group.add(stand);
    put(this.models[1].g, ROOM2, [STAND[0], 0.86, STAND[2]], 0.6);
    put(this.cab.g, ROOM2, CABINET, 0.25); this.group.add(this.cab.g);
  }
  update(_id: number, p: PropPose) {
    const c = p.craft;
    this.craft.g.visible = this.spray.visible = !!c;
    if (c) {
      this.craft.g.position.set(c.at[0], c.at[1] + c.lift, c.at[2]);
      this.craft.g.rotation.y = c.yaw;
      this.craft.rotor.rotation.y = c.fan;
      this.spray.visible = c.lift > 0.1;
      this.spray.position.set(c.at[0], c.at[1] + 0.03, c.at[2]);
      this.spray.rotation.y = c.yaw;
    }
    const boatsOn = p.id <= 4;
    this.boats.forEach((bt, k) => {
      bt.visible = boatsOn;
      bt.position.set(RIVER[0] + boatX(k, p.f), D0 + WATER_Y - 0.15 + 0.03 * Math.sin(p.t * 2 + k), RIVER[2] + BOAT_Z[k]);
      bt.rotation.z = 0.02 * Math.sin(p.t * 1.7 + k);
    });
    this.scales.pan.position.y = 0.24 - 0.05 * p.pan;
    this.scales.needle.rotation.z = -2.2 * p.pan;
    this.models[0].g.position.y = ROOM[1] + MODEL_K[1] + p.model;
    this.models[1].g.position.y = ROOM2[1] + 0.86 + (p.id === 8 || p.id === 9 ? 0.05 + 0.03 * Math.sin(p.t * 4) : 0);
    this.cab.dr.position.z = 0.42 * p.drawer;
  }
}
