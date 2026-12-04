// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so spectators cheering in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, townsfolk, ropeman, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxSparks, fxBang, fxPuff, fxHeat, fxThermo, fxPetal, fxTowel, fxDrip, fxFallCard, fxNiagaraCard, fxJiggleCard, fxHeatCard, fxClipCard, fxMedalCard, fxLabel } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, VALLEY, STREET, SHOP, NEAR_AT, AMELIA_AT, ROAD_Z, BENCH_Y, THERMO_TOP } from "./story";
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

// ---------------- the honeymoon cast (our own caricatures, not likenesses) ----------------
/** Joule: a young brewer's son in a bottle-green coat, top hat, brown beard; bare-headed in his workshop */
const JOULE_O: Outfit = { jacket: "#2f5f4a", pants: "#5a5048", boots: "#2b2730", hat: "tophat", beard: "#6a4428", moustache: "#6a4428", skin: SKINS[0], buttons: "#e8c45a" };
const JOULE_SHOP_O: Outfit = { ...JOULE_O, hat: "hair", hair: "#6a4428" };
/** Amelia: rose dress, plum jacket, bonnet */
const AMELIA_O: Outfit = { jacket: "#8c4a7a", pants: "#e9a0b8", dress: "#e9a0b8", boots: "#5a3b2a", hat: "bonnet", skin: SKINS[1] };
/** William Thomson: a very young scientist in a blue coat, ginger hair */
const THOMSON_O: Outfit = { jacket: "#3f6fb5", pants: "#d8cfb8", boots: "#2b2730", hat: "hair", hair: "#b5652a", skin: SKINS[2] };
const JOULE: Who = { i: 800, o: JOULE_O, okey: "joule" };
const JOULE_SHOP: Who = { i: 800, o: JOULE_SHOP_O, okey: "jouleShop" };
const AMELIA: Who = { i: 801, o: AMELIA_O, okey: "amelia" };
const THOMSON: Who = { i: 802, o: THOMSON_O, okey: "thomson" };
const FOLK: Who[] = [0, 1, 2, 3, 4, 5].map((v) => ({ i: 810 + v, o: townsfolk(v), okey: `folk${v}` }));
const BREWER: Who = { i: 820, o: ropeman(1), okey: "brewer" };

const at_ = (o: V3) => (d: V3): V3 => [o[0] + d[0], D0 + d[1], o[2] + d[2]];
const P_ = at_(VALLEY), ST_ = at_(STREET), SH_ = at_(SHOP);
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
/** someone standing, with blinks across expression swaps */
const man = (out: Stage, cam: CamInfo, who: Who, at: V3, t: number, expr: Expr, more: Partial<FrontOpts> = {}, swaps: number[] = [], scale = 1, near = 2.2) =>
  add(out, cam, who, at, { mode: "stand", expr, blink: lidAt(t, who.i, swaps.map((w) => w / FPS)), look: 1, ...more }, { near, scale });
