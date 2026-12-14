// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxBang, fxPuff, fxBubble, fxBubbles, fxAirBurst, fxFish, fxJet, fxSplash, fxSweat, fxShiver, fxStrain, fxDown, fxPressCard, fxDoorCard, fxSqueezeCard } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, ROOM, ROOM2, RIVER, RIVER_W, STAITHE, WATER_Y, UW, UW_H, IN, HATCH_X, WHEEL_X, VALVE_X, MU, TUR_X, RY, TUR_H, REST, subAt } from "./story";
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

// ---------------- the cast of 1851 (our own caricatures, not likenesses) ----------------
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
/** Wilhelm Bauer: a young soldier in a sky-blue tunic with brass buttons and a white belt, a black shako, a moustache */
const BAUER = who(900, { jacket: "#4f86c6", pants: "#2b2f3a", boots: "#1d1b26", hat: "shako", hatCol: "#1d1b26", buttons: "#e8c45a", belt: "#f4f1ea", moustache: "#5a3b2a", skin: SKINS[0] } as Outfit, "bauer");
/** the carpenter: a tan work jacket, a brown cloth cap, ginger hair */
const WITT = who(901, { jacket: "#c89458", pants: "#5a4a3a", boots: "#2b2730", hat: "cap", cap: "#6a4a2a", hair: "#c9743a", skin: SKINS[1] } as Outfit, "witt");
/** the blacksmith: big, a dark leather apron-brown coat, a black beard */
const THOM = who(902, { jacket: "#6a3e26", pants: "#3a3a44", boots: "#1d1b26", hat: "hair", hair: "#2b2730", beard: "#2b2730", build: "stout", skin: SKINS[2] } as Outfit, "thom");
/** the people of Kiel, 1851 */
const FOLK: Who[] = Array.from({ length: 8 }, (_, v) => who(1100 + v, v % 3 === 1
  ? { jacket: ["#c25a7a", "#7a4a8a", "#4a8a8a"][v % 3], pants: "#3b3f52", boots: "#2b2730", dress: ["#c25a7a", "#5a8a4a", "#7a4a8a", "#d9a441"][v % 4], hat: "bonnet", hatCol: "#f2e6c8", skin: SKINS[v % 4] } as Outfit
  : { jacket: ["#3a7ab8", "#5a8a4a", "#d9a441", "#7a4a8a", "#c8573a", "#4a8a8a", "#b8864a", "#2e4a6a"][v], pants: ["#3b3f52", "#5a5a62", "#d8cfb8"][v % 3], boots: "#2b2730",
    hat: v % 3 === 0 ? "tophat" : "cap", hatCol: "#2b2730", cap: "#2b2730", hair: ["#5a3b2a", "#2b2730", "#c9a46a"][v % 3], skin: SKINS[v % 4] } as Outfit, `folk${v}`));
/** museum visitors today */
const KID = who(1200, { jacket: "#e8792e", pants: "#3a5a9a", boots: "#2b2730", hat: "hair", hair: "#5a3b2a", build: "kid", skin: SKINS[1] } as Outfit, "kid");
const MUM = who(1201, { jacket: "#4a8a6a", pants: "#2b2f3a", boots: "#2b2730", hat: "hair", hair: "#2b2730", dress: "#4a8a6a", skin: SKINS[3] } as Outfit, "mum");
const OLD = who(1202, { jacket: "#8a7a6a", pants: "#4a4a52", boots: "#2b2730", hat: "brim", hatCol: "#5a4a3a", specs: true, moustache: "#d8d4c8", skin: SKINS[0] } as Outfit, "old");

