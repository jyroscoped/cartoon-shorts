// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxBang, fxBubble, fxCheck, fxWind, fxPuff, galloper, fxIdeaCard, fxAirCard, fxUmbrellaCard, fxSideCard, fxSizeCard, fxRouteCard, fxPrintCard, fxModelCard } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, STUDY, PARK, DECK_Y, TOTAL, wagonX, horseX, HORSES } from "./story";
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
const Pk = R_(PARK), Sm = R_(STUDY);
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
/** a card whose drawing runs u = (f - a) / len, clamped */
const runCard = (out: Stage, key: string, fn: (p: Pen, u: number, t: number) => void, f: number, t: number, f0: number, a: number, len: number) => {
  const u = q(clamp01((f - a) / len), 60), tt = q(t % 20, 30);
  card(out, `${key}${u}|${tt}`, (p) => fn(p, u, tt), f, f0);
};
/** someone standing (front view), with blinks across expression swaps */
const man = (out: Stage, cam: CamInfo, w: Who, at: V3, t: number, expr: Expr, more: Partial<FrontOpts> = {}, swaps: number[] = [], near = 2.2) =>
  add(out, cam, w, at, { mode: "stand", expr, blink: lidAt(t, w.i, swaps.map((s) => s / FPS)), look: 0, ...more }, { near });

