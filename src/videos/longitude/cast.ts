// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxSay, fxBubble, fxClock, fxCheck, fxCross, fxBag, fxWatch, fxShipCard, fxGlobeCard, fxVoyageCard, fxEarthCard, fxHourCard, fxGapCard, fxPapers } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, STUDY, HALL, TOTAL, ROOM_H, MACH, HA, WI, TABLE, CASE, BOARD, Lb, Gd, Hm, Of } from "./story";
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
  if (LNAME === "day" && SUN.y < 0.97) { // no tail with the sun straight overhead (Syene at noon)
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
const R_ = (o: V3) => (d: V3): V3 => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];
const Sm = R_(STUDY), Hl = R_(HALL);
/** ground height under (x, z): flat everywhere */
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

/** someone walking along (dx, dz), side view with a stride */
const walker = (out: Stage, cam: CamInfo, w: Who, at: V3, dx: number, dz: number, speed: number, t: number, expr: Expr = "neutral") => {
  const stride = 0.75, phase = q((((speed * t) / (1.6 * stride) + hh(w.i, 3)) % 1 + 1) % 1, 24), blink = lidAt(t, w.i);
  add(out, cam, w, at, { mode: "stroll", phase, expr, blink, look: dx * cam.right.x + dz * cam.right.z > 0 ? 1 : -1 },
    { side: { dx, dz, so: { mode: "march", phase, stride, expr, blink } } });
};

// ---------------- the cast of the 1700s (our own caricatures, not likenesses) ----------------
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
/** John Harrison: in his forties, brown hair and a brown work coat; at seventy-plus the same coat, white hair */
const HARRISON_Y = who(900, { jacket: "#7a5a3a", pants: "#4a3e36", boots: "#2b2730", hat: "hair", hair: "#6a4a30", buttons: "#d9a441", skin: SKINS[0] } as Outfit, "harrisonY");
const HARRISON_O = who(900, { jacket: "#7a5a3a", pants: "#4a3e36", boots: "#2b2730", hat: "franklin", hair: "#ece8e0", buttons: "#d9a441", skin: SKINS[0] } as Outfit, "harrisonO");
/** William, his son: a blue coat and a tricorn */
const WILLIAM = who(901, { jacket: "#2f4f7f", pants: "#e8dcc0", boots: "#2b2730", hat: "tricorn", hatCol: "#1d1b26", hair: "#6a4a30", buttons: "#e8c860", skin: SKINS[0] } as Outfit, "william");
/** the astronomer: a powdered wig, a dark coat, spectacles */
const ASTRO = who(902, { jacket: "#2a2830", pants: "#2a2830", boots: "#1d1b26", hat: "franklin", hair: "#f4f2ec", specs: true, skin: SKINS[1] } as Outfit, "astro");
/** the judges of the Board: wigs and dark coats */
const JUDGES: Who[] = [0, 1, 2].map((v) => who(910 + v, { jacket: ["#3a2a40", "#2a2830", "#4a2a2a"][v], pants: "#2a2830", boots: "#1d1b26", hat: "franklin", hair: "#f4f2ec", specs: v === 1, moustache: undefined, skin: SKINS[(v + 1) % 4] } as Outfit, `judge${v}`));
/** the King: a red coat and a gold crown */
const KING = who(920, { jacket: "#a82a3a", pants: "#f0ece4", boots: "#1d1b26", hat: "crown", hatCol: "#e8b04a", hair: "#d8d4ca", buttons: "#e8c860", skin: SKINS[1] } as Outfit, "king");
/** London townsfolk */
const FOLK: Who[] = Array.from({ length: 8 }, (_, v) => who(1100 + v, { jacket: ["#3a5a8a", "#8a3a3a", "#4a6a4a", "#6a4a7a", "#2a2830", "#b8864a"][v % 6], pants: ["#3b3f52", "#5a5a62"][v % 2], boots: "#2b2730",
  hat: v % 3 === 0 ? "tricorn" : v % 3 === 1 ? "bonnet" : "brim", hatCol: v % 3 === 0 ? "#1d1b26" : "#e8dcc0", hair: "#5a3b2a", dress: v % 3 === 1 ? ["#c25a7a", "#7a4a8a"][v % 2] : undefined, skin: SKINS[v % 4] } as Outfit, `folk${v}`));

