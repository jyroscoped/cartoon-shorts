// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxBang, fxPuff, fxBubble, fxDrag, fxAir, fxSeal, fxLock, fxBoxCard, fxRingCard, fxTrapCard, fxPuckCard, fxDragCard, fxBleriotCard } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, ROOM, ROOM2, RIVER, RIVER_W, STAITHE, SEA, BEACH_Z, SCALES, TINS, MODEL_K, CABINET, STAND, boatX, BOAT_Z, craftAt } from "./story";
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
const LB_ = R_(ROOM), ST_ = R_(ROOM2);
/** ground height under (x, z): the courtyard follows sets.ts hgt; the rooms and the meadow are flat */
const gyAt = (x: number, z: number) => (x < -600 || x > 300 ? D0 : D0 + hgt(x, z));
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
/** someone walking along (dx, dz) at `speed` m/s: side view across the lens, front view toward it */
const walker = (out: Stage, cam: CamInfo, w: Who, at: V3, dx: number, dz: number, speed: number, t: number, expr: Expr = "neutral") => {
  const stride = 0.75, phase = q((((speed * t) / (1.6 * stride) + hh(w.i, 3)) % 1 + 1) % 1, 24), blink = lidAt(t, w.i);
  add(out, cam, w, at, { mode: "stroll", phase, expr, blink, look: dx * cam.right.x + dz * cam.right.z > 0 ? 1 : -1 },
    { side: { dx, dz, so: { mode: "march", phase, stride, expr, blink } } });
};
/** a figure in side view facing along (dx, dz) whatever the angle (to someone, a bar, a shovel) */
const profile = (out: Stage, cam: CamInfo, w: Who, at: V3, dx: number, dz: number, so: SideOpts, tool?: (p: Pen) => void) => {
  if (cam.pos.distanceTo(tmp.set(at[0], at[1] + 1.1, at[2])) < 1.8) return null;
  const pl = person(cam, w, at[0], at[1], at[2], { side: true, mirror: dx * cam.right.x + dz * cam.right.z < 0 }, {}, so);
  if (tool) { const d0 = pl.draw; pl.key += "|tool"; pl.draw = (p) => { d0(p); tool(p); }; }
  out.places.push(pl);
  blob(out, at[0], at[1], at[2]);
  return pl;
};

// ---------------- the cast of 1955 (our own caricatures, not likenesses) ----------------
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
/** Cockerell: a brown cardigan over a shirt, grey hair, spectacles, a moustache */
const COCK = who(900, { jacket: "#8a5a3a", pants: "#4a4a52", boots: "#2b2730", hat: "hair", hair: "#a8a49c", specs: true, moustache: "#8a8478", buttons: "#d9c39a", skin: SKINS[0] } as Outfit, "cock");
/** the three services: navy blue with a white-topped cap, air force blue-grey, army khaki with a brimmed hat */
const NAVY = who(901, { jacket: "#1f2f5a", pants: "#1f2f5a", boots: "#1d1b26", hat: "cap", cap: "#f4f1ea", buttons: "#e8c45a", moustache: "#3a2a20", build: "stout", skin: SKINS[1] } as Outfit, "navy");
const RAF = who(902, { jacket: "#5a7090", pants: "#5a7090", boots: "#1d1b26", hat: "cap", cap: "#4a5a78", buttons: "#e8c45a", skin: SKINS[2] } as Outfit, "raf");
const ARMY = who(903, { jacket: "#7a7448", pants: "#7a7448", boots: "#4a3426", hat: "brim", hatCol: "#6a6440", buttons: "#c9a46a", moustache: "#5a4030", build: "stout", skin: SKINS[0] } as Outfit, "army");
/** the ministry clerk: a dark suit and a bowler-like brim */
const CLERK = who(904, { jacket: "#2b2f3a", pants: "#2b2f3a", boots: "#1d1b26", hat: "brim", hatCol: "#1d1b26", specs: true, skin: SKINS[3] } as Outfit, "clerk");
/** the crew and the hire-boat customers */
const CREW: Who[] = Array.from({ length: 3 }, (_, v) => who(1000 + v, { jacket: ["#d8d4c8", "#3a4a5a", "#c8573a"][v], pants: "#3a3a44", boots: "#2b2730", hat: v === 1 ? "cap" : "hair", cap: "#2b2730", hair: ["#5a3b2a", "#2b2730", "#8a5a2a"][v], skin: SKINS[(v + 1) % 4] } as Outfit, `crew${v}`));
const FOLK: Who[] = Array.from({ length: 6 }, (_, v) => who(1100 + v, { jacket: ["#3a7ab8", "#c25a7a", "#5a8a4a", "#d9a441", "#7a4a8a", "#c8573a"][v], pants: ["#3b3f52", "#5a5a62", "#d8cfb8"][v % 3], boots: "#2b2730",
  hat: v % 3 === 0 ? "brim" : v % 3 === 1 ? "cap" : "hair", hatCol: "#e8dcc0", cap: "#2b2730", hair: ["#5a3b2a", "#2b2730", "#c9a46a"][v % 3], skin: SKINS[v % 4] } as Outfit, `folk${v}`));

