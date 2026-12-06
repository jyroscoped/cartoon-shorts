// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade(); standing
// ones get a soft multiply contact blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, swingKid, fxShadow, fxContact, fxNote, fxBurst, fxSign, SKINS, OFFICER, Outfit, Expr, FrontOpts, SideOpts, soldier, townsfolk } from "../../engine/toon";
import { sparkle, fxBang, fxWhat, fxPuff, fxSpray, fxRipple, fxBounceCard, fxBootsCard } from "./fx";
import { FPS, D0, WY, WADE, L, SHOTS, V3, clamp01, W, CARD_AT, STUDY, SWING, SB, BEAT, BOLT_AT, LANES, headZ, deckY, column, swingA } from "./story";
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
/** the swing card: 700 x 2300 design units hung from its pivot at design (350, 20) */
export const SWINGGEO = (() => { const g = new THREE.PlaneGeometry(700 * SU, 2300 * SU); g.translate(0, -(1150 - 20) * SU, 0); return g; })();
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
/** the riflemen: seven looks (one per head shape), so a column in step still shares canvases */
const MEN: Who[] = Array.from({ length: 7 }, (_, v) => who(100 + v * 7 + v, soldier(v % 4), `rifle${v % 4}`));
const man7 = (i: number) => MEN[(i * 3 + Math.floor(i / 4)) % 7];
/** Lieutenant Fitzgerald: young, tall shako, red sash */
const LT_O: Outfit = { ...OFFICER, build: "adult", moustache: undefined, skin: SKINS[0] };
const LT = who(900, LT_O, "lt");
/** his father, who paid for the bridge */
const DAD = who(901, { jacket: "#5a3350", pants: "#6a6a72", boots: "#2b2328", hat: "hair", hair: "#c9c4bc", moustache: "#c9c4bc", beard: "#c9c4bc", specs: true, build: "stout", buttons: "#e8c45a", sash: "#e8dfc8", skin: SKINS[0] }, "dad");
const FOLK: Who[] = Array.from({ length: 8 }, (_, v) => who(1100 + v, townsfolk(v), `town${v}`));
const CHILD = who(930, { jacket: "#c0453a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#2a5aa8", build: "kid", skin: SKINS[1] }, "swingkid");
const PUSHER = who(931, { jacket: "#2f5f6a", pants: "#c4a878", boots: "#2b2328", hat: "tophat", moustache: "#4a3020", buttons: "#e8c45a", skin: SKINS[2] }, "pusher");

