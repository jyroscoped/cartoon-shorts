// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxBang, fxPuff, fxPaper, fxMedal, fxMassCard, fxArchCard, fxTowelCard } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, BAR_HALF, PIT_X1, JUMPS, Jump, flyerAt, barAt, matsAt, placeOf, Sc, DICK, CARD_AT } from "./story";
import { hgt } from "./sets";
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
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3; fwd?: THREE.Vector3 };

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
export const cheerWave = (t: number, i: number, on: boolean) => (on && i % 3 !== 2 ? q(Math.sin(t * 9 + i * 1.3), 30) : undefined);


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


// ---------------- places ----------------
const R_ = (o: V3) => (d: V3): V3 => [o[0] + d[0], D0 + d[1], o[2] + d[2]];

/** ground height under (x, z): the courtyard follows sets.ts hgt; the rooms and the meadow are flat */
const gyAt = (x: number, z: number) => D0 + hgt(x, z);
/** a point offset from `at`: `r` metres toward screen right, `up` metres up, `fwd` metres toward the lens */
const off = (cam: CamInfo, at: V3, r: number, up: number, fwd = 0.12): V3 => toCam(cam, [at[0] + cam.right.x * r, at[1] + up, at[2] + cam.right.z * r], fwd);
/** a point in front of the lens: d metres ahead, r to the right, u up (screen space) */
export const lensAt = (cam: CamInfo, d: number, r: number, u: number): V3 => {
  const fw = cam.fwd ?? new THREE.Vector3(0, 0, -1), up = new THREE.Vector3().crossVectors(cam.right, fw).normalize();
  return [cam.pos.x + fw.x * d + cam.right.x * r + up.x * u, cam.pos.y + fw.y * d + cam.right.y * r + up.y * u, cam.pos.z + fw.z * d + cam.right.z * r + up.z * u];
};
/** portrait explainer card at CARD_AT, popping in from f0 */
const card = (out: Stage, key: string, draw: (p: Pen) => void, f: number, f0: number) => {
  const pop = q(easeO((f - f0) / 10), 20);
  fxAt(out, `${key}|${pop}`, 900, 1400, draw, CARD_AT, 2.3 * pop + 0.01, 3.58 * pop + 0.01);
};
/** someone standing (front view), with blinks across expression swaps */
const man = (out: Stage, cam: CamInfo, w: Who, at: V3, t: number, expr: Expr, more: Partial<FrontOpts> = {}, swaps: number[] = [], near = 2.2) =>
  add(out, cam, w, at, { mode: "stand", expr, blink: lidAt(t, w.i, swaps.map((s) => s / FPS)), look: 0, ...more }, { near });
/** someone walking along (dx, dz) at `speed` m/s: side view across the lens, front view toward it */
const walker = (out: Stage, cam: CamInfo, w: Who, at: V3, dx: number, dz: number, speed: number, t: number, expr: Expr = "neutral") => {
  const stride = 0.75, phase = q((((speed * t) / (1.6 * stride) + hh(w.i, 3)) % 1 + 1) % 1, 24), blink = lidAt(t, w.i);
  add(out, cam, w, at, { mode: "stroll", phase, expr, blink, look: dx * cam.right.x + dz * cam.right.z > 0 ? 1 : -1 },
    { side: { dx, dz, so: { mode: "march", phase, stride, expr, blink } } });
};
/** a figure in side view facing along (dx, dz) whatever the angle (to someone, a bar, a shovel) */
const profile = (out: Stage, cam: CamInfo, w: Who, at: V3, dx: number, dz: number, so: SideOpts, tool?: (p: Pen) => void) => {
  if (cam.pos.distanceTo(tmp.set(at[0], at[1] + 1.1, at[2])) < 1.8) return null;
  const pl = person(cam, w, at[0], at[1], at[2], { side: true, mirror: dx * cam.right.x + dz * cam.right.z < 0 }, {}, so);
  if (tool) { const d0 = pl.draw; pl.key += "|tool"; pl.draw = (p) => { d0(p); tool(p); }; }
  out.places.push(pl);
  blob(out, at[0], at[1], at[2]);
  return pl;
};

