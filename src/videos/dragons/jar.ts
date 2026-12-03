// Zhang Heng's seismoscope, our own cartoon model: a big bronze wine-jar shape (about 2.7 m to the knob) on an
// octagonal stone plinth, a domed lid, eight dragons curling down from the shoulder, each holding a bronze ball in its
// jaws, and eight squat toads on the plinth below with their mouths open to the sky. Local frame: foot centre at the
// origin, up = +y, dragon k looks out along story.ts dirOf(k). JarPose moves it as a whole (position, tilt) and poses
// the parts: each ball from jaw (0) to toad (1), the little shake, the unveiling cloth, the plinth, the bright replica
// bronze, and on the buried jar the ball that rolls out into the grass.
import * as THREE from "three";
import { Batch, V, lam } from "./build";
import { ctex } from "./paint";
import { D0, JarPose, BALL_R, MOUTH_Y, TOAD_Y, PLINTH_H, dirOf } from "./story";

const TAU = Math.PI * 2;
/** a tapered rod between two points */
const rod = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number) => {
  const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, d.length(), 12);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  return g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
};

// ---------------- textures ----------------
/** the jar's skin (lathe uv: u around, v up the profile): bands of cloud scrolls and a key fret, mottled patina */
const skinTex = (key: string, base: string, dark: string, patina: string) => ctex(key, 2048, 1024, (g, r) => {
  const W = 2048, H = 1024;
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  // mottle
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,230,170,0.10)" : "rgba(70,40,20,0.10)"; const s = 6 + r() * 26; g.fillRect(r() * W, r() * H, s, s * 0.6); }
  // verdigris patches (old bronze), mostly low down and in the hollows
  for (let i = 0; i < 70; i++) { g.fillStyle = patina; g.globalAlpha = 0.18 + r() * 0.2; g.beginPath(); g.ellipse(r() * W, H * (0.55 + r() * 0.45), 20 + r() * 60, 8 + r() * 20, 0, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
  // raised bands (v from the bottom: canvas y = H at the foot)
  const band = (y0: number, y1: number) => {
    g.fillStyle = dark; g.fillRect(0, y0 - 6, W, 6); g.fillRect(0, y1, W, 6);
    g.strokeStyle = dark; g.lineWidth = 7;
    for (let x = 0; x < W; x += 64) { // key fret
      const m = (y0 + y1) / 2, h = (y1 - y0) * 0.32;
      g.beginPath(); g.moveTo(x + 6, m + h); g.lineTo(x + 6, m - h); g.lineTo(x + 46, m - h); g.lineTo(x + 46, m + h * 0.2); g.lineTo(x + 24, m + h * 0.2); g.lineTo(x + 24, m - h * 0.3); g.stroke();
    }
  };
  band(H * 0.18, H * 0.25);
  band(H * 0.66, H * 0.72);
  // cloud scrolls in the middle field
  g.strokeStyle = dark; g.lineWidth = 9; g.lineCap = "round";
  for (let x = 0; x < W; x += 128) for (const [dy, s] of [[0.42, 1], [0.5, -1]] as const) {
    const cx = x + (s > 0 ? 40 : 100), cy = H * (1 - dy);
    g.beginPath(); for (let k = 0; k <= 40; k++) { const a = (k / 40) * TAU * 1.4, rr = 34 * (1 - k / 48); g.lineTo(cx + s * rr * Math.cos(a), cy + rr * Math.sin(a)); } g.stroke();
  }
});
const scaleTex = (key: string, base: string, dark: string) => ctex(key, 512, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = dark; g.lineWidth = 5;
  for (let y = 0; y < 256 + 20; y += 22) for (let x = (y / 22) % 2 ? 0 : 16; x < 512 + 32; x += 32) { g.beginPath(); g.arc(x, y, 15, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); }
});
const plinthTex = () => ctex("plinthStone", 512, 256, (g, r) => {
  g.fillStyle = "#c9bea8"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 400; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.12)" : "rgba(60,50,40,0.12)"; g.fillRect(r() * 512, r() * 256, 4, 3); }
  g.fillStyle = "#8f8574"; g.fillRect(0, 0, 512, 10); g.fillRect(0, 246, 512, 10);
  for (let x = 0; x < 512; x += 128) g.fillRect(x, 0, 6, 256);
});
const clothTex = () => ctex("redCloth", 512, 512, (g) => {
  g.fillStyle = "#c0353a"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#8f2229"; g.lineWidth = 10; for (let x = 20; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 18, 256, x, 512); g.stroke(); }
  g.fillStyle = "#e8c45a"; g.fillRect(0, 470, 512, 24);
});