// ---------------- moments ----------------
const R_RV = R_(RIVER), R_UW = R_(UW), R_IN = R_(IN), R_MU = R_(MU);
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
/** the "!" popping over someone's head */
const bang = (out: Stage, cam: CamInfo, at: V3, f: number, f0: number, size = 0.7, up = 2.4) => {
  if (f < f0 - 1) return;
  const pop = q(easeO((f - f0) / 6), 16);
  fxAt(out, `bang${pop}`, 400, 400, (p) => fxBang(p, pop), off(cam, at, 0.35, up, 0.3), size);
};
/** someone standing (front view) mirrored, so a raised arm reaches to screen left */
const manL = (out: Stage, cam: CamInfo, w: Who, at: V3, t: number, expr: Expr, more: Partial<FrontOpts> = {}, swaps: number[] = [], near = 1.0) => {
  const n = out.places.length;
  man(out, cam, w, at, t, expr, more, swaps, near);
  if (out.places.length > n) out.places[n].mirror = true;
};
/** a column of rising bubbles from `at` */
const bubblesAt = (out: Stage, t: number, at: V3, h: number, k = 1, seed = 0, n = 9) => {
  const ph = q((t * 0.45 + seed * 0.37) % 1, 40);
  fxAt(out, `bubs${ph}|${n}|${q(k, 10)}`, 300, 600, (p) => fxBubbles(p, ph, n, k), [at[0], at[1] + h / 2, at[2]], h / 2, h, { soft: true });
};
/** a fish swimming across: from a to b over the shot (left or right facing), wagging */
const fish = (out: Stage, cam: CamInfo, t: number, f: number, f0: number, f1: number, a: V3, b: V3, col: string, size = 0.5) => {
  const u = clamp01((f - f0) / (f1 - f0)), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u + 0.1 * Math.sin(t * 3 + f0), z = a[2] + (b[2] - a[2]) * u;
  const ph = q((t * 2.2) % 1, 20), right = (b[0] - a[0]) * cam.right.x + (b[2] - a[2]) * cam.right.z > 0;
  fxAt(out, `fish${col}|${ph}`, 300, 200, (p) => fxFish(p, ph, col), [x, y, z], right ? size : -size, size * 0.66);
};
const puff = (out: Stage, f: number, f0: number, dur: number, at: V3, size: number, col = "150,160,130") => {
  const u = (f - f0) / dur;
  if (u < 0 || u >= 1) return;
  const k = q(u, 30);
  fxAt(out, `puff${k}|${col}`, 300, 300, (p) => fxPuff(p, k, col), at, size, size, { soft: true });
};
const lensDown = (out: Stage, cam: CamInfo, f: number, f0: number, t: number, at: V3, size: number) => {
  if (f < f0 - 1) return;
  const pop = q(easeO((f - f0) / 8), 16), ph = q(t % 2, 30);
  fxAt(out, `down${pop}|${ph}`, 600, 600, (p) => fxDown(p, pop, ph), at, size);
};
const jetAt = (out: Stage, t: number, at: V3, w: number, rot = 0, k = 1) => {
  const ph = q((t * 1.6) % 1, 30);
  fxAt(out, `jet${ph}|${q(k, 10)}`, 400, 300, (p) => fxJet(p, ph, k), at, w, w * 0.75, { soft: true, rot });
};
const sweatAt = (out: Stage, cam: CamInfo, t: number, at: V3, up = 1.95, size = 0.5) => {
  const ph = q((t * 1.4) % 1, 20);
  fxAt(out, `sweat${ph}`, 300, 300, (p) => fxSweat(p, ph), off(cam, at, 0, up, 0.25), size);
};
const strainAt = (out: Stage, cam: CamInfo, t: number, at: V3, up = 1.75, size = 0.55) => {
  const ph = q((t * 1.0) % 1, 20);
  fxAt(out, `strain${ph}`, 300, 300, (p) => fxStrain(p, ph), off(cam, at, 0, up, 0.3), size);
};
const shiverAt = (out: Stage, cam: CamInfo, t: number, at: V3, up = 1.55, size = 0.7) => {
  const ph = q((t * 1.2) % 1, 20);
  fxAt(out, `shiv${ph}`, 300, 300, (p) => fxShiver(p, ph), off(cam, at, 0, up, 0.3), size);
};
/** a figure rising through the water, arms up (the escape) */
const riser = (out: Stage, cam: CamInfo, w: Who, at: V3, t: number, expr: Expr) =>
  add(out, cam, w, at, { mode: "fall", expr, blink: 0, look: 0 }, { noBlob: true, near: 1.4 });

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  const HW = RIVER_W / 2, quayY = 0.47, Q = (x: number, z: number): V3 => R_RV([STAITHE + x, quayY, z]);
  const In = (x: number, z: number, y = 0): V3 => R_IN([x, y, z]);
  const turret = (): V3 => R_UW([TUR_X, REST[1] + RY + TUR_H + 0.1, 0]);
  switch (s.crowd) {
    case "hook": {
      // the boat on the bottom; bubbles from the turret, two fish nosing round
      bubblesAt(out, t, turret(), 4.5, 0.8, 1, 6);
      fish(out, cam, t, f, 0, 60, R_UW([-5, 2.6, 2.4]), R_UW([1.6, 3.0, 2.0]), "#e8792e", 0.55);
      fish(out, cam, t, f, 0, 60, R_UW([3.6, 1.2, 3.6]), R_UW([0.4, 1.6, 3.2]), "#f2c84a", 0.4);
      break;
    }
    case "letin": {
      // Bauer spins the valve, a jet of sea bursts in; the helpers behind, aghast
      const at = In(VALVE_X + 0.5, -0.75);
      manL(out, cam, BAUER, at, t, f >= W.sea - 2 ? "grin" : "smile", { wave: 0.4, look: -1 }, [W.sea], 1.0);
      man(out, cam, WITT, In(VALVE_X - 1.3, -0.35), t, f >= W.sea + 2 ? "shock" : "nervous", { look: 1 }, [W.sea + 4], 1.0);
      if (f >= W.sea - 3) jetAt(out, t, R_IN([VALVE_X - 0.05, 0.72, -0.55]), 1.1, -0.2, clamp01((f - W.sea + 3) / 6));
      break;
    }
    case "kiel": {
      // townsfolk strolling the quay; Bauer by his boat
      for (let k = 0; k < 4; k++) walker(out, cam, FOLK[k], Q(-6 + ((t * 0.6 * (k % 2 ? 1 : -1) + k * 5) % 12 + 12) % 12, HW + 2.6 + (k % 2) * 1.2), k % 2 ? 1 : -1, 0, 0.6, t, "smile_closed");
      man(out, cam, BAUER, Q(2.6, HW + 1.5), t, "smile", { look: -1 }, [], 1.6);
      sparkAt(out, f, W.kiel - 2, toCam(cam, Q(-8, HW - 30).map((v, i) => (i === 1 ? v + 22 : v)) as V3, 4), 3);
      break;
    }
    case "bauer": {
      const at = Q(3.2, HW + 1.6);
      man(out, cam, BAUER, at, t, f >= W.bauer - 2 ? "grin" : f >= W.young - 2 ? "smile" : "neutral", { look: -1, wave: f >= W.wilhelm - 2 && f < W.wilhelm + 24 ? 0.7 : undefined }, [W.young, W.bauer], 1.2);
      sparkAt(out, f, W.bauer - 2, off(cam, at, 0.5, 2.4, 0.3), 0.32);
      sparkAt(out, f, W.submarines - 2, toCam(cam, R_RV([STAITHE + 4 + TUR_X, 1.9, RIVER_W / 2 - 3.0]), 1.5), 0.6);
      break;
    }
    case "iron": {
      // Bauer raps the hull with a hammer: clang
      const at = Q(3.9, HW + 0.4), swing = f < W.iron - 6 ? 0.2 : f < W.iron ? 1 - (W.iron - f) / 6 : Math.max(0.2, 1 - (f - W.iron) / 10);
      man(out, cam, BAUER, at, t, f >= W.iron - 1 ? "grin" : "smile", { prop: ["hammer", q(swing, 10)] as ["hammer", number], look: 1 }, [W.iron], 1.2);
      if (f >= W.iron - 1 && f < W.iron + 12) { const pop = q(easeO((f - W.iron + 1) / 4) * (1 - clamp01((f - W.iron - 6) / 6)), 12); fxAt(out, `clang${pop}`, 200, 200, (p) => sparkle(p, 100, 100, 85 * pop + 2, "#fff3b0"), toCam(cam, R_RV([STAITHE + 3.4, 0.75, RIVER_W / 2 - 2.0]), 0.4), 0.8); }
      break;
    }
    case "muscle": {
      // the blacksmith walks the treadwheel; sweat
      const at = In(WHEEL_X, 0, 0.08);
      walker(out, cam, THOM, at, 1, 0, 0.9, t, f >= W.muscle - 2 ? "pained" : "neutral");
      if (f >= W.muscle - 2) sweatAt(out, cam, t, at, 2.0, 0.45);
      man(out, cam, WITT, In(WHEEL_X + 1.7, -0.4), t, "smile", { look: -1 }, [], 1.0);
      break;
    }
    case "helpers": {
      const at = Q(3.4, HW + 1.8);
      man(out, cam, BAUER, at, t, f >= W.dive - 2 ? "grin" : "smile", { look: 0, wave: f >= W.two - 2 && f < W.two + 20 ? 0.6 : undefined }, [W.dive], 1.6);
      // the two helpers stroll in from each side and stop by him
      const wx = Math.max(2.0, 2.0 - 0.8 * (W.helpers - 6 - f) / 10), tx = Math.min(4.8, 4.8 + 0.8 * (W.helpers - 6 - f) / 10);
      if (f < W.helpers - 6) { walker(out, cam, WITT, Q(wx, HW + 2.3), 1, 0, 0.8, t, "smile"); walker(out, cam, THOM, Q(tx, HW + 2.5), -1, 0, 0.8, t, "smile"); }
      else {
        man(out, cam, WITT, Q(2.0, HW + 2.3), t, f >= W.carpenter - 2 ? "grin" : "smile", { look: 1, wave: f >= W.carpenter - 2 && f < W.carpenter + 18 ? 0.8 : undefined }, [W.carpenter], 1.6);
        man(out, cam, THOM, Q(4.8, HW + 2.5), t, f >= W.blacksmith - 2 ? "laugh" : "smile", { look: -1, prop: f >= W.blacksmith - 2 ? (["hammer", q(0.5 + 0.4 * Math.sin(t * 7), 10)] as ["hammer", number]) : null }, [W.blacksmith], 1.6);
        bubble(out, cam, Q(2.0, HW + 2.3), f, W.carpenter - 2, "saw", t, 0.75, W.blacksmith - 4);
        bubble(out, cam, Q(4.8, HW + 2.5), f, W.blacksmith - 2, "hammer", t, 0.75);
      }
      break;
    }
    case "down": {
      const sp = (d: [number, number, number]): V3 => { const s2 = subAt(8, f)!; return [s2.at[0] + d[0], s2.at[1] + d[1], s2.at[2] + d[2]]; };
      bubblesAt(out, t, sp([TUR_X, RY + 0.4, 0]), 4, 0.8, 2, 7);
      bubblesAt(out, t, sp([2.2, RY, 0.3]), 3, 0.6, 5, 5);
      fish(out, cam, t, f, 503, 566, R_UW([4, 7.5, 4]), R_UW([-3, 7.0, 3.6]), "#f2c84a", 0.45);
      break;
    }
    case "landed": {
      for (const [dx, dz, k] of [[-2.4, 0.9, 0], [0.4, 1.2, 3], [2.8, 0.8, 6], [-0.8, -1.0, 2]] as const)
        puff(out, f, W.landed - 1 + k, 34, R_UW([dx, 0.35, dz + 0.8]), 2.6 - k * 0.2, "128,118,96");
      bubblesAt(out, t, turret(), 3.6, 0.7, 3, 5);
      if (f >= W.landed) { fish(out, cam, t, f, W.landed, W.landed + 26, R_UW([1.2, 1.6, 3.0]), R_UW([6.0, 2.6, 3.4]), "#e8792e", 0.5); fish(out, cam, t, f, W.landed, W.landed + 30, R_UW([-0.6, 2.0, 3.2]), R_UW([-5.8, 3.4, 2.6]), "#f2c84a", 0.38); }
      break;
    }
    case "push": case "harder": {
      // the two helpers shove up on the lid; Bauer behind them
      const nothing = s.crowd === "harder" && f >= W.nothing - 2;
      const ex: Expr = nothing ? "dazed" : f >= W.wouldnt - 2 ? "pained" : "stern";
      const wAt = In(HATCH_X - 0.28, -0.2), tAt = In(HATCH_X + 0.32, -0.4);
      man(out, cam, WITT, wAt, t, ex, { mode: nothing ? "stand" : "lift", look: 0, headTilt: nothing ? 0.12 : shake(f, W.wouldnt - 2, W.wouldnt + 10) }, [W.wouldnt, W.nothing], 0.9);
      man(out, cam, THOM, tAt, t, nothing ? "dazed" : f >= W.pushed3 - 2 ? "pained" : ex, { mode: nothing ? "stand" : "lift", look: 0 }, [W.wouldnt, W.nothing], 0.9);
      if (s.crowd === "push") man(out, cam, BAUER, In(HATCH_X - 1.25, -0.65), t, f >= W.wouldnt - 2 ? "nervous" : "neutral", { look: 1 }, [W.wouldnt], 0.9);
      if (!nothing && (s.crowd === "harder" || f >= W.wouldnt - 2)) { strainAt(out, cam, t, wAt, 1.75); strainAt(out, cam, t + 0.4, tAt, 1.75); }
      if (s.crowd === "harder" && !nothing) sweatAt(out, cam, t, tAt, 1.95, 0.4);
      break;
    }
    case "whole": {
      lensDown(out, cam, f, W.whole - 2, t, R_UW([-0.4, 6.4, 0]), 4.2);
      bubblesAt(out, t, turret(), 4, 0.8, 4, 6);
      fish(out, cam, t, f, 755, 808, R_UW([-6, 6.5, 2.4]), R_UW([4, 8.5, 2.0]), "#e8792e", 0.5);
      break;
    }
    case "idea": {
      const at = In(0.25, -0.4);
      man(out, cam, BAUER, at, t, f >= W.idea - 2 ? "grin" : f >= W.terrifying - 2 ? "shock" : "stern", { look: 0 }, [W.terrifying, W.idea], 0.9);
      bang(out, cam, at, f, W.idea - 2, 0.55, 2.35);
      break;
    }
    case "valves": {
      const at = In(VALVE_X + 0.38, -0.75);
      manL(out, cam, BAUER, at, t, f >= W.water - 2 ? "laugh" : "grin", { wave: q(0.4 + 0.2 * Math.sin(t * 9), 10), look: -1 }, [W.water], 1.0);
      if (f >= W.water - 3) { const k = clamp01((f - W.water + 3) / 6); jetAt(out, t, R_IN([VALVE_X - 0.05, 0.72, -0.55]), 1.2, -0.2, k); jetAt(out, t + 0.3, R_IN([VALVE_X - 1.35, 0.55, -0.6]), 0.9, -0.1, k); }
      break;
    }
    case "mad": {
      const wAt = In(HATCH_X - 0.45, -0.3), tAt = In(HATCH_X + 0.25, -0.55);
      manL(out, cam, WITT, wAt, t, f >= W.thought - 2 ? "shock" : "nervous", { wave: 0.5, look: -1 }, [W.thought], 0.9);
      man(out, cam, THOM, tAt, t, f >= W.mad - 2 ? "dazed" : "shock", { look: -1, headTilt: shake(f, W.mad - 2, W.mad + 14) }, [W.mad], 0.9);
      bubble(out, cam, wAt, f, W.mad - 4, "mad", t, 0.7);
      jetAt(out, t, R_IN([VALVE_X - 0.05, 0.72, -0.55]), 1.1, -0.2, 1);
      break;
    }
    case "luckily": {
      const at = In(-0.15, -0.5);
      man(out, cam, BAUER, at, t, f >= W.understood - 2 ? "smile_closed" : "smile", { look: 0 }, [W.understood], 0.9);
      bubble(out, cam, at, f, W.understood - 2, "even", t, 0.6);
      break;
    }
    case "waited": {
      const bAt = In(-0.1, -0.45), wAt = In(0.7, -0.3), tAt = In(1.45, -0.55);
      man(out, cam, BAUER, bAt, t, f >= W.freezing - 2 ? "stern" : "smile_closed", { look: 1 }, [W.freezing], 1.0);
      man(out, cam, WITT, wAt, t, f >= W.freezing - 2 ? "pained" : "nervous", { look: -1, headTilt: f >= W.freezing ? q(0.04 * Math.sin(t * 40), 20) : 0 }, [W.freezing], 1.0);
      man(out, cam, THOM, tAt, t, f >= W.rose - 2 ? "nervous" : "dazed", { look: -1, headTilt: f >= W.freezing ? q(0.04 * Math.sin(t * 37 + 1), 20) : 0 }, [W.rose], 1.0);
      bubble(out, cam, bAt, f, W.hours - 4, "clock", t, 0.55, W.freezing - 2);
      if (f >= W.freezing - 2) { shiverAt(out, cam, t, wAt, 1.6, 0.7); shiverAt(out, cam, t + 0.5, tAt, 1.6, 0.7); }
      break;
    }
    case "presscard": {
      const u1 = q(clamp01((f - (W.pressing - 10)) / 30), 30), u2 = q(clamp01((f - (W.air - 4)) / 20), 20), ph = q(t % 20, 30);
      card(out, `press${u1}|${u2}|${ph}`, (p) => fxPressCard(p, u1, u2, ph), f, 1147);
      break;
    }
    case "doorcard": {
      const u = q(clamp01((f - (W.crowd - 8)) / 22), 22), ph = q(t % 20, 30);
      card(out, `door${u}|${ph}`, (p) => fxDoorCard(p, u, 0, 0, ph), f, 1306);
      break;
    }
    case "squeezecard": {
      const u = q(clamp01((f - (W.came - 6)) / (W.harder2 - W.came)), 60), ph = q(t % 20, 30);
      card(out, `sq${u}|${ph}`, (p) => fxSqueezeCard(p, u, ph), f, 1401);
      break;
    }
    case "bothcard": {
      const b = q(clamp01((f - (W.matched - 10)) / 24), 24), sw = q(clamp01((f - (W.door2 - 8)) / 14), 14), ph = q(t % 20, 30);
      card(out, `both${b}|${sw}|${ph}`, (p) => fxDoorCard(p, 1, b, sw, ph), f, 1566);
      break;
    }
    case "swung": {
      // the lid flies open, a burst of air; the three shoot up with it
      const tu = turret();
      if (f >= W.swung - 2) { const u = q(clamp01((f - W.swung + 2) / 40), 30); fxAt(out, `burst${u}`, 500, 500, (p) => fxAirBurst(p, u), [tu[0], tu[1] + 1.2 + 2.5 * u, tu[2]], 3.2, 3.2, { soft: true }); }
      const rise = (k: number) => { const x = Math.max(0, f - 1712 - k * 3); return UW[1] + REST[1] + RY + 0.2 + 0.0035 * x * x + 0.05 * x; };
      if (f >= 1712) {
        ([[BAUER, -0.1, 0.2, 0], [WITT, -0.75, -0.3, 1], [THOM, 0.55, -0.25, 2]] as const).forEach(([w, dx, dz, k]) => {
          const y = rise(k);
          if (y > UW[1] + UW_H + 1) return;
          riser(out, cam, w, [UW[0] + TUR_X + dx, y, UW[2] + dz], t, k === 0 ? "shock" : "relief_open");
          bubblesAt(out, t + k, [UW[0] + TUR_X + dx, y - 2.4, UW[2] + dz], 3, 0.7, k, 6);
        });
      }
      bubblesAt(out, t, tu, 5, 1.1, 7, 10);
      break;
    }
    case "surface": {
      // three heads pop up through the harbour surface with a splash, gasping
      const pts: [Who, number, number, number][] = [[BAUER, -9.2, 0.2, 0], [WITT, -10.4, -0.6, 3], [THOM, -8.0, -0.9, 5]];
      for (const [w, x, z, d] of pts) {
        const f0 = W.surface - 4 + d, up = clamp01((f - f0) / 6), y = D0 + WATER_Y - 1.75 + 0.55 * easeO(up) + 0.05 * Math.sin(t * 3 + d);
        if (f >= f0) man(out, cam, w, R_RV([STAITHE + x, 0, z]).map((v, i) => (i === 1 ? y : v)) as V3, t, f >= W.escaping - 2 ? (w === BAUER ? "laugh" : "relief_open") : "shock", { look: 0, wave: w === BAUER && f >= W.escaping - 2 ? q(0.6 + 0.3 * Math.sin(t * 9), 20) : undefined }, [W.escaping], 1.2);
        if (f >= f0 - 2) { const u = q(clamp01((f - f0 + 2) / 18), 18); if (u < 1) fxAt(out, `splash${u}`, 500, 400, (p) => fxSplash(p, u), R_RV([STAITHE + x, WATER_Y + 0.55, z + 0.4]), 1.8, 1.44, { soft: true }); }
      }
      break;
    }
    case "first": {
      // dripping wet on the quay; the people of Kiel cheer
      const bAt = Q(-3.6, HW + 2.6);
      man(out, cam, BAUER, bAt, t, f >= W.recorded - 2 ? "laugh" : "grin", { look: 0, wave: f >= W.recorded - 2 ? 0.8 : undefined }, [W.recorded], 1.6);
      man(out, cam, WITT, Q(-4.55, HW + 3.0), t, "relief", { look: 1 }, [], 1.6);
      man(out, cam, THOM, Q(-2.65, HW + 3.1), t, "relief_open", { look: -1 }, [], 1.6);
      for (const [k, x, z] of [[0, -5.2, HW + 1.2], [2, -4.4, HW + 0.6], [3, -2.9, HW + 0.7], [4, -2.0, HW + 1.3], [5, -6.0, HW + 1.9], [6, -1.3, HW + 2.0]] as const)
        man(out, cam, FOLK[k], Q(x, z), t, k % 2 ? "laugh" : "grin", { look: x < -3.6 ? 1 : -1, wave: q(Math.sin(t * 9 + k * 1.3), 30) }, [], 1.6);
      for (const [w, x] of [[BAUER, -3.6], [WITT, -4.8], [THOM, -2.4]] as const) { const ph = q((t * 0.9 + x) % 1, 20); fxAt(out, `drip${ph}`, 300, 300, (p) => fxSweat(p, ph), off(cam, Q(x, HW + 2.8), 0, 1.4, 0.3), 0.6); void w; }
      sparkAt(out, f, W.recorded - 2, off(cam, bAt, 0.55, 2.45, 0.3), 0.4);
      break;
    }
    case "raised": {
      // years later: people on the quay watch the old boat come up streaming water
      for (const [k, x, z] of [[1, 6.0, HW + 2.8], [3, 7.4, HW + 3.4], [6, 4.6, HW + 3.8]] as const)
        man(out, cam, FOLK[k], Q(x, z), t, f >= W.up - 2 ? "shock" : "neutral", { look: -1, wave: k === 3 && f >= W.up ? 0.7 : undefined }, [W.up], 1.6);
      const s2 = subAt(25, f);
      if (s2) for (const dx of [-2.4, 0.2, 2.6]) jetAt(out, t + dx, [s2.at[0] + dx, s2.at[1] - RY - 0.3, s2.at[2] + 0.6], 1.1, Math.PI / 2, 0.8);
      break;
    }
    case "ending": {
      const kAt = R_MU([2.3, 0, 5.0]);
      man(out, cam, KID, kAt, t, f >= W.oldest - 2 ? "laugh" : "grin", { look: -1, wave: f >= W.oldest - 2 ? 0.9 : 0.5 }, [W.oldest], 1.4);
      man(out, cam, MUM, R_MU([3.35, 0, 4.6]), t, "smile", { look: -1 }, [], 1.4);
      man(out, cam, OLD, R_MU([1.2, 0, 5.5]), t, f >= W.world - 2 ? "grin" : "smile_closed", { look: 1 }, [W.world], 1.4);
      sparkAt(out, f, W.oldest - 2, R_MU([-1.4, 3.0, 1.0]), 0.8);
      sparkAt(out, f, W.world - 2, R_MU([1.6, 3.2, 1.0]), 0.9);
      break;
    }
  }
  return out;
};
export { FPS };
void after; void profile; void bodySide; void fxBurst; void burst; void ROOM; void ROOM2; void CARD_AT; void cheerWave; void gyAt; void smooth01; void LB_; void ST_; void D0; void lensAt;
void fxSplash; void UW_H;
