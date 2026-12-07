// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade(); standing
// ones get a soft multiply contact blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer.
import * as THREE from "three";
import { Pen, INK as INKB, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts, Prop, folk1783, sailor, TAR, ropeman } from "../../engine/toon";
import { sparkle, fxBang, fxWhat, fxPuff, fxSpray, fxRipple, fxIdea, fxSweat, fxHeat, fxFlies, fxCoins, fxCrownPop, fxPaperCard, fxHeatCard, fxSweaterCard, fxCrumbCard, fxMapCard } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, BOS, TROP, CAL, POND, HOLD, PRISON, LONE, CRATES, STACK, DECKY, WY, shipAt, chaseZ } from "./story";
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
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body"; roll?: number; size?: [number, number, number];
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
const smooth01 = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };


// ---------------- places ----------------
const IN = (o: V3, d: V3): V3 => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];
/** a point offset from `at`: `r` metres toward screen right, `up` metres up, `fwd` metres toward the lens */
const off = (cam: CamInfo, at: V3, r: number, up: number, fwd = 0.12): V3 => toCam(cam, [at[0] + cam.right.x * r, at[1] + up, at[2] + cam.right.z * r], fwd);
const bang = (out: Stage, f: number, f0: number, at: V3, size = 0.55, what = false) => {
  if (f < f0 || f > f0 + 34) return;
  const pop = q(easeO((f - f0) / 8), 20);
  fxAt(out, `${what ? "what" : "bang"}${pop}`, 400, 400, (p) => (what ? fxWhat(p, pop) : fxBang(p, pop)), at, size);
};
/** portrait explainer card at CARD_AT, popping in from f0 */
const card = (out: Stage, key: string, draw: (p: Pen) => void, f: number, f0: number) => {
  const pop = q(easeO((f - f0) / 10), 20);
  fxAt(out, `${key}|${pop}`, 900, 1400, draw, CARD_AT, 2.3 * pop + 0.01, 3.58 * pop + 0.01);
};
const spray = (out: Stage, f: number, f0: number, dur: number, at: V3, size: number) => {
  const u = (f - f0) / dur;
  if (u < 0 || u >= 1) return;
  const uu = q(u, 16);
  fxAt(out, `spray${uu}`, 400, 400, (p) => fxSpray(p, uu), [at[0], at[1] + size * 0.45, at[2]], size * 1.4);
};
const ripple = (out: Stage, f: number, f0: number, dur: number, at: V3, size: number) => {
  const u = (f - f0) / dur;
  if (u < 0 || u >= 1) return;
  const uu = q(u, 40);
  fxAt(out, `ripple${uu}`, 600, 600, (p) => fxRipple(p, uu), at, size, size, { flat: true, soft: true });
};
const spark = (out: Stage, cam: CamInfo, f: number, f0: number, at: V3, size = 0.4) => {
  const u = (f - f0) / 14;
  if (u < 0 || u >= 1) return;
  const pop = q(Math.sin(Math.PI * u), 12);
  fxAt(out, `spk${pop}`, 200, 200, (p) => sparkle(p, 100, 100, 70 * pop + 2, "#fff3b0"), toCam(cam, at, 0.2), size);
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

// ---------------- the cast (our own caricatures, not likenesses) ----------------
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
/** Frederic Tudor: teal coat, buff breeches, top hat; older with a moustache; crowned at the end */
const TUDOR_O: Outfit = { jacket: "#2f7a7a", pants: "#d8c49a", boots: "#2b2328", hat: "tophat", buttons: "#e8c45a", skin: SKINS[1] };
const TUDOR = who(900, TUDOR_O, "tudor");
const TUDOR_OLD = who(900, { ...TUDOR_O, moustache: "#6a4a30", build: "stout" }, "tudorOld");
const TUDOR_KING = who(900, { ...TUDOR_O, moustache: "#6a4a30", build: "stout", hat: "crown", sash: "#c0353a" }, "tudorKing");
const BOSTON: Who[] = Array.from({ length: 6 }, (_, v) => who(1100 + v, folk1783(v), `bos${v}`));
const tropic = (v: number): Outfit => {
  const o: Outfit = { jacket: ["#f1ede4", "#e8d8a8", "#f2b56b", "#9fd0c0"][v % 4], pants: ["#f1ede4", "#d8cfb8"][v % 2], boots: "#5a3b2a", skin: SKINS[2 + (v % 2)] };
  return v % 3 === 2 ? { ...o, hat: "hair", hair: "#2a201a", dress: ["#e2453c", "#f6d36b"][v % 2] } : { ...o, hat: "brim", hatCol: "#e2c47a" };
};
const TROPIC: Who[] = Array.from({ length: 6 }, (_, v) => who(1200 + v, tropic(v), `tro${v}`));
const indian = (v: number): Outfit => {
  const o: Outfit = { jacket: ["#e2453c", "#f2a03a", "#2f8a8a", "#c25a7a", "#5a8fc2", "#f6d36b"][v % 6], pants: "#f1ede4", boots: "#5a3b2a", skin: v % 2 ? SKINS[3] : "#b07a52" };
  return v % 3 === 1 ? { ...o, hat: "hair", hair: "#1d1b22", dress: ["#f2a6be", "#9fd0f0", "#f6d36b"][v % 3] } : { ...o, hat: "hair", hair: "#1d1b22", moustache: v % 2 ? "#1d1b22" : undefined };
};
const INDIA: Who[] = Array.from({ length: 8 }, (_, v) => who(1300 + v, indian(v), `ind${v}`));
const SAILORS: Who[] = Array.from({ length: 4 }, (_, v) => who(1400 + v, v % 2 ? TAR(v) : sailor(v), `sail${v}`));
const CUTTERS: Who[] = Array.from({ length: 3 }, (_, v) => who(1500 + v, ropeman(v), `cut${v}`));
const SHERIFF: Who[] = Array.from({ length: 2 }, (_, v) => who(1600 + v, { jacket: "#2b2730", pants: "#3a3550", boots: INKB, hat: "tricorn", hatCol: "#1d1b26", buttons: "#e8c45a", moustache: v ? "#3a2a20" : undefined, build: v ? "stout" : "adult", skin: SKINS[v] }, `sher${v}`));

const dust = (out: Stage, f: number, f0: number, dur: number, at: V3, size: number, col = "255,255,255") => {
  const u = (f - f0) / dur;
  if (u < 0 || u >= 1) return;
  const uu = q(u, 14);
  fxAt(out, `dust${uu}${col}`, 300, 300, (p) => fxPuff(p, uu, col), [at[0], at[1] + 0.4 * u, at[2]], size * (0.6 + 0.8 * u), size * (0.6 + 0.8 * u), { soft: true });
};
/** looping effect drawn from a 0..1 phase */
const loop = (out: Stage, key: string, cw: number, draw: (p: Pen, u: number) => void, f: number, period: number, at: V3, size: number, soft = false) => {
  const u = q(((f % period) + period) % period / period, 16);
  fxAt(out, `${key}${u}`, cw, cw, (p) => draw(p, u), at, size, size, { soft });
};
const pop = (out: Stage, key: string, cw: number, draw: (p: Pen, k: number) => void, f: number, f0: number, dur: number, at: V3, size: number) => {
  if (f < f0 || f > f0 + dur) return;
  const k = q(easeO((f - f0) / 8), 20);
  fxAt(out, `${key}${k}`, cw, cw, (p) => draw(p, k), at, size);
};
const after = (f: number, w: number) => f >= w - 2;
/** someone carrying a block of ice, walking along (dx, dz): front view so the block reads */
const carrier = (out: Stage, cam: CamInfo, w: Who, at: V3, t: number, speed: number, expr: Expr = "grin") => {
  const phase = q((((speed * t) / 1.2 + hh(w.i, 3)) % 1 + 1) % 1, 24);
  add(out, cam, w, at, { mode: "stroll", phase, expr, blink: lidAt(t, w.i), look: 0, prop: "iceblock" as Prop });
};
/** someone running along (dx, dz) */
const runner = (out: Stage, cam: CamInfo, w: Who, at: V3, dx: number, dz: number, t: number, expr: Expr) => {
  const phase = q((((t * 2.4) + hh(w.i, 3)) % 1 + 1) % 1, 24), blink = lidAt(t, w.i);
  add(out, cam, w, at, { mode: "march", phase, expr, blink, lift: 70 }, { side: { dx, dz, so: { mode: "march", phase, stride: 1.1, expr, blink } } });
};
const deck = (id: number, f: number, dx: number, dz: number): V3 => { const s = shipAt(id, f).pos; return [s[0] + dx, DECKY, s[2] + dz]; };

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  const Tr = (d: V3) => IN(TROP, d), Bo = (d: V3) => IN(BOS, d), Ca = (d: V3) => IN(CAL, d);
  switch (s.crowd) {
    case "hook": {
      const water = after(f, W.water), people = after(f, W.people);
      man(out, cam, TUDOR, Tr([0.4, D0, -5.6]), t, water ? "nervous" : "grin", { prop: "iceblock", look: water ? -1 : 0 }, [W.water]);
      man(out, cam, TROPIC[0], Tr([1.9, D0, -7.0]), t, people ? "shock" : "nervous", { look: -1 }, [W.people]);
      man(out, cam, TROPIC[1], Tr([-0.9, D0, -7.8]), t, people ? "dazed" : "neutral", { look: 1 }, [W.people]);
      man(out, cam, TROPIC[2], Tr([2.6, D0, -9.4]), t, "nervous", { look: -1 });
      bang(out, f, W.people - 2, off(cam, Tr([-0.9, D0, -7.8]), 0.1, 2.25), 0.5, true);
      bang(out, f, W.tropics - 2, off(cam, Tr([1.9, D0, -7.0]), 0.1, 2.25), 0.5, true);
      if (water) loop(out, "sweat", 300, fxSweat, f, 20, off(cam, Tr([0.4, D0, -5.6]), 0, 2.05), 0.45);
      break;
    }
    case "boston": {
      const plan = after(f, W.plan);
      man(out, cam, TUDOR, Bo([0.6, D0, -6.3]), t, plan ? "grin" : "smile", { look: plan ? 0 : -1, wave: plan ? 0.85 : undefined }, [W.plan]);
      pop(out, "idea", 300, fxIdea, f, W.plan - 2, 40, off(cam, Bo([0.6, D0, -6.3]), 0.38, 2.3), 0.55);
      for (let k = 0; k < 4; k++) {
        const x = -9 + ((t * 1.1 + k * 5.2) % 20);
        walker(out, cam, BOSTON[k], Bo([x * (k % 2 ? 1 : -1), D0, 2.2 + k * 0.9]), k % 2 ? 1 : -1, 0, 1.1, t);
      }
      man(out, cam, SAILORS[0], Bo([-1.6, D0, -10.5]), t, "neutral", { look: 1 });
      man(out, cam, SAILORS[1], Bo([1.4, D0, -12.2]), t, "smile", { look: -1 });
      break;
    }
    case "pond": {
      const P = (d: V3) => IN(POND, d);
      man(out, cam, CUTTERS[0], P([-1.4, D0, 0.6]), t, "grin", { wave: q(0.5 + 0.25 * Math.sin(t * 6), 20) });
      man(out, cam, CUTTERS[1], P([0.9, D0, -0.6]), t, "smile", { look: -1 });
      man(out, cam, CUTTERS[2], P([3.0, D0, 1.2]), t, "neutral", { look: -1 });
      for (let k = 0; k < 3; k++) dust(out, (f + k * 11) % 33, 0, 33, P([[-1.2, 1.1, 3.1][k], D0 + 1.75, [0.75, -0.45, 1.35][k]]), 0.3);
      break;
    }
    case "tropic": {
      const bakes = after(f, W.bakes);
      man(out, cam, TROPIC[0], Tr([0.6, D0, -0.6]), t, bakes ? "pained" : "nervous", { wave: q(0.6 + 0.3 * Math.sin(t * 14), 20) }, [W.bakes]);
      man(out, cam, TROPIC[3], Tr([2.4, D0, 1.4]), t, "pained", { look: -1 });
      man(out, cam, TROPIC[4], Tr([-1.4, D0, 1.9]), t, "dazed", { look: 1, wave: q(0.5 + 0.3 * Math.sin(t * 12 + 1), 20) });
      loop(out, "sweat", 300, fxSweat, f, 18, off(cam, Tr([0.6, D0, -0.6]), 0, 2.05), 0.5);
      loop(out, "heat", 400, fxHeat, f, 30, Tr([0.6, D0 + 2.6, -3.5]), 3.2, true);
      break;
    }
    case "loading": {
      const sends = after(f, W.sends);
      man(out, cam, TUDOR, Bo([-0.7, D0, -6.8]), t, sends ? "grin" : "smile", { look: 1, wave: sends ? q(0.7 + 0.2 * Math.sin(t * 10), 20) : undefined }, [W.sends]);
      if (!sends) for (let k = 0; k < 3; k++) {
        const z = -3 - ((t * 1.1 + k * 2.1) % 6.2);
        carrier(out, cam, SAILORS[k], Bo([0.7 - 0.5 * (k % 2), D0, z]), t, 1.1);
      }
      else for (let k = 0; k < 2; k++) man(out, cam, SAILORS[k], Bo([0.4 + 1.2 * k, D0, -10.5 - 1.6 * k]), t, "grin", { wave: cheerWave(t, k, true) });
      spark(out, cam, f, W.favorite + 1, IN(shipAt(5, f).pos, [-1.78, 2.05, 3.2]), 0.55);
      spark(out, cam, f, W.favorite + 7, IN(shipAt(5, f).pos, [-1.78, 1.75, 2.2]), 0.4);
      break;
    }
    case "paper": {
      const circle = q(smooth01((f - (W.no - 6)) / 12), 20);
      card(out, `paper${circle}`, (p) => fxPaperCard(p, circle, false, 0), f, s.a);
      break;
    }
    case "laugh": {
      man(out, cam, BOSTON[0], Bo([0.5, D0, 9.4]), t, "laugh", { prop: "paper", headTilt: q(0.08 * Math.sin(t * 16), 20) });
      man(out, cam, BOSTON[1], Bo([1.9, D0, 10.4]), t, "laugh", { look: -1, headTilt: q(-0.08 * Math.sin(t * 15 + 1), 20) });
      man(out, cam, BOSTON[2], Bo([-0.9, D0, 10.8]), t, "grin", { look: 1, wave: q(0.6 + 0.2 * Math.sin(t * 13), 20) });
      man(out, cam, BOSTON[3], Bo([3.1, D0, 12.2]), t, "laugh", { look: -1 });
      break;
    }
    case "voyage": {
      const much = after(f, W.much);
      man(out, cam, SAILORS[0], deck(8, f, -0.7, 3.4), t, much ? "shock" : "neutral", { look: 1 }, [W.much], 1.8);
      man(out, cam, SAILORS[1], deck(8, f, 0.75, -2.6), t, much ? "pained" : "smile", { look: -1 }, [W.much], 1.8);
      man(out, cam, SAILORS[2], deck(8, f, 0.2, 4.4), t, much ? "nervous" : "neutral", { look: -1 }, [W.much], 1.8);
      if (much) loop(out, "sweat", 300, fxSweat, f, 20, off(cam, deck(8, f, 0.75, -2.6), 0, 2.05), 0.45);
      break;
    }
    case "loss": {
      const keeps = after(f, W.keeps);
      const at: V3 = keeps ? Tr([0.6, D0, -6.0]) : Tr([-0.2, D0, -5.6]);
      man(out, cam, TUDOR, at, t, keeps ? "stern" : after(f, W.four) ? "pained" : "nervous", { look: keeps ? 0 : -1, prop: keeps ? "iceblock" : undefined }, [W.loses, W.keeps]);
      if (!keeps && f >= W.four - 4) loop(out, "coins", 400, fxCoins, f - (W.four - 4), 40, off(cam, at, 0.45, 1.6), 1.0);
      if (keeps) {
        man(out, cam, TROPIC[0], Tr([2.6, D0, -8.2]), t, "laugh", { look: -1 });
        man(out, cam, TROPIC[1], Tr([-1.6, D0, -8.8]), t, "laugh", { look: 1 });
      }
      break;
    }
    case "prison": {
      man(out, cam, TUDOR, IN(PRISON, [-0.9, 0.3, -1.72]), t, after(f, W.prison) ? "dazed" : "pained", { mode: "sit", look: 1 }, [W.prison]);
      break;
    }
    case "chase": {
      const z = chaseZ(f), sher = after(f, W.sheriffs);
      if (f < W.in1815 + 4) man(out, cam, TUDOR, Bo([0.3, D0, -1.0]), t, "nervous", { look: 1 });
      else runner(out, cam, TUDOR, Bo([0.3, D0, z]), 0, -1, t, sher ? "shock" : "nervous");
      for (let k = 0; k < 2; k++) {
        if (sher) runner(out, cam, SHERIFF[k], Bo([0.9, D0, z + 1.5 + 0.8 * k]), 0, -1, t, "stern");
      }
      if (sher) bang(out, f, W.sheriffs, off(cam, Bo([0.9, D0, z + 1.5]), 0.1, 2.3), 0.5);
      break;
    }
    case "fruit": {
      const rot = after(f, W.nearly);
      man(out, cam, TUDOR, Tr([2.2, D0, -8.0]), t, rot ? "pained" : "grin", { look: 1, wave: !rot ? 0.6 : undefined }, [W.nearly]);
      man(out, cam, TROPIC[2], Tr([3.6, D0, -7.0]), t, rot ? "pained" : "smile", { look: -1 }, [W.rots]);
      if (rot) loop(out, "flies", 400, fxFlies, f, 24, IN(TROP, [CRATES[0], D0 + 0.95, CRATES[2]]), 0.8);
      break;
    }
    case "luckily": {
      const never = after(f, W.never), up = after(f, W.give);
      man(out, cam, TUDOR, Bo([0.3, D0, -6.0]), t, up ? "grin" : never ? "stern" : "smile", { wave: never ? 0.95 : undefined, look: 0 }, [W.never, W.give]);
      spark(out, cam, f, W.up, Bo([0.6, D0 + 2.2, -6.0]), 0.5);
      break;
    }
    case "melt": {
      const nev = after(f, W.never2);
      man(out, cam, TUDOR, Bo([1.6, D0, -5.4]), t, nev ? "shock" : "neutral", { look: -1 }, [W.never2]);
      bang(out, f, W.stay - 1, off(cam, Bo([1.6, D0, -5.4]), 0.1, 2.3), 0.5, true);
      break;
    }
    case "heat": {
      const cold = q(smooth01((f - (W.cold - 4)) / 10), 20), creep = q(smooth01((f - (W.creeps - 4)) / 30), 20), ph = q((t * 1.5) % 1, 12);
      card(out, `heat${cold}|${creep}|${ph}`, (p) => fxHeatCard(p, cold, creep, ph), f, s.a);
      break;
    }
    case "sweater": {
      const show = 1, trap = q(smooth01((f - (W.traps - 3)) / 16), 20), block = q(smooth01((f - (W.terrible - 4)) / 18), 20), ph = q((t * 1.5) % 1, 12);
      card(out, `sweater${trap}|${block}|${ph}`, (p) => fxSweaterCard(p, show, trap, block, ph), f, s.a);
      break;
    }
    case "hold": {
      const H = (d: V3) => IN(HOLD, d), bur = after(f, W.buries);
      man(out, cam, TUDOR_OLD, H([0.9, 0, -0.2]), t, bur ? "grin" : "stern", { look: -1, wave: bur ? 0.6 : undefined }, [W.buries]);
      man(out, cam, SAILORS[2], H([-0.3, 0, 0.8]), t, "smile", { prop: bur ? undefined : "iceblock", look: 1 });
      if (bur) for (let k = 0; k < 3; k++) dust(out, (f + k * 9) % 27, 0, 27, H([-1.2 + 0.6 * k, 1.5, -1.0]), 0.55, "214,170,110");
      break;
    }
    case "crumbs": {
      const air = q(smooth01((f - (W.pockets - 4)) / 16), 20), cozy = q(smooth01((f - (W.sweater2 - 4)) / 12), 20), ph = q((t * 1.5) % 1, 12);
      card(out, `crumb${air}|${cozy}|${ph}`, (p) => fxCrumbCard(p, air, cozy, ph), f, s.a);
      break;
    }
    case "tuscany": {
      man(out, cam, SAILORS[0], deck(19, f, -0.6, 2.6), t, "grin", { look: 1 }, [], 1.8);
      man(out, cam, SAILORS[3], deck(19, f, 0.7, -1.8), t, "smile", { look: -1, wave: after(f, W.calcutta) ? 0.8 : undefined }, [], 1.8);
      break;
    }
    case "map": {
      const u = q(smooth01((f - (W.four2 - 4)) / 45), 40);
      card(out, `map${u}`, (p) => fxMapCard(p, u, 1), f, s.a);
      break;
    }
    case "tons": {
      man(out, cam, TUDOR_OLD, Bo([-0.6, D0, -7.0]), t, "grin", { look: 1 }, []);
      for (let k = 0; k < 3; k++) {
        const z = -2.5 - ((t * 1.2 + k * 2.0) % 6.0);
        carrier(out, cam, SAILORS[k], Bo([0.8 - 0.4 * (k % 2), D0, z]), t, 1.2);
      }
      break;
    }
    case "calcutta": {
      const fool = after(f, W.fool), king = after(f, W.iceking), mkt = after(f, W.calcutta2);
      const tu: V3 = Ca([0.4, D0, -4.0]);
      man(out, cam, king ? TUDOR_KING : TUDOR_OLD, tu, t, king ? "grin" : fool ? "nervous" : "smile", { look: 0, wave: king ? 0.9 : undefined }, [W.fool, W.iceking]);
      if (king) {
        pop(out, "crown", 300, fxCrownPop, f, W.iceking - 2, 30, off(cam, tu, 0, 2.15), 0.7);
        spark(out, cam, f, W.king, off(cam, tu, -0.5, 1.9), 0.45);
      }
      const cheer = mkt;
      const spots: V3[] = [[2.0, D0, -5.4], [-1.6, D0, -6.0], [3.2, D0, -7.4], [-0.6, D0, -8.4], [1.2, D0, 1.6], [-1.8, D0, 2.4], [2.8, D0, 2.8], [0.2, D0, 3.6]];
      spots.forEach((d, k) => man(out, cam, INDIA[k], Ca(d), t, cheer ? (k % 2 ? "laugh" : "grin") : "smile", { look: d[0] > 0.4 ? -1 : 1, wave: cheerWave(t, k, cheer) }, [W.calcutta2]));
      break;
    }
    case "paper2": {
      const wink = q(smooth01((f - (W.newspaper - 2)) / 10), 20);
      card(out, `paper2${wink}`, (p) => fxPaperCard(p, 1, true, wink), f, s.a);
      break;
    }
    case "ending": {
      const tu: V3 = Ca([0.4, D0, -4.0]), right = after(f, W.right), joke = after(f, W.joke2);
      man(out, cam, TUDOR_KING, tu, t, joke ? "laugh" : right ? "grin" : "smile", { look: 0, wave: right ? q(0.8 + 0.12 * Math.sin(t * 9), 20) : undefined, prop: "iceblock" }, [W.right, W.joke2]);
      const spots: V3[] = [[2.0, D0, -5.4], [-1.6, D0, -6.0], [3.2, D0, -7.4], [-0.6, D0, -8.4], [1.2, D0, 1.6], [-1.8, D0, 2.4], [2.8, D0, 2.8], [0.2, D0, 3.6]];
      spots.forEach((d, k) => man(out, cam, INDIA[k], Ca(d), t, k % 2 ? "laugh" : "grin", { look: d[0] > 0.4 ? -1 : 1, wave: cheerWave(t, k, true) }));
      spark(out, cam, f, W.joke2, off(cam, tu, 0.5, 2.3), 0.5);
      spark(out, cam, f, W.joke2 + 6, off(cam, tu, -0.6, 2.0), 0.4);
      break;
    }
  }
  return out;
};
export { FPS };
void bodySide; void fxBurst; void fxRipple; void ripple; void spray; void STACK; void LONE; void WY; void CARD_AT; void POND; void HOLD; void clamp01;