/** someone walking along (dx, dz) */
const walker = (out: Stage, cam: CamInfo, who: Who, at: V3, t: number, dx: number, dz: number, expr: Expr, rate = 1.9, scale = 1) => {
  const ph = q((t * rate + who.i * 0.31) % 1, 12), blink = lidAt(t, who.i);
  add(out, cam, who, at, { mode: "stroll", phase: ph, expr, blink }, { side: { dx, dz, so: { phase: ph, expr, blink } }, scale });
};
/** the thermometer in Joule's raised right hand (the arm is up when he stands with `wave`); pop 0..1 grows it in */
const thermo = (out: Stage, cam: CamInfo, at: V3, level: number, wet = 0, pop = 1, up = 0) => {
  if (pop < 0.02) return;
  const lq = q(level, 40), wq = q(wet, 4);
  fxAt(out, `thermo${lq}|${wq}`, 200, 700, (p) => fxThermo(p, lq, wq), off(cam, at, 0.36, 1.69 + up, 0.06), 0.15 * pop, 0.52 * pop);
};
/** petals drifting down round (c), each fading in and out over its fall so nothing pops */
const petals = (out: Stage, t: number, c: V3, n = 16) => {
  const cols = ["#f6b8c8", "#ffffff", "#f6d36b", "#c9a0e8"];
  for (let k = 0; k < n; k++) {
    const u = (t * 0.42 + k / n) % 1, s = Math.sin(Math.PI * u);
    fxAt(out, `petal${k % 4}`, 120, 120, (p) => fxPetal(p, cols[k % 4]), [c[0] - 1.6 + 3.2 * hh(k, 3) + 0.25 * Math.sin(t * 2 + k), c[1] + 2.9 - 2.6 * u, c[2] - 0.6 + 1.2 * hh(k, 5)], 0.17 * s + 0.005, 0.17 * s + 0.005, { rot: t * 3 + k });
  }
};
/** spray drifting over (c): soft puffs born, swelling and fading */
const spray = (out: Stage, t: number, c: V3, n = 6, size = 1.4) => {
  for (let k = 0; k < n; k++) {
    const u = (t * 0.35 + k / n) % 1, a = q(Math.sin(Math.PI * u) * 0.42, 10);
    fxAt(out, `spray${a}`, 300, 300, (p) => fxPuff(p, 0.3, `214,236,255`), [c[0] + (hh(k, 2) - 0.5) * 2.4 + u * 0.8, c[1] + 0.4 + 1.6 * hh(k, 4) + u * 0.6, c[2] + (hh(k, 6) - 0.5) * 0.8], size * (0.6 + 0.6 * u) * (a / 0.42 + 0.05), size * (0.6 + 0.6 * u) * (a / 0.42 + 0.05), { soft: true });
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
      const jo = P_(NEAR_AT), am = P_(AMELIA_AT), cu = f >= W.thermometer - 3;
      const pop = q(easeO((f - (W.thermometer - 2)) / 8), 20), point = f >= W.waterfalls - 2;
      man(out, cam, JOULE, jo, t, point ? "grin" : f >= W.honeymoon - 2 ? "smile_closed" : cu ? "smile" : "smile", { look: point ? -1 : 1, wave: cu ? (point ? 0.6 : 0.2) : undefined }, [W.thermometer, W.honeymoon, W.waterfalls]);
      man(out, cam, AMELIA, am, t, f >= W.waterfalls - 2 ? "grin" : f >= W.honeymoon - 2 ? "smile_closed" : "smile", { look: 1 }, [W.honeymoon, W.waterfalls]);
      if (cu) thermo(out, cam, jo, 0.4, 0, pop, point ? 0.08 : 0);
      if (cu) bang(out, f, W.temperature - 3, off(cam, am, -0.05, 2.05, 0.1), 0.34);
      break;
    }
    case "street": {
      const z = -2.0 - (f - 163) * 0.032;
      man(out, cam, JOULE, ST_([-0.4, 0, z]), t, f >= W.brewers - 2 ? "grin" : "smile", { mode: "stroll", phase: q((t * 1.8) % 1, 12), look: 0 }, [W.brewers]);
      walker(out, cam, FOLK[0], ST_([-3.2 + (f - 163) * 0.03, 0, 3.5]), t, 1, 0, "neutral");
      walker(out, cam, FOLK[1], ST_([3.1 - (f - 163) * 0.028, 0, 6.5]), t, -1, 0, "smile_closed");
      walker(out, cam, BREWER, ST_([-4.2, 0, 9 - (f - 163) * 0.022]), t, 0, -1, "neutral");
      man(out, cam, FOLK[2], ST_([3.6, 0, 13]), t, "neutral", { look: -1 });
      break;
    }
    case "shop": {
      if (f < W.tested - 3) {
        const idea = f >= W.idea - 2, mv = f >= W.movement - 2;
        man(out, cam, JOULE_SHOP, SH_([0.5, 0, 1.2]), t, mv ? "grin" : idea ? "shock" : "stern", { look: 1, headTilt: idea ? 0 : -0.12, wave: mv ? cheerWave(t, 0, true) : undefined }, [W.idea, W.movement], 1, 1.4);
        bang(out, f, W.idea - 3, SH_([0.1, 2.15, 1.05]), 0.38);
        if (f >= W.heat - 3) { const u = q((t * 2.2) % 1, 12); fxAt(out, `heat${u}`, 300, 400, (p) => fxHeat(p, u * 2.2), SH_([0.95, 1.95, 1.0]), 0.34, 0.45); }
      } else if (f < W.very - 3) {
        const warm = f >= W.warms - 2;
        man(out, cam, JOULE_SHOP, SH_([-0.55, 0, 1.25]), t, warm ? "grin" : f >= W.spin - 2 ? "smile" : "smile_closed", { look: 1, headTilt: 0.15 }, [W.spin, W.warms], 1, 1.4);
        if (warm) { const u = q((t * 1.5) % 1, 12); fxAt(out, `heatv${u}`, 300, 400, (p) => fxHeat(p, u * 1.5), SH_([0.0, BENCH_Y + 0.62, 0.5]), 0.22, 0.3); }
      } else {
        const sp = f >= W.slightly + 6;
        if (sp) { const pop = q(easeO((f - W.slightly - 6) / 8), 10); fxAt(out, `tiny${pop}`, 200, 200, (p) => sparkle(p, 100, 100, 70 * pop, "#fff3b0"), SH_([0.135, THERMO_TOP - 0.17, 0.53]), 0.05, 0.05); }
      }
      break;
    }
    case "fallcard": {
      const warm = q(smooth01((f - (W.warmer - 4)) / 30), 20), tall = q(smooth01((f - (W.drop - 4)) / (W.feet - W.drop + 10)), 24), step = q(smooth01((f - (W.whole - 4)) / 12), 12), ph = q((t % 20) / 20, 600);
      card(out, `fall${warm}|${tall}|${step}|${ph}`, (p) => fxFallCard(p, warm, tall, step, ph * 20), f, 453);
      break;
    }
    case "niagara": {
      const nu = q(smooth01((f - (W.fifth - 4)) / 16), 16), ph = q((t % 20) / 20, 600);
      card(out, `niag${nu}|${ph}`, (p) => fxNiagaraCard(p, nu, ph * 20), f, 697);
      break;
    }
    case "wedding": {
      if (f < W.newlyweds - 3) {
        const jo = ST_([-0.42, 0.24, 56.5]), am = ST_([0.42, 0.24, 56.55]), named = f >= W.amelia - 2;
        man(out, cam, JOULE, jo, t, named ? "grin" : "smile_closed", { look: 1 }, [W.amelia]);
        man(out, cam, AMELIA, am, t, named ? "laugh" : "grin", { look: -1, wave: named ? cheerWave(t, 1, true) : undefined }, [W.amelia]);
        man(out, cam, FOLK[3], ST_([-1.9, 0, 54.6]), t, "laugh", { look: 1, wave: cheerWave(t, 3, true) });
        man(out, cam, FOLK[4], ST_([2.0, 0, 54.8]), t, "grin", { look: -1, wave: cheerWave(t, 4, true) });
        man(out, cam, FOLK[0], ST_([-2.5, 0, 57.4]), t, "grin", { look: 1, wave: cheerWave(t, 5, true) });
        man(out, cam, FOLK[5], ST_([2.55, 0, 57.3]), t, "laugh", { look: -1 });
        man(out, cam, FOLK[1], ST_([-1.25, 0, 52.4]), t, "smile", { look: 1, wave: cheerWave(t, 6, true) }, [], 1, 1.4);
        petals(out, t, ST_([0, 0, 56.0]), 26);
      } else {
        const u = clamp01((f - (W.newlyweds - 3)) / 60), x = -11 + 3.0 * u;
        walker(out, cam, JOULE, P_([x, 0, ROAD_Z + 0.1]), t, 1, 0, "smile", 1.8);
        walker(out, cam, AMELIA, P_([x - 1.0, 0, ROAD_Z - 0.25]), t, 1, 0, "smile_closed", 1.8);
      }
      break;
    }
    case "alps": {
      if (f < W.fresh - 3) break;
      const jo = P_(NEAR_AT), am = P_(AMELIA_AT);
      if (f < W.waterfalls2 - 3) {
        man(out, cam, AMELIA, am, t, f >= W.air - 2 ? "relief" : "smile_closed", { look: 1, headTilt: 0.12 }, [W.air]);
        man(out, cam, JOULE, jo, t, f >= W.mountain - 2 ? "smile_closed" : "smile", { look: -1 }, [W.mountain]);
      } else {
        const lots = f >= W.lots - 2;
        man(out, cam, AMELIA, am, t, lots ? "laugh" : "grin", { look: 1 }, [W.lots]);
        man(out, cam, JOULE, jo, t, lots ? "laugh" : "grin", { look: -1, wave: cheerWave(t, 0, lots) ?? 0.2 }, [W.lots]);
        thermo(out, cam, jo, 0.4, 0, q(easeO((f - (W.waterfalls2 - 2)) / 8), 20));
      }
      break;
    }
    case "road": {
      const jo = P_([2.4, 0, ROAD_Z + 0.05]), am = P_([1.35, 0, ROAD_Z - 0.25]);
      const u = clamp01((f - 1006) / 28), th = P_([6.6 - 2.7 * u, 0, ROAD_Z + 0.2]);
      const ex = f >= W.explains - 2, meas = f >= W.measuring - 2, fl = f >= W.falls3 - 2;
      if (u < 1) walker(out, cam, THOMSON, th, t, -1, 0, "smile", 2.0);
      else man(out, cam, THOMSON, th, t, fl ? "laugh" : meas ? "shock" : f >= W.scientist2 - 2 ? "grin" : "smile", { look: -1 }, [W.scientist2, W.measuring, W.falls3]);
      man(out, cam, JOULE, jo, t, ex ? "grin" : f >= W.meet - 2 ? "smile" : "smile_closed", { look: 1, wave: ex ? (fl ? 0.7 : 0.2) : undefined }, [W.meet, W.explains]);
      man(out, cam, AMELIA, am, t, meas ? "smile_closed" : "smile", { look: 1 }, [W.measuring]);
      if (ex) thermo(out, cam, jo, 0.4, 0, q(easeO((f - (W.explains - 2)) / 8), 20), fl ? 0.1 : 0);
      if (f >= W.another - 3 && f < W.another + 30) bang(out, f, W.another - 3, off(cam, th, 0.0, 2.15, 0.1), 0.36);
      break;
    }
    case "luckily": {
      const jo = P_([0.4, 0, -1.9]), am = P_(AMELIA_AT), pl = f >= W.plenty - 2;
      man(out, cam, JOULE, jo, t, pl ? "laugh" : "grin", { look: -1, wave: 0.5 }, [W.plenty]);
      thermo(out, cam, jo, 0.4, 0, 1, 0.05);
      man(out, cam, AMELIA, am, t, pl ? "laugh" : "grin", { look: 1, wave: cheerWave(t, 1, pl) }, [W.plenty]);
      break;
    }
    case "unluckily": {
      const jo = P_([-3.45, 0.3, 14.75]), am = P_([-2.25, 0.3, 14.4]), no = f >= W.no - 2;
      man(out, cam, JOULE, jo, t, no ? "nervous" : "neutral", { look: 1, wave: 0.3, headTilt: no ? -0.1 : 0.05 }, [W.no], 1, 1.4);
      thermo(out, cam, jo, 0.4, 1, 1, 0.04);
      man(out, cam, AMELIA, am, t, f >= W.reading - 2 ? "smile" : "smile_closed", { look: -1 }, [W.reading], 1, 1.4);
      if (f >= W.record - 2) fxAt(out, "towel", 300, 260, (p) => fxTowel(p), off(cam, am, -0.42, 1.12, 0.12), 0.42, 0.36);
      spray(out, t, P_([-3.0, 0.3, 15.9]), 4, 0.85);
      for (let k = 0; k < 5; k++) { const u = (t * 1.3 + k / 5) % 1, base = off(cam, jo, 0.6 + 0.05 * k, 1.35, 0.08); fxAt(out, "drip", 120, 120, (p) => fxDrip(p), [base[0], base[1] - 0.9 * u * u, base[2]], 0.05 * Math.sin(Math.PI * u) + 0.005); }
      break;
    }
    case "jigglecard": {
      const fall = q(smooth01((f - (W.falling - 4)) / (W.crashes - W.falling + 2)), 24), crash = q(clamp01((f - (W.crashes - 2)) / 16), 16), jig = q(smooth01((f - (W.scrambled - 4)) / 30), 20), ph = q((t % 20) / 20, 600);
      card(out, `jig${fall}|${crash}|${jig}|${ph}`, (p) => fxJiggleCard(p, fall, crash, jig, ph * 20), f, 1255);
      break;
    }
    case "heatcard": {
      const hot = q(smooth01((f - (W.exactly - 4)) / 26), 20), ph = q((t % 20) / 20, 600);
      card(out, `hotc${hot}|${ph}`, (p) => fxHeatCard(p, hot, ph * 20), f, 1407);
      break;
    }
    case "clipcard": {
      const bend = q(smooth01((f - (W.bending - 4)) / 12), 12), hot = q(smooth01((f - (W.fast - 4)) / 28), 20), ph = q((t % 20) / 20, 600);
      card(out, `clip${bend}|${hot}|${ph}`, (p) => fxClipCard(p, bend, hot, ph * 20), f, 1466);
      break;
    }
    case "lamp": {
      const jo = SH_([-0.55, 0, 1.25]), pr = f >= W.prove - 2, ch = f >= W.changes - 2;
      man(out, cam, JOULE_SHOP, jo, t, f >= W.form - 2 ? "laugh" : pr ? "grin" : "smile_closed", { look: 1, headTilt: pr ? 0 : 0.16, wave: f >= W.form - 2 ? cheerWave(t, 0, true) : undefined }, [W.prove, W.form], 1, 1.4);
      if (f >= W.energy - 3 && f < W.just) { const u = q(((f - W.energy + 3) / 22) % 1, 12); fxAt(out, `spk${u}`, 500, 500, (p) => fxSparks(p, u, 3, "#fff3b0"), SH_([0.0, BENCH_Y + 0.7, 0.5]), 0.36); }
      if (ch) { const u = q((t * 1.5) % 1, 12); fxAt(out, `heatv${u}`, 300, 400, (p) => fxHeat(p, u * 1.5), SH_([0.0, BENCH_Y + 0.62, 0.5]), 0.24, 0.32); }
      break;
    }
    case "medal": {
      const sh = q(smooth01((f - (W.joule3 - 4)) / 10), 10), ph = q((t % 20) / 20, 600);
      card(out, `medal${sh}|${ph}`, (p) => fxMedalCard(p, sh, ph * 20), f, 1674);
      break;
    }
    case "finale": {
      const jo = P_(NEAR_AT), am = P_(AMELIA_AT), cu = f >= W.man - 3, end = f >= W.honeymoon2 - 2;
      man(out, cam, JOULE, jo, t, end ? "laugh" : cu ? "grin" : "smile", { look: cu ? 1 : -1, wave: cu ? 0.6 : 0.2 }, [W.man, W.honeymoon2]);
      thermo(out, cam, jo, 0.4, 0, 1, cu ? 0.1 : 0);
      man(out, cam, AMELIA, am, t, end ? "laugh" : cu ? "grin" : "smile_closed", { look: 1, wave: end ? cheerWave(t, 1, true) : undefined }, [W.man, W.honeymoon2]);
      if (!cu && f >= W.label - 3) {
        const pop = q(easeO((f - (W.label - 3)) / 10) * (1 + 0.12 * Math.max(0, 1 - Math.abs(f - W.kilojoules - 3) / 6)), 40), ph = q((t % 4) / 4, 80);
        fxAt(out, `label${pop}|${ph}`, 600, 600, (p) => fxLabel(p, Math.min(1, pop), ph * 4), P_([-2.2, 3.3, -5.5]), 1.9 * Math.max(1, pop), 1.9 * Math.max(1, pop));
      }
      if (end) { const u = q(clamp01((f - W.honeymoon2 + 2) / 14), 14); if (u < 1) fxAt(out, `spkE${u}`, 500, 500, (p) => fxSparks(p, u, 5, "#fff3b0"), off(cam, jo, 0.6, 1.95, 0.1), 0.5); }
      break;
    }
  }
  return out;
};
export { FPS };
export const _helpers = { after, burst }; // shared cast helpers kept for later shots
void SKINS;
