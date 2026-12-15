// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxSay, fxArm, fxReach, fxDriver, fxSnore, fxCoin, fxPurse, fxPin, fxSpark, fxDrop, fxTelegram, fxList, fxBottle, fxHide, fxBrake, fxHeat, fxJam, fxJacket } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, VILL, Crowd, carAt, carPt, bobAt, Yd, Vl, Sh, Hm, Rd } from "./story";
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
  // the drawing is 900 x 1400; the paper runs on past it on every side, so the card fills the whole frame
  fxAt(out, `${key}|${pop}`, 1240, 2200, (p) => { p.g.save(); p.g.translate(170, 400); draw(p); p.g.restore(); }, CARD_AT, 3.17 * pop + 0.01, 5.62 * pop + 0.01);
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
/** Bertha: a raspberry travelling dress, a straw hat with a dark band, red-brown hair */
const BER = who(900, { jacket: "#c23f6c", pants: "#8a2f52", boots: "#3a2430", hat: "brim", hatCol: "#f0d79a", hair: "#8a4426", buttons: "#ffe9a8", dress: "#c23f6c", skin: SKINS[0] } as Outfit, "ber");
/** Karl: a big dark moustache, a blue work jacket; asleep he wears a pale nightshirt */
const KARL = who(901, { jacket: "#3f6f9a", pants: "#4a4450", boots: "#2b2730", hat: "hair", hair: "#3a2a26", fringe: 0.24, moustache: "#3a2a26", buttons: "#e8c860", skin: SKINS[0] } as Outfit, "karl");
const KSLEEP = who(902, { jacket: "#e6ecf4", pants: "#e6ecf4", boots: "#e6ecf4", hat: "hair", fringe: 0.24, hair: "#3a2a26", moustache: "#3a2a26", buttons: "#a8b8cc", skin: SKINS[0] } as Outfit, "ksleep");
/** the sons: Eugen, the elder, in a cap; Richard with fair hair */
const EUG = who(910, { jacket: "#e8943a", pants: "#4f5f8a", boots: "#2b2730", hat: "cap", cap: "#5a6a9a", hair: "#5a3b2a", buttons: "#fff3d8", skin: SKINS[0], build: "kid" } as Outfit, "eug");
const RIC = who(911, { jacket: "#4f9a6a", pants: "#6a5040", boots: "#2b2730", hat: "hair", fringe: 0.27, hair: "#d8a04a", buttons: "#fff3d8", skin: SKINS[0], build: "kid" } as Outfit, "ric");
/** the people on the way */
const SHOE = who(920, { jacket: "#8a5a3a", pants: "#4a4450", boots: "#2b2730", hat: "cap", cap: "#6a5a4a", hair: "#8a8478", beard: "#b4aea4", buttons: "#f4ecd8", skin: SKINS[1], build: "stout" } as Outfit, "shoe");
const PHAR = who(921, { jacket: "#f4f1ea", pants: "#4a4a5a", boots: "#2b2730", hat: "hair", fringe: 0.2, hair: "#6a5a50", moustache: "#6a5a50", specs: true, buttons: "#5f9a7a", skin: SKINS[1] } as Outfit, "phar");
const FOLK: Who[] = Array.from({ length: 6 }, (_, v) => who(1100 + v, { jacket: ["#4a5a8a", "#a8503e", "#4f7a54", "#8a5a8a", "#6a5040", "#c08a3a"][v], pants: "#3b3f52", boots: "#2b2730", hat: v % 2 ? "bonnet" : v === 2 ? "brim" : "tophat", hatCol: v % 2 ? ["#f0d0a0", "#d88a9a", "#a8c8d8"][v % 3] : "#2f2c3a", hair: ["#5a3b2a", "#a8683a"][v % 2],
  dress: v % 2 ? ["#5a8fc2", "#d9a441", "#6aa07a"][(v - 1) / 2] : undefined, moustache: v === 2 ? "#5a3b2a" : undefined, skin: SKINS[v % 4] } as Outfit, `folk${v}`));