// ---------------- moments ----------------
const R_RV = R_(RIVER), R_SE = R_(SEA);
const sparkAt = (out: Stage, f: number, f0: number, at: V3, size = 0.35) => {
  const u = (f - f0) / 14;
  if (u < 0 || u >= 1) return;
  const pop = q(Math.sin(Math.PI * u), 12);
  fxAt(out, `spk${pop}`, 200, 200, (p) => sparkle(p, 100, 100, 70 * pop + 2, "#fff3b0"), at, size);
};
const shake = (f: number, f0: number, f1: number) => (f < f0 || f > f1 ? 0 : q(0.14 * Math.sin((f - f0) * 0.75), 20));
/** a thought bubble over someone's head, popping in at f0 */
const bubble = (out: Stage, cam: CamInfo, at: V3, f: number, f0: number, kind: string, t: number, size = 0.9, f1 = 1e9) => {
  if (f < f0 - 1 || f > f1) return;
  const pop = q(easeO((f - f0) / 8), 16), ph = q(t % 4, 30);
  fxAt(out, `bub${kind}|${pop}|${ph}`, 500, 420, (p) => fxBubble(p, pop, kind, ph), off(cam, at, 0.55 * size, 2.15 + 0.35 * size, 0.2), size, size * 0.84);
};
/** the crew aboard the craft (deck at lift + 0.9) */
const aboard = (out: Stage, cam: CamInfo, id: number, f: number, t: number, n: number, withCock: boolean) => {
  const c = craftAt(id, f); if (!c) return;
  const cs = Math.cos(c.yaw), sn = Math.sin(c.yaw), y = c.at[1] + c.lift + 0.9;
  const spots: [number, number][] = [[-1.6, 1.6], [-1.6, -1.6], [1.6, 2.0], [2.6, -1.4]];
  for (let k = 0; k < n; k++) {
    const [lx, lz] = spots[k], at: V3 = [c.at[0] + lx * cs + lz * sn, y, c.at[2] - lx * sn + lz * cs];
    const w = k === 0 && withCock ? COCK : CREW[k % 3];
    add(out, cam, w, at, { mode: "stand", expr: k === 0 && withCock ? (f >= W.board - 3 ? "grin" : "smile") : "smile", blink: lidAt(t, w.i), look: 0, wave: k === 1 ? q(0.5 + 0.4 * Math.sin(t * 6), 20) : undefined }, { noBlob: true, near: 1.4 });
  }
  // spray puffs streaming off the stern
  for (let k = 0; k < 5; k++) {
    const u = q(((t * 1.6 + k / 5) % 1), 20);
    fxAt(out, `spr${u}`, 300, 300, (p) => fxPuff(p, u, "245,250,255"), [c.at[0] + (4.5 + u * 6) * cs, c.at[1] + 0.4 + u * 0.8, c.at[2] - (4.5 + u * 6) * sn + (k - 2) * 1.2], 1.6 + 2.4 * u, 1.2 + 1.6 * u, { soft: true });
  }
};

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  const quayY = 0.47, Q = (x: number, z: number): V3 => R_RV([STAITHE + x, quayY, z]);
  switch (s.crowd) {
    case "hook": case "wonder": {
      const at = Q(-0.4, RIVER_W / 2 + 1.6), hook = s.crowd === "hook";
      man(out, cam, COCK, at, t, hook ? (f >= W.wrong - 2 ? "stern" : "neutral") : f >= W.floated - 2 ? "grin" : "smile", { look: -1, headTilt: hook ? shake(f, W.wrong - 2, W.wrong + 14) : undefined }, [W.wrong, W.floated], 1.6);
      // a rower in each moving boat
      for (let k = 0; k < 3; k++) { const x = boatX(k, f); add(out, cam, FOLK[k], R_RV([x + 0.2, 0.15, BOAT_Z[k]]), { mode: "sit", expr: "nervous", blink: lidAt(t, FOLK[k].i), look: -1 }, { noBlob: true, near: 1.6 }); }
      if (!hook) bubble(out, cam, at, f, W.boat2 - 4, "hover", t, 1.1);
      break;
    }
    case "hire": {
      const at = Q(-12.4, RIVER_W / 2 + 2.2);
      man(out, cam, COCK, at, t, f >= W.barely - 2 ? "pained" : "smile", { look: 1 }, [W.barely], 1.6);
      for (let k = 0; k < 2; k++) walker(out, cam, FOLK[3 + k], Q(-6 + k * 2.4 + ((t * 0.8 * (k ? 1 : -1)) % 3), RIVER_W / 2 + 2.8 + k * 0.6), k ? 1 : -1, 0, 0.8, t, "smile_closed");
      bubble(out, cam, at, f, W.barely - 3, "coin", t, 0.7);
      break;
    }
    case "slow": {
      const x = boatX(0, f);
      add(out, cam, FOLK[0], R_RV([x + 0.2, 0.15, BOAT_Z[0]]), { mode: "sit", expr: f >= W.drags - 3 ? "pained" : "nervous", blink: lidAt(t, FOLK[0].i), look: -1 }, { noBlob: true, near: 1.6 });
      if (f >= W.water - 4) { const ph = q(t % 4, 30); fxAt(out, `drag${ph}`, 600, 300, (p) => fxDrag(p, ph), R_RV([x + 3.2, 0.25, BOAT_Z[0] + 0.7]), 2.4, 1.2); }
      break;
    }
    case "tins": case "blow": case "sinks": {
      const at = LB_([-1.9, 0, -1.85]);
      const ex: Expr = s.crowd === "tins" ? (f >= W.cat - 2 ? "grin" : "smile") : s.crowd === "blow" ? "whistle" : f >= W.but - 2 ? "laugh" : f >= W.sinks - 2 ? "shock" : "nervous";
      man(out, cam, COCK, at, t, ex, { look: 1, wave: s.crowd === "tins" ? 0.6 : undefined }, [W.cat, W.sinks, W.but], 1.2);
      if (s.crowd !== "tins") { const u = q(clamp01((f - W.blows + 4) / 12), 12), ph = q(t % 2, 20); fxAt(out, `air${u}|${ph}`, 300, 400, (p) => fxAir(p, u, ph), LB_([SCALES[0], SCALES[1] + 0.42, SCALES[2] + 0.42]), 0.16, 0.21); }
      if (s.crowd === "sinks") sparkAt(out, f, W.sinks - 2, LB_([SCALES[0] + 0.15, SCALES[1] + 0.35, SCALES[2] + 0.2]), 0.18);
      break;
    }
    case "model": {
      if (f < W.shows - 4) {
        const at = LB_([-1.9, 0, -1.85]);
        man(out, cam, COCK, at, t, f >= W.patent - 2 ? "grin" : "smile", { look: -1, prop: f >= W.files - 2 ? "paper" : undefined }, [W.files], 1.2);
        sparkAt(out, f, W.model - 2, LB_([MODEL_K[0], MODEL_K[1] + 0.25, MODEL_K[2] + 0.2]), 0.22);
      } else {
        man(out, cam, COCK, ST_([1.6, 0, -0.6]), t, "grin", { look: -1, wave: 0.7 }, [], 1.6);
        ([[NAVY, -1.6], [RAF, -0.4], [ARMY, 0.8]] as const).forEach(([w, x]) => man(out, cam, w, ST_([x, 0, -1.4]), t, "stern", { look: 0 }, [], 1.6));
      }
      break;
    }
    case "forces": {
      const navy = f >= W.navy - 4, raf = f >= W.air3 - 4, army = f >= W.army - 4;
      man(out, cam, NAVY, ST_([-1.6, 0, -1.4]), t, navy && !raf ? "grin" : "stern", { look: 1, wave: navy && !raf ? 0.8 : undefined }, [W.navy], 1.2);
      man(out, cam, RAF, ST_([-0.4, 0, -1.4]), t, raf && !army ? "grin" : "stern", { look: -1, wave: raf && !army ? 0.8 : undefined }, [W.air3], 1.2);
      man(out, cam, ARMY, ST_([0.8, 0, -1.4]), t, army ? (f >= W.interested - 3 ? "dazed" : "neutral") : "stern", { look: -1, headTilt: army ? 0.12 : undefined }, [W.army], 1.2);
      if (navy && !raf) bubble(out, cam, ST_([-1.6, 0, -1.4]), f, W.plane - 4, "plane", t, 0.8);
      if (raf && !army) bubble(out, cam, ST_([-0.4, 0, -1.4]), f, W.boat3 - 4, "boat", t, 0.8);
      if (army) bubble(out, cam, ST_([0.8, 0, -1.4]), f, W.interested - 4, "zzz", t, 0.8);
      break;
    }
    case "stamp": {
      man(out, cam, CLERK, ST_([2.3, 0, -1.4]), t, f >= W.secret - 2 ? "grin" : "stern", { look: -1 }, [W.secret], 1.2);
      const pop = q(easeO((f - W.secret + 2) / 4), 16);
      if (f >= W.secret - 3) fxAt(out, `seal${pop}`, 500, 500, (p) => fxSeal(p, pop), ST_([2.25, 0.86, -0.45]), 0.42);
      break;
    }
    case "luckily": {
      const pop = q(easeO((f - W.safe + 3) / 8), 16);
      if (f >= W.safe - 4) fxAt(out, `lock${pop}`, 300, 300, (p) => fxLock(p, pop), ST_([CABINET[0], 1.5, CABINET[2] + 0.9]), 0.28);
      sparkAt(out, f, W.perfectly - 2, ST_([CABINET[0] + 0.25, 1.45, CABINET[2] + 0.8]), 0.22);
      break;
    }
    case "unluckily": {
      man(out, cam, COCK, ST_([-1.85, 0, -1.3]), t, f >= W.locked - 2 ? "pained" : "nervous", { look: -1, headTilt: shake(f, W.locked - 2, W.drawer + 10) }, [W.locked], 1.4);
      break;
    }
    case "built": {
      if (f < W.full - 4) {
        const pop = q(1 - easeO((f - W.lifted + 2) / 8), 16);
        if (pop > 0.02) fxAt(out, `lock${pop}`, 300, 300, (p) => fxLock(p, pop), ST_([CABINET[0], 1.5, CABINET[2] + 0.9]), 0.28);
        sparkAt(out, f, W.lifted - 2, ST_([CABINET[0] + 0.1, 1.5, CABINET[2] + 0.8]), 0.26);
      } else {
        man(out, cam, COCK, Q(8, RIVER_W / 2 + 12.0), t, f >= W.built - 2 ? "laugh" : "grin", { look: 1, wave: 0.8 }, [W.built], 1.6);
        for (let k = 0; k < 3; k++) man(out, cam, CREW[k], Q(10.5 + 1.7 * k, RIVER_W / 2 + 12.2 - 0.3 * k), t, "smile", { look: -1 }, [], 1.6);
      }
      break;
    }
    case "carries": aboard(out, cam, id, f, t, 4, true); break;
    case "channel": aboard(out, cam, id, f, t, 4, true); break;
    case "ending": {
      aboard(out, cam, id, f, t, 3, true);
      const at = R_SE([-2.2, 0.25, BEACH_Z + 2.2]);
      man(out, cam, NAVY, at, t, f >= W.sea - 2 ? "relief_open" : f >= W.finally - 2 ? "shock" : "stern", { look: 1, headTilt: f >= W.sea - 2 ? 0.1 : undefined }, [W.finally, W.sea], 1.6);
      for (let k = 0; k < 4; k++) man(out, cam, FOLK[k], R_SE([3 + 2.4 * k, 0.25, BEACH_Z + 1.2 - 0.8 * (k % 2)]), t, "smile", { look: -1, wave: k % 2 ? q(Math.sin(t * 8 + k), 20) : undefined }, [], 1.6);
      break;
    }
    case "boxcard": {
      const u = q(clamp01((f - (W.escapes - 6)) / 24), 30), ph = q(t % 20, 30);
      card(out, `box${u}|${ph}`, (p) => fxBoxCard(p, u, ph), f, 962);
      break;
    }
    case "ringcard": {
      const u = q(clamp01((f - (W.ring - 4)) / 70), 40), ph = q(t % 20, 30);
      card(out, `ring${u}|${ph}`, (p) => fxRingCard(p, u, ph), f, 1058);
      break;
    }
    case "trapcard": {
      const u = q(clamp01((f - (W.pushes - 6)) / 20), 30), ph = q(t % 20, 30);
      card(out, `trap${u}|${ph}`, (p) => fxTrapCard(p, u, ph), f, 1160);
      break;
    }
    case "puckcard": {
      const u = q(clamp01((f - (W.push - 2)) / 80), 60), ph = q(t % 20, 30);
      card(out, `puck${u}|${ph}`, (p) => fxPuckCard(p, u, ph), f, 1236);
      break;
    }
    case "dragcard": {
      const u = q(clamp01((f - 1350) / 60), 40), ph = q(t % 20, 30);
      card(out, `dragc${u}|${ph}`, (p) => fxDragCard(p, u, ph), f, 1350);
      break;
    }
    case "bleriot": {
      const u = q(clamp01((f - 1730) / 74), 60), ph = q(t % 20, 30);
      card(out, `bler${u}|${ph}`, (p) => fxBleriotCard(p, u, ph), f, 1730);
      break;
    }
  }
  return out;
};
export { FPS };
void after; void fxBang; void profile; void bodySide; void fxBurst; void burst; void ROOM; void CARD_AT; void cheerWave; void TINS; void STAND; void gyAt; void smooth01;
