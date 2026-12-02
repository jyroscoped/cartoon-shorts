// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxBurst, fxSplash, fxStars, fxRing, fxShadow, fxContact, fxPuff, PARENT,
  KING, ADMIRAL, sailor, builder, JUDGE, folk1628, tourist, fxBallast, fxThought, fxPlan, fxWind, fxPour, fxRays, fxMedal,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, V3, smooth, clamp01, W, shipPose, onShip, KING_AT, CAMP, CARD_AT, CANOE, canoeRoll, BENCH_AT,
} from "./story";
import type { ShipPose } from "./ship";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
export const SU_SWING = 2.3 / 1830; // swing canvas: rope of 1830 units = 2.3 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
/** world roots that hold actors (to find the scene's sun when world.ts does not pass it) */
const ROOTS = new Set<THREE.Object3D>();

/** lit flat character: cardShade() material, receives shadows (dims to the bright floor only), casts its silhouette
 *  when world.ts says so (golden). Drawn after the contact blobs (renderOrder 1). */
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    // rim width is in output pixels: tell the card shader the render height (1920 = 1080 x 1920 frame)
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** unlit effect card: hard cut-out (ink drawings), soft see-through (dust, mist) or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      // no mipmaps: at grazing views the mip chain averages the blob with its white surround and it fades out
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "swing"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const SAILORS = [0, 1, 2, 3, 4, 5, 6, 7].map((v) => sailor(v));
const FOLK = [0, 1, 2, 3, 4, 5].map((v) => folk1628(v));
const TOURISTS = [0, 1, 2, 3, 4, 5].map((v) => tourist(v));
/** head-shape seed: 7 shapes, so marching soldiers in step still share canvases */
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" = "day";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
/** the sun of the world that is calling: the attached root whose sun target sits on this camera's view axis */
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
/** canvas angle the sun comes FROM on an upright card facing the camera, in 45-degree steps (small texture cache) */
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

