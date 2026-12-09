// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxBang, fxPuff, fxBubble, fxCross, fxCheck, fxWind, fxFwd, fxKingfisher, fxOwl, fxBag, fxQuiet, fxDown, fxBullet, fxDrop, fxBinoc,
  fxSyringeCard, fxSqueezeCard, fxBoomCard, fxSpeedCard, fxBeakCard, fxMatchCard } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, ROOM, TUN, RIV, END, PERCH, DIVE_TO, BODY_Y, BODY_H, PANTO_BACK, posesAt, diveAt } from "./story";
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
const R_ = (o: V3) => (d: V3): V3 => [o[0] + d[0], D0 + d[1], o[2] + d[2]];
const Rm = R_(ROOM), Tn = R_(TUN), Rv = R_(RIV), En = R_(END);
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

// ---------------- the cast (our own caricatures, not likenesses) ----------------
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
/** Nakatsu: black hair, round specs, a white shirt and navy trousers at the office; an olive vest and a sun hat by the river */
const NAK_O = { jacket: "#f2f4f6", pants: "#34405a", boots: "#2a2430", hat: "hair", hair: "#1d1b22", specs: true, belt: "#2a2430", buttons: "#c9ccd6", skin: SKINS[1] } as Outfit;
const NAK = who(900, NAK_O, "nak");
const NAK_BIRD = who(900, { ...NAK_O, jacket: "#7a8a4a", hat: "brim", hatCol: "#d8c89a", belt: null, buttons: "#e8d29a" } as Outfit, "nak_bird");
/** the boss: a grey suit, grey hair, stout */
const BOSS = who(901, { jacket: "#5a6070", pants: "#4a5060", boots: "#2a2430", hat: "hair", hair: "#a8a4a0", build: "stout", buttons: "#c9ccd6", skin: SKINS[2] } as Outfit, "boss");
/** the test team: blue work jackets */
const TEAM: Who[] = Array.from({ length: 3 }, (_, v) => who(1100 + v, { jacket: ["#3a5a9a", "#4a6aa8", "#34508a"][v], pants: "#3a3e4a", boots: "#2a2430", hat: "hair",
  hair: ["#2b2730", "#1d1b22", "#5a3b2a"][v], specs: v === 1, skin: SKINS[v % 3] } as Outfit, `team${v}`));
/** the resident by the tunnel mouth: grey hair, a plum jacket over a pink dress */
const GRAN = who(902, { jacket: "#8a4a6a", pants: "#c88aa8", boots: "#5a3b2a", hat: "hair", hair: "#d0ccc4", dress: "#d89ab4", skin: SKINS[0] } as Outfit, "gran");
/** villagers */
const FOLK: Who[] = Array.from({ length: 6 }, (_, v) => who(1200 + v, { jacket: ["#3a5a8a", "#c25a7a", "#4a8a5a", "#d9a441", "#8a3a3a", "#5a8fc2"][v], pants: ["#3b3f52", "#2a2f45"][v % 2], boots: "#5a3b2a",
  hat: v === 3 ? "cap" : "hair", cap: "#e2453c", hair: ["#2b2730", "#1d1b22", "#5a3b2a"][v % 3], dress: v % 2 ? ["#f2c8d4", "#c8e0f2", "#f4e0b0"][v % 3] : undefined, build: v >= 4 ? "kid" : "adult", skin: SKINS[(v + 1) % 4] } as Outfit, `folk${v}`));

