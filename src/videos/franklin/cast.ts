// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so spectators cheering in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, KID, folk1783, FRANKLIN, FRANKLIN_CANE, SEA_CAPTAIN, COOK, TAR, RAYLEIGH, Outfit, Expr, FrontOpts, SideOpts,
} from "../../engine/toon";
import { sparkle, fxSparks, fxBang, fxSpoon, fxStream, fxDrop, fxSplat, fxWindLines, fxLeaf, fxDuck, fxBucket, fxSlop, fxPuddle, fxRomanCard, fxCaneCard, fxWindCard, fxFilmCard, fxClothCard, fxMoleculeCard, fxInset } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, PARK, STREET, STUDY, SEA, DECK, LAB, NEAR_AT, FAR_AT, TROUGH, DESK_Y, SHIPS, shipDrift, walkAt, walkU } from "./story";
const OP_AT: V3 = [0.05, 0, 1.15];
import { NOINK } from "../../engine/ink";
import type { LightName } from "../../engine/lights";
import { cardShade, blobMaterial, CARD_K } from "../../engine/cardshade";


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
let LNAME: LightName = "day";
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
const CONTACT: Record<LightName, [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], night: [0.3, 0.34, 0.5], lamp: [0.3, 0.28, 0.4] };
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

// ---------------- the Franklin cast ----------------
const FR: Who = { i: 700, o: FRANKLIN, okey: "frank" };
const FRC: Who = { i: 700, o: FRANKLIN_CANE, okey: "frankc" };
const CAPT: Who = { i: 710, o: SEA_CAPTAIN, okey: "seacapt" };
const COOKW: Who = { i: 711, o: COOK, okey: "cook" };
const TARS: Who[] = [0, 1, 2].map((v) => ({ i: 712 + v, o: TAR(v), okey: `tar${v}` }));
const RAY: Who = { i: 720, o: RAYLEIGH, okey: "ray" };
const FOLK: Who[] = [0, 1, 2, 3, 4, 5].map((v) => ({ i: 730 + v, o: folk1783(v), okey: `folk${v}` }));
const MOM: Who = { i: 740, o: folk1783(1), okey: "lady" };
const KIDW: Who = { i: 741, o: KID, okey: "kid" };

const at_ = (o: V3) => (d: V3): V3 => [o[0] + d[0], D0 + d[1], o[2] + d[2]];
const P_ = at_(PARK), ST_ = at_(STREET), SY_ = at_(STUDY), DK_ = at_(DECK), LB_ = at_(LAB), SE_ = at_(SEA);
const above = (a: V3, dy: number): V3 => [a[0], a[1] + dy, a[2]];
/** a point offset from `at`: `r` metres toward screen right, `up` metres up, `fwd` metres toward the lens */
const off = (cam: CamInfo, at: V3, r: number, up: number, fwd = 0.12): V3 => toCam(cam, [at[0] + cam.right.x * r, at[1] + up, at[2] + cam.right.z * r], fwd);
const bang = (out: Stage, f: number, f0: number, at: V3, size = 0.55) => {
  if (f < f0 || f > f0 + 34) return;
  const pop = q(easeO((f - f0) / 8), 20);
  fxAt(out, `bang${pop}`, 400, 400, (p) => fxBang(p, pop), at, size);
};
/** portrait explainer card at CARD_AT, popping in from f0 */
const card = (out: Stage, key: string, draw: (p: Pen) => void, f: number, f0: number) => {
  const pop = q(easeO((f - f0) / 10), 20);
  fxAt(out, `${key}|${pop}`, 900, 1400, draw, CARD_AT, 2.3 * pop + 0.01, 3.58 * pop + 0.01);
};
/** Franklin (or another) standing, with blinks across expression swaps */
const man = (out: Stage, cam: CamInfo, who: Who, at: V3, t: number, expr: Expr, more: Partial<FrontOpts> = {}, swaps: number[] = [], scale = 1, near = 2.2) =>
  add(out, cam, who, at, { mode: "stand", expr, blink: lidAt(t, who.i, swaps.map((w) => w / FPS)), look: 1, ...more }, { near, scale });