// ---------------- geometry ----------------
/** profile (radius, height) of the vessel, foot to lid knob */
const PROFILE: [number, number][] = [
  [0.0, 0.0], [0.62, 0.0], [0.72, 0.06], [0.64, 0.16], [0.7, 0.32], [0.86, 0.62], [0.98, 1.0], [1.02, 1.32], [0.98, 1.6],
  [0.88, 1.86], [0.76, 2.04], [0.74, 2.1], [0.82, 2.16], [0.8, 2.22], [0.68, 2.38], [0.48, 2.52], [0.24, 2.6], [0.0, 2.62],
];
/** jar surface radius at height y (for seating the dragon bodies on it) */
const rAt = (y: number) => {
  for (let i = 1; i < PROFILE.length; i++) {
    const [r0, y0] = PROFILE[i - 1], [r1, y1] = PROFILE[i];
    if (y >= y0 && y <= y1 && y1 > y0) return r0 + ((y - y0) / (y1 - y0)) * (r1 - r0);
  }
  return 0.8;
};

export class Jar {
  group = new THREE.Group();          // world placement + tilt
  private body = new THREE.Group();    // shakes
  private balls: THREE.Mesh[] = [];
  private plinth: THREE.Mesh[] = [];
  private cloth: THREE.Mesh;
  outBall: THREE.Mesh;
  constructor(replica = false) {
    const tag = replica ? "R" : "O";
    const base = replica ? "#d9a452" : "#bb8a3c", dark = replica ? "#8a5a26" : "#5a3a16", patina = replica ? "#d9a860" : "#5f9e8a";
    const skin = lam("jarSkin" + tag, () => ({ map: skinTex("jarSkin" + tag, base, dark, patina) }));
    const scales = lam("dragonScale" + tag, () => ({ map: scaleTex("dragonScale" + tag, base, dark) }));
    const bronze = lam("bronze" + tag, () => ({ color: base }));
    const bronzeD = lam("bronzeD" + tag, () => ({ color: dark }));
    const mouth = lam("toadMouth", () => ({ color: "#2a1a14" }));
    const ballM = lam("ball" + tag, () => ({ color: replica ? "#ffe07a" : "#f2c24e" }));
    const dragonM = lam("dragon" + tag, () => ({ color: replica ? "#e6b866" : "#cf9e48" }));
    const b = new Batch();
    // vessel (lathe) + knob
    const lathe = new THREE.LatheGeometry(PROFILE.map(([r, y]) => new THREE.Vector2(r, y)), 64);
    b.add(lathe, skin);
    b.add(new THREE.SphereGeometry(0.16, 20, 12).scale(1, 0.8, 1).translate(0, 2.7, 0), bronze);
    b.add(new THREE.CylinderGeometry(0.08, 0.12, 0.1, 16).translate(0, 2.62, 0), bronzeD);
    // lid rim ring
    b.add(new THREE.TorusGeometry(0.81, 0.035, 8, 64).rotateX(Math.PI / 2).translate(0, 2.18, 0), bronzeD);
    for (let k = 0; k < 8; k++) {
      const d = dirOf(k), ang = Math.atan2(d[0], d[2]);
      const m = new THREE.Matrix4().makeRotationY(ang); // local +z -> dirOf(k)
      // dragon body: an S-curve tube from the lid shoulder down the jar to the head
      const pts = [V(0, 2.3, 0.45), V(0, 2.25, rAt(2.1) + 0.06), V(0.08, 2.05, rAt(2.0) + 0.1), V(-0.06, 1.95, rAt(1.92) + 0.14), V(0, 1.9, 1.1)];
      const curve = new THREE.CatmullRomCurve3(pts);
      const tube = new THREE.TubeGeometry(curve, 24, 0.075, 10, false);
      b.add(tube, scales, m);
      // tail curl on the lid
      b.add(new THREE.TorusGeometry(0.09, 0.035, 8, 16, Math.PI * 1.4).rotateY(Math.PI / 2).translate(0, 2.36, 0.36), dragonM, m);
      // head: skull, long upper snout reaching over the ball, a lower jaw under it, horns, eyes, whiskers
      b.add(new THREE.SphereGeometry(0.15, 18, 12).scale(0.95, 0.85, 1.05).translate(0, 1.86, 1.16), dragonM, m);
      b.add(rod(V(0, 1.95, 1.2), V(0, 1.86, 1.47), 0.1, 0.055), dragonM, m);
      b.add(new THREE.SphereGeometry(0.056, 12, 8).translate(0, 1.86, 1.47), dragonM, m);
      b.add(rod(V(0, 1.74, 1.18), V(0, 1.585, 1.43), 0.06, 0.035), dragonM, m);
      b.add(new THREE.SphereGeometry(0.036, 10, 8).translate(0, 1.585, 1.43), dragonM, m);
      for (const s of [-1, 1]) {
        b.add(new THREE.ConeGeometry(0.035, 0.22, 8).rotateX(-0.7).rotateZ(s * 0.45).translate(s * 0.08, 2.02, 1.08), bronzeD, m); // horns
        b.add(new THREE.SphereGeometry(0.042, 10, 8).translate(s * 0.095, 1.92, 1.25), bronzeD, m);                                  // eyes
        b.add(rod(V(s * 0.05, 1.86, 1.36), V(s * 0.2, 1.74, 1.3), 0.016, 0.01), bronzeD, m);                                       // whiskers
      }
      // toad on the plinth below: squat body, head toward the jar raised, wide open mouth to the sky
      const tz = BALL_R + 0.16;
      b.add(new THREE.SphereGeometry(0.26, 18, 12).scale(1.0, 0.62, 1.15).translate(0, 0.16, tz + 0.06), bronze, m);
      b.add(new THREE.SphereGeometry(0.17, 16, 12).scale(1.1, 0.75, 0.9).translate(0, 0.27, BALL_R + 0.02), bronze, m);
      b.add(new THREE.CylinderGeometry(0.105, 0.09, 0.08, 16).translate(0, TOAD_Y - 0.03, BALL_R), bronzeD, m);  // lip ring
      b.add(new THREE.CircleGeometry(0.085, 16).rotateX(-Math.PI / 2).translate(0, TOAD_Y + 0.012, BALL_R), mouth, m); // the open mouth
      for (const s of [-1, 1]) {
        b.add(new THREE.SphereGeometry(0.06, 10, 8).translate(s * 0.12, 0.38, BALL_R + 0.1), bronzeD, m);       // eyes
        b.add(new THREE.SphereGeometry(0.09, 10, 8).scale(1, 0.55, 1.4).translate(s * 0.24, 0.06, tz + 0.2), bronze, m);  // back legs
        b.add(new THREE.SphereGeometry(0.06, 10, 8).scale(1, 0.6, 1.3).translate(s * 0.2, 0.05, BALL_R - 0.05), bronze, m); // front feet
      }
    }
    b.build(this.body);
    this.body.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.castShadow = true; mm.receiveShadow = true; } });
    // the balls (posed per frame)
    for (let k = 0; k < 8; k++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.08, 18, 12), ballM);
      s.castShadow = true; this.balls.push(s); this.body.add(s);
    }
    this.outBall = new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 12), lam("ballOut", () => ({ color: "#ffe9a0" })));
    this.outBall.castShadow = true; this.outBall.visible = false; // added to the world by the owner
    // octagonal plinth (two steps)
    const pm = lam("plinthStone", () => ({ map: plinthTex() }));
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.35, PLINTH_H * 0.55, 8).rotateY(Math.PI / 8).translate(0, -PLINTH_H * 0.725, 0), pm);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.05, PLINTH_H * 0.45, 8).rotateY(Math.PI / 8).translate(0, -PLINTH_H * 0.225, 0), pm);
    for (const p of [p1, p2]) { p.castShadow = true; p.receiveShadow = true; this.plinth.push(p); this.group.add(p); }
    // the unveiling cloth: a draped cone over the whole jar
    this.cloth = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.75, 2.95, 24, 3, false).translate(0, 1.47, 0), lam("redCloth", () => ({ map: clothTex() })));
    this.cloth.castShadow = true; this.cloth.visible = false; this.group.add(this.cloth);
    this.group.add(this.body);
    this.group.visible = false;
  }
  update(p: JarPose) {
    this.group.visible = p.show;
    if (!p.show) return;
    this.group.position.set(...p.pos);
    this.group.rotation.set(p.tilt, 0, 0);
    this.body.rotation.set(0.012 * p.wob, 0, 0.018 * p.wob);
    this.body.position.set(0.02 * p.wob, 0, 0);
    for (let k = 0; k < 8; k++) {
      const d = dirOf(k), u = p.drop[k];
      this.balls[k].position.set(d[0] * BALL_R, MOUTH_Y + (TOAD_Y + 0.02 - MOUTH_Y) * u, d[2] * BALL_R);
    }
    for (const m of this.plinth) m.visible = p.plinth;
    this.body.visible = !p.empty;
    this.cloth.visible = p.cloth > 0.001;
    if (this.cloth.visible) { this.cloth.position.y = 3.4 * (1 - p.cloth) ** 1.5; this.cloth.scale.set(1, Math.max(0.05, p.cloth ** 0.5), 1); }
    // buried jar: the facing dragon's ball falls out of its jaw onto the ground and rests there (outBall lives in world space)
    this.outBall.visible = p.ballOut > 0;
    this.balls[1].visible = !(p.ballOut > 0);
    if (p.ballOut > 0) {
      const d = dirOf(1);
      const m = new THREE.Vector3(d[0] * BALL_R, MOUTH_Y, d[2] * BALL_R).applyEuler(this.group.rotation).add(this.group.position);
      const gy = D0 + 0.07, u = p.ballOut;
      this.outBall.position.set(m.x + 0.2 * u, m.y + (gy - m.y) * u, m.z + 0.3 * u);
    }
  }
}
