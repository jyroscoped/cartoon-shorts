// The things that move in "He Flew a Lawn Chair to 16,000 Feet": the garden chair with its forty-two balloons (posed by
// story.ts rigAt), the rope to the Jeep, the helium scale, the beach ball in the pool, the falling pellet gun, the
// airliner, the police lights and the clouds the chair climbs past. update(p) is a pure function of shot id + frame.
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "../../engine/build";
import { ctex, rng, cloudHD } from "../../engine/paint";
import { LOOK } from "../../engine/lights";
import { NOINK } from "../../engine/ink";
import { W, SHOTS, YARD, JEEP, SCALE, POOL, SKY, STREET, HANG, rigAt, chairPos, Rig, PropPose, V3, smooth, easeOut, clamp01 } from "./story";
import { Jet } from "./jet";

const TAU = Math.PI * 2, UP = V(0, 1, 0);
const col = (key: string, c: string, ds = false) => lam(key, () => ({ color: c, side: ds ? THREE.DoubleSide : THREE.FrontSide }));
const IN = (o: V3, d: V3): V3 => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];

// ---------------- builders ----------------
export const rod = (b: Batch, p0: V3, p1: V3, r: number, mat: THREE.Material, m?: THREE.Matrix4, n = 8) => {
  const a = V(...p0), d = V(...p1).sub(a), len = d.length();
  b.add(new THREE.CylinderGeometry(r, r, len, n, 1).translate(0, len / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())).translate(a.x, a.y, a.z), mat, m);
};
export const tubeM = (b: Batch, pts: V3[], r: number, mat: THREE.Material, m?: THREE.Matrix4) =>
  b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => V(...q))), pts.length * 4, r, 8, false), mat, m);

export const SEAT_Y = 0.45;
/** the garden chair: an aluminium tube frame with woven green-and-white webbing (feet at y = 0, facing +z) */
export const chairGeo = (b: Batch, m?: THREE.Matrix4) => {
  const al = col("chairAlu", "#c9ced6"), g = col("webG", "#3f9a6a"), w = col("webW", "#f6f1e2"), X = 0.33;
  for (const s of [-1, 1]) {
    const x = s * X;
    tubeM(b, [[x, 0.02, 0.3], [x, 0.3, 0.25], [x, 0.62, 0.2], [x, 0.68, 0.1], [x, 0.68, -0.18]], 0.02, al, m); // front leg + arm rest
    rod(b, [x, 0.02, -0.32], [x, 0.66, -0.12], 0.02, al, m); rod(b, [x, 0.02, 0.3], [x, 0.02, -0.32], 0.02, al, m);
    rod(b, [x * 0.92, SEAT_Y - 0.03, -0.2], [x * 0.92, 1.12, -0.4], 0.02, al, m); rod(b, [x, SEAT_Y - 0.03, 0.24], [x, SEAT_Y - 0.03, -0.22], 0.02, al, m);
    b.add(boxGeo(V(x - 0.035, 0.69, -0.18), V(x + 0.035, 0.725, 0.14)), w, m);
  }
  rod(b, [-X * 0.92, 1.12, -0.4], [X * 0.92, 1.12, -0.4], 0.02, al, m); rod(b, [-X, SEAT_Y - 0.03, 0.24], [X, SEAT_Y - 0.03, 0.24], 0.02, al, m);
  for (let k = 0; k < 5; k++) { const z = -0.2 + k * 0.095; b.add(boxGeo(V(-X, SEAT_Y - 0.03, z), V(X, SEAT_Y - 0.008, z + 0.075)), k % 2 ? w : g, m); }
  for (let k = 0; k < 5; k++) { const x = -0.27 + k * 0.115; b.add(boxGeo(V(x, SEAT_Y - 0.008, -0.2), V(x + 0.075, SEAT_Y + 0.006, 0.24)), k % 2 ? g : w, m); }
  const back = new THREE.Matrix4().makeRotationX(-0.28).setPosition(0, SEAT_Y, -0.22), bm = m ? m.clone().multiply(back) : back;
  for (let k = 0; k < 6; k++) { const y = 0.06 + k * 0.105; b.add(boxGeo(V(-X * 0.92, y, -0.012), V(X * 0.92, y + 0.08, 0.01)), k % 2 ? w : g, bm); }
  for (let k = 0; k < 5; k++) { const x = -0.26 + k * 0.11; b.add(boxGeo(V(x, 0.05, -0.02), V(x + 0.075, 0.68, 0.02)), k % 2 ? g : w, bm); }
};

