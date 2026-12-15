// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxSay, fxPaper, fxTap, fxWatch, fxDrop, fxHa, fxHelmet, fxPack, fxRocketCard } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, SEAT, CRASH, CRASH_X, THROW, THROW2, skateAt, Hm, Fm, Or, Pk, Pd, Mn, Sp, Nw, Lb, Cl, Wk } from "./story";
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

// ---------------- the cast (our own caricatures, not likenesses) ----------------
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
/** Goddard: a slight professor, thinning dark hair high on the head, a neat moustache, a brown suit with a red tie */
const GOD = who(900, { jacket: "#7a5a44", pants: "#4a4450", boots: "#2b2730", hat: "hair", hair: "#3a2a24", fringe: 0.2, moustache: "#3a2a24", buttons: "#e8c860", skin: SKINS[0] } as Outfit, "god");
/** Goddard on the farm: a long dark blue coat and a flat cap */
const GODF = who(900, { jacket: "#3a5078", pants: "#3a3a46", boots: "#2b2730", hat: "cap", cap: "#6a5a48", hair: "#3a2a24", moustache: "#3a2a24", buttons: "#e8c860", skin: SKINS[0] } as Outfit, "godf");
/** Goddard in his shirt sleeves at night */
const GODW = who(900, { jacket: "#e8e0cc", pants: "#4a4450", boots: "#2b2730", hat: "hair", hair: "#3a2a24", fringe: 0.2, moustache: "#3a2a24", buttons: "#8a5a3a", skin: SKINS[0] } as Outfit, "godw");
/** the boy he was: seventeen, a mop of brown hair, a green waistcoat */
const BOY = who(901, { jacket: "#4f8a5e", pants: "#6a4a3a", boots: "#3a2a24", hat: "hair", fringe: 0.27, hair: "#4a3224", buttons: "#f4ecd8", skin: SKINS[0] } as Outfit, "boy");
/** the newspaper's editor: stout, a grey waistcoat, a ginger moustache; white-haired in 1969 */
const EDI = who(902, { jacket: "#56789c", pants: "#3b3f52", boots: "#2b2730", hat: "hair", hair: "#b5602e", fringe: 0.24, moustache: "#b5602e", buttons: "#f4f1ea", skin: SKINS[1], build: "stout" } as Outfit, "edi");
const EDO = who(902, { jacket: "#56789c", pants: "#3b3f52", boots: "#2b2730", hat: "hair", hair: "#dcdcd8", fringe: 0.24, moustache: "#dcdcd8", buttons: "#f4f1ea", skin: SKINS[1], build: "stout" } as Outfit, "edo");
const CLERK = who(903, { jacket: "#c25a4a", pants: "#4a4a5a", boots: "#2b2730", hat: "hair", fringe: 0.25, hair: "#2a2226", buttons: "#f4f1ea", skin: SKINS[3] } as Outfit, "clerk");
const CLERK2 = who(905, { jacket: "#d9a441", pants: "#4a4a5a", boots: "#2b2730", hat: "hair", fringe: 0.27, hair: "#6a4030", dress: "#5a8a7a", skin: SKINS[0] } as Outfit, "clerk2");
/** Aunt Effie: a plum dress, a cream bonnet */
const EFFIE = who(904, { jacket: "#a0506e", pants: "#a0506e", boots: "#2b2730", hat: "bonnet", hatCol: "#f0e2bc", hair: "#9c9ca8", dress: "#a0506e", skin: SKINS[1] } as Outfit, "effie");
/** New Yorkers of 1920 */
const FOLK: Who[] = Array.from({ length: 9 }, (_, v) => who(1100 + v, { jacket: ["#3f6f9a", "#a8503e", "#4f7a54", "#c08a3a", "#6a5a8a", "#3a4660"][v % 6], pants: ["#3b3f52", "#5a5a62"][v % 2], boots: "#2b2730",
  hat: ["brim", "cap", "bonnet"][v % 3], cap: ["#8a6a4a", "#5a6a7a"][v % 2], hatCol: v % 3 === 2 ? ["#d88a9a", "#8ab0c8"][v % 2] : ["#4a3a34", "#8a8478"][v % 2], hair: ["#5a3b2a", "#2a2226", "#a8683a"][v % 3],
  dress: v % 3 === 2 ? ["#c25a7a", "#5a8a9a"][v % 2] : undefined, moustache: v % 3 === 0 && v % 2 === 0 ? "#3a2a24" : undefined, skin: SKINS[v % 4], build: v % 4 === 3 ? "stout" : "adult" } as Outfit, `folk${v}`));
