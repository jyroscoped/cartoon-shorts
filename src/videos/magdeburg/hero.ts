// The hero of "Beaten by Nothing": our own cartoon of Guericke's copper ball and his air pump. The ball is two copper
// bowls with a wide flange at the rim (bolt-free: they only touch), an iron ring at each pole for the chains and a
// brass tap on top; it sits on a trestle table while he pumps, then hangs between two chains run out to each team's
// wooden bar (traces to the horses' collars). The pump: a tall brass barrel on a three-legged stand, a long lever on top,
// a leather hose to the tap. Posed every frame from story.ts propPose (gap, drop, table, chains, shake, handle, valve).
import * as THREE from "three";
import { Batch, V, lam, boxGeo, Strand } from "../../engine/build";
import { ctex, rep, planksHD, jit } from "../../engine/paint";
import { D0, BALL_Y, BALL_R, BAR_X, HORSES, PUMP, PropPose } from "./story";

const TAU = Math.PI * 2;
/** hammered copper: warm orange with darker hammer dents, polish streaks and a little verdigris at the rim */
const copperTex = () => ctex("copper", 1024, 512, (g, r) => {
  g.fillStyle = "#d9824a"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 900; i++) {
    const x = r() * 1024, y = r() * 512, rad = 6 + r() * 16, gr = g.createRadialGradient(x - rad * 0.3, y - rad * 0.3, 0, x, y, rad);
    gr.addColorStop(0, "rgba(255,214,170,0.35)"); gr.addColorStop(0.6, "rgba(160,70,40,0.12)"); gr.addColorStop(1, "rgba(160,70,40,0)");
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(255,236,200,${0.08 + 0.1 * r()})`; g.fillRect(0, r() * 512, 1024, 3 + r() * 6); }
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(90,160,130,0.25)"; g.beginPath(); g.arc(r() * 1024, 470 + r() * 40, 4 + r() * 10, 0, TAU); g.fill(); }
});
export const copper = () => lam("copperBall", () => ({ map: rep(copperTex(), 1, 1), color: "#ffffff" }));
const brass = () => lam("brassHero", () => ({ color: "#e0aa48" }));
const iron = () => lam("ironHero", () => ({ color: "#4a4e5a" }));
const wood = () => lam("heroWood", () => ({ map: rep(planksHD(), 0.4, 0.4), color: "#b5875e" }));
const woodD = () => lam("heroWoodD", () => ({ map: rep(planksHD(), 0.4, 0.4), color: "#7a5640" }));
const leather = () => lam("hose", () => ({ color: "#5a3a2a" }));
const rope = () => lam("traceRope", () => ({ map: rep(ctex("ropeTex", 64, 256, (g, r) => {
  g.fillStyle = "#c9a46a"; g.fillRect(0, 0, 64, 256);
  for (let y = -40; y < 300; y += 16) { g.strokeStyle = jit(r, "#8a6a3a", 0.1); g.lineWidth = 6; g.beginPath(); g.moveTo(0, y); g.lineTo(64, y + 30); g.stroke(); }
}), 1, 4), color: "#ffffff" }));

/** one bowl: a hemisphere opening toward +x (local), its flange, the ring at the pole (-x) */
const bowl = (tap: boolean) => {
  const b = new Batch(), g = new THREE.Group(), R = BALL_R;
  b.add(new THREE.SphereGeometry(R, 40, 20, 0, TAU, 0, Math.PI / 2).rotateZ(Math.PI / 2), copper());
  b.add(new THREE.SphereGeometry(R * 0.97, 32, 16, 0, TAU, 0, Math.PI / 2).rotateZ(Math.PI / 2), lam("copperIn", () => ({ color: "#5a2a1a", side: THREE.BackSide })));
  // flange: a flat ring at the rim, a little proud of the sphere
  b.add(new THREE.CylinderGeometry(R * 1.2, R * 1.2, 0.035, 40, 1, true).rotateZ(Math.PI / 2).translate(-0.0175, 0, 0), copper());
  b.add(new THREE.RingGeometry(R * 0.97, R * 1.2, 40).rotateY(Math.PI / 2), lam("flangeFace", () => ({ color: "#e89a5e", side: THREE.DoubleSide })));
  b.add(new THREE.RingGeometry(R * 0.97, R * 1.2, 40).rotateY(Math.PI / 2).translate(-0.035, 0, 0), lam("flangeFace", () => ({ color: "#e89a5e", side: THREE.DoubleSide })));
  // the pole boss and the ring for the chain
  b.add(new THREE.CylinderGeometry(0.06, 0.08, 0.08, 16).rotateZ(Math.PI / 2).translate(-R - 0.03, 0, 0), brass());
  b.add(new THREE.TorusGeometry(0.075, 0.018, 8, 20).rotateY(Math.PI / 2).rotateZ(Math.PI / 2).translate(-R - 0.13, 0, 0), iron());
  // two side handles
  for (const s of [-1, 1]) b.add(new THREE.TorusGeometry(0.05, 0.012, 6, 14, Math.PI).rotateX(s * Math.PI / 2).translate(-R * 0.55, 0, s * R * 0.86), brass());
  if (tap) {
    b.add(new THREE.CylinderGeometry(0.022, 0.03, 0.12, 12).translate(-R * 0.35, R * 0.95 + 0.04, 0), brass());
    b.add(new THREE.SphereGeometry(0.03, 12, 8).translate(-R * 0.35, R * 0.95 + 0.1, 0), brass());
  }
  b.build(g, true);
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.matrixAutoUpdate = true; });
  return g;
};

export class Hero {
  group = new THREE.Group();
  ball = new THREE.Group();          // centre of the ball (shake applied here)
  halves: THREE.Group[] = [];        // [left (opens toward +x), right (opens toward -x)]
  tapKey = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.03), brass());
  table = new THREE.Group();
  pump = new THREE.Group();
  lever = new THREE.Group();
  hose: Strand; chains: Strand[] = []; traces: Strand[] = []; bars: THREE.Mesh[] = [];
  constructor() {
    const G = this.group;
    G.add(this.ball);
    const L = bowl(true), Rb = bowl(false);
    L.rotation.y = 0; Rb.rotation.y = Math.PI;
    const lw = new THREE.Group(), rw = new THREE.Group();
    lw.add(L); rw.add(Rb);
    this.halves = [lw, rw];
    this.ball.add(lw, rw);
    this.tapKey.position.set(-BALL_R * 0.35, BALL_R * 0.95 + 0.1, 0); lw.add(this.tapKey);
    for (const o of [this.tapKey]) o.castShadow = true;
    // the trestle table (top at y = BALL_Y - BALL_R * 1.2 - 0.02 so the flanges rest on it)
    const tb = new Batch(), top = BALL_Y - BALL_R * 1.2 - 0.01;
    tb.add(boxGeo(V(-0.75, top - 0.06, -0.42), V(0.75, top, 0.42)), wood());
    for (const s of [-1, 1]) {
      tb.add(new THREE.BoxGeometry(0.07, top - 0.06, 0.07).rotateZ(s * 0.18).translate(s * 0.58, (top - 0.06) / 2, -0.3), woodD());
      tb.add(new THREE.BoxGeometry(0.07, top - 0.06, 0.07).rotateZ(s * 0.18).translate(s * 0.58, (top - 0.06) / 2, 0.3), woodD());
      tb.add(boxGeo(V(s * 0.6 - 0.04, 0.25, -0.32), V(s * 0.6 + 0.04, 0.32, 0.32)), woodD());
    }
    // a cushion ring under each bowl and a cloth runner
    tb.add(boxGeo(V(-0.7, top, -0.36), V(0.7, top + 0.008, 0.36)), lam("tableCloth", () => ({ color: "#2f5a8a" })));
    tb.build(this.table, true);
    G.add(this.table);
    // the pump: tripod, barrel, lever on a fork, outlet
    const pb = new Batch();
    for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.4; pb.add(new THREE.CylinderGeometry(0.03, 0.035, 1.05, 8).rotateZ(0.32).rotateY(-a).translate(Math.cos(a) * 0.17, 0.5, Math.sin(a) * 0.17), woodD()); }
    pb.add(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 20).translate(0, 0.95, 0), woodD());
    pb.add(new THREE.CylinderGeometry(0.11, 0.12, 0.85, 22).translate(0, 1.4, 0), brass());
    for (const y of [1.02, 1.4, 1.8]) pb.add(new THREE.CylinderGeometry(0.128, 0.128, 0.04, 22).translate(0, y, 0), iron());
    pb.add(new THREE.CylinderGeometry(0.05, 0.06, 0.12, 14).translate(0, 1.88, 0), iron());
    for (const s of [-1, 1]) pb.add(boxGeo(V(-0.03, 1.82, s * 0.05 - 0.012), V(0.03, 2.0, s * 0.05 + 0.012)), iron());
    pb.add(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 10).rotateZ(Math.PI / 2).translate(-0.18, 1.05, 0), brass());
    pb.build(this.pump, true);
    const lb = new Batch();
    lb.add(boxGeo(V(-0.25, -0.02, -0.02), V(0.75, 0.02, 0.02)), woodD());
    lb.add(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 10).rotateX(Math.PI / 2).translate(0.75, 0, 0), wood());
    lb.add(new THREE.CylinderGeometry(0.018, 0.018, 0.45, 8).translate(-0.02, -0.2, 0), iron()); // piston rod
    lb.build(this.lever, true);
    this.lever.position.set(0, 1.97, 0);
    this.pump.add(this.lever);
    this.pump.position.set(PUMP[0], PUMP[1], PUMP[2]);
    this.pump.rotation.y = -0.5;
    this.pump.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.matrixAutoUpdate = true; });
    G.add(this.pump);
    // hose from the pump's outlet to the tap
    this.hose = new Strand(16, 0.035, 0.035, leather(), 1); G.add(this.hose.mesh);
    // chains (real links) from each ring to its team's bar; rope traces from the bar to each horse's collar
    for (let s = 0; s < 2; s++) {
      const c = new Strand(2, 0.05, 0.05, lam("chainHD", () => ({ color: "#7a8490" })), 1); this.chains.push(c); G.add(c.mesh);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.9, 10).rotateX(Math.PI / 2), woodD());
      bar.castShadow = true; this.bars.push(bar); G.add(bar);
      for (let k = 0; k < HORSES.length; k++) { const t = new Strand(12, 0.03, 0.03, rope(), 0.5); this.traces.push(t); G.add(t.mesh); }
    }
  }
  /** the bar's height and the trace ends (horse collars at 1.35 m) */
  update(id: number, p: PropPose) {
    const show = id !== 15 && id !== 14;
    this.group.visible = show;
    if (!show) return;
    const t = p.t, by = D0 + BALL_Y;
    const sx = p.shake * Math.sin(t * 61), sy = p.shake * 0.5 * Math.sin(t * 47 + 1);
    this.ball.position.set(sx, by + sy, 0);
    // the two halves: gap on the table, or dropping apart onto the cobbles
    const [L, R] = this.halves, g = p.gap / 2, u = p.drop;
    const fallY = -(BALL_Y - BALL_R * 0.95) * Math.min(1, u * u * 1.05);
    L.position.set(-g - 0.32 * u, fallY, 0.06 * u); L.rotation.set(0, 0, 0.5 * u);
    R.position.set(g + 0.36 * u, fallY, -0.05 * u); R.rotation.set(0, 0, -0.55 * u);
    this.tapKey.rotation.y = (Math.PI / 2) * p.valve;
    this.table.visible = p.table > 0.5;
    this.pump.visible = p.table > 0.5 || id === 7 || id === 8;
    if (id === 7 || id === 8) this.pump.position.set(PUMP[0] + 0.9, PUMP[1], PUMP[2] + 1.1); else this.pump.position.set(PUMP[0], PUMP[1], PUMP[2]);
    this.lever.rotation.z = -p.handle + 0.12;
    // hose: pump outlet -> sag -> tap (only while on the table)
    this.hose.mesh.visible = p.table > 0.5 && p.gap < 0.05;
    if (this.hose.mesh.visible) {
      this.pump.updateMatrixWorld(true);
      const a = new THREE.Vector3(-0.28, 1.05, 0).applyMatrix4(this.pump.matrixWorld);
      const b = new THREE.Vector3(-BALL_R * 0.35 + sx - g, by + BALL_R * 0.95 + 0.04, 0);
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < 16; i++) { const k = i / 15; pts.push(new THREE.Vector3(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k + 0.25 * Math.sin(Math.PI * k) - 0.35 * Math.sin(Math.PI * k) ** 2 + 0.22 * k * k, a.z + (b.z - a.z) * k + 0.15 * Math.sin(Math.PI * k))); }
      this.hose.set(pts);
    }
    // chains and traces (hidden on the table; slack on the cobbles at 0, taut at 1)
    const hang = p.table < 0.5;
    for (let s = 0; s < 2; s++) {
      const sg = s ? 1 : -1, c = this.chains[s], bar = this.bars[s];
      c.mesh.visible = bar.visible = hang;
      for (let k = 0; k < HORSES.length; k++) this.traces[s * HORSES.length + k].mesh.visible = hang;
      if (!hang) continue;
      const k = p.chains, barY = D0 + 0.12 + (BALL_Y - 0.12) * k;
      const barX = sg * (BAR_X - 0.3 * (1 - k)), barZ = 0;
      bar.position.set(barX, barY, barZ);
      // the halves drop away: the chain ends follow their rings
      const half = this.halves[s], ringX = sg * (BALL_R + 0.13);
      half.updateMatrix(); half.children[0].updateMatrix();
      const ring = new THREE.Vector3(-(BALL_R + 0.13), 0, 0).applyMatrix4(half.children[0].matrix).applyMatrix4(half.matrix).add(this.ball.position);
      void ringX;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 10; i++) {
        const v = i / 10, sag = (1 - k) * 0.6 + 0.03;
        pts.push(new THREE.Vector3(ring.x + (barX - ring.x) * v, Math.max(D0 + 0.04, ring.y + (barY - ring.y) * v - sag * Math.sin(Math.PI * v)), ring.z + (barZ - ring.z) * v));
      }
      c.set(pts);
      HORSES.forEach(([hx, hz], j) => {
        const tr = this.traces[s * HORSES.length + j], ex = sg * (hx - 0.55), ey = D0 + 1.3, ez = hz * 0.85;
        const q: THREE.Vector3[] = [];
        for (let i = 0; i < 12; i++) { const v = i / 11, sag = (1 - k) * 0.5 + 0.04; q.push(new THREE.Vector3(barX + (ex - barX) * v, barY + (ey - barY) * v - sag * Math.sin(Math.PI * v), barZ + 0.9 * Math.sign(hz) * Math.min(1, v * 4) * (1 - v) + (ez - barZ) * v)); }
        tr.set(q);
      });
    }
  }
}