// ---------------- the balloon cluster ----------------
export const NB = 42;
/** balloon centres above the chair, pushed apart; the last ones are low and in front (they get shot first) */
export const BALLOONS: { p: V3; r: number }[] = (() => {
  const r = rng(4242), out = Array.from({ length: NB }, (_, i) => ({ p: [(r() - 0.5) * 5, 4.4 + (i / NB) * 8.4, (r() - 0.5) * 5] as V3, r: 0.86 + 0.14 * r() }));
  for (let it = 0; it < 260; it++) {
    for (let i = 0; i < NB; i++) for (let j = i + 1; j < NB; j++) {
      const a = out[i], b = out[j], d: V3 = [b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]], L = Math.hypot(...d) || 1e-3, need = (a.r + b.r) * 0.97;
      if (L < need) for (let k = 0; k < 3; k++) { const s = (d[k] / L) * (need - L) * 0.5; a.p[k] -= s; b.p[k] += s; }
    }
    for (const a of out) { a.p[0] *= 0.988; a.p[2] *= 0.988; a.p[1] += (8.6 - a.p[1]) * 0.004; if (a.p[1] < 4.3) a.p[1] = 4.3; }
  }
  return out.sort((a, b) => (a.p[2] - 0.75 * a.p[1]) - (b.p[2] - 0.75 * b.p[1]));
})();
/** world position of balloon i of a rig */
export const balloonAt = (r: Rig, i: number): V3 => {
  const [x, y, z] = BALLOONS[i].p, c = chairPos(r), s = Math.sin(r.sway), k = Math.cos(r.sway);
  return [c[0] + x * k - y * s, c[1] + x * s + y * k, c[2] + z];
};
const KNOTS: V3[] = [[-0.62, 3.0, -0.05], [0.62, 3.0, -0.05]];
/** string of balloon i: from its neck down to its knot, bent around every balloon in its way */
const stringPath = (i: number): V3[] => {
  const B = BALLOONS[i], N = 22, a: V3 = [B.p[0], B.p[1] - B.r * 1.1 - 0.08, B.p[2]], b = KNOTS[B.p[0] < 0 ? 0 : 1];
  const P = Array.from({ length: N + 1 }, (_, k) => a.map((v, c) => v + (b[c] - v) * (k / N)) as V3);
  for (let it = 0; it < 160; it++) {
    for (let k = 1; k < N; k++) for (let c = 0; c < 3; c++) P[k][c] += 0.5 * ((P[k - 1][c] + P[k + 1][c]) / 2 - P[k][c]);
    for (let k = 1; k < N; k++) for (const o of BALLOONS) { const d = [0, 1, 2].map((c) => P[k][c] - o.p[c]), L = Math.hypot(...d) || 1e-3, R = o.r * 1.1 + 0.07; if (L < R) for (let c = 0; c < 3; c++) P[k][c] = o.p[c] + (d[c] / L) * R; }
  }
  return P;
};
const BCOL = ["#f6ecd6", "#f6ecd6", "#e8654e", "#f6ecd6", "#f2c04a", "#f6ecd6", "#6fb8c4"];
const latex = (c: string) => lam("latex" + c, () => ({ color: c }));
const balloonGeo = (r: number) => {
  const b = new THREE.SphereGeometry(r, 44, 30); const p = b.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / r; if (y < 0) { const k = 1 - 0.16 * y * y; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, y * r * 1.1); } }
  b.computeVertexNormals();
  const n = b.attributes.normal; // weld the normals along the uv seam (else a hard line in the shading)
  for (let j = 0; j <= 30; j++) { const a = j * 45, z = a + 44, v = V(n.getX(a) + n.getX(z), n.getY(a) + n.getY(z), n.getZ(a) + n.getZ(z)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(z, v.x, v.y, v.z); }
  return b;
};
const beachTex = () => ctex("beachGores", 512, 256, (g) => {
  const c = ["#e8453c", "#fdf8ec", "#f5c23c", "#fdf8ec", "#3a8fd0", "#fdf8ec"];
  for (let k = 0; k < 6; k++) { g.fillStyle = c[k]; g.fillRect((k * 512) / 6, 0, 512 / 6 + 1, 256); }
  g.fillStyle = "#fdf8ec"; g.fillRect(0, 0, 512, 20); g.fillRect(0, 236, 512, 20);
});
const beachM = () => lam("beachBall", () => ({ map: beachTex() }));

