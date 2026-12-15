// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { fxSay, fxDrop, fxMedal, fxPlan, fxNeighbours } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, ROCK_Y, TOWER_H, towerR, swayAt, shipAt, seaAt, Rk, Ok, Yd, Qy, Ho, Bc, St, Py } from "./story";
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
/** Smeaton: an engineer in a tricorn and a long teal coat with brass buttons */
const SMET = who(900, { jacket: "#2f7f86", pants: "#d8cfb8", boots: "#2b2730", hat: "tricorn", hatCol: "#3a3040", hair: "#e6e2d8", buttons: "#e8c860", skin: SKINS[0] } as Outfit, "smet");
/** the stonemasons and labourers */
const MASON: Who[] = Array.from({ length: 5 }, (_, v) => who(1000 + v, { jacket: ["#c8743a", "#5f8a4a", "#b8503e", "#d0a040", "#4f7a9a"][v], pants: ["#5a4a42", "#6a6258"][v % 2], boots: "#2b2730", hat: v % 2 ? "hair" : "cap", cap: ["#8a6a4a", "#6a7a5a", "#a08a5a"][v % 3], hair: ["#5a3b2a", "#b5602e", "#2a2226", "#8a5a3a", "#3a2a24"][v],
  fringe: 0.26, moustache: v === 2 ? "#2a2226" : undefined, buttons: "#f4ecd8", skin: SKINS[v % 4], build: v === 3 ? "stout" : "adult" } as Outfit, `mason${v}`));