// ---------------- moments ----------------
const sparkAt = (out: Stage, f: number, f0: number, at: V3, size = 0.35) => {
  const u = (f - f0) / 14;
  if (u < 0 || u >= 1) return;
  const pop = q(Math.sin(Math.PI * u), 12);
  fxAt(out, `spk${pop}`, 200, 200, (p) => sparkle(p, 100, 100, 70 * pop + 2, "#fff3b0"), at, size);
};
const shake = (f: number, f0: number, f1: number) => (f < f0 || f > f1 ? 0 : q(0.14 * Math.sin((f - f0) * 0.75), 20));
/** a pop-in icon floating in front of the lens (d metres ahead), from f0 to f1 */
const lensPop = (out: Stage, cam: CamInfo, f: number, f0: number, f1: number, key: string, draw: (pop: number) => (p: Pen) => void, d: number, r: number, u: number, size: number) => {
  if (f < f0 - 1 || f > f1) return;
  const pop = q(easeO((f - f0) / 7) * (1 - easeO((f - f1 + 6) / 6)), 16);
  if (pop < 0.02) return;
  fxAt(out, `${key}${pop}`, 400, 400, draw(pop), lensAt(cam, d, r, u), size);
};
/** a speech bubble over someone standing at `at`, from f0 to f1 */
const sayAt = (out: Stage, cam: CamInfo, f: number, f0: number, f1: number, kind: string, at: V3, t: number, size = 0.62, r = 0.35) => {
  if (f < f0 - 1 || f > f1) return;
  const pop = q(easeO((f - f0) / 7) * (1 - easeO((f - f1 + 6) / 6)), 16), ph = q(t % 4, 15);
  if (pop < 0.02) return;
  fxAt(out, `say${kind}${pop}|${ph}`, 500, 420, (p) => fxSay(p, pop, kind, ph), off(cam, at, r, 2.25, 0.3), size, size * 0.84);
};
const stand = (out: Stage, cam: CamInfo, w: Who, at: V3, t: number, expr: Expr, more: Partial<FrontOpts> = {}, swaps: number[] = [], near = 1.2) =>
  man(out, cam, w, at, t, expr, more, swaps, near);