/** a polyline of unit cylinders, re-posed every frame (ropes) */
class Line {
  group = new THREE.Group(); private segs: THREE.Mesh[] = [];
  constructor(n: number, r: number, mat: THREE.Material) {
    const g = new THREE.CylinderGeometry(r, r, 1, 8, 1).translate(0, 0.5, 0);
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(g, mat); m.castShadow = true; this.segs.push(m); this.group.add(m); }
  }
  set(pts: V3[]) {
    this.segs.forEach((m, i) => {
      m.visible = i + 1 < pts.length; if (!m.visible) return;
      const a = V(...pts[i]), d = V(...pts[i + 1]).sub(a), L = d.length() || 1e-4;
      m.position.copy(a); m.quaternion.setFromUnitVectors(UP, d.divideScalar(L)); m.scale.set(1, L * 1.02, 1);
    });
  }
}
/** from a to b with a sag (m) at the middle, n segments */
const sagLine = (a: V3, b: V3, sag: number, n: number, wob = 0, t = 0): V3[] =>
  Array.from({ length: n + 1 }, (_, i) => { const u = i / n, e = Math.sin(Math.PI * u); return [a[0] + (b[0] - a[0]) * u + wob * e * Math.sin(u * 9 + t), a[1] + (b[1] - a[1]) * u - sag * e, a[2] + (b[2] - a[2]) * u + wob * e * Math.cos(u * 7 + t)]; });

const build = (f: (b: Batch) => void, shadow = true) => {
  const b = new Batch(), g = new THREE.Group(); f(b); b.build(g, shadow);
  return g;
};
/** the pellet gun (muzzle toward +x), about 0.35 m */
export const gunGeo = (b: Batch) => {
  const d = col("gunDark", "#3a3d4a"), w = col("gunWood", "#8a5a3a");
  b.add(boxGeo(V(-0.1, -0.03, -0.025), V(0.14, 0.05, 0.025)), d); rod(b, [0.1, 0.025, 0], [0.3, 0.025, 0], 0.016, d);
  b.add(new THREE.BoxGeometry(0.07, 0.17, 0.045).rotateZ(-0.25).translate(-0.085, -0.1, 0), w); b.add(new THREE.TorusGeometry(0.035, 0.008, 6, 14).translate(0.0, -0.055, 0), d);
};

const deckTex = () => ctex("cloudDeck", 1024, 1024, (g, r) => {
  g.clearRect(0, 0, 1024, 1024);
  for (let i = 0; i < 46; i++) {
    const x = r() * 1024, y = r() * 1024, n = 6 + Math.floor(r() * 6);
    for (const [dy, c] of [[10, "rgba(190,206,232,0.9)"], [0, "rgba(252,253,255,0.96)"]] as const) for (let k = 0; k < n; k++) {
      const a = k * 2.4 + i, R = 18 + ((k * 37 + i * 13) % 34), px = x + Math.cos(a) * 46 * Math.sqrt(k / n), py = y + Math.sin(a) * 34 * Math.sqrt(k / n) + dy;
      for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) { if (px + ox < -60 || px + ox > 1084 || py + oy < -60 || py + oy > 1084) continue; g.fillStyle = c; g.beginPath(); g.arc(px + ox, py + oy, R, 0, TAU); g.fill(); }
    }
  }
});

