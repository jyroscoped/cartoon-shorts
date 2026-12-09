// The hero of "The Frog That Wasn't Electric", posed every frame from story.ts: Volta's pile on his bench. A round
// wooden base, three glass rods holding the stack, then CELLS sandwiches of a copper disc, a brine-soaked cardboard
// disc and a zinc disc; a wooden cap on top once it is full. Two copper wires run from the top and the bottom to
// a little gap where they spark. The cell being placed drops in from above. The group origin is the bench top (PILE).
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { PILE, CELLS, PropPose } from "./story";

const R = 0.065, CU = 0.009, CB = 0.006, ZN = 0.009, CELL = CU + CB + ZN, BASE = 0.03;
const FULL = 0.03 + CELLS * 0.024;
const copper = () => lam("pileCopper", () => ({ color: "#d8783e" }));
const zinc = () => lam("pileZinc", () => ({ color: "#b9c0c8" }));
const board = () => lam("pileBoard", () => ({ color: "#8a6a48" }));
const woodM = () => lam("pileWood", () => ({ color: "#7a5236" }));
const glassM = () => lam("pileGlass", () => ({ color: "#cfe6ee" }));

/** one cell as its own small group (copper bottom, cardboard, zinc top), origin at its bottom face */
const cellGroup = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(new THREE.CylinderGeometry(R, R, CU, 28).translate(0, CU / 2, 0), copper());
  b.add(new THREE.CylinderGeometry(R * 0.96, R * 0.96, CB, 28).translate(0, CU + CB / 2, 0), board());
  b.add(new THREE.CylinderGeometry(R, R, ZN, 28).translate(0, CU + CB + ZN / 2, 0), zinc());
  b.build(g, true);
  return g;
};

export class Hero {
  group = new THREE.Group();
  private cells: THREE.Group[] = [];
  private cap: THREE.Group;
  private top: THREE.Group;
  private spark: THREE.Mesh;
  constructor() {
    this.group.position.set(...PILE);
    const b = new Batch(), H = BASE + CELLS * CELL + 0.06;
    // the base and three glass rods
    b.add(new THREE.CylinderGeometry(R * 1.9, R * 2.05, BASE, 32).translate(0, BASE / 2, 0), woodM());
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + 0.5;
      b.add(new THREE.CylinderGeometry(0.006, 0.006, H, 8).translate(Math.cos(a) * R * 1.35, BASE + H / 2, Math.sin(a) * R * 1.35), glassM());
    }
    // the bottom wire: from the base out along the bench to the spark gap
    const wire = lam("pileWire", () => ({ color: "#c8662e" }));
    const bot = new THREE.CatmullRomCurve3([new THREE.Vector3(R * 0.9, BASE + 0.005, 0), new THREE.Vector3(0.16, 0.012, 0.06), new THREE.Vector3(0.24, 0.02, 0.12), new THREE.Vector3(0.27, 0.07, 0.14)]);
    b.add(new THREE.TubeGeometry(bot, 20, 0.003, 6, false), wire);
    b.build(this.group, true);
    for (let i = 0; i < CELLS; i++) { const c = cellGroup(); c.visible = false; this.cells.push(c); this.group.add(c); }
    // the wooden cap and the top wire (moved with the pile height)
    this.cap = new THREE.Group();
    const cb = new Batch();
    cb.add(new THREE.CylinderGeometry(R * 1.9, R * 1.9, 0.024, 32).translate(0, 0.012, 0), woodM());
    const top = new THREE.CatmullRomCurve3([new THREE.Vector3(R * 1.2, 0.03, 0), new THREE.Vector3(0.18, 0.06, 0.05), new THREE.Vector3(0.27, -0.12, 0.13), new THREE.Vector3(0.27, -(FULL - 0.088), 0.14)]);
    cb.add(new THREE.TubeGeometry(top, 20, 0.003, 6, false), wire);
    cb.build(this.cap, true);
    this.group.add(this.cap);
    this.top = this.cap;
    // the spark between the two wire ends: a small glowing ball, on only while live
    this.spark = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), new THREE.MeshBasicMaterial({ color: "#fff6c0" }));
    this.group.add(this.spark);
  }
  update(_id: number, p: PropPose) {
    this.group.visible = p.show;
    if (!p.show) return;
    const full = BASE + p.cells * CELL;
    this.cells.forEach((c, i) => {
      if (i < p.cells) { c.visible = true; c.position.set(0, BASE + i * CELL, 0); c.rotation.y = i * 0.9; }
      else if (i === p.cells && p.drop < 1) {
        // the next cell drops in from 12 cm above, eased, turning a little
        const u = p.drop, e = 1 - (1 - u) ** 3;
        c.visible = true; c.position.set(0.004 * Math.sin(u * 9), full + 0.12 * (1 - e), 0); c.rotation.y = i * 0.9 + 0.6 * (1 - e);
      } else c.visible = false;
    });
    const done = p.cells >= CELLS;
    this.cap.visible = done;
    this.top.position.set(0, full, 0);
    // the gap sits between the bottom wire end (0.27, 0.07) and the top wire end (0.27, full - 0.1)
    const gy = 0.079;
    this.spark.visible = done && p.live > 0 && Math.floor(p.t * 30) % 3 !== 1;
    this.spark.position.set(0.27, gy, 0.14);
    this.spark.scale.setScalar(0.7 + 0.6 * Math.abs(Math.sin(p.t * 47)));
  }
}
