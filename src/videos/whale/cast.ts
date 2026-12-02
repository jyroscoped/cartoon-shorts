// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxShadow, fxContact, fxPuff, fxBurst,
  HWY_ENG, HWY_CREW, VETERAN, REPORTER, CAMERAMAN, ONLOOKER, KETCHUP_KID, tourist, Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  fxStink, fxTape, fxTag14, fxWeight, fxIdeaBubble, fxPiecesCard, fxWarn, fxCount, fxTVCam, fxMic, fxBoom, fxChunk, fxSmoke, fxThrowCard,
  fxPacket, fxSplat, fxDrops, fxSplots, fxStompCard, fxBanner, fxBallot, fxGull,
} from "./fx";
import { FPS, D0, DUNE, SHOTS, V3, clamp01, W, WH, CARD_AT, CAR, KID_AT, PACKET, PARK, SIGN_AT, CRATES } from "./story";
import { NOINK } from "./ink";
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
let LNAME: "day" | "golden" = "day";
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
const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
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
const add = (out: Stage, cam: CamInfo, who: Who, at: V3, fo: FrontOpts, opts: { scale?: number; roll?: number; side?: { dx: number; dz: number; so: SideOpts }; noBlob?: boolean } = {}) => {
  if (cam.pos.distanceTo(tmp.set(at[0], at[1] + 1.1, at[2])) < 2.6) return; // nobody pressed against the lens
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


const ENG: Who = { i: 300, o: HWY_ENG, okey: "eng" };
const CREW: Who[] = [0, 1, 2].map((v) => ({ i: 310 + v, o: HWY_CREW(v), okey: `crew${v}` }));
const VET: Who = { i: 400, o: VETERAN, okey: "vet" };
const REP: Who = { i: 410, o: REPORTER, okey: "rep" };
const CAMM: Who = { i: 411, o: CAMERAMAN, okey: "camm" };
const KID: Who = { i: 420, o: KETCHUP_KID, okey: "kid" };
const LOOK: Who[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((v) => ({ i: 500 + v, o: ONLOOKER(v), okey: `on${v % 6}${v % 4}` }));
const TOWN: Who[] = [0, 1, 2, 3, 4, 5, 6, 7].map((v) => ({ i: 600 + v, o: tourist(v), okey: `tr${v % 6}` }));
const [WX, , WZ] = WH;

/** a loose crowd of 1970 onlookers in a box (cx +- sx/2, cz +- sz/2), shifted by (dx, dz) */
const beachCrowd = (out: Stage, cam: CamInfo, t: number, n: number, cx: number, cz: number, sx: number, sz: number, expr: (i: number) => Expr, wave = false, dx = 0, dz = 0, y = D0) => {
  for (let i = 0; i < n; i++) {
    const at: V3 = [cx + (hh(i, 61) - 0.5) * sx + dx, y, cz + (hh(i, 62) - 0.5) * sz + dz];
    add(out, cam, LOOK[i % LOOK.length], at, { mode: "stand", expr: expr(i), blink: lidAt(t, 500 + i), wave: cheerWave(t, i, wave), look: at[0] > cx ? -1 : 1 });
  }
};
/** two or three gulls wheeling around a point */
const gulls = (out: Stage, t: number, c: V3, n = 3, r = 9, s = 0.9) => {
  for (let k = 0; k < n; k++) {
    const a = t * (0.35 + 0.07 * k) + k * 2.1, fl = q(Math.sin(t * 5 + k * 1.3), 6);
    fxAt(out, `gull${fl}`, 300, 160, (p) => fxGull(p, fl), [c[0] + r * Math.cos(a), c[1] + 1.5 * Math.sin(a * 1.7), c[2] + r * 0.4 * Math.sin(a)], s, s * 0.53);
  }
};
const stink = (out: Stage, t: number, f: number, from: number, at: V3[], size = 2.2) => {
  if (f < from) return;
  at.forEach((a, k) => { const ph = q(t + k * 0.37, 15); fxAt(out, `stink${ph}`, 600, 600, (p) => fxStink(p, ph), a, size); });
};
/** blubber chunks thrown out of the blast: ballistic arcs from the whale, frames since f0 */
const chunks = (out: Stage, f: number, f0: number, n: number, origin: V3, spread: number, size: number) => {
  const tau = (f - f0) / FPS;
  if (tau < 0) return;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + 0.4, v = spread * (0.6 + 0.4 * hh(k, 5)), vy = 14 + 8 * hh(k, 6);
    const y = origin[1] + vy * tau - 4.9 * tau * tau;
    if (y < D0 + 0.2) continue;
    const sz = size * (0.7 + 0.5 * hh(k, 7));
    fxAt(out, `chunk${k % 4}`, 300, 300, (p) => fxChunk(p, k % 4), [origin[0] + v * Math.cos(a) * tau, y, origin[2] + v * 0.6 * Math.sin(a) * tau], sz, sz, { rot: q(tau * (2 + (k % 3)), 20) });
  }
};

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "hook": {
      beachCrowd(out, cam, t, 8, 11, 25, 10, 6, (i) => (["neutral", "nervous", "smile_closed"] as Expr[])[i % 3]);
      gulls(out, t, [WX + 2, D0 + 9, WZ], 3, 8, 1.1);
      burst(out, f, W.dynamite - 2, 10, toCam(cam, [CRATES.x, D0 + 1.0, CRATES.z], 0.6), 0.8, "#ffd24a");
      break;
    }
    case "size": {
      const run = q(clamp01((f - (W.fourteen - 4)) / (W.long - W.fourteen + 2)), 30);
      if (f < W.weighs + 6 && f >= W.fourteen - 4) fxAt(out, `tape${run}`, 1200, 200, (p) => fxTape(p, run), [WX + 0.4, D0 + 0.55, WZ + 2.4], 14.2, 2.37);
      if (run > 0.92 && f < W.eight + 30) { const pop = q(easeO((f - (W.long - 2)) / 8), 20); fxAt(out, `tag14|${pop}`, 300, 200, (p) => fxTag14(p, pop), [WX + 1, D0 + 3.4, WZ + 1], 2.4, 1.6); }
      if (f >= W.eight - 4) { const pop = q(easeO((f - W.eight + 4) / 8), 20); fxAt(out, `weight${pop}`, 400, 400, (p) => fxWeight(p, pop), [WX + 2.5, D0 + 4.6, WZ + 1], 2.2); }
      stink(out, t, f, W.starting - 4, [[WX - 3, D0 + 3.6, WZ], [WX + 1.5, D0 + 3.9, WZ], [WX + 5, D0 + 3.4, WZ]]);
      const smell = after(t, W.smell);
      ([[5.2, 21.4], [7.3, 21.1], [6.3, 19.6], [9.0, 20.2]] as const).forEach(([x, z], i) =>
        add(out, cam, LOOK[i], [x, D0, z], { mode: "stand", expr: smell ? (i % 2 ? "pained" : "nervous") : (["smile", "neutral", "smile_closed", "neutral"] as Expr[])[i], blink: lidAt(t, 500 + i, [W.smell / FPS]), look: -1 }));
      break;
    }
    case "highway": {
      const prob = after(t, W.problem);
      add(out, cam, ENG, [15.6, D0, 45.2], { mode: "stand", expr: prob ? "nervous" : "neutral", blink: lidAt(t, 300, [W.problem / FPS]) });
      add(out, cam, CREW[0], [17.3, D0, 44.5], { mode: "stand", expr: prob ? "pained" : "smile_closed", blink: lidAt(t, 310, [W.problem / FPS]), look: -1 });
      add(out, cam, CREW[1], [13.9, D0, 44.3], { mode: "stand", expr: prob ? "nervous" : "neutral", blink: lidAt(t, 311), look: 1 });
      if (f >= W.highway - 4) burst(out, f, W.highway - 4, 12, toCam(cam, [SIGN_AT[0], D0 + 2.4, SIGN_AT[2]], 0.4), 1.2, "#fff6c8");
      stink(out, t, f, 0, [[WX + 4, D0 + 3.8, WZ]], 3);
      break;
    }
    case "engineer": {
      const st = f < W.blow - 2 ? 0 : 1, pop = q(easeO((f - W.deal + 4) / 10), 20), u = q(clamp01((f - W.blow + 2) / 16), 30);
      add(out, cam, ENG, [15.3, D0, 45.3], { mode: "stand", expr: st ? "laugh" : f >= W.deal - 2 ? "grin" : "neutral", blink: lidAt(t, 300, [W.deal / FPS, W.blow / FPS]), look: 1, wave: st && f < W.blow + 20 ? 0.9 : undefined });
      if (f >= W.deal - 4) fxAt(out, `ideab${st}|${u}|${pop}`, 600, 600, (p) => fxIdeaBubble(p, st, u, pop), [15.35, D0 + 2.6, 45.1], 1.0);
      add(out, cam, CREW[2], [17.6, D0, 43.2], { mode: "stand", expr: st ? "shock" : "neutral", blink: lidAt(t, 312), look: -1 });
      break;
    }
    case "card1": {
      const st = f < W.pieces - 2 ? 0 : f < W.scavengers - 2 ? 1 : 2;
      const u = st === 0 ? 0 : st === 1 ? clamp01((f - W.pieces + 2) / 14) : clamp01((f - W.scavengers + 2) / 30);
      const pop = q(easeO((f - 514) / 10), 20), uu = q(u, 30);
      fxAt(out, `pieces${st}|${uu}`, 900, 900, (p) => fxPiecesCard(p, st, uu), CARD_AT, 2.3 * pop + 0.01);
      break;
    }
    case "veteran": {
      const warn = after(t, W.warns), much = after(t, W.far);
      add(out, cam, VET, [5.3, D0, 25.6], { mode: "stand", expr: much ? "shock" : warn ? "stern" : "neutral", blink: lidAt(t, 400, [W.warns / FPS]), look: -1, wave: warn ? q(0.85 + 0.15 * Math.sin(t * 9), 30) : undefined });
      add(out, cam, ENG, [3.4, D0, 25.1], { mode: "stand", expr: much ? "smile_closed" : "smile", blink: lidAt(t, 300, [W.much / FPS]), look: 1 });
      add(out, cam, CREW[0], [1.8, D0, 23.6], { mode: "stand", expr: "neutral", blink: lidAt(t, 310), look: 1 });
      if (f >= W.far - 3) { const pop = q(easeO((f - W.far + 3) / 8), 20), ph = q(t, 15); fxAt(out, `warn${pop}|${ph}`, 400, 400, (p) => fxWarn(p, pop, ph), [5.75, D0 + 2.45, 25.5], 0.62); }
      break;
    }
    case "pack": {
      const n = Math.round(20 * smooth01((f - (W.pack - 4)) / (W.anyway - W.pack - 4)));
      ([[-6.4, 17.6], [-1.6, 16.6]] as const).forEach(([x, z], i) => add(out, cam, CREW[i], [x, D0, z], { mode: "stand", expr: "pained", blink: lidAt(t, 310 + i), look: i ? -1 : 1, wave: q(0.5 + 0.2 * Math.sin(t * 6 + i * 2), 30) }));
      add(out, cam, ENG, [-3.0, D0, 17.0], { mode: "stand", expr: after(t, W.anyway) ? "grin" : after(t, W.thank) ? "smile" : "neutral", blink: lidAt(t, 300, [W.anyway / FPS]), look: -1, wave: after(t, W.anyway) ? 0.95 : undefined });
      if (f >= W.twenty - 3) { const pop = q(easeO((f - W.twenty + 3) / 8), 20); fxAt(out, `count${n}|${pop}`, 300, 200, (p) => fxCount(p, n, pop), [CRATES.x, D0 + 1.75, CRATES.z + 0.3], 0.75, 0.5); }
      break;
    }
    case "crew": {
      const back = smooth01((f - (W.backs - 3)) / 36);
      beachCrowd(out, cam, t, 10, -1, 25, 9, 5, (i) => (back > 0 ? (i % 2 ? "nervous" : "shock") : (["smile", "neutral", "grin"] as Expr[])[i % 3]), false, -1 * back, 6 * back);
      add(out, cam, CAMM, [-8.7, D0, 38.6], { mode: "stand", expr: "neutral", blink: lidAt(t, 411), look: 1 });
      const rolling = after(t, W.rolls), ph = q(t, 15);
      fxAt(out, `tvcam${rolling ? 1 : 0}|${ph}`, 500, 700, (p) => fxTVCam(p, rolling, ph), [-9.5, D0 + 0.96, 38.3], 0.95, 1.33);
      add(out, cam, REP, [-6.0, D0, 37.0], { mode: "stand", expr: after(t, W.crowd) ? "grin" : "smile", blink: lidAt(t, 410), look: -1, wave: 0.35 });
      fxAt(out, "mic", 150, 300, fxMic, [-5.6, D0 + 1.22, 37.15], 0.16, 0.32);
      gulls(out, t, [WX, D0 + 10, WZ], 2, 7, 1.0);
      break;
    }
    case "boom": {
      const u = q(clamp01((f - W.boom + 1) / 58), 30);
      if (f >= W.boom - 1) fxAt(out, `boom${u}`, 800, 800, (p) => fxBoom(p, u), [WX, D0 + 8.5, WZ], 31, 31);
      chunks(out, f, W.boom + 2, 40, [WX, D0 + 3, WZ], 11, 1.5);
      beachCrowd(out, cam, t, 10, 19, 31, 9, 6, (i) => (after(t, W.blubber) ? (i % 2 ? "shock" : "dazed") : "shock"));
      break;
    }
    case "luckily": {
      ([[61.0, 30.8], [62.8, 29.4], [64.4, 31.2], [60.2, 28.2], [65.6, 28.8], [63.2, 32.6]] as const).forEach(([x, z], i) =>
        add(out, cam, LOOK[i], [x, D0, z], { mode: "stand", expr: after(t, W.way) ? (["grin", "laugh", "relief_open"] as Expr[])[i % 3] : "nervous", blink: lidAt(t, 500 + i, [W.way / FPS]), wave: cheerWave(t, i, after(t, W.back)), look: -1 }));
      for (let k = 0; k < 4; k++) {
        const f0 = 1036 + k * 11, tau = (f - f0) / FPS, x = 53.5 + k * 1.1, z = 28.6 + (k % 2) * 3.2, y = D0 + 22 - 30 * tau * tau * 1.4;
        if (tau < 0) continue;
        if (y > D0 + 0.4) fxAt(out, `chunk${k % 4}`, 300, 300, (p) => fxChunk(p, k % 4), [x, y, z], 1.1, 1.1, { rot: q(tau * 3, 20) });
        else {
          const pu = q(clamp01((f - f0 - 22) / 14), 30);
          if (pu < 1) fxAt(out, `puff${pu}`, 300, 300, (p) => fxPuff(p, pu), [x, D0 + 0.5, z], 1.6, 1.6, { soft: true });
          fxAt(out, `chunk${k % 4}`, 300, 300, (p) => fxChunk(p, k % 4), [x, D0 + 0.45, z], 1.0, 1.0);
        }
      }
      break;
    }
    case "car": {
      for (const [w, dx, dy] of [[W.brand, -1.2, 1.5], [W.car, 1.3, 1.2]] as const) burst(out, f, w - 2, 12, toCam(cam, [CAR[0] + dx, DUNE + dy, CAR[2]], 1.2), 0.5, "#fff6c8");
      gulls(out, t, [CAR[0] + 10, DUNE + 7, CAR[2] - 14], 2, 6, 0.8);
      break;
    }
    case "card2": {
      const st = f < W.throws - 2 ? 0 : 1, u = st === 0 ? clamp01((f - W.disappear + 4) / 10) : clamp01((f - W.throws + 2) / 14);
      const pop = q(easeO((f - 1186) / 10), 20), uu = q(u, 30);
      fxAt(out, `throw${st}|${uu}`, 900, 900, (p) => fxThrowCard(p, st, uu), CARD_AT, 2.3 * pop + 0.01);
      break;
    }
    case "ketchup": {
      const hop = f >= W.stomped - 12 && f < W.stomped ? Math.sin(((f - W.stomped + 12) / 12) * Math.PI) * 0.22 : 0;
      const covered = f >= W.mostly - 3;
      const expr: Expr = covered ? "dazed" : f >= W.vanish - 2 ? "nervous" : f >= W.stomped - 2 ? "laugh" : "grin";
      add(out, cam, KID, [KID_AT[0], DUNE + 0.12 + hop, KID_AT[2]], { mode: "stand", expr, blink: lidAt(t, 420, [W.stomped / FPS, W.vanish / FPS]), look: 1 });
      const burstK = f >= W.stomped ? 1 : 0;
      if (!covered) fxAt(out, `packet${burstK}`, 300, 200, (p) => fxPacket(p, burstK), [PACKET[0], PACKET[1] + 0.12, PACKET[2]], 0.85, 0.57, { rot: 0.15 });
      const su = q(clamp01((f - W.stomped) / 10), 30);
      if (f >= W.stomped) fxAt(out, `splat${su}`, 600, 600, (p) => fxSplat(p, su), [PACKET[0], PACKET[1] + 0.005, PACKET[2]], 0.9, 0.9, { flat: true });
      const du = q(clamp01((f - W.stomped) / 22), 30);
      const du2 = q(clamp01((f - W.goes + 2) / 22), 30);
      if (f >= W.goes - 2 && du2 < 1) fxAt(out, `drops${du2}`, 500, 500, (p) => fxDrops(p, du2), [PACKET[0] + 0.1, DUNE + 0.8, PACKET[2] + 0.1], 1.6);
      if (f >= W.stomped && du < 1) fxAt(out, `drops${du}`, 500, 500, (p) => fxDrops(p, du), [PACKET[0], DUNE + 0.7, PACKET[2] + 0.1], 1.4);
      burst(out, f, W.stomped - 1, 8, [PACKET[0], DUNE + 0.25, PACKET[2] + 0.1], 0.6, "#ffd0c0");
      if (covered) fxAt(out, "splots", 300, 500, fxSplots, toCam(cam, [KID_AT[0], DUNE + 0.12 + 0.78, KID_AT[2]], 0.12), 0.62, 1.03);
      break;
    }
    case "card3": {
      const st = f < W.big - 2 ? 0 : 1, u = st === 0 ? q(t, 15) % 1 : clamp01((f - W.big + 2) / 10);
      const pop = q(easeO((f - 1445) / 10), 20), uu = q(u, 30);
      fxAt(out, `stomp${st}|${uu}`, 900, 900, (p) => fxStompCard(p, st, uu), CARD_AT, 2.3 * pop + 0.01);
      break;
    }
    case "clears": {
      const su = q(clamp01((f - 1553) / 60), 30);
      if (su < 1) for (const [dx, dy, sz] of [[-3, 3, 10], [3, 4.5, 12], [0, 7, 14]] as const) fxAt(out, `smoke${su}`, 600, 400, (p) => fxSmoke(p, su), [WX + dx, D0 + dy, WZ + 1], sz, sz * 0.67, { soft: true });
      beachCrowd(out, cam, t, 8, 11, 27, 8, 5, (i) => (after(t, W.still) ? (i % 2 ? "nervous" : "neutral") : "shock"));
      if (f >= W.bury - 14) ([[-3.2, 17.2], [3.4, 17.6]] as const).forEach(([x, z], i) => add(out, cam, CREW[i], [x, D0, z], { mode: "stand", expr: "pained", blink: lidAt(t, 310 + i), look: i ? -1 : 1, wave: q(0.5 + 0.3 * Math.sin(t * 8 + i * 2), 30) }));
      break;
    }
    case "flatten": {
      if (f >= W.flattened - 1) {
        burst(out, f, W.flattened - 1, 9, toCam(cam, [CAR[0], DUNE + 1.8, CAR[2]], 0.8), 1.8, "#fff6c8");
        const pu = q(clamp01((f - W.flattened) / 18), 30);
        if (pu < 1) for (const dx of [-1.6, 1.6]) fxAt(out, `puff${pu}`, 300, 300, (p) => fxPuff(p, pu), [CAR[0] + dx, DUNE + 1.0, CAR[2] + 1.1], 1.6, 1.6, { soft: true });
      }
      break;
    }
    case "owner": {
      const sad = after(t, W.bought);
      add(out, cam, VET, [CAR[0] + 0.5, DUNE, CAR[2] + 1.6], { mode: "stand", expr: f >= W.get - 2 ? "dazed" : sad ? "pained" : "stern", blink: lidAt(t, 400, [W.bought / FPS, W.get / FPS]), look: -1 });
      if (f >= W.get - 3) { const pop = q(easeO((f - W.get + 3) / 8), 20); fxAt(out, `banner${pop}`, 1000, 400, (p) => fxBanner(p, pop), [CAR[0] + 0.2, DUNE + 2.75, CAR[2] + 0.6], 2.3, 0.92); }
      break;
    }
    case "vote": {
      const voted = after(t, W.vote);
      TOWN.slice(0, 7).forEach((w, i) => {
        const a = (i / 7) * Math.PI * 1.6 + 0.9, at: V3 = [PARK[0] + 1.0 + 2.1 * Math.cos(a), DUNE, PARK[2] + 7.0 + 1.3 * Math.sin(a)];
        add(out, cam, w, at, { mode: "stand", expr: voted ? (["grin", "laugh", "smile"] as Expr[])[i % 3] : (["smile", "smile_closed", "neutral"] as Expr[])[i % 3], blink: lidAt(t, 600 + i, [W.vote / FPS]),
          wave: voted && i % 3 !== 1 ? q(0.9 + 0.1 * Math.sin(t * 6 + i), 30) : undefined, look: at[0] > PARK[0] + 1 ? -1 : 1 });
      });
      const ph = q(t, 15);
      fxAt(out, `ballot${ph}`, 400, 500, (p) => fxBallot(p, ph), [PARK[0] + 1.0, DUNE + 0.62, PARK[2] + 7.2], 0.7, 0.88);
      break;
    }
    case "park": {
      ([[PARK[0] - 2.2, PARK[2] + 1.4], [PARK[0] + 2.4, PARK[2] + 1.2]] as const).forEach(([x, z], i) =>
        add(out, cam, TOWN[i + 2], [x, DUNE, z], { mode: "stand", expr: i ? "grin" : "laugh", blink: lidAt(t, 602 + i, [W.exploding / FPS]), look: i ? -1 : 1, wave: after(t, W.exploding) && i === 0 ? 0.9 : undefined }));
      gulls(out, t, [PARK[0] - 6, DUNE + 8, PARK[2] - 20], 3, 8, 1.0);
      break;
    }
  }
  return out;
};
export { FPS };
