// The hero objects of "The Librarian Who Measured the World", posed every frame from story.ts: Eratosthenes' stick in
// the Alexandria courtyard (pushed into the ground at noon) and its shadow, a flat blue-violet strip laid on the ground
// away from the sun: a short noon shadow, a long one at golden hour.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { NOINK } from "../../engine/ink";
import { D0, STICK, STICK_H, PropPose } from "./story";

/** the shadow falls toward screen left and away from the courtyard cameras (which sit at +x, +z of the stick) */
export const SHADOW_DIR = new THREE.Vector3(-1, 0, -0.3).normalize();

export class Hero {
  group = new THREE.Group();
  private stick = new THREE.Group();
  private shadow: THREE.Mesh;
  constructor() {
    const b = new Batch();
    const wood = lam("stickWood", () => ({ color: "#a8743e" })), tip = lam("stickTip", () => ({ color: "#6a4a2a" }));
    b.add(new THREE.CylinderGeometry(0.022, 0.028, STICK_H, 10).translate(0, STICK_H / 2, 0), wood);
    b.add(new THREE.SphereGeometry(0.04, 12, 8).translate(0, STICK_H, 0), tip);
    b.add(new THREE.ConeGeometry(0.028, 0.08, 10).rotateX(Math.PI).translate(0, -0.04, 0), tip);
    b.build(this.stick, true);
    this.stick.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = false; });
    this.stick.position.set(STICK[0], STICK[1], STICK[2]);
    // the drawn shadow: a unit strip from the stick's foot along +x, scaled to the shadow's length
    const sm = new THREE.MeshBasicMaterial({ color: "#3a3256", transparent: true, opacity: 0.78, depthWrite: false });
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.09).rotateX(-Math.PI / 2).translate(0.5, 0, 0), sm);
    this.shadow.position.set(STICK[0], D0 + 0.014, STICK[2]);
    this.shadow.rotation.y = Math.atan2(-SHADOW_DIR.z, SHADOW_DIR.x);
    this.shadow.renderOrder = 0.6; this.shadow.layers.set(NOINK);
    this.group.add(this.stick, this.shadow);
  }
  update(id: number, p: PropPose) {
    // golden hour (21): the low sun stands behind the stick, so its long shadow runs toward the lens
    this.shadow.rotation.y = id === 21 ? Math.atan2(-0.83, 0.55) : Math.atan2(-SHADOW_DIR.z, SHADOW_DIR.x);
    this.stick.visible = p.stick > 0;
    this.stick.position.y = STICK[1] + 0.35 * (1 - p.stick);
    this.shadow.visible = p.stick >= 1 && p.shadow > 0.01;
    this.shadow.scale.set(Math.max(0.01, p.shadow), 1, 1);
  }
}