/** a thought bubble (fxBubble icons) over someone standing at `at`, from f0 to f1 */
const bubAt = (out: Stage, cam: CamInfo, f: number, f0: number, f1: number, kind: string, at: V3, t: number, size = 0.62, r = 0.35) => {
  if (f < f0 - 1 || f > f1) return;
  const pop = q(easeO((f - f0) / 7) * (1 - easeO((f - f1 + 6) / 6)), 16), ph = q(t % 4, 15);
  if (pop < 0.02) return;
  fxAt(out, `bub${kind}${pop}|${ph}`, 500, 420, (p) => fxBubble(p, pop, kind, ph), off(cam, at, r, 2.25, 0.3), size, size * 0.84);
};
/** the little watch in front of the lens: five dots from `dots`, a glint at `glint` */
const watchPop = (out: Stage, cam: CamInfo, f: number, t: number, f0: number, f1: number, dots: number, glint: number, r = 0.1, u = 0.3, size = 0.5) => {
  const d = f >= dots ? q(clamp01((f - dots) / 8), 8) : 0, gl = f >= glint && f < glint + 14 ? q(Math.sin(Math.PI * (f - glint) / 14), 10) : 0, ph = q(t % 60, 60);
  lensPop(out, cam, f, f0, f1, `watch${d}|${gl}|${ph}`, (pop) => (p) => fxWatch(p, pop, ph, d, gl), 2.4, r, u, size);
};
const cardU = (f: number, f0: number, d: number) => q(clamp01((f - f0) / d), 40);

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  const L = Lb;
  switch (s.crowd) {
    case "hook": {
      stand(out, cam, HARRISON_O, L(HA), t, f >= W.sea - 2 ? "grin" : f >= W.seconds - 2 ? "smile_closed" : "smile", { look: 1, wave: 0.6 }, [W.seconds, W.sea], 1.0);
      stand(out, cam, WILLIAM, L(WI), t, f >= W.days - 2 ? "shock" : "smile", { look: -1, headTilt: shake(f, W.days - 2, W.days + 14) }, [W.days], 1.0);
      watchPop(out, cam, f, t, 2, 116, W.seconds - 2, W.watch - 2);
      break;
    }
    case "shipcard": { const u = cardU(f, W.ships - 8, 60), ph = q(t % 20, 30); card(out, `ship${u}|${ph}`, (p) => fxShipCard(p, u, ph), f, 111); break; }
    case "globecard": { const u = cardU(f, W.sailors, 140), ph = q(t % 20, 30); card(out, `globe${u}|${ph}`, (p) => fxGlobeCard(p, u, ph), f, 188); break; }
    case "prize": {
      const a = Hm([0.2, 0, 3.6]), b = Hm([1.4, 0, 3.4]);
      stand(out, cam, FOLK[0], a, t, f >= W.millions - 2 ? "shock" : "smile", { look: 1 }, [W.millions], 1.6);
      stand(out, cam, FOLK[1], b, t, f >= W.millions - 2 ? "grin" : "smile", { look: -1 }, [W.millions], 1.6);
      for (let k = 2; k < 5; k++) walker(out, cam, FOLK[k], Hm([-6 + ((t * 1.2 + k * 3) % 12), 0, 5.4 + (k % 2) * 0.8]), 1, 0, 1.2, t, "smile");
      bubAt(out, cam, f, W.prize - 3, W.anyone - 2, "coin", a, t, 0.7, 0.3);
      bubAt(out, cam, f, W.anyone, 452, "question", b, t, 0.7, -0.3);
      break;
    }
    case "astro": {
      const at = Of([-0.3, 0, -1.3]);
      stand(out, cam, ASTRO, at, t, f >= W.stars - 2 ? "grin" : "smile_closed", { look: 1, headTilt: -0.15 }, [W.stars], 1.0);
      sayAt(out, cam, f, W.looked - 2, 510, "moon", at, t, 0.6, 0.35);
      break;
    }
    case "village": {
      if (f < W.harrison - 4) { for (let k = 0; k < 5; k++) walker(out, cam, FOLK[(k + 3) % FOLK.length], Gd([-8 + ((t * 1.3 + k * 4.2) % 16), 0, 10 + k * 0.6]), 1, 0, 1.3, t, "smile"); }
      else {
        stand(out, cam, HARRISON_Y, L([MACH[0] - 0.4, 0, MACH[2] - 0.5]), t, f >= W.clocks - 2 ? "grin" : "smile", { look: 1 }, [W.clocks], 1.0);
        lensPop(out, cam, f, W.clocks - 3, 594, "clk", (pop) => (p) => fxClock(p, pop, q(t, 30)), 2.4, 0.3, 0.4, 0.4);
      }
      break;
    }
    case "wood": {
      stand(out, cam, HARRISON_Y, L([CASE[0] + 0.75, 0, CASE[2] + 0.55]), t, f >= W.wrong - 2 ? "laugh" : f >= W.wood - 2 ? "grin" : "smile", { look: -1, wave: f >= W.wood - 4 && f < W.hardly ? 0.5 : undefined }, [W.wood, W.wrong], 1.0);
      sparkAt(out, f, W.wood - 2, toCam(cam, L([CASE[0] + 0.3, 2.1, CASE[2] + 0.2]), 0.2), 0.25);
      lensPop(out, cam, f, W.hardly - 2, 690, "chk", (pop) => (p) => fxCheck(p, pop), 2.4, 0.3, 0.45, 0.35);
      break;
    }
    case "seaclocks": {
      const old = f >= W.years - 2;
      stand(out, cam, old ? HARRISON_O : HARRISON_Y, L(HA), t, old ? "dazed" : f >= W.another - 2 ? "grin" : f >= W.cupboard - 2 ? "shock" : "smile", { look: 1, headTilt: shake(f, W.cupboard - 2, W.cupboard + 14) }, [W.cupboard, W.another, W.years], 1.0);
      for (const [g, x] of [[W.built2, -0.3], [W.another, 0.25], [W.another2, 0.75]] as const) sparkAt(out, f, g - 2, toCam(cam, L([TABLE[0] + x, 1.3, TABLE[2] - 1.0]), 0.2), 0.4);
      break;
    }
    case "hand": {
      stand(out, cam, HARRISON_O, L(HA), t, f >= W.fit - 2 ? "grin" : "smile_closed", { look: 1, wave: f >= W.fit - 4 ? 0.7 : undefined }, [W.fit], 1.0);
      watchPop(out, cam, f, t, W.fit - 3, 930, 99999, W.hand - 2, 0.05, 0.15, 0.5);
      break;
    }
    case "voyagecard": { const u = cardU(f, W.carried - 10, 90), ph = q(t % 20, 30); card(out, `voy${u}|${ph}`, (p) => fxVoyageCard(p, u, ph), f, 925); break; }
    case "judges": {
      JUDGES.forEach((j, k) => stand(out, cam, j, Of([BOARD[0] - 0.55 + k * 0.55, 0, BOARD[2] - 0.6]), t, f >= W.not - 2 ? "stern" : f >= W.astronomers2 - 2 ? "smile_closed" : "neutral", { look: k === 2 ? -1 : 1 }, [W.astronomers2, W.not], 1.0));
      lensPop(out, cam, f, W.not - 3, 1216, "cross", (pop) => (p) => fxCross(p, pop), 2.4, 0.3, 0.68, 0.3);
      break;
    }
    case "earthcard": { const u = cardU(f, W.earth - 6, 80), ph = q(t % 20, 30); card(out, `earth${u}|${ph}`, (p) => fxEarthCard(p, u, ph), f, 1212); break; }
    case "hourcard": { const u = cardU(f, W.fifteen - 6, 140), ph = q(t % 20, 30); card(out, `hour${u}|${ph}`, (p) => fxHourCard(p, u, ph), f, 1305); break; }
    case "gapcard": { const u = cardU(f, W.watch3 - 6, 205), ph = q(t % 20, 30); card(out, `gap${u}|${ph}`, (p) => fxGapCard(p, u, ph), f, 1454); break; }
    case "five": {
      stand(out, cam, HARRISON_O, L(HA), t, f >= W.five2 - 2 ? "laugh" : f >= W.harrisons - 2 ? "nervous" : "smile", { look: 1 }, [W.harrisons, W.five2], 1.0);
      stand(out, cam, WILLIAM, L(WI), t, f >= W.five2 - 2 ? "grin" : "smile", { look: -1, wave: f >= W.watch4 - 4 ? 0.6 : undefined }, [W.five2], 1.0);
      watchPop(out, cam, f, t, W.watch4 - 3, 1790, W.five2 - 2, W.out - 2, 0.0, 0.25);
      break;
    }
    case "tests": {
      JUDGES.forEach((j, k) => stand(out, cam, j, Of([BOARD[0] - 0.55 + k * 0.55, 0, BOARD[2] - 0.6]), t, f >= W.then2 - 2 ? "grin" : "stern", { look: k === 2 ? -1 : 1 }, [W.then2], 1.0));
      const n = f >= W.more - 2 ? 7 : f >= W.tests - 2 ? 4 : 2;
      lensPop(out, cam, f, W.demanded - 3, 1864, `pap${n}`, (pop) => (p) => fxPapers(p, pop, n), 2.4, -0.3, 0.4, 0.4);
      break;
    }
    case "king": {
      stand(out, cam, KING, Of([BOARD[0] - 0.5, 0, BOARD[2] - 0.6]), t, f >= W.king - 2 ? "grin" : "smile", { look: 1, wave: f >= W.paid - 4 ? 0.5 : undefined }, [W.king], 1.0);
      stand(out, cam, HARRISON_O, Of([BOARD[0] + 0.5, 0, BOARD[2] - 0.6]), t, f >= W.paid - 2 ? "laugh" : "nervous", { look: -1 }, [W.paid], 1.0);
      const u = f >= W.himself ? q(clamp01((f - W.himself) / 14), 14) : 0;
      lensPop(out, cam, f, W.paid - 3, 1954, `bag${u}`, (pop) => (p) => fxBag(p, pop, u * 0.999), 2.4, 0.0, 0.68, 0.32);
      break;
    }
    case "ending": {
      stand(out, cam, HARRISON_O, L(HA), t, f >= W.old - 2 ? "laugh" : "smile_closed", { look: 1, headTilt: 0.12 }, [W.old], 1.0);
      watchPop(out, cam, f, t, W.he - 2, TOTAL + 10, 99999, W.old - 2, 0.25, 0.4, 0.45);
      break;
    }
  }
  return out;
};
export { FPS };
void after; void bodySide; void fxBurst; void CARD_AT; void cheerWave; void gyAt; void smooth01; void D0; void blank; void burst; void ROOTS; void sparkle; void TOTAL; void ROOM_H; void Sm; void Hl; void STUDY;
