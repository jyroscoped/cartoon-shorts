// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxBubble, fxCheck, fxWind, fxPuff, fxRain, fxCrewCard, fxSoakCard, fxFullCard, fxPegCard, fxCountCard, fxBuoy, fxBreath, fxTape, fxCover, fxBagIcon, fxSquares } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, TOTAL, CAB, MC, OCEAN, SPACE, ROOM_H } from "./story";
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
const Cb = R_(CAB), Mc = R_(MC), Oc = R_(OCEAN), Sp = R_(SPACE);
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
/** the crew of three in off-white flight coveralls (no helmets inside the lander) */
const SUIT = "#e6e2d6";
const CREW: Who[] = [
  who(900, { jacket: SUIT, pants: SUIT, boots: "#9a968a", hat: "hair", hair: "#6a4a32", buttons: "#3a6ab0", skin: SKINS[0] } as Outfit, "c0"),
  who(901, { jacket: SUIT, pants: SUIT, boots: "#9a968a", hat: "hair", hair: "#c8a060", buttons: "#3a6ab0", skin: SKINS[1] } as Outfit, "c1"),
  who(902, { jacket: SUIT, pants: SUIT, boots: "#9a968a", hat: "hair", hair: "#2a2220", buttons: "#3a6ab0", skin: SKINS[2] } as Outfit, "c2"),
];
/** Houston: white shirts, dark trousers, thick glasses */
const ENG = who(910, { jacket: "#f4f4f0", pants: "#2a3040", boots: "#1d1b22", hat: "hair", hair: "#2a2220", specs: true, buttons: "#2a4a8a", skin: SKINS[0] } as Outfit, "smylie");
const TEAM: Who[] = [
  who(911, { jacket: "#eef2f6", pants: "#3a3a44", boots: "#1d1b22", hat: "hair", hair: "#8a6a4a", specs: true, skin: SKINS[1] } as Outfit, "t0"),
  who(912, { jacket: "#f2f0e8", pants: "#4a4a52", boots: "#1d1b22", hat: "hair", hair: "#c8c0b0", buttons: "#a83a3a", skin: SKINS[2] } as Outfit, "t1"),
  who(913, { jacket: "#e8eef4", pants: "#2a2a34", boots: "#1d1b22", hat: "hair", hair: "#3a2a22", moustache: "#3a2a22", skin: SKINS[0] } as Outfit, "t2"),
  who(914, { jacket: "#f6f2ea", pants: "#3a4050", boots: "#1d1b22", hat: "hair", hair: "#5a3a22", specs: true, build: "stout", skin: SKINS[1] } as Outfit, "t3"),
];
const CAPCOM = who(920, { jacket: "#f0f2f6", pants: "#2a3040", boots: "#1d1b22", hat: "hair", hair: "#b08050", skin: SKINS[0] } as Outfit, "capcom");

