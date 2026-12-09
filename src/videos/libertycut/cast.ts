// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { fxFirework, sparkle, fxBang, fxBubble, fxCheck, fxWind, fxPuff, fxPennyCard, fxRustCard, fxReactCard, fxLayerCard, fxAgeCard, fxArmourCard, fxCoin, fxMoney, fxPaper, fxRaincoat, fxRain, fxPaintSplash } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, LTOTAL, SHOP, HALL, BOAT, FACE, TORCH, PED_Y } from "./story";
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
const Sh = R_(SHOP), Hl = R_(HALL);
/** a spot on the steamboat's deck: lx along the hull (bow +x), lz across (+z = the side facing the island's south) */
const BOAT_YAW = 0.15, DECK = D0 + 1.3;
const boatAt = (lx: number, lz: number): V3 => [BOAT[0] + lx * Math.cos(BOAT_YAW) + lz * Math.sin(BOAT_YAW), DECK, BOAT[2] - lx * Math.sin(BOAT_YAW) + lz * Math.cos(BOAT_YAW)];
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
/** the sculptor: a dusty work smock, a full dark beard and moustache, bare head of dark hair */
const SCULPTOR = who(900, { jacket: "#6a7a8a", pants: "#3a3440", boots: "#2b2730", hat: "hair", hair: "#3a2a22", beard: "#3a2a22", moustache: "#3a2a22", buttons: "#d9dde0", skin: SKINS[0] } as Outfit, "sculptor");
/** his apprentice with the plans */
const APPRENTICE = who(901, { jacket: "#8a6a4a", pants: "#4a4038", boots: "#2b2730", hat: "cap", cap: "#4a3a2a", hair: "#a86a3a", skin: SKINS[1] } as Outfit, "apprentice");
/** New Yorkers in their 1880s best */
const FOLK: Who[] = [
  who(910, { jacket: "#2a3a5a", pants: "#3a3440", boots: "#2b2730", hat: "tophat", hatCol: "#2a2630", moustache: "#3a2a22", skin: SKINS[2] } as Outfit, "f0"),
  who(911, { jacket: "#8a3a4a", pants: "#8a3a4a", boots: "#2b2730", hat: "bonnet", dress: "#a84a5a", hair: "#c98a4a", skin: SKINS[0] } as Outfit, "f1"),
  who(912, { jacket: "#4a6a3a", pants: "#3a3440", boots: "#2b2730", hat: "brim", hatCol: "#5a3a2a", beard: "#8a8a8a", build: "stout", skin: SKINS[1] } as Outfit, "f2"),
  who(913, { jacket: "#5a6aa8", pants: "#5a6aa8", boots: "#2b2730", hat: "pouf", dress: "#6a7ab8", hair: "#3a2a22", skin: SKINS[3] ?? SKINS[1] } as Outfit, "f3"),
  who(914, { jacket: "#c9a040", pants: "#5a4a3a", boots: "#2b2730", hat: "cap", cap: "#3a4a5a", hair: "#7a4a2a", skin: SKINS[0] } as Outfit, "f4"),
  who(915, { jacket: "#c86a5a", pants: "#c86a5a", boots: "#2b2730", hat: "bonnet", dress: "#d87a6a", hair: "#7a4a30", skin: SKINS[2] } as Outfit, "f5"),
  who(916, { jacket: "#3a4a4a", pants: "#2a2a34", boots: "#2b2730", hat: "tophat", hatCol: "#1d1b22", hair: "#ece8e0", specs: true, skin: SKINS[1] } as Outfit, "f6"),
  who(917, { jacket: "#7a5a9a", pants: "#7a5a9a", boots: "#2b2730", hat: "bonnet", dress: "#8a6aaa", hair: "#e0c080", skin: SKINS[0] } as Outfit, "f7"),
];
/** the worried couple of 1906 */
const HUSBAND = who(920, { jacket: "#3a4a6a", pants: "#2a2a34", boots: "#2b2730", hat: "brim", hatCol: "#3a3440", moustache: "#5a3a2a", hair: "#5a3a2a", skin: SKINS[0] } as Outfit, "husband");
const WIFE = who(921, { jacket: "#8a4a6a", pants: "#8a4a6a", boots: "#2b2730", hat: "pouf", dress: "#9a5a7a", hair: "#3a2a22", skin: SKINS[2] } as Outfit, "wife");
/** the officials: top hats, stout, a cane, big moustaches */
const BOSS = who(930, { jacket: "#2a2a34", pants: "#2a2a34", boots: "#1d1b22", hat: "tophat", hatCol: "#1d1b22", moustache: "#8a8a8a", hair: "#8a8a8a", build: "stout", cane: true, buttons: "#e8b440", skin: SKINS[0] } as Outfit, "boss");
const CLERK = who(931, { jacket: "#4a4a52", pants: "#3a3440", boots: "#1d1b22", hat: "tophat", hatCol: "#2a2630", beard: "#c0b8a8", specs: true, skin: SKINS[1] } as Outfit, "clerk");
const MEMBER = who(932, { jacket: "#3a3a5a", pants: "#2a2a34", boots: "#1d1b22", hat: "hair", hair: "#5a3a2a", moustache: "#5a3a2a", build: "stout", skin: SKINS[2] } as Outfit, "member");
/** the painters: white caps and overalls */
const PAINTER = who(940, { jacket: "#ece4d2", pants: "#d8d0bc", boots: "#4a3a2a", hat: "cap", cap: "#f4f1ea", hair: "#7a4a2a", moustache: "#7a4a2a", skin: SKINS[1] } as Outfit, "painter");
const PAINTER2 = who(941, { jacket: "#e4dcc8", pants: "#d0c8b4", boots: "#4a3a2a", hat: "cap", cap: "#f4f1ea", hair: "#3a2a22", skin: SKINS[0] } as Outfit, "painter2");

