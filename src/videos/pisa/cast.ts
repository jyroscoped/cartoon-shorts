// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxShadow, fxContact, fxPuff, fxBurst,
  MASON, SOLDIER, ENG90, MAT_KID, tourist, Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  fxSwords, fxTool, fxFlag, fxCalendar, fxBananaTall, fxPlumb, fxGhost, fxTape40, fxSnail, fxFuture, fxDent,
  fxSoilCard, fxSqueezeCard, fxWeightCard, fxLoopCard, fxThenCard,
} from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, TW, CARD_AT, MAT_AT, RIG_AT, SNAIL_AT, towerPose, floorTilt, FLOOR_H } from "./story";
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
const add = (out: Stage, cam: CamInfo, who: Who, at: V3, fo: FrontOpts, opts: { scale?: number; roll?: number; side?: { dx: number; dz: number; so: SideOpts }; noBlob?: boolean } = {}) => {
  if (cam.pos.distanceTo(tmp.set(at[0], at[1] + 1.1, at[2])) < 2.6) return; // nobody pressed against the lens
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



const MAS: Who[] = [0, 1, 2, 3].map((v) => ({ i: 300 + v, o: MASON(v), okey: `mas${v}` }));
const OLD: Who[] = [0, 1, 2].map((v) => ({ i: 320 + v, o: MASON(v + 1, true), okey: `old${v}` }));
const SOL: Who[] = [0, 1, 2, 3, 4, 5].map((v) => ({ i: 340 + v, o: SOLDIER(v), okey: `sol${v % 4}` }));
const ENGS: Who[] = [0, 1, 2].map((v) => ({ i: 400 + v, o: ENG90(v), okey: `eng${v}` }));
const KID: Who = { i: 420, o: MAT_KID, okey: "kid" };
const TOWN: Who[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((v) => ({ i: 600 + v, o: tourist(v), okey: `tr${v % 6}` }));
const [TX, , TZ] = TW;

/** the tower's top centre for a pose (world), for effects up there */
const topOf = (id: number, f: number): V3 => {
  const p = towerPose(id, f);
  let x = 0, y = 0;
  for (let k = 0; k < Math.min(8, Math.ceil(p.floors)); k++) { const a = floorTilt(p, k), s = Math.min(1, p.floors - k); x += Math.sin(a) * FLOOR_H[k] * s; y += Math.cos(a) * FLOOR_H[k] * s; }
  return [TX + x, D0 + y, TZ];
};
/** a loose group of tourists in a box */
const crowd = (out: Stage, cam: CamInfo, t: number, n: number, cx: number, cz: number, sx: number, sz: number, expr: (i: number) => Expr, wave = false, first = 0) => {
  for (let i = 0; i < n; i++) {
    const at: V3 = [cx + (hh(i, 61) - 0.5) * sx, D0, cz + (hh(i, 62) - 0.5) * sz];
    add(out, cam, TOWN[(i + first) % TOWN.length], at, { mode: "stand", expr: expr(i), blink: lidAt(t, 600 + i), wave: cheerWave(t, i, wave), look: at[0] > cx ? -1 : 1 });
  }
};
/** the classic photo: one tourist "holding up" the tower, a friend taking the picture */
/** the hook / finale photo spot: 5.5 m in front of the lens at [16, D0 + 0.7, 72], the friend 2 m to his left */
const HOLD_AT: V3 = [15.05, D0, 66.59];
const holder = (out: Stage, cam: CamInfo, t: number, at: V3, expr: Expr, wave = 0.95) => {
  add(out, cam, TOWN[0], at, { mode: "stand", expr, blink: lidAt(t, 600), look: -1, wave });
  add(out, cam, TOWN[3], [at[0] - 2.0, D0, at[2] - 1.4], { mode: "stand", expr: "smile", blink: lidAt(t, 603), look: 1 });
};
/** a point placed in the frame: d m ahead of the camera (level), sx m to screen right, dy m above the lens */
const inView = (cam: CamInfo, d: number, sx: number, dy: number): V3 => {
  const r = cam.right, fx = r.z, fz = -r.x; // level forward = up x right
  return [cam.pos.x + fx * d + r.x * sx, cam.pos.y + dy, cam.pos.z + fz * d + r.z * sx];
};
const card = (out: Stage, key: string, draw: (p: Pen) => void, f: number, f0: number) => {
  const pop = q(easeO((f - f0) / 10), 20);
  fxAt(out, `${key}|${pop}`, 900, 900, draw, CARD_AT, 2.3 * pop + 0.01);
};

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "hook": {
      holder(out, cam, t, HOLD_AT, f >= W.falling - 2 ? "nervous" : "grin");
      crowd(out, cam, t, 6, 16, 30, 14, 6, (i) => (["smile", "neutral", "smile_closed"] as Expr[])[i % 3], false, 4);
      if (f >= W.war - 3) { const pop = q(easeO((f - W.war + 3) / 8), 20); fxAt(out, `swords${pop}`, 400, 400, (p) => fxSwords(p, pop), inView(cam, 40, -5.5, 26), 12); }
      break;
    }
    case "build": {
      const lean = f >= W.lean - 2;
      ([[6.5, 10.8, 0], [-6.0, 11.2, 1], [10.6, 6.4, 2]] as const).forEach(([x, z, i]) =>
        add(out, cam, MAS[i], [x, D0, z], { mode: "stand", expr: lean ? (i ? "shock" : "nervous") : (i ? "smile" : "grin"), blink: lidAt(t, 300 + i, [W.lean / FPS]), look: x > 0 ? -1 : 1,
          prop: lean ? undefined : ["hammer", q(Math.sin(t * 8 + i * 2), 10) * 0.6], wave: lean && i === 0 ? 0.9 : undefined }));
      if (f >= W.lean - 8) {
        const tp = topOf(id, f), h = tp[1] - D0 + 1.5, u = q(clamp01((f - W.lean + 8) / 10), 20);
        fxAt(out, `plumb${u}`, 100, 1000, (p) => fxPlumb(p, u), toCam(cam, [TX, D0 + h * 0.5, TZ], 9), h * 0.1, h);
      }
      if (f >= W.gleaming - 2 && f < W.gleaming + 26) { const tp = topOf(id, f); burst(out, f, W.gleaming - 2, 18, toCam(cam, [tp[0] + 4, tp[1] - 1, tp[2] + 7], 1), 2.2, "#fff6c8"); }
      break;
    }
    case "card1": {
      const st = f < W.soft - 2 ? 0 : f < W.only - 2 ? 1 : 2;
      const u = st === 2 ? clamp01((f - W.only + 2) / 16) : clamp01((f - 340) / 30), uu = q(u, 30);
      card(out, `soil${st}|${uu}`, (p) => fxSoilCard(p, st, uu), f, 331);
      break;
    }
    case "war": {
      const gone = f >= W.down - 2;
      // the masons drop their tools and leave toward the camera's left; soldiers march along the path with banners
      ([[3.5, 12.6, 0], [-3.2, 13.0, 1], [7.6, 10.6, 2]] as const).forEach(([x, z, i]) => {
        const walk = gone ? smooth01((f - W.down - 6) / 50) : 0;
        add(out, cam, MAS[i], [x - 9 * walk, D0, z + 3 * walk], { mode: walk > 0.02 ? "stroll" : "stand", phase: q(t * 1.6, 12), expr: gone ? "pained" : "nervous", blink: lidAt(t, 300 + i), look: -1,
          prop: gone ? undefined : ["hammer", 0.2] });
        if (f >= W.down - 2) {
          const u = clamp01((f - W.down + 2) / 9), y = D0 + 1.1 - 1.0 * u * u;
          fxAt(out, `tool${i % 2}`, 300, 300, (p) => fxTool(p, i % 2), [x + 0.35, y, z + 0.2], 0.45, 0.45, { rot: q(u * 2.5, 10) });
        }
      });
      for (let k = 0; k < 6; k++) {
        const x = 2 - 1.8 * k - 12 * clamp01((f - 480) / 132), at: V3 = [x, D0, 38.0 + (k % 2) * 0.6];
        add(out, cam, SOL[k], at, { mode: "march", phase: q(t * 1.8 + (k % 2) * 0.5, 12), expr: "stern", blink: lidAt(t, 340 + k), look: -1 });
        if (k % 3 === 0) { const ph = q(t, 15); fxAt(out, `flag${ph}`, 300, 500, (p) => fxFlag(p, ph), [x + 0.3, D0 + 2.1, at[2] + 0.15], 0.9, 1.5); }
      }
      if (f >= W.almost - 4) { const n = Math.round(1 + 99 * smooth01((f - W.almost) / 34)), pop = q(easeO((f - W.almost + 4) / 8), 20); fxAt(out, `cal${n}|${pop}`, 500, 500, (p) => fxCalendar(p, n, pop), inView(cam, 22, 2.2, 5.5), 5); }
      break;
    }
    case "card2": {
      const u = q(smooth01((f - W.squeezes + 6) / 40), 30);
      card(out, `squeeze${u}`, (p) => fxSqueezeCard(p, u), f, 608);
      break;
    }
    case "return": {
      // older masons walk back in from the left, see it standing, and pick up their hammers
      ([[-4.4, 13.2, 0], [-1.0, 14.2, 1], [2.6, 13.4, 2]] as const).forEach(([x, z, i]) => {
        const w = smooth01((f - 703 - i * 6) / 40);
        add(out, cam, OLD[i], [x - 8 * (1 - w), D0, z], { mode: w < 0.98 ? "stroll" : "stand", phase: q(t * 1.6, 12), expr: f >= W.still - 2 ? (i % 2 ? "laugh" : "grin") : "neutral", blink: lidAt(t, 320 + i, [W.still / FPS]),
          look: 1, prop: f >= W.carry - 2 ? ["hammer", q(Math.sin(t * 8 + i), 10) * 0.6] : undefined });
      });
      break;
    }
    case "taller": {
      const tp = topOf(id, f);
      if (f >= W.taller - 3 && f < W.taller + 30) burst(out, f, W.taller - 3, 20, toCam(cam, [tp[0] - 3, tp[1], tp[2] + 6], 1), 7, "#fff6c8");
      ([[9.5, 12, 0], [-8.6, 12.6, 1]] as const).forEach(([x, z, i]) =>
        add(out, cam, MAS[i], [x, D0, z], { mode: "stand", expr: "grin", blink: lidAt(t, 300 + i), look: x > 0 ? -1 : 1, prop: ["hammer", q(Math.sin(t * 8 + i), 10) * 0.6] }));
      break;
    }
    case "banana": {
      if (f >= W.banana - 3) { const pop = q(easeO((f - W.banana + 3) / 8), 20), tp = topOf(id, f); const h = tp[1] - D0 + 2; fxAt(out, `bananaT${pop}`, 400, 1000, (p) => fxBananaTall(p, pop), toCam(cam, [TX + 1.0, D0 + h * 0.5 - 0.6, TZ], 10), h * 0.42, h * 1.05); }
      break;
    }
    case "luckily": {
      crowd(out, cam, t, 7, -19, 39, 6, 4, (i) => (after(t, W.never) ? (["grin", "laugh", "relief_open"] as Expr[])[i % 3] : "nervous"), after(t, W.falls));
      break;
    }
    case "y1990": {
      const ex = (i: number): Expr => (after(t, W.close) ? (i % 2 ? "pained" : "shock") : (["smile", "neutral"] as Expr[])[i % 2]);
      if (f < W.y1990 - 2) crowd(out, cam, t, 6, 2.8, 18.6, 6, 2.6, ex, false, 2);
      else ([[0.2, 15.2, 0], [5.6, 15.5, 1]] as const).forEach(([x, z, i]) =>
        add(out, cam, TOWN[(i + 2) % TOWN.length], [x, D0, z], { mode: "stand", expr: ex(i), blink: lidAt(t, 600 + i), look: x > 2.8 ? -1 : 1 }));
      if (f >= W.close - 3) burst(out, f, W.close - 3, 10, toCam(cam, [TX + 2, D0 + 1.6, TZ + 14.2], 0.3), 1.4, "#fff6c8");
      break;
    }
    case "card3": {
      const st = f < W.base + 8 ? 0 : 1, u = q(st ? clamp01((f - W.base - 8) / 30) : 0, 30);
      card(out, `weight${st}|${u}`, (p) => fxWeightCard(p, st, u), f, 1172);
      break;
    }
    case "mattress": {
      // the kid on one leg on the mattress: sinks, tips toward the camera-left, lands on that side
      const sink = smooth01((f - W.sinks + 2) / 12), tip = smooth01((f - W.tip + 2) / 14), land = smooth01((f - W.lands + 2) / 12);
      const roll = -0.12 * tip - 0.18 * land + (f >= W.leg - 2 && f < W.sinks ? 0.04 * Math.sin(t * 9) : 0);
      const [mx, , mz] = MAT_AT;
      add(out, cam, KID, [mx + 0.1 - 0.25 * tip - 0.2 * land, D0 + 0.32 - 0.12 * sink, mz + 0.05], { mode: f >= W.leg - 2 && land < 0.5 ? "march" : "stand", phase: 0.25, expr: tip > 0.1 ? (land > 0.5 ? "dazed" : "shock") : f >= W.leg - 2 ? "grin" : "smile",
        blink: lidAt(t, 420, [W.sinks / FPS, W.tip / FPS]), look: 1, wave: f >= W.leg - 2 ? 0.85 : undefined }, { roll, noBlob: true });
      if (sink > 0.02) fxAt(out, `dent${q(sink, 10)}`, 400, 400, (p) => fxDent(p, q(sink, 10)), [mx + 0.05 - 0.2 * tip, D0 + 0.325, mz + 0.05], 0.9, 0.9, { flat: true });
      break;
    }
    case "card4": {
      const u = q(clamp01((f - 1434) / 82), 30);
      card(out, `loop${u}`, (p) => fxLoopCard(p, u), f, 1430);
      break;
    }
    case "drill": {
      ([[-11.2, 9.2, 0], [-18.6, 6.4, 1], [-14.4, 10.6, 2]] as const).forEach(([x, z, i]) =>
        add(out, cam, ENGS[i], [x, D0, z], { mode: "stand", expr: after(t, W.pull) ? (i ? "smile" : "grin") : "neutral", blink: lidAt(t, 400 + i), look: i === 1 ? 1 : -1,
          wave: i === 0 && after(t, W.out) && f < W.out + 30 ? 0.8 : undefined }));
      for (let k = 0; k < 3; k++) {
        const u = ((f - W.pull) / 26 + k / 3) % 1;
        if (f >= W.pull - 2) fxAt(out, `puff${q(u, 30)}`, 300, 300, (p) => fxPuff(p, q(u, 30)), [RIG_AT[0] + 1.4 - 2.2 * u, D0 + 0.4 + 0.6 * u, RIG_AT[2] + 1.6], 0.8, 0.8, { soft: true });
      }
      break;
    }
    case "settle": {
      if (f >= W.settles - 10) {
        const tp = topOf(id, f), h = tp[1] - D0, k = q(clamp01((f - W.settles + 10) / 10), 10);
        fxAt(out, `ghost${k}`, 500, 1000, (p) => fxGhost(p, k, 8.5), toCam(cam, [TX, D0 + h * 0.555 - 0.8, TZ], 9), h * 0.555, h * 1.11);
      }
      if (f >= W.forty - 3) { const pop = q(easeO((f - W.forty + 3) / 8), 20), tp = topOf(id, f); fxAt(out, `tape40${pop}`, 700, 260, (p) => fxTape40(p, pop), toCam(cam, [tp[0] + 4.5, tp[1] + 1.5, tp[2]], 10), 9, 3.34); }
      ([[-12, 10.4, 0], [-15.6, 8.2, 2]] as const).forEach(([x, z, i]) =>
        add(out, cam, ENGS[i], [x, D0, z], { mode: "stand", expr: after(t, W.comes) ? "laugh" : "smile", blink: lidAt(t, 400 + i), look: 1, wave: after(t, W.comes) ? cheerWave(t, i, true) : undefined }));
      break;
    }
    case "card5": {
      const st = f < W.leaned - 2 ? 0 : 1, u = q(st ? smooth01((f - W.leaned + 2) / 26) : 0, 30);
      card(out, `then${st}|${u}`, (p) => fxThenCard(p, st, u), f, 1750);
      break;
    }
    case "slowly": {
      const ph = q(t, 15), x = SNAIL_AT[0] + 0.08 * (t - 1815 / FPS);
      fxAt(out, `snail${ph}`, 400, 260, (p) => fxSnail(p, ph), [x, D0 + 0.2, SNAIL_AT[2]], 0.6, 0.39);
      crowd(out, cam, t, 3, 0.4, 17.5, 5, 1.5, (i) => (["smile", "neutral", "smile_closed"] as Expr[])[i % 3], false, 5);
      break;
    }
    case "finale": {
      const future = f >= W.four - 3;
      holder(out, cam, t, HOLD_AT, future ? "shock" : f >= W.stand - 2 ? "grin" : "smile", future ? q(0.5 + 0.1 * Math.sin(t * 5), 30) : 0.95);
      crowd(out, cam, t, 6, 16, 30, 14, 6, (i) => (future ? (i % 2 ? "laugh" : "grin") : (["smile", "neutral", "smile_closed"] as Expr[])[i % 3]), future, 4);
      if (future) { const pop = q(easeO((f - W.four + 3) / 8), 20); fxAt(out, `future${pop}`, 800, 300, (p) => fxFuture(p, pop), inView(cam, 60, -9, 44), 15, 5.6); }
      break;
    }
  }
  return out;
};
export { FPS };
