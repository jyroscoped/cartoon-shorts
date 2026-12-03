// Our cartoon twin-engine airliner (1983, generic livery: white top, grey belly, red tail with a white disc, no airline
// name or logo), about 48 m long and 48 m across the wings, built from simple lathe/box shapes in the local frame
// nose = +x, up = +y, left wing = -z. JetPose moves it as a whole (position, yaw, pitch, roll) and poses the parts:
// landing gear down/up, the nose leg folding, the two fan discs spinning or stopped, a ram-air turbine popping out.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "./build";
import { ctex } from "./paint";
import { V3 } from "./story";

const TAU = Math.PI * 2;
export type JetPose = { show: boolean; pos: V3; yaw: number; pitch: number; roll: number; gear: number; noseCol: number; fanL: number; fanR: number; rat: number };
export const JET_LEN = 48.5, JET_R = 2.55, WING = 23.8;

// ---------------- textures ----------------
/** fuselage skin (uv swapped on the barrel: u = along the body, nose at u=1; canvas y = around: the crown is the top
 * half y 0..0.5H, the belly the bottom half) - white crown, red cheatlines at the sides, a window row and doors each side */
const skinTex = () => ctex("jetSkin", 2048, 512, (g) => {
  const W = 2048, H = 512;
  g.fillStyle = "#f6f6f2"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#c9ced6"; g.fillRect(0, H * 0.52, W, H * 0.45);
  g.fillStyle = "#c8323a"; g.fillRect(0, H * 0.49, W, H * 0.035); g.fillRect(0, H * 0.965, W, H * 0.035); g.fillRect(0, 0, W, H * 0.012);
  for (const vy of [0.445, 0.055]) for (let u = 0.1; u < 0.9; u += 0.0125) {
    g.fillStyle = "#2c3446"; g.beginPath(); g.ellipse(u * W, vy * H, 5, 7, 0, 0, TAU); g.fill();
  }
  g.strokeStyle = "#8a9098"; g.lineWidth = 3;
  for (const vy of [0.43, 0.07]) for (const u of [0.92, 0.5, 0.07]) g.strokeRect(u * W - 14, vy * H - 22, 28, 44);
  g.strokeStyle = "rgba(120,128,140,0.25)"; g.lineWidth = 2;
  for (let u = 0.05; u < 1; u += 0.06) { g.beginPath(); g.moveTo(u * W, 0); g.lineTo(u * W, H); g.stroke(); }
});
/** nose cap (half sphere: canvas rows 0..0.5H run from the tip to the rim; x = around, the top at x=0/W) */
const noseTex = () => ctex("jetNose", 512, 512, (g) => {
  g.fillStyle = "#f6f6f2"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#c9ced6"; g.fillRect(512 * 0.26, 0, 512 * 0.48, 512);
  g.fillStyle = "#c8323a"; g.fillRect(512 * 0.245, 0, 8, 512); g.fillRect(512 * 0.745, 0, 8, 512);
  g.fillStyle = "#26304a";
  for (const x of [0.035, 0.105, 0.895, 0.965]) { const cx = x * 512; g.beginPath(); g.moveTo(cx - 16, 200); g.lineTo(cx + 16, 200); g.lineTo(cx + 13, 232); g.lineTo(cx - 13, 232); g.fill(); }
});
const tailTex = () => ctex("jetTail", 512, 512, (g) => {
  g.fillStyle = "#c8323a"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#f6f6f2"; g.beginPath(); g.arc(300, 260, 96, 0, TAU); g.fill();
  g.fillStyle = "#c8323a"; // a simple stylised leaf inside the disc (our own mark)
  g.beginPath(); g.moveTo(300, 190); g.lineTo(328, 250); g.lineTo(360, 240); g.lineTo(336, 290); g.lineTo(300, 330); g.lineTo(264, 290); g.lineTo(240, 240); g.lineTo(272, 250); g.closePath(); g.fill();
});
const wingTex = () => ctex("jetWing", 512, 512, (g) => {
  g.fillStyle = "#d4d8de"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(110,118,130,0.35)"; g.lineWidth = 3;
  for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  g.fillStyle = "#b9bec6"; g.fillRect(0, 400, 512, 112);   // flaps
});
const fanTex = () => ctex("jetFan", 256, 256, (g) => {
  g.fillStyle = "#3a3f48"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#6c727c";
  for (let k = 0; k < 22; k++) { g.save(); g.translate(128, 128); g.rotate((k / 22) * TAU); g.beginPath(); g.moveTo(0, 0); g.lineTo(120, -6); g.lineTo(120, 10); g.closePath(); g.fill(); g.restore(); }
  g.fillStyle = "#e9ecef"; g.beginPath(); g.arc(128, 128, 26, 0, TAU); g.fill();
  g.strokeStyle = "#2a2e36"; g.lineWidth = 4; g.beginPath(); g.arc(128, 128, 26, 0, TAU); g.stroke();
  g.fillStyle = "#2a2e36"; g.beginPath(); g.moveTo(128, 104); g.lineTo(136, 128); g.lineTo(120, 128); g.fill(); // spinner swirl
});