// ---------------- the cast (our own caricatures, not likenesses) ----------------
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
/** Stevin: a dark flat cap, a brown scholar's coat, a short pointed beard */
const STEVIN = who(900, { jacket: "#6a4a36", pants: "#3a3440", boots: "#2b2730", hat: "cap", cap: "#2a2630", hair: "#5a3a2a", beard: "#5a3a2a", buttons: "#e8b440", skin: SKINS[0] } as Outfit, "stevin");
/** Prince Maurice: a broad black hat with an orange plume, black doublet, an orange sash, a moustache */
const PRINCE = who(901, { jacket: "#2a2a34", pants: "#2a2a34", boots: "#4a2e22", hat: "brim", hatCol: "#1d1b22", plume: "#f08a24", sash: "#f08a24", moustache: "#7a4a2a", hair: "#7a4a2a", buttons: "#e8b440", sword: true, skin: SKINS[1] } as Outfit, "prince");
/** the guests: lords and ladies in their best */
const GUESTS: Who[] = [
  who(910, { jacket: "#8a2a3a", pants: "#3a3440", boots: "#2b2730", hat: "brim", hatCol: "#2a2630", plume: "#f4f1ea", moustache: "#3a2a22", skin: SKINS[2] } as Outfit, "g0"),
  who(911, { jacket: "#3a6a8a", pants: "#3a6a8a", boots: "#2b2730", hat: "bonnet", dress: "#4a7aa8", hair: "#c98a4a", skin: SKINS[0] } as Outfit, "g1"),
  who(912, { jacket: "#4a6a3a", pants: "#3a3440", boots: "#2b2730", hat: "tophat", hatCol: "#3a3440", beard: "#8a8a8a", build: "stout", skin: SKINS[1] } as Outfit, "g2"),
  who(913, { jacket: "#8a5a9a", pants: "#8a5a9a", boots: "#2b2730", hat: "pouf", dress: "#9a6aaa", hair: "#3a2a22", skin: SKINS[3] ?? SKINS[1] } as Outfit, "g3"),
  who(914, { jacket: "#c9a040", pants: "#5a4a3a", boots: "#2b2730", hat: "brim", hatCol: "#5a3a2a", moustache: "#c9a060", skin: SKINS[0] } as Outfit, "g4"),
  who(915, { jacket: "#c86a5a", pants: "#c86a5a", boots: "#2b2730", hat: "bonnet", dress: "#d87a6a", hair: "#7a4a30", skin: SKINS[2] } as Outfit, "g5"),
  who(916, { jacket: "#2a4a6a", pants: "#2a2a34", boots: "#2b2730", hat: "tricorn", hatCol: "#1d1b22", hair: "#ece8e0", skin: SKINS[1] } as Outfit, "g6"),
  who(917, { jacket: "#5a7a5a", pants: "#5a7a5a", boots: "#2b2730", hat: "bonnet", dress: "#6a8a6a", hair: "#e0c080", skin: SKINS[0] } as Outfit, "g7"),
];
/** riders on the galloping horses */
const RIDERS: Who[] = [
  who(920, { jacket: "#7a2a2a", pants: "#e8dcc4", boots: "#2b2730", hat: "brim", hatCol: "#2a2630", plume: "#e8b440", moustache: "#3a2a22", skin: SKINS[1] } as Outfit, "r0"),
  who(921, { jacket: "#2a4a7a", pants: "#e8dcc4", boots: "#2b2730", hat: "brim", hatCol: "#3a2a22", skin: SKINS[0] } as Outfit, "r1"),
  who(922, { jacket: "#4a5a3a", pants: "#e8dcc4", boots: "#2b2730", hat: "cap", cap: "#5a2a2a", beard: "#5a3a2a", skin: SKINS[2] } as Outfit, "r2"),
];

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
const bubble = (out: Stage, cam: CamInfo, f: number, f0: number, at: V3, kind: string, t: number, size = 1.0, f1 = 99999, r = 0.55, up = 2.3) => {
  if (f < f0 - 3 || f > f1) return;
  const pop = q(easeO((f - f0 + 3) / 7) * (1 - easeO((f - f1 + 5) / 5)), 16);
  if (pop < 0.02) return;
  fxAt(out, `bub${kind}${pop}|${q(t % 2, 12)}`, 500, 420, (p) => fxBubble(p, pop, kind, t % 2), off(cam, at, r, up, 0.3), size * 1.2, size);
};
/** a linear walk from a to b between frames f0 and f1 */
const walk = (f: number, f0: number, f1: number, a: V3, b: V3): V3 => {
  const u = smooth01((f - f0) / (f1 - f0));
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
};
/** wind streaks blowing along +x across a spot */
const gust = (out: Stage, f: number, f0: number, at: V3, w = 2.4, n = 3) => {
  if (f < f0) return;
  for (let k = 0; k < n; k++) {
    const age = ((f - f0 + k * 9) % 27) / 27, tt = q((f - f0 + k * 9) / FPS, 15);
    fxAt(out, `wind${q(age, 20)}|${tt % 3}`, 600, 300, (p) => fxWind(p, tt, 1 - age), [at[0] - w / 2 + w * age, at[1] + 0.5 * k, at[2] + 0.2 * k], w * 0.8, w * 0.4, { soft: true });
  }
};
/** sand kicked up behind a rolling wheel */
const spray = (out: Stage, f: number, at: V3, k = 1) => {
  for (let i = 0; i < 3; i++) {
    const age = ((f + i * 5) % 15) / 15;
    fxAt(out, `sand${q(age, 15)}`, 300, 300, (p) => fxPuff(p, age, "226,204,160"), [at[0] - 1.6 * age * k, at[1] + 0.25 + 0.4 * age, at[2] + 0.1 * i], 0.8 * k, 0.8 * k, { soft: true });
  }
};
/** a galloping horse card at x (its body centre), z; riders on top */
const horseCard = (out: Stage, cam: CamInfo, t: number, k: number, x: number, z: number, ph: number, tired: number) => {
  const pq = q(ph % 1, 12), tq = q(tired, 4);
  out.places.push({ key: `gallop|${pq}|${k}|${tq}`, draw: (p) => galloper(p, pq, k, tq), x, y: D0, z, scale: 2.2, mirror: false, size: [900, 1500, 1.5] });
  blob(out, x, D0, z, 2.0, 0.8);
  spray(out, Math.round(t * FPS) + k * 4, [x - 1.0, D0, z + 0.3], 1.1);
  const r = RIDERS[k % RIDERS.length], bob = 0.06 * Math.sin(ph * TAU * 2);
  add(out, cam, r, [x - 0.05, D0 + 1.4 + bob, z + 0.05], { mode: "sit", expr: tired > 0.4 ? "pained" : "stern", blink: lidAt(t, r.i), look: 1 }, { noBlob: true, near: 2.0 });
};
const TAU = Math.PI * 2;
/** the people aboard: offsets from the wagon centre (x, z) for prince, Stevin (at the tiller) and the guests */
const DECK = D0 + DECK_Y + 0.19;
const ABOARD: [number, number][] = [[1.75, 0.45], [0.95, -0.25], [-0.4, 0.5], [2.75, -0.2], [-1.15, -0.3], [-0.3, -0.55], [1.25, -0.6], [-1.7, 0.55]];
const crew = (out: Stage, cam: CamInfo, t: number, x: number, f: number, opt: { expr?: (i: number) => Expr; n?: number; prince?: Expr; stevin?: Expr; pop?: number; cheer?: boolean; swaps?: number[] } = {}) => {
  const n = opt.n ?? GUESTS.length;
  for (let i = 0; i < n; i++) {
    if (opt.pop !== undefined && f < opt.pop + i * 2) continue;
    const [dx, dz] = ABOARD[i], at: V3 = [x + dx, DECK, dz];
    man(out, cam, GUESTS[i], at, t, opt.expr ? opt.expr(i) : (["grin", "laugh", "smile", "grin", "laugh", "smile_closed", "smile", "laugh"] as Expr[])[i], { look: 1, wave: cheerWave(t, i, !!opt.cheer) }, opt.swaps ?? [], 1.6);
    if (opt.pop !== undefined) burst(out, f, opt.pop + i * 2, 8, [at[0], at[1] + 1.0, at[2] + 0.3], 0.9);
  }
  if (opt.prince) man(out, cam, PRINCE, [x + 1.3, DECK, 0.75], t, opt.prince, { look: 1 }, opt.swaps ?? [], 1.6);
  if (opt.stevin) man(out, cam, STEVIN, [x - 2.7, DECK, 0.3], t, opt.stevin, { look: 1 }, opt.swaps ?? [], 1.6);
};

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  const X = wagonX(id, f);
  const horses = (tiredFrom: number) => HORSES[id]?.forEach((h, k) => {
    const tired = f < tiredFrom ? 0 : clamp01((f - tiredFrom) / 12);
    horseCard(out, cam, t, k, horseX(id, k, f), h[1], t * (2.1 - 0.6 * tired) + k * 0.31, tired);
  });
  switch (s.crowd) {
    case "race": {
      crew(out, cam, t, X, f, { n: 5, prince: f >= W.faster - 2 ? "laugh" : "grin", stevin: "grin", cheer: f >= W.faster - 2, swaps: [W.faster] });
      horses(99999);
      gust(out, f, 0, [X - 1, D0 + 5, 0.5], 4, 3);
      spray(out, f, [X - 2.2, D0, 1.6]);
      break;
    }
    case "sail": {
      crew(out, cam, t, X, f, { n: 3, prince: "laugh" });
      gust(out, f, 115, [X - 1, D0 + 4.5, 0.8], 4, 3);
      break;
    }
    case "stevin": {
      const at = Pk([-2.0, 0, 2.8]);
      man(out, cam, STEVIN, at, t, f >= W.engineer - 2 ? "grin" : f >= W.mathematician - 2 ? "smile" : "smile_closed", { look: -1 }, [W.mathematician, W.engineer], 1.2);
      bubble(out, cam, f, W.mathematician - 2, at, "compass", t, 0.5, W.engineer - 3, 0.3, 2.05);
      bubble(out, cam, f, W.engineer - 2, at, "cog", t, 0.5, 99999, 0.3, 2.05);
      break;
    }
    case "study": {
      const sv = Sm([-0.75, 0, -0.9]), pr = Sm([0.1, 0, -1.0]);
      man(out, cam, STEVIN, sv, t, f >= W.maths - 2 ? "grin" : "smile", { look: 1, wave: f >= W.tutored - 2 && f < W.maths + 8 ? q(Math.sin(t * 6), 20) : undefined }, [W.maths], 1.2);
      man(out, cam, PRINCE, pr, t, f >= W.orange - 2 ? "smile" : "neutral", { look: -1 }, [W.orange], 1.2);
      bubble(out, cam, f, W.maths - 2, sv, "maths", t, 0.55);
      sparkAt(out, f, W.orange - 2, off(cam, pr, 0.3, 1.8, 0.3), 0.25);
      break;
    }
    case "ideacard": runCard(out, "idea", fxIdeaCard, f, t, 352, 381, 58); break;
    case "coast": {
      const at = Pk([-47.9, 0, 2.4]);
      man(out, cam, STEVIN, at, t, f >= W.wind2 - 2 ? "grin" : "smile_closed", { look: 1 }, [W.wind2], 1.2);
      bubble(out, cam, f, W.flat - 2, at, "beach", t, 0.6);
      for (let k = 0; k < 3; k++) { const gx = at[0] - 6 + ((t * 1.2 + k * 4.3) % 14), gy = D0 + 5.5 + k * 0.9 + 0.3 * Math.sin(t * 3 + k); const fl = q(Math.sin(t * 9 + k), 4); fxAt(out, `gull${fl}`, 200, 120, (p) => p.line([[20, 60 + 30 * fl], [100, 70], [180, 60 + 30 * fl]], "#f4f1ea", 14), [gx, gy, at[2] - 6 - k * 2], 0.7, 0.42); }
      gust(out, f, W.wind2 - 4, [at[0] - 1, D0 + 1.2, at[2] + 0.6], 2.6, 3);
      break;
    }
    case "board": {
      // the prince climbs aboard, then the guests pile on after him
      const pr = f < W.climbed - 2 ? Pk([-1.0, 0, 2.6]) : walk(f, W.climbed - 2, W.aboard + 6, Pk([-1.0, 0, 2.6]), [PARK[0] + 1.3, DECK, 0.75]);
      const hop = f >= W.climbed - 2 && f < W.aboard + 6 ? 0.25 * Math.sin(Math.PI * clamp01((f - W.climbed + 2) / (W.aboard + 8 - W.climbed))) : 0;
      man(out, cam, PRINCE, [pr[0], pr[1] + hop, pr[2]], t, f >= W.twentysix - 2 ? "laugh" : "grin", { look: 1 }, [W.twentysix], 1.6);
      man(out, cam, STEVIN, [PARK[0] - 2.7, DECK, 0.3], t, f >= W.guests - 2 ? "nervous" : "smile", { look: 1 }, [W.guests], 1.6);
      crew(out, cam, t, PARK[0], f, { pop: W.twentysix - 4, cheer: true });
      break;
    }
    case "setoff": {
      const going = f >= W.going - 2;
      crew(out, cam, t, X, f, { prince: going ? "laugh" : f >= W.creaked - 2 ? "nervous" : "grin", stevin: going ? "laugh" : "smile", expr: (i) => (going ? (i % 2 ? "laugh" : "grin") : f >= W.creaked - 2 ? "nervous" : "smile"), cheer: going, swaps: [W.creaked, W.going] });
      if (f >= W.filled - 6) gust(out, f, W.filled - 6, [X - 1.5, D0 + 4.5, 0.5], 4, 3);
      if (going) spray(out, f, [X - 2.2, D0, 1.6]);
      if (f >= W.creaked - 2 && f < W.creaked + 16) sparkAt(out, f, W.creaked - 2, [X - 2.0, D0 + 0.8, 1.7], 0.5);
      break;
    }
    case "horses": {
      crew(out, cam, t, X, f, { n: 6, prince: f >= W.left - 2 ? "laugh" : "grin", stevin: "grin", cheer: f >= W.left - 2, swaps: [W.left] });
      horses(W.left - 6);
      spray(out, f, [X - 2.2, D0, 1.6]);
      break;
    }
    case "luckily": {
      man(out, cam, STEVIN, [X - 2.7, DECK, 0.3], t, f >= W.never - 2 ? "grin" : "smile", { look: 1 }, [W.never], 1.2);
      man(out, cam, GUESTS[4], [X - 1.0, DECK, -0.3], t, "smile", { look: 1 }, [], 1.2);
      gust(out, f, 818, [X - 2.4, D0 + 3.2, 0.2], 2.6, 3);
      sparkAt(out, f, W.tired - 2, [X - 2.7, DECK + 2.0, 0.6], 0.3);
      break;
    }
    case "unluckily": {
      const panic = f >= W.sail3 - 2;
      man(out, cam, PRINCE, [X + 0.4, DECK, 0.6], t, f >= W.stop - 2 ? "shock" : panic ? "nervous" : "smile", { look: -1 }, [W.sail3, W.stop], 1.2);
      man(out, cam, GUESTS[1], [X + 1.5, DECK, 0.1], t, panic ? "shock" : "smile", { look: -1 }, [W.sail3], 1.2);
      man(out, cam, GUESTS[0], [X - 0.8, DECK, -0.1], t, panic ? "nervous" : "grin", { look: 1 }, [W.sail3], 1.2);
      bubble(out, cam, f, W.stop - 2, [X + 0.4, DECK, 0.6], "stop", t, 0.5);
      break;
    }
    case "aircard": runCard(out, "air", fxAirCard, f, t, 920, 932, 118); break;
    case "umbrellacard": runCard(out, "umb", fxUmbrellaCard, f, t, 1038, 1046, 94); break;
    case "sidecard": runCard(out, "side", fxSideCard, f, t, 1133, 1150, 64); break;
    case "sizecard": runCard(out, "size", fxSizeCard, f, t, 1210, 1224, 78); break;
    case "wetsand": {
      spray(out, f, [X - 2.2, D0, 1.6], 1.2);
      spray(out, f, [X + 1.8, D0, 1.6], 1.0);
      crew(out, cam, t, X, f, { n: 3, prince: "grin" });
      break;
    }
    case "routecard": runCard(out, "route", fxRouteCard, f, t, 1393, 1397, 128); break;
    case "printcard": runCard(out, "print", fxPrintCard, f, t, 1524, 1540, 106); break;
    case "question": {
      const at = Pk([-1.4, 0, 2.6]);
      man(out, cam, PRINCE, at, t, f >= W.happened - 2 ? "nervous" : "smile", { look: 1 }, [W.happened], 1.2);
      bubble(out, cam, f, W.happened - 2, at, "question", t, 0.55);
      break;
    }
    case "lost": {
      const at = Pk([-1.4, 0, 2.6]);
      man(out, cam, PRINCE, at, t, f >= W.lost - 2 ? "shock" : "nervous", { look: 1 }, [W.lost], 1.2);
      if (f >= W.lost - 2) lensPop(out, cam, f, W.lost - 2, 1740, "bang", (pop) => (p) => fxBang(p, pop), 2.6, 0.3, 0.55, 0.32);
      break;
    }
    case "modelcard": runCard(out, "model", fxModelCard, f, t, 1730, 1738, 70); break;
    case "ending": {
      const sv = Pk([-2.7, 0, 5.1]), pr = Pk([-1.4, 0, 4.5]);
      man(out, cam, STEVIN, sv, t, f >= W.downwind - 2 ? "laugh" : f >= W.rolled - 2 ? "nervous" : "smile", { look: 1 }, [W.rolled, W.downwind], 1.2);
      man(out, cam, PRINCE, pr, t, f >= W.downwind - 2 ? "laugh" : f >= W.rolled - 2 ? "shock" : "smile", { look: 1 }, [W.rolled, W.downwind], 1.2);
      if (f >= W.rolled - 6) gust(out, f, W.rolled - 6, [X - 3, D0 + 3.5, 0.5], 4, 2);
      if (f >= W.downwind - 2) lensPop(out, cam, f, W.downwind - 2, TOTAL, "check", (pop) => (p) => fxCheck(p, pop), 2.4, -0.3, 0.55, 0.3);
      break;
    }
  }
  return out;
};
export { FPS };
void after; void bodySide; void CARD_AT; void smooth01; void blank; void ROOTS; void sparkle;
