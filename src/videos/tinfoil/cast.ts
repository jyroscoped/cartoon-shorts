// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxBang, fxCross, fxSay, fxSketch, fxClock, fxCupCard, fxDiscCard, fxPlayCard } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, STUDY, HALL, TOTAL, ROOM_H, MACH, ED, KR, TABLE, Lb, Gd, Hm, Of } from "./story";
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

// ---------------- the cast of 1877 (our own caricatures, not likenesses) ----------------
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
/** Edison at thirty: dark hair, a white shirt, a dark waistcoat, a loose bow tie */
const EDISON = who(900, { jacket: "#3a3a44", pants: "#4a4e5a", boots: "#1d1b26", hat: "hair", hair: "#3a2a20", buttons: "#c9a46a", skin: SKINS[0] } as Outfit, "edison");
/** the machinist: a big dark moustache and beard, a brown work coat */
const KRUESI = who(901, { jacket: "#7a5a3a", pants: "#3a3a44", boots: "#2b2730", hat: "hair", hair: "#2b2730", beard: "#2b2730", moustache: "#2b2730", build: "stout", skin: SKINS[1] } as Outfit, "kruesi");
/** the lab assistant: a full beard, shirtsleeves */
const BATCH = who(902, { jacket: "#d8d0c0", pants: "#4a3a2a", boots: "#2b2730", hat: "hair", hair: "#6a4a3a", beard: "#6a4a3a", skin: SKINS[2] } as Outfit, "batch");
/** the editors: spectacles, waistcoats */
const EDITORS: Who[] = [0, 1].map((v) => who(910 + v, { jacket: ["#2a3a5a", "#5a3a3a"][v], pants: "#3a3a44", boots: "#1d1b26", hat: "hair", hair: ["#c9a46a", "#5a3b2a"][v], specs: true, moustache: v ? "#5a3b2a" : undefined, buttons: "#c9a46a", skin: SKINS[(v + 1) % 4] } as Outfit, `editor${v}`));
/** New Yorkers */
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
/** a speech bubble from the horn's mouth, from f0 to f1 */
const say = (out: Stage, cam: CamInfo, P: (d: V3) => V3, f: number, f0: number, f1: number, kind: string, t: number, size = 0.7) => {
  if (f < f0 - 1 || f > f1) return;
  const pop = q(easeO((f - f0) / 7) * (1 - easeO((f - f1 + 6) / 6)), 16), ph = q(t % 4, 15);
  if (pop < 0.02) return;
  fxAt(out, `say${kind}${pop}|${ph}`, 500, 420, (p) => fxSay(p, pop, kind, ph), toCam(cam, P([MACH[0] + 0.05, MACH[1] + 0.8, MACH[2] + 0.15]), 0.3), size * 0.85, size * 0.72);
};
const stand = (out: Stage, cam: CamInfo, w: Who, at: V3, t: number, expr: Expr, more: Partial<FrontOpts> = {}, swaps: number[] = [], near = 1.2) =>
  man(out, cam, w, at, t, expr, more, swaps, near);

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  const L = Lb;
  switch (s.crowd) {
    case "hook": {
      stand(out, cam, EDISON, L(ED), t, f >= W.spoke - 2 ? "shock" : "neutral", { look: 1, headTilt: shake(f, W.spoke - 2, W.spoke + 14) }, [W.spoke], 1.0);
      say(out, cam, L, f, W.spoke - 2, 80, "waves", t);
      break;
    }
    case "rhyme": {
      stand(out, cam, EDISON, L(ED), t, f >= W.rhyme - 2 ? "laugh" : "grin", { look: 1 }, [W.rhyme], 1.0);
      stand(out, cam, KRUESI, L(KR), t, f >= W.rhyme - 2 ? "grin" : "shock", { look: -1 }, [W.rhyme], 1.0);
      say(out, cam, L, f, W.nursery - 4, 160, "lamb", t, 0.8);
      break;
    }
    case "menlo": {
      if (f < W.lab - 4) for (let k = 0; k < 5; k++) walker(out, cam, FOLK[k % FOLK.length], Gd([-8 + ((t * 1.3 + k * 4.2) % 16), 0, 10 + k * 0.6]), 1, 0, 1.3, t, "smile");
      else {
        stand(out, cam, EDISON, Gd([-0.3, 0, 1.6]), t, f >= W.park - 2 ? "grin" : "smile", { look: 1, wave: f >= W.menlo - 2 && f < W.jersey + 10 ? 0.7 : undefined }, [W.park], 1.6);
        sparkAt(out, f, W.lab - 2, off(cam, Gd([-0.3, 0, 1.6]), 0.45, 2.15, 0.3), 0.3);
      }
      break;
    }
    case "sketch": {
      stand(out, cam, EDISON, L([-0.75, 0, -1.4]), t, f >= W.strange - 2 ? "grin" : "smile", { look: 1, prop: f < W.handed + 6 ? "paper" : null }, [W.strange], 1.0);
      stand(out, cam, KRUESI, L([0.2, 0, -1.3]), t, f >= W.sketch - 2 ? "dazed" : f >= W.machinist - 2 ? "neutral" : "smile_closed", { look: -1, prop: f >= W.handed + 6 ? "paper" : null, headTilt: f >= W.sketch - 2 ? 0.1 : 0 }, [W.machinist, W.sketch], 1.0);
      lensPop(out, cam, f, W.sketch - 3, 380, "sketch", (pop) => (p) => fxSketch(p, pop), 3.2, 0, 0.55, 1.0);
      break;
    }
    case "parts": {
      for (const [k, w] of [["metal", W.cylinder], ["crank", W.crank], ["horn", W.horn], ["needle", W.needle]] as const) {
        const at: V3 = k === "horn" ? [MACH[0] + 0.12, MACH[1] + 0.3, MACH[2] + 0.1] : k === "crank" ? [MACH[0] + 0.33, MACH[1] - 0.05, MACH[2]] : k === "needle" ? [MACH[0] + 0.12, MACH[1] + 0.1, MACH[2] + 0.02] : [MACH[0], MACH[1] + 0.05, MACH[2]];
        sparkAt(out, f, w - 3, toCam(cam, L(at), 0.15), 0.18);
      }
      break;
    }
    case "night": {
      const sw = q(Math.abs(Math.sin(t * 7)), 4);
      stand(out, cam, KRUESI, L([MACH[0] + 0.55, 0, MACH[2] - 0.45]), t, f >= W.built - 2 ? "grin" : "pained", { look: -1, prop: f < W.built - 2 ? ["hammer", sw] : null, wave: f >= W.built - 2 ? 0.9 : undefined }, [W.built], 1.0);
      lensPop(out, cam, f, W.thirty - 2, W.built, "clock", (pop) => (p) => fxClock(p, pop, t), 3.4, -0.5, 0.8, 0.8);
      sparkAt(out, f, W.built - 2, toCam(cam, L([MACH[0], MACH[1] + 0.2, MACH[2]]), 0.2), 0.4);
      break;
    }
    case "foil": {
      stand(out, cam, EDISON, L([MACH[0] - 0.5, 0, MACH[2] - 0.5]), t, f >= W.tinfoil - 2 ? "grin" : "smile_closed", { look: 1 }, [W.tinfoil], 1.0);
      sparkAt(out, f, W.tinfoil - 2, toCam(cam, L([MACH[0], MACH[1] + 0.05, MACH[2]]), 0.15), 0.3);
      break;
    }
    case "shout": {
      stand(out, cam, EDISON, L([MACH[0] - 0.3, 0, MACH[2] - 0.55]), t, f >= W.mary - 2 ? "laugh" : f >= W.shouted - 2 ? "shock" : "grin", { look: 1, headTilt: f >= W.leaned - 2 ? 0.18 : 0, wave: f >= W.turned - 2 && f < W.shouted ? 0.6 : undefined }, [W.shouted, W.mary], 1.0);
      stand(out, cam, KRUESI, L([MACH[0] + 0.5, 0, MACH[2] - 0.6]), t, "smile_closed", { look: -1 }, [], 1.0);
      say(out, cam, L, f, W.mary - 2, 700, "lamb", t, 0.7);
      break;
    }
    case "needle": sparkAt(out, f, W.start - 3, toCam(cam, L([MACH[0] - 0.12, MACH[1] + 0.1, MACH[2]]), 0.1), 0.15); break;
    case "saidback": {
      stand(out, cam, EDISON, L(ED), t, f >= W.said2 - 2 ? "shock" : "nervous", { look: 1, headTilt: shake(f, W.said2 - 2, W.said2 + 14) }, [W.said2], 1.0);
      stand(out, cam, KRUESI, L(KR), t, f >= W.said2 - 2 ? "shock" : "neutral", { look: -1 }, [W.said2], 1.0);
      stand(out, cam, BATCH, L([TABLE[0] + 1.0, 0, TABLE[2] - 1.0]), t, f >= W.said2 - 2 ? "relief_open" : "neutral", { look: -1 }, [W.said2], 1.0);
      say(out, cam, L, f, W.said2 - 2, 840, "lamb", t, 0.8);
      break;
    }
    case "luckily": {
      stand(out, cam, EDISON, L([MACH[0] - 0.5, 0, MACH[2] - 0.5]), t, f >= W.worked - 2 ? "laugh" : "grin", { look: 1, wave: f >= W.worked - 2 ? q(0.5 + 0.5 * Math.sin(t * 9), 20) : undefined }, [W.worked], 1.0);
      stand(out, cam, KRUESI, L([MACH[0] + 0.55, 0, MACH[2] - 0.5]), t, f >= W.worked - 2 ? "laugh" : "grin", { look: -1, wave: f >= W.first2 - 2 ? 0.9 : undefined }, [W.worked], 1.0);
      sparkAt(out, f, W.very - 2, toCam(cam, L([MACH[0], MACH[1] + 0.5, MACH[2]]), 0.2), 0.5);
      break;
    }
    case "tore": {
      stand(out, cam, EDISON, L([MACH[0] - 0.45, 0, MACH[2] - 0.55]), t, f >= W.gone - 2 ? "dazed" : f >= W.tore - 2 ? "pained" : "grin", { look: 1 }, [W.tore, W.gone], 1.0);
      if (f >= W.tore - 3 && f < W.gone - 4) { const pop = q(easeO((f - W.tore + 3) / 6), 16); fxAt(out, `bang${pop}`, 400, 400, (p) => fxBang(p, pop), toCam(cam, L([MACH[0] + 0.1, MACH[1] + 0.3, MACH[2]]), 0.2), 0.25); }
      lensPop(out, cam, f, W.gone - 2, 1040, "cross", (pop) => (p) => fxCross(p, pop), 2.2, 0.15, 0.25, 0.5);
      break;
    }
    case "cupcard": { const u = q(clamp01((f - (W.sound - 6)) / 110), 40), ph = q(t % 20, 30); card(out, `cup${u}|${ph}`, (p) => fxCupCard(p, u, ph), f, 1032); break; }
    case "disccard": { const u = q(clamp01((f - (W.horn3 - 6)) / 150), 40), ph = q(t % 20, 30); card(out, `disc${u}|${ph}`, (p) => fxDiscCard(p, u, ph), f, 1172); break; }
    case "playcard": { const u = q(clamp01((f - (W.run - 4)) / 120), 40), ph = q(t % 20, 30); card(out, `play${u}|${ph}`, (p) => fxPlayCard(p, u, ph), f, 1349); break; }
    case "street": {
      const g = (k: number) => Hm([5.6 - 0.07 * (f - 1486) - 1.1 * k, 0, 3.2 + 0.6 * (k % 2)]);
      [EDISON, KRUESI, BATCH].forEach((w, k) => walker(out, cam, w, g(k), -1, 0, 1.2, t, k === 0 ? "grin" : "smile"));
      for (let k = 0; k < 3; k++) walker(out, cam, FOLK[k], Hm([-6 + ((t * 1.2 + k * 3) % 12), 0, 5.6 + k * 0.8]), 1, 0, 1.2, t, "smile");
      break;
    }
    case "office": {
      const O = Of;
      stand(out, cam, EDITORS[0], O([MACH[0] - 0.55, 0, MACH[2] - 0.5]), t, f >= W.night - 2 ? "laugh" : f >= W.asked - 2 ? "shock" : "neutral", { look: 1, headTilt: shake(f, W.asked - 2, W.asked + 14) }, [W.asked, W.night], 1.0);
      stand(out, cam, EDITORS[1], O([MACH[0] + 0.6, 0, MACH[2] - 0.5]), t, f >= W.night - 2 ? "grin" : f >= W.asked - 2 ? "dazed" : "neutral", { look: -1 }, [W.asked, W.night], 1.0);
      stand(out, cam, EDISON, O([MACH[0] + 1.0, 0, MACH[2] - 1.0]), t, f >= W.asked - 2 ? "grin" : "smile_closed", { look: 1 }, [W.asked], 1.0);
      say(out, cam, O, f, W.asked - 2, W.wished - 6, "q", t, 0.7);
      say(out, cam, O, f, W.good - 3, 1760, "moon", t, 0.7);
      break;
    }
    case "ending": {
      stand(out, cam, EDISON, L([MACH[0] - 0.4, 0, MACH[2] - 0.5]), t, f >= W.did - 2 ? "laugh" : f >= W.so - 2 ? "smile_closed" : f >= W.deaf - 2 ? "dazed" : f >= W.taught - 2 ? "grin" : "smile", { look: 1, headTilt: 0.2 }, [W.taught, W.deaf, W.did], 1.0);
      say(out, cam, L, f, W.deaf - 2, W.so - 4, "ear", t, 0.6);
      say(out, cam, L, f, W.marys - 2, 2030, "lamb", t, 0.6);
      break;
    }
  }
  return out;
};
export { FPS };
void after; void bodySide; void fxBurst; void CARD_AT; void cheerWave; void gyAt; void smooth01; void D0; void blank; void burst; void ROOTS; void sparkle; void TOTAL; void ROOM_H; void Sm; void Hl; void STUDY;
