// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so spectators cheering in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxShadow, fxContact, fxPuff, fxBurst,
  ZHANG, EMPEROR, RIVAL, COURTIER, GUARD, RIDER, SCIENTIST, FARMER, Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import { fxArrow, fxZzz, fxLeaf, fxScroll, horseRider, fxWaveCard, fxPendCard, fxBusCard, fxNudgeCard, fxQuestion } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, JAR, LAB, HILL, mouthAt, dirOf, DEMO, WEST, ridePos, GATE_Z } from "./story";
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


// ---------------- staging helpers ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };
const F_ = (t: number) => Math.round(t * FPS);
const after = (t: number, w: number) => F_(t) >= w - 2; // reactions land 0-3 f before the word
const easeO = (u: number) => 1 - (1 - clamp01(u)) ** 3;
const add = (out: Stage, cam: CamInfo, who: Who, at: V3, fo: FrontOpts, opts: { scale?: number; roll?: number; side?: { dx: number; dz: number; so: SideOpts }; noBlob?: boolean; near?: number } = {}) => {
  if (cam.pos.distanceTo(tmp.set(at[0], at[1] + 1.1, at[2])) < (opts.near ?? 2.6)) return; // nobody pressed against the lens
  const view = opts.side ? viewOf(cam, at[0], at[2], opts.side.dx, opts.side.dz) : { side: false, mirror: false };
  const pl = person(cam, who, at[0], at[1], at[2], view, fo, opts.side?.so ?? {}, opts.scale ?? 1);
  if (opts.roll) pl.roll = opts.roll;
  out.places.push(pl);
  if (!opts.noBlob) blob(out, at[0], at[1], at[2], opts.scale ?? 1);
};
const cheerWave = (t: number, i: number, on: boolean) => (on && i % 3 !== 2 ? q(Math.sin(t * 9 + i * 1.3), 30) : undefined);


const fxAt = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h = w, more: Partial<FxPlace> = {}) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, ...more });
/** a point d metres from `at` toward the lens */
const toCam = (cam: CamInfo, at: V3, d: number): V3 => {
  const v = tmp.set(cam.pos.x - at[0], cam.pos.y - at[1], cam.pos.z - at[2]).normalize();
  return [at[0] + v.x * d, at[1] + v.y * d, at[2] + v.z * d];
};
const burst = (out: Stage, f: number, f0: number, dur: number, at: V3, size: number, col = "#fff3b0") => {
  const u = (f - f0) / dur;
  if (u < 0 || u >= 1) return;
  const b = q(u, 30);
  fxAt(out, `burst${b}|${col}`, 500, 500, (pp) => fxBurst(pp, b, col), at, size);
};
const smooth01 = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };



