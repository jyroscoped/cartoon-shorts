// The hero of "The Repairman Who Took a Walk", our own cartoon version (no plans copied): the university's little model
// steam engine on a wooden table: a brick firebox with a glowing door, a copper boiler with a dome, a brass cylinder
// beside it with a piston rod up to one end of a wooden rocking beam on a post, a pump rod down from the other end into
// a little cistern, a cold-water pipe with a spray nozzle into the cylinder; the cylinder glows red when hot and turns
// blue when chilled, and steam puffs from its top. A coal scuttle on the floor. Posed every frame from story.ts propPose.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { rep, planksHD } from "../../engine/paint";
import { ENG, TABLE_H, PropPose, V3 } from "./story";

const woodT = () => lam("tableWood", () => ({ map: rep(planksHD(), 0.4, 0.4), color: "#a8784e" }));
const woodB = () => lam("beamWood", () => ({ map: rep(planksHD(), 0.2, 0.6), color: "#7a5236" }));
const brass = () => lam("brass", () => ({ color: "#d9a441" }));
const copper = () => lam("copper", () => ({ color: "#c8743a" }));
const iron = () => lam("standIron", () => ({ color: "#3a3638" }));
const shadowAll = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
const cyl = (r0: number, r1: number, h: number, n = 24) => new THREE.CylinderGeometry(r0, r1, h, n);

const BEAM_Y = 0.78, PIV_X = 0.05, CYL_X = -0.3, PUMP_X = 0.42, HALF = 0.36;
/** the static engine (origin on the floor under the table middle) */
const makeEngine = () => {
  const g = new THREE.Group(), b = new Batch(), T = TABLE_H;
  b.add(new THREE.BoxGeometry(1.2, 0.05, 0.7).translate(0, T - 0.025, 0), woodT());
  for (const [x, z] of [[-0.54, -0.3], [0.54, -0.3], [-0.54, 0.3], [0.54, 0.3]] as const) b.add(cyl(0.03, 0.025, T - 0.05, 8).translate(x, (T - 0.05) / 2, z), woodT());
  // firebox (brick) and boiler (copper) with a dome and a safety valve
  b.add(new THREE.BoxGeometry(0.32, 0.16, 0.3).translate(-0.3, T + 0.08, 0), lam("brickRed", () => ({ color: "#a8543e" })));
  b.add(cyl(0.15, 0.15, 0.2, 28).translate(-0.3, T + 0.26, 0), copper());
  b.add(new THREE.SphereGeometry(0.15, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2).translate(-0.3, T + 0.36, 0), copper());
  b.add(cyl(0.012, 0.012, 0.08, 8).translate(-0.24, T + 0.52, 0.05), brass());
  // the post and its bearing for the beam
  b.add(new THREE.BoxGeometry(0.06, BEAM_Y, 0.06).translate(PIV_X, T + BEAM_Y / 2, -0.12), woodB());
  b.add(new THREE.BoxGeometry(0.06, BEAM_Y, 0.06).translate(PIV_X, T + BEAM_Y / 2, 0.12), woodB());
  // the cistern under the pump end, a cold-water pipe over to the nozzle at the cylinder
  b.add(new THREE.BoxGeometry(0.2, 0.14, 0.22).translate(PUMP_X, T + 0.07, 0), woodB());
  b.add(new THREE.BoxGeometry(0.17, 0.01, 0.19).translate(PUMP_X, T + 0.135, 0), lam("waterBlue", () => ({ color: "#4f93bf" })));
  b.add(cyl(0.012, 0.012, 0.6, 8).rotateZ(Math.PI / 2).translate(0.1, T + 0.2, 0.17), lam("pipeLead", () => ({ color: "#7a8290" })));
  b.add(cyl(0.012, 0.012, 0.12, 8).translate(-0.2, T + 0.26, 0.17), lam("pipeLead", () => ({ color: "#7a8290" })));
  b.build(g, true);
  // the firebox door glow (emissive, set per frame)
  const fireM = new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color("#ff8a2a") });
  const fire = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.08), fireM); fire.position.set(-0.3, T + 0.08, 0.152); g.add(fire);
  // the cylinder (its colour set per frame), on brackets beside the boiler, open-topped under the beam end
  const cylM = new THREE.MeshLambertMaterial({ color: "#d9a441", emissive: new THREE.Color(0, 0, 0) });
  const cylM2 = new THREE.Mesh(cyl(0.07, 0.07, 0.3, 24), cylM); cylM2.position.set(CYL_X, T + 0.5, 0.0); g.add(cylM2);
  const ringM = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.012, 8, 24).rotateX(Math.PI / 2), brass()); ringM.position.set(CYL_X, T + 0.65, 0); g.add(ringM);
  shadowAll(g);
  return { g, fireM, cylM };
};
const HOT = new THREE.Color("#e8592e"), COLD = new THREE.Color("#6aa8e0"), BRASSC = new THREE.Color("#d9a441");