/** the navy: an officer in a tricorn and two sailors */
const OFF = who(910, { jacket: "#26386e", pants: "#f1ede4", boots: "#2b2730", hat: "tricorn", hatCol: "#20284a", hair: "#e6e2d8", buttons: "#ffd24a", sash: "#c0353a", sword: true, skin: SKINS[1], build: "stout" } as Outfit, "off");
const TAR: Who[] = [0, 1].map((v) => who(911 + v, { jacket: ["#d8453c", "#3f6fb5"][v], pants: "#f1ede4", boots: "#2b2730", hat: "brim", hatCol: "#2f3448", hair: "#5a3b2a", buttons: "#ffffff", moustache: v ? undefined : "#5a3b2a", skin: SKINS[v * 3] } as Outfit, `tar${v}`));
/** the ship's captain, the lighthouse keepers */
const CAP = who(920, { jacket: "#7a3a4a", pants: "#d8cfb8", boots: "#2b2730", hat: "tricorn", hatCol: "#2b2730", hair: "#8a5a3a", buttons: "#ffd24a", skin: SKINS[1] } as Outfit, "cap");
const KEEP: Who[] = [0, 1].map((v) => who(921 + v, { jacket: ["#3f5a8a", "#8a4a3a"][v], pants: "#3b3f52", boots: "#2b2730", hat: "cap", cap: ["#26386e", "#4a4a5a"][v], hair: "#8a8478", buttons: "#ffd24a", moustache: v ? "#6a4a34" : "#d8d4cc", skin: SKINS[v] } as Outfit, `keep${v}`));
/** children: one with the toy blocks, one with the jigsaw */
const KIDB = who(930, { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", fringe: 0.27, hair: "#4a3224", buttons: "#fff3d8", skin: SKINS[3], build: "kid" } as Outfit, "kidb");
const KIDJ = who(931, { jacket: "#5a9a6a", pants: "#4a4a5a", boots: "#2b2730", hat: "hair", fringe: 0.27, hair: "#b5602e", buttons: "#f4f1ea", skin: SKINS[0], build: "kid" } as Outfit, "kidj");
/** Victorians on the Hoe, 1884 */
const VIC: Who[] = Array.from({ length: 6 }, (_, v) => who(1100 + v, { jacket: ["#4a5a8a", "#a8503e", "#4f7a54", "#8a5a8a", "#3a4660", "#c08a3a"][v], pants: "#3b3f52", boots: "#2b2730", hat: v % 2 ? "bonnet" : "tophat", hatCol: v % 2 ? ["#f0d0a0", "#d88a9a", "#a8c8d8"][v % 3] : "#2f2c3a", hair: ["#5a3b2a", "#a8683a"][v % 2],
  dress: v % 2 ? ["#c25a7a", "#d9a441", "#5a8fc2"][(v - 1) / 2] : undefined, moustache: v === 2 ? "#5a3b2a" : undefined, skin: SKINS[v % 4] } as Outfit, `vic${v}`));

// ---------------- moments ----------------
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
const stand = (out: Stage, cam: CamInfo, w: Who, at: V3, t: number, expr: Expr, more: Partial<FrontOpts> = {}, swaps: number[] = [], near = 1.0, scale = 1) =>
  add(out, cam, w, at, { mode: "stand", expr, blink: lidAt(t, w.i, swaps.map((s) => s / FPS)), look: 0, ...more }, { near, scale });
/** people on the rock and the tower are drawn smaller: the tower is our 22 m lighthouse at about 0.6 of its size */
const SM = 0.62;
const small = (out: Stage, cam: CamInfo, w: Who, at: V3, t: number, expr: Expr, more: Partial<FrontOpts> = {}, swaps: number[] = [], noBlob = false) =>
  add(out, cam, w, at, { mode: "stand", expr, blink: lidAt(t, w.i, swaps.map((s) => s / FPS)), look: 0, ...more }, { near: 1, scale: SM, noBlob });
/** the keeper on his doorstep, halfway up the bottom half */
const DOOR: V3 = [0, ROCK_Y + 3.28, towerR(3.3) + 0.22];
/** the gallery rail at the top */
const gallery = (x: number): V3 => [x, ROCK_Y + TOWER_H + 0.18, 1.95];
const tiltAt = (p: V3, a: number): V3 => [p[0] - Math.sin(a) * (p[1] - ROCK_Y), p[1], p[2]];

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "hook": {
      small(out, cam, KEEP[1], gallery(0.3), t, "smile", { wave: q(0.5 * Math.sin(f * 0.4), 12) }, [], true);
      small(out, cam, KEEP[0], DOOR, t, f >= W.gave - 2 ? "shock" : f >= W.rock - 2 ? "nervous" : "grin", { look: f >= W.rock ? 1 : 0 }, [W.rock, W.gave], true);
      break;
    }
    case "reef": case "wreck": {
      const p = shipAt(f), hit = f >= W.smashing, y = 0.35 + 0.5 * seaAt(p.x, p.z, f, s.chop!) + (hit ? 0.7 * easeO((f - W.smashing) / 10) : 0);
      const at = (dx: number, dz: number): V3 => [p.x + dx, y + 1.5 + dx * Math.sin(p.pitch), p.z + dz];
      small(out, cam, CAP, at(2.5, 0.5), t, hit ? "shock" : f >= W.ships - 2 ? "nervous" : "smile", { look: 1, tilt: hit ? shake(f, W.smashing, 999, 5) : 0, wave: hit ? q(Math.sin(f * 0.9), 12) : undefined }, [W.ships, W.smashing], true);
      small(out, cam, TAR[0], at(-0.6, 0.7), t, hit ? "shock" : "whistle", { look: 1, tilt: hit ? shake(f + 4, 0, 999, 5) : 0 }, [W.smashing], true);
      break;
    }
    case "study": case "ask": {
      const at = St([0, 0, -1.0]), ask = s.crowd === "ask";
      stand(out, cam, SMET, at, t, ask ? (f >= W.over - 2 ? "grin" : f >= W.never - 2 ? "stern" : "neutral") : f >= W.smeaton - 2 ? "smile" : f >= W.engineer - 2 ? "grin" : "neutral",
        { look: ask ? 1 : 0, wave: !ask && f >= W.john - 4 ? q(0.5 * Math.sin(f * 0.5), 12) : ask && f >= W.over - 4 ? 0.8 : undefined, headTilt: ask ? q(3 * Math.sin(f * 0.12), 3) : 0 }, [W.engineer, W.smeaton, W.never, W.over]);
      if (ask) sayAt(out, cam, f, W.what - 4, 574, "storm", at, t, 0.66, 0.24, 2.14);
      break;
    }
    case "oak": stand(out, cam, SMET, Ok([1.6, 0, 11.5]), t, f >= W.tree - 2 ? "grin" : "shock", { look: -1, tilt: q(-7 + 2 * Math.sin(f * 0.6), 3), wave: f >= W.oak - 2 ? 0.7 : undefined }, [W.tree], 1); break;
    case "trunk": {
      const at = Ok([0.0, 0, 10.5]);
      stand(out, cam, SMET, at, t, f >= W.wide - 2 ? "grin" : f >= W.tower - 2 ? "laugh" : "smile", { look: 1 }, [W.tower, W.wide]);
      fxAt(out, "plan", 400, 500, (p) => fxPlan(p), toCam(cam, [at[0], at[1] + 0.84, at[2]], 0.16), 0.62, 0.78, { rot: q(0.03 * Math.sin(t * 3), 60) });
      break;
    }
    case "yard": {
      const on = f >= W.jigsaw - 4;
      stand(out, cam, MASON[0], Yd([-1.12, 0, -0.5]), t, f >= W.pieces - 2 ? "laugh" : on ? "grin" : "stern", { look: 1, wave: on ? 0.2 : undefined }, [W.jigsaw, W.pieces]);
      stand(out, cam, MASON[3], Yd([1.18, 0, -0.5]), t, f >= W.pieces - 2 ? "grin" : "neutral", { look: -1, wave: on ? 0.2 : undefined }, [W.pieces]);
      stand(out, cam, SMET, Yd([0.06, 0.28, -1.3]), t, f >= W.jigsaw - 2 ? "grin" : "smile", { look: 0 }, [W.jigsaw]);
      break;
    }
    case "lock": {
      small(out, cam, MASON[1], Rk([-3.2, ROCK_Y, 3.1]), t, f >= W.locked - 2 ? "laugh" : "neutral", { look: 1 }, [W.locked]);
      small(out, cam, MASON[2], Rk([3.1, ROCK_Y, 3.3]), t, f >= W.into - 2 ? "grin" : "smile", { look: -1, wave: f >= W.locked - 2 ? q(0.5 * Math.sin(f * 0.5), 12) : undefined }, [W.into]);
      small(out, cam, SMET, Rk([0.1, ROCK_Y, 4.6]), t, f >= W.rock2 - 2 ? "grin" : "smile", { look: 0 }, [W.rock2]);
      break;
    }
    case "navy": { // two sailors walk off with a mason under their arms
      const go = smooth01((f - W.kidnapping + 4) / 40), x = 0.0 - 0.45 * go, up = 0.16 * smooth01((f - W.kidnapping + 4) / 8), st = go > 0 && go < 1 ? q(Math.abs(Math.sin(f * 0.4)) * 0.06, 60) : 0;
      stand(out, cam, MASON[0], Qy([x, up + st, 0]), t, f >= W.kidnapping - 2 ? "shock" : "whistle", { look: f >= W.kidnapping ? 1 : 0, tilt: go > 0 ? shake(f, W.kidnapping - 2, 999, 6) : 0, wave: f >= W.kidnapping ? q(Math.sin(f * 0.8), 12) : undefined }, [W.kidnapping]);
      const near = smooth01((f - W.navy + 6) / 16);
      stand(out, cam, TAR[0], Qy([x - 0.62 - 1.6 * (1 - near), st, -0.12]), t, f >= W.workers - 2 ? "laugh" : "grin", { look: 1, wave: near > 0.9 ? 0.2 : undefined }, [W.workers]);
      stand(out, cam, TAR[1], Qy([x + 0.62 + 1.6 * (1 - near), st, -0.12]), t, f >= W.sailors - 2 ? "laugh" : "grin", { look: -1, wave: near > 0.9 ? 0.2 : undefined }, [W.sailors]);
      stand(out, cam, OFF, Qy([1.2, 0, -1.2]), t, f >= W.sailors - 2 ? "grin" : "stern", { look: -1, wave: f >= W.navy && f < W.kidnapping + 20 ? 0.8 : undefined }, [W.sailors]);
      break;
    }
    case "medal": {
      const sh = f >= W.medal - 4;
      stand(out, cam, MASON[0], Qy([-0.45, 0, 0]), t, f >= W.please - 2 ? "laugh" : sh ? "grin" : "nervous", { look: sh ? 0 : 1, wave: sh ? 0.75 : undefined }, [W.medal, W.please]);
      { const g = q(easeO((f - W.medal + 4) / 7), 16); if (f >= W.medal - 4) fxAt(out, `medalH${g}`, 400, 400, (p) => fxMedal(p, g), toCam(cam, Qy([-0.09, 1.23 + q(0.02 * Math.sin(f * 0.3), 100), 0]), -0.12), 0.56); }
      stand(out, cam, OFF, Qy([0.78, 0, -0.75]), t, f >= W.take - 2 ? "pained" : f >= W.medal - 2 ? "shock" : "grin", { look: -1 }, [W.medal, W.take]);
      stand(out, cam, TAR[1], Qy([1.55, 0, -1.5]), t, f >= W.please - 2 ? "pained" : "neutral", { look: -1 }, [W.please]);
      break;
    }
    case "stood": {
      const wet = f >= 1057;
      small(out, cam, KEEP[0], gallery(-0.5), t, f >= W.century - 2 ? "laugh" : wet ? "grin" : "smile", { wave: wet ? q(0.6 * Math.sin(f * 0.45), 12) : undefined }, [1057, W.century], true);
      small(out, cam, KEEP[1], gallery(0.6), t, wet ? "laugh" : "smile", {}, [1057], true);
      break;
    }
    case "didnt": small(out, cam, KEEP[0], DOOR, t, f >= W.didnt - 2 ? "shock" : "nervous", { look: 1 }, [W.didnt], true); break;
    case "stack": {
      const hit = f >= W.push + 2;
      stand(out, cam, KIDB, Bc([1.3, 0, -0.4]), t, f >= W.one - 2 ? "pained" : hit ? "shock" : f >= W.wave - 2 ? "nervous" : "grin", { look: -1, wave: f < W.up + 12 ? q(0.4 * Math.sin(f * 0.6), 12) : undefined }, [W.wave, W.push + 2, W.one]);
      break;
    }
    case "jigsaw": {
      const tug = f >= W.pulling - 2 ? Math.sin((f - W.pulling) * 0.42) : 0;
      stand(out, cam, KIDJ, Py([1.02, 0, -0.1]), t, f >= W.pulling - 2 ? "pained" : "smile", { look: -1, tilt: q(5 * Math.max(0, tug), 3), wave: f >= W.pulling - 4 ? 0.75 : undefined }, [W.pulling]);
      lensPop(out, cam, f, W.jigsaw2 - 2, 1362, "dropJ", (pop) => (p) => { p.g.save(); p.g.translate(100, 70); fxDrop(p, pop); p.g.restore(); }, 2.2, 0.42, 0.36, 0.2);
      break;
    }
    case "neighbours": { const u = q((f - 1363) / 30, 30), pull = f >= W.cant - 2 && f < W.on + 4 ? 1 : 0.35, hold = q(easeO((f - W.neighbours + 2) / 12), 20); card(out, `neigh${u}`, (p) => fxNeighbours(p, u, pull, hold), f, 1358); break; }
    case "course": break;
    case "wore": small(out, cam, KEEP[0], DOOR, t, f >= W.wore - 2 ? "nervous" : "grin", { look: f >= W.wore ? -1 : 0 }, [W.wore], true); break;
    case "shake": {
      const a = swayAt(f), on = f >= W.wave2 - 2;
      small(out, cam, KEEP[0], tiltAt(gallery(-0.55), a), t, on ? "shock" : "nervous", { tilt: on ? shake(f, 0, 9999, 6) : 0, wave: on ? q(Math.sin(f * 0.9), 12) : undefined }, [W.wave2], true);
      small(out, cam, KEEP[1], tiltAt(gallery(0.6), a), t, on ? "dazed" : "neutral", { tilt: on ? shake(f + 5, 0, 9999, 6) : 0 }, [W.wave2], true);
      break;
    }
    case "built": break;
    case "hoe": {
      const dn = f >= W.land - 2;
      ([[-3.7, 5.6], [3.5, 5.8], [-2.5, 7.6], [2.2, 8.0], [1.2, 6.6], [-1.3, 8.6]] as const).forEach(([x, z], v) => stand(out, cam, VIC[v], Ho([x, 0, z]), t, dn ? (v % 3 ? "laugh" : "grin") : "smile", { look: x < 0 ? 1 : -1, headTilt: dn ? 0 : x < 0 ? -9 : 9, wave: dn && v % 2 === 0 ? q(0.6 * Math.sin(f * 0.5 + v), 12) : undefined }, [W.land]));
      break;
    }
    case "stump": { // two men heave on the ropes, then give up
      const up = f >= W.gave2 - 2, hv = up ? 0 : q(9 * Math.max(0, Math.sin(f * 0.35)), 2);
      add(out, cam, MASON[4], Rk([-2.8, ROCK_Y, 4.0]), { mode: "stand", expr: up ? "dazed" : f >= W.apart2 - 2 ? "pained" : "stern", blink: lidAt(t, MASON[4].i, [W.apart2 / FPS, W.gave2 / FPS]), look: up ? 0 : 1, tilt: -hv, wave: up ? undefined : 0.1 }, { near: 1, scale: 0.85 });
      add(out, cam, MASON[3], Rk([2.8, ROCK_Y, 4.0]), { mode: "stand", expr: up ? "dazed" : "pained", blink: lidAt(t, MASON[3].i, [W.gave2 / FPS]), look: up ? 0 : -1, tilt: hv, wave: up ? undefined : 0.1 }, { near: 1, scale: 0.85 });
      break;
    }
    case "ending": break;
  }
  return out;
};
export { FPS };
void after; void gyAt; void D0; void burst; void walker; void KEEP;
void man;
