// The heroes of "Out of Tune on Purpose": our own cartoon steam train (a green locomotive with a tall flared chimney,
// a brass dome and bands, red spoked wheels and an open-sided cab, a little tender, and the open car the trumpeters
// stand in), Doppler's brass telescope on its tripod, Buys Ballot's cup wind gauge in the square, and the snow that
// lies on the polder in February. Posed every frame from story.ts propPose (train position, gauge spin, snow).
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { rep, planksHD, ctex } from "../../engine/paint";
import { D0, ROOM2, LINE, SQ, STATION, CAR_Y, PropPose, V3 } from "./story";

const brass = () => lam("brassHero", () => ({ color: "#e0aa48" }));
const iron = () => lam("ironHero", () => ({ color: "#3a3e48" }));
const green = () => lam("locoGreen", () => ({ color: "#2f7a4a" }));
const red = () => lam("locoRed", () => ({ color: "#c8382e" }));
const wood = () => lam("heroWood", () => ({ map: rep(planksHD(), 0.4, 0.4), color: "#d49a5a" }));
const woodD = () => lam("heroWoodD", () => ({ map: rep(planksHD(), 0.4, 0.4), color: "#a5683a" }));
const shadowAll = (g: THREE.Object3D) => g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });

/** a spoked wheel (radius r) in the x-y plane, axle along z */
const wheel = (r: number, mat: THREE.Material) => {
  const g = new THREE.Group(), b = new Batch();
  b.add(new THREE.TorusGeometry(r, r * 0.12, 8, 28), mat);
  b.add(new THREE.CylinderGeometry(r * 0.2, r * 0.2, 0.12, 12).rotateX(Math.PI / 2), mat);
  for (let k = 0; k < 6; k++) b.add(new THREE.BoxGeometry(r * 1.9, r * 0.09, 0.05).rotateZ((k * Math.PI) / 6), mat);
  b.build(g, false);
  return g;
};

/** the train, front of the locomotive at local x = 0, track along x, rails at y = 0 (local) */
const makeTrain = () => {
  const g = new THREE.Group(), b = new Batch(), wheels: THREE.Group[] = [];
  // locomotive: frame, boiler, smokebox, chimney, dome, cab
  b.add(new THREE.BoxGeometry(6.0, 0.25, 1.9).translate(-3.0, 0.75, 0), iron());
  b.add(new THREE.BoxGeometry(0.2, 0.5, 2.0).translate(-0.1, 0.62, 0), red());                  // buffer beam
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 10).rotateZ(Math.PI / 2).translate(0.15, 0.7, s * 0.7), iron());
  b.add(new THREE.CylinderGeometry(0.72, 0.72, 4.2, 24).rotateZ(Math.PI / 2).translate(-2.6, 1.62, 0), green());
  b.add(new THREE.CylinderGeometry(0.78, 0.78, 0.7, 24).rotateZ(Math.PI / 2).translate(-0.75, 1.62, 0), iron());
  for (const x of [-1.4, -2.6, -3.8]) b.add(new THREE.TorusGeometry(0.73, 0.04, 6, 24).rotateY(Math.PI / 2).translate(x, 1.62, 0), brass());
  b.add(new THREE.CylinderGeometry(0.2, 0.17, 1.3, 14).translate(-0.8, 2.85, 0), iron());
  b.add(new THREE.CylinderGeometry(0.42, 0.2, 0.55, 14).translate(-0.8, 3.7, 0), iron());          // flared top
  b.add(new THREE.SphereGeometry(0.34, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(-2.7, 2.28, 0), brass());
  // open cab: floor, a front plate with round windows, four posts and a roof
  b.add(new THREE.BoxGeometry(1.8, 0.12, 2.1).translate(-5.3, CAR_Y - 0.06, 0), woodD());
  b.add(new THREE.BoxGeometry(0.12, 1.5, 2.0).translate(-4.55, CAR_Y + 0.75, 0), green());
  for (const s of [-1, 1]) b.add(new THREE.CircleGeometry(0.2, 16).rotateY(Math.PI / 2).translate(-4.48, CAR_Y + 1.15, s * 0.5), lam("cabGlass", () => ({ color: "#bfe6f2" })));
  for (const [x, z] of [[-4.5, -1.0], [-4.5, 1.0], [-6.15, -1.0], [-6.15, 1.0]] as const) b.add(new THREE.BoxGeometry(0.08, 2.2, 0.08).translate(x, CAR_Y + 1.1, z), green());
  b.add(new THREE.BoxGeometry(2.0, 0.1, 2.3).translate(-5.33, CAR_Y + 2.25, 0), lam("cabRoof", () => ({ color: "#5e3b2c" })));
  // tender: a low box of coal
  b.add(new THREE.BoxGeometry(3.0, 1.0, 1.9).translate(-8.0, 1.1, 0), green());
  b.add(new THREE.BoxGeometry(2.8, 0.25, 1.7).translate(-8.0, 1.7, 0), lam("coal", () => ({ color: "#2a2830" })));
  b.add(new THREE.BoxGeometry(3.2, 0.25, 1.9).translate(-8.0, 0.55, 0), iron());
  // the open car: a flat bed with low plank sides
  b.add(new THREE.BoxGeometry(7.6, 0.3, 2.3).translate(-13.8, CAR_Y - 0.15, 0), wood());
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(7.6, 0.42, 0.08).translate(-13.8, CAR_Y + 0.21, s * 1.13), woodD());
  for (const x of [-10.0, -17.6]) b.add(new THREE.BoxGeometry(0.08, 0.42, 2.3).translate(x, CAR_Y + 0.21, 0), woodD());
  b.add(new THREE.BoxGeometry(7.4, 0.2, 1.6).translate(-13.8, 0.6, 0), iron());
  b.build(g, false);
  // wheels: big drivers on the locomotive, small ones under the tender and the car
  const wr = lam("locoWheel", () => ({ color: "#9e2f28" })), wi = iron();
  for (const [x, r] of [[-1.2, 0.5], [-3.2, 0.85], [-5.0, 0.85], [-7.2, 0.45], [-8.8, 0.45], [-11.0, 0.45], [-16.6, 0.45]] as const)
    for (const s of [-1, 1]) { const w = wheel(r, r > 0.6 ? wr : wi); w.position.set(x, r, s * 0.82); g.add(w); wheels.push(w); }
  shadowAll(g);
  return { g, wheels };
};

