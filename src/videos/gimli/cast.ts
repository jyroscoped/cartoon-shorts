// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so spectators cheering in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxShadow, fxContact, fxPuff, fxBurst,
  CAPTAIN, FIRST_OFF, MECHANIC, FLAGMAN, RACER, PASSENGER, tourist, Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  fxFuelCard, fxSputter, fx69Card, fxGliderBubble, fxGlideCard, fxBikeCard, fxSparks, fxOK, fxPhoto, fxCalendar, fxBannerG,
  fxFlag, fxQuestion, fxDipRead, fxMetric,
} from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, CK, STAND_AT, STICK_AT, APRON, OVAL, FLAG_AT, jetPose, jetLocal } from "./story";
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



const CAP: Who = { i: 300, o: CAPTAIN, okey: "cap" };
const FO: Who = { i: 301, o: FIRST_OFF, okey: "fo" };
const MECH: Who[] = [0, 1].map((v) => ({ i: 310 + v, o: MECHANIC(v), okey: `mech${v}` }));
const FLAG: Who = { i: 320, o: FLAGMAN, okey: "flag" };
const RAC: Who[] = [0, 1, 2, 3].map((v) => ({ i: 330 + v, o: RACER(v), okey: `rac${v}` }));
const PAX: Who[] = [0, 1, 2, 3, 4, 5].map((v) => ({ i: 400 + v, o: PASSENGER(v), okey: `pax${v}` }));
const TOWN: Who[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((v) => ({ i: 600 + v, o: tourist(v), okey: `tw${v % 6}` }));

/** a loose group of spectators in a box, all looking toward lookX (screen-free: +1 = toward +x) */
const crowd = (out: Stage, cam: CamInfo, t: number, n: number, cx: number, cz: number, sx: number, sz: number, expr: (i: number) => Expr, wave = false, first = 0, y = D0) => {
  for (let i = 0; i < n; i++) {
    const at: V3 = [cx + (hh(i, 61) - 0.5) * sx, y, cz + (hh(i, 62) - 0.5) * sz];
    add(out, cam, TOWN[(i + first) % TOWN.length], at, { mode: "stand", expr: expr(i), blink: lidAt(t, 600 + i), wave: cheerWave(t, i, wave), look: at[0] > cx ? -1 : 1 });
  }
};
/** the grandstand: rows of spectators on the bleachers (row k at height 0.5 + 0.5k) */
const stand = (out: Stage, cam: CamInfo, t: number, expr: (i: number) => Expr, wave = false) => {
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) {
    const at: V3 = [OVAL.cx - 30 + i * 9 + (r % 2) * 4 + (hh(i + r * 7, 3) - 0.5) * 3, D0 + 1.0 + r, OVAL.cz + OVAL.rz + 11.8 + r * 2.4];
    add(out, cam, TOWN[(i + r * 3) % TOWN.length], at, { mode: "stand", expr: expr(i + r), blink: lidAt(t, 640 + i + r * 7), wave: cheerWave(t, i + r, wave), look: i % 2 ? 1 : -1 });
  }
};
const card = (out: Stage, key: string, draw: (p: Pen) => void, f: number, f0: number) => {
  const pop = q(easeO((f - f0) / 10), 20);
  fxAt(out, `${key}|${pop}`, 900, 900, draw, CARD_AT, 2.3 * pop + 0.01);
};
const C = (d: V3): V3 => [CK[0] + d[0], CK[1] + d[1], CK[2] + d[2]];

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "hook": {
      stand(out, cam, t, (i) => (f >= W.landed - 2 ? (i % 2 ? "shock" : "nervous") : (["smile", "grin", "neutral"] as Expr[])[i % 3]));
      crowd(out, cam, t, 5, OVAL.cx + 40, OVAL.cz + OVAL.rz + 26, 30, 4, (i) => (f >= W.jet - 2 ? "shock" : "smile"), false, 2);
      break;
    }
    case "apron": {
      add(out, cam, MECH[1], [APRON[0] + 14, D0, APRON[2] - 16], { mode: "stand", expr: "neutral", blink: lidAt(t, 311), look: -1 });
      add(out, cam, CAP, [APRON[0] + 20, D0, APRON[2] - 9], { mode: f < W.newest ? "stroll" : "stand", phase: q(t * 1.5, 12), expr: f >= W.broken - 2 ? "nervous" : "smile", blink: lidAt(t, 300, [W.broken / FPS]), look: -1 });
      if (f >= W.kilograms - 4) { const pop = q(easeO((f - W.kilograms + 4) / 8), 20); fxAt(out, `metric${pop}`, 600, 300, (p) => fxMetric(p, pop), [APRON[0] + 12, D0 + 13, APRON[2] - 6], 12, 6); }
      break;
    }
    case "gauge": {
      if (f >= W.gauge - 3) { const pop = q(easeO((f - W.gauge + 3) / 8), 20); fxAt(out, `q${pop}`, 300, 300, (p) => fxQuestion(p, pop), C([0.9, 0.66, 0.02]), 0.3); }
      break;
    }
    case "dip": {
      add(out, cam, MECH[0], [STAND_AT[0] + 0.15, D0 + 1.5, STAND_AT[2] - 0.2], { mode: "stand", expr: f >= W.dipped - 2 ? "grin" : "neutral", blink: lidAt(t, 310), look: 1,
        wave: q(0.75 + 0.1 * Math.sin(t * 2), 30) });
      add(out, cam, MECH[1], [STAND_AT[0] + 3.2, D0, STAND_AT[2] - 1.8], { mode: "stand", expr: "smile", blink: lidAt(t, 311), look: -1 });
      if (f >= W.dipped - 2) { const pop = q(easeO((f - W.dipped + 2) / 8), 20); fxAt(out, `dip${pop}`, 300, 600, (p) => fxDipRead(p, pop), [STICK_AT[0] + 1.75, D0 + 3.2, STICK_AT[2] - 0.2], 0.8, 1.6); }
      break;
    }
    case "card1": {
      const st = f < W.everyone - 2 ? 0 : f < W.theres2 - 2 ? 1 : 2;
      const u = q(st === 0 ? clamp01((f - (W.kilograms2 - 8)) / 14) : st === 2 ? clamp01((f - W.less + 2) / 30) : 0, 30);
      card(out, `fuel${st}|${u}`, (p) => fxFuelCard(p, st, u), f, 438);
      break;
    }
    case "cruise": {
      const jp = jetPose(id, f);
      for (const [w, z, k] of [[W.stops, -8, 0], [W.other, 8, 1]] as const) {
        if (f < w - 3 || f > w + 34) continue;
        const u = q(clamp01((f - w + 3) / 30), 30), at = jetLocal(jp, [2.0, -2.9, z]);
        fxAt(out, `sput${u}`, 500, 400, (p) => fxSputter(p, u), [at[0] + 3, at[1] + 0.5, at[2] + (k ? 1 : -1)], 7, 5.6);
      }
      break;
    }
    case "card2": {
      const st = f < W.zero - 2 ? 0 : 1, u = q(st ? clamp01((f - W.zero + 2) / 20) : clamp01((f - 762) / 24), 30);
      card(out, `69|${st}|${u}`, (p) => fx69Card(p, st, u), f, 757);
      break;
    }
    case "cockpit": {
      const glid = f >= W.gliders - 3;
      add(out, cam, CAP, C([-0.72, 0.3, -0.85]), { mode: "sit", expr: glid ? "grin" : f >= W.luckily ? "smile_closed" : "nervous", blink: lidAt(t, 300, [W.gliders / FPS]), look: 0 }, { noBlob: true, near: 0.8 });
      add(out, cam, FO, C([-0.72, 0.3, 0.85]), { mode: "sit", expr: glid ? "shock" : "nervous", blink: lidAt(t, 301), look: -1 }, { noBlob: true, near: 0.8 });
      if (glid) { const pop = q(easeO((f - W.gliders + 3) / 9), 20); fxAt(out, `glider${pop}`, 500, 400, (p) => fxGliderBubble(p, pop), C([-0.95, 1.72, -1.0]), 0.75, 0.6); }
      break;
    }
    case "base": break;
    case "race": {
      stand(out, cam, t, (i) => (["grin", "laugh", "smile"] as Expr[])[i % 3], true);
      add(out, cam, FLAG, [OVAL.cx - 22, D0, OVAL.cz - OVAL.rz - 4], { mode: "stand", expr: "grin", blink: lidAt(t, 320), look: 1, wave: 0.9 });
      if (f >= W.race2 - 3) { const ph = q(t, 15); fxAt(out, `flag${ph}`, 500, 500, (p) => fxFlag(p, ph), [OVAL.cx - 22.56, D0 + 1.9, OVAL.cz - OVAL.rz - 4.58], 1.2); }
      break;
    }
    case "card3": {
      const st = f < W.glides - 3 ? 0 : 1, u = q(st ? clamp01((f - W.glides + 3) / 45) : clamp01((f - W.drop) / 16), 30);
      card(out, `glide${st}|${u}`, (p) => fxGlideCard(p, st, u), f, 1015);
      break;
    }
    case "card4": {
      const st = f < W.but - 2 ? 0 : 1, u = q(st ? clamp01((f - W.but + 2) / 40) : clamp01((f - 1165) / 80), 30);
      card(out, `bike${st}|${u}`, (p) => fxBikeCard(p, st, u), f, 1154);
      break;
    }
    case "slip": {
      stand(out, cam, t, (i) => (f >= W.tips ? (i % 2 ? "shock" : "nervous") : "smile"));
      ([[-336, 58, 0], [-322, 60, 1]] as const).forEach(([x, z, i]) => add(out, cam, RAC[i], [x, D0, z], { mode: "stand", expr: "shock", blink: lidAt(t, 330 + i), look: -1, wave: 0.95 }));
      break;
    }
    case "landing": {
      const jp = jetPose(id, f);
      if (f >= W.hit - 1 && f < W.hit + 16) { const u = q(clamp01((f - W.hit + 1) / 16), 30); for (const z of [-4.6, 4.6]) { const at = jetLocal(jp, [-1.6, -5.0, z]); fxAt(out, `tdpuff${u}`, 300, 300, (p) => fxPuff(p, u), [at[0] - 2 - 6 * u, D0 + 0.8, at[2]], 6 + 7 * u, 6 + 7 * u, { soft: true }); } }
      if (jp.noseCol > 0.6 && f < W.stop + 2) { const ph = q(t, 15), at = jetLocal(jp, [21, -2.4, 0]); fxAt(out, `sparks${ph}`, 500, 300, (p) => fxSparks(p, ph), [at[0] - 2.5, D0 + 1.2, at[2] + 0.5], 5, 3); }
      const near = f >= W.and4 - 2;
      crowd(out, cam, t, 10, -76, 4, 10, 20, (i) => (f >= W.crowd - 2 ? (i % 3 ? "relief_open" : "shock") : near ? (i % 2 ? "shock" : "nervous") : "neutral"), false, 0);
      if (near) ([[-80, 14, 2], [-78, -8, 3]] as const).forEach(([x, z, i]) => add(out, cam, RAC[i], [x, D0, z], { mode: "stand", expr: f >= W.crowd - 2 ? "relief" : "shock", blink: lidAt(t, 330 + i), look: -1 }));
      break;
    }
    case "safe": {
      const jp = jetPose(id, f);
      // passengers sliding down the left forward slide, one every ~8 frames, then walking away
      for (let k = 0; k < 6; k++) {
        const u = clamp01((f - 1576 - k * 7) / 14);
        if (u <= 0) continue;
        const top = jetLocal(jp, [16.5, 0.4, -2.6]), bot: V3 = [top[0], D0, top[2] - 6.4];
        const walk = clamp01((f - 1576 - k * 7 - 14) / 30);
        const at: V3 = u < 1 ? [top[0], top[1] + (bot[1] - top[1]) * u - 0.4, top[2] + (bot[2] - top[2]) * u] : [bot[0] + 8 * walk + (k % 3) * 1.2, D0, bot[2] - 3 * walk - (k % 2) * 1.4];
        add(out, cam, PAX[k], at, { mode: u < 1 ? "sit" : "stroll", phase: q(t * 1.6, 12), expr: u < 1 ? "laugh" : "relief_open", blink: lidAt(t, 400 + k), look: 1 }, { noBlob: u < 1 });
      }
      crowd(out, cam, t, 6, -76, -10, 8, 10, (i) => (i % 2 ? "relief_open" : "grin"), f >= W.hurt - 2, 3);
      if (f >= W.hurt - 4) { const pop = q(easeO((f - W.hurt + 4) / 8), 20); fxAt(out, `ok${pop}`, 400, 400, (p) => fxOK(p, pop), [-96, D0 + 9, -16], 5); }
      break;
    }
    case "officer": {
      add(out, cam, FO, [-99.2, D0, -10.4], { mode: "stand", expr: f >= W.stationed - 2 ? "grin" : "smile", blink: lidAt(t, 301, [W.stationed / FPS]), look: 1, wave: f >= W.exact - 2 && f < W.exact + 30 ? 0.85 : undefined });
      add(out, cam, CAP, [-103.0, D0, -7.4], { mode: "stand", expr: "relief", blink: lidAt(t, 300), look: 1 });
      if (f >= W.stationed - 3) { const pop = q(easeO((f - W.stationed + 3) / 9), 20); fxAt(out, `photo${pop}`, 500, 420, (p) => fxPhoto(p, pop), [-97.0, D0 + 2.5, -12.2], 1.5, 1.26); }
      break;
    }
    case "repaired": {
      if (f >= W.another - 4) {
        const n = Math.round(1983 + 25 * clamp01((f - W.another) / 26)), pop = q(easeO((f - W.another + 4) / 8), 20), jp = jetPose(id, f);
        fxAt(out, `cal${n}|${pop}`, 500, 500, (p) => fxCalendar(p, n, pop), jetLocal(jp, [-4, 22, 14]), 22);
      }
      break;
    }
    case "nickname": {
      crowd(out, cam, t, 10, -78, -6, 10, 22, (i) => (f >= W.gimli ? (i % 2 ? "laugh" : "grin") : "smile"), f >= W.glider2, 0);
      if (f >= W.gimli - 3) { const pop = q(easeO((f - W.gimli + 3) / 9), 20); fxAt(out, `banner${pop}`, 900, 300, (p) => fxBannerG(p, pop), [-122, D0 + 17, -3], 26, 8.7); }
      break;
    }
    case "finale": {
      const jet = f >= W.it3 - 3;
      add(out, cam, FLAG, FLAG_AT, { mode: "stand", expr: jet ? "laugh" : "grin", blink: lidAt(t, 320), look: jet ? 1 : -1, wave: 0.95 });
      const ph = q(t, 15);
      fxAt(out, `flag${ph}`, 500, 500, (p) => fxFlag(p, ph), [FLAG_AT[0] + 0.8, D0 + 1.9, FLAG_AT[2] + 0.1], 1.2);
      crowd(out, cam, t, 12, -74, 8, 10, 24, (i) => (jet ? (i % 2 ? "laugh" : "grin") : (["smile", "grin", "neutral"] as Expr[])[i % 3]), jet || f >= W.finish, 0);
      ([[-81, 18, 0], [-79, -6, 1]] as const).forEach(([x, z, i]) => add(out, cam, RAC[i], [x, D0, z], { mode: "stand", expr: jet ? "laugh" : "smile", blink: lidAt(t, 330 + i), look: -1, wave: cheerWave(t, i, jet) }));
      break;
    }
  }
  return out;
};
export { FPS };
export const _helpers = { after, toCam, burst, smooth01 }; // shared cast helpers kept for later shots