/** today: a boy running in a football shirt, the driver of the red car */
const RUN = who(930, { jacket: "#e2503c", pants: "#2f4f9a", boots: "#f4f1ea", hat: "hair", fringe: 0.27, hair: "#2a2226", skin: SKINS[3], build: "kid" } as Outfit, "runb");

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
const stand = (out: Stage, cam: CamInfo, w: Who, at: V3, t: number, expr: Expr, more: Partial<FrontOpts> = {}, swaps: number[] = [], near = 1.0, scale = 1, noBlob = false) =>
  add(out, cam, w, at, { mode: "stand", expr, blink: lidAt(t, w.i, swaps.map((s) => s / FPS)), look: 0, ...more }, { near, scale, noBlob });
/** someone in the car: the feet are hidden in the seat box; the card leans with the car on a hill */
const SEAT: Record<string, V3> = { ber: [0.4, 0.4, -0.02], eug: [-0.5, 0.66, 0.06], ric: [-0.04, 0.8, -0.3], karl: [0.4, 0.38, 0] };
const KID = 1.08;
const ride = (out: Stage, cam: CamInfo, crowd: Crowd, f: number, t: number, w: Who, expr: Expr, more: Partial<FrontOpts> = {}, swaps: number[] = []) =>
{
  add(out, cam, w, carPt(crowd, f, SEAT[w.okey]), { mode: "stand", expr, blink: lidAt(t, w.i, swaps.map((s) => s / FPS)), look: 1, ...more }, { near: 1, scale: w === EUG || w === RIC ? KID : 1, noBlob: true, roll: carAt(crowd, f).pitch });
  // the hand on the steering crank
  const sl = w === BER ? "#c23f6c" : w === KARL ? "#3f6f9a" : ""; if (sl) fxAt(out, "steer" + sl, 200, 200, (p) => fxArm(p, sl), carPt(crowd, f, [0.7, 1.4, 0.34]), 0.46, 0.46, { rot: q(carAt(crowd, f).pitch, 60) });
};
/** an arm from a shoulder to what it holds, drawn just in front of its owner */
const reach = (out: Stage, col: string, a: V3, b: V3) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.15;
  fxAt(out, "reach" + col, 300, 100, (p) => fxReach(p, col), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(a[2], b[2])], L, 0.135, { rot: q(Math.atan2(b[1] - a[1], b[0] - a[0]), 90) });
};
/** Karl asleep at his window, snoring */
const sleeping = (out: Stage, cam: CamInfo, f: number) => {
  const br = Math.sin(f * 0.11), at = Yd([0.95, 0.27 + 0.012 * br, -2.36]);
  add(out, cam, KSLEEP, at, { mode: "stand", expr: "smile_closed", blink: 1, look: 0, headTilt: q(-13 + 1.5 * br, 2) }, { near: 1, noBlob: true });
  const s = q(0.5 + 0.5 * Math.sin(f * 0.11 - 0.9), 16); fxAt(out, `snore${s}`, 200, 200, (p) => fxSnore(p, s), off(cam, at, 0.34, 1.34, 0.3), 0.6);
};

