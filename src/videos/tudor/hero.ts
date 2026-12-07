// The moving things of "The Man Who Sold Winter": Tudor's brig (moored, or under sail, with its deck cargo of pond ice
// melting on the voyage), the stack of ice blocks on the pier, the lone block that slumps into a puddle, the crates of
// fruit packed in ice and hay that rot, the hold where blocks are stacked like bricks and buried in sawdust, and the
// blocks sawn out of the frozen pond. Posed every frame from story.ts propPose.
import * as THREE from "three";
import { Batch, lam, boxGeo, quad } from "../../engine/build";
import { planksHD, rep, ctex, rng } from "../../engine/paint";
import { D0, V3, STACK, LONE, CRATES, HOLD, POND, PropPose, shipAt, deckMelt, stackAt, loneMelt, rotAt, holdAt, pondAt, wharfOf, SHIP_K, clamp01 } from "./story";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;
const box = (b: Batch, m: THREE.Matrix4, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material) => b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1)), mat, m);

/** clear pond ice: pale cyan with a white frost edge, a little self-lit so it reads as ice in shade */
const iceTex = () => ctex("iceBlock", 256, 256, (g, r) => {
  g.fillStyle = "#bfeaf6"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(255,255,255,${0.25 + 0.4 * r()})`; g.lineWidth = 2 + r() * 5; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 90, y + (r() - 0.5) * 90); g.stroke(); }
  g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 16; g.strokeRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(90,170,210,0.5)"; g.lineWidth = 4; g.strokeRect(10, 10, 236, 236);
});
const iceM = () => lam("iceBlockM", () => ({ map: iceTex(), color: "#ffffff", emissive: new THREE.Color("#2a5f78"), emissiveIntensity: 0.35 }));
const puddleM = () => lam("puddleM", () => ({ color: "#7cc2dc", emissive: new THREE.Color("#1f4a60"), emissiveIntensity: 0.4, transparent: true, opacity: 0.85 }));
const sawdustTex = () => ctex("sawdust", 512, 512, (g, r) => {
  g.fillStyle = "#d8b077"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5000; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,100,50,0.35)" : "rgba(255,236,190,0.45)"; g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 1 + r() * 3); }
});
const sawdustM = () => lam("sawdustM", () => ({ map: rep(sawdustTex(), 1, 1), color: "#ffffff" }));
/** the ship's pennant: red and white stripes with a blue corner */
const pennantTex = () => ctex("pennantStripes", 256, 160, (g) => {
  for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? "#f4f1ea" : "#c0353a"; g.fillRect(0, (i * 160) / 7, 256, 160 / 7 + 1); }
  g.fillStyle = "#2a4a8a"; g.fillRect(0, 0, 100, 80);
});
const hayM = () => lam("hayM", () => ({ color: "#e6c25a" }));
const crateM = () => lam("crate", () => ({ map: rep(planksHD(), 0.3, 0.3), color: "#c89a68" }));

/** a brig (two masts, square sails), bow toward +z in its own frame, waterline at y = 0, about 10 m long before scaling */
export const makeShip = () => {
  const g = new THREE.Group(), b = new Batch(), I = new THREE.Matrix4();
  const hull = lam("hullBrown", () => ({ color: "#6e4228" })), stripe = lam("hullStripe", () => ({ color: "#2f6f8a" })), dk = lam("railW", () => ({ color: "#a8704a" }));
  const deck = lam("shipDeck", () => ({ map: rep(planksHD(), 1.5, 1.5), color: "#d8b48a" }));
  const outline = (k: number) => { const s = new THREE.Shape(); s.moveTo(-1.25 * k, -4.4); s.lineTo(1.25 * k, -4.4); s.lineTo(1.45 * k, 0); s.lineTo(1.0 * k, 3.2); s.lineTo(0, 5.6); s.lineTo(-1.0 * k, 3.2); s.lineTo(-1.45 * k, 0); s.closePath(); return s; };
  const slab = (k: number, y0: number, y1: number, mat: THREE.Material) => b.add(new THREE.ExtrudeGeometry(outline(k), { depth: y1 - y0, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, y1, 0), mat, I);
  slab(0.72, -0.3, 0.35, hull); slab(0.92, 0.35, 0.95, hull); slab(1.0, 0.95, 1.2, stripe); slab(1.04, 1.2, 1.46, hull);
  slab(0.96, 1.44, 1.5, deck);
  // bulwark rail around the deck
  const rail: [number, number][] = [[-1.25, -4.4], [1.25, -4.4], [1.45, 0], [1.0, 3.2], [0, 5.6], [-1.0, 3.2], [-1.45, 0], [-1.25, -4.4]];
  for (let i = 0; i + 1 < rail.length; i++) {
    const [x0, z0] = rail[i], [x1, z1] = rail[i + 1], n = Math.hypot(x1 - x0, z1 - z0);
    b.add(new THREE.BoxGeometry(0.1, 0.45, n).rotateY(Math.atan2(x1 - x0, z1 - z0)).translate((x0 + x1) / 2 * 1.02, 1.72, (z0 + z1) / 2 * 1.02), hull, I);
  }
  // the stern cabin with lit windows
  box(b, I, -1.15, 1.5, -4.3, 1.15, 2.3, -2.9, hull); box(b, I, -1.2, 2.3, -4.35, 1.2, 2.42, -2.85, stripe);
  for (let k = -1; k <= 1; k++) box(b, I, k * 0.6 - 0.18, 1.75, -4.36, k * 0.6 + 0.18, 2.1, -4.3, lam("stern", () => ({ color: "#ffd98a" })));
  // the name board on the bow quarter (a painted band, no letters)
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.04, 0.22, 1.5).translate(s * 1.27, 1.32, 2.3).rotateY(s * 0.12), lam("nameBoard", () => ({ color: "#e8c45a" })), I);
  // bowsprit
  b.add(new THREE.CylinderGeometry(0.05, 0.08, 3.4, 8).rotateX(Math.PI / 2 - 0.35).translate(0, 2.0, 6.4), dk, I);
  // the open hatch where the ice rides
  box(b, I, -0.95, 1.5, -1.25, 0.95, 1.62, -1.15, dk); box(b, I, -0.95, 1.5, 1.15, 0.95, 1.62, 1.25, dk);
  b.build(g, false);
  // masts and sails (sails scale with `sail`: furled .. full)
  const masts = new Batch(), sails = new THREE.Group();
  const sailM = lam("sail", () => ({ color: "#f6efda", side: THREE.DoubleSide }));
  for (const [z, h] of [[2.3, 8.0], [-1.9, 8.8]] as const) {
    masts.add(new THREE.CylinderGeometry(0.08, 0.12, h, 8).translate(0, 1.5 + h / 2, z), dk, I);
    for (const [yc, sh, sw] of [[1.5 + h * 0.4, h * 0.32, 3.8], [1.5 + h * 0.74, h * 0.26, 2.9]] as const) {
      const pl = new THREE.PlaneGeometry(sw, sh, 10, 6), p = pl.attributes.position;
      for (let i = 0; i < p.count; i++) { const u = p.getX(i) / sw, v = p.getY(i) / sh; p.setZ(i, 0.7 * (1 - 4 * u * u) * (1 - 2 * v * v)); }
      pl.computeVertexNormals(); pl.translate(0, -sh / 2, 0);
      const m = new THREE.Mesh(pl, sailM); m.position.set(0, yc + sh / 2, z + 0.12); m.castShadow = true; sails.add(m);
      masts.add(new THREE.CylinderGeometry(0.05, 0.05, sw + 0.3, 6).rotateZ(Math.PI / 2).translate(0, yc + sh / 2, z + 0.12), dk, I);
    }
  }
  masts.add(quad(V(0, 10.7, -1.9), V(1.2, 10.7, -2.2), V(1.2, 11.35, -2.2), V(0, 11.35, -1.9)), lam("pennant", () => ({ map: pennantTex(), side: THREE.DoubleSide })), I);
  const mg = new THREE.Group(); masts.build(mg, false); g.add(mg, sails);
  return { g, sails };
};

/** ice blocks on the ship's deck: two layers of 3 x 4 in the hatch, in ship-local units */
const DECK_ICE: V3[] = [];
for (let l = 0; l < 2; l++) for (const x of [-0.52, 0, 0.52]) for (const z of [-0.78, -0.26, 0.26, 0.78]) DECK_ICE.push([x, 1.5 + 0.21 + l * 0.44, z]);

export class Hero {
  group = new THREE.Group();
  private ship: THREE.Group; private sails: THREE.Group;
  private deckIce: THREE.Mesh[] = []; private deckPuddle: THREE.Mesh;
  private stack: THREE.Mesh[] = [];
  private lone: THREE.Mesh; private loneCrate: THREE.Group; private puddle: THREE.Mesh; private drops: THREE.Mesh[] = [];
  private fruit: { m: THREE.Mesh; mat: THREE.MeshLambertMaterial; fresh: THREE.Color; y: number }[] = []; private crates = new THREE.Group();
  private hold: THREE.Mesh[] = []; private dust: THREE.Mesh;
  private pond: { m: THREE.Mesh; a: V3; b: V3 }[] = [];
  constructor() {
    const G = this.group;
    const s = makeShip(); this.ship = s.g; this.sails = s.sails; this.ship.scale.setScalar(SHIP_K); G.add(this.ship);
    const cube = new THREE.BoxGeometry(1, 1, 1);
    for (const p of DECK_ICE) { const m = new THREE.Mesh(cube, iceM()); m.position.set(...p); m.scale.setScalar(0.42); m.castShadow = true; m.receiveShadow = true; this.deckIce.push(m); this.ship.add(m); }
    this.deckPuddle = new THREE.Mesh(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), puddleM()); this.deckPuddle.position.set(0, 1.515, 0); this.ship.add(this.deckPuddle);
    // the pier stack: up to 40 blocks, 8 per layer (2 deep x 4 wide)
    for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(cube, iceM()); m.castShadow = true; m.receiveShadow = true; this.stack.push(m); G.add(m); }
    // the lone block on its crate, its puddle and drips
    this.loneCrate = new THREE.Group();
    const cr = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.62).translate(0, 0.31, 0), crateM()); cr.castShadow = cr.receiveShadow = true; this.loneCrate.add(cr); G.add(this.loneCrate);
    this.lone = new THREE.Mesh(cube, iceM()); this.lone.castShadow = true; G.add(this.lone);
    this.puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), puddleM()); G.add(this.puddle);
    const dropG = new THREE.SphereGeometry(0.035, 8, 6).scale(1, 1.5, 1);
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(dropG, puddleM()); this.drops.push(m); G.add(m); }
    // three open crates of fruit packed in ice and hay
    const b = new Batch(), r = rng(1816), I = new THREE.Matrix4();
    const fruitCols = ["#f28a2a", "#e8c43a", "#d6323a", "#6fb83e"];
    for (let k = 0; k < 3; k++) {
      const cx = (k - 1) * 0.95, cz = (k % 2) * 0.25;
      box(b, I, cx - 0.42, 0, cz - 0.32, cx + 0.42, 0.06, cz + 0.32, crateM());
      for (const s2 of [-1, 1]) { box(b, I, cx - 0.42, 0, cz + s2 * 0.32 - 0.03, cx + 0.42, 0.5, cz + s2 * 0.32 + 0.03, crateM()); box(b, I, cx + s2 * 0.42 - 0.03, 0, cz - 0.32, cx + s2 * 0.42 + 0.03, 0.5, cz + 0.32, crateM()); }
      for (let i = 0; i < 26; i++) b.add(new THREE.BoxGeometry(0.4, 0.025, 0.03).rotateY(r() * 3).rotateZ((r() - 0.5) * 0.5).translate(cx + (r() - 0.5) * 0.7, 0.44 + r() * 0.06, cz + (r() - 0.5) * 0.5), hayM(), I);
      for (let i = 0; i < 4; i++) b.add(new THREE.BoxGeometry(0.16, 0.12, 0.16).translate(cx + (i % 2 ? 0.28 : -0.28), 0.42, cz + (i < 2 ? 0.18 : -0.18)), iceM(), I);
      for (let i = 0; i < 9; i++) {
        const c = new THREE.Color(fruitCols[(i + k) % 4]), mat = new THREE.MeshLambertMaterial({ color: c.clone() });
        const banana = (i + k) % 4 === 1, geo = banana ? new THREE.CapsuleGeometry(0.045, 0.2, 4, 8).rotateZ(Math.PI / 2 + (r() - 0.5)) : new THREE.SphereGeometry(0.075, 12, 9);
        const y = 0.52 + r() * 0.04;
        const m = new THREE.Mesh(geo, mat); m.position.set(cx + ((i % 3) - 1) * 0.22, y, cz + (Math.floor(i / 3) - 1) * 0.17); m.castShadow = true;
        this.fruit.push({ m, mat, fresh: c, y }); this.crates.add(m);
      }
    }
    b.build(this.crates, false); G.add(this.crates);
    // the hold: 4 x 3 blocks per layer, 3 layers, and the sawdust that buries them
    for (let l = 0; l < 3; l++) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
      const m = new THREE.Mesh(cube, iceM()); m.scale.setScalar(0.56); m.position.set(HOLD[0] - 1.5 + i * 0.6, HOLD[1] + 0.28 + l * 0.57, HOLD[2] - 2.2 + j * 0.6);
      m.castShadow = m.receiveShadow = true; this.hold.push(m); G.add(m);
    }
    const dg = new THREE.SphereGeometry(1, 40, 16, 0, TAU, 0, Math.PI / 2), dp = dg.attributes.position;
    for (let i = 0; i < dp.count; i++) { const x = dp.getX(i), z = dp.getZ(i), y = dp.getY(i); dp.setY(i, y * (0.92 + 0.08 * Math.sin(x * 9 + z * 7))); }
    dg.computeVertexNormals();
    this.dust = new THREE.Mesh(dg, sawdustM()); this.dust.receiveShadow = true; this.dust.castShadow = true; G.add(this.dust);
    // the pond: six blocks sawn out and slid to the sled on the bank
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(cube, iceM()); m.scale.set(0.6, 0.35, 0.6); m.castShadow = true; G.add(m);
      this.pond.push({ m, a: [POND[0] - 1.2 + (i % 3) * 0.7, D0 - 0.05, POND[2] + 1.6 + Math.floor(i / 3) * 0.7], b: [POND[0] - 5.2 + (i % 3) * 0.62, D0 + 0.55 + Math.floor(i / 3) * 0.36, POND[2] + 4.6] });
    }
  }
  update(id: number, p: PropPose) {
    const f = p.f, t = p.t;
    // ---- the ship ----
    const sh = shipAt(id, f);
    this.ship.visible = sh.on;
    if (sh.on) {
      const sailing = id === 8 || id === 19 || (id === 5 && sh.sail > 0.05);
      this.ship.position.set(sh.pos[0], sh.pos[1] + (sailing ? 0.12 : 0.05) * Math.sin(t * 1.6), sh.pos[2]);
      this.ship.rotation.set((sailing ? 0.02 : 0.008) * Math.sin(t * 1.1), Math.PI + sh.yaw, (sailing ? 0.035 : 0.01) * Math.sin(t * 1.3 + 0.7));
      this.sails.children.forEach((m) => { m.scale.y = 0.18 + 0.82 * sh.sail; });
      const mk = deckMelt(id, f);
      this.deckIce.forEach((m, i) => {
        const top = i >= 12, k = clamp01((mk - (top ? 0 : 0.35)) / 0.65);
        const s = 0.42 * (1 - 0.82 * k);
        m.visible = s > 0.06 && !(top && mk > 0.55);
        m.scale.set(s, 0.42 * (1 - 0.9 * k), s); m.position.y = 1.5 + (top ? 0.44 : 0) + m.scale.y / 2;
      });
      const pr = 0.3 + 1.0 * mk; this.deckPuddle.scale.set(pr, 1, pr * 1.6); this.deckPuddle.visible = mk > 0.05;
    }
    // ---- the pier stack ----
    const wh = wharfOf(id), st = stackAt(id, f);
    this.stack.forEach((m, i) => {
      m.visible = !!wh && i < st.n;
      if (!m.visible) return;
      const l = Math.floor(i / 8), k = i % 8, s = 0.56 * (1 - 0.2 * st.melt);
      m.scale.setScalar(s);
      m.position.set(wh![0] + STACK[0] - 0.9 + (k % 4) * 0.6, D0 + s / 2 + l * 0.58, wh![2] + STACK[2] + Math.floor(k / 4) * 0.6);
    });
    // ---- the lone block, its puddle and drips ----
    const lm = loneMelt(id, f), lon = !!wh && lm >= 0;
    this.loneCrate.visible = this.lone.visible = this.puddle.visible = lon;
    this.drops.forEach((d) => (d.visible = false));
    if (lon) {
      const at: V3 = [wh![0] + LONE[0], D0, wh![2] + LONE[2]];
      this.loneCrate.position.set(...at);
      const sx = 0.55 * (1 - 0.55 * lm), sy = 0.55 * (1 - 0.94 * lm);
      this.lone.scale.set(sx * (1 + 0.25 * lm), sy, sx * (1 + 0.2 * lm)); this.lone.position.set(at[0], D0 + 0.62 + sy / 2, at[2]);
      this.lone.visible = sy > 0.02;
      const pr = 0.25 + 0.95 * lm; this.puddle.scale.set(pr, 1, pr * 0.8); this.puddle.position.set(at[0] + 0.15, D0 + 0.012, at[2] + 0.1);
      this.drops.forEach((d, i) => {
        const u = ((t * 1.6 + i * 0.27) % 1);
        d.visible = lm > 0.04 && lm < 0.97;
        d.position.set(at[0] + (i % 2 ? 0.3 : -0.28), D0 + 0.62 - 0.6 * u * u, at[2] + (i < 2 ? 0.31 : -0.31));
      });
    }
    // ---- the fruit ----
    const rot = rotAt(id, f);
    this.crates.visible = rot >= 0 && !!wh;
    if (this.crates.visible) {
      this.crates.position.set(wh![0] + CRATES[0], D0, wh![2] + CRATES[2]);
      const brown = new THREE.Color("#5e4a2c"), mould = new THREE.Color("#7f8a5a");
      this.fruit.forEach((q, i) => {
        q.mat.color.copy(q.fresh).lerp(i % 3 ? brown : mould, 0.85 * rot);
        q.m.scale.set(1 + 0.15 * rot, 1 - 0.45 * rot, 1 + 0.15 * rot); q.m.position.y = q.y - 0.04 * rot;
      });
    }
    // ---- the hold ----
    const h = holdAt(id, f), hn = Math.round(h.built * this.hold.length);
    this.hold.forEach((m, i) => (m.visible = id === 17 && i < hn));
    this.dust.visible = id === 17;
    if (id === 17) { const r = 1.3 + 0.35 * h.dust; this.dust.scale.set(r * 1.25, 0.12 + 1.3 * h.dust, r); this.dust.position.set(HOLD[0] - 0.6, HOLD[1] - 0.02, HOLD[2] - 1.6); }
    // ---- the pond ----
    const pu = pondAt(id, f);
    this.pond.forEach((q, i) => {
      q.m.visible = id === 3;
      const u = clamp01(pu * 1.6 - i * 0.12), lift = Math.sin(Math.PI * u) * 0.5;
      q.m.position.set(q.a[0] + (q.b[0] - q.a[0]) * u, q.a[1] + (q.b[1] - q.a[1]) * u + lift, q.a[2] + (q.b[2] - q.a[2]) * u);
    });
  }
}
