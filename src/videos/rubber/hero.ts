// The hero of "Goodyear's Bad Years", our own cartoon version: Goodyear's black iron kitchen stove (a box on legs with a
// round hot plate that glows orange, a stovepipe up to the ceiling, a little door with a fire behind it), the lump of
// rubber on the plate (pale tan, charring black), the cars on the modern road (toy-like boxes on fat black tyres that
// roll by), and a giant display tyre outside the tyre shop. Posed every frame from story.ts propPose.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { STOVE, STOVE_H, GARDEN, BIGTYRE, PropPose, V3 } from "./story";

const ironS = () => lam("stoveIron", () => ({ color: "#3a3638" }));
const shadowAll = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
const cyl = (r0: number, r1: number, h: number, n = 24) => new THREE.CylinderGeometry(r0, r1, h, n);
const RUB = lam("tyreRubber", () => ({ color: "#141416" }));

/** the stove, origin on the floor under its middle, the hot plate on top */
const makeStove = () => {
  const g = new THREE.Group(), b = new Batch(), ir = ironS();
  b.add(new THREE.BoxGeometry(0.9, 0.52, 0.6).translate(0, 0.5, 0), ir);
  b.add(new THREE.BoxGeometry(0.98, 0.05, 0.68).translate(0, STOVE_H - 0.06, 0), ir);
  for (const [x, z] of [[-0.38, -0.24], [0.38, -0.24], [-0.38, 0.24], [0.38, 0.24]] as const) b.add(cyl(0.035, 0.05, 0.26, 10).translate(x, 0.13, z), ir);
  b.add(cyl(0.08, 0.08, 2.0, 16).translate(-0.36, STOVE_H + 1.0, -0.24), ir);
  b.add(new THREE.BoxGeometry(0.3, 0.22, 0.02).translate(0.15, 0.5, 0.305), lam("stoveDoor", () => ({ color: "#2a2628" })), undefined);
  b.add(cyl(0.02, 0.02, 0.12, 8).rotateZ(Math.PI / 2).translate(0.15, 0.5, 0.33), lam("brass", () => ({ color: "#d9a441" })));
  b.build(g, true);
  // the fire behind the little door's grille, and the hot plate (emissive, warmed per frame)
  const fire = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.12), new THREE.MeshLambertMaterial({ color: "#000000", emissive: new THREE.Color("#ff8a2a").multiplyScalar(3.2) }));
  fire.position.set(0.15, 0.45, 0.318); g.add(fire);
  const plateM = new THREE.MeshLambertMaterial({ color: "#2a2628", emissive: new THREE.Color("#ff6a1a") });
  const plate = new THREE.Mesh(cyl(0.17, 0.17, 0.02, 32), plateM); plate.position.set(0.18, STOVE_H - 0.025, 0.02); g.add(plate);
  shadowAll(g);
  return { g, plateM };
};

/** the lump of rubber: a squashed blob, tan to charred black */
const makeLump = () => {
  const m = new THREE.MeshLambertMaterial({ color: "#c8a46a" });
  const geo = new THREE.SphereGeometry(0.19, 20, 14);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + 0.12 * Math.sin(x * 40 + z * 31) * Math.cos(y * 23); p.setXYZ(i, x * k * 1.2, Math.max(-0.02, y * 0.55 * k), z * k); }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, m); mesh.castShadow = true;
  return { mesh, m };
};
const TAN = new THREE.Color("#c8a46a"), CHAR = new THREE.Color("#2a2220");