/** a small ring of sparkles flying apart */
const glint = (out: Stage, f: number, f0: number, dur: number, at: V3, size: number, col = "#fff3b0") => {
  const u = q((f - f0) / dur, 14); if (u < 0 || u >= 1) return;
  fxAt(out, `glint${u}|${col}`, 400, 400, (p) => { for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2 + 0.3, r = 60 + 110 * easeO(u); sparkle(p, 200 + r * Math.cos(a), 200 + r * Math.sin(a), 34 * (1 - u * u) + 3, col); } }, at, size * 1.15);
};

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t), C = s.crowd;
  LNAME = s.light;
  findSun(cam, SUN);
  const trio = (b: Expr, e: Expr, r: Expr, mb: Partial<FrontOpts> = {}, me: Partial<FrontOpts> = {}, mr: Partial<FrontOpts> = {}, sw: number[] = []) => {
    ride(out, cam, C, f, t, RIC, r, mr, sw); ride(out, cam, C, f, t, EUG, e, me, sw); ride(out, cam, C, f, t, BER, b, mb, sw);
  };
  const wv = (k = 0.5, a = 0.6, ph = 0) => q(a * Math.sin(f * k + ph), 12);
  const dropOver = (key: string, at: V3, f0: number, sz = 0.2) => { const pop = q(easeO((f - f0) / 7), 16); if (f >= f0) fxAt(out, `drop${key}${pop}`, 200, 260, (p) => fxDrop(p, pop), [at[0], at[1] + 0.02 * Math.sin(f * 0.3), at[2]], sz * 0.77, sz); };
  switch (C) {
    case "hook": trio("grin", "laugh", "grin", {}, { wave: wv(0.5) }, {}, []); break;
    case "sneak": { // she steers on tiptoe, the boys push, he sleeps on
      const p = carAt(C, f).p, ph = q(((f - 46) / 34) % 1, 24), sh = f >= W.didnt - 2 && f < W.husband + 6;
      sleeping(out, cam, f);
      add(out, cam, RIC, [p[0] - 1.62, p[1], p[2] - 0.25], { mode: "stroll", phase: ph, expr: "nervous", look: 1 }, { near: 1, scale: KID, side: { dx: 1, dz: 0, so: { mode: "push", pose: 1, phase: ph, stride: 0.35, expr: "nervous" } } });
      add(out, cam, EUG, [p[0] - 1.95, p[1], p[2] + 0.35], { mode: "stroll", phase: ph, expr: "grin", look: 1 }, { near: 1, scale: KID, side: { dx: 1, dz: 0, so: { mode: "push", pose: 1, phase: ph, stride: 0.35, expr: f >= W.husband - 2 ? "nervous" : "smile" } } });
      stand(out, cam, BER, [p[0] - 0.2, p[1] + 0.03 * Math.abs(Math.sin(f * 0.2)), p[2] - 0.85], t, f >= W.taking - 2 ? "grin" : f >= W.husband - 2 ? "nervous" : sh ? "whistle" : "smile", { look: f >= W.husband - 2 && f < W.taking - 2 ? 1 : 0, wave: sh ? 0.75 : undefined }, [W.didnt, W.husband, W.taking]);
      break;
    }
    case "proud": case "nobody": {
      const no = C === "nobody", x = Yd([1.3, 0, 0.95]);
      stand(out, cam, KARL, x, t, f >= W.wanted - 2 ? "pained" : no ? "nervous" : f >= W.built - 2 ? "laugh" : "grin", { look: no ? 1 : 0, wave: no ? undefined : f >= W.karl - 4 ? wv(0.45) : undefined, headTilt: f >= W.wanted ? 7 : 0 }, [W.built, W.nobody, W.wanted]);
      if (no) { // noses in the air, right past him
        walker(out, cam, FOLK[0], Yd([-0.35 + 0.034 * (f - 238), 0, 1.5]), 1, 0, 1.0, t, "stern"); walker(out, cam, FOLK[1], Yd([-1.0 + 0.034 * (f - 238), 0, 1.35]), 1, 0, 1.0, t + 0.4, "stern"); walker(out, cam, FOLK[2], Yd([2.6 - 0.04 * (f - 238), 0, -0.9]), -1, 0, 1.2, t, "neutral");
      } else { walker(out, cam, FOLK[2], Yd([-3.6 + 0.04 * (f - 138), 0, -1.35]), 1, 0, 1.2, t, "neutral"); walker(out, cam, FOLK[3], Yd([4.2 - 0.036 * (f - 138), 0, -1.6]), -1, 0, 1.1, t, "neutral"); }
      break;
    }
    case "paid": { // her purse paid for it; now she is done waiting
      const at = Hm([0, 0, -1.25]), dn = f >= W.done - 3, gv = f >= W.paid - 3;
      stand(out, cam, BER, at, t, f >= W.waiting - 2 ? "grin" : dn ? "stern" : gv ? "smile" : "grin", { look: dn ? 0 : gv ? -1 : 0, wave: f >= W.waiting - 4 ? 0.9 : f < W.paid - 6 ? wv(0.5, 0.5) : undefined }, [W.paid, W.done, W.waiting]);
      const op = q(smooth01((f - W.paid + 6) / 8) * (1 - smooth01((f - W.done + 2) / 6)), 10); fxAt(out, `purse${op}`, 300, 300, (p) => fxPurse(p, op), Hm([0.3, 0.98, -0.2]), 0.4);
      for (let k = 0; k < 9; k++) { // coins hop from the purse into a pile
        const u = clamp01((f - W.paid + 2 - k * 4) / 12); if (u <= 0) continue;
        const ex = -0.14 - (k % 3) * 0.13, ey = 0.885 + Math.floor(k / 3) * 0.045, c = q(u < 1 ? Math.cos(u * 12) : 1, 8);
        fxAt(out, `coin${c}`, 120, 120, (p) => fxCoin(p, c), Hm([0.28 + (ex - 0.28) * u, 1.12 + (ey - 1.12) * u + 0.42 * Math.sin(Math.PI * u), -0.02 + 0.01 * k]), 0.13);
      }
      sayAt(out, cam, f, W.most - 4, W.done - 1, "car", at, t, 0.74, 0.3, 2.12);
      break;
    }
    case "leave": {
      sleeping(out, cam, f);
      const on = f >= W.took - 2; trio(on ? "grin" : f >= W.she - 2 ? "smile" : "neutral", on ? "laugh" : "grin", f >= W.two - 2 ? "laugh" : "smile", { look: on ? 1 : f < W.two ? 0 : -1, wave: f >= W.she - 3 && f < W.two ? 0.7 : undefined }, { wave: f >= W.two - 3 && f < W.took ? wv(0.6) : undefined }, { wave: f >= W.sons - 3 && f < W.took ? wv(0.6, 0.6, 2) : undefined }, [W.two, W.took]); break;
    }
    case "wide": trio("grin", "laugh", "grin", {}, { wave: wv(0.5) }); break;
    case "tests": ride(out, cam, C, f, t, KARL, f >= 549 ? "shock" : f >= W.only - 2 ? "nervous" : "grin", { tilt: shake(f, 551, 572, 8) }, [549]); break;
    case "pipe": { const bad = f >= W.blocked - 3 || f >= 606; trio(bad ? "shock" : "grin", bad ? "shock" : "laugh", bad ? "nervous" : "grin", { look: bad ? -1 : 1 }, { look: bad ? -1 : 1 }, { look: bad ? -1 : 1 }, [603]); break; }
    case "poke": { // the long pin goes into the end of the fuel pipe
      const k = Math.max(0, Math.sin((f - W.poked + 4) * 0.55)), in_ = f >= W.poked - 4 && f < W.clean + 4 ? 0.14 * k : 0, done = f >= W.clean - 2;
      stand(out, cam, BER, Rd(8 - 0.38, 0.05, 1.12), t, f >= W.hatpin - 2 ? "grin" : done ? "smile" : "stern", { look: -1 }, [W.clean, W.hatpin]);
      stand(out, cam, RIC, Rd(8 - 1.9, 0.05, 1.0), t, done ? "laugh" : "nervous", { look: 1 }, [W.clean], 1, KID);
      const up = smooth01((f - W.clean - 2) / 10), g = 16; fxAt(out, `pin${g}`, 420, 120, (p) => fxPin(p, 1), Rd(8 - 0.86 - in_ - 0.16 * up, 1.38 + 0.34 * up, 0.95), 0.62, 0.177, { rot: q(Math.PI * 1 + 0.0 - 0.9 * up, 60) });
      { const px = 8 - 0.86 - in_ - 0.16 * up + 0.22 * Math.cos(0.9 * up), py = 1.38 + 0.34 * up - 0.22 * Math.sin(0.9 * up); reach(out, "#c23f6c", Rd(8 - 0.52, 1.1, 1.24), Rd(px, py, 1.24)); }
      if (f >= W.hatpin - 1) glint(out, f, W.hatpin - 1, 14, Rd(8 - 0.9, 1.8, 1.0), 0.6);
      break;
    }
    case "wire": { // the bare wire sparks until a garter goes round it
      const on = f < W.garter - 1, a = f % 5 < 3;
      stand(out, cam, BER, Rd(8 - 0.46, 0.05, 1.12), t, f >= W.garter - 2 ? "grin" : f >= W.used - 2 ? "smile" : "stern", { look: -1, wave: f >= W.used - 3 ? 0.2 : undefined }, [W.used, W.garter]);
      stand(out, cam, EUG, Rd(8 - 2.05, 0.05, 1.0), t, f >= W.garter - 2 ? "laugh" : on ? "shock" : "smile", { look: 1, tilt: on ? shake(f, 684, 742, 4) : 0 }, [W.garter], 1, KID);
      if (on && a && f >= 680) { const r = q(0.65 + 0.3 * hh(f, 2), 10), an = q(f * 1.3, 4); fxAt(out, `spark${r}|${an}`, 300, 300, (p) => fxSpark(p, r, an), Rd(8 - 1.22, 1.2 + bobAt(C, f), 0.66), 0.5); }
      if (f >= W.garter - 1) glint(out, f, W.garter - 1, 14, Rd(8 - 1.22, 1.22, 0.8), 0.9, "#ffd8e2");
      break;
    }
    case "push": { // the boys get out and push
      const c = carAt(C, f), ph = q(((f - 760) / 22) % 1, 24), hv = 0.02 * Math.abs(Math.sin(f * 0.28));
      ride(out, cam, C, f, t, BER, f >= W.boys - 2 ? "grin" : "nervous", { look: f >= W.boys ? -1 : 1, wave: f >= W.boys - 4 ? wv(0.4, 0.5) : undefined }, [W.boys]);
      for (const [w, dx, dz, k] of [[RIC, -2.0, -0.35, 0.3], [EUG, -2.12, 0.5, 0]] as const) {
        const x = c.run + dx, at = Rd(x, 0.05 + hv * k * 3, dz), e: Expr = f >= W.pushed - 2 ? "pained" : "stern";
        add(out, cam, w, at, { mode: "stroll", phase: q((ph + k) % 1, 24), expr: e, look: 1 }, { near: 1, scale: KID, roll: c.pitch * 0.7, side: { dx: 1, dz: 0, so: { mode: "push", pose: 1, phase: q((ph + k) % 1, 24), stride: 0.4, expr: e } } });
        if (f >= W.out - 2) dropOver(`p${k}`, [at[0] - 0.24, at[1] + 1.5, at[2] + 0.2], W.out + k * 14, 0.2);
      }
      break;
    }
    case "down": { const w2 = f >= W.worse - 2; trio(w2 ? "shock" : "grin", w2 ? "shock" : "laugh", w2 ? "shock" : "laugh", { tilt: w2 ? shake(f, 0, 9999, 4) : 0, look: w2 ? 0 : 1 }, { wave: w2 ? wv(0.9, 1) : wv(0.5), look: f >= W.wooden ? -1 : 1 }, { wave: wv(0.8, 0.8, 2), look: f >= W.wooden ? -1 : 1 }, [W.worse]); break; }
    case "cobbler": { // at the shoemaker's door: leather goes on the wooden blocks
      const on = f >= W.leather - 2, hm = f >= W.leather - 2 && f < W.lining + 4;
      stand(out, cam, SHOE, Vl([-6.85, 0, 0.75]), t, f >= W.lining - 2 ? "grin" : hm ? "stern" : f >= W.cover - 2 ? "smile" : "neutral", { look: 1, wave: hm ? q(0.5 + 0.45 * Math.sin(f * 0.8), 12) : on ? 0.3 : undefined }, [W.cover, W.leather, W.lining]);
      ride(out, cam, C, f, t, RIC, f >= W.invented - 2 ? "laugh" : "smile", { look: -1 }, [W.invented]); ride(out, cam, C, f, t, EUG, on ? "grin" : "smile", { look: -1, wave: f >= W.invented - 2 ? wv(0.5) : undefined }, [W.leather]);
      stand(out, cam, BER, Vl([-4.1, 0, 0.75]), t, f >= W.invented - 2 ? "grin" : f >= W.shoemaker - 2 ? "smile" : "stern", { look: -1, wave: f >= W.shoemaker - 4 && f < W.leather ? 0.35 : f >= W.invented - 3 ? 0.9 : undefined }, [W.shoemaker, W.invented]);
      if (f >= W.cover - 3 && f < W.leather) { const u = smooth01((f - W.leather + 12) / 11); fxAt(out, "hide", 300, 200, (p) => fxHide(p), [VILL[0] - 6.72 + 0.35 * u, VILL[1] + 1.25 - 0.55 * u, VILL[2] + 0.9], 0.5, 0.333, { rot: q(-0.1 + 0.4 * u, 30) }); }
      if (on) glint(out, f, W.leather - 1, 13, Vl([-6.36, 0.62, 0.35]), 0.9); if (hm && (f - W.leather) % 8 < 3) fxAt(out, "tink", 300, 300, (p) => fxSpark(p, 0.5, 1), Vl([-6.45, 0.75, 0.4]), 0.34);
      lensPop(out, cam, f, W.brake - 3, 1050, "brk", (pop) => (p) => fxBrake(p, pop), 7.4, 1.0, 1.5, 1.5);
      break;
    }
    case "thirsty": {
      const th = f >= W.thirsty - 2; trio(th ? "nervous" : "neutral", th ? "nervous" : "smile", th ? "shock" : "neutral", { look: f >= W.engine - 2 ? -1 : 1 }, { look: f >= W.engine - 2 ? -1 : 1 }, { look: -1 }, [W.engine, W.thirsty]);
      sayAt(out, cam, f, W.engine - 2, 1106, "water", carPt(C, f, [-1.0, 0, 0.2]), t, 0.82, -0.02, 2.3); break;
    }
    case "fill": {
      const ok = f >= W.fill - 2;
      stand(out, cam, EUG, Vl([-1.42, 0.46, 0.64]), t, f >= W.stop - 2 ? "laugh" : ok ? "grin" : "smile", { look: 1 }, [W.fill, W.stop], 1, KID, true);
      reach(out, "#e8943a", Vl([-1.2, 1.3, 0.84]), Vl([-1.14, 1.92, 0.84]));
      ride(out, cam, C, f, t, RIC, ok ? "laugh" : "smile", { look: -1 }, [W.fill]);
      ride(out, cam, C, f, t, BER, f >= W.water - 2 ? "grin" : "relief_open", { look: -1, wave: f >= W.every - 3 ? wv(0.4) : undefined }, [W.water]);
      break;
    }
    case "boil": {
      const bo = f >= W.boiling - 2, aw = f >= W.water2 - 2;
      stand(out, cam, EUG, Vl([-2.0, 0, 0.6]), t, aw ? "shock" : bo ? "nervous" : "smile", { look: aw ? 0 : 1, wave: aw ? 0.3 : undefined }, [W.boiling, W.water2], 1, KID);
      ride(out, cam, C, f, t, RIC, bo ? "shock" : "nervous", { look: -1 }, [W.boiling]); ride(out, cam, C, f, t, BER, aw ? "pained" : bo ? "shock" : "stern", { look: -1, tilt: bo ? shake(f, W.boiling, W.boiling + 16, 4) : 0 }, [W.boiling, W.water2]);
      break;
    }
    case "heat": { const u = q((f - 1243) / 30, 30), h = q(smooth01((f - W.makes + 6) / 22), 24), k = q(smooth01((f - W.push + 5) / 9), 12); card(out, `heat${u}`, (p) => fxHeat(p, u, h, k), f, 1200); break; }
    case "jam": {
      const u = q((f - 1320) / 30, 30), h = q(smooth01((f - W.stays + 6) / 40), 24), sw = q(smooth01((f - W.swells + 4) / 14), 14), j = f >= W.jams - 2, k = q(j ? 0.45 : 0.5 + 0.45 * Math.sin((f - 1320) * 0.42 * (1 - 0.6 * sw)) * (1 - 0.85 * sw), 20);
      card(out, `jam${u}`, (p) => fxJam(p, j ? (f - W.jams + 2) / 30 : u, h, sw, j, k), f, 1300); break;
    }
    case "jacket": {
      const u = q((f - 1413) / 30, 30), w = q(smooth01((f - W.jacket + 6) / 12), 16), st = q(smooth01((f - W.steam + 6) / 18), 16), k = q(0.5 + 0.45 * Math.sin((f - 1413) * 0.42), 20);
      card(out, `jack${u}`, (p) => fxJacket(p, u, w, st, k), f, 1300); break;
    }
    case "sweat": { // a boy of today runs, and sweats
      const x = 178 + 0.1 * (f - 1519), at = Rd(x, 0.05 + 0.05 * Math.abs(Math.sin(f * 0.42)), 0.1), ph = q(((f - 1519) / 15) % 1, 24), e: Expr = f >= W.run - 2 ? "grin" : f >= W.sweat - 2 ? "pained" : "smile";
      add(out, cam, RUN, at, { mode: "stroll", phase: ph, expr: e, look: 1, blink: lidAt(t, 930, [W.sweat / FPS, W.run / FPS]) }, { near: 1, scale: 1.15, side: { dx: 1, dz: 0, so: { mode: "march", phase: ph, stride: 1.25, expr: e, blink: lidAt(t, 930, [W.sweat / FPS, W.run / FPS]) } } });
      if (f >= W.sweat - 3) for (let k = 0; k < 6; k++) { const u = ((f - W.sweat) / 16 + k / 6) % 1; if ((f - W.sweat) / 16 + k / 6 - u > 0 || k === 0) fxAt(out, "dropF", 200, 260, (p) => fxDrop(p, 1), [at[0] - 0.22 - 0.7 * u, at[1] + 1.32 + 0.35 * Math.sin(k * 2.4) * 0.5 + 0.3 * u - 0.7 * u * u, at[2] + 0.2], 0.14 * (1 - 0.5 * u), 0.18 * (1 - 0.5 * u), { rot: 1.0 }); }
      break;
    }
    case "sweating": {
      const ha = f >= W.sweating - 2; trio(ha ? "laugh" : f >= W.broken - 2 ? "smile" : "neutral", ha ? "laugh" : "smile", ha ? "laugh" : "smile", { look: ha ? -1 : 1, wave: ha ? wv(0.5) : undefined }, { look: -1 }, { look: -1 }, [W.broken, W.sweating]);
      for (let k = 0; k < 4; k++) { const f0 = W.sweating - 4 + k * 4, a = carPt(C, f, [-1.0 + [-0.32, 0.3, -0.42, 0.1][k], [1.5, 1.72, 1.12, 1.95][k], 0.4]); dropOver(`s${k}`, a, f0, 0.26); } break;
    }
    case "arrive": { // lit windows, people come out to look
      const ok = f >= W.made - 3; trio(ok ? "laugh" : "dazed", ok ? "laugh" : "dazed", ok ? "grin" : "dazed", { look: ok ? 0 : 1, wave: ok ? wv(0.5) : undefined }, { wave: ok ? wv(0.6, 0.8, 1) : undefined }, {}, [W.made]);
      ([[10.9, -2.3, 3], [13.9, -1.9, 5], [14.6, -2.6, 0]] as const).forEach(([x, z, v]) => stand(out, cam, FOLK[v], Vl([x, 0, z]), t, ok ? "grin" : "shock", { look: x > 12.5 ? -1 : 1, wave: ok && v !== 5 ? wv(0.5, 0.6, v) : undefined }, [W.made])); break;
    }
    case "telegram": {
      const sh = f >= W.telegram - 2, at = Hm([0.04, 0, -1.15]); stand(out, cam, KARL, at, t, sh ? "shock" : "neutral", { look: 0, tilt: sh ? shake(f, W.telegram, 1750, 4) : 0 }, [W.telegram]);
      fxAt(out, "tele", 400, 320, (p) => fxTelegram(p), Hm([0.04 + (sh ? 0.004 * shake(f, W.telegram, 1750, 4) : 0), 1.09, -0.85]), 0.66, 0.528, { rot: q(0.03 * Math.sin(f * 0.2), 60) }); break;
    }
    case "list": { // she lets the list go: it runs over the table and down to the floor
      const u = q(smooth01((f - W.list + 4) / 22), 30);
      stand(out, cam, KARL, Hm([0.74, 0, -1.15]), t, f >= W.things - 2 ? "shock" : f >= W.list - 2 ? "nervous" : "smile", { look: -1 }, [W.list, W.things]);
      stand(out, cam, BER, Hm([-0.66, 0, -1.15]), t, f >= W.list - 2 ? "grin" : "smile", { look: 1, wave: 0.55 }, [W.list]);
      const h = 1.42; fxAt(out, `list${u}`, 420, 1300, (p) => fxList(p, u), Hm([0.08, 1.5 - h / 2, 0.5]), h * (420 / 1300), h); break;
    }
    case "shop": {
      const b = smooth01((f - W.bought + 5) / 12), got = f >= W.bought + 4, ph = f >= W.pharmacy - 2;
      stand(out, cam, PHAR, Sh([0.42, 0, -1.6]), t, ph ? "shock" : f >= W.bought - 2 ? "grin" : "smile", { look: -1, wave: f < W.bought + 4 ? 0.2 : undefined, headTilt: ph ? -6 : 0 }, [W.bought, W.pharmacy]);
      stand(out, cam, BER, Sh([-0.42, 0, -0.35]), t, got ? "grin" : "smile", { look: 1, wave: got ? 0.85 : undefined }, [W.bought]);
      fxAt(out, "bottleS", 160, 300, (p) => fxBottle(p, 1), Sh([0.2 - 0.23 * b, 1.16 + 0.28 * Math.sin(Math.PI * Math.min(1, b)) + 0.1 * b, -0.5 + 0.35 * b]), 0.2, 0.375); break;
    }
    case "station": {
      const gas = f >= W.gas - 2, u = easeO((f - W.known) / 34);
      stand(out, cam, PHAR, Vl([5.72, 0, 1.95]), t, gas ? "laugh" : f >= W.known ? "shock" : "grin", { look: f >= W.known && !gas ? -1 : f < W.known ? 1 : 0, wave: gas ? wv(0.5) : undefined }, [W.known, W.gas]);
      trio(gas ? "laugh" : "smile", gas ? "laugh" : "grin", gas ? "shock" : "grin", { look: f >= W.known ? -1 : 0, wave: gas ? wv(0.45) : undefined }, { look: -1 }, { look: -1 }, [W.known, W.gas]);
      if (f < W.known + 4) fxAt(out, "bottleP", 160, 300, (p) => fxBottle(p, 1, 0.6), Vl([6.3, 1.74, 1.5]), 0.2, 0.375, { rot: -2.1 });
      if (f < W.known + 4) reach(out, "#f4f1ea", Vl([5.88, 1.1, 2.1]), Vl([6.16, 1.66, 2.1]));
      if (f >= W.known) fxAt(out, "driver", 200, 200, (p) => fxDriver(p), Vl([-1.2 + 5.2 * u, 1.2, 1.42]), 0.4, 0.4);
      break;
    }
  }
  return out;
};
export { FPS };
void burst; void after; void gyAt; void D0; void man; void cheerWave;