// ---------------- moments ----------------
const sparkAt = (out: Stage, f: number, f0: number, at: V3, size = 0.35) => {
  const u = (f - f0) / 14;
  if (u < 0 || u >= 1) return;
  const pop = q(Math.sin(Math.PI * u), 12);
  fxAt(out, `spk${pop}`, 200, 200, (p) => sparkle(p, 100, 100, 70 * pop + 2, "#fff3b0"), at, size);
};
/** the copper gleaming: sparkles twinkling one after another over her face, crown, torch, tablet and robe */
const GLINTS: V3[] = [[0.25, PED_Y + 14.4, 1.4], [0.5, PED_Y + 15.6, 1.0], TORCH, [1.5, PED_Y + 10.5, 1.4], [0.9, PED_Y + 6, 2.2], [-0.9, PED_Y + 12, 1.4], [-0.3, PED_Y + 3.5, 2.6]];
const glints = (out: Stage, cam: CamInfo, f: number, size: number) => {
  GLINTS.forEach((g, k) => {
    const u = ((f + k * 7) % 22) / 16;
    if (u >= 1) return;
    const pop = q(Math.sin(Math.PI * u), 10);
    fxAt(out, `glint${pop}`, 200, 200, (p) => sparkle(p, 100, 100, 80 * pop + 2, "#fff6c8"), toCam(cam, g, 1.2), size);
  });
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
/** rain streaking down in front of the lens (two layers at different depths) */
const rainLens = (out: Stage, cam: CamInfo, t: number, k = 1) => {
  const tq = q(t % 4, 30), kq = q(k, 4);
  fxAt(out, `rainA${tq}|${kq}`, 600, 600, (p) => fxRain(p, tq, kq), lensAt(cam, 1.2, 0, 0), 1.3, 1.3, { soft: true });
  fxAt(out, `rainB${q((t + 1.7) % 4, 30)}|${kq}`, 600, 600, (p) => fxRain(p, q((t + 1.7) % 4, 30), kq * 0.7), lensAt(cam, 3.0, 0.2, 0), 3.4, 3.4, { soft: true });
};
const TAU = Math.PI * 2;
/** fists shaken in the air (the wave arm, fast) */
const shake = (t: number, i: number) => q(Math.sin(t * 13 + i * 1.7), 20);

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "hook": {
      // New Yorkers on the plaza, dazzled, looking up at the brand-new copper statue
      const spots: [number, number, number, Expr][] = [[1.6, 31.0, 1, "grin"], [4.0, 30.6, -1, "shock"], [2.8, 29.3, 1, "laugh"]];
      spots.forEach(([x, z, look, e], i) => man(out, cam, FOLK[i], [x, D0, z], t, f >= W.brown - 2 && i === 1 ? "laugh" : e, { look, wave: cheerWave(t, i, i === 3) }, [W.brown], 2.0));
      glints(out, cam, f, 1.4);
      break;
    }
    case "unveil": {
      glints(out, cam, f, 3.2);
      // fireworks over the harbour as the flag drops
      const at = FACE;
      const fw = (f0: number, d: V3, col: string, sz: number) => {
        const u = (f - f0) / 24;
        if (u < 0 || u >= 1) return;
        const uq = q(u, 24);
        fxAt(out, `fw${uq}|${col}`, 500, 500, (p) => fxFirework(p, uq, col), [at[0] + d[0], at[1] + d[1], at[2] + d[2]], sz);
      };
      fw(W.unveiled - 2, [-9, 9, 4], "#ffcf3a", 12);
      fw(W.unveiled + 5, [10, 6, 2], "#ff5a7a", 11);
      fw(W.unveiled + 12, [-3, 15, 3], "#5ac8ff", 11);
      fw(W.york - 2, [7, 13, 3], "#9aff6a", 10);
      fw(W.eighteen - 4, [-11, 4, 3], "#ffcf3a", 10);
      fw(W.eightysix, [5, 3, 4], "#ff5a7a", 10);
      break;
    }
    case "shop": {
      // the sculptor beating a copper sheet thin on the anvil; strikes every 10 frames, sparks on each
      const ph = (f % 10) / 10, k = q(ph < 0.3 ? ph / 0.3 : 1 - (ph - 0.3) / 0.7, 10);
      const sc = Sh([-0.75, 0, -1.75]);
      man(out, cam, SCULPTOR, sc, t, f >= W.copper - 2 ? "grin" : f >= W.bartholdi - 2 ? "smile" : "stern", { look: 1, prop: ["hammer", k] }, [W.bartholdi, W.copper], 1.4);
      if (ph < 0.1 && f > 172) sparkAt(out, f % 10, 0, Sh([-0.55, 0.9, -1.1]), 0.25);
      man(out, cam, APPRENTICE, Sh([-1.9, 0, -2.2]), t, f >= W.copper - 2 ? "grin" : "smile", { look: -1, prop: "paper" }, [W.copper], 1.4);
      if (f >= W.copper - 2) sparkAt(out, f, W.copper - 2, Sh([-0.9, 1.0, -1.0]), 0.4);
      break;
    }
    case "pennycard": runCard(out, "penny", fxPennyCard, f, t, 271, 271, 81); break;
    case "opening": {
      // passengers at the rail of the excursion boat, cheering and waving at her
      const lx = [0.3, 1.3, 2.3, 3.2];
      lx.forEach((x, i) => man(out, cam, FOLK[(i + 2) % FOLK.length], boatAt(x, 1.75), t, (["laugh", "grin", "laugh", "smile", "grin"] as Expr[])[i], { look: i % 2 ? -1 : 1, wave: cheerWave(t, i, f >= W.gleamed - 2) }, [W.gleamed], 1.6));
      glints(out, cam, f, 2.6);
      lensPop(out, cam, f, W.coin - 2, 426, "coin", (pop) => (p) => fxCoin(p, pop), 2.4, 0.32, 0.5, 0.32);
      break;
    }
    case "weather": {
      gust(out, f, W.salty - 4, [8, 10, 30], 14, 3);
      if (f >= W.rain - 2) rainLens(out, cam, t, clamp01((f - W.rain + 2) / 10));
      break;
    }
    case "timelapse": break;
    case "worried": {
      const hb: V3 = [1.45, D0, 33.1], wf: V3 = [2.8, D0, 32.8];
      const worried = f >= W.falling - 2;
      man(out, cam, HUSBAND, hb, t, f >= W.apart - 2 ? "shock" : worried ? "nervous" : "neutral", { look: 1 }, [W.falling, W.apart], 1.6);
      man(out, cam, WIFE, wf, t, worried ? "nervous" : "neutral", { look: -1 }, [W.falling], 1.6);
      bubble(out, cam, f, W.apart - 2, hb, "question", t, 0.6, 99999, 0.35, 2.15);
      break;
    }
    case "rustcard": runCard(out, "rust", fxRustCard, f, t, 722, 722, 60); break;
    case "reactcard": runCard(out, "react", fxReactCard, f, t, 782, 782, 115); break;
    case "layercard": runCard(out, "layer", fxLayerCard, f, t, 897, 897, 91); break;
    case "agecard": runCard(out, "age", fxAgeCard, f, t, 988, 988, 144); break;
    case "officials": {
      const bs: V3 = [-3.5, D0, 32.6], cl: V3 = [-2.15, D0, 32.3];
      man(out, cam, BOSS, bs, t, f >= W.damage - 2 ? "shock" : f >= W.looked - 2 ? "stern" : "neutral", { look: 1 }, [W.looked, W.damage], 1.6);
      man(out, cam, CLERK, cl, t, f >= W.damage - 2 ? "nervous" : "stern", { look: -1, prop: "paper" }, [W.damage], 1.6);
      lensPop(out, cam, f, W.damage - 2, 1211, "bang", (pop) => (p) => fxBang(p, pop), 2.6, 0.3, 0.55, 0.32);
      break;
    }
    case "congress": {
      man(out, cam, BOSS, Hl([-0.45, 0, -1.95]), t, f >= W.fix - 2 ? "grin" : f >= W.dollars - 2 ? "smile" : "stern", { look: 1 }, [W.dollars, W.fix], 1.4);
      man(out, cam, CLERK, Hl([0.6, 0, -2.0]), t, f >= W.dollars - 2 ? "grin" : "neutral", { look: -1 }, [W.dollars], 1.4);
      man(out, cam, MEMBER, Hl([1.5, 0, -1.9]), t, f >= W.dollars - 2 ? "laugh" : "smile_closed", { look: -1 }, [W.dollars], 1.4);
      // the bag of money lands on the baize
      if (f >= W.dollars - 3) {
        const u = clamp01((f - W.dollars + 3) / 6), pop = q(easeO(u), 12);
        fxAt(out, `money${pop}`, 400, 400, (p) => fxMoney(p, pop), Hl([0.5, 1.12 + 0.35 * (1 - u), -0.75]), 0.55);
        burst(out, f, W.dollars - 1, 10, Hl([0.5, 1.15, -0.6]), 0.9);
      }
      break;
    }
    case "painters": {
      const up = f >= W.paint - 2;
      const k1 = up ? q(0.5 - 0.5 * Math.sin(t * 7), 10) : 1, k2 = up ? q(0.5 - 0.5 * Math.sin(t * 7 + 2), 10) : 1;
      man(out, cam, PAINTER, [4.0, D0, 28.1], t, up ? "grin" : "smile", { look: 1, prop: ["brush", k1] }, [W.paint], 1.6);
      man(out, cam, PAINTER2, [5.35, D0, 27.8], t, up ? "laugh" : "smile_closed", { look: -1, prop: ["brush", k2] }, [W.paint], 1.6);
      burst(out, f, W.paint - 2, 10, [4.67, D0 + 1.9, 28.4], 1.4, "#ffffff");
      break;
    }
    case "furious": {
      const mad = f >= W.furious - 2;
      const spots: [number, number, number][] = [[-0.9, 35.0, 1], [0.35, 34.7, 1], [1.6, 35.1, -1], [-0.35, 37.2, 1], [1.05, 37.0, -1]];
      spots.forEach(([x, z, look], i) => man(out, cam, FOLK[(i + 3) % FOLK.length], [x, D0, z], t, mad ? (i === 1 ? "shock" : "stern") : "nervous", { look, wave: mad ? shake(t, i) : undefined }, [W.furious], 1.6));
      man(out, cam, FOLK[0], [1.0, D0, 38.6], t, mad ? "stern" : "nervous", { look: -1, prop: "paper" }, [W.furious], 1.6);
      lensPop(out, cam, f, W.newspaper - 2, 1484, "paper", (pop) => (p) => fxPaper(p, pop), 2.4, -0.3, 0.5, 0.34);
      if (f >= W.sacrilege - 2) lensPop(out, cam, f, W.sacrilege - 2, 1484, "bang", (pop) => (p) => fxBang(p, pop), 2.6, 0.32, 0.6, 0.3);
      break;
    }
    case "dropped": {
      const drop = f >= W.dropped - 2, leave = W.green4;
      const at = walk(f, leave, leave + 30, [3.0, D0, 28.0], [6.2, D0, 28.6]);
      man(out, cam, PAINTER, at, t, f >= leave - 2 ? "smile_closed" : drop ? "dazed" : "nervous", { look: f >= leave ? 1 : -1, prop: drop ? null : ["brush", 1] }, [W.dropped, leave], 1.6);
      man(out, cam, PAINTER2, [4.35, D0, 27.7], t, drop ? "relief" : "nervous", { look: 1 }, [W.dropped], 1.6);
      // the bucket (and brush) dropped: a splash of white paint and a puff
      const u = (f - W.dropped + 2) / 18;
      if (u >= 0 && u < 1) {
        const uq = q(u, 18);
        fxAt(out, `splash${uq}`, 800, 800, (p) => fxPaintSplash(p, uq), [2.9, D0 + 0.85, 28.3], 1.6);
        fxAt(out, `dpuff${uq}`, 300, 300, (p) => fxPuff(p, uq, "246,244,236"), [2.9, D0 + 0.9, 28.5], 1.4, 1.4, { soft: true });
      }
      break;
    }
    case "storm": {
      rainLens(out, cam, t, 1);
      gust(out, f, 1548, [FACE[0] + 1, FACE[1] - 0.5, FACE[2] + 2], 4, 3);
      break;
    }
    case "armourcard": runCard(out, "armour", fxArmourCard, f, t, 1622, 1622, 133); break;
    case "safe": {
      // golden: the official and the painter on the excursion boat look up at her, sheepish, then smile
      const ok = f >= W.safe - 2;
      man(out, cam, BOSS, boatAt(-0.3, 1.75), t, ok ? "smile" : f >= W.everyone - 2 ? "smile_closed" : "nervous", { look: 1 }, [W.everyone, W.safe], 1.6);
      man(out, cam, PAINTER, boatAt(1.1, 1.75), t, ok ? "grin" : "smile_closed", { look: -1, prop: ["brush", 1] }, [W.safe], 1.6);
      man(out, cam, FOLK[1], boatAt(2.4, 1.6), t, ok ? "laugh" : "smile", { look: -1 }, [W.safe], 1.6);
      if (ok) sparkAt(out, f, W.safe - 2, toCam(cam, [FACE[0] + 0.4, FACE[1] + 0.4, FACE[2]], 2), 2.4);
      break;
    }
    case "ending": {
      if (f >= W.lost - 2) rainLens(out, cam, t, 0.35);
      if (f >= W.shine2 - 2) sparkAt(out, f, W.shine2 - 2, toCam(cam, [FACE[0] + 0.3, FACE[1] + 0.3, FACE[2] + 0.8], 1), 0.6);
      if (f >= W.raincoat - 2) {
        const pop = q(easeO((f - W.raincoat + 2) / 7), 16);
        fxAt(out, `coat${pop}|${q(t % 2, 15)}`, 400, 400, (p) => fxRaincoat(p, pop, q(t % 2, 15)), off(cam, FACE, 2.1, 0.6, 1.5), 2.0);
      }
      if (f >= W.raincoat + 14) lensPop(out, cam, f, W.raincoat + 14, LTOTAL, "check", (pop) => (p) => fxCheck(p, pop), 2.4, -0.3, 0.52, 0.28);
      break;
    }
  }
  return out;
};
export { FPS };
void after; void bodySide; void CARD_AT; void smooth01; void blank; void ROOTS; void sparkle; void TAU; void card;
