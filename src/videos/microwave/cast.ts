// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so spectators cheering in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, SCIENTIST, MECHANIC, ONLOOKER, KID, PARENT, Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import { sparkle, fxSparks, fxBang, fxGlow, fxPuff, fxWaves, fxHeat, fxBag, fxPopcorn, fxSnacks, fxDrops, fxCandyCard, fxPatentCard, fxTwistCard, fxBumpCard, fxHandsCard, fxOvenCard, fxEnvelope, fxBills, fxCandy } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, LAB, FAC, STUDY, EXT, KITCHEN, MAG, RANGE, PERCY_AT, SCI_AT, MEN, KIT_MW, COUNTER_Y, DESK_Y, OP_AT } from "./story";
import { NOINK } from "./ink";
import type { LightName } from "./lights";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";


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
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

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
const cheerWave = (t: number, i: number, on: boolean) => (on && i % 3 !== 2 ? q(Math.sin(t * 9 + i * 1.3), 30) : undefined);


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

// ---------------- the microwave cast ----------------
/** Percy Spencer: brown suit, greying hair, round glasses are too small to read, so a moustache-free plain face */
const PERCY_O: Outfit = { jacket: "#8a5a35", pants: "#6b5a44", boots: "#3a2a20", hat: "hair", hair: "#8a8478", buttons: "#d9c89a", skin: SKINS[0] };
const BOSS_O: Outfit = { jacket: "#2b2f3a", pants: "#4a4f5a", boots: "#2b2730", hat: "hair", hair: "#5a5a5a", moustache: "#5a5a5a", buttons: "#e8c45a", skin: SKINS[2], build: "stout" };
const PERCY: Who = { i: 600, o: PERCY_O, okey: "percy" };
const SCI: Who[] = [0, 1].map((v) => ({ i: 610 + v, o: SCIENTIST(v), okey: `sci${v}` }));
const MENW: Who[] = [0, 1, 2, 3, 4].map((v) => ({ i: 620 + v, o: v % 2 ? MECHANIC(v) : ONLOOKER(v + 2), okey: `men${v}` }));
const WORK: Who[] = [0, 1, 2, 3].map((v) => ({ i: 630 + v, o: MECHANIC(v), okey: `work${v}` }));
const BOSS: Who = { i: 640, o: BOSS_O, okey: "boss" };
const MOM: Who = { i: 650, o: PARENT, okey: "mom" };
const KIDW: Who = { i: 651, o: KID, okey: "kid" };