// ---------------- the cast (our own caricatures, not likenesses) ----------------
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
/** Dick: a gangly teenager, a crew cut, a white vest with a blue stripe, shorts */
const DICK_W = who(900, { jacket: "#f4f1ea", pants: "#2f5aa8", boots: "#f4f1ea", hat: "hair", hair: "#8a5a3a", sash: "#2f5aa8", skin: SKINS[0] } as Outfit, "dick");
/** the coach: a cap, a windbreaker */
const COACH = who(901, { jacket: "#c8382e", pants: "#3a3a44", boots: "#2b2730", hat: "cap", cap: "#2b2730", moustache: "#5a3b2a", build: "stout", skin: SKINS[1] } as Outfit, "coach");
/** rival jumpers in team vests */
const RIVALS: Who[] = Array.from({ length: 11 }, (_, v) => who(910 + v, { jacket: ["#e8b04a", "#4a8a5a", "#c25a7a", "#3a5a8a", "#d6323a", "#f4f1ea", "#7a4a8a", "#2f8a8a", "#e8792e", "#3a3a44", "#4a6aa8"][v], pants: ["#3a3a44", "#f4f1ea", "#2f5aa8"][v % 3], boots: "#f4f1ea",
  hat: "hair", hair: ["#2b2730", "#c9a46a", "#5a3b2a", "#8a3a2a"][v % 4], skin: SKINS[(v + 1) % 4] } as Outfit, `rival${v}`));
/** the mat men */
const MOVERS: Who[] = [0, 1].map((v) => who(930 + v, { jacket: ["#6a8a5a", "#c8573a"][v], pants: "#3a3a44", boots: "#2b2730", hat: "cap", cap: "#2b2730", skin: SKINS[(v + 2) % 4] } as Outfit, `mover${v}`));
/** kids and parents in the bleachers */
const FOLK: Who[] = Array.from({ length: 12 }, (_, v) => who(1100 + v, { jacket: ["#3a7ab8", "#c25a7a", "#5a8a4a", "#d9a441", "#7a4a8a", "#c8573a"][v % 6], pants: ["#3b3f52", "#5a5a62", "#d8cfb8"][v % 3], boots: "#2b2730",
  hat: v % 4 === 0 ? "cap" : "hair", cap: "#2b2730", hair: ["#5a3b2a", "#2b2730", "#c9a46a"][v % 3], dress: v % 4 === 1 ? ["#c25a7a", "#7a4a8a"][v % 2] : undefined, skin: SKINS[v % 4] } as Outfit, `folk${v}`));

// ---------------- moments ----------------
const sparkAt = (out: Stage, f: number, f0: number, at: V3, size = 0.35) => {
  const u = (f - f0) / 14;
  if (u < 0 || u >= 1) return;
  const pop = q(Math.sin(Math.PI * u), 12);
  fxAt(out, `spk${pop}`, 200, 200, (p) => sparkle(p, 100, 100, 70 * pop + 2, "#fff3b0"), at, size);
};
const shake = (f: number, f0: number, f1: number) => (f < f0 || f > f1 ? 0 : q(0.14 * Math.sin((f - f0) * 0.75), 20));
/** a pop-in icon floating in front of the lens (d metres ahead), from f0 to f1 */
const lensPop = (out: Stage, cam: CamInfo, f: number, f0: number, f1: number, key: string, draw: (pop: number) => (p: Pen) => void, d: number, r: number, u: number, size: number, cw = 400, ch = 400) => {
  if (f < f0 - 1 || f > f1) return;
  const pop = q(easeO((f - f0) / 7) * (1 - easeO((f - f1 + 6) / 6)), 16);
  if (pop < 0.02) return;
  fxAt(out, `${key}${pop}`, cw, ch, draw(pop), lensAt(cam, d, r, u), size, size * ch / cw);
};
const BODY_C = 1.0; // the card's body centre above its feet (m)
/** a jumper on a jump (story.ts flyerAt): the run-up in side view, then a card rolled about the body centre */
const jumper = (out: Stage, cam: CamInfo, w: Who, P: (d: V3) => V3, j: Jump, f: number, t: number, expr: Expr) => {
  const fl = flyerAt(j, f), c = P(fl.c);
  if (fl.run || f < j.f0) {
    const at: V3 = [c[0], c[1] - BODY_C, c[2]];
    if (cam.pos.distanceTo(tmp.set(at[0], at[1] + 1.1, at[2])) < 1.8) return;
    const phase = q(fl.phase, 24), blink = lidAt(t, w.i);
    const pl = person(cam, w, at[0], at[1], at[2], { side: true, mirror: cam.right.x < 0 }, {}, { mode: "march", phase, stride: 1.6, expr, blink });
    out.places.push(pl); blob(out, at[0], at[1], at[2]);
    return;
  }
  const r = q(fl.roll, 60), up = new THREE.Vector3(0, 1, 0), ux = -Math.sin(r), uy = Math.cos(r);
  const feet: V3 = [c[0] - BODY_C * (ux * cam.right.x + uy * up.x), c[1] - BODY_C * (ux * cam.right.y + uy * up.y), c[2] - BODY_C * (ux * cam.right.z + uy * up.z)];
  if (cam.pos.distanceTo(tmp.set(c[0], c[1], c[2])) < 1.6) return;
  const blink = lidAt(t, w.i);
  const pl = fl.front
    ? person(cam, w, feet[0], feet[1], feet[2], { side: false, mirror: false }, { mode: "fall", expr, blink, look: 0 }, {})
    : person(cam, w, feet[0], feet[1], feet[2], { side: true, mirror: cam.right.x > 0 }, {}, { mode: "stand", expr, blink });
  pl.roll = r;
  out.places.push(pl);
  if (fl.lying) blob(out, c[0], c[1] - 0.4, c[2], 1.4, 0.8);
};
/** someone standing (front view) at a place-relative spot */
const stand = (out: Stage, cam: CamInfo, w: Who, at: V3, t: number, expr: Expr, more: Partial<FrontOpts> = {}, swaps: number[] = [], near = 2.0) =>
  man(out, cam, w, at, t, expr, more, swaps, near);
