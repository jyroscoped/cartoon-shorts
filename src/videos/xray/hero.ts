// The hero of "X Still Means Unknown", our own cartoon version (no plans copied): Roentgen's apparatus on a small table
// (a pear-shaped glass tube on a wooden clamp stand that glows green when the current runs, a black cardboard sleeve
// that slides over it, an induction coil with brass terminals and wires), the painted screen on its stand across the
// room (dark, then shining green), a book on a little stand between them, and a photographic plate on the table.
// Posed every frame from story.ts propPose.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { rep, planksHD } from "../../engine/paint";
import { TABLE, TABLE_H, SCREEN, BOOK, PropPose, V3 } from "./story";

const woodT = () => lam("tableWood", () => ({ map: rep(planksHD(), 0.4, 0.4), color: "#a8784e" }));
const woodD = () => lam("standWood", () => ({ map: rep(planksHD(), 0.2, 0.2), color: "#6a4a32" }));
const iron = () => lam("standIron", () => ({ color: "#3a3e48" }));
const brass = () => lam("brass", () => ({ color: "#d9a441" }));
const shadowAll = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
const cyl = (r0: number, r1: number, h: number, n = 24) => new THREE.CylinderGeometry(r0, r1, h, n);

const makeTable = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(new THREE.BoxGeometry(1.1, 0.05, 0.66).translate(0, TABLE_H - 0.025, 0), woodT());
  for (const [x, z] of [[-0.48, -0.28], [0.48, -0.28], [-0.48, 0.28], [0.48, 0.28]] as const) b.add(cyl(0.025, 0.02, TABLE_H - 0.05, 8).translate(x, (TABLE_H - 0.05) / 2, z), woodT());
  b.build(g, true); shadowAll(g);
  return g;
};

/** the apparatus, origin at the table top: the tube (along x, pointing -x toward the screen), the sleeve, the coil */
const makeRig = () => {
  const g = new THREE.Group(), b = new Batch();
  // clamp stand: a base, a rod, a clamp arm
  b.add(new THREE.BoxGeometry(0.2, 0.03, 0.16).translate(-0.05, 0.015, 0), woodD());
  b.add(cyl(0.012, 0.012, 0.3, 8).translate(-0.05, 0.15, -0.05), iron());
  b.add(new THREE.BoxGeometry(0.03, 0.03, 0.08).translate(-0.05, 0.28, -0.01), iron());
  // the induction coil: a wooden base, a fat wound cylinder, brass terminals, two wires to the tube
  b.add(new THREE.BoxGeometry(0.36, 0.04, 0.2).translate(0.32, 0.02, 0.02), woodD());
  b.add(cyl(0.075, 0.075, 0.26, 24).rotateZ(Math.PI / 2).translate(0.32, 0.12, 0.02), lam("coilWire", () => ({ color: "#b8643a" })));
  for (const x of [0.2, 0.44]) b.add(cyl(0.012, 0.012, 0.1, 8).translate(x, 0.2, 0.02), brass());
  b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.2, 0.25, 0.02), new THREE.Vector3(0.08, 0.36, 0.05), new THREE.Vector3(-0.0, 0.3, 0.0)]), 12, 0.005, 6), lam("wireBlack", () => ({ color: "#2b2730" })));
  b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.44, 0.25, 0.02), new THREE.Vector3(0.1, 0.42, -0.05), new THREE.Vector3(-0.22, 0.3, 0.0)]), 16, 0.005, 6), lam("wireBlack", () => ({ color: "#2b2730" })));
  b.build(g, true);
  // the glass tube: a pear along x (fat end toward -x), glowing when on
  const glassM = new THREE.MeshBasicMaterial({ color: "#cfe8e0", transparent: true, opacity: 0.85 });
  const tube = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 16).scale(1.5, 1, 1), glassM);
  tube.position.set(-0.12, 0.3, 0);
  const neck = new THREE.Mesh(cyl(0.02, 0.035, 0.14, 12).rotateZ(Math.PI / 2), glassM);
  neck.position.set(0.06, 0.3, 0);
  g.add(tube, neck);
  // the black cardboard sleeve
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 20).rotateZ(Math.PI / 2), lam("cardboardBlack", () => ({ color: "#1d1b22" })));
  sleeve.position.set(-0.09, 0.3, 0);
  g.add(sleeve);
  // the plate: a dark glass plate in a wooden frame at the front of the table
  const plate = new THREE.Group(), pb = new Batch();
  pb.add(new THREE.BoxGeometry(0.34, 0.015, 0.26).translate(-0.05, 0.008, 0.2), woodD());
  pb.add(new THREE.BoxGeometry(0.3, 0.004, 0.22).translate(-0.05, 0.017, 0.2), lam("plateGlass", () => ({ color: "#2a3440" })));
  pb.build(plate, true); g.add(plate);
  shadowAll(g);
  return { g, glassM, sleeve, plate };
};

