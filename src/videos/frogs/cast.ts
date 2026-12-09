// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxBang, fxBubble, fxCross, fxCheck, fxFrogLeg, fxFrog, fxBulb, fxWoodCard, fxMetalCard, fxTankCard, fxTankCard2, fxLetterCard, fxNerveCard } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, TER, STUDY, LAB, PILE, STAND, RAIL_Z, RAIL_H } from "./story";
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
const Tr = R_(TER), Sm = R_(STUDY), Lm = R_(LAB);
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
/** Galvani: a powdered white wig, a red-brown coat with brass buttons, cream breeches */
const GALVANI = who(900, { jacket: "#8a3a2e", pants: "#e8dfc8", boots: "#2b2730", hat: "franklin", hair: "#ece8e0", buttons: "#e8c45a", skin: SKINS[0] } as Outfit, "galvani");
/** Volta: dark curly hair, a blue coat, a long face, taller */
const VOLTA = who(901, { jacket: "#2f4f8a", pants: "#3a3440", boots: "#2b2730", hat: "franklin", hair: "#3a2a22", buttons: "#d9dde0", skin: SKINS[1] } as Outfit, "volta");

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
/** frog legs on a brass hook, the hook top at `at`: kick 0..1, swing (rad) */
const legs = (out: Stage, at: V3, kick: number, swing: number, size = 0.32) => {
  const k = q(kick, 12), sw = q(swing, 40);
  // the 400 x 400 card's hook top is at (200, 40): centre the card so that point lands on `at`
  fxAt(out, `leg${k}|${sw}`, 400, 400, (p) => fxFrogLeg(p, k, sw), [at[0], at[1] - size * 0.4, at[2]], size);
};
/** a kick on cue: 0 before f0, a fast kick out and a slower settle, a few twitches after */
const kickAt = (f: number, f0: number) => {
  const x = f - f0;
  if (x < 0) return 0;
  if (x < 4) return x / 4;
  if (x < 16) return 1 - 0.6 * ((x - 4) / 12);
  return Math.max(0, 0.4 * Math.exp(-(x - 16) / 14) * (0.6 + 0.4 * Math.cos((x - 16) * 0.9)));
};
const frogAt = (out: Stage, at: V3, pose: number, t: number, size = 0.3) =>
  fxAt(out, `frog${pose}|${Math.floor(t * 30) % 70 < 3 ? 1 : 0}`, 400, 400, (p) => fxFrog(p, pose, t), at, size);

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  /** the railing's top rail at x on the terrace (hooks hang just in front of it) */
  const railTop = (x: number): V3 => Tr([x, RAIL_H - 0.02, RAIL_Z + 0.24]);
  switch (s.crowd) {
    case "hook": {
      man(out, cam, VOLTA, Lm([0.05, 0, -2.15]), t, f >= W.legs - 2 ? "laugh" : f >= W.argument - 2 ? "grin" : "smile", { look: -1 }, [W.argument, W.legs], 1.2);
      sparkAt(out, f, W.battery - 2, [PILE[0] + 0.27, PILE[1] + 0.12, PILE[2] + 0.16], 0.16);
      sparkAt(out, f, W.argument - 2, [PILE[0] + 0.27, PILE[1] + 0.12, PILE[2] + 0.16], 0.14);
      lensPop(out, cam, f, W.frog - 2, 96, "legpop", (pop) => (p) => { p.g.save(); p.g.translate(200, 200); p.g.scale(pop, pop); p.g.translate(-200, -200); fxFrogLeg(p, kickAt(f, W.legs - 2), 0); p.g.restore(); }, 1.6, -0.18, 0.2, 0.42);
      break;
    }
    case "city": {
      const at = Tr([-0.7, 0, -4.4]);
      man(out, cam, GALVANI, at, t, f >= W.galvani - 2 ? "smile" : "smile_closed", { look: 1, wave: f >= W.galvani - 2 && f < W.galvani + 26 ? 0.8 : undefined }, [W.galvani], 1.6);
      bubble(out, cam, f, W.muscles - 2, at, "frogleg", t, 0.75);
      break;
    }
    case "railing": {
      // Galvani at the railing, right of the hooks; the legs appear one by one as he hangs them
      const at = Tr([0.3, 0, -5.15]);
      const hang = [W.hung, W.frog2 + 4, W.iron - 2];
      man(out, cam, GALVANI, at, t, f >= W.kicked - 2 ? "shock" : f >= W.touched - 2 ? "neutral" : "smile", { look: -1, prop: null }, [W.touched, W.kicked], 1.2);
      [-1.25, -0.75, -0.25].forEach((x, k) => {
        if (f < hang[k]) return;
        const drop = clamp01((f - hang[k]) / 6), bob = 0.08 * Math.sin((f - hang[k]) * 0.35) * Math.exp(-(f - hang[k]) / 30);
        const top = railTop(x); top[1] += 0.12 * (1 - drop);
        if (k === 0) {
          // the first leg's hook swings back until it touches the iron of the top rail, then the leg kicks
          const sw = f < W.touched - 8 ? bob : -0.28 * clamp01((f - W.touched + 8) / 8);
          legs(out, top, kickAt(f, W.kicked - 2), sw, 0.34);
          if (f >= W.kicked - 2) sparkAt(out, f, W.kicked - 2, [top[0], top[1] + 0.02, top[2] + 0.05], 0.16);
          sparkAt(out, f, W.touched + 6, [top[0] + 0.02, top[1] + 0.02, top[2] + 0.05], 0.1);
        } else legs(out, top, 0, bob, 0.34);
      });
      if (f >= W.kicked - 2) lensPop(out, cam, f, W.kicked - 2, 385, "bang", (pop) => (p) => fxBang(p, pop), 2.2, 0.32, 0.5, 0.38);
      break;
    }
    case "woodcard": { const u = q(clamp01((f - 387) / (W.nothing + 12 - 387)), 40); card(out, `wood${u}|${q(t % 20, 30)}`, (p) => fxWoodCard(p, u, t % 20), f, 385); break; }
    case "study": {
      const at = Sm([-0.55, 0, -1.3]);
      man(out, cam, GALVANI, at, t, f >= W.animal - 2 ? "laugh" : f >= W.thrilled - 2 ? "grin" : "smile", { look: 1, wave: f >= W.thrilled - 2 && f < W.frog3 ? 0.9 : f >= W.legs3 - 2 ? 0.7 : undefined }, [W.thrilled, W.animal], 1.2);
      bubble(out, cam, f, W.frog3 - 2, at, "frogbolt", t, 0.7, W.animal - 6);
      bubble(out, cam, f, W.living - 2, at, "frogbattery", t, 0.62);
      sparkAt(out, f, W.electricity - 2, off(cam, at, 0.6, 2.4, 0.3), 0.3);
      break;
    }
    case "voltaread": {
      const at = Lm([-0.3, 0, -2.0]);
      man(out, cam, VOLTA, at, t, f >= W.copied - 2 ? "grin" : f >= W.paper - 2 ? "stern" : "neutral", { look: -1, prop: f < W.copied - 2 ? "paper" : null }, [W.paper, W.copied], 1.2);
      if (f >= W.copied + 4) legs(out, [STAND[0] - 0.02, STAND[1] + 0.45, STAND[2]], 0, 0.06 * Math.sin(t * 2), 0.18);
      sparkAt(out, f, W.experiment - 2, [STAND[0], STAND[1] + 0.35, STAND[2] + 0.1], 0.18);
      break;
    }
    case "luckily": {
      man(out, cam, VOLTA, Lm([-1.0, 0, -1.95]), t, f >= W.kicked2 - 2 ? "laugh" : "smile", { look: -1 }, [W.kicked2], 1.2);
      legs(out, [STAND[0] - 0.02, STAND[1] + 0.45, STAND[2]], kickAt(f, W.kicked2 - 2), 0, 0.18);
      sparkAt(out, f, W.kicked2 - 2, [STAND[0], STAND[1] + 0.12, STAND[2] + 0.06], 0.1);
      break;
    }
    case "unluckily": {
      const at = Lm([0.0, 0, -2.0]);
      man(out, cam, VOLTA, at, t, f >= W.nothing2 - 2 ? "grin" : f >= W.decided - 2 ? "stern" : "smile", { look: 0, wave: f >= W.decided - 2 && f < W.nothing2 ? 0.5 : undefined }, [W.decided, W.nothing2], 1.2);
      bubble(out, cam, f, W.volta2 - 2, at, "frogbolt", t, 0.62);
      lensPop(out, cam, f, W.nothing2 - 3, 870, "cross", (pop) => (p) => fxCross(p, pop), 2.4, 0.34, 0.62, 0.34);
      break;
    }
    case "metalcard": { const u = q(clamp01((f - W.you) / (W.current + 8 - W.you)), 50); card(out, `metal${u}|${q(t % 20, 30)}`, (p) => fxMetalCard(p, u, t % 20), f, 870); break; }
    case "tankcard": { const u = q(clamp01((f - W.think) / (W.wiggles - W.think)), 50); card(out, `tank${u}|${q(t % 20, 30)}`, (p) => fxTankCard(p, u, t % 20), f, 967); break; }
    case "tankcard2": { const u = q(clamp01((f - W.brass2 + 20) / (W.wiggled - W.brass2 + 20)), 50); card(out, `tank2${u}|${q(t % 20, 30)}`, (p) => fxTankCard2(p, u, t % 20), f, 1110); break; }
    case "nofrogs": {
      man(out, cam, VOLTA, Lm([-0.4, 0, -2.05]), t, f >= W.entirely - 2 ? "grin" : "smile_closed", { look: -1, wave: f >= W.frogs2 - 2 && f < W.entirely + 8 ? 0.9 : undefined }, [W.entirely], 1.2);
      // the leg slides off to the left and is gone
      const u = clamp01((f - W.frogs2 + 2) / 14);
      if (u < 1) legs(out, [STAND[0] - 0.02 - 0.9 * u * u, STAND[1] + 0.45, STAND[2]], 0, 0.3 * u, 0.18);
      lensPop(out, cam, f, W.entirely - 2, 1290, "cross", (pop) => (p) => fxCross(p, pop), 2.4, -0.3, 0.55, 0.3);
      break;
    }
    case "stack": {
      man(out, cam, VOLTA, Lm([-0.3, 0, -1.95]), t, f >= W.pushed - 2 ? "laugh" : f >= W.tall - 2 ? "grin" : "smile", { look: -1 }, [W.tall, W.pushed], 1.2);
      // a small puff of sparkle as each cell lands, and the big spark when it is live
      if (f >= W.pushed - 2) sparkAt(out, f, W.pushed - 2, [PILE[0] + 0.27, PILE[1] + 0.08, PILE[2] + 0.14], 0.3);
      sparkAt(out, f, W.steady, [PILE[0] + 0.27, PILE[1] + 0.08, PILE[2] + 0.14], 0.22);
      sparkAt(out, f, W.itself - 2, [PILE[0] + 0.05, PILE[1] + 0.55, PILE[2] + 0.05], 0.22);
      if (f >= W.pushed - 2) lensPop(out, cam, f, W.pushed - 2, 1523, "bolt", (pop) => (p) => fxCheck(p, pop), 2.4, 0.38, 0.62, 0.3);
      break;
    }
    case "lettercard": { const u = q(clamp01((f - W.wrote + 10) / (W.arrived + 4 - W.wrote + 10)), 50); card(out, `letter${u}|${q(t % 20, 30)}`, (p) => fxLetterCard(p, u, t % 20), f, 1523); break; }
    case "galvanism": {
      const at = Sm([-0.6, 0, -1.3]);
      man(out, cam, GALVANI, at, t, f >= W.rival - 2 ? "laugh" : f >= W.galvanism - 2 ? "shock" : f >= W.name - 2 ? "neutral" : "smile_closed", { look: 1, wave: f >= W.rival - 2 ? 0.8 : undefined }, [W.name, W.galvanism, W.rival], 1.2);
      bubble(out, cam, f, W.galvanism - 3, at, "pile", t, 0.62);
      sparkAt(out, f, W.galvanism - 2, off(cam, at, 0.1, 2.05, 0.3), 0.3);
      break;
    }
    case "nervecard": { const u = q(clamp01((f - W.twist) / (W.signals + 10 - W.twist)), 50); card(out, `nerve${u}|${q(t % 20, 30)}`, (p) => fxNerveCard(p, u, t % 20), f, 1758); break; }
    case "ending": {
      const at = Tr([0.05, 0, -4.9]);
      man(out, cam, GALVANI, at, t, f >= W.anything - 2 ? "laugh" : f >= W.half - 2 ? "grin" : "smile", { look: -1, wave: f >= W.right - 2 && f < W.the ? 0.7 : undefined }, [W.half, W.anything], 1.2);
      // a live frog on the top rail, hopping on "electric", smug at the end
      const hop = f >= W.electric - 2 && f < W.electric + 10 ? Math.sin(((f - W.electric + 2) / 12) * Math.PI) * 0.12 : 0;
      const fr = railTop(-1.05); fr[1] += 0.11 + hop;
      frogAt(out, fr, f >= W.anything - 2 ? 2 : f >= W.electric - 2 && f < W.not ? 1 : 0, t, 0.26);
      sparkAt(out, f, W.electric - 2, [fr[0], fr[1] + 0.12, fr[2] + 0.05], 0.2);
      // a bulb near the frog: a flicker, then nothing
      if (f >= W.enough - 4) {
        const k = f - W.enough + 4, lit = k < 18 && (k % 5 < 2) ? 0.6 : 0;
        lensPop(out, cam, f, W.enough - 4, TOTAL_F, `bulb${lit}`, (pop) => (p) => fxBulb(p, pop, lit), 2.2, -0.24, 0.12, 0.3);
      }
      break;
    }
  }
  return out;
};
const TOTAL_F = 2045;
export { FPS };
void after; void bodySide; void fxBurst; void CARD_AT; void cheerWave; void gyAt; void smooth01; void D0; void fxCross; void fxCheck; void blank; void Sm; void Lm; void burst; void ROOTS;