/** someone walking along (dx, dz) */
const walker = (out: Stage, cam: CamInfo, who: Who, at: V3, t: number, dx: number, dz: number, expr: Expr, rate = 1.9, scale = 1) => {
  const ph = q((t * rate + who.i * 0.31) % 1, 12), blink = lidAt(t, who.i);
  add(out, cam, who, at, { mode: "stroll", phase: ph, expr, blink }, { side: { dx, dz, so: { phase: ph, expr, blink } }, scale });
};
/** the teaspoon in Franklin's raised hand; tip 0..1 pours its stream down */
const spoon = (out: Stage, cam: CamInfo, at: V3, t: number, tip: number, to?: V3 | "none") => {
  const tq = q(tip, 10);
  fxAt(out, `spoon${tq}`, 600, 420, (p) => fxSpoon(p, tq), off(cam, at, 0.6, 1.355, 0.04), 0.55, 0.385);
  if (tip <= 0.3 || to === "none") return;
  if (!to) { const u = q((tip - 0.3) / 0.7, 10), ph = q(t % 1, 15); fxAt(out, `stream${u}|${ph}`, 200, 600, (p) => fxStream(p, u, ph * 4), off(cam, at, 0.77, 0.64, 0.06), 0.4, 1.2); return; }
  // pouring onto the water: a chain of drops arcing from the spoon's lip
  const lip = off(cam, at, 0.77, 1.22, 0.06);
  for (let k = 0; k < 8; k++) {
    const u = (t * 1.5 + k / 8) % 1;
    fxAt(out, "drop", 120, 120, (p) => fxDrop(p), [lip[0] + (to[0] - lip[0]) * u, lip[1] + (to[1] - lip[1]) * u + 0.45 * Math.sin(Math.PI * u), lip[2] + (to[2] - lip[2]) * u], 0.13);
  }
};
const duck = (out: Stage, cam: CamInfo, at: V3, t: number, i: number, size = 0.7, cross = false) =>
  fxAt(out, `duck|${cross}`, 400, 300, (p) => fxDuck(p, cross), toCam(cam, above(at, 0.26 * (size / 0.7) + 0.015 * Math.sin(t * 3 + i)), 0.05), size, size * 0.75);