/** Doppler's telescope on a wooden tripod, pointing out of the window */
const makeScope = () => {
  const g = new THREE.Group(), b = new Batch();
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; b.add(new THREE.CylinderGeometry(0.02, 0.025, 1.3, 6).translate(0, 0.62, 0).rotateZ(0.22).rotateY(a), wood()); }
  const tube = new THREE.CylinderGeometry(0.06, 0.045, 1.0, 16).rotateZ(Math.PI / 2 - 0.45).translate(0, 1.38, 0);
  b.add(tube, brass());
  b.add(new THREE.CylinderGeometry(0.075, 0.075, 0.12, 16).rotateZ(Math.PI / 2 - 0.45).translate(0.44, 1.6, 0), brass());
  b.build(g, false);
  shadowAll(g);
  return g;
};

/** the cup wind gauge on a post: four cups on a spinning cross */
const makeGauge = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(new THREE.CylinderGeometry(0.05, 0.07, 2.6, 8).translate(0, 1.3, 0), woodD());
  b.build(g, false);
  const rot = new THREE.Group(); rot.position.y = 2.65;
  const rb = new Batch();
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    rb.add(new THREE.BoxGeometry(0.6, 0.025, 0.025).translate(0.3, 0, 0).rotateY(a), iron());
    rb.add(new THREE.SphereGeometry(0.09, 12, 8, 0, Math.PI).rotateY(Math.PI / 2).translate(0.6, 0, 0.05).rotateY(a), brass());
  }
  rb.build(rot, false);
  g.add(rot);
  shadowAll(g);
  return { g, rot };
};

const snowTex = () => ctex("snowGround", 512, 512, (g, r) => {
  g.fillStyle = "#eef2f6"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? "rgba(200,212,228,0.35)" : "rgba(255,255,255,0.6)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 4 + r() * 18, 2 + r() * 8, 0, 0, Math.PI * 2); g.fill(); }
});

const put = (o: THREE.Object3D, base: V3, d: V3, yaw = 0) => { o.position.set(base[0] + d[0], base[1] + d[1], base[2] + d[2]); o.rotation.y = yaw; };

export class Hero {
  group = new THREE.Group();
  private train = makeTrain();
  private gauge = makeGauge();
  private snow: THREE.Mesh;
  constructor() {
    this.group.add(this.train.g);
    const scope = makeScope(); put(scope, ROOM2, [1.9, 0, -1.9], -0.5); this.group.add(scope);
    put(this.gauge.g, SQ, [-1.4, 0, 4.3]); this.group.add(this.gauge.g);
    // snow over the station end of the line (shown only in the February shots)
    this.snow = new THREE.Mesh(new THREE.PlaneGeometry(260, 200).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: rep(snowTex(), 26, 20) }));
    this.snow.position.set(LINE[0] + STATION, D0 + 0.03, LINE[2] + 20); this.snow.receiveShadow = true;
    this.group.add(this.snow);
  }
  update(_id: number, p: PropPose) {
    const on = Number.isFinite(p.train);
    this.train.g.visible = on;
    if (on) {
      this.train.g.position.set(LINE[0] + p.train, D0 + 0.32, LINE[2]);
      for (const w of this.train.wheels) w.rotation.z = -p.train / 0.6;
    }
    this.gauge.rot.rotation.y = p.vane;
    this.snow.visible = p.snow > 0;
  }
}