// ---------------- moments ----------------
const sparkAt = (out: Stage, f: number, f0: number, at: V3, size = 0.35) => {
  const u = (f - f0) / 14;
  if (u < 0 || u >= 1) return;
  const pop = q(Math.sin(Math.PI * u), 12);
  fxAt(out, `spk${pop}`, 200, 200, (p) => sparkle(p, 100, 100, 70 * pop + 2, "#fff3b0"), at, size);
};
/** a pop-in icon floating in front of the lens (d metres ahead), from f0 to f1 */
const lensPop = (out: Stage, cam: CamInfo, f: number, f0: number, f1: number, key: string, draw: (pop: number) => (p: Pen) => void, d: number, r: number, u: number, size: number) => {
  if (f < f0 - 1 || f > f1) return;
  const pop = q(easeO((f - f0) / 7) * (1 - easeO((f - f1 + 6) / 6)), 16);
  if (pop < 0.02) return;
  fxAt(out, `${key}${pop}`, 400, 400, draw(pop), lensAt(cam, d, r, u), size);
};
/** a thought bubble over someone, popping in at f0 */
const bubble = (out: Stage, cam: CamInfo, f: number, f0: number, at: V3, kind: string, t: number, size = 1.0, f1 = 99999) => {
  if (f < f0 - 3 || f > f1) return;
  const pop = q(easeO((f - f0 + 3) / 7), 16);
  fxAt(out, `bub${kind}${pop}|${q(t % 2, 12)}`, 500, 420, (p) => fxBubble(p, pop, kind, t % 2), off(cam, at, 0.55, 2.3, 0.3), size * 1.2, size);
};
/** the train bursting out of the tunnel mouth: a burst of light and a puff of dust from the portal */
const portalBoom = (out: Stage, f: number, f0: number, size = 11) => {
  burst(out, f, f0, 14, [3, D0 + 5.5, 0], size, "#fff3b0");
  const u = (f - f0) / 26;
  if (u >= 0 && u < 1) { const b = q(u, 26); fxAt(out, `dust${b}`, 300, 300, (p) => fxPuff(p, b, "232,224,210"), [5 + 6 * u, D0 + 3 + 2 * u, 2], 9 + 8 * u, 9 + 8 * u, { soft: true }); }
};
/** speed lines streaming past the side of the moving train */
const speedLines = (out: Stage, t: number, nose: number, k: number) => {
  for (let i = 0; i < 4; i++) { const x = nose - 6 - i * 17; fxAt(out, `wind|${q((t * 1.7 + i * 0.29) % 1, 24)}|${q(k, 4)}`, 600, 300, (p) => fxWind(p, (t * 1.7 + i * 0.29) % 1, k), [x, BODY_Y + 1.2 + (i % 2) * 1.1, 2.4], 9, 4.5, { soft: true }); }
};
/** the kingfisher as a small card at `at`, pose 0 perched, 1 diving, 2 flying */
const bird = (out: Stage, at: V3, pose: number, t: number, size = 0.42, mirror = false) =>
  fxAt(out, `kf${pose}|${pose === 2 ? q(t % 1, 24) : 0}|${mirror ? 1 : 0}`, 400, 400, (p) => { if (mirror) { p.g.translate(400, 0); p.g.scale(-1, 1); } fxKingfisher(p, pose, t); }, at, size);