/** the screen on a stand (faces +x, toward the tube), the book stand */
const makeScreen = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(new THREE.BoxGeometry(0.4, 0.04, 0.4).translate(0, 0.02, 0), woodD());
  b.add(cyl(0.02, 0.02, 1.0, 8).translate(0, 0.5, 0), iron());
  b.add(new THREE.BoxGeometry(0.05, 0.6, 0.66).translate(-0.02, 1.25, 0), woodD());
  b.build(g, true);
  const glowM = new THREE.MeshBasicMaterial({ color: "#2a3036" });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.5).rotateY(Math.PI / 2), glowM);
  face.position.set(0.006, 1.25, 0);
  g.add(face);
  shadowAll(g);
  return { g, glowM };
};
const makeBookStand = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(cyl(0.12, 0.15, 0.04, 16).translate(0, 0.02, 0), woodD());
  b.add(cyl(0.02, 0.02, 0.95, 8).translate(0, 0.5, 0), iron());
  b.add(new THREE.BoxGeometry(0.06, 0.04, 0.3).translate(0, 0.98, 0), iron());
  b.build(g, true);
  const book = new THREE.Group(), bb = new Batch();
  bb.add(new THREE.BoxGeometry(0.08, 0.3, 0.22).translate(0, 1.15, 0), lam("bookRed", () => ({ color: "#9a3a34" })));
  bb.add(new THREE.BoxGeometry(0.07, 0.28, 0.005).translate(0.0, 1.15, 0.112), lam("letterPaper", () => ({ color: "#f4ecd8" })));
  bb.build(book, true); g.add(book);
  shadowAll(g);
  return { g, book };
};

const DARK = new THREE.Color("#2a3036"), GLOW = new THREE.Color("#8cf0a8"), GLASS = new THREE.Color("#cfe8e0"), TUBE_ON = new THREE.Color("#7cf0b0");
export class Hero {
  group = new THREE.Group();
  private table = makeTable();
  private rig = makeRig();
  private scr = makeScreen();
  private stand = makeBookStand();
  constructor() { this.group.add(this.table, this.rig.g, this.scr.g, this.stand.g); }
  update(_id: number, p: PropPose) {
    const at = p.place;
    for (const o of [this.table, this.rig.g, this.scr.g, this.stand.g]) o.visible = !!at;
    if (!at) return;
    this.table.position.set(at[0] + TABLE[0], at[1], at[2] + TABLE[2]);
    this.rig.g.position.set(at[0] + TABLE[0], at[1] + TABLE_H, at[2] + TABLE[2]);
    this.scr.g.position.set(at[0] + SCREEN[0], at[1], at[2] + SCREEN[2]);
    this.scr.g.rotation.y = Math.atan2(-(TABLE[2] - SCREEN[2]), TABLE[0] - SCREEN[0]);
    this.stand.g.position.set(at[0] + BOOK[0], at[1], at[2] + BOOK[2]);
    this.stand.g.visible = p.book;
    // the sleeve slides on from the right as wrap goes 0 -> 1
    this.rig.sleeve.visible = p.wrap > 0.02;
    this.rig.sleeve.scale.set(Math.max(0.02, p.wrap), 1, 1);
    this.rig.sleeve.position.x = -0.09 + 0.17 * (1 - p.wrap);
    this.rig.glassM.color.copy(GLASS).lerp(TUBE_ON, p.on);
    this.scr.glowM.color.copy(DARK).lerp(GLOW, p.screen);
    this.rig.plate.visible = p.plate;
  }
}
export type { V3 };