/** gusts of white wind lines and tumbling leaves round a point */
const windy = (out: Stage, cam: CamInfo, t: number, c: V3, n = 4) => {
  for (let k = 0; k < n; k++) {
    const ph = q((t * 0.9 + k * 0.27) % 1, 15);
    fxAt(out, `wl${ph}`, 600, 300, (p) => fxWindLines(p, ph), [c[0] - 3 + k * 2.1, c[1] + 0.9 + (k % 3) * 0.75, c[2] + 1.2 + (k % 2) * 1.6], 1.5, 0.75);
  }
  for (let k = 0; k < 6; k++) {
    const u = (t * 0.55 + k / 6) % 1, a = q((t * 1.5 + k * 0.3) % 1, 8);
    fxAt(out, `leaf${a}|${k % 2}`, 120, 120, (p) => fxLeaf(p, a * Math.PI * 2, k % 2 ? "#d9a441" : "#8fbf4a"), [c[0] - 4 + 8 * u, c[1] + 0.35 + 1.9 * hh(k, 3) + 0.3 * Math.sin(u * 14), c[2] + 0.4 + 2 * hh(k, 5)], 0.16);
  }
};

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "hook": {
      const at = P_(NEAR_AT), calm = f >= W.flattened - 3;
      man(out, cam, FR, at, t, f >= W.teaspoon - 2 ? "grin" : calm ? "smile" : "neutral", { wave: 0.2, look: 1 }, [W.flattened, W.teaspoon]);
      spoon(out, cam, at, t, smooth01((f - (W.teaspoon - 3)) / 12) * 0.85, P_([-2.6, 0.12, -3.6]));
      duck(out, cam, P_([2.6, 0, -0.8]), t, 1, 0.75, f < W.pond);
      duck(out, cam, P_([-7.5, 0, 3]), t, 2, 0.75);
      if (f < W.flattened) windy(out, cam, t, P_([0, 0, -3]), 3);
      break;
    }
    case "london": {
      if (f < W.famous - 2) {
        const z = -2.2 - (f - 123) * 0.035;
        man(out, cam, FRC, ST_([-0.35, 0, z]), t, "smile", { mode: "stroll", phase: q((t * 1.8) % 1, 12), look: 0 });
        walker(out, cam, FOLK[0], ST_([-3.4 + (f - 123) * 0.03, 0, 3.5]), t, 1, 0, "neutral");
        walker(out, cam, FOLK[1], ST_([3.2 - (f - 123) * 0.028, 0, 6]), t, -1, 0, "smile_closed");
        walker(out, cam, FOLK[2], ST_([2.6, 0, 11 - (f - 123) * 0.02]), t, 0, -1, "neutral");
      } else {
        const test = f >= W.tests - 2;
        man(out, cam, FR, SY_(OP_AT), t, test ? "grin" : "smile", { look: 1, headTilt: test ? 0 : 0.14, wave: test ? cheerWave(t, 0, true) : undefined }, [W.tests], 1, 1.4);
        bang(out, f, W.everything - 3, SY_([0.42, 2.2, 1.0]), 0.38);
        if (f >= W.scientist - 2) { const u = q((t * 2.6) % 1, 12); fxAt(out, `spk${u}`, 500, 500, (p) => fxSparks(p, u, 3), SY_([-0.9, DESK_Y + 0.38, 0.62]), 0.42); }
      }
      break;
    }
    case "fleet": {
      // greasy trails glinting in the two smooth wakes
      if (f >= W.strangely - 3) for (let k = 0; k < 6; k++) {
        const i = k % 2, u = (t * 0.5 + k / 6) % 1;
        if (u < 0.5) { const sz = q(1 - Math.abs(u - 0.25) * 4, 8); fxAt(out, `glint${sz}`, 200, 200, (p) => sparkle(p, 100, 100, 20 + 70 * sz, "#ffffff"), SE_([SHIPS[i][0] + (hh(k, 2) - 0.5) * 2.6, 0.4, SHIPS[i][2] + shipDrift(f) - 8 - 3.6 * k]), 0.9); }
      }
      break;
    }
    case "deck": {
      if (f < W.cooks - 3) {
        const ex = f >= W.explanation - 2;
        man(out, cam, CAPT, DK_([0.72, 0, 1.15]), t, ex ? "smile" : "neutral", { look: -1, wave: ex ? cheerWave(t, 1, true) : undefined }, [W.explanation]);
        man(out, cam, FR, DK_([-0.62, 0, 0.9]), t, ex ? "neutral" : "nervous", { look: 1, headTilt: 0.14 });
        man(out, cam, TARS[0], DK_([2.2, 0, 1.9]), t, "neutral", { look: -1 });
      } else {
        const tip = smooth01((f - (W.tipped - 4)) / 12), at = DK_([0.75, 0, 1.95]);
        man(out, cam, COOKW, at, t, f >= W.tipped - 2 ? "grin" : "smile_closed", { look: 1 }, [W.tipped]);
        man(out, cam, TARS[1], DK_([2.35, 0, 1.2]), t, f >= W.greasy - 2 ? "pained" : "neutral", { look: -1 }, [W.greasy]);
        const a = q(tip, 12);
        const bk = off(cam, at, 0.55, 1.15, 0.25);
        fxAt(out, `bucket${a}`, 400, 400, (p) => fxBucket(p, a), bk, 0.6, 0.6);
        if (tip > 0.45) { const u = q(smooth01((f - (W.tipped + 2)) / 14), 12), ph = q(t % 1, 15); fxAt(out, `slop${u}|${ph}`, 300, 700, (p) => fxSlop(p, u, ph * 3), off(cam, at, 0.95, 0.2, 0.25), 0.9, 2.1); }
        if (f >= W.overboard - 2) { const u = q(clamp01((f - W.overboard + 2) / 16), 12); if (u < 1) fxAt(out, `spl${u}`, 500, 500, (p) => fxBurst(p, u, "#e8d878"), DK_([2.0, -0.7, 3.1]), 1.5); }
      }
      break;
    }
    case "roman": {
      const c = q(smooth01((f - (W.poured - 3)) / (W.bottom - W.poured)), 24), ph = q((t % 4) / 4, 60);
      card(out, `roman${c}|${ph}`, (p) => fxRomanCard(p, c, ph * 4), f, W.and - 4);
      break;
    }
    case "march": {
      if (f < W.choppy - 3) {
        const u = clamp01((f - 600) / (W.choppy - 603));
        const at = P_([-2.3 + 2.4 * u, 0, -6.4]);
        if (f >= W.franklin2 - 2) walker(out, cam, FR, at, t, 1, 0, "smile", 2.6);
        else walker(out, cam, FR, at, t, 1, 0, "neutral", 2.2);
        walker(out, cam, MOM, P_([2.7 - (f - 600) * 0.008, 0, -4.9]), t, -1, 0, "nervous", 1.6);
      } else {
        const oil = f >= W.little - 2;
        man(out, cam, FR, P_(NEAR_AT), t, oil ? "smile" : "neutral", { look: 1, wave: oil ? 0.2 : undefined }, [W.little]);
        if (oil) spoon(out, cam, P_(NEAR_AT), t, 0);
        duck(out, cam, P_([1.7, 0, -2.2]), t, 3, 0.7, true);
      }
      windy(out, cam, t, P_([0, 0, -7]), 5);
      break;
    }
    case "pourNear": {
      const at = P_([-0.9, 0, -6.0]), blown = f >= W.wind - 2, hit = f >= W.back - 1;
      man(out, cam, FR, at, t, hit ? "pained" : blown ? "shock" : f >= W.near - 2 ? "smile" : "neutral", { look: 1, wave: hit ? undefined : 0.2, headTilt: hit ? -0.18 : 0 }, [W.wind, W.back]);
      const tip = hit ? 0 : smooth01((f - (W.pours - 3)) / 12);
      if (!hit) spoon(out, cam, at, t, tip * 0.8, "none");
      // drops fly out to the water, then the wind brings them back at him
      const hand = off(cam, at, 0.75, 1.27), water = P_([0.2, 0.2, -3.0]), chest: V3 = off(cam, at, 0.02, 1.2, 0.15);
      for (let k = 0; k < 9; k++) {
        const o = (f - (W.pours + 2 + k * 2)) / 16;
        if (o >= 0 && o < 1) fxAt(out, "drop", 120, 120, (p) => fxDrop(p), [hand[0] + (water[0] - hand[0]) * o, hand[1] + (water[1] - hand[1]) * o + 0.8 * Math.sin(Math.PI * o), hand[2] + (water[2] - hand[2]) * o], 0.15);
        const b = (f - (W.blows - 6 + k * 1.5)) / (W.back - W.blows + 5);
        if (b >= 0 && b < 1) fxAt(out, "drop", 120, 120, (p) => fxDrop(p), [water[0] + (chest[0] - water[0]) * b + (hh(k, 7) - 0.5) * 0.5, water[1] + (chest[1] - water[1]) * b + 0.7 * Math.sin(Math.PI * b) + (hh(k, 9) - 0.5) * 0.4, water[2] + (chest[2] - water[2]) * b], 0.24);
      }
      if (f >= W.blows - 6 && f < W.back + 12) for (let k = 0; k < 3; k++) {
        const ph = q((t * 2.4 + k / 3) % 1, 15);
        fxAt(out, `wl${ph}`, 600, 300, (p) => fxWindLines(p, ph), off(cam, at, -0.55 + 0.2 * k, 0.95 + 0.42 * k, 0.4), 0.9, 0.45);
      }
      if (hit) {
        const u = q(clamp01((f - W.back + 1) / 10), 10);
        fxAt(out, `splatA${u}`, 400, 300, (p) => fxSplat(p, u), off(cam, at, -0.05, 1.08, 0.3), 0.55, 0.41);
        fxAt(out, `splatB${u}`, 400, 300, (p) => fxSplat(p, u * 0.6), off(cam, at, 0.26, 1.78, 0.32), 0.27, 0.2);
      }
      windy(out, cam, t, P_([0, 0, -5.5]), blown ? 5 : 3);
      break;
    }
    case "walk": {
      if (f < W.to - 3) {
        const u = walkU(f), a = walkAt(u), b = walkAt(u + 0.02);
        walker(out, cam, FR, P_(a), t, b[0] - a[0], b[2] - a[2], "stern", 3.2, 2.4);
        windy(out, cam, t, P_([4, 2, 4]), 3);
      } else if (f < W.tries - 4) {
        const u = walkU(f), a = walkAt(u), b = walkAt(u + 0.02);
        walker(out, cam, FR, P_(u > 0.995 ? FAR_AT : a), t, b[0] - a[0] || -1, b[2] - a[2], "smile", 2.8);
        windy(out, cam, t, P_([0, 0, 28]), 3);
      } else {
        man(out, cam, FR, P_(FAR_AT), t, f >= W.again - 2 ? "smile" : "neutral", { wave: 0.2 }, [W.again]);
        spoon(out, cam, P_(FAR_AT), t, 0);
        windy(out, cam, t, P_([0, 0, 28]), 3);
      }
      break;
    }
    case "spread": {
      if (f < W.it - 3) {
        const tip = smooth01((f - (W.teaspoon2 - 3)) / 12) * 0.9;
        man(out, cam, FR, P_(FAR_AT), t, f >= W.teaspoon2 - 2 ? "smile_closed" : "smile", { wave: 0.2 }, [W.teaspoon2]);
        spoon(out, cam, P_(FAR_AT), t, tip, P_([-0.5, 0.12, 27.6]));
      } else {
        const big = f < W.as - 3;
        man(out, cam, FR, P_(FAR_AT), t, "grin", { wave: f >= W.half - 2 ? cheerWave(t, 0, true) : undefined }, [], big ? 2.2 : 1.25);
        if (!big) { duck(out, cam, P_([2.4, 0, 0.5]), t, 4, 0.85); duck(out, cam, P_([-3.0, 0, 6]), t, 5, 0.85); if (f >= W.mirror - 3) for (let k = 0; k < 4; k++) { const sz = q(Math.abs(Math.sin(t * 4 + k * 1.7)), 6); fxAt(out, `mg${sz}`, 200, 200, (p) => sparkle(p, 100, 100, 25 + 60 * sz, "#ffffff"), P_([-4 + k * 2.6, 0.35, -2 + (k % 2) * 5]), 0.7); } }
      }
      break;
    }
    case "luckily": {
      const ev = f >= W.every - 2;
      man(out, cam, FR, P_(NEAR_AT), t, ev ? "laugh" : "grin", { look: 1, wave: ev ? cheerWave(t, 0, true) : 0.2 }, [W.every]);
      spoon(out, cam, P_(NEAR_AT), t, 0);
      duck(out, cam, P_([0.9, 0, -2.4]), t, 6, 0.75);
      break;
    }
    case "unluckily": {
      if (f < W.oil4 - 3) {
        const un = f >= W.everyone - 2;
        man(out, cam, MOM, P_([12.75, 0, -9.3]), t, un ? "nervous" : "smile", { look: -1 }, [W.everyone]);
        man(out, cam, KIDW, P_([13.4, 0, -10.2]), t, un ? "shock" : "neutral", { look: -1 }, [W.nearby]);
        man(out, cam, FOLK[3], P_([14.15, 0, -8.5]), t, un ? "pained" : "neutral", { look: -1 }, [W.everyone]);
        const u = clamp01((f - 1139) / 70), at = P_([9.4 + 2.2 * u, 0, -9.7]);
        if (u < 1) walker(out, cam, FRC, at, t, 1, 0, "grin", 2.4);
        else man(out, cam, FRC, at, t, "grin", { look: 1 });
        bang(out, f, W.nearby - 3, P_([13.4, 1.9, -10.2]), 0.45);
      } else if (f < W.ready - 3) {
        const fill = q(smooth01((f - (W.oil4 - 3)) / 30), 20), ph = q(t % 2, 12);
        card(out, `cane${fill}|${ph}`, (p) => fxCaneCard(p, fill, ph), f, W.oil4 - 3);
      } else {
        const calm = q(smooth01((f - (W.pond3 - 4)) / 10), 10), ph = q(t % 1, 12);
        fxAt(out, `puddle${calm}|${ph}`, 400, 300, (p) => fxPuddle(p, calm, ph * 3), P_([-11.4, 0.035, -11.2]), 2.3, 1.7, { flat: true });
        const at = P_([-10.55, 0, -10.75]);
        man(out, cam, FRC, at, t, f >= W.pond3 - 2 ? "laugh" : "grin", { look: 1, wave: 0.2 }, [W.pond3]);
        spoon(out, cam, at, t, smooth01((f - (W.pond3 - 8)) / 8) * 0.85);
        duck(out, cam, P_([-11.75, -0.12, -11.35]), t, 7, 0.62, true);
        man(out, cam, KIDW, P_([-12.35, 0, -9.7]), t, "nervous", { look: 1 });
      }
      break;
    }
    case "windcard": {
      const gr = q(smooth01((f - (W.grabbing - 4)) / 40), 24), ph = q((t % 20) / 20, 600);
      card(out, `wind${gr}|${ph}`, (p) => fxWindCard(p, gr, ph * 20), f, 1317);
      break;
    }
    case "filmcard": {
      const sp = q(smooth01((f - (W.spreads3 - 4)) / 48), 24), sl = q(smooth01((f - (W.cant - 4)) / 14), 12), ph = q((t % 20) / 20, 600);
      card(out, `film${sp}|${sl}|${ph}`, (p) => fxFilmCard(p, sp, sl, ph * 20), f, 1424);
      break;
    }
    case "clothcard": {
      const re = q(smooth01((f - (W.trying - 4)) / 40), 20), sl = q(clamp01((f - (W.slide - 3)) / (W.off - W.slide + 8)), 20), ph = q((t % 20) / 20, 600);
      card(out, `cloth${re}|${sl}|${ph}`, (p) => fxClothCard(p, re, sl, ph * 20), f, 1549);
      break;
    }
    case "rayleigh": {
      const meas = f >= W.measured - 2;
      man(out, cam, RAY, LB_([0.0, 0, 1.2]), t, f >= W.really - 2 ? "smile" : meas ? "smile_closed" : "neutral", { look: 0, headTilt: meas ? 0.2 : 0.05, wave: meas ? undefined : f >= W.rayleigh - 2 ? 0.1 : undefined }, [W.measured, W.really], 1, 1.4);
      const drop = (f - (W.measured - 1)) / 9, top = LB_([TROUGH[0], TROUGH[1] + 0.42, TROUGH[2]]);
      if (f >= W.lord - 2 && f < W.measured + 8) fxAt(out, "drop", 120, 120, (p) => fxDrop(p, "#c9a82c"), [top[0], top[1] - 0.4 * clamp01(drop) ** 2, top[2]], 0.09);
      bang(out, f, W.really - 3, LB_([0.46, 2.22, 1.0]), 0.34);
      break;
    }
    case "molecard": {
      const on = q(smooth01((f - (W.about - 4)) / 28), 24), mk = q(smooth01((f - (W.thick - 4)) / 14), 14), ph = q((t % 20) / 20, 600);
      card(out, `mole${on}|${mk}|${ph}`, (p) => fxMoleculeCard(p, on, mk, ph * 20), f, 1796);
      break;
    }
    case "finale": {
      const at = P_(NEAR_AT), deep = f >= W.deep - 2;
      man(out, cam, FRC, at, t, deep ? "grin" : f >= W.calmed - 2 ? "smile" : "smile_closed", { look: 1 }, [W.calmed, W.deep]);
      duck(out, cam, P_([0.35, 0, -1.4]), t, 8, 0.75);
      duck(out, cam, P_([-3.6, 0, 2.5]), t, 9, 0.75);
      if (f >= W.layer - 3) {
        const pop = q(easeO((f - (W.layer - 3)) / 10) * (1 + 0.14 * Math.max(0, 1 - Math.abs(f - W.deep - 3) / 6)), 40), ph = q((t % 4) / 4, 80);
        fxAt(out, `inset${pop}|${ph}`, 600, 600, (p) => fxInset(p, Math.min(1, pop), ph * 4), P_([-0.36, 2.62, -6.1]), 1.5 * Math.max(1, pop), 1.5 * Math.max(1, pop));
      }
      break;
    }
  }
  return out;
};
export { FPS };
export const _helpers = { after, burst }; // shared cast helpers kept for later shots
void SKINS;