/** a wing / stabiliser / fin as a tapered slab: root chord at y=0 (x0..x1), tip chord at span s (sweep dx), thickness t */
const slab = (root0: number, root1: number, tip0: number, tip1: number, span: number, t: number, tipT = t * 0.4) => {
  const g = new THREE.BufferGeometry();
  const p = [
    [root0, -t / 2, 0], [root1, -t / 2, 0], [root1, t / 2, 0], [root0, t / 2, 0],
    [tip0, -tipT / 2, span], [tip1, -tipT / 2, span], [tip1, tipT / 2, span], [tip0, tipT / 2, span],
  ];
  const f = [[0, 1, 2, 3], [5, 4, 7, 6], [3, 2, 6, 7], [1, 0, 4, 5], [0, 3, 7, 4], [2, 1, 5, 6]];
  const pos: number[] = [], uv: number[] = [];
  for (const q of f) {
    for (const i of [q[0], q[1], q[2], q[0], q[2], q[3]]) {
      pos.push(...p[i]);
      uv.push((p[i][0] - Math.min(root0, tip0)) / Math.max(root1 - root0, tip1 - tip0, 1) * 0.6, p[i][2] / Math.max(1e-3, span));
    }
  }
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
};

export class Jet {
  group = new THREE.Group();
  private body = new THREE.Group();
  private fans: THREE.Mesh[] = [];
  private noseLeg = new THREE.Group();
  private mains: THREE.Group[] = [];
  private ratG = new THREE.Group();
  constructor() {
    const skin = lam("jetSkin", () => ({ map: skinTex() })), nose = lam("jetNose", () => ({ map: noseTex() }));
    const wing = lam("jetWing", () => ({ map: wingTex(), side: THREE.DoubleSide })), tail = lam("jetTail", () => ({ map: tailTex(), side: THREE.DoubleSide }));
    const grey = lam("jetGrey", () => ({ color: "#aeb4bd" })), white = lam("jetWhite", () => ({ color: "#f2f2ee" })), dark = lam("jetDark", () => ({ color: "#2b2f36" }));
    const rub = lam("tyre", () => ({ color: "#26262a" })), steel = lam("gearSteel", () => ({ color: "#9aa0a8" }));
    const b = new Batch();
    const L = JET_LEN, Rr = JET_R;
    // fuselage barrel along x (u along, v around); nose cone and tail cone
    const barrel = new THREE.CylinderGeometry(Rr, Rr, L * 0.72, 40, 1, true).rotateZ(-Math.PI / 2).translate(L * 0.02, 0, 0);
    const uvA = barrel.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uvA.count; i++) { const u = uvA.getX(i), v = uvA.getY(i); uvA.setXY(i, v, u); }
    b.add(barrel, skin);
    const noseC = new THREE.SphereGeometry(Rr, 40, 16, 0, TAU, 0, Math.PI / 2).rotateZ(-Math.PI / 2).scale(2.4, 1, 1).translate(L * 0.38, 0, 0);
    b.add(noseC, nose);
    const tailC = new THREE.CylinderGeometry(0.55, Rr, L * 0.24, 40, 1, true).rotateZ(Math.PI / 2).translate(-L * 0.46, 0, 0);
    b.add(tailC, white);
    // wings (low, swept), each side; wing-to-body fairing
    for (const s of [-1, 1]) {
      const w = slab(3.2, -4.4, -10.5, -12.2, WING - Rr, 0.9, 0.25);
      if (s < 0) w.scale(1, 1, -1);
      w.rotateX(-s * 0.06).translate(0, -1.4, s * Rr * 0.9);
      b.add(w, wing);
      // engines under the wings at 30 % span
      const ez = s * 8.0;
      b.add(new THREE.CylinderGeometry(1.45, 1.2, 5.2, 28, 1, false).rotateZ(-Math.PI / 2).translate(1.6, -2.9, ez), white);
      b.add(new THREE.CylinderGeometry(1.48, 1.48, 0.5, 28, 1, true).rotateZ(-Math.PI / 2).translate(4.2, -2.9, ez), grey);
      b.add(new THREE.CylinderGeometry(0.75, 0.4, 1.4, 20).rotateZ(-Math.PI / 2).translate(-1.6, -2.9, ez), dark);
      b.add(boxGeo(V(-0.6, -2.0, ez - 0.25), V(3.2, -1.2, ez + 0.25)), grey);   // pylon
      // horizontal stabilisers
      const hs = slab(-17.6, -22.0, -23.4, -24.6, 8.6, 0.5, 0.18);
      if (s < 0) hs.scale(1, 1, -1);
      hs.rotateX(-s * 0.12).translate(0, 0.9, s * 0.6);
      b.add(hs, wing);
    }
    b.add(new THREE.SphereGeometry(1, 24, 10).scale(9, 1.3, 3.0).translate(-1.0, -1.9, 0), grey); // belly fairing
    // the fin
    const fin = slab(-16.8, -22.6, -21.4, -24.4, 10.5, 0.6, 0.22);
    fin.rotateX(-Math.PI / 2).translate(0, Rr * 0.75, 0);
    b.add(fin, tail);
    b.build(this.body);
    this.body.traverse((o) => { (o as THREE.Mesh).castShadow = true; (o as THREE.Mesh).receiveShadow = true; });
    // fan discs (spin when the engine runs)
    for (const s of [-1, 1]) {
      const fan = new THREE.Mesh(new THREE.CircleGeometry(1.3, 32).rotateY(Math.PI / 2), lam("jetFan", () => ({ map: fanTex() })));
      fan.position.set(4.35, -2.9, s * 8.0);
      this.fans.push(fan); this.body.add(fan);
    }
    // landing gear: nose leg (folds backward about its top) + two main bogies
    const nb = new Batch();
    nb.add(new THREE.CylinderGeometry(0.16, 0.16, 2.6, 10).translate(0, -1.3, 0), steel);
    for (const z of [-0.35, 0.35]) nb.add(new THREE.CylinderGeometry(0.55, 0.55, 0.36, 16).rotateX(Math.PI / 2).translate(0, -2.6, z), rub);
    nb.build(this.noseLeg);
    this.noseLeg.position.set(L * 0.36, -Rr * 0.8, 0);
    this.body.add(this.noseLeg);
    for (const s of [-1, 1]) {
      const g = new THREE.Group(), mb = new Batch();
      mb.add(new THREE.CylinderGeometry(0.24, 0.24, 2.9, 10).translate(0, -1.45, 0), steel);
      mb.add(boxGeo(V(-1.4, -3.0, -0.15), V(1.4, -2.75, 0.15)), steel);
      for (const x of [-1.0, 1.0]) for (const z of [-0.55, 0.55]) mb.add(new THREE.CylinderGeometry(0.62, 0.62, 0.4, 16).rotateX(Math.PI / 2).translate(x, -3.0, z), rub);
      mb.build(g);
      g.position.set(-1.6, -Rr * 0.6, s * 4.6);
      this.mains.push(g); this.body.add(g);
    }
    // ram-air turbine: a little propeller that drops out of the belly when both engines stop
    const rb = new Batch();
    rb.add(new THREE.CylinderGeometry(0.08, 0.08, 1.2, 8).translate(0, -0.6, 0), steel);
    rb.add(boxGeo(V(-0.05, -1.25, -0.6), V(0.05, -1.1, 0.6)), dark);
    rb.build(this.ratG);
    this.ratG.position.set(2.0, -Rr * 0.85, 2.0);
    this.body.add(this.ratG);
    this.group.add(this.body);
    this.group.visible = false;
  }
  /** t: seconds (fan spin) */
  update(p: JetPose, t: number) {
    this.group.visible = p.show;
    if (!p.show) return;
    this.group.position.set(p.pos[0], p.pos[1], p.pos[2]);
    this.group.rotation.set(0, 0, 0);
    this.group.rotateY(p.yaw); this.group.rotateZ(p.pitch); this.group.rotateX(p.roll);
    // fans: spin angle quantised (cards stay cached); a stopped fan windmills slowly
    this.fans[0].rotation.x = (t * (p.fanL > 0.5 ? 9 : 0.6)) % TAU;
    this.fans[1].rotation.x = (t * (p.fanR > 0.5 ? 9 : 0.6) + 1) % TAU;
    const gd = Math.max(0, Math.min(1, p.gear));
    for (const g of this.mains) { g.visible = gd > 0.02; g.rotation.z = (1 - gd) * 1.4; }
    this.noseLeg.visible = gd > 0.02;
    this.noseLeg.rotation.z = (1 - gd) * -1.4 + p.noseCol * 1.35;  // folds back into the bay when collapsed
    this.ratG.visible = p.rat > 0.02;
    this.ratG.scale.setScalar(Math.max(0.01, p.rat));
  }
  /** the belly height above the ground at gear down (so the story can place the jet on the runway) */
  static readonly GEAR_H = JET_R * 0.6 + 3.0 + 0.62;
}