/** a dust puff (soft) at a point */
const dust = (out: Stage, cam: CamInfo, f: number, f0: number, at: V3, n = 3, col = "216,190,140") => {
  for (let i = 0; i < n; i++) {
    const u = q(clamp01((f - f0 - 2 * i) / 26), 24);
    if (u <= 0 || u >= 1) continue;
    fxAt(out, `dust${i}|${u}`, 300, 300, (p) => fxPuff(p, u, col), toCam(cam, [at[0] + 0.5 * Math.sin(i * 2.3), at[1] + 0.3 + 0.8 * u, at[2] + 0.4 * Math.cos(i * 1.7)], 0.3), 0.8 + 1.4 * u, 0.8 + 1.4 * u, { soft: true });
  }
};
/** the bleachers: seated folk on the five benches */
const bleachers = (out: Stage, cam: CamInfo, t: number, f: number, react: number, rexpr: Expr) => {
  for (let k = 0; k < 14; k++) {
    const row = k % 4, x = -7 + (k * 2.3) % 15 + 0.4 * hh(k, 3), z = 20 + row * 0.9 - 0.3, y = 0.45 + row * 0.5 + 0.12;
    const r = f >= react - 2 + (k % 3) * 2;
    add(out, cam, FOLK[k % FOLK.length], Sc([x, y - 0.42, z]), { mode: "sit", expr: r ? (k % 3 === 2 ? "grin" : rexpr) : "smile", blink: lidAt(t, FOLK[k % FOLK.length].i, [react / FPS]), look: 0, headTilt: r ? q(0.08 * Math.sin(t * 10 + k), 20) : 0 }, { near: 1.6, noBlob: true });
  }
};

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t), P = (d: V3): V3 => [placeOf(id)[0] + d[0], placeOf(id)[1] + d[1], placeOf(id)[2] + d[2]];
  LNAME = s.light;
  findSun(cam, SUN);
  const J = JUMPS[id] ?? [];
  switch (s.crowd) {
    case "hook": jumper(out, cam, DICK_W, P, J[0], f, t, f >= W.backwards - 2 ? "laugh" : f >= W.over - 2 ? "grin" : "smile_closed"); dust(out, cam, f, J[0].f0 + J[0].dur, P([3.0, 0.6, 0]), 3, "230,210,170"); break;
    case "sixties": {
      for (let k = 0; k < 4; k++) stand(out, cam, RIVALS[3 + k], P([-12 - 2 * k, 0, 3 + 1.4 * k]), t, f >= W.same - 2 ? "nervous" : "neutral", { look: 1 }, [W.same], 2.0);
      stand(out, cam, COACH, P([-5, 0, 4.5]), t, f >= W.every - 2 ? "stern" : "neutral", { look: 1, prop: "paper" }, [W.every], 2.0);
      jumper(out, cam, RIVALS[1], P, J[0], f, t, "stern");
      dust(out, cam, f, J[0].f0 + J[0].dur, P([3.0, 0.4, 0]));
      break;
    }
    case "straddle": jumper(out, cam, RIVALS[2], P, J[0], f, t, f >= W.roll - 2 ? "pained" : "stern"); dust(out, cam, f, J[0].f0 + J[0].dur, P([3.0, 0.4, 0])); break;
    case "dick": {
      stand(out, cam, DICK_W, P(DICK), t, f >= W.terrible - 2 ? "nervous" : f >= W.teenager - 2 ? "grin" : "smile", { look: 1, headTilt: f >= W.terrible - 2 ? 0.1 : 0 }, [W.teenager, W.terrible], 1.8);
      sparkAt(out, f, W.fosbury - 2, off(cam, P(DICK), 0.45, 2.15, 0.3), 0.3);
      break;
    }
    case "tangled": {
      jumper(out, cam, DICK_W, P, J[0], f, t, f >= W.tangled - 2 ? "dazed" : "pained");
      if (f >= W.tangled - 3) { const pop = q(easeO((f - W.tangled + 3) / 6), 16); fxAt(out, `bang${pop}`, 400, 400, (p) => fxBang(p, pop), toCam(cam, P([1.0, 2.6, 0]), 1), 0.9); }
      dust(out, cam, f, J[0].f0 + J[0].dur, P([3.0, 0.4, 0]));
      break;
    }
    case "cheat": {
      const j = f < J[1].f0 - 20 ? J[0] : J[1];
      jumper(out, cam, DICK_W, P, j, f, t, f >= W.more - 2 ? "grin" : "smile_closed");
      stand(out, cam, COACH, P([-4.5, 0, -3.5]), t, f >= W.more - 2 ? "shock" : f >= W.cheating - 2 ? "nervous" : "neutral", { look: 1, prop: "paper" }, [W.cheating, W.more], 2.0);
      break;
    }
    case "flopfirst": {
      jumper(out, cam, DICK_W, P, J[0], f, t, f >= W.back2 - 2 ? "dazed" : f >= W.head - 2 ? "shock" : f >= W.turned - 2 ? "grin" : "smile");
      dust(out, cam, f, J[0].f0 + J[0].dur, P([3.0, 0.5, 0]), 4);
      break;
    }
    case "laughed": {
      bleachers(out, cam, t, f, W.laughed, "laugh");
      lensPop(out, cam, f, W.newspaper - 2, 660, "paper", (pop) => (p) => fxPaper(p, pop), 4.2, 0.35, 0.6, 1.1);
      break;
    }
    case "barup": {
      stand(out, cam, DICK_W, P([-1.2, 0, BAR_HALF + 0.8]), t, f >= W.up2 - 2 ? "laugh" : f >= W.up - 2 ? "grin" : "smile", { look: 1 }, [W.up, W.up2], 1.6);
      sparkAt(out, f, W.up - 2, toCam(cam, P([0, barAt(9, f), BAR_HALF]), 0.4), 0.5);
      sparkAt(out, f, W.up2 - 2, toCam(cam, P([0, barAt(9, f), BAR_HALF]), 0.4), 0.6);
      break;
    }
    case "mats": {
      const m = matsAt(10, f);
      if (m < 0.999) for (let k = 0; k < 2; k++) profile(out, cam, MOVERS[k], P([PIT_X1 + 9 * (1 - m) + 0.6, 0, -1.6 + 3.2 * k]), -1, 0, { mode: "push", expr: "pained", blink: lidAt(t, MOVERS[k].i), phase: q((t * 1.3 + k * 0.4) % 1, 12) });
      else for (let k = 0; k < 2; k++) stand(out, cam, MOVERS[k], P([PIT_X1 + 1.6, 0, -2 + 4 * k]), t, f >= W.hurt - 2 ? "grin" : "smile", { look: -1 }, [W.hurt], 1.6);
      jumper(out, cam, DICK_W, P, J[0], f, t, f >= W.hurt - 2 ? "laugh" : f >= W.back3 - 2 ? "grin" : "smile_closed");
      sparkAt(out, f, W.foam - 2, toCam(cam, P([2.5, 1.0, 0]), 0.5), 1.0);
      break;
    }
    case "clever": {
      for (let k = 0; k < 3; k++) stand(out, cam, RIVALS[k + 1], P([-6.2 + 1.3 * k, 0, 2.2 - 0.4 * k]), t, f >= W.clever - 2 ? (k === 1 ? "shock" : "dazed") : f >= W.unluckily - 2 ? "nervous" : "neutral", { look: 1, headTilt: shake(f, W.clever - 2, W.clever + 14) }, [W.unluckily, W.clever], 1.6);
      sparkAt(out, f, W.clever - 2, toCam(cam, P([-4.6, 2.4, 2]), 0.4), 0.5);
      break;
    }
    case "masscard": { const u = q(clamp01((f - (W.rolling - 4)) / 90), 40), ph = q(t % 20, 30); card(out, `mass${u}|${ph}`, (p) => fxMassCard(p, u, ph), f, 922); break; }
    case "archcard": { const u = q(clamp01((f - (W.arch - 4)) / 80), 40), ph = q(t % 20, 30); card(out, `arch${u}|${ph}`, (p) => fxArchCard(p, u, ph), f, 1108); break; }
    case "towelcard": { const u = q(clamp01((f - (W.towel - 6)) / 100), 40), ph = q(t % 20, 30); card(out, `towel${u}|${ph}`, (p) => fxTowelCard(p, u, ph), f, 1237); break; }
    case "mexico": {
      if (f >= W.fosbury2 - 4) {
        jumper(out, cam, DICK_W, P, J[0], f, t, f >= W.flopped + 12 ? "laugh" : f >= W.flopped - 2 ? "stern" : "nervous");
        for (let k = 0; k < 3; k++) stand(out, cam, RIVALS[8 + k], P([-7 - 1.6 * k, 0, -3.4 + 0.6 * k]), t, f >= W.over5 - 2 ? "shock" : "neutral", { look: 1 }, [W.over5], 1.8);
      } else stand(out, cam, DICK_W, P([-7.6, 0, 1.6]), t, f >= W.mexico - 2 ? "grin" : "nervous", { look: 1 }, [W.mexico], 1.8);
      break;
    }
    case "gold": {
      stand(out, cam, DICK_W, P(DICK), t, f >= W.record - 2 ? "laugh" : "grin", { look: 1, wave: f >= W.record - 2 ? 0.9 : undefined }, [W.record], 1.8);
      if (f >= W.gold - 3) { const pop = q(easeO((f - W.gold + 3) / 7), 16); fxAt(out, `medal${pop}`, 300, 400, (p) => fxMedal(p, pop), off(cam, P(DICK), 0, 1.05, 0.25), 0.34, 0.45); }
      break;
    }
    case "munich": J.forEach((j, k) => jumper(out, cam, RIVALS[(j.who ?? 3) % RIVALS.length], (d) => P([d[0], d[1], d[2]]), j, f, t, k % 2 ? "grin" : "stern")); break;
    case "today": J.forEach((j, k) => jumper(out, cam, RIVALS[(j.who ?? 8) % RIVALS.length], P, j, f, t, k === 1 ? "laugh" : "grin")); break;
    case "ending": {
      const lie = (w: Who, z: number, expr: Expr) => jumper(out, cam, w, P, { f0: -100, dur: 30, style: "flop", h: 2.24, z }, f, t, expr);
      lie(DICK_W, 0, f >= W.copy - 2 ? "laugh" : f >= W.laziest2 - 2 ? "grin" : "smile_closed");
      if (f >= W.made - 8) lie(RIVALS[4], -1.9, f >= W.copy - 2 ? "grin" : "smile");
      if (f >= W.sport - 6) lie(RIVALS[6], 1.9, f >= W.copy - 2 ? "laugh" : "smile");
      dust(out, cam, f, W.made - 8, P([2.6, 0.5, -1.7]), 2, "200,220,255");
      dust(out, cam, f, W.sport - 6, P([2.6, 0.5, 1.7]), 2, "200,220,255");
      break;
    }
  }
  return out;
};
export { FPS };
void after; void burst; void smooth01; void R_; void gyAt; void walker; void D0; void fxBurst; void bodySide; void cheerWave;
