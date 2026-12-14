// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxSay, fxBullet, fxPlate, fxPlateCard, fxScreenBones, fxX, fxNobelCard, fxSkinCard, fxTorchCard, fxInvisibleCard } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, STUDY, HALL, TOTAL, ROOM_H, MACH, RO, AN, TABLE_H, SCREEN, BOOK, Lb, Gd, Hm, Of } from "./story";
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

// ---------------- the cast of 1895 (our own caricatures, not likenesses) ----------------
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
/** Roentgen at fifty: dark hair swept back, a full dark beard, a dark frock coat */
const ROENTGEN = who(900, { jacket: "#2e3442", pants: "#3a3e4a", boots: "#1d1b26", hat: "hair", hair: "#4a3e36", beard: "#4a3e36", moustache: "#4a3e36", buttons: "#9aa4b0", skin: SKINS[0] } as Outfit, "roentgen");
/** Anna Bertha: hair up, a plum dress with a white collar */
const ANNA = who(901, { jacket: "#6a3a5a", pants: "#6a3a5a", boots: "#2b2730", hat: "hair", hair: "#7a5a40", dress: "#7a4a6a", buttons: "#f4ecd8", skin: SKINS[1] } as Outfit, "anna");
/** a doctor in a white coat, spectacles; his patient with a bandaged arm */
const DOCTOR = who(902, { jacket: "#eef0f2", pants: "#4a4e5a", boots: "#2b2730", hat: "hair", hair: "#8a8a8a", moustache: "#8a8a8a", specs: true, skin: SKINS[2] } as Outfit, "doctor");
const PATIENT = who(903, { jacket: "#8a5a3a", pants: "#4a4e5a", boots: "#2b2730", hat: "hair", hair: "#3a2a20", skin: SKINS[3] } as Outfit, "patient");
/** Wurzburg townsfolk */
const FOLK: Who[] = Array.from({ length: 8 }, (_, v) => who(1100 + v, { jacket: ["#3a5a8a", "#8a3a3a", "#4a6a4a", "#6a4a7a", "#2a2830", "#b8864a"][v % 6], pants: ["#3b3f52", "#5a5a62"][v % 2], boots: "#2b2730",
  hat: v % 3 === 0 ? "tophat" : v % 3 === 1 ? "bonnet" : "brim", hatCol: v % 3 === 0 ? "#1d1b26" : "#e8dcc0", hair: "#5a3b2a", dress: v % 3 === 1 ? ["#c25a7a", "#7a4a8a"][v % 2] : undefined, skin: SKINS[v % 4] } as Outfit, `folk${v}`));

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
/** the bones on the screen face (a flat fx just in front of it, facing the lens) */
const screenFx = (out: Stage, cam: CamInfo, f: number, f0: number, t: number) => {
  if (f < f0) return;
  const u = q(clamp01((f - f0) / 20), 20), ph = q(t % 4, 30);
  fxAt(out, `scrb${u}|${ph}`, 400, 400, (p) => fxScreenBones(p, u, ph), toCam(cam, Lb([SCREEN[0] + 0.04, 1.25, SCREEN[2]]), 0.05), 0.4, 0.36);
};

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  const L = Lb;
  switch (s.crowd) {
    case "hook": {
      stand(out, cam, ROENTGEN, L(RO), t, f >= W.skeleton - 2 ? "shock" : "neutral", { look: 1, headTilt: shake(f, W.skeleton - 2, W.skeleton + 14) }, [W.skeleton], 1.0);
      stand(out, cam, ANNA, L(AN), t, f >= W.skeleton - 2 ? "dazed" : "smile_closed", { look: -1 }, [W.skeleton], 1.0);
      lensPop(out, cam, f, W.showed - 4, 98, "plate", (pop) => (p) => fxPlate(p, pop, f >= W.ring - 2 && f < W.ring + 14 ? q(Math.sin(Math.PI * (f - W.ring + 2) / 16), 10) : 0), 2.4, -0.02, 0.42, 0.42);
      break;
    }
    case "platecard": { const u = q(clamp01((f - 93) / 45), 40), ph = q(t % 20, 30); card(out, `plate${u}|${ph}`, (p) => fxPlateCard(p, u, ph), f, 93); break; }
    case "intro": {
      if (f < W.wilhelm - 4) { for (let k = 0; k < 5; k++) walker(out, cam, FOLK[k % FOLK.length], Gd([-8 + ((t * 1.3 + k * 4.2) % 16), 0, 10 + k * 0.6]), 1, 0, 1.3, t, "smile"); }
      else {
        stand(out, cam, ROENTGEN, L(RO), t, f >= W.glowed - 2 ? "grin" : "smile", { look: 1 }, [W.glowed], 1.0);
        sparkAt(out, f, W.electricity - 2, toCam(cam, L([MACH[0] - 0.1, MACH[1], MACH[2]]), 0.15), 0.3);
      }
      break;
    }
    case "wrap": {
      stand(out, cam, ROENTGEN, L(RO), t, f >= W.out - 2 ? "grin" : f >= W.no - 2 ? "smile_closed" : "neutral", { look: 1, headTilt: 0.12 }, [W.no, W.out], 1.0);
      break;
    }
    case "switch": {
      if (f < W.across + 4) stand(out, cam, ROENTGEN, L(RO), t, f >= W.on - 2 ? "shock" : "neutral", { look: 1, wave: f >= W.switched - 2 && f < W.on + 10 ? 0.5 : undefined }, [W.on], 1.0);
      else {
        stand(out, cam, ROENTGEN, L([SCREEN[0] + 0.95, 0, SCREEN[2] + 0.1]), t, f >= W.shine - 2 ? "shock" : "nervous", { look: -1 }, [W.shine], 1.0);
        sparkAt(out, f, W.shine - 2, toCam(cam, L([SCREEN[0], 1.3, SCREEN[2]]), 0.2), 0.4);
      }
      break;
    }
    case "invcard": { const u = q(clamp01((f - (W.something - 4)) / 90), 40), ph = q(t % 20, 30); card(out, `inv${u}|${ph}`, (p) => fxInvisibleCard(p, u, ph), f, 560); break; }
    case "book": {
      stand(out, cam, ROENTGEN, L([BOOK[0] + 0.5, 0, BOOK[2] + 0.3]), t, f >= W.glowed2 - 2 ? "shock" : f >= W.book - 2 ? "smile_closed" : "neutral", { look: -1, headTilt: shake(f, W.glowed2 - 2, W.glowed2 + 14) }, [W.book, W.glowed2], 1.0);
      if (f >= W.still2 - 2) sparkAt(out, f, W.still2 - 2, toCam(cam, L([SCREEN[0], 1.3, SCREEN[2]]), 0.2), 0.45);
      break;
    }
    case "hand": {
      stand(out, cam, ROENTGEN, L([SCREEN[0] + 0.65, 0, SCREEN[2] - 0.2]), t, f >= W.bones - 2 ? "shock" : "neutral", { look: -1, wave: f >= W.hand - 4 ? 0.65 : undefined, headTilt: shake(f, W.bones - 2, W.bones + 14) }, [W.bones], 1.0);
      screenFx(out, cam, f, W.screen3 - 2, t);
      break;
    }
    case "x": {
      const at = L([SCREEN[0] + 1.0, 0, SCREEN[2] + 0.6]);
      stand(out, cam, ROENTGEN, at, t, f >= W.x - 2 ? "grin" : "dazed", { look: 1 }, [W.x], 1.0);
      sayAt(out, cam, f, W.didnt - 2, W.called - 4, "q", at, t, 0.55, 0.3);
      lensPop(out, cam, f, W.x - 3, 975, "X", (pop) => (p) => fxX(p, pop, t), 2.3, 0.2, 0.35, 0.5);
      break;
    }
    case "anna": {
      stand(out, cam, ROENTGEN, L(RO), t, f >= W.agreed - 2 ? "grin" : "smile", { look: 1 }, [W.agreed], 1.0);
      stand(out, cam, ANNA, L(AN), t, f >= W.agreed - 2 ? "smile" : "neutral", { look: -1, wave: f >= W.test - 4 ? 0.4 : undefined }, [W.agreed], 1.0);
      sparkAt(out, f, W.test - 2, toCam(cam, L([MACH[0] - 0.05, TABLE_H + 0.05, MACH[2] + 0.2]), 0.15), 0.3);
      break;
    }
    case "death": {
      stand(out, cam, ROENTGEN, L(RO), t, f >= W.seen - 2 ? "nervous" : "grin", { look: 1 }, [W.seen], 1.0);
      stand(out, cam, ANNA, L(AN), t, f >= W.seen - 2 ? "shock" : f >= W.picture - 2 ? "neutral" : "smile", { look: -1, headTilt: shake(f, W.death - 2, W.death + 14) }, [W.picture, W.seen], 1.0);
      lensPop(out, cam, f, W.picture - 3, W.reportedly - 2, "plate", (pop) => (p) => fxPlate(p, pop), 2.3, -0.05, 0.25, 0.5);
      sayAt(out, cam, f, W.said - 2, 1215, "skull", L(AN), t, 0.5, -0.3);
      break;
    }
    case "rayscard": { const u = q(clamp01((f - (W.rays2 - 6)) / 150), 40), ph = q(t % 20, 30); card(out, `rays${u}|${ph}`, (p) => fxSkinCard(p, u, ph), f, 1213); break; }
    case "torchcard": { const u = q(clamp01((f - (W.torch - 6)) / 110), 40), ph = q(t % 20, 30); card(out, `torch${u}|${ph}`, (p) => fxTorchCard(p, u, ph), f, 1379); break; }
    case "doctors": {
      const O = Of;
      stand(out, cam, DOCTOR, O([-0.45, 0, -1.2]), t, f >= W.bullets - 2 ? "grin" : "neutral", { look: 1, wave: 0.8 }, [W.bullets], 1.0);
      stand(out, cam, PATIENT, O([0.5, 0, -1.0]), t, f >= W.bullets - 2 ? "relief_open" : "nervous", { look: -1 }, [W.bullets], 1.0);
      lensPop(out, cam, f, W.find - 3, W.bones3 + 14, "bullet", (pop) => (p) => fxBullet(p, pop), 2.4, -0.25, 0.45, 0.32);
      break;
    }
    case "nobelcard": { const u = q(clamp01((f - (W.won - 4)) / 100), 40), ph = q(t % 20, 30); card(out, `nobel${u}|${ph}`, (p) => fxNobelCard(p, u, ph), f, 1632); break; }
    case "street": {
      const a = Hm([0.2, 0, 3.6]), b = Hm([1.4, 0, 3.4]);
      stand(out, cam, FOLK[0], a, t, f >= W.english - 2 ? "dazed" : "grin", { look: 1 }, [W.english], 1.6);
      stand(out, cam, FOLK[1], b, t, f >= W.english - 2 ? "grin" : "smile", { look: -1 }, [W.english], 1.6);
      for (let k = 2; k < 5; k++) walker(out, cam, FOLK[k], Hm([-6 + ((t * 1.2 + k * 3) % 12), 0, 5.4 + (k % 2) * 0.8]), 1, 0, 1.2, t, "smile");
      sayAt(out, cam, f, W.called2 - 4, W.english - 4, "face", a, t, 0.7, 0.3);
      sayAt(out, cam, f, W.never2 - 2, 1895, "q", b, t, 0.7, -0.3);
      break;
    }
    case "ending": {
      stand(out, cam, ROENTGEN, L(RO), t, f >= W.unknown2 - 2 ? "laugh" : f >= W.century - 2 ? "smile" : "smile_closed", { look: 1, headTilt: 0.12 }, [W.century, W.unknown2], 1.0);
      lensPop(out, cam, f, W.unknown2 - 3, TOTAL + 10, "X", (pop) => (p) => fxX(p, pop, t), 2.6, 0.25, 0.45, 0.45);
      break;
    }
  }
  return out;
};
export { FPS };
void after; void bodySide; void fxBurst; void CARD_AT; void cheerWave; void gyAt; void smooth01; void D0; void blank; void burst; void ROOTS; void sparkle; void TOTAL; void ROOM_H; void Sm; void Hl; void STUDY;