const ZH: Who = { i: 300, o: ZHANG, okey: "zh" };
const EMP: Who = { i: 301, o: EMPEROR, okey: "emp" };
const RIV: Who[] = [0, 1].map((v) => ({ i: 310 + v, o: RIVAL(v), okey: `riv${v}` }));
const GRD: Who[] = [0, 1, 2].map((v) => ({ i: 320 + v, o: GUARD, okey: "grd" }));
const RID: Who = { i: 330, o: RIDER, okey: "rid" };
const SCI: Who[] = [0, 1, 2, 3].map((v) => ({ i: 400 + v, o: SCIENTIST(v), okey: `sci${v}` }));
const FARM: Who = { i: 420, o: FARMER, okey: "farm" };
const CRT: Who[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((v) => ({ i: 600 + v, o: COURTIER(v), okey: `crt${v % 6}${v > 5 ? "b" : ""}` }));

const J = (d: V3): V3 => [JAR[0] + d[0], D0 + d[1], JAR[2] + d[2]];
const L = (d: V3): V3 => [LAB[0] + d[0], D0 + d[1], LAB[2] + d[2]];
const ZH_AT = J([-1.3, 0, 2.4]), EMP_AT = J([1.0, 0, 3.2]);
const RIV_AT: V3[] = [J([1.6, 0, 3.6]), J([2.2, 0, 2.8])];
/** the court: two groups flanking the path south of the jar (west group x -8..-4, east group x 4..8) */
const COURT: V3[] = [-1, 1].flatMap((s) => [0, 1, 2, 3, 4, 5].map((i) => J([s * 1.7 + (((i * 7) % 3) - 1) * 0.2, 0, 5 + i * 2.0])));
const court = (out: Stage, cam: CamInfo, t: number, expr: (i: number) => Expr, wave = false, only?: (i: number) => boolean) => {
  COURT.forEach((at, i) => { if (only && !only(i)) return; add(out, cam, CRT[i], at, { mode: "stand", expr: expr(i), blink: lidAt(t, 600 + i), wave: cheerWave(t, i, wave), look: at[0] < 0 ? 1 : -1 }); });
};
/** portrait explainer card at CARD_AT, popping in from f0 */
const card = (out: Stage, key: string, draw: (p: Pen) => void, f: number, f0: number) => {
  const pop = q(easeO((f - f0) / 10), 20);
  fxAt(out, `${key}|${pop}`, 900, 1400, draw, CARD_AT, 2.3 * pop + 0.01, 3.58 * pop + 0.01);
};
/** the messenger on his horse (one lit card, x2.2), dust kicked up behind */
const horse = (out: Stage, cam: CamInfo, f: number, at: V3, still: boolean) => {
  const ph = still ? 0 : q(((f / 9) % 1), 9), mirror = -1 * cam.right.z < 0 ? true : false;
  const light = light2D(cam, mirror);
  out.places.push({ key: `horse|${ph}|${+still}|${q(light, 4)}`, draw: (p) => horseRider(p, ph, RIDER, light, 5, +still), x: at[0], y: at[1], z: at[2], scale: 2.2, mirror, size: [900, 1500, 1.5] });
  blob(out, at[0], at[1], at[2], 2.6);
  if (!still) for (let k = 0; k < 3; k++) { const u = q(((f / 12 + k / 3) % 1), 12); fxAt(out, `dust${u}`, 300, 300, (p) => fxPuff(p, u), [at[0] + 0.3, D0 + 0.4 + 0.6 * u, at[2] + 1.6 + 2.4 * u], 1.6 + 1.6 * u, 1.6 + 1.6 * u, { soft: true }); }
};
const LEAVES = ["#e8a03a", "#d9693a", "#c9a43a"];

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "hook": {
      // two courtiers stroll past in the evening; the ball drops and nobody notices
      ([[0, -4.0, 3.2, 1], [3, -2.6, 4.4, 1]] as const).forEach(([i, x0, z, dx], k) => {
        const x = x0 + 0.9 * t * dx;
        add(out, cam, CRT[i], J([x, 0, z]), { mode: "stroll", phase: q(t * 1.6 + k * 0.5, 12), expr: k ? "smile" : "neutral", blink: lidAt(t, 600 + i), look: 1 }, { side: { dx, dz: 0, so: { mode: "march", phase: q(t * 1.6 + k * 0.5, 12), expr: k ? "smile" : "neutral", blink: lidAt(t, 600 + i) } } });
      });
      if (f >= 56 && f < 64) burst(out, f, 56, 8, mouthAt(JAR, WEST, true), 0.7);
      break;
    }
    case "palace": {
      court(out, cam, t, () => "smile");
      for (const x of [-4.5, 4.5]) add(out, cam, GRD[x < 0 ? 0 : 1], [x, D0, GATE_Z - 4.5], { mode: "stand", expr: "stern", blink: lidAt(t, 320 + (x < 0 ? 0 : 1)), look: 0 });
      break;
    }
    case "zhang": {
      add(out, cam, ZH, ZH_AT, { mode: "stand", expr: f >= W.new - 3 ? "grin" : "smile", blink: lidAt(t, 300, [W.new / FPS]), look: 1, wave: f >= W.new - 4 ? 0.9 : undefined });
      break;
    }
    case "reveal": {
      add(out, cam, ZH, ZH_AT, { mode: "stand", expr: "grin", blink: lidAt(t, 300), look: 1 });
      add(out, cam, EMP, EMP_AT, { mode: "stand", expr: f >= W.dragons - 2 ? "shock" : "smile", blink: lidAt(t, 301, [W.dragons / FPS]), look: -1 });
      court(out, cam, t, (i) => (f >= W.eight - 2 ? (i % 2 ? "shock" : "grin") : "smile"));
      break;
    }
    case "ballcu": case "toad": break;
    case "demo": {
      const shaking = f >= W.shakes - 2 && f < W.shakes + 18, landed = f >= 524 - 2;
      const wob = shaking ? 0.06 * Math.sin((f - W.shakes) * 1.9) : 0;
      add(out, cam, ZH, ZH_AT, { mode: "stand", expr: landed ? "grin" : shaking ? "nervous" : "smile", blink: lidAt(t, 300, [W.shakes / FPS]), look: 1, wave: f >= W.points - 3 ? 0.9 : undefined }, { roll: wob });
      add(out, cam, EMP, EMP_AT, { mode: "stand", expr: landed ? "laugh" : shaking ? "shock" : "neutral", blink: lidAt(t, 301, [W.shakes / FPS, 526 / FPS]), look: -1 }, { roll: -wob });
      if (f >= 522 && f < 534) burst(out, f, 522, 12, mouthAt(JAR, DEMO, true), 0.8);
      if (f >= W.points - 3) {
        const d = dirOf(DEMO), m = mouthAt(JAR, DEMO, true), pop = q(easeO((f - W.points + 3) / 10), 20);
        fxAt(out, `arrow${pop}`, 500, 500, (p) => fxArrow(p, pop), [m[0] + d[0] * 1.15, D0 + 0.03, m[2] + d[2] * 1.15], 1.4, 1.4, { flat: true, rot: Math.atan2(-d[0], -d[2]) });
      }
      break;
    }
    case "court": {
      add(out, cam, EMP, J([0.2, 0, 4.0]), { mode: "stand", expr: "laugh", blink: lidAt(t, 301), look: 0, wave: 0.9 });
      add(out, cam, ZH, J([-0.9, 0, 3.2]), { mode: "stand", expr: "grin", blink: lidAt(t, 300), look: 1 });
      court(out, cam, t, (i) => (["laugh", "grin", "smile"] as Expr[])[i % 3], true);
      break;
    }
    case "years": {
      add(out, cam, GRD[2], J([2.5, 0.25, 2.95]), { mode: "sit", expr: "smile_closed", blink: 1, look: -1 }, { noBlob: true });
      fxAt(out, `zzz${q(t, 10)}`, 400, 400, (p) => fxZzz(p, t), J([2.9, 2.0, 2.8]), 0.9);
      for (let k = 0; k < 7; k++) {
        const u = ((t - 20.8) * 0.22 + k / 7) % 1, ph = q((t * 0.7 + k * 0.37) % 1, 12);
        fxAt(out, `leaf${k % 3}|${ph}`, 256, 256, (p) => fxLeaf(p, ph, LEAVES[k % 3]), J([-3 + k * 1.1 + Math.sin(u * 6 + k) * 0.6, 4.2 - 4.0 * u, 1.0 + (k % 3) * 1.1]), 0.28);
      }
      break;
    }
    case "quiet": {
      add(out, cam, GRD[2], J([2.5, 0.25, 2.95]), { mode: "sit", expr: f >= 747 - 2 ? "shock" : "smile_closed", blink: f >= 745 ? 0 : 1, look: -1 });
      add(out, cam, CRT[4], J([-5.5 + 0.5 * (t - 22.3), 0, 6.5]), { mode: "stroll", phase: q(t * 1.4, 12), expr: "neutral", blink: lidAt(t, 604), look: 1 }, { side: { dx: 1, dz: 0, so: { mode: "march", phase: q(t * 1.4, 12), expr: "neutral", blink: lidAt(t, 604) } } });
      if (f >= 743 && f < 755) burst(out, f, 743, 12, mouthAt(JAR, WEST, true), 0.6);
      break;
    }
    case "stops": {
      // everybody freezes mid-step and looks at the jar; nobody felt a thing
      court(out, cam, t, (i) => (i % 3 === 0 ? "shock" : i % 3 === 1 ? "dazed" : "nervous"), false);
      add(out, cam, ZH, ZH_AT, { mode: "stand", expr: "shock", blink: lidAt(t, 300), look: 1 });
      add(out, cam, GRD[2], J([1.4, 0, 3.4]), { mode: "stand", expr: "shock", blink: 0, look: -1 });
      break;
    }
    case "rivals": {
      const glee = f >= W.delighted - 2;
      RIV.forEach((r, k) => add(out, cam, r, RIV_AT[k], { mode: "stand", expr: glee ? (k ? "laugh" : "grin") : "smile", blink: lidAt(t, 310 + k), look: -1, wave: f >= W.broken - 3 && k === 0 ? 0.95 : glee && k ? 0.6 : undefined }));
      add(out, cam, ZH, J([-0.9, 0, 2.9]), { mode: "stand", expr: f >= W.broken - 2 ? "pained" : "nervous", blink: lidAt(t, 300, [W.broken / FPS]), look: 1 });
      break;
    }
    case "gate": {
      for (const x of [-4.5, 4.5]) add(out, cam, GRD[x < 0 ? 0 : 1], [x, D0, GATE_Z - 4.5], { mode: "stand", expr: "shock", blink: lidAt(t, 320 + (x < 0 ? 0 : 1)), look: x < 0 ? 1 : -1 });
      horse(out, cam, f, ridePos(f), false);
      break;
    }
    case "news": {
      const bad = f >= W.earthquake2 - 2;
      add(out, cam, RID, J([0.5, 0, 4.4]), { mode: "stand", expr: "nervous", blink: lidAt(t, 330), look: -1, wave: 0.7 });
      RIV.forEach((r, k) => add(out, cam, r, RIV_AT[k], { mode: "stand", expr: bad ? (k ? "shock" : "pained") : "grin", blink: lidAt(t, 310 + k, [W.earthquake2 / FPS]), look: -1 }));
      add(out, cam, ZH, ZH_AT, { mode: "stand", expr: bad ? "grin" : "nervous", blink: lidAt(t, 300, [W.earthquake2 / FPS]), look: 1, wave: f >= W.west2 - 2 ? 0.85 : undefined });
      add(out, cam, EMP, J([-0.6, 0, 2.4]), { mode: "stand", expr: bad ? "shock" : "neutral", blink: lidAt(t, 301), look: 1 });
      if (f >= W.far - 4) { const pop = q(easeO((f - W.far + 4) / 10), 20), ring = q((t * 0.8) % 1, 12); fxAt(out, `scroll${pop}|${ring}`, 800, 600, (p) => fxScroll(p, pop, ring), J([0.9, 1.95, 4.0]), 1.6, 1.2); }
      break;
    }
    case "card1": {
      const st = f < W.it - 2 ? 0 : 1, u = q(st ? clamp01((f - W.it + 2) / 16) : clamp01((f - 1146) / 34), 30);
      card(out, `wave${st}|${u}`, (p) => fxWaveCard(p, st, u), f, 1137);
      break;
    }
    case "card2": {
      const u = q(clamp01((f - (W.hung - 9)) / 40), 30);
      card(out, `pend${u}`, (p) => fxPendCard(p, u), f, 1200);
      break;
    }
    case "card3": {
      const st = f < W.jerks - 2 ? 0 : 1, u = q(st ? clamp01((f - W.jerks + 2) / 40) : 0, 30), sw = q(st ? smooth01((f - W.jerks) / 22) : 0, 20);
      card(out, `bus${st}|${u}|${sw}`, (p) => fxBusCard(p, st, u, sw), f, 1295);
      break;
    }
    case "card4": {
      const u = q(clamp01((f - (W.moves - 4)) / 30), 30), nd = q(smooth01((f - W.nudges + 3) / 10), 20), dr = q(clamp01((f - (W.ball3 - 4)) / 12), 20);
      card(out, `nudge${u}|${nd}|${dr}`, (p) => fxNudgeCard(p, u, nd, dr), f, 1422);
      break;
    }
    case "lost": {
      for (let k = 0; k < 5; k++) {
        const u = ((t - 52.3) * 0.25 + k / 5) % 1, ph = q((t * 0.7 + k * 0.37) % 1, 12);
        fxAt(out, `leaf${k % 3}|${ph}`, 256, 256, (p) => fxLeaf(p, ph, LEAVES[k % 3]), J([-2 + k * 1.0 + Math.sin(u * 6 + k) * 0.5, 3.4 - 3.3 * u, 0.6 + (k % 2) * 1.2]), 0.26);
      }
      if (f >= W.lost - 3) { const pop = q(easeO((f - W.lost + 3) / 9), 20); fxAt(out, `q${pop}`, 300, 300, (p) => fxQuestion(p, pop), J([0, 1.6, 0]), 0.9); }
      break;
    }
    case "lab": {
      const ok = f >= 1790 - 2;
      ([[-2.4, 1.4], [2.4, 1.6], [-1.5, -1.9], [1.7, -2.0]] as const).forEach(([x, z], k) =>
        add(out, cam, SCI[k], L([x, 0, z]), { mode: "stand", expr: ok ? (k % 2 ? "laugh" : "grin") : k === 1 ? "nervous" : "neutral", blink: lidAt(t, 400 + k, [1790 / FPS]), look: x < 0 ? 1 : -1, wave: ok ? cheerWave(t, k, true) ?? 0.9 : undefined }));
      if (f >= 1788 && f < 1800) burst(out, f, 1788, 12, mouthAt([LAB[0], D0 + 0.35, LAB[2]], 0, true), 0.7);
      break;
    }
    case "finale": {
      const x = HILL[0] - 3 + 0.6 * (t - 60.2);
      add(out, cam, FARM, [x, D0, HILL[2] - 3.1], { mode: "stroll", phase: q(t * 1.5, 12), expr: "whistle", blink: lidAt(t, 420), look: 1 }, { side: { dx: 1, dz: 0, so: { mode: "march", phase: q(t * 1.5, 12), expr: "whistle", blink: lidAt(t, 420) } } });
      break;
    }
  }
  return out;
};
export { FPS };
export const _helpers = { after, toCam, burst, smooth01 }; // shared cast helpers kept for later shots