/** schoolchildren */
const KIDS: Who[] = Array.from({ length: 5 }, (_, v) => who(1200 + v, { jacket: ["#d8584a", "#3f7ab5", "#e0a83a", "#5a9a6a", "#9a6ab0"][v], pants: "#4a4a5a", boots: "#2b2730", hat: "hair", fringe: 0.27, hair: ["#4a3224", "#d8a24a", "#2a2226", "#a8502e", "#6a4a34"][v], buttons: "#f4f1ea", skin: SKINS[(v * 3) % 4], build: "kid" } as Outfit, `kid${v}`));
/** the girl on the skateboard, today */
const SKT = who(906, { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#2f9a8a", hair: "#4a3224", buttons: "#fff3d8", skin: SKINS[3], build: "kid" } as Outfit, "skt");
/** the three men of July 1969 and the reader on the Moon */
const CREW: Who[] = [0, 1, 2].map((v) => who(1300 + v, { jacket: "#eef1f5", pants: "#dfe4ea", boots: "#7a8694", hat: "hair", fringe: 0.25, hair: ["#a8784a", "#3a2a24", "#c8a468"][v], buttons: "#c8d2dc", skin: SKINS[[0, 1, 2][v]] } as Outfit, `crew${v}`));

// ---------------- moments ----------------
const sparkAt = (out: Stage, f: number, f0: number, at: V3, size = 0.35) => {
  const u = (f - f0) / 14;
  if (u < 0 || u >= 1) return;
  const pop = q(Math.sin(Math.PI * u), 12);
  fxAt(out, `spk${pop}`, 200, 200, (p) => sparkle(p, 100, 100, 70 * pop + 2, "#fff3b0"), at, size);
};
const shake = (f: number, f0: number, f1: number, a = 7) => (f < f0 || f > f1 ? 0 : q(a * Math.sin((f - f0) * 0.75), 4));
/** a pop-in icon floating in front of the lens (d metres ahead), from f0 to f1 */
const lensPop = (out: Stage, cam: CamInfo, f: number, f0: number, f1: number, key: string, draw: (pop: number) => (p: Pen) => void, d: number, r: number, u: number, size: number) => {
  if (f < f0 - 1 || f > f1) return;
  const pop = q(easeO((f - f0) / 7) * (1 - easeO((f - f1 + 6) / 6)), 16);
  if (pop < 0.02) return;
  fxAt(out, `${key}${pop}`, 400, 400, draw(pop), lensAt(cam, d, r, u), size);
};
/** a picture bubble over someone standing at `at`, from f0 to f1 */
const sayAt = (out: Stage, cam: CamInfo, f: number, f0: number, f1: number, kind: string, at: V3, t: number, size = 0.62, r = 0.35, up = 2.25) => {
  if (f < f0 - 1 || f > f1) return;
  const pop = q(easeO((f - f0) / 7) * (1 - easeO((f - f1 + 6) / 6)), 16), ph = q(t % 4, 15);
  if (pop < 0.02) return;
  fxAt(out, `say${kind}${pop}|${ph}`, 500, 420, (p) => fxSay(p, pop, kind, ph), off(cam, at, r, up, 0.3), size, size * 0.84);
};
const stand = (out: Stage, cam: CamInfo, w: Who, at: V3, t: number, expr: Expr, more: Partial<FrontOpts> = {}, swaps: number[] = [], near = 1.0) =>
  man(out, cam, w, at, t, expr, more, swaps, near);
/** someone holding an open newspaper: lift 0 = at the belly .. 1 = in front of the face */
const reader = (out: Stage, cam: CamInfo, w: Who, at: V3, t: number, expr: Expr, lift: number, more: Partial<FrontOpts> = {}, swaps: number[] = [], pic: "joke" | "right" = "joke", s = 1) => {
  stand(out, cam, w, at, t, expr, { ...more }, swaps);
  const y = (w.o.build === "kid" ? 0.6 : 0.84) + 0.76 * lift;
  fxAt(out, `paper${pic}`, 400, 500, (p) => fxPaper(p, pic), toCam(cam, [at[0], at[1] + y, at[2]], 0.16), 0.62 * s, 0.78 * s, { rot: q(0.05 * Math.sin(w.i * 2.3) + (expr === "laugh" ? 0.04 * Math.sin(t * 16 + w.i) : 0), 60) });
};
/** a space helmet and a chest pack over someone (head centre at 1.63 m, or 1.21 m for a child) */
const suitUp = (out: Stage, cam: CamInfo, at: V3, kid = false, pack = true) => {
  fxAt(out, "helmet", 400, 400, (p) => fxHelmet(p), toCam(cam, [at[0], at[1] + (kid ? 1.07 : 1.39), at[2]], 0.1), kid ? 0.74 : 0.78, undefined, { soft: true });
  if (pack) fxAt(out, "pack", 300, 300, (p) => fxPack(p), toCam(cam, [at[0], at[1] + 1.03, at[2]], 0.08), 0.34);
};

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "hook": case "laughed": {
      const cu = s.crowd === "laughed", up = 1 - smooth01((f - (W.made - 6)) / 7); // the wall of papers drops on "made fun"
      const spots: [number, number, number][] = [[-1.5, 4.0, 0], [1.45, 4.1, 1], [-1.0, 3.3, 2], [0.8, 3.35, 3], [-2.3, 3.2, 4], [2.35, 3.25, 5], [-0.1, 2.6, 6], [-3.2, 4.2, 7], [1.55, 2.4, 8]];
      spots.forEach(([x, z, v]) => {
        const laugh = f >= W.made - 2;
        reader(out, cam, FOLK[v], Hm([x, z <= 3.25 ? 0.1 : 0, z]), t, laugh ? (v % 3 === 1 ? "grin" : "laugh") : "neutral", cu ? 0 : up * (0.85 + 0.15 * (v % 2)), { tilt: laugh ? shake(f + v * 3, 0, 9999, 2.5) : 0 }, [W.made]);
      });
      const at = Hm([0, 0, 5.2]);
      stand(out, cam, GOD, at, t, f >= W.moon - 2 ? "smile" : f >= W.saying - 2 ? "neutral" : f >= W.made - 2 ? "nervous" : "smile", { look: f < W.made ? 0 : f < W.saying ? -1 : 1, wave: f >= W.rocket - 4 ? 0.3 : undefined }, [W.made, W.saying, W.moon]);
      if (cu) sayAt(out, cam, f, W.rocket - 3, 153, "moon", at, t, 0.56, 0.1, 2.12);
      break;
    }
    case "name": {
      const at = Lb([-1.05, 0, -0.35]);
      stand(out, cam, GOD, at, t, f >= W.goddard - 2 ? "grin" : "smile", { look: 0, wave: f >= W.robert - 4 && f < W.goddard + 22 ? q(0.5 * Math.sin(f * 0.5), 12) : undefined }, [W.goddard]);
      break;
    }
    case "tree": {
      const at = Or([SEAT[0], SEAT[1] - 0.12, SEAT[2] + 0.12]);
      add(out, cam, BOY, at, { mode: "sit", expr: f >= W.sitting - 2 ? "smile" : "neutral", blink: lidAt(t, 901, [W.sitting / FPS]), look: 1 }, { near: 1, noBlob: true, scale: 0.92 });
      sayAt(out, cam, f, W.space - 4, 318, "mars", at, t, 0.95, 0.4, 1.74);
      break;
    }
    case "editor": case "editor2": {
      const at = Nw([0, 0, -1.0]), b2 = s.crowd === "editor2";
      reader(out, cam, EDI, at, t, b2 ? (f >= W.push - 2 ? "grin" : "stern") : f >= W.couldnt - 2 ? "laugh" : "grin", b2 ? -0.1 : 0, { look: b2 ? 0 : 1, headTilt: b2 ? 0 : shake(f, W.couldnt - 2, W.couldnt + 14, 5) }, [W.couldnt, W.push]);
      stand(out, cam, CLERK, Nw([-1.75, 0, -1.9]), t, f >= W.couldnt ? "laugh" : "smile", { look: 1 }, [W.couldnt]);
      stand(out, cam, CLERK2, Nw([1.45, 0, -2.0]), t, f >= W.couldnt ? "grin" : "neutral", { look: -1 }, [W.couldnt]);
      if (!b2) sayAt(out, cam, f, W.work - 3, 397, "nospace", at, t, 0.74, 0.34);
      else sayAt(out, cam, f, W.air - 3, 452, "noair", at, t, 0.62, 0.22, 2.12);
      break;
    }
    case "school": {
      ([[-1.25, -0.62], [0.1, -0.77], [1.45, -0.62], [-0.6, -1.92], [0.85, -1.92]] as const).forEach(([x, z], v) => {
        const up = f >= W.even + 2 + v * 4;
        stand(out, cam, KIDS[v], Cl([x, 0, z]), t, f >= W.knew - 2 ? "laugh" : up ? "grin" : "neutral", { look: 0, wave: up ? q(0.6 * Math.sin(f * 0.45 + v * 2), 12) : undefined }, [W.even + 2 + v * 4, W.knew]);
      });
      break;
    }
    case "tank": case "tankcu": case "better": {
      const bt = s.crowd === "better", at = s.crowd === "tankcu" ? Lb([-0.55, 0, -0.1]) : Lb([bt ? -0.34 : -0.42, 0, -0.45]);
      const e: Expr = bt ? (f >= W.better - 2 ? "laugh" : f >= W.worked - 2 ? "grin" : "shock") : s.crowd === "tankcu" ? (f >= W.pumped ? "shock" : "stern") : f >= W.tested - 2 ? "grin" : "neutral";
      if (s.crowd !== "tankcu") stand(out, cam, GOD, at, t, e, { look: 1, wave: bt && f >= W.better - 4 ? q(0.5 * Math.sin(f * 0.6), 12) : undefined }, [W.tested, W.worked, W.better]);
      if (bt) { sparkAt(out, f, W.better - 2, Lb([1.5, 1.95, -0.5]), 0.5); sparkAt(out, f, W.better + 5, Lb([0.95, 1.6, -0.45]), 0.4); }
      break;
    }
    case "building": {
      const at = Wk([-0.95, 0, -0.35]), hit = Math.max(0, Math.sin((f - 692) * 0.42));
      stand(out, cam, GODW, at, t, f >= W.rocket3 - 2 ? "grin" : "stern", { look: 1, prop: ["hammer", q(f >= W.rocket3 + 4 ? 0.1 : hit, 14)] }, [W.rocket3]);
      for (let k = 0; k < 4; k++) sparkAt(out, f, 696 + k * 15, Wk([-0.28, 1.35 + (k % 2) * 0.3, -0.4]), 0.42);
      break;
    }
    case "powder": case "liquid": {
      stand(out, cam, GODW, Wk([s.crowd === "powder" ? 2.78 : 2.2, 0, -1.4]), t, s.crowd === "powder" ? (f >= W.burned - 2 ? "dazed" : "neutral") : f >= W.oxygen - 2 ? "laugh" : "grin", { look: s.crowd === "powder" ? 0 : 1 }, [W.burned, W.oxygen]);
      break;
    }
    case "farm": case "plumbing": {
      const at = Fm([-1.35, 0, 0.55]), pl = s.crowd === "plumbing";
      stand(out, cam, GODF, at, t, pl ? (f >= W.plumbing - 2 ? "nervous" : "grin") : f >= W.upp ? "grin" : "neutral", { look: 1, wave: !pl && f >= W.he - 2 && f < W.snow + 20 ? 0.2 : undefined }, [W.upp, W.plumbing]);
      const ef = pl ? Fm([0.4, 0, -1.6]) : Fm([1.7, 0, -0.6]);
      stand(out, cam, EFFIE, ef, t, pl ? (f >= W.looked + 4 ? "dazed" : "neutral") : "smile", { look: -1, headTilt: pl ? q(7 * smooth01((f - W.looked) / 8), 4) : 0, wave: !pl && f >= W.aunt - 4 ? q(0.5 * Math.sin(f * 0.45), 12) : undefined }, [W.looked]);
      if (pl) lensPop(out, cam, f, W.plumbing - 5, 1089, "tap", (pop) => (p) => fxTap(p, pop, q(t % 4, 15)), 2.6, 0.38, 0.68, 0.62);
      break;
    }
    case "flight": {
      stand(out, cam, GODF, Fm([-2.2, 0, 1.0]), t, f >= W.flew - 2 ? "laugh" : "nervous", { look: 1, mode: f >= W.flew - 2 && f < W.unluckily + 12 ? "lift" : "stand" }, [W.flew]);
      stand(out, cam, EFFIE, Fm([-3.2, 0, 0.2]), t, f >= W.flew - 2 ? "shock" : "nervous", { look: 1 }, [W.flew]);
      const u = q(clamp01((f - W.two) / 26), 26);
      lensPop(out, cam, f, W.two - 4, 1181, `watch${u}`, (pop) => (p) => fxWatch(p, pop, u), 2.6, -0.4, -0.72, 0.56);
      break;
    }
    case "crash": {
      burst(out, f, CRASH - 1, 11, Fm([CRASH_X, 0.9, 0.5]), 3.6, "#fff3b0");
      // they come running over the snow
      const x = CRASH_X - 5.2 + 3.6 * smooth01((f - 1199) / 30), run = f < 1229;
      for (const [w, dx, dz] of [[GODF, 0, -1.9], [EFFIE, -1.05, -2.5]] as const) {
        if (run) walker(out, cam, w, Fm([x + dx, 0, dz]), 1, 0, 3.4, t, "shock");
        else stand(out, cam, w, Fm([x + dx, 0, dz]), t, w === GODF ? "grin" : "shock", { look: 1 }, [1229]);
      }
      break;
    }
    case "pushcard": { const u = q((f - 1240) / 30, 30), ph = q(t % 20, 30), m = { a: (W.doesnt - 4 - 1240) / 30, b: (W.all - 10 - 1240) / 30, c: 0 }; card(out, `pcard${u}|${ph}`, (p) => fxRocketCard(p, 1, u, ph, m), f, 1240); break; }
    case "thrustcard": { const u = q((f - 1309) / 30, 30), ph = q(t % 20, 30), m = { a: (W.throws - 2 - 1309) / 30, b: (W.gas - 3 - 1309) / 30, c: (W.shoves - 3 - 1309) / 30 }; card(out, `tcard${u}|${ph}`, (p) => fxRocketCard(p, 2, u, ph, m), f, 1290); break; }
    case "skate": case "skatespace": {
      const sp = s.crowd === "skatespace", T0 = sp ? THROW2 : THROW, x = skateAt(f, T0, sp).x, o: V3 = sp ? Sp([300 + x, 0.16, 0]) : Pk([x, 0.16, 0]);
      const gone = f >= T0, e: Expr = sp ? (gone ? "grin" : "smile") : f >= W.roll - 2 ? "laugh" : gone ? "shock" : f >= W.heavy - 4 ? "stern" : "smile";
      stand(out, cam, SKT, o, t, e, { look: gone && f < W.roll - 2 ? 1 : 0, wave: gone ? q(f < T0 + 8 ? 1 : 0.4 * Math.sin(f * 0.4), 10) : -0.6, tilt: gone ? q(-7 * Math.exp(-(f - T0) / 20), 2) : f >= W.throwit ? 4 : 0 }, [W.heavy, THROW, W.roll], 1.0);
      if (sp) { out.fx = out.fx.filter((e2) => !e2.key.startsWith("blob")); suitUp(out, cam, o, true, false); }
      if (!sp && gone && f < T0 + 60) for (let k = 0; k < 2; k++) fxAt(out, "dash", 200, 60, (p) => p.line([[20, 30], [180, 30]], "#ffffff", 12), Pk([x + 0.55 + k * 0.14, 0.2 + k * 0.2, 0.05]), 0.32, 0.1);
      break;
    }
    case "coast": break;
    case "crew": {
      const z = 70.5 + 2.0 * clamp01((f - 1639) / 70);
      CREW.forEach((w, v) => {
        const at = Pd([0.35 + (v - 1) * 1.0, 0.05, z - (v === 1 ? -0.35 : 0)]), on = f >= W.three - 4 + v * 5;
        add(out, cam, w, at, { mode: "stroll", phase: q(((t * 0.9 + v * 0.13) % 1 + 1) % 1, 24), expr: on ? "grin" : "smile", blink: lidAt(t, w.i), look: 0, wave: on ? q(0.6 * Math.sin(f * 0.45 + v), 12) : undefined }, { near: 1 });
        suitUp(out, cam, at);
      });
      break;
    }
    case "liftoff": break;
    case "press": {
      stand(out, cam, EDO, Nw([0.02, 0, 0.35]), t, f >= W.correction - 2 ? "pained" : f >= W.printed - 2 ? "nervous" : "dazed", { look: 1 }, [W.printed, W.correction]);
      fxAt(out, "paperright", 400, 500, (p) => fxPaper(p, "right"), toCam(cam, Nw([0.02, 0.93, 0.35]), 0.16), 0.62 * easeO((f - W.times2 + 4) / 8) + 0.01, 0.78 * easeO((f - W.times2 + 4) / 8) + 0.01);
      stand(out, cam, CLERK, Nw([-0.75, 0, -1.3]), t, f >= W.printed ? "grin" : "neutral", { look: 1 }, [W.printed]);
      lensPop(out, cam, f, W.correction - 2, 1933, "dropP", (pop) => (p) => { p.g.save(); p.g.translate(100, 70); fxDrop(p, pop); p.g.restore(); }, 2.3, 0.02, 0.43, 0.26);
      break;
    }
    case "sorry": {
      const at = Nw([0, 0, -1.0]), bow = smooth01((f - W.regrets + 3) / 10);
      reader(out, cam, EDO, at, t, f >= W.regrets - 2 ? "pained" : f >= W.work2 - 2 ? "nervous" : "neutral", -0.1, { look: f >= W.regrets - 2 ? 0 : 1, headTilt: q(9 * bow, 3), tilt: q(4 * bow, 2) }, [W.work2, W.regrets], "right");
      stand(out, cam, CLERK, Nw([-1.45, 0, -2.0]), t, f >= W.error - 2 ? "laugh" : "grin", { look: 1 }, [W.error]);
      stand(out, cam, CLERK2, Nw([1.35, 0, -2.1]), t, f >= W.error - 2 ? "laugh" : "smile", { look: -1 }, [W.error]);
      sayAt(out, cam, f, W.work2 - 4, 2000, "right", at, t, 0.66, 0.24, 2.14);
      lensPop(out, cam, f, W.regrets - 2, 2036, "dropS", (pop) => (p) => { p.g.save(); p.g.translate(100, 70); fxDrop(p, pop); p.g.restore(); }, 2.0, 0.31, 0.3, 0.24);
      break;
    }
    case "ending": {
      const at = Mn([0, 0, 0]), dn = smooth01((f - W.fortynine + 5) / 9);
      stand(out, cam, CREW[0], at, t, f >= W.late - 2 ? "laugh" : "smile", { look: 0, headTilt: shake(f, W.late - 2, 9999, 4) }, [W.late]);
      suitUp(out, cam, at, false, false);
      fxAt(out, "paperright", 400, 500, (p) => fxPaper(p, "right"), toCam(cam, [at[0], at[1] + 1.62 - 0.92 * dn, at[2]], 0.3), 0.6, 0.76, { rot: q(0.04 * Math.sin(t * 2), 40) });
      break;
    }
  }
  return out;
};
export { FPS };
void after; void gyAt; void fxHa; void D0;
