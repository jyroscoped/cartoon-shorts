// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxSay, fxBang, fxPuff, fxIdea, fxCheck, fxSteth, fxPaperRoll, fxSickHeart, fxLoudHeart, fxEarCard, fxBeamCard, fxRingCard, fxFieldCard, fxTubeCard, fxLookerCard } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, STUDY, HALL, TOTAL, ROOM_H, PT, LN, DOCM, Lb, Gd, Hm, Of, propPose } from "./story";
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

// ---------------- the cast (our own caricatures, not likenesses) ----------------
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
/** Laennec: young and slight, dark hair, a bottle-green coat with brass buttons */
const LAEN = who(900, { jacket: "#2f5a4a", pants: "#3a3e4a", boots: "#2b2730", hat: "hair", hair: "#2a1e1a", buttons: "#e8c860", skin: SKINS[0] } as Outfit, "laen");
/** the patient: a young woman in a lilac dress, auburn hair */
const PAT = who(901, { jacket: "#9a7ab8", pants: "#9a7ab8", boots: "#2b2730", hat: "hair", hair: "#a0522d", dress: "#9a7ab8", skin: SKINS[1] } as Outfit, "pat");
/** a doctor today: white coat over blue scrubs */
const DOC = who(902, { jacket: "#f4f6f8", pants: "#3a6a9a", boots: "#2b2730", hat: "hair", hair: "#3a2a22", buttons: "#9aa4b0", skin: SKINS[3] } as Outfit, "doc");
/** Parisians of 1816: tricorns, bonnets, brims */
const FOLK: Who[] = Array.from({ length: 8 }, (_, v) => who(1100 + v, { jacket: ["#7a3a3a", "#3a5a8a", "#4a6a4a", "#8a6a3a", "#5a4a6a", "#2a2830"][v % 6], pants: ["#3b3f52", "#5a5a62"][v % 2], boots: "#2b2730",
  hat: v % 3 === 0 ? "tophat" : v % 3 === 1 ? "bonnet" : "brim", hatCol: v % 3 === 0 ? "#1d1b26" : "#e8dcc0", hair: "#5a3b2a", dress: v % 3 === 1 ? ["#c25a7a", "#7a8a9a"][v % 2] : undefined, skin: SKINS[v % 4] } as Outfit, `folk${v}`));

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
/** the doctor's stethoscope drawn over the white coat */
const stethOn = (out: Stage, cam: CamInfo, at: V3) => fxAt(out, "steth", 300, 400, (p) => fxSteth(p), toCam(cam, [at[0], at[1] + 1.12, at[2]], 0.12), 0.34, 0.45);
const ln = () => Of(LN), pt = () => Of([PT[0], 0, PT[2] + 0.3]);

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  const L = Lb, H = Hm, O = Of;
  const patient = (e: Expr = "neutral", o: FrontOpts = {}) => stand(out, cam, PAT, pt(), t, e, { mode: "sit", look: 1, ...o }, [], 1.0);
  switch (s.crowd) {
    case "hook": case "ending": {
      const at = L(DOCM);
      const e: Expr = s.crowd === "ending" ? (f >= W.necks - 2 ? "laugh" : "grin") : f >= W.paper - 2 ? "grin" : "smile";
      stand(out, cam, DOC, at, t, e, { look: 1, wave: s.crowd === "ending" && f >= W.hang - 4 ? 0.7 : undefined }, [W.paper, W.necks], 1.0);
      stethOn(out, cam, at);
      if (s.crowd === "hook") lensPop(out, cam, f, W.roll - 3, 178, "roll", (pop) => (p) => fxPaperRoll(p, pop), 2.2, 0.3, 0.5, 0.32);
      break;
    }
    case "paris": {
      const x = -3 + clamp01((f - 230) / 105) * 3;
      if (f > 230) walker(out, cam, LAEN, H([x, 0, 3.0]), 1, 0, 1.1, t, f >= W.awkward - 2 ? "nervous" : "smile");
      for (let k = 0; k < 6; k++) walker(out, cam, FOLK[k], H([-8 + ((t * 1.1 + k * 3.1) % 16), 0, 4.2 + (k % 3) * 1.3]), k % 2 ? 1 : -1, 0, 1.0, t, "smile");
      if (f > 230) sayAt(out, cam, f, W.awkward - 2, 335, "q", H([x, 0, 3.0]), t, 0.5, 0.3);
      break;
    }
    case "earcard": { const u = q(clamp01((f - (W.pressed - 30)) / 60), 40), ph = q(t % 20, 30); card(out, `ear${u}|${ph}`, (p) => fxEarCard(p, u, ph), f, 335); break; }
    case "patient": {
      patient(f >= W.sick - 2 ? "nervous" : "smile");
      stand(out, cam, LAEN, ln(), t, "neutral", { look: -1 }, [W.woman], 1.0);
      lensPop(out, cam, f, W.sick - 3, 545, "sick", (pop) => (p) => fxSickHeart(p, pop, t), 2.2, -0.3, 0.45, 0.32);
      break;
    }
    case "improper": {
      stand(out, cam, LAEN, ln(), t, f >= W.improper - 2 ? "shock" : "nervous", { look: -1, headTilt: shake(f, W.improper - 2, W.improper + 12) }, [W.improper], 1.0);
      sayAt(out, cam, f, W.head - 2, 640, "improper", ln(), t, 0.55, -0.32);
      break;
    }
    case "hardly": {
      patient("neutral", { look: 1 });
      stand(out, cam, LAEN, ln(), t, f >= W.hardly - 2 ? "dazed" : "nervous", { look: -1 }, [W.hardly], 1.0);
      sayAt(out, cam, f, W.hardly - 4, 705, "muffled", ln(), t, 0.5, 0.32);
      break;
    }
    case "stuck": {
      patient("neutral");
      stand(out, cam, LAEN, ln(), t, f >= W.stuck - 2 ? "dazed" : "nervous", { look: -1 }, [W.stuck], 1.0);
      break;
    }
    case "remember": {
      stand(out, cam, LAEN, ln(), t, f >= W.remembered - 2 ? "grin" : "nervous", { look: -1 }, [W.remembered], 1.0);
      lensPop(out, cam, f, W.remembered - 3, 795, "idea", (pop) => (p) => fxIdea(p, pop, t), 2.2, -0.25, 0.5, 0.4);
      sayAt(out, cam, f, W.trick - 4, 795, "beam", ln(), t, 0.55, 0.32);
      break;
    }
    case "beamcard": { const u = q(clamp01((f - (W.put - 4)) / 150), 40), ph = q(t % 20, 30); card(out, `beam${u}|${ph}`, (p) => fxBeamCard(p, u, ph), f, 795); break; }
    case "roll": {
      patient("neutral", { look: 1 });
      stand(out, cam, LAEN, ln(), t, f >= W.put2 - 2 ? "smile" : f >= W.grabbed - 2 ? "grin" : "neutral", { look: f >= W.put2 - 6 ? -1 : 1 }, [W.grabbed, W.put2], 1.0);
      break;
    }
    case "luckily": {
      patient("smile", { look: 1 });
      stand(out, cam, LAEN, ln(), t, f >= W.louder - 2 ? "shock" : "smile", { look: -1, headTilt: -0.15 }, [W.louder], 1.0);
      lensPop(out, cam, f, W.heart2 - 3, 1197, "loud", (pop) => (p) => fxLoudHeart(p, pop, t), 2.4, 0.0, 0.62, 0.34);
      break;
    }
    case "floppy": {
      patient("neutral", { look: 1 });
      stand(out, cam, LAEN, ln(), t, f >= W.floppy - 2 ? "dazed" : "nervous", { look: -1 }, [W.floppy], 1.0);
      break;
    }
    case "carving": {
      stand(out, cam, LAEN, O([-1.3, 0, -1.9]), t, f >= W.years2 - 2 ? "grin" : "stern", { look: -1 }, [W.three], 1.0);
      sayAt(out, cam, f, W.three - 4, 1347, "clock", O([-1.3, 0, -1.9]), t, 0.5, 0.35);
      break;
    }
    case "ringcard": { const u = q(clamp01((f - (W.sound - 6)) / 70), 40), ph = q(t % 20, 30); card(out, `ring${u}|${ph}`, (p) => fxRingCard(p, u, ph), f, 1347); break; }
    case "fieldcard": { const u = q(clamp01((f - (W.open - 6)) / 150), 40), ph = q(t % 20, 30); card(out, `field${u}|${ph}`, (p) => fxFieldCard(p, u, ph), f, 1440); break; }
    case "tubecard": { const u = q(clamp01((f - (W.inside - 6)) / 120), 40), ph = q(t % 20, 30); card(out, `tube${u}|${ph}`, (p) => fxTubeCard(p, u, ph), f, 1605); break; }
    case "named": {
      stand(out, cam, LAEN, ln(), t, f >= W.stethoscope - 2 ? "laugh" : "grin", { look: 1, wave: f >= W.stethoscope - 4 && f < W.stethoscope + 20 ? 0.6 : undefined }, [W.stethoscope], 1.0);
      sayAt(out, cam, f, W.greek - 2, 1862, "chesteye", ln(), t, 0.55, -0.3);
      if (f >= W.stethoscope - 2) sparkAt(out, f, W.stethoscope - 2, Of([1.05, 1.3, -0.25]));
      break;
    }
    case "lookercard": { const u = q(clamp01((f - 1862) / 48), 40), ph = q(t % 20, 30); card(out, `looker${u}|${ph}`, (p) => fxLookerCard(p, u, ph), f, 1862); break; }
  }
  return out;
};
export { FPS };
void after; void sparkAt; void burst; void smooth01; void gyAt; void Sm; void Hl; void fxSay; void sparkle; void fxBang; void fxCheck; void fxPuff; void TOTAL; void HALL; void STUDY; void Gd; void D0; void ROOM_H; void CARD_AT; void propPose;
