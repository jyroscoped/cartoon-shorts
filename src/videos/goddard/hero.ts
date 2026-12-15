// The props of "Why Do Doctors Wear a Tube?", our own cartoon versions: a sheet of writing paper on Laennec's desk that
// curls up into a tight paper tube, which he then holds between himself and the patient's chest and which later sags
// floppy; the turned wooden stethoscope (a straight tube with a flared chest end and a flat ear plate) held up in front
// of him; and a row of wooden tubes with shavings on his bench as the years pass. Posed every frame from story.ts.
import * as THREE from "three";
import { lam } from "../../engine/build";
import { PropPose, PAPER, V3 } from "./story";

const shadowAll = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
const paperM = () => lam("paperSheet", () => ({ color: "#f6efdc", side: THREE.DoubleSide }));
const woodM = () => lam("turnedWoodO", () => ({ color: "#b8742e" }));
const woodDk = () => lam("turnedWoodDk", () => ({ color: "#7a5236" }));
const L = 0.34;

/** the wooden stethoscope along +x: a tube, a flared chest end, an ear plate and two turned rings */
const makeWood = (s = 1) => {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(geo.rotateZ(Math.PI / 2), m); g.add(o); return o; };
  add(new THREE.CylinderGeometry(0.035 * s, 0.035 * s, 0.32 * s, 18), woodM());
  add(new THREE.CylinderGeometry(0.035 * s, 0.07 * s, 0.07 * s, 18).translate(0, 0.19 * s, 0), woodM());
  add(new THREE.CylinderGeometry(0.06 * s, 0.06 * s, 0.015 * s, 18).translate(0, -0.165 * s, 0), woodDk());
  for (const y of [-0.06, 0.06]) add(new THREE.TorusGeometry(0.037 * s, 0.008 * s, 6, 18).rotateX(Math.PI / 2).translate(0, y * s, 0), woodDk());
  shadowAll(g);
  return g;
};

export class Hero {
  group = new THREE.Group();
  private sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.22).rotateX(-Math.PI / 2), paperM());
  private tube = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, L, 20, 6, true).rotateZ(Math.PI / 2), paperM());
  private rim = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.004, 6, 20).rotateY(Math.PI / 2), lam("paperEdge", () => ({ color: "#d8cfb8" })));
  private wood = makeWood(0.95);
  private bench: THREE.Group[] = [0, 1, 2, 3].map(() => makeWood(0.9));
  private base: Float32Array;
  constructor() {
    this.tube.castShadow = true; this.sheet.receiveShadow = true;
    this.base = (this.tube.geometry.attributes.position.array as Float32Array).slice();
    this.group.add(this.sheet, this.tube, this.rim, this.wood, ...this.bench);
  }
  update(_id: number, p: PropPose) {
    const at = p.place;
    for (const o of [this.sheet, this.tube, this.rim, this.wood, ...this.bench]) o.visible = false;
    if (!at) return;
    const A = (d: V3): V3 => [at[0] + d[0], at[1] + d[1], at[2] + d[2]];
    // the sheet flattening into the tube
    if (p.roll < 0.98 && p.tube < 0.02) {
      this.sheet.visible = true; this.sheet.position.set(...A(PAPER)); this.sheet.scale.set(1 - 0.9 * p.roll, 1, 1); this.sheet.rotation.y = 0.2;
    }
    if (p.roll > 0.02 && !p.wood) {
      const k = Math.min(1, p.tube);
      const desk = A([PAPER[0], PAPER[1] + 0.03, PAPER[2]]), held = A([0.8, 0.85, -0.36]);
      const pos: V3 = [desk[0] + (held[0] - desk[0]) * k, desk[1] + (held[1] - desk[1]) * k + 0.25 * Math.sin(Math.PI * k), desk[2] + (held[2] - desk[2]) * k];
      this.tube.visible = true; this.tube.position.set(...pos);
      this.tube.scale.set(Math.min(1, p.roll * 1.2) * (1 + 2.27 * k), Math.max(0.1, p.roll), Math.max(0.1, p.roll));
      this.tube.rotation.set(0, 0.2 * (1 - k), (0.91 - 1.2 * p.droop) * k);
      // floppy: the far half bends down
      const pa = this.tube.geometry.attributes.position as THREE.BufferAttribute, arr = pa.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const x = this.base[i], u = Math.max(0, (-x / L) * 2);
        arr[i] = x; arr[i + 1] = this.base[i + 1] - p.droop * 0.12 * u * u; arr[i + 2] = this.base[i + 2];
      }
      pa.needsUpdate = true;
      this.rim.visible = k < 0.5; this.rim.position.set(pos[0] + (L / 2) * this.tube.scale.x * Math.cos(this.tube.rotation.y), pos[1], pos[2] - (L / 2) * Math.sin(this.tube.rotation.y));
    }
    // the wooden stethoscope held up in front of him
    if (p.wood) { this.wood.visible = true; this.wood.position.set(...A([1.25, 1.05, -0.2])); this.wood.rotation.set(0, 0.1, 0.25 + 0.04 * Math.sin(p.t * 2)); }
    // wooden tubes appearing on the bench
    this.bench.forEach((o, k) => { if (p.carve > k / 4) { o.visible = true; o.position.set(...A([-2.2 + k * 0.38, 0.99, -2.55])); o.rotation.set(0, 0.2 * (k % 2 ? 1 : -1), 0); } });
  }
}
export type { V3 };