/** front / side view and mirroring for someone at (x, z) walking along (dx, dz); fs = foreshortening of the walk */
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life: blinks and reaction timing ----------------
/** reference expression and action changes land 0-3 f before the word onset */
const LEAD = 2 / FPS;
/** eyelid 0 open .. 1 shut. Reference: gaps 0.5-2.3 s, 4-frame blink half / shut / shut / half, plus a blink across
 *  every expression swap (the shut frames hide the swap) */
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number, swaps: number[] = []) => {
  const f = Math.round(t * FPS);
  for (const ts of swaps) { const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13)); // next blink 0.5-2.3 s later
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
/** one character drawing in the 600 x 1000 design space, sized by distance, lit from the scene's sun */
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`,
    draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

/** ground shadow under a standing / sitting card (review rounds 2-4), multiply, blue-violet: a TIGHT contact pool right under
 *  the feet (~.5 on screen at the core) so nobody floats, plus by day (cards cast no real shadow) a lighter soft tail
 *  stretched AWAY from the sun, length ~1.6 m / tan(sun elevation), capped. Golden: world.ts casts real card shadows. */
const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h; // feet at v = .2 of the card
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
      w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- crowd by shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };
const F_ = (t: number) => Math.round(t * FPS);
const after = (t: number, w: number) => F_(t) >= w - 2; // reactions land 0-3 f before the word
/** in-plane lean of an upright card standing on the heeling deck, as seen from this camera */
const deckRoll = (cam: CamInfo, p: ShipPose) => {
  const ax = Math.cos(p.yaw), az = -Math.sin(p.yaw); // ship long axis in world xz
  const fx = cam.right.z, fz = -cam.right.x; // camera forward (horizontal) from its right vector
  return -p.heel * (ax * fx + az * fz);
};
const add = (out: Stage, cam: CamInfo, who: Who, at: V3, fo: FrontOpts, opts: { scale?: number; roll?: number; side?: { dx: number; dz: number; so: SideOpts }; noBlob?: boolean } = {}) => {
  if (cam.pos.distanceTo(tmp.set(at[0], at[1] + 1.1, at[2])) < 2.6) return; // nobody pressed against the lens
  const view = opts.side ? viewOf(cam, at[0], at[2], opts.side.dx, opts.side.dz) : { side: false, mirror: false };
  const pl = person(cam, who, at[0], at[1], at[2], view, fo, opts.side?.so ?? {}, opts.scale ?? 1);
  if (opts.roll) pl.roll = opts.roll;
  out.places.push(pl);
  if (!opts.noBlob) blob(out, at[0], at[1], at[2], opts.scale ?? 1);
};
const cheerWave = (t: number, i: number, on: boolean) => (on && i % 3 !== 2 ? q(Math.sin(t * 9 + i * 1.3), 30) : undefined);

/** the king on the quay (shot 2): stern, then a proud grin and a wave at the ship on "scares" */
const kingQuay = (cam: CamInfo, t: number, out: Stage) => {
  const f = F_(t), grin = after(t, W.scares);
  add(out, cam, { i: 500, o: KING, okey: "king" }, KING_AT, { mode: "stand", expr: grin ? "grin" : "stern", wave: grin ? q(Math.sin(t * 6), 30) : undefined, blink: lidAt(t, 500), facing: 1 });
  // a few dock hands further along the quay
  for (let i = 0; i < 6; i++) {
    const at: V3 = [-6 - i * 3.1 + hh(i) * 1.2, D0, -32.6 - hh(i, 2) * 3];
    add(out, cam, { i: 510 + i, o: FOLK[i % 6], okey: `f${i % 6}` }, at, { mode: "stand", expr: (["smile", "neutral", "smile_closed"] as Expr[])[i % 3], blink: lidAt(t, 510 + i) });
  }
  void f;
};

/** carpenters on the deck while the guns run out (shot 3), hammers on ones */
const builders = (cam: CamInfo, t: number, p: ShipPose, out: Stage) => {
  [[-4, 1.2], [3, -0.6], [8, 1.6]].forEach(([lx, lz], i) => {
    const k = q(0.5 + 0.5 * Math.sin(t * 7 + i * 2), 30);
    add(out, cam, { i: 600 + i, o: builder(i), okey: `b${i}` }, onShip(p, lx, lz), { mode: "stand", expr: i === 1 ? "grin" : "smile", prop: ["hammer", k], blink: lidAt(t, 600 + i) },
      { roll: deckRoll(cam, p) });
  });
};

/** the stability test on deck (shots 4-6) */
const RUNNERS = 30;
const runnerSpot = (i: number): [number, number] => [-11 + (i % 10) * 2.3 + hh(i, 21) * 0.6, (Math.floor(i / 10) - 1) * 0.75];
const runZ = (t: number) => {
  // a crossing every 1.2 s (half the roll period), eased at each rail
  const u = (t - W.run / FPS) / 1.2;
  if (u < 0) return -2.4;
  const n = Math.floor(u), x = smooth(u - n);
  return (n % 2 === 0 ? -2.4 + 4.8 * x : 2.4 - 4.8 * x);
};
const deck = (id: number, cam: CamInfo, t: number, p: ShipPose, out: Stage) => {
  const f = F_(t), running = f >= W.run && f < W.stops + 4, roll = deckRoll(cam, p);
  const stopped = f >= W.stops + 4;
  for (let i = 0; i < RUNNERS; i++) {
    const [lx, lz0] = runnerSpot(i), lz = running ? runZ(t - hh(i, 22) * 0.12) + lz0 * 0.3 : stopped ? runZ(W.stops / FPS + 0.13) + lz0 : -2.0 + lz0;
    const at = onShip(p, lx, Math.max(-2.7, Math.min(2.7, lz)));
    const v = i % 8, who: Who = { i, o: SAILORS[v], okey: `s${v}` };
    const expr: Expr = running ? (i % 3 ? "grin" : "laugh") : stopped ? (id === 6 ? (i % 2 ? "smile_closed" : "nervous") : i % 2 ? "shock" : "nervous") : "neutral";
    const dir = Math.floor((t - W.run / FPS) / 1.2) % 2 === 0 ? 1 : -1, sdx = -Math.sin(p.yaw) * dir, sdz = Math.cos(p.yaw) * dir;
    const phase = q(((t * 1.6 + hh(i)) % 1), 60);
    if (running) add(out, cam, who, at, { mode: "march", phase, expr, blink: lidAt(t, i) },
      { roll, side: { dx: sdx, dz: sdz, so: { mode: "march", phase, expr, stomp: 1.3, stride: 1, blink: lidAt(t, i) } } });
    else add(out, cam, who, at, { mode: "stand", expr, blink: lidAt(t, i), look: i % 2 ? -1 : 1 }, { roll });
  }
  // the admiral by the mainmast: whistles the test, arms up on "stops", then shrugs it off ("probably fine")
  const arms = f >= W.stops - 2 && f < W.stops + 26;
  const aexpr: Expr = id === 6 ? (f >= W.fine - 2 ? "smile_closed" : "grin") : f >= W.stops - 2 ? "shock" : f >= W.run - 2 ? "whistle" : "stern";
  add(out, cam, { i: 700, o: ADMIRAL, okey: "adm" }, onShip(p, id === 6 ? -4 : 2, id === 6 ? -0.6 : 0), { mode: "stand", expr: aexpr, wave: arms ? q(0.9 + 0.1 * Math.sin(t * 20), 30) : undefined, blink: lidAt(t, 700), facing: -1 }, { roll });
  if (id === 6) [[-5.3, 0.9], [-2.8, 1.1]].forEach(([lx, lz], k) =>
    add(out, cam, { i: 601 + k, o: builder(k), okey: `b${k}` }, onShip(p, lx, lz), { mode: "stand", expr: f >= W.fine - 2 ? (k ? "grin" : "smile_closed") : "nervous", blink: lidAt(t, 601 + k) }, { roll }));
};

/** the crowd on the quay (shots 7 and 10): cheering at the launch, horrified at the sinking */
const crowdQuay = (id: number, cam: CamInfo, t: number, out: Stage) => {
  const f = F_(t), cheer = id === 7 && ((f >= W.crowds - 2 && f < W.salute + 10) || f >= W.fill - 2);
  for (let i = 0; i < 34; i++) {
    const at: V3 = [-16 + (i % 12) * 3.0 + hh(i, 31) * 1.4, D0, -31.6 - Math.floor(i / 12) * 1.9 - hh(i, 32) * 0.8];
    const hop = cheer && i % 4 === 1 ? Math.max(0, Math.sin(t * 7 + i)) * 0.15 : 0;
    const expr: Expr = id === 10 ? (f > 960 ? (i % 3 ? "shock" : "nervous") : "nervous") : cheer ? (["grin", "laugh", "smile"] as Expr[])[i % 3] : (["smile", "smile_closed", "neutral"] as Expr[])[i % 3];
    add(out, cam, { i: 800 + i, o: FOLK[i % 6], okey: `f${i % 6}` }, [at[0], at[1] + hop, at[2]], { mode: "stand", expr, wave: cheerWave(t, i, cheer), blink: lidAt(t, 800 + i) });
  }
};

/** cannon smoke along the hull for the salute (shot 7) */
const salute = (t: number, p: ShipPose, out: Stage) => {
  const f = F_(t);
  for (let k = 0; k < 6; k++) {
    const f0 = W.fire + k * 3, u = (f - f0) / 40;
    if (u < 0 || u >= 1) continue;
    const at = onShip(p, 6 - k * 3.3, -5.2, 4.2);
    out.fx.push({ key: `puff${q(u, 30)}`, cw: 300, ch: 300, draw: (pp) => fxPuff(pp, q(u, 30)), x: at[0], y: at[1], z: at[2], w: 3.6 + 3 * u, h: 3.6 + 3 * u, soft: true });
    if (u < 0.15) out.fx.push({ key: `burst${q(u / 0.15, 30)}`, cw: 500, ch: 500, draw: (pp) => fxBurst(pp, q(u / 0.15, 30), "#ffd27a"), x: at[0], y: at[1], z: at[2] - 0.3, w: 1.8, h: 1.8 });
  }
};

/** the king at war (shots 11-12), golden: relaxed, then the plan he signed */
const kingCamp = (id: number, cam: CamInfo, t: number, out: Stage) => {
  const f = F_(t), worried = id === 12 && f >= W.approved + 8;
  const expr: Expr = id === 11 ? "smile_closed" : worried ? "nervous" : "grin";
  add(out, cam, { i: 500, o: KING, okey: "king" }, [CAMP.x, D0, CAMP.z], { mode: "stand", expr, blink: lidAt(t, 500), facing: 1 });
  if (id === 12) {
    const tick = clamp01((f - (W.approved - 4)) / 6);
    out.fx.push({ key: `plan${q(tick, 10)}`, cw: 500, ch: 400, draw: (p) => fxPlan(p, q(tick, 10)), x: CAMP.x - 1.0, y: D0 + 1.3, z: CAMP.z - 0.35, w: 0.95, h: 0.76, rot: 0.12 });
  }
};

/** the explanation card (shot 13): heeled boat, weight low, it rights itself */
const card = (t: number, out: Stage) => {
  const f = F_(t), ang = q(-0.55 * (1 - smooth((f - (W.heaviest - 6)) / 30)) + 0.04 * Math.sin(t * 3) * smooth((f - W.low) / 10), 60), arrow = q(smooth((f - (W.heaviest - 6)) / 30), 30);
  const pop = q(smooth((f - 1170) / 8), 20);
  out.fx.push({ key: `ballast${ang}|${arrow}`, cw: 900, ch: 900, draw: (p) => fxBallast(p, ang, false, arrow), x: CARD_AT[0], y: CARD_AT[1], z: CARD_AT[2], w: 4.6 * pop + 0.01, h: 4.6 * pop + 0.01 });
};

/** the canoe (shot 14): sits, stands, wobbles, flips */
const canoe = (cam: CamInfo, t: number, out: Stage) => {
  const f = F_(t), r = canoeRoll(f), who: Who = { i: 900, o: PARENT, okey: "parent" };
  if (f < W.flips + 3) {
    const standing = f >= W.stand - 2, y = standing ? 0.22 : 0.05;
    const expr: Expr = f >= W.wobble ? "shock" : standing ? "grin" : "smile";
    const lean = r * (cam.right.x > 0 ? 1 : -1);
    add(out, cam, who, [CANOE.x - Math.sin(r) * 0.9, y + 0.1 - (1 - Math.cos(r)) * 0.5, CANOE.z], { mode: standing ? "stand" : "sit", expr, blink: lidAt(t, 900), wave: f >= W.wobble ? q(0.8 + 0.2 * Math.sin(t * 25), 30) : undefined },
      { roll: lean, noBlob: true });
  } else {
    const u = clamp01((f - W.flips - 3) / 8);
    if (u < 1) add(out, cam, who, [CANOE.x - 1.2 * u, 0.4 - 1.4 * u, CANOE.z], { mode: "fall", expr: "shock", tilt: 40 * u, blink: 0 }, { roll: -1.2 * u, noBlob: true });
    else {
      add(out, cam, who, [CANOE.x - 1.3, -0.62 + 0.03 * Math.sin(t * 2.2), CANOE.z - 0.4], { mode: "sit", expr: "dazed", blink: lidAt(t, 900) }, { noBlob: true });
      const s = (t * 0.9) % 1;
      out.fx.push({ key: `stars${q(s, 30)}`, cw: 420, ch: 210, draw: (p) => fxStars(p, q(s, 30)), x: CANOE.x - 1.3, y: 0.75, z: CANOE.z - 0.4, w: 0.75, h: 0.375 });
    }
    const su = (f - W.flips - 9) / 26;
    if (su >= 0 && su < 1) out.fx.push({ key: `splash${q(su, 30)}`, cw: 800, ch: 800, draw: (p) => fxSplash(p, q(su, 30)), x: CANOE.x - 0.8, y: 1.2, z: CANOE.z, w: 3.6, h: 3.6 });
    const ru = ((t * 0.5) % 1);
    out.fx.push({ key: `ring${q(ru, 30)}`, cw: 600, ch: 600, draw: (p) => fxRing(p, q(ru, 30)), x: CANOE.x - 1.3, y: 0.03, z: CANOE.z - 0.4, w: 2.4, h: 2.4, flat: true });
  }
};

/** the inquiry at a table on the quay (shots 16-17) */
const inquiry = (id: number, cam: CamInfo, t: number, out: Stage) => {
  const f = F_(t), promoted = id === 17 && f >= W.promoted - 2;
  [-1.3, 0, 1.3].forEach((dx, k) => add(out, cam, { i: 950 + k, o: JUDGE(k), okey: `j${k}` }, [BENCH_AT[0] + dx, D0, BENCH_AT[2] - 0.75],
    { mode: "stand", expr: promoted ? "smile" : id === 17 && f < W.everyone ? "stern" : f >= W.only - 2 ? "nervous" : "stern", blink: lidAt(t, 950 + k) }));
  const accused: [Outfit, string, V3][] = [[builder(0, promoted), promoted ? "bp0" : "b0", [BENCH_AT[0] - 1.9, D0, BENCH_AT[2] + 1.9]],
    [builder(1, promoted), promoted ? "bp1" : "b1", [BENCH_AT[0] - 0.6, D0, BENCH_AT[2] + 2.3]], [ADMIRAL, "adm", [BENCH_AT[0] + 1.5, D0, BENCH_AT[2] + 2.1]]];
  accused.forEach(([o, key, at], k) => {
    const expr: Expr = promoted ? (k % 2 ? "laugh" : "grin") : id === 17 ? (f >= W.punished ? "relief" : "nervous") : f >= W.only - 2 ? "nervous" : f >= W.kingApproved - 2 ? (["smile_closed", "nervous", "stern"] as Expr[])[k] : (["nervous", "smile", "stern"] as Expr[])[k];
    add(out, cam, { i: 960 + k, o, okey: key }, at, { mode: "stand", expr, blink: lidAt(t, 960 + k), wave: promoted && k !== 2 ? q(Math.sin(t * 8 + k), 30) : undefined });
    if (promoted) out.fx.push({ key: "medal", cw: 200, ch: 300, draw: fxMedal, x: at[0] + 0.02, y: D0 + 1.12, z: at[2] + 0.12, w: 0.2, h: 0.3 });
  });
  if (id === 16 && f >= W.kingApproved - 4 && f < W.only - 6) {
    const pop = q(easeO((f - (W.kingApproved - 4)) / 8), 20);
    out.fx.push({ key: `thought${pop}`, cw: 600, ch: 600, draw: (p) => fxThought(p, pop), x: BENCH_AT[0] - 1.05, y: D0 + 2.4, z: BENCH_AT[2] + 2.3, w: 1.2, h: 1.2 });
  }
  if (id === 16 && f >= W.only - 8) out.fx.push({ key: `rays${q(t % 1, 15)}`, cw: 800, ch: 800, draw: (p) => fxRays(p, q(t % 1, 15)), x: BENCH_AT[0] - 0.5, y: D0 + 20, z: BENCH_AT[2] - 12, w: 22, h: 22, soft: true });
  if (promoted && f < W.promoted + 12) {
    const u = q((f - W.promoted + 2) / 14, 30);
    for (const [, , at] of accused) out.fx.push({ key: `burst${u}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, u, "#ffe27a"), x: at[0], y: D0 + 2.4, z: at[2] + 0.1, w: 1.4, h: 1.4 });
  }
};
const easeO = (u: number) => 1 - (1 - clamp01(u)) ** 3;