const L_ = (d: V3): V3 => [LAB[0] + d[0], D0 + d[1], LAB[2] + d[2]];
const F_A = (d: V3): V3 => [FAC[0] + d[0], D0 + d[1], FAC[2] + d[2]];
const S_ = (d: V3): V3 => [STUDY[0] + d[0], D0 + d[1], STUDY[2] + d[2]];
const X_ = (d: V3): V3 => [EXT[0] + d[0], D0 + d[1], EXT[2] + d[2]];
const K_ = (d: V3): V3 => [KITCHEN[0] + d[0], D0 + d[1], KITCHEN[2] + d[2]];
const above = (a: V3, dy: number): V3 => [a[0], a[1] + dy, a[2]];
const MAGW = L_(MAG), TUBE = above(MAGW, 0.33);
const bang = (out: Stage, f: number, f0: number, at: V3, size = 0.55) => {
  if (f < f0) return;
  const pop = q(easeO((f - f0) / 8), 20);
  fxAt(out, `bang${pop}`, 400, 400, (p) => fxBang(p, pop), at, size);
};
/** portrait explainer card at CARD_AT, popping in from f0 */
const card = (out: Stage, key: string, draw: (p: Pen) => void, f: number, f0: number) => {
  const pop = q(easeO((f - f0) / 10), 20);
  fxAt(out, `${key}|${pop}`, 900, 1400, draw, CARD_AT, 2.3 * pop + 0.01, 3.58 * pop + 0.01);
};
/** the magnetron running: a warm glow card and pink wave rings toward the lens */
const running = (out: Stage, cam: CamInfo, t: number, k = 1, size = 1.1) => {
  fxAt(out, "tubeglow", 256, 256, (p) => { p.g.globalAlpha = 0.55; fxGlow(p); }, toCam(cam, TUBE, 0.05), 0.55, 0.55, { soft: true });
  const ph = q((t * 0.9) % 1, 24);
  fxAt(out, `waves${ph}|${k}`, 500, 500, (p) => fxWaves(p, ph, k), toCam(cam, [MAGW[0], MAGW[1] + 0.12, MAGW[2] - 0.68], 0.05), size * 0.6, size * 0.6, { soft: true });
};
const percy = (out: Stage, cam: CamInfo, at: V3, t: number, expr: Expr, more: Partial<FrontOpts> = {}, swaps: number[] = [], near = 1.6) =>
  add(out, cam, PERCY, at, { mode: "stand", expr, blink: lidAt(t, PERCY.i, swaps), look: 1, ...more }, { near });

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "hook": {
      if (f >= W.melted - 2) { card(out, `candy${q(smooth01((f - W.melted) / 24), 20)}|${q((t * 1.5) % 1, 8)}`, (p) => fxCandyCard(p, smooth01((f - W.melted) / 24) * 0.5, t), f, W.melted - 2); break; }
      // five men lined up beside the giant oven, staring up at it
      MEN.forEach((d, k) => {
        const wow = f >= W.pounds - 2 + k * 2;
        add(out, cam, MENW[k], L_(d), { mode: "stand", expr: wow ? (k % 2 ? "shock" : "relief_open") : "neutral", blink: lidAt(t, MENW[k].i, [(W.pounds + k * 2) / FPS]), look: 1, headTilt: -0.15 });
      });
      break;
    }
    case "factory": {
      if (f < W.percy - 2) {
        // workers crossing the yard
        ([[-4, 0, 8], [-1.5, 0, 10]] as const).forEach((d, k) => {
          const x = d[0] + (f - 160) * 0.025 * (k ? -1 : 1);
          add(out, cam, WORK[k], X_([x, 0, d[2]]), { mode: "stroll", phase: q((t * 1.6 + k * 0.5) % 1, 12), expr: "neutral", blink: lidAt(t, WORK[k].i) }, { side: { dx: k ? -1 : 1, dz: 0, so: { phase: q((t * 1.6 + k * 0.5) % 1, 12), expr: "neutral", blink: lidAt(t, WORK[k].i) } } });
        });
        // smoke from the chimney
        for (let k = 0; k < 3; k++) { const u = ((t * 0.25) + k / 3) % 1, uu = q(u, 12); fxAt(out, `smk${uu}`, 300, 300, (p) => fxPuff(p, uu, "210,210,220"), X_([10 + 2 * u, 26.5 + 6 * u, -8]), 3 + 5 * u, 3 + 5 * u, { soft: true }); }
        break;
      }
      percy(out, cam, L_(PERCY_AT), t, f >= W.radar - 2 ? "smile" : "neutral", { look: 1 });
      add(out, cam, SCI[0], L_(SCI_AT), { mode: "stand", expr: "neutral", blink: lidAt(t, SCI[0].i), look: -1 });
      running(out, cam, t, 0.5, 0.8);
      break;
    }
    case "study": {
      const self = f >= W.taught - 2;
      add(out, cam, PERCY, S_([OP_AT[0], 0, 1.15]), { mode: "stand", expr: f >= W.never - 2 && !self ? "nervous" : self ? "smile" : "neutral", blink: lidAt(t, PERCY.i, [W.taught / FPS]), look: 0, headTilt: 0.22 }, { near: 1.4, noBlob: true });
      if (f >= W.physics - 3) bang(out, f, W.physics - 3, S_([OP_AT[0] + 0.35, 1.95, 1.0]), 0.4);
      break;
    }
    case "magnetron": {
      if (f < W.he3 - 2) {
        const k = f >= W.invisible - 3 ? 1 : 0.35;
        running(out, cam, t, k, 0.7 + 0.5 * k);
        break;
      }
      // the hall: workers at the tables, Percy proud in front
      ([[-2.6, 0, 3], [1.4, 0, 5], [-2.6, 0, 9], [1.4, 0, 12]] as const).forEach((d, k) =>
        add(out, cam, WORK[k], F_A(d as V3), { mode: "stand", expr: k % 2 ? "smile" : "neutral", blink: lidAt(t, WORK[k].i), look: k % 2 ? -1 : 1 }));
      percy(out, cam, F_A([-1.45, 0, -1.4]), t, f >= W.to - 2 ? "grin" : "smile", { look: 1, wave: f >= W.thousand - 2 ? cheerWave(t, 1, true) : undefined });
      break;
    }
    case "pocket": {
      const warm = f >= W.feels - 2, sticky = f >= W.sticky - 2;
      const PA: V3 = [PERCY_AT[0] + 0.3, 0, PERCY_AT[2]];
      percy(out, cam, L_(PA), t, sticky ? "shock" : warm ? "nervous" : "neutral", { look: 1, headTilt: warm ? -0.2 : 0 }, [W.feels / FPS, W.sticky / FPS]);
      const pk = toCam(cam, L_([PA[0] - 0.1, 0.7, PA[2]]), 0.12), ml = q(smooth01((f - W.warm) / 30), 10);
      fxAt(out, `pocket${ml}`, 300, 300, (p) => { p.poly([[40, 120], [260, 112], [255, 280], [50, 288]], "#9a6a40", 7); p.g.save(); p.g.translate(150, 90); p.g.rotate(-1.3); fxCandy(p, ml); p.g.restore(); p.poly([[34, 104], [266, 96], [268, 140], [36, 148]], "#7a4e30", 7); if (ml > 0.2) { p.line([[120, 280], [120, 280 + 60 * ml]], "#6b3a22", 18); p.dot(120, 280 + 60 * ml, 14, "#6b3a22"); } }, pk, 0.22, 0.22);
      running(out, cam, t, 1, 1.0);
      if (f >= W.warm - 3) fxAt(out, `heat${q((t * 0.9) % 1, 12)}`, 300, 400, (p) => fxHeat(p, t), toCam(cam, L_([PERCY_AT[0] + 0.2, 0.95, PERCY_AT[2]]), 0.2), 0.26, 0.36);
      break;
    }
    case "melted": {
      const m = q(0.5 + 0.5 * smooth01((f - W.candy2) / 24), 20);
      card(out, `candy${m}|${q((t * 1.5) % 1, 8)}`, (p) => fxCandyCard(p, m, t), f, 700);
      break;
    }
    case "snacks": {
      const gets = f >= W.gets - 2;
      percy(out, cam, L_(PERCY_AT), t, gets ? "grin" : "smile_closed", { look: 1, headTilt: gets ? 0 : 0.12, wave: gets ? cheerWave(t, 2, true) : undefined }, [W.gets / FPS]);
      if (gets) { const pop = q(easeO((f - (W.gets - 2)) / 8), 20); fxAt(out, `snacks${pop}`, 600, 400, (p) => fxSnacks(p, pop), L_([0.25, 0.9 + 0.2, 1.75]), 0.6, 0.4); }
      running(out, cam, t, 0.6, 0.8);
      break;
    }
    case "popcorn": {
      const popped = f >= W.pop - 2;
      percy(out, cam, L_([-0.62, 0, 1.4]), t, popped ? "laugh" : "smile", { look: 1, wave: 0.6 }, [W.pop / FPS]);
      add(out, cam, SCI[0], L_([1.15, 0, 1.3]), { mode: "stand", expr: popped ? "shock" : "neutral", blink: lidAt(t, SCI[0].i, [W.pop / FPS]), look: -1 });
      running(out, cam, t, 1, 0.9);
      // the bag held up near the tube
      const bagAt = L_([0.08, 1.12, 1.75]);
      const puff = popped ? q(clamp01((f - W.pop + 2) / 10), 10) : 0;
      fxAt(out, `bag${puff}`, 300, 400, (p) => fxBag(p, puff), bagAt, 0.22, 0.29);
      if (popped) {
        for (const [d0, sd] of [[0, 1], [9, 2], [18, 3]] as const) {
          const u = (f - (W.pop - 2) - d0) / 26;
          if (u >= 0 && u < 1) { const uu = q(u, 26); fxAt(out, `pop${uu}|${sd}`, 600, 600, (p) => fxPopcorn(p, uu, sd), toCam(cam, above(bagAt, 0.15 + 0.1 * sd), 0.1 + 0.3 * sd), 0.7 + 0.35 * sd, 0.7 + 0.35 * sd); }
        }
        // kernels settled all over the bench
        const n = Math.min(8, Math.floor((f - W.pop) / 4));
        for (let k = 0; k < n; k++) fxAt(out, `k${k % 3}`, 300, 150, (p) => { const g = p.g; g.save(); g.translate(150, 75); for (let i = 0; i < 4; i++) { p.ell(-40 + i * 26, 0, 22, 18, "#fbf3dc", 4); } g.restore(); }, L_([-0.9 + k * 0.25, 0.92, 1.7 + 0.12 * Math.sin(k * 3)]), 0.2, 0.1);
      }
      break;
    }
    case "patent": {
      const sl = q(easeO((f - 944) / 14), 20), st = q(clamp01((f - (W.patents - 3)) / 6), 10);
      card(out, `patent${sl}|${st}`, (p) => fxPatentCard(p, sl, st), f, 942);
      break;
    }
    case "luckily": {
      percy(out, cam, L_([2.2, 0, 2.7]), t, f >= W.cook2 - 2 ? "grin" : "smile", { look: 1, wave: f >= W.minutes - 2 ? cheerWave(t, 0, true) : undefined });
      if (f >= W.cook2 - 3) for (let k = 0; k < 4; k++) {
        const u = ((t * 0.7) + k / 4) % 1, uu = q(u, 12);
        fxAt(out, `steam${uu}`, 300, 300, (p) => fxPuff(p, uu), L_([RANGE[0] - 0.1 + 0.1 * k, 1.85 + 0.6 * u, RANGE[2] - 0.3]), 0.3 + 0.4 * u, 0.3 + 0.4 * u, { soft: true });
      }
      break;
    }
    case "unluckily": {
      if (f < W.water - 3) {
        // five grown men appear one by one beside the oven: as much as it weighs
        MEN.forEach((d, k) => {
          const f0 = W.five - 4 + k * 3;
          if (f < f0) return;
          add(out, cam, MENW[k], L_(d), { mode: "stand", expr: f >= W.men - 2 ? (k === 2 ? "pained" : "nervous") : "neutral", blink: lidAt(t, MENW[k].i), look: 1 });
          if (f < f0 + 8) bang(out, f, f0, L_([d[0], 2.1, d[2]]), 0.0001);
        });
        percy(out, cam, L_([-1.75, 0, 1.1]), t, f >= W.unluckily - 2 ? "nervous" : "neutral", { look: 1 });
      } else {
        for (const px of [-0.3, 0.3]) fxAt(out, `drops${q((t * 1.4) % 1, 12)}`, 200, 500, (p) => fxDrops(p, t), L_([RANGE[0] + px, 3.4, RANGE[2] + 0.2]), 0.16, 0.4);
        for (const px of [-0.3, 0.3]) fxAt(out, `drops${q((t * 1.4 + 0.5) % 1, 12)}`, 200, 500, (p) => fxDrops(p, t + 0.36), L_([RANGE[0] + px, 2.6, RANGE[2] + 0.2]), 0.16, 0.4);
      }
      break;
    }
    case "card1": {
      const on = q(smooth01((f - (W.waves2 - 4)) / 12), 20), ph = q((t * (f >= W.twist - 3 ? 1.6 : 0.6)) % 1, 24);
      card(out, `twist${on}|${ph}`, (p) => fxTwistCard(p, ph, on), f, 1201);
      break;
    }
    case "card2": {
      const heat = q(smooth01((f - (W.rubbing - 3)) / 16), 20), ph = q(t % 1, 30);
      card(out, `bump${heat}|${ph}`, (p) => fxBumpCard(p, ph + Math.floor(t), heat), f, 1356);
      break;
    }
    case "card3": {
      const fast = f >= W.fast - 3, rub = q((t * (fast ? 5 : 1.6)) % 1, 24), heat = q(smooth01((f - (W.hands - 2)) / 30) * (fast ? 1 : 0.6), 20);
      card(out, `hands${rub}|${heat}|${q(t % 4, 8)}`, (p) => fxHandsCard(p, rub, heat, q(t % 4, 8)), f, 1471);
      break;
    }
    case "kitchen": {
      add(out, cam, MOM, K_([-0.3, 0, -0.9]), { mode: "stand", expr: f >= W.kitchen - 2 ? "smile" : "neutral", blink: lidAt(t, MOM.i), look: 1 });
      add(out, cam, KIDW, K_([1.1, 0, -0.6]), { mode: "stand", expr: f >= W.fit - 2 ? "grin" : "smile", blink: lidAt(t, KIDW.i), look: -1, wave: f >= W.counter - 2 ? cheerWave(t, 0, true) : undefined });
      fxAt(out, "ovenglow", 256, 256, (p) => { p.g.globalAlpha = 0.4; fxGlow(p, "#ffc070", "rgba(255,190,110,0)"); }, toCam(cam, K_([KIT_MW[0] - 0.08, COUNTER_Y + 0.18, KIT_MW[2] + 0.25]), 0.05), 0.7, 0.7, { soft: true });
      break;
    }
    case "cooks": {
      const m = q(smooth01((f - (W.candy3 - 4)) / 22), 20), ph = q((t * 0.8) % 1, 12);
      card(out, `oven${m}|${ph}`, (p) => fxOvenCard(p, m, ph / 0.8), f, 1666);
      break;
    }
    case "paid": {
      percy(out, cam, L_([-1.65, 0, 1.4]), t, f >= W.reward - 2 ? "smile" : "neutral", { look: 1 });
      add(out, cam, BOSS, L_([-0.6, 0, 1.6]), { mode: "stand", expr: "smile_closed", blink: lidAt(t, BOSS.i), look: -1, wave: f >= W.paid - 2 ? 0.35 : undefined });
      if (f >= W.paid - 2) { const op = q(clamp01((f - W.him) / 12), 10); fxAt(out, `env${op}`, 600, 400, (p) => fxEnvelope(p, op), L_([-1.12, 1.38, 1.3]), 0.36, 0.24); }
      break;
    }
    case "dollars": {
      const deflate = f >= W.not - 2;
      percy(out, cam, L_([-0.9, 0, 1.3]), t, deflate ? (f >= W.lifetime - 2 ? "pained" : "nervous") : "smile", { look: 0, wave: 0.9 }, [W.not / FPS, W.lifetime / FPS]);
      const pop = q(easeO((f - (W.dollars - 2)) / 8), 20);
      if (f >= W.dollars - 2) fxAt(out, `bills${pop}`, 500, 400, (p) => fxBills(p, pop), toCam(cam, L_([-1.36, 1.44, 1.25]), 0.1), 0.3, 0.24);
      // a lifetime of candy bars: a tall stack appears beside him
      if (f >= W.lifetime - 3) {
        const n = Math.min(18, Math.floor((f - (W.lifetime - 3)) / 1.2) + 1);
        for (let k = 0; k < n; k++) fxAt(out, `cbar${k % 2}`, 300, 150, (p) => { p.g.save(); p.g.translate(150, 75); p.g.rotate(k % 2 ? 0.12 : -0.12); p.g.translate(-150, -75); fxCandy(p); p.g.restore(); }, L_([-0.68 + 0.03 * (k % 2), 0.06 + k * 0.115, 1.75]), 0.3, 0.15);
      }
      break;
    }
  }
  return out;
};
void sparkle; void fxSparks; void fxBurst; void DESK_Y; void STUDY;
export { FPS };
export const _helpers = { after, burst }; // shared cast helpers kept for later shots
