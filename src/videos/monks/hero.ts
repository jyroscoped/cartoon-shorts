// The heroes of "Two Hundred Monks Jumped at Once": our own cartoon Leyden jars (a stout glass jar of water, a cork, a
// brass rod with a ball on top and a little chain hanging into the water), Musschenbroek's friction machine (a glass
// globe on an axle between two posts, turned by a crank, a leather pad rubbing it and a brass collector), and the iron
// wire round the monastery's ring of monks. Posed every frame from story.ts propPose (spin, charge, wire).
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { rep, planksHD } from "../../engine/paint";
import { NOINK } from "../../engine/ink";
import { D0, ROOM, ROOM2, GLOBE, JAR, MON, RR, WIRE_Y, PropPose, V3 } from "./story";

const brass = () => lam("brassHero", () => ({ color: "#e0aa48" }));
const iron = () => lam("ironHero", () => ({ color: "#4a4e5a" }));
const wood = () => lam("heroWood", () => ({ map: rep(planksHD(), 0.4, 0.4), color: "#b5875e" }));
const woodD = () => lam("heroWoodD", () => ({ map: rep(planksHD(), 0.4, 0.4), color: "#7a5640" }));

/** one Leyden jar, base at the origin, ~0.36 m tall; returns the group and its brass ball (for the glow) */
const makeJar = (k = 1) => {
  const g = new THREE.Group(), b = new Batch();
  const R = 0.085 * k, H = 0.24 * k;
  b.add(new THREE.CylinderGeometry(R * 0.86, R * 0.86, H * 0.55, 24).translate(0, H * 0.29, 0), lam("jarWater", () => ({ color: "#5aa8d8" })));
  b.add(new THREE.CylinderGeometry(R * 0.62, R * 0.7, 0.035 * k, 18).translate(0, H + 0.012 * k, 0), lam("jarCork", () => ({ color: "#b07a4a" })));
  b.add(new THREE.CylinderGeometry(0.008 * k, 0.008 * k, 0.2 * k, 8).translate(0, H + 0.08 * k, 0), brass());
  b.add(new THREE.CylinderGeometry(0.003 * k, 0.003 * k, H * 0.7, 6).translate(0.01 * k, H * 0.62, 0), brass());
  b.build(g, false);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 28, 1, true).translate(0, H / 2, 0),
    new THREE.MeshLambertMaterial({ color: "#d6f0f6", transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false }));
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(R, 28).rotateX(-Math.PI / 2).translate(0, 0.002, 0), lam("jarBase", () => ({ color: "#a8d0dc" })));
  const ballMat = new THREE.MeshLambertMaterial({ color: "#e0aa48", emissive: new THREE.Color(0, 0, 0) });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.024 * k, 16, 12).translate(0, H + 0.19 * k, 0), ballMat);
  g.add(glass, bottom, ball);
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return { g, ballMat };
};

/** the friction machine: base, two posts, an axle with a glass globe, a crank, a rubbing pad, a brass collector */
const makeGlobe = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(new THREE.BoxGeometry(0.62, 0.05, 0.26).translate(0, 0.025, 0), woodD());
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.05, 0.42, 0.06).translate(s * 0.27, 0.26, 0), wood());
  b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.66, 8).rotateZ(Math.PI / 2).translate(0, 0.36, 0), iron());
  b.add(new THREE.BoxGeometry(0.1, 0.03, 0.04).translate(0.03, 0.16, 0.07), lam("rubPad", () => ({ color: "#8a3a2a" })));
  b.add(new THREE.CylinderGeometry(0.006, 0.006, 0.24, 6).rotateX(Math.PI / 2).translate(0, 0.52, -0.08), brass());
  b.add(new THREE.SphereGeometry(0.03, 12, 10).translate(0, 0.52, -0.2), brass());
  b.build(g, false);
  const rot = new THREE.Group(); rot.position.set(0, 0.36, 0);
  const glob = new THREE.Mesh(new THREE.SphereGeometry(0.16, 28, 18), new THREE.MeshLambertMaterial({ color: "#e8f6fa", transparent: true, opacity: 0.55, depthWrite: false }));
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.161, 0.006, 6, 30).rotateY(Math.PI / 2), brass());
  const crank = new THREE.Group(); crank.position.set(0.34, 0, 0);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.02).translate(0, -0.07, 0), iron());
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.07, 8).rotateZ(Math.PI / 2).translate(0.035, -0.14, 0), woodD());
  crank.add(arm, knob);
  rot.add(glob, band, crank);
  g.add(rot);
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return { g, rot };
};

const place = (o: THREE.Object3D, base: V3, d: V3, yaw = 0) => { o.position.set(base[0] + d[0], base[1] + d[1], base[2] + d[2]); o.rotation.y = yaw; };

export class Hero {
  group = new THREE.Group();
  private labJar = makeJar(1.15);
  private studyJars = [makeJar(1.0), makeJar(1.15), makeJar(0.9)];
  private globe = makeGlobe();
  private wireMat = new THREE.MeshLambertMaterial({ color: "#3a3e48", emissive: new THREE.Color(0, 0, 0) });
  private wireGlow: THREE.Mesh;
  constructor() {
    place(this.labJar.g, ROOM, JAR); this.group.add(this.labJar.g);
    this.studyJars.forEach((j, i) => { place(j.g, ROOM2, [-2.0 + 0.32 * i, 0.95, -2.7]); this.group.add(j.g); });
    place(this.globe.g, ROOM, GLOBE); this.group.add(this.globe.g);
    // the wire round the ring: a closed iron line at hand height, and a soft glow tube over it when the current runs
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 200; i++) { const a = (i / 200) * Math.PI * 2; pts.push(new THREE.Vector3(MON[0] + RR * Math.cos(a), D0 + WIRE_Y, MON[2] + RR * Math.sin(a))); }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 400, 0.028, 6, true), this.wireMat);
    this.wireGlow = new THREE.Mesh(new THREE.TubeGeometry(curve, 400, 0.22, 8, true),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.4, 0.6), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.wireGlow.layers.set(NOINK);
    this.group.add(wire, this.wireGlow);
  }
  update(id: number, p: PropPose) {
    this.globe.rot.rotation.x = -p.spin;
    const c = p.charge;
    this.labJar.ballMat.emissive.setRGB(1.4 * c, 1.1 * c, 0.4 * c);
    for (const j of this.studyJars) j.ballMat.emissive.setRGB(id === 6 || id === 18 ? 0.5 : 0, id === 6 || id === 18 ? 0.4 : 0, id === 6 || id === 18 ? 0.15 : 0);
    const w = p.wire;
    this.wireMat.emissive.setRGB(3.0 * w, 2.4 * w, 0.9 * w);
    (this.wireGlow.material as THREE.MeshBasicMaterial).opacity = 0.3 * w;
    this.wireGlow.visible = w > 0.01;
  }
}
