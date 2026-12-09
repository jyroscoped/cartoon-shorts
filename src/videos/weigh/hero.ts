// The hero of "How Heavy Is the Earth?", posed every frame from story.ts: the torsion balance on the floor of the sealed
// room. A wooden frame (two posts and a crossbeam); from the crossbeam a fine wire hangs a light wooden rod with a small
// lead ball at each end. Two big lead balls hang from a beam that turns about the same axis: swung away, or swung in
// beside the small balls, one on each side. The rod turns by `twist` (and wobbles in a draught). Ivory scales at the rod
// ends, a lamp beside each, and the telescope poking in through the right-hand wall. The group origin is the floor (BAL).
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { BAL, ROD_Y, ROD_L, PropPose } from "./story";

const TOP = 2.75, BEAM_Y = 2.25, SMALL = 0.045, BIG = 0.15, OFF = 0.3;
const R = ROD_L / 2, ARM = Math.hypot(R, OFF), ARM_A = Math.atan2(OFF, R);
const woodM = () => lam("balWood", () => ({ color: "#7a5236" }));
const woodL = () => lam("balWoodL", () => ({ color: "#9a7048" }));
const lead = () => lam("balLead", () => ({ color: "#7d8494" }));
const brass = () => lam("brass", () => ({ color: "#d9a441" }));
const ivory = () => lam("balIvory", () => ({ color: "#f2ead2" }));

export class Hero {
  group = new THREE.Group();
  private rod = new THREE.Group();
  private big = new THREE.Group();
  constructor() {
    this.group.position.set(...BAL);
    const b = new Batch();
    // the frame: feet, two posts, a crossbeam; braces
    for (const x of [-0.95, 0.95]) {
      b.add(new THREE.BoxGeometry(0.1, TOP, 0.1).translate(x, TOP / 2, 0), woodM());
      b.add(new THREE.BoxGeometry(0.16, 0.06, 0.7).translate(x, 0.03, 0), woodM());
      b.add(new THREE.BoxGeometry(0.05, 0.05, 0.62).rotateX(0.9).translate(x, 0.28, 0), woodM());
    }
    b.add(new THREE.BoxGeometry(2.06, 0.12, 0.14).translate(0, TOP, 0), woodM());
    // the wire, the shaft for the big-ball beam (a brass collar round the wire), a pulley on top
    b.add(new THREE.CylinderGeometry(0.0035, 0.0035, TOP - ROD_Y, 6).translate(0, (TOP + ROD_Y) / 2, 0), lam("balWire", () => ({ color: "#e8ecf0" })));
    b.add(new THREE.CylinderGeometry(0.035, 0.035, TOP - BEAM_Y, 12).translate(0, (TOP + BEAM_Y) / 2, 0), brass());
    b.add(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 18).rotateZ(Math.PI / 2).translate(0, TOP + 0.12, 0), brass());
    // ivory scales and little lamps at both rod ends
    for (const s of [-1, 1]) {
      const x = s * (R + 0.09);
      b.add(new THREE.BoxGeometry(0.02, 0.05, 0.26).translate(x, ROD_Y, 0), ivory());
      for (let k = -5; k <= 5; k++) b.add(new THREE.BoxGeometry(0.022, 0.018, 0.004).translate(x, ROD_Y + 0.02, k * 0.022), lam("balTick", () => ({ color: "#2a2430" })));
      b.add(new THREE.CylinderGeometry(0.012, 0.012, ROD_Y - 0.03, 8).translate(x, (ROD_Y - 0.03) / 2, 0), woodM());
      b.add(new THREE.CylinderGeometry(0.03, 0.04, 0.1, 12).translate(x + s * 0.12, 1.42, 0.18), brass());
      b.add(new THREE.SphereGeometry(0.045, 12, 10).translate(x + s * 0.12, 1.5, 0.18), lam("glowbalLamp", () => ({ color: "#000000", emissive: new THREE.Color("#ffd9a0").multiplyScalar(2.6) })));
      b.add(new THREE.CylinderGeometry(0.008, 0.008, 1.38, 6).translate(x + s * 0.12, 0.69, 0.18), woodM());
    }
    // the telescope through the right-hand wall of the room (the wall is at LAB x + 4, the balance at LAB x - 0.9)
    b.add(new THREE.CylinderGeometry(0.05, 0.06, 0.9, 16).rotateZ(Math.PI / 2).translate(4.45, ROD_Y + 0.05, 0), brass());
    b.add(new THREE.CylinderGeometry(0.065, 0.065, 0.05, 16).rotateZ(Math.PI / 2).translate(4.0, ROD_Y + 0.05, 0), lam("balTubeDark", () => ({ color: "#3a3040" })));
    b.build(this.group, true);
    // the rod with its two small balls (turns about y)
    const rb = new Batch();
    rb.add(new THREE.CylinderGeometry(0.014, 0.014, ROD_L, 10).rotateZ(Math.PI / 2), woodL());
    for (const s of [-1, 1]) {
      rb.add(new THREE.CylinderGeometry(0.002, 0.002, 0.05, 4).translate(s * R, -0.03, 0), lam("balWire", () => ({ color: "#e8ecf0" })));
      rb.add(new THREE.SphereGeometry(SMALL, 18, 14).translate(s * R, -0.05 - SMALL * 0.6, 0), lead());
      rb.add(new THREE.BoxGeometry(0.004, 0.03, 0.004).translate(s * (R + 0.08), 0.02, 0), lam("balTick", () => ({ color: "#2a2430" })));
      rb.add(new THREE.CylinderGeometry(0.003, 0.003, 0.08, 4).rotateZ(Math.PI / 2).translate(s * (R + 0.04), 0, 0), woodL());
    }
    rb.build(this.rod, true);
    this.rod.position.set(0, ROD_Y + 0.07, 0);
    this.group.add(this.rod);
    // the big balls on their beam (turns about y): beam at BEAM_Y, rods down to the balls at rod height
    const bb = new Batch();
    bb.add(new THREE.BoxGeometry(ARM * 2 + 0.1, 0.07, 0.07), woodM());
    for (const s of [-1, 1]) {
      bb.add(new THREE.CylinderGeometry(0.012, 0.012, BEAM_Y - ROD_Y - BIG, 8).translate(s * ARM, -(BEAM_Y - ROD_Y + BIG) / 2, 0), brass());
      bb.add(new THREE.SphereGeometry(BIG, 28, 20).translate(s * ARM, ROD_Y - BEAM_Y, 0), lead());
    }
    bb.build(this.big, true);
    this.big.position.set(0, BEAM_Y, 0);
    this.group.add(this.big);
  }
  update(_id: number, p: PropPose) {
    this.group.visible = p.show;
    if (!p.show) return;
    // the beam's arm at rest points to (R, -OFF): angle -ARM_A about y... swung away it is turned a quarter round
    const away = Math.PI / 2 * (1 - p.big);
    this.big.rotation.y = ARM_A + away;
    this.big.visible = p.big > 0.02;
    const w = p.wob ? p.wob * (Math.sin(p.t * 5.3) * 0.7 + Math.sin(p.t * 11.7 + 1) * 0.3) : 0;
    this.rod.rotation.y = p.twist + w;
  }
}