/** quay crowd of a later century (shots 18-19) */
const modernCrowd = (id: number, cam: CamInfo, t: number, out: Stage) => {
  const f = F_(t), n = id === 19 ? 40 : 26;
  const cheer = id === 18 ? f >= W.pulled + 20 : (f >= W.million - 2 && f < W.way) || f >= W.sail - 4;
  for (let i = 0; i < n; i++) {
    const at: V3 = [-18 + (i % 13) * 2.8 + hh(i, 41) * 1.3, D0, -31.6 - Math.floor(i / 13) * 1.8 - hh(i, 42) * 0.7];
    const kid = i % 7 === 3, o = TOURISTS[i % 6];
    const expr: Expr = id === 18 && !cheer ? (i % 2 ? "shock" : "smile") : (["grin", "laugh", "smile", "smile_closed"] as Expr[])[i % 4];
    add(out, cam, { i: 1000 + i, o, okey: `t${i % 6}` }, at, { mode: "stand", expr, wave: cheerWave(t, i, cheer), blink: lidAt(t, 1000 + i) }, { scale: kid ? 0.75 : 1 });
  }
};

/** water off the hull as the ship comes back up (shot 18) */
const drip = (t: number, p: ShipPose, out: Stage) => {
  const f = F_(t);
  if (f < W.pulled + 6) return;
  for (let k = 0; k < 5; k++) {
    const u = ((t * 0.8 + k * 0.21) % 1);
    const at = onShip(p, -14 + k * 7, -4.9, 0);
    out.fx.push({ key: `splash${q(u, 30)}`, cw: 800, ch: 800, draw: (pp) => fxSplash(pp, q(u, 30)), x: at[0], y: 1.4, z: at[2] - 0.5, w: 4, h: 4 });
  }
};