// ---------------- moments ----------------
const sparkAt = (out: Stage, f: number, f0: number, at: V3, size = 0.35) => {
  const u = (f - f0) / 14;
  if (u < 0 || u >= 1) return;
  const pop = q(Math.sin(Math.PI * u), 12);
  fxAt(out, `spk${pop}`, 200, 200, (p) => sparkle(p, 100, 100, 70 * pop + 2, "#fff3b0"), at, size);
};
/** a pop-in icon floating in front of the lens (d metres ahead), from f0 to f1 */
const lensPop = (out: Stage, cam: CamInfo, f: number, f0: number, f1: number, key: string, draw: (pop: number) => (p: Pen) => void, d: number, r: number, u: number, size: number, cw = 400, ch = 400) => {
  if (f < f0 - 1 || f > f1) return;
  const pop = q(easeO((f - f0) / 7) * (1 - easeO((f - f1 + 6) / 6)), 16);
  if (pop < 0.02) return;
  fxAt(out, `${key}${pop}`, cw, ch, draw(pop), lensAt(cam, d, r, u), size, size * ch / cw);
};
/** a puff of breath from someone's mouth every ~1.3 s, carrying CO2 while the air is bad */
const breaths = (out: Stage, cam: CamInfo, f: number, at: V3, i: number, bad: boolean, size = 0.45) => {
  const per = 40, age = ((f + i * 13) % per) / 26;
  if (age >= 1) return;
  const aq = q(age, 20), m = off(cam, at, 0.3 + 0.25 * age, 1.45 + 0.12 * age, 0.35);
  fxAt(out, `br${aq}|${bad}`, 300, 300, (p) => (bad ? fxBreath(p, aq) : fxPuff(p, aq, "236,242,248")), m, size * (0.6 + 0.6 * age), size * (0.6 + 0.6 * age), { soft: true });
};
/** a walk from a to b between f0 and f1 */
const walk = (f: number, f0: number, f1: number, a: V3, b: V3): V3 => {
  const u = smooth01((f - f0) / (f1 - f0));
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
};
const shake = (t: number, i: number) => q(Math.sin(t * 13 + i * 1.7), 20);
/** the crew's spots in the cabin (feet), facing the lens */
const SPOTS: V3[] = [[-0.6, 0, 0.25], [0.15, 0, -0.3], [0.8, 0, 0.35]];

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "hook": {
      // the three of them in the cramped lander, each breath a grey puff full of CO2; drowsy, worried
      const ex: Expr[] = ["dazed", "nervous", "pained"];
      SPOTS.forEach((sp, i) => { man(out, cam, CREW[i], Cb(sp), t, f >= W.breathing - 2 && i === 1 ? "shock" : ex[i], { look: i === 0 ? 1 : -1 }, [W.breathing], 1.0); breaths(out, cam, f, Cb(sp), i, true, 0.6); });
      break;
    }
    case "flight": {
      // the oxygen tank bursts: a white flash and a venting cloud from bay 4, debris flying
      const bay = Sp([-3.0, 1.2, 1.6]);
      burst(out, f, W.exploded - 1, 14, bay, 5.5, "#fff6d0");
      for (let k = 0; k < 5; k++) {
        const u = (f - W.exploded - k * 4) / 46;
        if (u < 0 || u >= 1) continue;
        const uq = q(u, 24);
        fxAt(out, `vent${uq}`, 300, 300, (p) => fxPuff(p, uq, "240,244,250"), [bay[0] - 1 - 6 * u - k * 0.3, bay[1] + 3 * u + k * 0.4, bay[2] + 2 + 5 * u], 3 + 6 * u, 3 + 6 * u, { soft: true });
      }
      break;
    }
    case "lmclose": break;
    case "crawl": {
      // one by one they drop down through the hatch overhead; the lifeboat ring pops up
      SPOTS.forEach((sp, i) => {
        const f0 = W.crawled - 6 + i * 14;
        if (f < f0) return;
        const p0: V3 = [0, 1.4, 0.6], at = walk(f, f0, f0 + 16, p0, sp);
        man(out, cam, CREW[i], Cb(at), t, f >= W.lifeboat - 2 ? "relief" : "nervous", { look: i === 0 ? 1 : -1 }, [W.lifeboat], 1.0);
      });
      lensPop(out, cam, f, W.lifeboat - 3, 321, "buoy", (pop) => (p) => fxBuoy(p, pop), 2.4, 0.3, 0.5, 0.36);
      break;
    }
    case "problemcard": runCard(out, "crew", fxCrewCard, f, t, 316, 321, 110); break;
    case "breathe": {
      SPOTS.forEach((sp, i) => { man(out, cam, CREW[i], Cb(sp), t, i === 0 ? "nervous" : "neutral", { look: i === 0 ? 1 : -1 }, [], 1.0); breaths(out, cam, f, Cb(sp), i, true, 0.5); });
      break;
    }
    case "spongecard": runCard(out, "soak", fxSoakCard, f, t, 474, 479, 117); break;
    case "fullcard": runCard(out, "full", fxFullCard, f, t, 591, 596, 107); break;
    case "mainship": lensPop(out, cam, f, W.spare - 3, 775, "sq", (pop) => (p) => fxSquares(p, pop), 2.6, 0, 0.55, 0.6, 600, 300); break;
    case "square": {
      // one of them holds the square canister up to the round port: it will not fit
      man(out, cam, CREW[1], Cb([0.25, 0, 0.0]), t, f >= W.round - 2 ? "shock" : "nervous", { look: 1 }, [W.round], 0.9);
      break;
    }
    case "pegcard": runCard(out, "peg", fxPegCard, f, t, 835, 840, 53); break;
    case "houston": {
      // controllers on their feet among the consoles; then Ed Smylie and his team at the table
      if (f < W.engineer - 4) {
        [[-2.4, 0, -0.8], [1.4, 0, -0.75], [-0.4, 0.2, 1.3], [2.6, 0.2, 1.35]].forEach(([x, y, z], i) => man(out, cam, TEAM[i], Mc([x, y, z]), t, i % 2 ? "stern" : "nervous", { look: x < 0 ? 1 : -1 }, [], 1.6));
      } else {
        man(out, cam, ENG, Mc([0.15, 0, 1.75]), t, f >= W.gathered - 2 ? "grin" : "stern", { look: -1 }, [W.gathered], 1.6);
        [[-0.75, 0, 1.6], [0.95, 0, 1.65]].forEach(([x, y, z], i) => man(out, cam, TEAM[i], Mc([x, y, z]), t, f >= W.gathered - 2 ? "smile" : "neutral", { look: x < 0 ? 1 : -1 }, [W.gathered], 1.6));
      }
      break;
    }
    case "table": {
      man(out, cam, ENG, Mc([0.1, 0, 1.6]), t, f >= W.tape - 2 ? "grin" : "smile", { look: 0 }, [W.tape], 1.2);
      [[-0.85, 0, 1.75], [0.95, 0, 1.75]].forEach(([x, y, z], i) => man(out, cam, TEAM[i + 1], Mc([x, y, z]), t, "smile", { look: x < 0 ? 1 : -1 }, [], 1.2));
      break;
    }
    case "build": {
      man(out, cam, ENG, Mc([0.2, 0, 1.65]), t, f >= W.hose - 2 ? "grin" : "stern", { look: -1, prop: ["hammer", 0] }, [W.hose], 1.2);
      man(out, cam, TEAM[3], Mc([-0.75, 0, 1.7]), t, "smile", { look: 1 }, [], 1.2);
      if (f >= W.hose - 2) sparkAt(out, f, W.hose - 2, Mc([0.05, 1.45, 2.3]), 0.35);
      break;
    }
    case "test": {
      // a hush, then they cheer: it works
      const ok = f >= W.worked - 2;
      [[0, 0, 1.6], [-0.9, 0, 1.7], [0.9, 0, 1.7], [-1.6, 0, 2.2], [1.6, 0, 2.2]].forEach(([x, y, z], i) => {
        const w = i === 0 ? ENG : TEAM[i - 1];
        man(out, cam, w, Mc([x, y, z]), t, ok ? (i % 2 ? "laugh" : "grin") : "nervous", { look: x < 0 ? 1 : x > 0 ? -1 : 0, wave: cheerWave(t, i, ok) }, [W.worked], 1.4);
      });
      if (ok) lensPop(out, cam, f, W.worked - 1, 1341, "ok", (pop) => (p) => fxCheck(p, pop), 2.4, 0.32, 0.55, 0.3);
      break;
    }
    case "capcom": {
      man(out, cam, CAPCOM, Mc([-1.15, 0, 1.45]), t, f >= W.tape2 - 2 ? "smile" : "stern", { look: 1, prop: "paper" }, [W.tape2], 1.0);
      lensPop(out, cam, f, W.piece - 3, 1401, "tape", (pop) => (p) => fxTape(p, pop), 2.4, 0.34, 0.5, 0.3);
      break;
    }
    case "mailbox": {
      const on = f >= W.on - 1;
      [[-0.5, 0, 0.3] as V3, [0.55, 0, 0.4] as V3].forEach((sp, i) => {
        man(out, cam, CREW[i * 2], Cb(sp), t, on ? "grin" : f >= W.nicknamed - 2 ? "smile" : "stern", { look: i === 0 ? 1 : -1, prop: i === 0 && !on ? ["hammer", 0] : null }, [W.nicknamed, W.on], 1.0);
        breaths(out, cam, f, Cb(sp), i, !on, 0.42);
      });
      if (on) sparkAt(out, f, W.on - 1, Cb([-0.1, 1.3, -1.0]), 0.4);
      break;
    }
    case "clean": {
      SPOTS.forEach((sp, i) => { man(out, cam, CREW[i], Cb(sp), t, (["relief", "grin", "relief_open"] as Expr[])[i], { look: i === 0 ? 1 : -1 }, [], 1.0); breaths(out, cam, f, Cb(sp), i, false, 0.42); });
      lensPop(out, cam, f, W.again - 4, 1582, "ok2", (pop) => (p) => fxCheck(p, pop), 2.4, 0.32, 0.55, 0.3);
      break;
    }
    case "splash": break;
    case "raft": {
      // the three of them on the yellow raft by the capsule, waving; the things that saved them pop up
      [[2.9, 1.5], [3.45, 1.95], [3.95, 1.45]].forEach(([x, z], i) => man(out, cam, CREW[i], Oc([x, 0.08, z]), t, (["laugh", "grin", "laugh"] as Expr[])[i], { look: i === 0 ? 1 : -1, wave: cheerWave(t, i, true) }, [], 1.5));
      lensPop(out, cam, f, W.cover2 - 3, 1771, "cov", (pop) => (p) => fxCover(p, pop), 2.6, -0.32, 0.6, 0.28);
      lensPop(out, cam, f, W.bags2 - 3, 1771, "bag", (pop) => (p) => fxBagIcon(p, pop), 2.6, 0, 0.62, 0.28);
      lensPop(out, cam, f, W.tape3 - 3, 1771, "tp", (pop) => (p) => fxTape(p, pop), 2.6, 0.32, 0.6, 0.28);
      break;
    }
    case "ending": {
      const u = q(clamp01((f - 1771) / (TOTAL - 1771)), 60), pop = q(easeO((f - W.lander3 + 4) / 8), 16);
      if (pop > 0.02) fxAt(out, `count${u}|${pop}`, 900, 700, (p) => { p.g.save(); p.g.translate(450, 350); p.g.scale(pop, pop); p.g.translate(-450, -350); fxCountCard(p, u, 0); p.g.restore(); }, lensAt(cam, 3.2, 0, 0.78), 1.8, 1.8 * 700 / 900);
      break;
    }
  }
  return out;
};
export { FPS };
void after; void bodySide; void CARD_AT; void smooth01; void blank; void ROOTS; void sparkle; void card; void shake; void fxWind; void fxRain; void fxBubble; void ROOM_H; void D0;