/** footfall phase locked to the deck's bounce: both feet land twice per stride */
const stepPhase = (f: number, off = 0) => q((((f / (2 * BEAT) + off) % 1) + 1) % 1, 18);
type ColOpt = { expr: (i: number) => Expr; stomp?: number; skip?: (x: number, z: number) => boolean };
/** the column and its lieutenant, posed from story.ts column() */
const troops = (out: Stage, cam: CamInfo, t: number, f: number, id: number, o: ColOpt) => {
  for (const m of column(id, f)) {
    if (o.skip?.(m.x, m.z)) continue;
    const w = man7(m.i), ex = o.expr(m.i), blink = lidAt(t, w.i);
    if (m.state === "march") {
      const phase = stepPhase(f);
      add(out, cam, w, [m.x, m.y, m.z], { mode: "march", phase, expr: ex, blink, look: 0, lift: 60 }, { scale: 0.86, side: { dx: 0, dz: -1, so: { mode: "march", phase, stride: 0.85, stomp: o.stomp ?? 1, expr: ex, blink } } });
    } else if (m.state === "air") {
      add(out, cam, w, [m.x, m.y, m.z], { mode: "fall", expr: "shock", blink: 0, wave: 0.9 }, { scale: 0.86, noBlob: true, roll: q((m.i % 2 ? 1 : -1) * 1.3 * Math.sin(Math.PI * m.u * 0.8), 16), near: 2.0 });
    } else {
      const wet = m.state === "water", bob = wet ? 0.025 * Math.sin(t * 4 + m.i) : 0;
      add(out, cam, w, [m.x, m.y + bob, m.z], { mode: "stand", expr: ex, blink, look: m.i % 3 - 1, wave: !wet && id !== 4 && m.i % 5 === 0 ? 0.8 : undefined }, { scale: 0.86, noBlob: wet, near: 2.0 });
      if (wet) {
        const age = f - m.land;
        if (id === 11 && age >= 0 && m.i % 2 === 0) spray(out, f, Math.round(m.land), 16, [m.x, WY, m.z + 0.25], 1.35);
        const v = (((f + m.i * 5) % 30) + 0.5) / 30;
        if (m.i % 2 === 0) ripple(out, Math.floor(v * 30), 0, 30, [m.x, WY + 0.02 + (m.i % 5) * 0.002, m.z], 1.9);
      }
    }
  }
};
const lieutenant = (out: Stage, cam: CamInfo, t: number, f: number, at: V3, ex: Expr, moving: boolean, swaps: number[] = [], more: Partial<FrontOpts> = {}) => {
  const blink = lidAt(t, LT.i, swaps.map((s) => s / FPS)), phase = stepPhase(f);
  if (moving) add(out, cam, LT, at, { mode: "march", phase, expr: ex, blink }, { side: { dx: 0, dz: -1, so: { mode: "march", phase, stride: 0.85, expr: ex, blink } } });
  else man(out, cam, LT, at, t, ex, more, swaps, 2.0);
};
const note = (out: Stage, cam: CamInfo, f: number, i: number, at: V3) => {
  const u = (((f + i * 13) % 34) + 0.5) / 34, pop = Math.min(1, u * 5) * (u > 0.85 ? (1 - u) / 0.15 : 1);
  if (pop < 0.15) return;
  const p = off(cam, at, 0.3 * Math.sin(u * 7 + i), 0.75 * u, 0.4);
  fxAt(out, `note${i % 2}`, 200, 280, (pn) => fxNote(pn, i % 2), p, 0.28 * pop, 0.39 * pop);
};
const dust = (out: Stage, f: number, f0: number, dur: number, at: V3, size: number, col = "214,200,180") => {
  const u = (f - f0) / dur;
  if (u < 0 || u >= 1) return;
  const uu = q(u, 14);
  fxAt(out, `dust${uu}${col}`, 300, 300, (p) => fxPuff(p, uu, col), [at[0], at[1] + 0.5 * u, at[2]], size * (0.6 + 0.8 * u), size * (0.6 + 0.8 * u), { soft: true });
};
/** the front rank's lieutenant position */
const ltAt = (id: number, f: number): V3 => { const z = headZ(id, f) - 1.6; return [0, Math.abs(z) < L ? deckY(0, z, id, f) : D0 + 0.02, z]; };

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "hook": {
      troops(out, cam, t, f, id, { expr: (i) => (i % 3 === 0 ? "whistle" : i % 3 === 1 ? "grin" : "smile_closed"), stomp: 1.3 });
      lieutenant(out, cam, t, f, ltAt(id, f), f >= W.wreck - 2 ? "grin" : "smile", true);
      for (let k = 0; k < 4; k++) man(out, cam, FOLK[k], [(k % 2 ? 1 : -1) * (4.3 + 0.9 * k), D0, -L - 1.6 - 0.7 * (k % 2)], t, f >= W.wreck - 2 ? "shock" : "neutral", { look: k % 2 ? -1 : 1 }, [W.wreck]);
      if (f >= W.wreck - 2) { bang(out, f, W.wreck - 2, [3.4, 3.2, -8.5], 0.9); dust(out, f, W.wreck - 2, 20, [2.4, D0 + 0.3, L - 0.2], 1.5); }
      if (f >= W.walking - 3) for (let k = 0; k < 3; k++) note(out, cam, f, k, [1.4, deckY(1.4, 0.8 * k - 1, id, f) + 1.9, 0.8 * k - 1]);
      break;
    }
    case "town": {
      for (let k = 0; k < 6; k++) { const z = (k % 2 ? -1 : 1) * (L + 1.5 + 0.3 * k), x = (k < 3 ? 1 : -1) * (5 + 2.1 * (k % 3)); walker(out, cam, FOLK[k], [x + (k % 2 ? 0.8 : -0.8) * (t - 5), D0, z], k % 2 ? 1 : -1, 0, 0.8, t, "smile_closed"); }
      if (f >= W.iron - 3) { spark(out, cam, f, W.iron - 1, [2.6, 3.9, 9.9], 0.7); spark(out, cam, f, W.chains - 1, [2.6, 2.4, 7.2], 0.6); }
      if (f >= W.broughton - 3 && f < W.iron - 3) spark(out, cam, f, W.broughton, [2.5, D0 + 0.5, -2], 0.8);
      break;
    }
    case "road": {
      troops(out, cam, t, f, id, { expr: (i) => (i % 4 === 0 ? "smile" : i % 4 === 2 ? "relief" : "smile_closed") });
      lieutenant(out, cam, t, f, [0, D0 + 0.02, headZ(id, f) - 1.6], "smile", true);
      for (let k = 0; k < 4; k++) man(out, cam, FOLK[k + 2], [(k % 2 ? -1 : 1) * (4.2 + 0.3 * k), D0, 16 + 3.2 * k], t, f >= W.home - 2 ? "grin" : "smile", { wave: k === 1 && f >= W.home - 2 ? cheerWave(t, 1, true) : undefined }, [W.home]);
      if (f >= W.four - 3) for (let k = 0; k < 4; k++) spark(out, cam, f, W.four - 1 + 3 * k, [LANES[k], D0 + 2.25, headZ(id, f)], 0.45);
      break;
    }
    case "officer": {
      troops(out, cam, t, f, id, { expr: (i) => (i % 2 ? "neutral" : "smile_closed") });
      const at: V3 = [0, D0 + 0.02, 14.2];
      lieutenant(out, cam, t, f, at, f >= W.name - 2 ? "grin" : f >= W.remember - 2 ? "stern" : f >= W.fitzgerald - 2 ? "grin" : "smile", false, [W.fitzgerald, W.remember, W.name], { look: f >= W.remember - 2 ? 0 : -1, wave: f >= W.remember - 2 && f < W.name + 14 ? 0.55 : undefined });
      spark(out, cam, f, W.fitzgerald, off(cam, at, 0.42, 2.2), 0.42); spark(out, cam, f, W.name, off(cam, at, -0.45, 2.05), 0.45);
      break;
    }
    case "stepon": {
      troops(out, cam, t, f, id, { expr: (i) => (i % 3 === 0 ? "grin" : "smile_closed"), stomp: 1.2 });
      lieutenant(out, cam, t, f, ltAt(id, f), "smile", true);
      for (const [wf, k] of [[W.left, 0], [W.right, 1], [W.left2, 2], [W.right2, 3]] as const) dust(out, f, wf - 1, 12, [1.9, deckY(1.5, 8, id, f) + 0.05, 7.2 + 0.8 * k], 0.6);
      break;
    }
    case "bouncing": {
      const on = f >= W.bouncing - 2;
      troops(out, cam, t, f, id, { expr: (i) => (on ? (i % 3 === 0 ? "shock" : "grin") : "smile_closed"), stomp: 1.2 });
      lieutenant(out, cam, t, f, ltAt(id, f), on ? "shock" : "smile", true, [W.bouncing]);
      bang(out, f, W.bouncing - 2, [2.0, 3.4, ltAt(id, f)[2]], 0.75, true);
      if (f >= W.exactly - 3) for (let k = 0; k < 3; k++) { const u = (((f + k * 6) % 18) + 0.5) / 18; ripple(out, Math.floor(u * 18), 0, 18, [3.4 - k, WY + 0.02 + 0.002 * k, -5 + 5 * k], 3.0); }
      break;
    }
    case "sensible": {
      const at: V3 = [5.2, D0, 13.2], go = f >= W.stop - 2;
      man(out, cam, FOLK[1], at, t, go ? "shock" : "nervous", { look: -1, wave: go ? q(0.75 + 0.15 * Math.sin(t * 10), 20) : undefined }, [W.stop]);
      man(out, cam, FOLK[0], [3.9, D0, 12.7], t, go ? "shock" : "nervous", { look: -1 }, [W.stop]);
      man(out, cam, FOLK[3], [6.4, D0, 12.5], t, "nervous", { look: -1 });
      if (go && f < W.these - 3) bang(out, f, W.stop - 2, [4.9, D0 + 2.75, 13.0], 0.6);
      const w = f >= W.wonderful - 2;
      troops(out, cam, t, f, id, { expr: (i) => (w ? (i % 2 ? "laugh" : "grin") : "smile"), stomp: 1.3 });
      lieutenant(out, cam, t, f, ltAt(id, f), w ? "laugh" : "nervous", true, [W.wonderful]);
      if (w) for (let k = 0; k < 3; k++) spark(out, cam, f, W.wonderful - 1 + 4 * k, [1.9, deckY(1.5, -1 + k, id, f) + 2.2 + 0.2 * (k % 2), -1.5 + 1.2 * k], 0.45);
      break;
    }
    case "whistle": {
      const st = f >= W.stamp - 2;
      troops(out, cam, t, f, id, { expr: (i) => (i % 3 === 2 ? "grin" : "whistle"), stomp: st ? 1.9 : 1 });
      lieutenant(out, cam, t, f, ltAt(id, f), "whistle", true);
      if (f >= W.whistle - 3) for (let k = 0; k < 5; k++) note(out, cam, f, k, [1.9, deckY(1.5, -3 + 1.4 * k, id, f) + 1.75, -3 + 1.4 * k]);
      if (st) for (let k = 0; k < 4; k++) dust(out, (f + k * 5) % 18, 0, 18, [2.2, deckY(2, -2 + 1.7 * k, id, f) + 0.05, -2 + 1.7 * k], 0.7);
      break;
    }
    case "higher": {
      troops(out, cam, t, f, id, { expr: (i) => (i % 2 ? "laugh" : "whistle"), stomp: 1.8 });
      lieutenant(out, cam, t, f, ltAt(id, f), "laugh", true);
      for (let k = 0; k < 4; k++) man(out, cam, FOLK[k], [4.6 + 1.5 * k, D0, -L - 1.4 - 0.4 * (k % 2)], t, "shock", { look: -1, wave: k % 2 ? 0.85 : undefined });
      for (let k = 0; k < 3; k++) { const wf = [W.higher, W.higher2, W.higher3][k]; spark(out, cam, f, wf, [2.5, 3.2 + 0.7 * k, 2 - 3 * k], 0.7 + 0.2 * k); }
      for (let k = 0; k < 4; k++) { const u = (((f + k * 5) % 18) + 0.5) / 18; ripple(out, Math.floor(u * 18), 0, 18, [3.8 - k % 2, WY + 0.02 + 0.002 * k, -7 + 4.5 * k], 3.4); }
      break;
    }
    case "bang": {
      const hit = f >= W.bang - 2;
      troops(out, cam, t, f, id, { expr: (i) => (hit ? "shock" : "grin") });
      lieutenant(out, cam, t, f, ltAt(id, f), hit ? "shock" : "laugh", false, [W.bang]);
      if (hit) {
        const u = clamp01((f - W.bang + 2) / 14);
        if (u < 1) { const uu = q(u, 14); fxAt(out, `burst${uu}`, 500, 500, (p) => fxBurst(p, uu), [BOLT_AT[0] + 0.5, BOLT_AT[1] + 0.25, BOLT_AT[2] + 0.2], 1.8, 1.8); }
        dust(out, f, W.bang, 24, [BOLT_AT[0], D0 + 0.4, BOLT_AT[2]], 1.2);
      }
      for (let k = 0; k < 4; k++) { const f0 = W.ragged - 2 + 6 * k, at: V3 = [2.6, 3.0 + 0.45 * (k % 2), -1.5 + 1.9 * k]; const u = (f - f0) / 12; if (u >= 0 && u < 1) { const uu = q(u, 12); fxAt(out, `burst${uu}`, 500, 500, (p) => fxBurst(p, uu), at, 1.1, 1.1); } }
      break;
    }
    case "collapse": {
      troops(out, cam, t, f, id, { expr: (i) => (i % 3 === 0 ? "pained" : "shock") });
      const lz = headZ(id, f) - 1.6;
      lieutenant(out, cam, t, f, [0, deckY(0, lz, id, f), lz], "shock", false, [W.topples], { wave: f >= W.corner - 2 ? 0.85 : undefined });
      for (let k = 0; k < 4; k++) man(out, cam, FOLK[k + 2], [4.4 + 1.6 * k, D0, L + 3.6 + 0.5 * (k % 2)], t, "shock", { look: -1, wave: k % 2 ? 0.85 : undefined });
      dust(out, f, W.an - 2, 26, [2.9, D0 + 0.3, L + 0.4], 2.0); dust(out, f, W.topples, 30, [2.4, D0 + 0.8, L - 1.6], 2.4);
      for (let k = 0; k < 3; k++) spray(out, f, W.drops - 2 + 6 * k, 20, [2.8 + 0.6 * k, WY, L - 2.2 - 2.4 * k], 2.8 - 0.4 * k);
      bang(out, f, W.against - 2, [3.4, 1.6, 3.5], 0.9);
      break;
    }
    case "shallow": {
      const calm = f >= W.nobody - 2, at: V3 = [4.6, WADE, 6.6];
      troops(out, cam, t, f, id, { expr: (i) => (calm ? (i % 3 === 0 ? "relief_open" : "relief") : i % 3 === 0 ? "dazed" : "shock"), skip: (x, z) => (x > 3.0 && z > 4.6) || (x > 5.4 && z > 2.5) });
      man(out, cam, MEN[2], at, t, calm ? "relief_open" : f >= W.onlyw - 2 ? "smile" : "dazed", { look: f >= W.two - 2 && !calm ? 1 : 0, wave: f >= W.two - 2 && !calm ? 0.25 : undefined }, [W.onlyw, W.nobody], 1.6);
      for (let k = 0; k < 2; k++) { const v = (((f + k * 14) % 28) + 0.5) / 28; ripple(out, Math.floor(v * 28), 0, 28, [at[0], WY + 0.025 + 0.003 * k, at[2]], 2.2); }
      spark(out, cam, f, W.two - 1, [5.05, WY + 0.12, 6.75], 0.35); spark(out, cam, f, W.feet - 1, [4.2, WY + 0.1, 6.9], 0.35); spark(out, cam, f, W.nobody, [4.6, WY + 2.15, 6.7], 0.45);
      break;
    }
    case "hurt": {
      troops(out, cam, t, f, id, { expr: (i) => (i % 2 ? "pained" : "dazed"), skip: (x, z) => x > 3.6 && z > 3 });
      const sit = (w: Who, at: V3, ex: Expr) => add(out, cam, w, at, { mode: "sit", expr: ex, blink: lidAt(t, w.i) }, { scale: 0.86, near: 2.0 });
      sit(MEN[1], [4.3, D0 + 0.05, L + 1.7], f >= W.hurt - 2 ? "pained" : "dazed");
      sit(MEN[4], [6.5, D0 + 0.05, L + 1.2], f >= W.broken - 2 ? "pained" : "neutral");
      sit(MEN[5], [5.5, D0 + 0.05, L + 3.6], "dazed");
      man(out, cam, FOLK[1], [3.0, D0, L + 2.9], t, "nervous", { look: 1 });
      man(out, cam, FOLK[4], [7.6, D0, L + 2.5], t, f >= W.bones - 2 ? "pained" : "nervous", { look: -1 }, [W.bones]);
      break;
    }
    case "natural": {
      const show = q(easeO((f - (W.own - 5)) / 10), 10), ph = q((((f - W.natural) / 30) % 1 + 1) % 1, 15);
      card(out, `nat${show}|${ph}`, (p) => fxBounceCard(p, show, ph), f, 1217);
      break;
    }
    case "swing": {
      const a = swingA(f), big = f >= W.climbs - 2, pivot: V3 = [SWING[0], SWING[1] + 4.9, SWING[2]];
      const kick = q(clamp01(0.5 + 1.2 * (swingA(f + 5) - a)), 8), ex: Expr = big ? "laugh" : f >= W.justright - 2 ? "grin" : f >= W.nothing - 2 ? "neutral" : "smile";
      const blink = lidAt(t, CHILD.i), key = `swing|${kick}|${ex}|${blink}`;
      out.places.push({ key, draw: (p) => swingKid(p, CHILD.o, kick, ex, undefined, blink), x: pivot[0], y: pivot[1], z: pivot[2], yaw: 0, roll: a, geo: "swing", size: [700, 2300, 1] });
      blob(out, SWING[0] + 3.9 * Math.sin(a), SWING[1], SWING[2], 1.1, 0.8);
      const f0 = W.push - 3, near = Math.pow(Math.max(0, Math.cos((Math.PI * 2 * (f - (f0 - 7))) / 34)), 3), pose = q(near, 8);
      const px = SWING[0] - 1.35 - 2.15 * smooth01((f - W.timeit) / 70);
      const pex: Expr = big ? "laugh" : f >= W.timeit - 2 ? "grin" : f >= W.nothing - 2 ? "neutral" : "smile";
      add(out, cam, PUSHER, [px, SWING[1], SWING[2] - 0.15], { mode: "stand", expr: pex, blink: lidAt(t, PUSHER.i), look: 1 }, { side: { dx: 1, dz: 0, so: { mode: "push", pose, expr: pex, blink: lidAt(t, PUSHER.i), hand: [470 + 80 * pose, 560] } }, near: 2.0 });
      bang(out, f, W.nothing - 2, [SWING[0] + 0.9, SWING[1] + 3.0, SWING[2] + 0.2], 0.7, true);
      for (const wf of [W.every, W.push2, W.justright]) spark(out, cam, f, wf, [px + 0.75, SWING[1] + 1.3, SWING[2] + 0.2], 0.6);
      if (big) for (let k = 0; k < 2; k++) spark(out, cam, f, [W.higher4, W.higher5][k], [SWING[0] + 1.8 - 3.4 * k, SWING[1] + 3.7, SWING[2] + 0.2], 0.7);
      break;
    }
    case "boots": {
      const ph = q((((f - W.boots2) / BEAT) % 1 + 1) % 1, 18), beat = q(easeO((f - (W.beat - 3)) / 8), 8), along = q(smooth01((f - (W.together - 5)) / 10), 8);
      card(out, `boot${ph}|${beat}|${along}`, (p) => fxBootsCard(p, ph, along, beat), f, 1474);
      break;
    }
    case "bolt": {
      if (f >= W.andthe - 3) {
        troops(out, cam, t, f, id, { expr: (i) => (i % 2 ? "laugh" : "whistle"), stomp: 1.9 });
        lieutenant(out, cam, t, f, ltAt(id, f), "grin", true);
        for (let k = 0; k < 4; k++) dust(out, (f + k * 4) % 18, 0, 18, [2.2, deckY(2, -1 + 1.6 * k, id, f) + 0.05, -1 + 1.6 * k], 0.75);
        bang(out, f, W.off - 2, [2.9, 3.0, 2.2], 0.8);
      } else {
        spark(out, cam, f, W.bolt - 1, [BOLT_AT[0] + 0.28, BOLT_AT[1] + 0.34, BOLT_AT[2] + 0.2], 0.4);
        const u = (f - W.snapped + 2) / 14;
        if (u >= 0 && u < 1) { const uu = q(u, 14); fxAt(out, `burst${uu}`, 500, 500, (p) => fxBurst(p, uu), [BOLT_AT[0] + 0.3, BOLT_AT[1] + 0.15, BOLT_AT[2] + 0.25], 1.4, 1.4); }
        dust(out, f, W.snapped, 22, [BOLT_AT[0], D0 + 0.42, BOLT_AT[2]], 0.9);
        spark(out, cam, f, W.weak, [BOLT_AT[0] + 0.2, D0 + 0.62, BOLT_AT[2] + 0.2], 0.35);
      }
      break;
    }
    case "breakstep": {
      const broke = f >= W.brk - 2, a = (f - s.a) / FPS;
      for (let r = 0; r < 6; r++) for (let l = 0; l < 3; l++) {
        const i = r * 3 + l, w = man7(i), x = SB - 1.45 + 1.45 * l + (broke ? 0.3 * (hh(i, 6) - 0.5) : 0);
        const sp = 1.0 + (broke ? (hh(i, 7) - 0.5) * 0.7 * smooth01((f - W.brk) / 20) : 0), z = 3.0 + r * 1.55 - sp * a + (broke ? 0.5 * (hh(i, 8) - 0.5) : 0);
        const phase = broke ? q((((f / (2 * BEAT)) * (0.75 + 0.6 * hh(i, 11)) + hh(i, 12)) % 1 + 1) % 1, 18) : stepPhase(f);
        const ex: Expr = broke ? (i % 3 === 0 ? "whistle" : i % 3 === 1 ? "smile" : "nervous") : "neutral", blink = lidAt(t, w.i);
        add(out, cam, w, [x, D0 + 0.05, z], { mode: "march", phase, expr: ex, blink }, { scale: 0.86, side: { dx: 0, dz: -1, so: { mode: "march", phase, stride: 0.85, expr: ex, blink } } });
      }
      man(out, cam, LT, [SB + 0.35, D0 + 0.05, -1.7], t, broke ? "grin" : f >= W.order - 2 ? "stern" : "neutral", { look: 0, wave: broke ? q(0.75 + 0.15 * Math.sin(t * 11), 20) : f >= W.order - 2 ? 0.45 : undefined }, [W.order, W.brk]);
      bang(out, f, W.brk - 2, [SB + 1.1, D0 + 2.75, -1.7], 0.6);
      break;
    }
    case "owner": {
      const gasp = f >= W.fitz2 - 2, at = IN(STUDY, [-0.62, 0, -1.5]);
      man(out, cam, DAD, at, t, f >= W.too - 2 ? "pained" : gasp ? "shock" : f >= W.wasf - 2 ? "nervous" : f >= W.paid - 2 ? "grin" : "smile", { look: gasp ? 1 : -1, wave: f >= W.paid - 2 && f < W.his - 3 ? 0.55 : undefined }, [W.paid, W.wasf, W.fitz2, W.too]);
      spark(out, cam, f, W.paid, IN(STUDY, [-1.3, 2.95, -3.0]), 0.55); spark(out, cam, f, W.bridge3, IN(STUDY, [-2.5, 2.0, -3.0]), 0.45);
      bang(out, f, W.fitz2 - 2, IN(STUDY, [-0.42, 2.5, -1.2]), 0.46);
      spark(out, cam, f, W.fitz2 + 1, IN(STUDY, [0.42, 3.22, -3.0]), 0.5); spark(out, cam, f, W.too, IN(STUDY, [-0.15, 2.35, -3.0]), 0.45);
      break;
    }
    case "ending": {
      const lt: V3 = [4.7, WADE, 7.4], dad: V3 = [5.4, D0 + 0.05, 12.15];
      troops(out, cam, t, f, id, { expr: (i) => (i % 3 === 0 ? "pained" : i % 3 === 1 ? "neutral" : "dazed"), skip: (x, z) => (x > 2.6 && z > -0.5) });
      const stomped = f >= W.stomped - 2, dads = f >= W.dads - 2, end = f >= W.river2 - 2;
      man(out, cam, LT, [lt[0], lt[1] + 0.02 * Math.sin(t * 4), lt[2]], t, end ? "smile" : dads ? "pained" : stomped ? "nervous" : "dazed", { look: dads && !end ? 1 : 0, wave: end ? 0.3 : undefined, headTilt: end ? q(0.12 * smooth01((f - W.river2) / 14), 12) : 0 }, [W.stomped, W.dads, W.river2], 1.6);
      man(out, cam, DAD, dad, t, end ? "pained" : dads ? "stern" : "shock", { look: -1, wave: dads && !end ? q(0.55 + 0.12 * Math.sin(t * 12), 20) : undefined }, [W.dads, W.river2], 2.0);
      man(out, cam, FOLK[1], [8.6, D0 + 0.05, 13.1], t, end ? "laugh" : "shock", { look: -1 }, [W.river2]);
      man(out, cam, FOLK[0], [2.3, D0 + 0.05, 13.6], t, end ? "grin" : "nervous", { look: 1 }, [W.river2]);
      for (let k = 0; k < 2; k++) { const v = (((f + k * 15) % 30) + 0.5) / 30; ripple(out, Math.floor(v * 30), 0, 30, [lt[0], WY + 0.025 + 0.003 * k, lt[2]], 2.4); }
      spray(out, f, W.stomped - 2, 18, [lt[0] - 0.55, WY, lt[2] + 0.1], 1.0); spray(out, f, W.stomped, 18, [lt[0] + 0.55, WY, lt[2] - 0.1], 0.9);
      bang(out, f, W.dads - 2, [5.1, D0 + 2.65, 12.2], 0.75);
      spray(out, f, W.river2 - 2, 22, [lt[0] + 0.1, WY, lt[2] - 0.5], 1.7);
      break;
    }
  }
  return out;
};
export { FPS };
void bodySide; void fxShadow; void sparkle; void fxSign;