/** everything with a face (and the flat effects) in shot `id` at time t */
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t), p = shipPose(id, f);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "king": kingQuay(cam, t, out); break;
    case "build": if (p) builders(cam, t, p, out); break;
    case "deck": if (p) deck(id, cam, t, p, out); break;
    case "launch": crowdQuay(id, cam, t, out); break;
    case "camp": kingCamp(id, cam, t, out); break;
    case "canoe": canoe(cam, t, out); break;
    case "inquiry": inquiry(id, cam, t, out); break;
    case "raise": case "tourists": modernCrowd(id, cam, t, out); break;
  }
  if (id === 7 && p) salute(t, p, out);
  if (id === 8 && f >= W.gust1 - 4 && f < W.gust1 + 30) {
    const u = q((f - W.gust1 + 4) / 34, 30);
    out.fx.push({ key: `wind${u}`, cw: 800, ch: 300, draw: (pp) => fxWind(pp, u), x: p!.x - 6, y: 16, z: p!.z - 12, w: 16, h: 6, soft: true });
  }
  if (id === 9 && p && f >= W.water - 2) {
    for (let k = 0; k < 4; k++) {
      const u = ((t * 2 + k * 0.3) % 1), at = onShip(p, 4 - k * 2.0 * 2.5, -4.75, 2.0);
      out.fx.push({ key: `pour${q(u, 15)}`, cw: 400, ch: 400, draw: (pp) => fxPour(pp, q(u, 15)), x: at[0], y: 0.9, z: at[2] - 0.5, w: 3.2, h: 3.2 });
    }
  }
  if (id === 10 && p) {
    const u = (f - 990) / 40;
    if (u >= 0 && u < 1) out.fx.push({ key: `splash${q(u, 30)}`, cw: 800, ch: 800, draw: (pp) => fxSplash(pp, q(u, 30)), x: p.x, y: 4, z: p.z - 5, w: 16, h: 16 });
  }
  if (id === 13) card(t, out);
  if (id === 18 && p) drip(t, p, out);
  return out;
};
export { FPS };