/** a cartoon car along +x: body, cabin, windows, four fat tyres with grey hubs */
const CARCOL = ["#d6323a", "#3f6fb5", "#f2c23a", "#4aa04a", "#f4f1ea", "#e8792e"];
const makeCar = (k: number) => {
  const g = new THREE.Group(), b = new Batch();
  const body = lam("carBody" + k, () => ({ color: CARCOL[k % CARCOL.length] }));
  b.add(new THREE.BoxGeometry(3.8, 0.7, 1.7).translate(0, 0.75, 0), body);
  b.add(new THREE.BoxGeometry(2.0, 0.6, 1.5).translate(-0.2, 1.38, 0), body);
  const win = lam("carWin", () => ({ color: "#3a4a62" }));
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(1.7, 0.42, 0.02).translate(-0.2, 1.4, s * 0.76), win);
  b.add(new THREE.BoxGeometry(0.02, 0.42, 1.3).translate(0.81, 1.4, 0), win);
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.06, 0.16, 0.3).translate(1.9, 0.8, s * 0.6), lam("carLamp", () => ({ color: "#fff3b0" })));
  b.build(g, true);
  const wheels: THREE.Group[] = [];
  for (const x of [-1.25, 1.25]) for (const s of [-1, 1]) {
    const w = new THREE.Group();
    w.add(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.15, 12, 24), RUB));
    w.add(new THREE.Mesh(cyl(0.2, 0.2, 0.2, 16).rotateX(Math.PI / 2), lam("hubGrey", () => ({ color: "#b8bcc4" }))));
    w.position.set(x, 0.45, s * 0.8); g.add(w); wheels.push(w);
  }
  shadowAll(g);
  return { g, wheels };
};

/** the giant display tyre, standing on its tread */
const makeBigTyre = () => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.55, 20, 48), RUB));
  g.add(new THREE.Mesh(cyl(0.85, 0.85, 0.5, 32).rotateX(Math.PI / 2), lam("hubGrey", () => ({ color: "#b8bcc4" }))));
  for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 1.12), RUB); m.position.set(1.83 * Math.cos(a), 1.83 * Math.sin(a), 0); m.rotation.z = a; g.add(m); }
  g.add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.25, 1.4).translate(0, -1.75, 0), lam("plinthGrey", () => ({ color: "#8a8e96" }))));
  shadowAll(g);
  return g;
};

/** the cars: lane z, speed m/s, phase */
const LANES: [number, number, number][] = [[3.7, 12, 0], [3.7, 12, 1.6], [3.7, 12, 3.4], [7.9, -10, 0.8], [7.9, -10, 2.7], [7.9, -10, 4.6]];
export class Hero {
  group = new THREE.Group();
  private stove = makeStove();
  private lump = makeLump();
  private cars = LANES.map((_, k) => makeCar(k));
  private big = makeBigTyre();
  constructor() {
    this.group.add(this.stove.g, this.lump.mesh, this.big);
    for (const c of this.cars) this.group.add(c.g);
  }
  update(_id: number, p: PropPose) {
    const at = p.place;
    this.stove.g.visible = !!at;
    this.lump.mesh.visible = !!at && p.lump;
    if (at) {
      this.stove.g.position.set(at[0] + STOVE[0], at[1], at[2] + STOVE[2]);
      this.stove.plateM.emissive.setRGB(1.0, 0.36, 0.08).multiplyScalar(2.0 + 0.2 * Math.sin(p.t * 7));
      this.lump.mesh.position.set(at[0] + STOVE[0] + 0.18, at[1] + STOVE_H, at[2] + STOVE[2] + 0.02);
      this.lump.m.color.copy(TAN).lerp(CHAR, p.char);
    }
    const G: V3 = GARDEN;
    this.big.position.set(G[0] + BIGTYRE[0], G[1] + 1.5, G[2] + BIGTYRE[2]); this.big.scale.setScalar(0.75);
    this.big.visible = true;
    for (let k = 0; k < this.cars.length; k++) {
      const c = this.cars[k], [z, v, ph] = LANES[k];
      c.g.visible = p.cars;
      if (!p.cars) continue;
      const span = 70, x = ((((p.t + ph) * Math.abs(v)) % span) + span) % span - span / 2;
      c.g.position.set(G[0] + (v > 0 ? x : -x), G[1], G[2] + z);
      c.g.rotation.y = v > 0 ? 0 : Math.PI;
      for (const w of c.wheels) w.rotation.z = -(p.t * Math.abs(v)) / 0.45;
    }
  }
}
export type { V3 };
