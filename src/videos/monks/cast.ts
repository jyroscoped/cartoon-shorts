// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts, folk1783, LOUIS } from "../../engine/toon";
import { sparkle, fxBang, fxPuff, fxZap, fxFrizz, fxJar, fxNoCrown, fxCoil, fxBucketCard, fxConnectCard, fxHoseCard, fxGadgetCard } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, ROOM, ROOM2, MON, TRIB_Z, TRIB_H, GROWS, GN, GX, NMONK, monkAt, leapAt, jumpY } from "./story";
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
const lensAt = (cam: CamInfo, d: number, r: number, u: number): V3 => {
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

// ---------------- the cast of 1746 (our own caricatures, not likenesses) ----------------
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
/** the professor in Leiden: brown coat, powdered wig, stout */
const MUSS = who(900, { jacket: "#7a4a2e", pants: "#3a3040", boots: "#2b2730", hat: "hair", hair: "#f1ede4", build: "stout", buttons: "#e8c45a", skin: SKINS[1] }, "muss");
const WIG = "#f1ede4";
/** the Abbe Nollet: a black cassock, grey hair */
const NOLLET = who(901, { jacket: "#26222e", pants: "#26222e", dress: "#26222e", boots: "#1d1b22", hat: "hair", hair: "#b8b2a8", buttons: "#f4f1ea", skin: SKINS[0] }, "nollet");
const KING = who(902, LOUIS, "louis");
/** the royal guards: blue coats, white breeches and cross belts, tricorns */
const GUARDS: Who[] = Array.from({ length: 12 }, (_, v) => who(1000 + v, { jacket: "#2f4fa8", pants: "#f1ede4", boots: "#2b2730", hat: "tricorn", hatCol: "#1d1b22",
  belt: "#f1ede4", buttons: "#e8c45a", skin: SKINS[v % 4], moustache: v % 3 === 0 ? ["#3a2a20", "#8a5a2a"][v % 2] : undefined, build: v % 4 === 1 ? "stout" : "adult" }, `guard${v}`));
/** the Carthusian monks: white habits with hoods, a dark cord belt */
const MONKS: Who[] = Array.from({ length: 14 }, (_, v) => who(1100 + v, { jacket: "#ece6d8", pants: "#ece6d8", dress: "#ece6d8", boots: "#4a3426", hat: "hood", hatCol: ["#e4ddce", "#ece4d2", "#ddd6c6"][v % 3],
  belt: "#4a3426", skin: SKINS[v % 4], beard: v % 4 === 2 ? "#cfcac0" : v % 5 === 3 ? "#5a3b2a" : undefined, build: v % 5 === 1 ? "stout" : "adult" }, `monk${v}`));
const COURT: Who[] = Array.from({ length: 16 }, (_, v) => who(1200 + v, folk1783(v), `court${v}`));

// ---------------- moments ----------------
/** a zap at `at`, age from f0 over 10 frames */
const zap = (out: Stage, f: number, f0: number, at: V3, size = 0.9, seed = 1) => {
  const u = (f - f0) / 10;
  if (u < 0 || u >= 1) return;
  const uu = q(u, 10);
  fxAt(out, `zap${uu}|${seed}`, 500, 500, (p) => fxZap(p, uu, seed), at, size);
};
/** frizzled hair and smoke over someone's head (after a shock) */
const frizz = (out: Stage, cam: CamInfo, at: V3, col: string, t: number, k = 1, up = 1.8) => {
  const ph = q((t * 0.8) % 1, 16);
  fxAt(out, `frizz${col}|${ph}`, 400, 300, (p) => fxFrizz(p, col, ph), off(cam, at, 0, up * k, 0.1), 0.72 * k, 0.54 * k);
};
/** a jar in someone's hand (screen right of them), glow 0..1 */
const heldJar = (out: Stage, cam: CamInfo, at: V3, glow = 0, side = 1, up = 1.0) => {
  const g = q(glow, 4);
  fxAt(out, `jar${g}`, 300, 420, (p) => fxJar(p, g), off(cam, at, side * 0.34, up, 0.3), 0.24, 0.336);
};
const sparkAt = (out: Stage, f: number, f0: number, at: V3, size = 0.35) => {
  const u = (f - f0) / 14;
  if (u < 0 || u >= 1) return;
  const pop = q(Math.sin(Math.PI * u), 12);
  fxAt(out, `spk${pop}`, 200, 200, (p) => sparkle(p, 100, 100, 70 * pop + 2, "#fff3b0"), at, size);
};
/** a word-timed bubble with a crown struck out, over someone's head */
const noCrown = (out: Stage, cam: CamInfo, f: number, f0: number, at: V3) => {
  if (f < f0) return;
  const pop = q(easeO((f - f0) / 8), 20);
  fxAt(out, `nocrown${pop}`, 400, 400, (p) => fxNoCrown(p, pop), off(cam, at, 0.55, 2.35, 0.2), 0.62);
};
/** the head shake of a firm "no" (headTilt) */
const shake = (f: number, f0: number, f1: number) => (f < f0 || f > f1 ? 0 : q(0.14 * Math.sin((f - f0) * 0.75), 20));

// ---------------- crowds ----------------
/** the guards' three rows of sixty, hand in hand (arms out to the neighbours); slide = metres still to march in */
const guards = (out: Stage, cam: CamInfo, t: number, f: number, ex: (k: number, d: number) => Expr, leap = 0, frz = false, slide = 0) => {
  let k = 0;
  for (const z of GROWS) for (let i = 0; i < GN; i++, k++) {
    const x = -GX + (i * 2 * GX) / (GN - 1) - slide, w = GUARDS[(i * 5 + k) % GUARDS.length];
    const d = cam.pos.distanceTo(tmp.set(x, D0 + 1.2, z));
    if (d < 2.6 || d > 90) continue;
    const at: V3 = [x, gyAt(x, z) + leap * (0.8 + 0.4 * hh(k, 4)), z];
    if (slide > 0.05) { walker(out, cam, w, at, 1, 0, 1.4, t, ex(k, d)); continue; }
    add(out, cam, w, at, { mode: "stand", expr: ex(k, d), blink: d < 12 ? lidAt(t, w.i + k) : 0, look: 0, wave: leap > 0.05 ? 0.95 : 0.3 }, { noBlob: d > 30 });
    if (frz && d < 9) frizz(out, cam, at, "#5a3b2a", t + k * 0.3, 0.8, 2.45);
  }
};
/** the ring of monks round the meadow */
const monks = (out: Stage, cam: CamInfo, t: number, ex: (k: number, d: number) => Expr, leap = 0, frz = false) => {
  for (let k = 0; k < NMONK; k++) {
    const p0 = monkAt(k), d = cam.pos.distanceTo(tmp.set(p0[0], D0 + 1.2, p0[2]));
    if (d < 2.6 || d > 120) continue;
    const w = MONKS[(k * 3) % MONKS.length], at: V3 = [p0[0], D0 + leap * (0.8 + 0.4 * hh(k, 6)), p0[2]];
    add(out, cam, w, at, { mode: "stand", expr: ex(k, d), blink: d < 12 ? lidAt(t, w.i + k) : 0, look: 0, wave: leap > 0.05 ? 0.95 : 0.3 }, { noBlob: d > 30 });
    if (frz && d < 9) frizz(out, cam, at, "#e4ddce", t + k * 0.37, 0.9);
  }
};
/** the king on his stand, a few of the court beside him, more behind the rope line */
const court = (out: Stage, cam: CamInfo, t: number, kingEx: Expr, ex: (k: number) => Expr, cheer = false) => {
  const ky = D0 + TRIB_H;
  man(out, cam, KING, [0, ky, TRIB_Z - 1.2], t, kingEx, { look: 0, wave: kingEx === "laugh" ? q(0.7 + 0.2 * Math.sin(t * 8), 20) : undefined });
  for (let k = 0; k < 6; k++) { const x = (k < 3 ? -1 : 1) * (2.6 + 2.4 * (k % 3)), w = COURT[k]; add(out, cam, w, [x, ky, TRIB_Z - 1.0 - (k % 2) * 1.5], { mode: "stand", expr: ex(k), blink: lidAt(t, w.i), look: x > 0 ? -1 : 1, wave: cheer ? cheerWave(t, k, true) : undefined }, { noBlob: true }); }
  for (let k = 0; k < 22; k++) {
    const w = COURT[(k + 6) % COURT.length], x = -16 + ((k * 7.3) % 32) + 0.6 * (hh(k, 2) - 0.5), z = 7.6 + 1.3 * Math.floor(hh(k, 5) * 2.2) + 0.3 * hh(k, 6);
    if (cam.pos.distanceTo(tmp.set(x, D0 + 1.2, z)) < 4) continue;
    man(out, cam, w, [x, gyAt(x, z), z], t, ex(k + 6), { look: x > 0 ? -1 : 1, wave: cheer ? cheerWave(t, k, true) : undefined });
  }
};
const easeIn = (u: number) => clamp01(u) ** 2;
void easeIn;

// ---------------- places ----------------
const MO_ = R_(MON);
const NOL_SQ: V3 = [-15.7, D0, 0.7], G0: V3 = [-GX, D0, 0];
const NOL_MON = MO_([-0.95, 0, 25.5]), M0 = monkAt(0);
const JARBALL = LB_([-0.6, 1.44, -2.7]);

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  const calm = (k: number): Expr => (["neutral", "smile_closed", "neutral", "nervous", "smile_closed", "neutral"] as Expr[])[k % 6];
  const leap = leapAt(id, f);
  switch (s.crowd) {
    case "hook": {
      const after = f >= W.jumped - 2;
      monks(out, cam, t, (k) => (leap > 0.02 ? "shock" : after ? (k % 3 ? "dazed" : "shock") : calm(k)), leap, after);
      man(out, cam, NOLLET, NOL_MON, t, after ? "grin" : "smile_closed", { look: 1 });
      heldJar(out, cam, NOL_MON, after ? 0 : 1);
      zap(out, f, W.jumped - 3, toCam(cam, [M0[0], D0 + 1.1, M0[2]], 0.3), 1.2, 2);
      break;
    }
    case "lab": case "crank": {
      const cranking = q(0.55 + 0.25 * Math.sin(t * 9), 20);
      if (s.crowd === "crank" && f >= W.glass - 3) {
        // the jar, close: little sparks crawl over the brass ball as it fills
        if ((f % 9) < 5) sparkAt(out, f, f - (f % 9), toCam(cam, JARBALL, 0.05), 0.12);
        break;
      }
      man(out, cam, MUSS, LB_([-1.85, 0, -1.7]), t, f >= W.stored - 2 ? "grin" : "smile", { look: -1, wave: cranking }, [W.stored]);
      if (f % 7 < 4) sparkAt(out, f, f - (f % 7), LB_([-2.3, 1.31, -2.55]), 0.14);
      break;
    }
    case "zap": {
      const hit = f >= W.it - 2, at = LB_([-1.1, 0, -1.95]);
      man(out, cam, MUSS, at, t, hit ? "shock" : "nervous", { look: -1, wave: hit ? 0.95 : 0.6 }, [W.it], 1.6);
      zap(out, f, W.it - 2, toCam(cam, JARBALL, 0.1), 0.9, 3);
      if (hit && f > W.it + 2) frizz(out, cam, at, WIG, t);
      break;
    }
    case "letter": {
      const at = LB_([1.3, 0, -1.25]), no = f >= W.would - 2;
      man(out, cam, MUSS, at, t, f >= W.france - 2 ? "stern" : no ? "stern" : f >= W.shock - 2 ? "pained" : "dazed",
        { look: -1, prop: "paper", headTilt: shake(f, W.not - 2, W.says) }, [W.shock, W.would]);
      frizz(out, cam, at, WIG, t);
      noCrown(out, cam, f, W.france - 3, at);
      break;
    }
    case "nollet": {
      if (f < W.builds - 3) {
        const at = ST_([-0.4, 0, -1.3]);
        man(out, cam, NOLLET, at, t, f >= W.letter - 2 ? "grin" : f >= W.nollet - 2 ? "smile" : "neutral", { look: 1, prop: "paper" }, [W.nollet, W.letter]);
      } else {
        const at = ST_([-0.95, 0, -1.9]);
        man(out, cam, NOLLET, at, t, "grin", { look: 1, wave: 0.7 }, [W.own], 1.5);
        heldJar(out, cam, at, 0.6);
        sparkAt(out, f, W.own - 2, off(cam, at, 0.34, 1.32, 0.35), 0.22);
      }
      break;
    }
    case "court": {
      const slide = 30 * (1 - smooth01((f - (W.lines - 6)) / 42));
      court(out, cam, t, f >= W.guards - 2 ? "grin" : "smile_closed", (k) => (k % 3 ? "smile_closed" : "smile"));
      if (f >= W.lines - 6) guards(out, cam, t, f, (k) => (f >= W.hand - 2 ? (k % 4 ? "stern" : "nervous") : "stern"), 0, false, slide);
      if (f < W.hand - 3) man(out, cam, NOLLET, NOL_SQ, t, "smile", { look: 1 });
      break;
    }
    case "spark": {
      const hit = f >= W.spark - 2;
      if (f < W.hundred3 - 3) {
        man(out, cam, NOLLET, NOL_SQ, t, hit ? "grin" : "smile_closed", { look: 1, wave: 0.6 }, [W.spark], 1.6);
        heldJar(out, cam, NOL_SQ, hit ? 0 : 1, 1, 1.1);
        guards(out, cam, t, f, (k) => (k === 0 && hit ? "shock" : "stern"), 0);
        zap(out, f, W.spark - 2, toCam(cam, [G0[0] - 0.4, D0 + 1.1, G0[2] + 0.3], 0.3), 1.0, 4);
        if (hit) frizz(out, cam, G0, "#5a3b2a", t, 0.8, 2.45);
      } else {
        guards(out, cam, t, f, (k) => (leap > 0.02 ? "shock" : f >= W.together ? (k % 3 ? "dazed" : "shock") : "nervous"), leap, f >= W.leap);
        court(out, cam, t, f >= W.together ? "laugh" : "shock", (k) => (f >= W.together ? (k % 2 ? "laugh" : "grin") : "shock"), f >= W.together);
        man(out, cam, NOLLET, NOL_SQ, t, "grin", { look: 1, wave: 0.8 });
      }
      break;
    }
    case "dazed": {
      guards(out, cam, t, f, (k, d) => (d < 6 ? "dazed" : k % 2 ? "dazed" : "pained"), 0, true);
      break;
    }
    case "monastery": {
      monks(out, cam, t, (k) => calm(k));
      if (f < W.circle - 3) {
        // he walks the outside of the ring paying out the wire, a coil over his shoulder
        const u = smooth01((f - 773) / 100), a = Math.PI / 2 + 0.75 * (1 - u), r = 25.6;
        const at: V3 = [MON[0] + r * Math.cos(a), D0, MON[2] + r * Math.sin(a)];
        if (u < 1) walker(out, cam, NOLLET, at, Math.sin(a), -Math.cos(a), 1.0, t, "smile"); else man(out, cam, NOLLET, at, t, "grin", { look: 1 });
        fxAt(out, "coil", 300, 300, (p) => fxCoil(p), off(cam, at, -0.18, 1.45, 0.2), 0.42);
      }
      break;
    }
    case "ring": {
      const hit = f >= W.monk - 2, jumped = f >= W.jumps - 2;
      monks(out, cam, t, (k, d) => (leap > 0.02 ? "shock" : jumped ? (k % 3 ? "dazed" : "shock") : k === 0 && hit ? "shock" : d < 6 ? "nervous" : calm(k)), leap, jumped);
      if (f < W.whole2 - 3) {
        man(out, cam, NOLLET, NOL_MON, t, hit ? "grin" : "smile", { look: 1, wave: 0.6 }, [W.monk], 1.6);
        heldJar(out, cam, NOL_MON, hit ? 0 : 1, 1, 1.1);
        zap(out, f, W.monk - 2, toCam(cam, [M0[0], D0 + 1.1, M0[2]], 0.3), 0.8, 5);
      } else man(out, cam, NOLLET, NOL_MON, t, "grin", { look: 1 });
      if (f >= W.at - 3) for (let k = 0; k < 6; k++) { const u = (f - W.at + 3) / 16; if (u < 1) { const uu = q(u, 16), p0 = monkAt(k * 8 + 2); fxAt(out, `puffD${uu}`, 300, 300, (p) => fxPuff(p, uu, "214,200,160"), [p0[0], D0 + 0.25, p0[2]], 0.9 + 0.5 * uu, 0.7 + 0.4 * uu, { soft: true }); } }
      break;
    }
    case "luckily": {
      monks(out, cam, t, (k) => (k % 3 ? "dazed" : "pained"), 0, true);
      man(out, cam, NOLLET, NOL_MON, t, f >= W.fast - 2 ? "laugh" : "grin", { look: -1, prop: "paper", wave: q(0.4 + 0.2 * Math.sin(t * 10), 20) }, [W.fast], 1.6);
      sparkAt(out, f, W.travels - 2, off(cam, NOL_MON, -0.45, 1.9, 0.3), 0.3);
      sparkAt(out, f, W.fast - 2, off(cam, NOL_MON, 0.5, 2.0, 0.3), 0.36);
      break;
    }
    case "unluckily": {
      monks(out, cam, t, (k, d) => (d < 6 ? "dazed" : k % 2 ? "dazed" : "pained"), 0, true);
      break;
    }
    case "bucketcard": {
      const fill = q(smooth01((f - (W.bucket - 4)) / 30), 22), block = q(smooth01((f - (W.stops - 4)) / 20), 16), ph = q(t % 20, 30);
      card(out, `bucket${fill}|${block}|${ph}`, (p) => fxBucketCard(p, fill, block, ph), f, 1163);
      break;
    }
    case "connectcard": {
      const wire = q(smooth01((f - (W.connect - 3)) / 30), 30), rush = q(clamp01((f - (W.rushes - 3)) / 24), 24), ph = q(t % 20, 30);
      card(out, `connect${wire}|${rush}|${ph}`, (p) => fxConnectCard(p, wire, rush, ph), f, 1262);
      break;
    }
    case "hosecard": {
      const tap = q(smooth01((f - (W.open - 2)) / 10), 10), gush = q(smooth01((f - (W.open + 1)) / 5), 10), ph = q(t % 20, 30);
      card(out, `hose${tap}|${gush}|${ph}`, (p) => fxHoseCard(p, tap, gush, ph), f, 1342);
      break;
    }
    case "pulse": {
      const after = f >= W.circle2 - 2;
      monks(out, cam, t, (k) => (leap > 0.02 ? "shock" : after ? "dazed" : calm(k)), leap, false);
      man(out, cam, NOLLET, NOL_MON, t, after ? "laugh" : "grin", { look: 1 });
      break;
    }
    case "named": {
      if (f < W.zapped - 3) {
        const at = ST_([-0.5, 0, -1.3]);
        man(out, cam, NOLLET, at, t, f >= W.leyden - 2 ? "grin" : "smile", { look: 1, wave: 0.9 }, [W.leyden], 1.5);
        heldJar(out, cam, at, 0.5, 1, 1.55);
        sparkAt(out, f, W.leyden - 2, off(cam, at, 0.34, 1.95, 0.35), 0.3);
      } else {
        const at = LB_([-1.1, 0, -1.95]);
        man(out, cam, MUSS, at, t, f >= W.zapped - 1 ? "shock" : "nervous", { look: -1, wave: 0.95 }, [W.zapped], 1.6);
        zap(out, f, W.zapped - 1, toCam(cam, JARBALL, 0.1), 0.9, 6);
        if (f > W.zapped + 3) frizz(out, cam, at, WIG, t);
      }
      break;
    }
    case "gadgetcard": {
      const n = q(clamp01((f - (W.capacitors - 4)) / (W.own2 - W.capacitors + 4)), 40), ph = q(t % 20, 30);
      card(out, `gadget${n}|${ph}`, (p) => fxGadgetCard(p, n, ph), f, 1674);
      break;
    }
    case "refuse": {
      const at = LB_([1.3, 0, -1.25]);
      man(out, cam, MUSS, at, t, f >= W.would2 - 2 ? "stern" : "neutral", { look: -1, headTilt: shake(f, W.not2 - 2, W.shock2 + 8) }, [W.would2]);
      noCrown(out, cam, f, W.france2 - 3, at);
      break;
    }
    case "ending": {
      const hit = f >= W.handed - 2, jumped = f >= W.instead - 2;
      guards(out, cam, t, f, (k, d) => (leap > 0.02 ? "shock" : jumped ? (k % 3 ? "dazed" : "shock") : k === 0 && hit ? "shock" : d < 7 ? "nervous" : "dazed"), leap, true);
      man(out, cam, NOLLET, NOL_SQ, t, hit ? "grin" : "smile", { look: 1, wave: 0.6 }, [W.handed], 1.6);
      heldJar(out, cam, NOL_SQ, hit ? 0 : 1, 1, 1.1);
      zap(out, f, W.handed - 2, toCam(cam, [G0[0] - 0.4, D0 + 1.1, G0[2] + 0.3], 0.3), 1.0, 7);
      court(out, cam, t, f >= W.kings - 2 ? "laugh" : "grin", (k) => (k % 2 ? "laugh" : "grin"), f >= W.kings - 2);
      break;
    }
  }
  return out;
};
export { FPS };
void after; void lensAt; void fxBang; void profile; void bodySide; void fxBurst; void burst; void ROOM; void CARD_AT; void jumpY;
