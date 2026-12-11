// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts, ONLOOKER } from "../../engine/toon";
import { sparkle, fxPuff, fxBang, fxQ, fxSun, fxRadio, fxNoFire, fxHotCard, fxFlatCard, fxConcaveCard, fxLensCard, fxBillCard } from "./fx";
import { FPS, SHOTS, V3, clamp01, W, CARD_AT, CAR, DRIVER, BARBER, VEGAS, faceZ, posesAt } from "./story";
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
const Ca = R_(CAR), Ve = R_(VEGAS);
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
const man = (out: Stage, cam: CamInfo, w: Who, at: V3, t: number, expr: Expr, more: Partial<FrontOpts> = {}, swaps: number[] = [], near = 2.2, noBlob = false) =>
  add(out, cam, w, at, { mode: "stand", expr, blink: lidAt(t, w.i, swaps.map((s) => s / FPS)), look: 0, ...more }, { near, noBlob });

// ---------------- the cast (our own caricatures, not likenesses) ----------------
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
/** the Jaguar's driver (our lead): navy blazer, grey trousers, silver hair and moustache */
const DRV = who(900, { jacket: "#2a3a5a", pants: "#5a5e68", boots: "#2a1a14", hat: "hair", hair: "#a8a8ae", moustache: "#8a8a90", buttons: "#e8c45a", skin: SKINS[0], build: "stout" } as Outfit, "lead");
/** an architect: black polo, grey hair, round specs */
const ARCH = who(901, { jacket: "#26262c", pants: "#3a3a42", boots: "#1e1e22", hat: "hair", hair: "#d8d8dc", specs: true, skin: SKINS[1] } as Outfit, "arch");
/** the barber: white tunic, dark hair, moustache */
const BARB = who(902, { jacket: "#f4f4f0", pants: "#2a2a30", boots: "#2a1a14", hat: "hair", hair: "#3a2a20", moustache: "#3a2a20", skin: SKINS[2] } as Outfit, "barber");
/** a City of London worker in hi-vis */
const WORK = who(903, { jacket: "#d8e83a", pants: "#2a3448", boots: "#2a1a14", hat: "hardhat", hatCol: "#f4f1ea", skin: SKINS[3] } as Outfit, "worker");
/** Londoners */
const FOLK: Who[] = Array.from({ length: 8 }, (_, v) => who(930 + v, ONLOOKER(v), `folk${v}`));
/** sunbathers in Las Vegas: bright swimwear, bare feet */
const SWIM: Who[] = Array.from({ length: 6 }, (_, v) => who(950 + v, { jacket: ["#e8583a", "#3aa0c8", "#f2c230", "#c25a7a", "#4aa04a", "#7b5ac9"][v], pants: ["#2a5aa8", "#e8583a", "#2a2a30"][v % 3], boots: SKINS[v % 4], hat: v % 3 === 2 ? "cap" : "hair", cap: "#f4f4f0", hair: ["#3a2a20", "#e0c06a", "#b5652a", "#1d1b22"][v % 4], skin: SKINS[v % 4] } as Outfit, `swim${v}`));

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
/** smoke rising from `at`, a new puff every `every` frames */
const smoke = (out: Stage, f: number, f0: number, at: V3, size: number, col = "236,236,236", every = 9, len = 36) => {
  if (f < f0) return;
  for (let k = Math.max(0, Math.floor((f - f0 - len) / every) + 1); f0 + k * every <= f; k++) {
    const u = (f - f0 - k * every) / len;
    if (u >= 1) continue;
    const uq = q(u, 24);
    fxAt(out, `smk${uq}|${col}`, 300, 300, (p) => fxPuff(p, uq, col), [at[0] + 0.2 * Math.sin(k * 2.1), at[1] + size * 1.2 * u, at[2]], size * (0.5 + 0.9 * u), size * (0.5 + 0.9 * u), { soft: true });
  }
};
const pane = (k: number): V3 => { const y = 20 + ((k * 37) % 110), x = ((k * 53) % 30) - 15; return [x, y, faceZ(y, x) + 0.6]; };
const DR: V3 = [DRIVER[0], 0, DRIVER[2]];

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  const P = posesAt(id, f);
  switch (s.crowd) {
    case "hook": {
      // the driver aghast beside his Jaguar as the wing mirror sags in the beam
      man(out, cam, DRV, DR, t, "shock", { look: -1, headTilt: -0.1, wave: q(0.6 + 0.4 * Math.sin(t * 7), 12) }, [], 1.6);
      sparkAt(out, f, 0, Ca([0.85, 1.0, 1.15]), 0.6); sparkAt(out, f, 14, Ca([0.85, 1.0, 1.15]), 0.6); sparkAt(out, f, 30, Ca([0.85, 1.0, 1.15]), 0.6);
      smoke(out, f, 0, Ca([0.85, 1.1, 1.2]), 0.5, "250,246,236", 8, 30);
      break;
    }
    case "fire": {
      lensPop(out, cam, f, W.not, W.sunshine + 4, "nofire", (pop) => (p) => fxNoFire(p, pop), 3, -0.5, 0.9, 0.7);
      lensPop(out, cam, f, W.sunshine - 1, 110, "sun", (pop) => (p) => fxSun(p, pop, q(t, 30)), 3, 0.45, 0.9, 0.8);
      break;
    }
    case "skyline": lensPop(out, cam, f, W.walkietalkie - 1, 194, "radio", (pop) => (p) => fxRadio(p, pop), 3, 0.5, 0.55, 0.7); break;
    case "architect": {
      man(out, cam, ARCH, [2.4, 0.15, -3], t, f >= W.vinoly - 2 ? "grin" : "smile", { look: -1, wave: q(Math.sin(t * 3) * 0.5 + 0.5, 12) }, [W.vinoly], 1.6);
      break;
    }
    case "panes": {
      for (let k = 0; k < 8; k++) sparkAt(out, f, W.thousands + k * 9, pane(k), 3.2);
      lensPop(out, cam, f, W.sun - 2, 404, "sun", (pop) => (p) => fxSun(p, pop, q(t, 30)), 3, 0.45, 1.0, 0.7);
      break;
    }
    case "summer": lensPop(out, cam, f, W.summer - 1, 468, "sun", (pop) => (p) => fxSun(p, pop, q(t, 30)), 3, -0.45, 1.0, 0.7); break;
    case "park": {
      // the car glides into the bay; he gets out and strolls off along the kerb
      if (f >= W.parked2 + 6) {
        const u = (f - W.parked2 - 6) / 30;
        man(out, cam, DRV, [DR[0] + 3.2 * u, 0, DR[2] + 0.4], t, "smile", { mode: "stroll", phase: q(t * 2.2, 12), look: 1 }, [], 1.6);
      }
      break;
    }
    case "mirror": {
      smoke(out, f, W.wing, Ca([0.85, 1.1, -1.2]), 0.45, "250,246,236", 7, 28);
      if (f >= W.came) man(out, cam, DRV, Ca([-2.6, 0.15, -2.4]), t, f >= W.melted2 - 2 ? "shock" : "neutral", { look: 1 }, [W.melted2], 1.6);
      break;
    }
    case "panels": {
      smoke(out, f, W.badge - 6, Ca([0.3, 0.9, -1.1]), 0.5, "250,246,236", 8, 30);
      lensPop(out, cam, f, W.warped - 1, 657, "bang", (pop) => (p) => fxBang(p, pop), 2.6, -0.4, 0.75, 0.45);
      break;
    }
    case "barber": {
      smoke(out, f, W.doormat - 2, [BARBER[0], 0.2, BARBER[2] - 0.6], 0.6, "120,110,100", 7, 34);
      man(out, cam, BARB, [BARBER[0] + 1.2, 0.15, BARBER[2] - 0.2], t, f >= W.scorched - 2 ? "shock" : "nervous", { look: -1 }, [W.scorched], 1.6);
      break;
    }
    case "hotcard": runCard(out, "hot", fxHotCard, f, t, 729, 733, 70); break;
    case "how": {
      man(out, cam, DRV, DR, t, f >= W.cook - 2 ? "dazed" : "nervous", { look: -1, headTilt: 0.12 }, [W.cook], 1.4);
      lensPop(out, cam, f, W.how - 1, 856, "q", (pop) => (p) => fxQ(p, pop), 2.4, 0.35, 0.6, 0.3);
      break;
    }
    case "flatcard": runCard(out, "flat", fxFlatCard, f, t, 878, 882, 60); break;
    case "concavecard": runCard(out, "conc", fxConcaveCard, f, t, 951, 955, 80); break;
    case "focus": {
      man(out, cam, DRV, [DR[0] + 3, 0, DR[2] + 1], t, f >= W.hot - 2 ? "shock" : "nervous", { look: -1 }, [W.hot], 1.6);
      if (P.beam > 0.8) smoke(out, f, W.hot - 6, Ca([0.6, 1.2, 0]), 0.6, "250,246,236", 8, 30);
      sparkAt(out, f, W.hot - 2, Ca([0.6, 1.4, 0]), 2.0);
      break;
    }
    case "lenscard": runCard(out, "lens", fxLensCard, f, t, 1143, 1147, 130); break;
    case "angle": break;
    case "billcard": runCard(out, "bill", fxBillCard, f, t, 1340, 1344, 110); break;
    case "cones": {
      const u = clamp01((f - 1455) / 58);
      man(out, cam, WORK, Ca([-3.5 + 5 * u, 0, 1.6]), t, "stern", { mode: "stroll", phase: q(t * 2.2, 12), look: 1 }, [], 1.6);
      break;
    }
    case "fins": break;
    case "scorchie": {
      const laugh = f >= W.walkiescorchie - 2;
      for (let i = 0; i < 6; i++) man(out, cam, FOLK[i], [-2.6 + i * 1.05, 0.15, 12.4 + [0, 2.2, 0.8, 2.8, 0.2, 1.6][i]], t, laugh || i % 2 ? "laugh" : "grin",
        { look: (i % 3) - 1, wave: cheerWave(t, i, true), headTilt: q(0.12 * Math.sin(t * 8 + i), 12) }, [W.walkiescorchie], 2.0);
      break;
    }
    case "strange": {
      man(out, cam, DRV, DR, t, f >= W.first - 2 ? "shock" : "nervous", { look: -1 }, [W.first], 1.4);
      break;
    }
    case "vegas": {
      const run = f >= W.scorching - 2;
      for (let i = 0; i < 5; i++) {
        const x = -18 + i * 4 + (i > 2 ? 4 : 0), z = 3.6;
        if (!run) man(out, cam, SWIM[i], Ve([x, 0.04, z]), t, "smile_closed", { mode: "sit", look: (i % 3) - 1 }, [], 2.0);
        else man(out, cam, SWIM[i], Ve([x + 2.2 * (i - 2) * clamp01((f - W.scorching) / 40), 0.04, z + 3]), t, "shock", { mode: "stroll", phase: q(t * 3, 12), look: i < 2 ? -1 : 1 }, [W.scorching], 2.0);
      }
      break;
    }
    case "ending": {
      for (let i = 0; i < 4; i++) man(out, cam, SWIM[i], Ve([-4 + i * 2.6, 0.04, 9.2 + (i % 2) * 1.2]), t, f >= W.death - 2 ? (i % 2 ? "laugh" : "shock") : "nervous", { look: i < 2 ? 1 : -1, wave: cheerWave(t, i, f >= W.death) }, [W.death], 2.0);
      smoke(out, f, 1840, Ve([2, 0.1, 6]), 1.0, "255,246,220", 9, 34);
      break;
    }
    default: break;
  }
  return out;
};
export { FPS };
void after; void bodySide; void smooth01; void blank; void ROOTS; void CARD_AT; void burst; void toCam;