const owlAt = (out: Stage, at: V3, pose: number, t: number, size = 0.6, pop = 1) =>
  fxAt(out, `owl${pose}|${pose === 2 ? q(t % 1, 24) : 0}|${q(pop, 12)}`, 400, 400, (p) => { p.g.translate(200, 200); p.g.scale(pop, pop); p.g.translate(-200, -200); fxOwl(p, pose, t); }, at, size);

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "hook": {
      const at = Tn([31.6, 0, 17.4]);
      man(out, cam, GRAN, at, t, f >= W.from - 2 ? "pained" : f >= W.boom - 2 ? "shock" : "smile_closed", { look: -1, wave: f >= W.boom - 2 && f < W.from ? 0.9 : undefined }, [W.boom, W.from], 1.6);
      portalBoom(out, f, W.boom - 2);
      lensPop(out, cam, f, W.boom - 1, 106, "bang", (pop) => (p) => fxBang(p, pop), 5, -0.7, 1.0, 1.1);
      break;
    }
    case "valley": {
      const n = posesAt(2, f).nose;
      speedLines(out, t, n, f >= W.faster - 2 ? 1 : 0.6);
      break;
    }
    case "bang": {
      portalBoom(out, f, W.bang - 2, 13);
      [[26.0, 15.6], [28.6, 15.0], [24.2, 17.6]].forEach(([x, z], k) => {
        const on = f >= W.bang - 2 + k;
        man(out, cam, k === 1 ? GRAN : FOLK[k], Tn([x, 0, z]), t, on ? (f >= W.bag - 2 ? "pained" : "shock") : "smile_closed", { look: -1, wave: on && f < W.giant ? 0.9 : undefined }, [W.bang, W.bag], 1.6);
      });
      lensPop(out, cam, f, W.giant - 2, 334, "bag", (pop) => (p) => fxBag(p, pop, q(clamp01((f - W.giant) / (W.bag - W.giant + 4)), 20)), 4, 0.55, 0.9, 1.0);
      break;
    }
    case "office": {
      const at = Rm([-0.9, 0, -1.3]);
      man(out, cam, NAK, at, t, f >= W.nakatsu - 2 ? "nervous" : f >= W.engineer - 2 ? "smile" : "neutral", { look: 1 }, [W.engineer, W.nakatsu], 1.6);
      man(out, cam, BOSS, Rm([0.6, 0, -0.8]), t, f >= W.nakatsu - 2 ? "grin" : "stern", { look: -1, prop: f >= W.job - 2 ? "paper" : null }, [W.job, W.nakatsu], 1.6);
      bubble(out, cam, f, W.job + 6, Rm([0.6, 0, -0.8]), "train", t, 0.6);
      break;
    }
    case "brief": {
      const at = Rm([-0.9, 0, -1.3]);
      man(out, cam, NAK, at, t, f >= W.without - 2 ? "shock" : "nervous", { look: 1, prop: "paper" }, [W.without], 1.2);
      lensPop(out, cam, f, W.quieter - 2, W.without - 4, "quiet", (pop) => (p) => fxQuiet(p, pop), 3, 0.42, 0.6, 0.55);
      lensPop(out, cam, f, W.slowing - 2, 480, "fwd", (pop) => (p) => fxFwd(p, pop), 3, 0.4, 0.62, 0.62);
      break;
    }
    case "birder": {
      const at = Rv([0.8, 0, 8.6]);
      man(out, cam, NAK_BIRD, at, t, f >= W.birdwatcher - 2 ? "grin" : "smile", { look: -1 }, [W.birdwatcher], 1.6);
      bird(out, PERCH, 0, t, 0.42);
      lensPop(out, cam, f, W.serious - 2, 530, "binoc", (pop) => (p) => fxBinoc(p, pop), 3.2, 0.35, 0.62, 0.55);
      break;
    }
    case "syringecard": { const u = q(clamp01((f - W.racing) / (W.syringe + 10 - W.racing)), 40); card(out, `syr${u}|${q(t % 20, 30)}`, (p) => fxSyringeCard(p, u, t % 20), f, 528); break; }
    case "squeezecard": { const u = q(clamp01((f - W.blunt) / (W.tighter2 + 6 - W.blunt)), 40); card(out, `sqz${u}|${q(t % 20, 30)}`, (p) => fxSqueezeCard(p, u, t % 20), f, 622); break; }
    case "boomcard": { const u = q(clamp01((f - W.squeezed) / (W.boom2 - 2 - W.squeezed)) * 0.66 + (f >= W.boom2 - 2 ? 0.34 * clamp01((f - W.boom2 + 2) / 10) : 0), 50); card(out, `boom${u}|${q(t % 20, 30)}`, (p) => fxBoomCard(p, u, t % 20), f, 722); break; }
    case "speedcard": { const u = q(clamp01((f - W.faster3 + 4) / 40), 40); card(out, `spd${u}|${q(t % 20, 30)}`, (p) => fxSpeedCard(p, u, t % 20), f, 822); break; }
    case "luckily": {
      const at = Rv([0.6, 0, 8.4]);
      man(out, cam, NAK_BIRD, at, t, f >= W.knew - 2 ? "grin" : "smile", { look: -1, wave: f >= W.creature - 2 && f < W.day ? 0.6 : undefined }, [W.knew], 1.6);
      bird(out, PERCH, 0, t, 0.42);
      sparkAt(out, f, W.kingfisher - 2, [PERCH[0] - 0.3, PERCH[1] + 0.3, PERCH[2] + 0.2], 0.3);
      break;
    }
    case "dive": {
      const u = diveAt(f);
      if (u <= 0) bird(out, PERCH, 0, t, 0.42);
      else if (u < 1) {
        const e = u * u, at: V3 = [PERCH[0] + (DIVE_TO[0] - PERCH[0]) * u, PERCH[1] + (DIVE_TO[1] + 0.15 - PERCH[1]) * e, PERCH[2] + (DIVE_TO[2] - PERCH[2]) * u];
        bird(out, at, 1, t, 0.46);
      }
      // barely a splash: one thin ring on the water
      const r = (f - W.splash + 2) / 30;
      if (r >= 0 && r < 1) { const b = q(r, 30); fxAt(out, `ring${b}`, 600, 600, (p) => fxRingS(p, b), [DIVE_TO[0], DIVE_TO[1] + 0.012, DIVE_TO[2]], 0.9, 0.9, { flat: true, soft: true }); }
      sparkAt(out, f, W.barely - 2, [DIVE_TO[0], DIVE_TO[1] + 0.25, DIVE_TO[2]], 0.22);
      break;
    }
    case "beakcard": { const u = q(clamp01((f - W.beak + 6) / (W.parts + 10 - W.beak)), 40); card(out, `beak${u}|${q(t % 20, 30)}`, (p) => fxBeakCard(p, u, t % 20), f, 1100); break; }
    case "lab": {
      man(out, cam, TEAM[0], Rm([-2.5, 0, -1.9]), t, f >= W.bullets - 2 ? "grin" : "neutral", { look: 1 }, [W.bullets], 1.6);
      man(out, cam, TEAM[1], Rm([-1.1, 0, -2.0]), t, f >= W.pipes - 2 ? "shock" : "smile", { look: -1 }, [W.pipes], 1.6);
      man(out, cam, NAK, Rm([1.0, 0, -1.3]), t, f >= W.water3 - 2 ? "laugh" : f >= W.dropped - 2 ? "grin" : "smile", { look: 1 }, [W.dropped, W.water3], 1.6);
      lensPop(out, cam, f, W.bullets - 2, W.dropped - 6, "bullet", (pop) => (p) => fxBullet(p, pop), 3.2, -0.4, 0.62, 0.55);
      lensPop(out, cam, f, W.model - 2, 1258, "drop", (pop) => (p) => fxDrop(p, pop, q(clamp01((f - W.model) / 24), 20)), 3.2, -0.42, 0.62, 0.6);
      break;
    }
    case "matchcard": { const u = q(clamp01((f - W.winning) / (W.beak2 + 4 - W.winning)), 40); card(out, `match${u}|${q(t % 20, 30)}`, (p) => fxMatchCard(p, u, t % 20), f, 1258); break; }
    case "newtrain": {
      const n = posesAt(16, f).nose;
      speedLines(out, t, n, 0.5);
      [[n - 30, 8.0, 0], [n - 24, 8.4, 4], [n - 40, 8.2, 5]].forEach(([x, z, k], i) =>
        man(out, cam, FOLK[k], [x, D0, z], t, f >= W.new - 2 + i * 2 ? (i % 2 ? "laugh" : "grin") : "smile", { look: -1, wave: f >= W.new - 2 + i * 2 ? 0.9 : undefined }, [W.new], 1.8));
      sparkAt(out, f, W.pointed - 2, [n - 1, BODY_Y + 1.7, 1.8], 0.6);
      break;
    }
    case "quiet": {
      const at = Tn([28.0, 0, 16.4]);
      man(out, cam, GRAN, at, t, f >= W.faster4 - 2 ? "laugh" : f >= W.thirty - 2 ? "smile" : "smile_closed", { look: -1 }, [W.thirty, W.faster4], 1.6);
      lensPop(out, cam, f, W.thirty - 2, W.thirteen - 4, "down", (pop) => (p) => fxDown(p, pop), 3.2, 0.42, 0.62, 0.55);
      lensPop(out, cam, f, W.thirteen - 2, W.and - 4, "down", (pop) => (p) => fxDown(p, pop), 3.2, 0.42, 0.62, 0.55);
      lensPop(out, cam, f, W.faster4 - 2, 1562, "fwd", (pop) => (p) => fxFwd(p, pop), 3.2, 0.4, 0.62, 0.62);
      break;
    }
    case "firstbird": {
      man(out, cam, BOSS, Rm([0.6, 0, -0.8]), t, f >= W.first - 2 ? "shock" : "grin", { look: -1 }, [W.first], 1.6);
      const at = Rm([-0.8, 0, -1.1]);
      man(out, cam, NAK, at, t, f >= W.bird2 - 2 ? "grin" : f >= W.wasnt - 2 ? "nervous" : "smile", { look: 1 }, [W.wasnt, W.bird2], 1.6);
      bubble(out, cam, f, W.first, at, "owl", t, 0.6);
      break;
    }
    case "owl": {
      const px = posesAt(19, f).nose - PANTO_BACK, top = BODY_Y + BODY_H;
      const pop = q(easeO((f - W.owls + 4) / 8), 12);
      if (pop > 0.02) owlAt(out, [px + 1.2, top + 0.55, 0.9], 0, t, 1.0, pop);
      sparkAt(out, f, W.feathers - 2, [px + 0.3, top + 1.3, 0.6], 0.5);
      sparkAt(out, f, W.quieter2 - 2, [px + 0.2, top + 1.25, -0.4], 0.5);
      break;
    }
    case "ending": {
      const at = En([-0.6, 0, 0.6]);
      man(out, cam, NAK_BIRD, at, t, f >= W.fly - 2 ? "laugh" : f >= W.part2 - 2 ? "grin" : "smile", { look: -1, wave: f >= W.fly - 2 ? 0.8 : undefined }, [W.part2, W.fly], 1.6);
      const up = clamp01((f - W.fly + 2) / 40), fl = up > 0;
      bird(out, En([-2.0 - 1.5 * up, 1.27 + 2.2 * up, -2.6 - up]), fl ? 2 : 0, t, 0.42);
      owlAt(out, En([-3.4 - 2.0 * up, 1.42 + 2.6 * up, -2.6 - up]), fl ? 2 : 0, t, 0.7);
      sparkAt(out, f, W.kingfisher2 - 2, En([-2.0, 1.7, -2.5]), 0.35);
      sparkAt(out, f, W.owl - 2, En([-3.4, 1.9, -2.5]), 0.35);
      break;
    }
  }
  return out;
};
/** a thin water ring, white then pale (600 x 600), t 0..1: barely a ripple */
const fxRingS = (p: Pen, t: number) => {
  const g = p.g;
  g.beginPath(); g.ellipse(300, 300, 40 + 200 * t, 40 + 200 * t, 0, 0, Math.PI * 2);
  g.strokeStyle = "#f6fcff"; g.lineWidth = 10 * (1 - t) + 2; g.stroke();
};
export { FPS };
void after; void bodySide; void fxBurst; void CARD_AT; void cheerWave; void gyAt; void smooth01; void D0; void fxCross; void fxCheck; void blank; void Rv; void En;