/** the beam (pivot at its middle) with the piston rod and pump rod hanging from its ends */
const makeBeam = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(new THREE.BoxGeometry(HALF * 2 + 0.12, 0.05, 0.06), woodB());
  for (const s of [-1, 1]) b.add(cyl(0.05, 0.05, 0.06, 16, ).rotateX(Math.PI / 2).translate(s * HALF, 0, 0), woodB());
  b.add(cyl(0.02, 0.02, 0.3, 10).rotateX(Math.PI / 2), iron());
  b.build(g, true);
  shadowAll(g);
  return g;
};
const rod = (col: () => THREE.Material) => { const m = new THREE.Mesh(cyl(0.01, 0.01, 1, 8), col()); m.castShadow = true; return m; };

/** a small coal scuttle full of coal */
const makeScuttle = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(cyl(0.2, 0.15, 0.3, 20).translate(0, 0.15, 0), iron());
  const coal = lam("coalLumpB", () => ({ color: "#2a2420" }));
  for (let k = 0; k < 9; k++) b.add(new THREE.IcosahedronGeometry(0.06, 0).translate(0.12 * Math.cos(k * 2.1), 0.3 + 0.03 * (k % 3), 0.12 * Math.sin(k * 2.1)), coal);
  b.build(g, true); shadowAll(g);
  return g;
};

export class Hero {
  group = new THREE.Group();
  private eng = makeEngine();
  private beam = makeBeam();
  private pRod = rod(() => lam("standIron", () => ({ color: "#3a3638" })));
  private qRod = rod(() => lam("standIron", () => ({ color: "#3a3638" })));
  private spray: THREE.Mesh;
  private sprayM = new THREE.MeshBasicMaterial({ color: "#bfe4ff", transparent: true, opacity: 0.8 });
  private scuttle = makeScuttle();
  private flames = [0, 1, 2].map((k) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.06, 6).translate(0, 0.03, 0), new THREE.MeshBasicMaterial({ color: k === 1 ? "#ffd23a" : "#ff7a1a" })); return m; });
  constructor() {
    this.spray = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 12, 1, true), this.sprayM);
    this.group.add(this.eng.g, this.beam, this.pRod, this.qRod, this.spray, this.scuttle, ...this.flames);
  }
  update(_id: number, p: PropPose) {
    const at = p.place;
    for (const o of [this.eng.g, this.beam, this.pRod, this.qRod, this.scuttle]) o.visible = !!at;
    this.spray.visible = !!at && p.spray > 0.05;
    if (!at) return;
    const ox = at[0] + ENG[0], oy = at[1], oz = at[2] + ENG[2];
    this.eng.g.position.set(ox, oy, oz);
    this.scuttle.position.set(ox + 0.85, oy, oz - 0.2);
    // the beam rocks; the cylinder end down = power stroke
    const a = 0.22 * Math.sin(p.phase);
    const py = oy + TABLE_H + BEAM_Y;
    this.beam.position.set(ox + PIV_X, py, oz);
    this.beam.rotation.z = a;
    const endL: V3 = [ox + PIV_X - HALF * Math.cos(a), py - HALF * Math.sin(a), oz];
    const endR: V3 = [ox + PIV_X + HALF * Math.cos(a), py + HALF * Math.sin(a), oz];
    const cylTop = oy + TABLE_H + 0.6, pumpTop = oy + TABLE_H + 0.14;
    const L1 = Math.max(0.05, endL[1] - cylTop), L2 = Math.max(0.05, endR[1] - pumpTop);
    this.pRod.position.set(endL[0], cylTop + L1 / 2, oz); this.pRod.scale.set(1, L1, 1);
    this.qRod.position.set(endR[0], pumpTop + L2 / 2, oz); this.qRod.scale.set(1, L2, 1);
    // the cylinder: hot red -> cold blue
    const h = p.hot;
    this.eng.cylM.color.copy(COLD).lerp(BRASSC, Math.min(1, h * 2)).lerp(HOT, Math.max(0, h * 2 - 1));
    this.eng.cylM.emissive.copy(HOT).multiplyScalar(Math.max(0, h - 0.6) * 1.2);
    this.eng.fireM.emissive.setRGB(0.55, 0.12, 0.02).multiplyScalar(0.4 + 0.6 * p.fire);
    this.flames.forEach((m, k) => { m.visible = p.fire > 0.05; m.scale.set(1, (0.5 + 0.7 * p.fire) * (0.8 + 0.25 * Math.sin(p.t * 11 + k * 2.1)), 1); m.position.set(ox - 0.33 + 0.03 * k, oy + TABLE_H + 0.05, oz + 0.156); });
    // the spray inside the cylinder mouth, seen through the open top
    this.spray.position.set(ox + CYL_X, oy + TABLE_H + 0.62, oz + 0.0);
    this.spray.scale.setScalar(0.6 + 0.8 * p.spray);
    this.sprayM.opacity = 0.85 * p.spray;
  }
}
export type { V3 };