export class Hero {
  group = new THREE.Group();
  private chair: THREE.Group; private lines: THREE.Group; private balls: { g: THREE.Group; m: THREE.Mesh; mat: THREE.Material; str: THREE.Object3D }[] = [];
  private spare: THREE.Group; private single: THREE.Group; private tank: THREE.Group;
  private rope = new Line(14, 0.022, col("ropeTan", "#d8b070")); private stub = new Line(6, 0.022, col("ropeTan", "#d8b070"));
  private strands: Line[] = [0, 1, 2].map(() => new Line(3, 0.008, col("ropeTan", "#d8b070")));
  private scaleG: THREE.Group; private beam: THREE.Group; private pans: THREE.Group[] = []; private whyB: THREE.Group;
  private ball: THREE.Mesh; private gun: THREE.Group; private jet = new Jet();
  private lampR: THREE.Mesh; private lampB: THREE.Mesh;
  private clouds: { m: THREE.Mesh; x: number; z: number; d: number; h: number }[] = []; private deck: THREE.Mesh;
  private cday = [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)); private cgold = [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud));
  constructor() {
    const G = this.group;
    this.chair = build((b) => { chairGeo(b); // two gallon jugs of water tied to the sides as ballast
      for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(0.085, 0.085, 0.2, 14).translate(s * 0.44, 0.2, -0.02), col("jug", "#a9d4e8")); b.add(new THREE.CylinderGeometry(0.03, 0.05, 0.06, 10).translate(s * 0.44, 0.33, -0.02), col("jugCap", "#3a7ac0")); rod(b, [s * 0.44, 0.35, -0.02], [s * 0.36, 0.68, -0.02], 0.008, col("ropeTan", "#d8b070")); }
    });
    this.spare = build((b) => chairGeo(b));
    this.lines = build((b) => { const c = col("ropeTan", "#d8b070"); for (const [k, s] of [[0, -1], [1, 1]] as const) for (const z of [0.12, -0.16]) rod(b, [s * 0.34, 0.68, z], KNOTS[k], 0.012, c); for (const k of KNOTS) b.add(new THREE.SphereGeometry(0.05, 10, 8).translate(...k), c); });
    G.add(this.chair, this.spare, this.lines);
    const geo = [0.86, 0.93, 1.0].map(balloonGeo);
    const strM = col("string", "#efe3c8");
    BALLOONS.forEach((B, i) => {
      const g = new THREE.Group(), gi = B.r < 0.9 ? 0 : B.r < 0.96 ? 1 : 2, mat = latex(BCOL[(i * 5 + 2) % 7]), m = new THREE.Mesh(geo[gi], mat);
      m.castShadow = true; m.receiveShadow = false; m.rotation.set(0.4 * Math.sin(i), i * 1.3, 0.3 * Math.cos(i * 2));
      const neck = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 10).translate(0, -B.r * 1.1 - 0.02, 0), mat);
      g.add(m, neck); g.position.set(...B.p);
      const str = build((bb) => { const pts = stringPath(i), len = pts.reduce((L, q, k) => L + (k ? Math.hypot(q[0] - pts[k - 1][0], q[1] - pts[k - 1][1], q[2] - pts[k - 1][2]) : 0), 0), e = pts[pts.length - 1]; if (len > 1.05 * Math.hypot(pts[0][0] - e[0], pts[0][1] - e[1], pts[0][2] - e[2])) return; /* squeezed between too many balloons: it runs inside the bunch */ for (let k = 1; k < pts.length; k++) rod(bb, pts[k - 1], pts[k], 0.008, strM, undefined, 5); });
      this.lines.add(str); G.add(g);
      this.balls.push({ g, m, mat, str });
    });
    // one balloon on its own, next to a helium bottle
    this.single = new THREE.Group(); { const m = new THREE.Mesh(balloonGeo(1), latex("#e8654e")); m.castShadow = true; const n = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 10).translate(0, -1.12, 0), latex("#e8654e")); this.single.add(m, n); }
    this.tank = build((b) => { const c = col("tankG", "#4f9a86"); b.add(new THREE.CylinderGeometry(0.16, 0.16, 1.05, 18).translate(0, 0.53, 0), c); b.add(new THREE.SphereGeometry(0.16, 18, 8, 0, TAU, 0, Math.PI / 2).translate(0, 1.05, 0), c); b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.16, 10).translate(0, 1.26, 0), col("brassK", "#d9a441")); b.add(new THREE.TorusGeometry(0.07, 0.016, 8, 16).rotateX(Math.PI / 2).translate(0, 1.36, 0), col("tankRed", "#d8584a")); });
    G.add(this.single, this.tank, this.rope.group, this.stub.group, ...this.strands.map((s) => s.group));
    // ---- the balance: helium on one side, the same size of plain air on the other ----
    this.scaleG = build((b) => { const w = col("scaleWood", "#9a6a44"), br = col("brassK", "#d9a441"); b.add(new THREE.CylinderGeometry(0.55, 0.7, 0.14, 28).translate(0, 0.07, 0), w); rod(b, [0, 0.1, 0], [0, 2.35, 0], 0.07, w, undefined, 14); b.add(new THREE.SphereGeometry(0.13, 16, 12).translate(0, 2.42, 0), br); });
    this.beam = build((b) => { const br = col("brassK", "#d9a441"); rod(b, [-1.25, 0, 0], [1.25, 0, 0], 0.05, br, undefined, 12); for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(0.08, 12, 8).translate(s * 1.25, 0, 0), br); });
    for (const s of [0, 1]) {
      const g = build((b) => { const br = col("brassK", "#d9a441"); b.add(new THREE.CylinderGeometry(0.42, 0.3, 0.08, 26).translate(0, -1.3, 0), br); for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.5; rod(b, [0, 0, 0], [0.4 * Math.cos(a), -1.28, 0.4 * Math.sin(a)], 0.011, br); } });
      const m = new THREE.Mesh(balloonGeo(0.42), latex(s ? "#8fc4ee" : "#e8654e")); m.position.y = -0.84; m.castShadow = true; g.add(m); this.pans.push(g); this.scaleG.add(g);
    }
    this.beam.position.y = 2.42; this.scaleG.add(this.beam); this.scaleG.position.set(...IN(YARD, SCALE)); G.add(this.scaleG);
    this.whyB = new THREE.Group(); { const m = new THREE.Mesh(balloonGeo(0.95), latex("#e8654e")); m.castShadow = true; const n = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.15, 10).translate(0, -1.06, 0), latex("#e8654e")), st = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.3, 6).translate(0, -1.75, 0), strM); this.whyB.add(m, n, st); } G.add(this.whyB);
    this.ball = new THREE.Mesh(new THREE.SphereGeometry(0.4, 30, 22), beachM()); this.ball.castShadow = true; G.add(this.ball);
    this.gun = build((b) => gunGeo(b)); this.gun.scale.setScalar(1.5); G.add(this.gun, this.jet.group);
    const lamp = (c: string) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.42), new THREE.MeshBasicMaterial({ color: new THREE.Color(c) })); G.add(m); return m; };
    this.lampR = lamp("#ff2a2a"); this.lampB = lamp("#2a5aff");
    // ---- clouds around the climbing chair ----
    const r = rng(77);
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU + r() * 0.3, d = 42 + (i % 4) * 46 + r() * 20, w = d * (0.28 + r() * 0.22);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cday[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      m.scale.set(w, w / 2, 1); m.layers.set(NOINK); m.renderOrder = -0.2; G.add(m);
      this.clouds.push({ m, x: Math.cos(a) * d, z: Math.sin(a) * d, d, h: r() });
    }
    const dt = deckTex(); dt.wrapS = dt.wrapT = THREE.RepeatWrapping; dt.repeat.set(14, 14); dt.anisotropy = 8;
    this.deck = new THREE.Mesh(new THREE.PlaneGeometry(7000, 7000).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: dt, transparent: true, depthWrite: false }));
    this.deck.layers.set(NOINK); this.deck.renderOrder = -0.3; G.add(this.deck);
  }

  update(p: PropPose) {
    const { id, f, t, cam } = p, s = SHOTS[id - 1], c = s.crowd, rig = rigAt(id, f);
    // ---- the chair under its balloons ----
    this.chair.visible = this.lines.visible = !!rig;
    for (const b of this.balls) b.g.visible = false;
    if (rig) {
      const o = chairPos(rig), q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), rig.sway), yaw = Math.atan2(cam[0] - o[0], cam[2] - o[2]);
      // the chair turns to face the lens (its sitter is a flat card), the balloons keep their own heading
      this.chair.position.set(...o); this.chair.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(UP, yaw * 0.85));
      this.lines.position.set(...o); this.lines.quaternion.copy(q);
      this.balls.forEach((b, i) => {
        const on = i < rig.n, B = balloonAt(rig, i); b.g.visible = b.str.visible = on; if (!on) return;
        b.g.position.set(B[0] + 0.03 * Math.sin(t * 1.7 + i), B[1] + 0.05 * Math.sin(t * 2.1 + i * 1.7), B[2]); b.g.quaternion.copy(q);
        b.m.material = rig.beach ? beachM() : b.mat;
        const k = rig.beach ? 1 + 0.25 * Math.sin(Math.PI * clamp01((f - W.fortytwo2 + 2 - (i % 7)) / 8)) : 1; b.g.scale.setScalar(k);
      });
      if (rig.n < 2) this.lines.visible = true;
    }
    // the same chair, empty, waiting in the garden
    this.spare.visible = c === "dream" || c === "taller" || c === "press";
    if (this.spare.visible) { this.spare.position.set(...IN(YARD, c === "press" ? [-1.15, 0, -1.5] : c === "dream" ? [1.35, 0, -2.0] : [-1.6, 0, -1.8])); this.spare.rotation.y = c === "dream" ? -0.5 : 0.55; }
    // ---- one balloon, taller than him ----
    this.single.visible = c === "taller"; this.tank.visible = c === "taller" || c === "tying";
    if (c === "taller") { const g = 0.25 + 0.75 * smooth((f - s.a - 2) / (W.taller - s.a)); this.single.scale.setScalar(g); this.single.position.set(...IN(YARD, [0.98, 1.1 * g + 0.12 + 0.03 * Math.sin(t * 3), -0.15])); this.single.rotation.z = 0.04 * Math.sin(t * 2.4); }
    this.tank.position.set(...IN(YARD, c === "taller" ? [2.0, 0, -0.9] : [-1.5, 0, 0.6]));
    // ---- the rope to the Jeep ----
    const bump: V3 = IN(YARD, [JEEP[0] - 1.94, 0.6, JEEP[2] + 0.2]), tied = c === "tying" && f >= W.tied2 - 4, snapped = c === "rope" && f >= W.snapped - 1, whole = tied || c === "plan" || (c === "rope" && !snapped);
    this.rope.group.visible = whole || snapped || c === "launch"; this.stub.group.visible = snapped || c === "launch";
    for (const l of this.strands) l.group.visible = c === "rope" && f >= W.thenrope - 2;
    if (rig && this.rope.group.visible) {
      const hang = chairPos(rig), top: V3 = [hang[0] + 0.2, hang[1] + 0.06, hang[2] - 0.1];
      if (whole) {
        const pull = c === "tying" ? 0.4 * (1 - 0.6 * smooth((f - W.jeep) / 12)) : c === "plan" ? 0.35 * (1 - smooth((f - W.float) / 34)) : 0.0;
        this.rope.set(sagLine(bump, top, pull, 14, c === "rope" ? 0.012 * Math.sin(f * 2.3) : 0, t * 3));
        const u = 0.16, at: V3 = [bump[0] + (top[0] - bump[0]) * u, bump[1] + (top[1] - bump[1]) * u, bump[2] + (top[2] - bump[2]) * u], fr = clamp01((f - W.thenrope + 2) / 12);
        this.strands.forEach((l, k) => { const a = k * 2.1 + 0.4, L = (0.1 + 0.12 * fr) * (1 + 0.2 * k); l.set(sagLine(at, [at[0] + L * Math.cos(a) * 0.9, at[1] + L * Math.sin(a), at[2] + 0.08], -0.04, 3)); });
      } else {
        // the long end is carried up and away, the short one whips back to the bumper
        const u = f - W.snapped, L = 1.9, w = c === "launch" ? 0.35 : 0.2;
        this.rope.set(Array.from({ length: 15 }, (_, i): V3 => { const k = i / 14; return [top[0] + w * k * Math.sin(k * 8 - f * 0.45) + 0.8 * (1 - smooth(u / 14)) * k, top[1] - L * k, top[2] + w * k * Math.cos(k * 6 - f * 0.4)]; }));
        const e = smooth(u / 8); this.stub.set(Array.from({ length: 7 }, (_, i): V3 => { const k = i / 6; return [bump[0] - 0.5 * k - 0.1 * Math.sin(k * 7 + u) * (1 - e), bump[1] + 0.35 * k * (1 - e) - 0.45 * e * k * (2 - k), bump[2] + 0.25 * k]; }));
        for (const l of this.strands) l.group.visible = false;
      }
    }
    // the line he climbs down on
    if (c === "police" && rig) { const o = chairPos(rig); this.rope.group.visible = true; this.rope.set(sagLine([o[0], o[1] + 0.4, o[2] + 0.3], [STREET[0] + 0.05 - 0.42 * smooth((f - W.down2) / 10), STREET[1] + 0.05, STREET[2] + 0.36 - 0.2 * smooth((f - W.down2) / 10)], 0, 14, 0.01, t * 2)); }
    // ---- helium against air; the air shoves ----
    const why1 = c === "why" && f < W.sotheair - 3, why2 = c === "why" && !why1;
    this.scaleG.visible = why1; this.whyB.visible = why2;
    if (why1) {
      const tip = 0.36 * easeOut((f - W.lighter + 6) / 18) * (1 - 0.18 * Math.sin((f - W.lighter) * 0.4) * Math.exp(-Math.max(0, f - W.lighter) / 12)) + 0.02 * Math.sin(t * 5);
      this.beam.rotation.z = -tip;
      this.pans.forEach((g, k) => { const x = (k ? 1 : -1) * 1.25; g.position.set(x * Math.cos(tip), 2.42 - x * Math.sin(tip), 0); });
    }
    if (why2) { const u = smooth((f - W.shoves + 2) / 34); this.whyB.position.set(...IN(YARD, [-5.4, 2.75 + 1.5 * u + 0.05 * Math.sin(t * 8) * (1 - u), 2.4])); this.whyB.scale.set(1 + 0.05 * Math.sin(f * 0.8) * (f >= W.shoves ? 1 : 0), 1, 1); }
    // ---- the beach ball ----
    this.ball.visible = c === "pool";
    if (c === "pool") {
      const down = smooth((f - W.ball) / (W.under - W.ball + 6)), up = (f - W.go + 2) / FPS30;
      let y = 1.3 - 0.75 * down + 0.02 * Math.sin(t * 9); if (up > 0) y = 0.55 + 6.2 * up - 4.0 * up * up;
      this.ball.position.set(...IN(YARD, [POOL[0] + 0.62, y, POOL[2] + 0.1])); this.ball.rotation.set(0.5, t * (up > 0 ? 6 : 0.6), 0.5);
    }
    // ---- the dropped gun ----
    this.gun.visible = c === "drop" && f >= W.dropped - 1;
    if (this.gun.visible && rig) { const u = (f - W.dropped + 1) / FPS30, o = chairPos(rig); this.gun.position.set(o[0] + 0.75 + 0.25 * u, o[1] + 0.95 + 0.8 * u - 5.2 * u * u, o[2] + 0.45 + 0.3 * u); this.gun.rotation.set(0.3, 0, -f * 0.32); }
    // ---- the airliner ----
    const u = f - s.a, J = (pos: V3, yaw: number, k = 1) => { this.jet.group.scale.setScalar(k); this.jet.update({ show: true, pos, yaw, pitch: 0.03, roll: 0.06 * Math.sin(t * 2), gear: 0, noseCol: 0, fanL: 1, fanR: 1, rat: 0 }, t); };
    if (c === "jet" && rig) J([SKY[0] + 62 - 2.9 * u, rig.base[1] + 13, SKY[2] - 92], Math.PI - 0.16);
    else if (c === "dream") J([-46 + 1.1 * u, 66, -150], 0.1, 0.55);
    else this.jet.group.visible = false;
    // ---- the police car's lamps ----
    const pol = c === "police" || c === "wires", flash = Math.floor(f / 5) % 2;
    this.lampR.visible = this.lampB.visible = pol && c === "police";
    if (pol) for (const [m, k] of [[this.lampR, -1], [this.lampB, 1]] as const) { m.position.set(STREET[0] + 2.35, STREET[1] + 1.71, STREET[2] - 1.0 + 0.34 * k); m.rotation.y = -0.35; (m.material as THREE.MeshBasicMaterial).color.set(k < 0 ? "#ff3a2a" : "#3a6aff").multiplyScalar((k < 0) === !!flash ? 2.6 : 0.45); }
    // ---- clouds sliding down past the climbing chair ----
    const sky = !!rig && s.crowd !== "tying" && rig.base[2] === SKY[2] + 0 && !["plan", "rope", "launch", "wires", "police"].includes(c), gold = s.light === "golden";
    for (let i = 0; i < this.clouds.length; i++) {
      const k = this.clouds[i]; k.m.visible = sky; if (!sky) continue;
      const span = 1.5 * k.d, y = ((((k.h * span - (rig!.base[1] - 200) * 1.6) % span) + span) % span) - 0.62 * span;
      k.m.position.set(SKY[0] + k.x + 0.4 * t, rig!.base[1] + y, SKY[2] + k.z); k.m.lookAt(cam[0], k.m.position.y, cam[2]);
      (k.m.material as THREE.MeshBasicMaterial).map = (gold ? this.cgold : this.cday)[i % 4];
    }
    this.deck.visible = sky && rig!.base[1] > 300; this.deck.position.set(SKY[0] + t * 2, 245, SKY[2]);
    void HANG;
  }
}
const FPS30 = 30;
