// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade(); standing
// ones get a soft multiply contact blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer.
// The horses are one lit card each (fx.ts horse, x1.75), mirrored to face the way they travel; Russell rides his.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, SKINS, Outfit, Expr, FrontOpts, SideOpts, townsfolk, tourist } from "../../engine/toon";
import { sparkle, fxBang, fxWhat, fxPuff, fxSpray, fxRipple, fxConfetti, fxThink, horse, HorseMood, Rider, fxSpeedCard, fxPancakeCard, fxCatchCard, fxBalanceCard, fxFibreCard } from "./fx";
import { FPS, D0, WY, SHOTS, V3, clamp01, W, CARD_AT, TANK, STUDY, COMP, AQ, DECK, PATH_Z, zc, waveX, waveH, boatX, rider } from "./story";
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
/** Russell: tall hat, blue frock coat, buff trousers, brown side whiskers */
const RUSSELL = who(900, { jacket: "#2c4f8a", pants: "#c4a878", boots: "#2b2328", hat: "tophat", hair: "#7a4a28", moustache: "#7a4a28", buttons: "#e8c45a", sash: "#e8dfc8", skin: SKINS[0] }, "russell");
const BOATMAN = who(901, { jacket: "#a8503a", pants: "#4a4a52", boots: "#2b2328", hat: "cap", cap: "#2b3a5a", beard: "#6a4a2a", build: "stout", skin: SKINS[3], belt: "#3a2a20" }, "boatman");
const LAD = who(902, { jacket: "#5f8a3a", pants: "#6a5240", boots: "#3a2a20", hat: "cap", cap: "#8a5a35", build: "kid", skin: SKINS[1] }, "lad");
const PROFS: Who[] = [
  who(903, { jacket: "#2b2730", pants: "#4a4a52", boots: "#1d1b22", hat: "hair", hair: "#d8d4cc", beard: "#d8d4cc", moustache: "#d8d4cc", specs: true, build: "stout", buttons: "#e8c45a", skin: SKINS[0] }, "profA"),
  who(904, { jacket: "#4a2f3a", pants: "#2b2730", boots: "#1d1b22", hat: "tophat", moustache: "#9a9a9a", skin: SKINS[2], buttons: "#e8c45a" }, "profB"),
];
const BOFFINS: Who[] = [
  who(905, { jacket: "#f4f6f8", pants: "#3b5b9a", boots: "#2b2328", hat: "hair", hair: "#3a2a20", specs: true, skin: SKINS[1] }, "boffinA"),
  who(906, { jacket: "#f4f6f8", pants: "#6b5a44", boots: "#2b2328", hat: "hair", hair: "#a8602a", dress: "#f4f6f8", skin: SKINS[0] }, "boffinB"),
];
const MAYOR = who(907, { jacket: "#2b2f3a", pants: "#5a5a62", boots: "#2b2730", hat: "hair", hair: "#9a9a9a", sash: "#c0353a", build: "stout", buttons: "#e8c45a", skin: SKINS[1] }, "mayor95");
const GUESTS: Who[] = Array.from({ length: 12 }, (_, v) => { const o = tourist(v); if (v % 4 === 3) o.build = "kid"; return who(1000 + v, o, `guest${v}`); });
const WALKERS: Who[] = Array.from({ length: 6 }, (_, v) => who(1100 + v, townsfolk(v), `town${v}`));
const KID = who(930, { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid", skin: SKINS[1] }, "kid");

// ---------------- the horses ----------------
/** one horse at (x, z) facing (dx, dz), with an optional rider */
const steed = (out: Stage, cam: CamInfo, t: number, x: number, z: number, y: number, mood: HorseMood, seed: number, rd?: Rider & { key: string }, dir = 1, rate = 2.2) => {
  if (cam.pos.distanceTo(tmp.set(x, y + 1.6, z)) < 2.4) return;
  const moving = mood === "gallop" || mood === "pull";
  const ph = moving ? q((((t * (mood === "gallop" ? rate : 1.1) + seed * 0.31) % 1) + 1) % 1, 12) : 0;
  const mirror = dir * cam.right.x < 0;
  out.places.push({ key: `horse|${mood}|${ph}|${seed}|${rd ? rd.key : ""}`, draw: (p) => horse(p, mood, ph, seed, rd), x, y, z, scale: 1.75, mirror, size: [900, 1500, 1.5] });
  blob(out, x, y, z, 2.0);
};
/** Russell in the saddle at x on the towpath, hoof dust behind when galloping */
const mounted = (out: Stage, cam: CamInfo, t: number, f: number, x: number, gallop: boolean, ex: Expr) => {
  const z = zc(x) + PATH_Z;
  steed(out, cam, t, x, z, D0, gallop ? "gallop" : "stand", 0, { o: RUSSELL.o, expr: ex, key: `russ-${ex}` });
  if (gallop) for (let k = 0; k < 3; k++) {
    const u = (((f + k * 4) % 12) + 0.5) / 12, uu = q(u, 12);
    fxAt(out, `dust${uu}`, 300, 300, (p) => fxPuff(p, uu, "214,190,150"), [x - 1.3 - 2.0 * u, D0 + 0.25 + 0.35 * u, z + 0.25 * (k - 1)], 0.6 + 0.8 * u, 0.6 + 0.8 * u, { soft: true });
  }
};
const towTeam = (out: Stage, cam: CamInfo, t: number, bx: number, mood: HorseMood, ladEx: Expr) => {
  for (const [k, dx] of [[1, 8.5], [2, 11.4]] as const) steed(out, cam, t, bx + dx, PATH_Z + (k === 1 ? -0.1 : 0.15), D0, mood, k);
  const lx = bx + 12.9, at: V3 = [lx, D0, PATH_Z + 0.9];
  if (mood === "pull") walker(out, cam, LAD, at, 1, 0, 2.4, t, ladEx);
  else man(out, cam, LAD, at, t, ladEx, { look: -1 });
};
const boatman = (out: Stage, cam: CamInfo, t: number, bx: number, ex: Expr, wave?: number, lurch = 0) =>
  add(out, cam, BOATMAN, [bx - 7.15 + lurch, WY + 0.55, 1.2], { mode: "stand", expr: ex, blink: lidAt(t, BOATMAN.i), look: 1, wave, headTilt: lurch * 0.6 }, { noBlob: true, scale: 0.92 });
/** water broken at the foot of the moving hump */
const wake = (out: Stage, f: number, x: number, z: number, k = 1) => {
  for (let i = 0; i < 2; i++) { const u = (((f + i * 11) % 22) + 0.5) / 22; ripple(out, Math.floor(u * 22), 0, 22, [x - 2.4 - 1.4 * u, WY + 0.02 + i * 0.002, z + (i ? 1.5 : -1.4)], 1.8 * k); }
};

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "hook": {
      const r = rider(1, f), wx = waveX(1, f);
      mounted(out, cam, t, f, r.x, true, f >= W.chased - 2 ? "grin" : "stern");
      wake(out, f, wx, 0);
      if (f >= W.wave - 3 && f < W.horseback - 3) { spark(out, cam, f, W.wave - 2, [wx + 0.2, WY + 1.05, -0.8], 0.7); spray(out, f, W.wave - 2, 18, [wx + 0.1, WY + 0.6, -1.2], 1.1); }
      for (let k = 0; k < 5; k++) { const x = 52 + 13 * k, z = zc(x) + 8.4 + (k % 2); man(out, cam, WALKERS[k], [x, D0, z], t, f >= W.wave - 2 ? "shock" : "neutral", { look: -1 }, [W.wave]); }
      break;
    }
    case "intro": {
      const at: V3 = [-30, D0, PATH_Z + 0.1];
      if (f < W.canal - 3) {
        man(out, cam, RUSSELL, at, t, f >= W.russell - 2 ? "grin" : "smile", { wave: f >= W.john - 2 && f < W.canal ? q(0.7 + 0.2 * Math.sin(t * 9), 20) : undefined }, [W.russell]);
        spark(out, cam, f, W.russell, off(cam, at, 0.45, 2.15), 0.4);
      } else if (f < W.working - 3) {
        man(out, cam, RUSSELL, at, t, "smile_closed");
        for (let k = 0; k < 4; k++) { const x = -18 + 15 * k + (k % 2 ? -1 : 1) * 1.2 * (t - 7); walker(out, cam, WALKERS[k], [x, D0, PATH_Z + 0.6], k % 2 ? -1 : 1, 0, 1.2, t, "smile_closed"); }
        steed(out, cam, t, 6 + 1.0 * (t - 7), PATH_Z, D0, "pull", 3);
      } else {
        man(out, cam, RUSSELL, at, t, f >= W.faster - 2 ? "grin" : f >= W.how - 2 ? "stern" : "neutral", { look: 1, wave: f >= W.how - 2 && f < W.faster - 2 ? 0.2 : undefined }, [W.how, W.faster]);
        const pop = q(easeO((f - (W.how - 4)) / 9), 16), run = q(clamp01((f - W.faster + 3) / 12), 12);
        if (pop > 0.02) fxAt(out, `think${pop}|${run}`, 600, 500, (p) => fxThink(p, pop, run), off(cam, at, 0.25, 2.85, 0.3), 1.5, 1.25);
      }
      break;
    }
    case "boat": {
      const bx = boatX(3, f), stopped = f >= W.stops - 3;
      for (const [k, dx] of [[0, 3.6], [3, 4.6], [1, 5.6]] as const) add(out, cam, WALKERS[k], [bx - dx + (stopped ? 0.18 * Math.sin(Math.PI * clamp01((f - W.stops + 3) / 12)) : 0), WY + 1.32, 1.2], { mode: "stand", expr: stopped ? "shock" : "smile_closed", blink: lidAt(t, WALKERS[k].i), look: 1, wave: stopped && k === 3 ? 0.85 : undefined }, { noBlob: true, scale: 0.62 });
      towTeam(out, cam, t, bx, stopped ? "puzzled" : "pull", stopped ? "shock" : "whistle");
      const u = clamp01((f - W.stops + 3) / 12), lurch = stopped ? 0.35 * Math.sin(Math.PI * u) : 0;
      boatman(out, cam, t, bx, stopped ? "shock" : "smile_closed", stopped ? 0.8 : undefined, lurch);
      if (stopped) { bang(out, f, W.stops - 2, [bx - 6.8, D0 + 2.9, 1.2], 0.75); spray(out, f, W.stops - 2, 16, [bx + 0.5, WY, 0.4], 1.5); spray(out, f, W.stops + 2, 16, [bx + 0.3, WY, 2.1], 1.1); bang(out, f, W.stops, [bx + 11.6, D0 + 3.6, PATH_Z], 0.8, true); }
      else if (f < W.then - 3) for (let i = 0; i < 2; i++) { const v = (((f + i * 9) % 18) + 0.5) / 18; ripple(out, Math.floor(v * 18), 0, 18, [bx + 0.2 - 0.8 * v, WY + 0.02, 1.2 + (i ? 1 : -1)], 1.5); }
      break;
    }
    case "bow": {
      const bx = boatX(4, f), wx = waveX(4, f);
      towTeam(out, cam, t, bx, "stand", "nervous");
      boatman(out, cam, t, bx, f >= W.alone - 2 ? "shock" : f >= W.piles - 2 ? "nervous" : "neutral", f >= W.alone - 2 ? 0.75 : undefined);
      if (f < W.rolls - 3) {
        for (let i = 0; i < 3; i++) { const v = (((f + i * 8) % 24) + 0.5) / 24; ripple(out, Math.floor(v * 24), 0, 24, [0.8 + 1.7 * v, WY + 0.03 + i * 0.002 + waveH(4, f) * 0.1, 0.3 + (i - 1) * 1.3], 1.7); }
        spray(out, f, W.keeps - 2, 18, [1.0, WY + 0.1, -0.2], 1.0); spray(out, f, W.up - 2, 18, [wx + 0.2, WY + waveH(4, f), -0.8], 0.9);
      } else {
        wake(out, f, wx, 0, 0.8);
        bang(out, f, W.alone - 2, [wx, WY + 1.7, -0.4], 0.7);
      }
      break;
    }
    case "hump": {
      const wx = waveX(5, f);
      wake(out, f, wx, 0);
      boatman(out, cam, t, boatX(5, f), "nervous");
      towTeam(out, cam, t, boatX(5, f), "stand", "shock");
      spark(out, cam, f, W.smooth - 2, [wx - 0.1, WY + 1.1, -1.2], 0.7); spark(out, cam, f, W.hump - 2, [wx + 0.3, WY + 0.95, 0.9], 0.55);
      break;
    }
    case "fade": {
      if (f < W.thisone - 3) {
        // a stone drops in: ordinary rings spread out and fade to nothing
        spray(out, f, 650, 16, [24, WY, 0.2], 1.5);
        ripple(out, f, 651, 62, [24, WY + 0.025, 0.2], 6.6);
        ripple(out, f, W.spread - 3, 40, [24.2, WY + 0.03, 0.0], 5.2);
      } else wake(out, f, waveX(6, f), 0);
      break;
    }
    case "jump": {
      const r = rider(7, f), wx = waveX(7, f);
      wake(out, f, wx, 0);
      if (r.up < 1) {
        // on foot beside the horse, then up and over into the saddle
        steed(out, cam, t, r.x, PATH_Z, D0, "stand", 0);
        const u = r.up, mx = r.x - 1.7 * (1 - u), y = D0 + 1.0 * u + 0.95 * Math.sin(Math.PI * u), z = PATH_Z + 0.5 * (1 - u) + 0.15;
        add(out, cam, RUSSELL, [mx, y, z], { mode: u > 0.02 ? "fall" : "stand", expr: u > 0.02 ? "grin" : f >= W.so - 2 ? "shock" : "neutral", blink: lidAt(t, RUSSELL.i), look: 1, wave: u > 0.02 ? 0.9 : undefined }, { noBlob: u > 0.1, scale: 1 - 0.06 * u });
        bang(out, f, W.so - 1, [r.x - 1.9, D0 + 2.9, PATH_Z], 0.6);
      } else {
        mounted(out, cam, t, f, r.x, r.gallop > 0.5, f >= W.eight - 2 ? "laugh" : "grin");
        spray(out, f, W.horse + 1, 14, [r.x - 1.0, D0, PATH_Z], 0.9);
      }
      for (let k = 0; k < 3; k++) { const x = 44 + 9 * k; man(out, cam, WALKERS[k + 2], [x, D0, zc(x) + 8.6], t, f >= W.follows - 2 ? "laugh" : "shock", { look: -1 }, [W.follows]); }
      break;
    }
    case "bends": {
      const r = rider(8, f), wx = waveX(8, f);
      const lost = f >= W.loses - 2;
      mounted(out, cam, t, f, r.x, r.gallop > 0.5, lost ? "shock" : f >= W.shrinks - 2 ? "nervous" : "grin");
      wake(out, f, wx, zc(wx), 0.5 + waveH(8, f));
      if (f < W.until - 3) { spark(out, cam, f, W.break1 - 2, [wx + 0.2, WY + 1.1, -0.8], 0.55); spark(out, cam, f, W.spread2 - 2, [wx - 0.8, WY + 0.8, 0.9], 0.45); }
      if (f >= W.loses - 2) { const x = r.x; bang(out, f, W.loses - 2, [x - 0.4, D0 + 4.0, zc(x) + PATH_Z], 1.0, true); }
      break;
    }
    case "tank": {
      const at = IN(TANK, [-0.55, 0.34, -1.65]), hx = TANK[0] + (-0.95 + 1.9 * smooth01((f - (W.builds - 14)) / 62)) * 0.9;
      man(out, cam, RUSSELL, at, t, f >= W.home - 2 ? "laugh" : f >= W.hooked - 2 ? "grin" : "smile", { look: hx > at[0] ? 1 : -1, wave: f >= W.tank - 2 ? q(0.7 + 0.15 * Math.sin(t * 8), 20) : undefined }, [W.hooked, W.home]);
      spark(out, cam, f, W.hooked - 2, IN(TANK, [-0.15, 2.2, -1.4]), 0.45);
      spray(out, f, W.builds - 14, 16, [TANK[0] - 0.9, TANK[1] + 0.95, TANK[2] - 0.5], 0.45);
      spark(out, cam, f, W.tank - 2, [hx, TANK[1] + 1.3, TANK[2] - 0.45], 0.3);
      break;
    }
    case "doubt": {
      const no = f >= W.believe - 2, shake = no ? q(0.14 * Math.sin((f - W.believe) * 0.55), 40) : 0;
      man(out, cam, PROFS[0], IN(STUDY, [-1.2, 0, -1.1]), t, no ? "stern" : f >= W.scientists - 2 ? "stern" : "neutral", { look: 1, headTilt: shake, facing: 1 }, [W.believe]);
      man(out, cam, PROFS[1], IN(STUDY, [-0.25, 0, -1.15]), t, no ? "laugh" : "neutral", { look: 1, headTilt: -shake }, [W.believe]);
      man(out, cam, RUSSELL, IN(STUDY, [0.6, 0, -0.1]), t, f >= W.him - 2 ? "pained" : no ? "shock" : "smile", { look: -1, wave: f < W.believe - 2 ? q(0.35 + 0.1 * Math.sin(t * 6), 20) : undefined }, [W.believe, W.him]);
      bang(out, f, W.believe - 2, IN(STUDY, [-0.8, 2.5, -0.6]), 0.55, true);
      break;
    }
    case "speedcard": {
      const a = q(smooth01((f - (W.taller - 5)) / 8), 8), b = q(smooth01((f - (W.shorter - 8)) / 8), 8), u = q(clamp01((f - (W.travels - 4)) / 52), 52);
      card(out, `spd${a}|${b}|${u}`, (p) => fxSpeedCard(p, a, b, u, f / FPS - ((f / FPS) % 0.1)), f, 1141);
      break;
    }
    case "pancake": {
      const sp = q(smooth01((f - (W.wants - 4)) / 56), 40), pan = q(easeO((f - (W.pancake - 5)) / 9), 16), ph = q(t % 4, 8);
      card(out, `pan${sp}|${pan}|${ph}`, (p) => fxPancakeCard(p, sp, pan, ph), f, 1254);
      break;
    }
    case "catch": {
      const tall = q(smooth01((f - (W.tall - 4)) / 12), 12), r = q(smooth01((f - (W.rushing - 4)) / 40), 40), edge = q(easeO((f - (W.edges - 3)) / 8), 12), ph = q(t % 4, 10);
      card(out, `cat${tall}|${r}|${edge}|${ph}`, (p) => fxCatchCard(p, tall, r, edge, ph), f, 1340);
      break;
    }
    case "balance": {
      const m = q(smooth01((f - (W.cancel - 5)) / 14), 14), held = q(easeO((f - (W.holds - 3)) / 9), 12), roll = q(smooth01((f - (W.rollson - 8)) / 22), 24), ph = q(t % 4, 8);
      card(out, `bal${m}|${held}|${roll}|${ph}`, (p) => fxBalanceCard(p, m, held, roll, ph), f, 1431);
      break;
    }
    case "computer": {
      const got = f >= W.catchup - 2;
      man(out, cam, BOFFINS[0], IN(COMP, [-0.6, 0, -1.1]), t, got ? "grin" : f >= W.computers - 2 ? "shock" : "nervous", { look: 1, wave: got ? q(0.8 + 0.15 * Math.sin(t * 9), 20) : undefined }, [W.computers, W.catchup]);
      man(out, cam, BOFFINS[1], IN(COMP, [0.66, 0, -1.05]), t, got ? "laugh" : "neutral", { look: -1 }, [W.catchup]);
      spark(out, cam, f, W.computers - 2, IN(COMP, [0.4, 2.9, -2.0]), 0.5); spark(out, cam, f, W.catchup - 2, IN(COMP, [-0.2, 2.5, -1.2]), 0.55);
      break;
    }
    case "fibre": {
      const u = q(clamp01((f - (W.sending - 4)) / 46), 46), on = f >= W.light - 3 || f >= W.sending - 4 ? 1 : 0, ph = q(t % 2, 12);
      card(out, `fib${u}|${on}|${ph}`, (p) => fxFibreCard(p, u, on, ph), f, 1619);
      break;
    }
    case "naming": {
      const done = f >= W.named - 2;
      man(out, cam, MAYOR, IN(AQ, [0.15, DECK, 4.15]), t, done ? "laugh" : "smile", { wave: done ? q(0.8 + 0.12 * Math.sin(t * 9), 20) : f >= W.named - 16 ? 0.3 : undefined }, [W.named], 2.0);
      for (let k = 0; k < 10; k++) {
        const side = k % 2 ? 1 : -1, x = side * (1.15 + 0.78 * Math.floor(k / 2) + 0.2 * hh(k, 2)), z = 3.9 + 0.6 * (k % 3 === 0 ? -0.3 : hh(k, 5));
        man(out, cam, GUESTS[k], IN(AQ, [x, DECK, z]), t, done ? (k % 3 ? "laugh" : "grin") : k % 2 ? "smile" : "smile_closed", { look: x > 0 ? -1 : 1, wave: done ? cheerWave(t, k, true) : undefined }, [W.named], 2.0);
      }
      if (done && f < W.man - 3) { const u = q((f - W.named + 2) / 40, 40); if (u < 1) fxAt(out, `conf${u}`, 600, 600, (p) => fxConfetti(p, u), IN(AQ, [0, DECK + 2.0, 5.2]), 4.2, 4.2); }
      if (f >= W.man - 3) { spark(out, cam, f, W.raced - 2, IN(AQ, [-0.55, DECK - 0.35, 6.4]), 0.4); spark(out, cam, f, W.wave2 - 2, IN(AQ, [0.65, DECK - 0.8, 6.4]), 0.4); spark(out, cam, f, W.horse2 - 2, IN(AQ, [-0.35, DECK - 1.05, 6.4]), 0.35); }
      break;
    }
    case "road": {
      // today: a child runs the towpath level with one small hump of water, people watching from the rail
      const wx = waveX(18, f);
      const stride = 0.75, phase = q((((3.0 * t) / (1.6 * stride)) % 1 + 1) % 1, 24);
      add(out, cam, KID, [wx - 0.4, AQ[1] + DECK, AQ[2] + 4.2], { mode: "march", phase, expr: "laugh", blink: lidAt(t, KID.i), look: 1 }, { side: { dx: 1, dz: 0, so: { mode: "march", phase, stride, expr: "laugh" } }, near: 2.0 });
      for (let k = 0; k < 6; k++) { const x = [3.4, 5.4, 8.2, 11, -12.5, -16][k]; man(out, cam, GUESTS[k + 5], IN(AQ, [x, DECK, 5.3]), t, f >= W.cars - 2 ? "laugh" : "smile", { wave: k % 3 === 0 && f >= W.today - 2 ? cheerWave(t, k, true) : undefined }, [W.cars]); }
      break;
    }
  }
  return out;
};
export { FPS };
void bodySide; void fxShadow; void sparkle;
