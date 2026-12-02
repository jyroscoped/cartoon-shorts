// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxBurst, fxStars, fxShadow, fxContact, fxPuff, fxSplash,
  LOUIS, QUEEN, BROTHER, folk1783, ropeman, AERONAUT, Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import { drawAnimal, AnimalKind, AExpr, AnimalOpts, fxConvicts, fxFuel, fxHotAir, fxFire, fxBall, fxSmoke, fxConvictSheep } from "./animals";
import {
  FPS, D0, SHOTS, V3, clamp01, W, balloonPose, basketFloor, KING_AT, QUEEN_AT, CARD_AT, STAGE, DECK, NECK0, MEADOW,
  FOUNT, PEN, BRO_AT, LINE_AT, ETIENNE_AT, ballAt,
} from "./story";
import type { BalloonPose } from "./envelope";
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


// ---------------- crowd by shot ----------------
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

/** an animal card in the people's design space (feet at y 975), facing screen-right unless mirrored */
const ASCALE = 1.15;
const animal = (out: Stage, cam: CamInfo, kind: AnimalKind, at: V3, o: AnimalOpts, opts: { mirror?: boolean; scale?: number; noBlob?: boolean; roll?: number } = {}) => {
  const sc = (opts.scale ?? 1) * ASCALE, d = cam.pos.distanceTo(tmp.set(at[0], at[1] + 0.6, at[2]));
  if (d < 1.4) return;
  const [w, h, k] = tier(d / sc), mirror = !!opts.mirror, o2: AnimalOpts = { ...o, light: light2D(cam, mirror) };
  out.places.push({ key: `A|${kind}|${fkey(o2)}`, draw: (p) => drawAnimal(kind)(p, o2), x: at[0], y: at[1], z: at[2], scale: sc, mirror, roll: opts.roll, size: [w, h, k] });
  if (!opts.noBlob) blob(out, at[0], at[1], at[2], 0.7 * sc);
};
/** a point k metres to screen-right of `at` (and `toward` metres toward the lens) */
const along = (cam: CamInfo, at: V3, k: number, toward = 0): V3 => {
  const fx = cam.pos.x - at[0], fz = cam.pos.z - at[2], n = Math.hypot(fx, fz) || 1;
  return [at[0] + cam.right.x * k + (fx / n) * toward, at[1], at[2] + cam.right.z * k + (fz / n) * toward];
};
const fxAt = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h = w, more: Partial<FxPlace> = {}) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, ...more });

const JOSEPH: Who = { i: 300, o: BROTHER(0), okey: "jo" }, ETIENNE: Who = { i: 301, o: BROTHER(1), okey: "et" };
const KINGW: Who = { i: 500, o: LOUIS, okey: "louis" }, QUEENW: Who = { i: 501, o: QUEEN, okey: "queen" };
const FOLK = [0, 1, 2, 3, 4, 5].map((v) => folk1783(v)), ROPE = [0, 1, 2].map((v) => ropeman(v));

/** the three passengers in the basket: duck (left), sheep (centre, nearest), rooster (right, facing in) */
type Moods = { sheep: AExpr; duck: AExpr; rooster: AExpr };
const basketCrew = (out: Stage, cam: CamInfo, t: number, p: BalloonPose, m: Moods, x: { bandage?: boolean; dazed?: boolean } = {}) => {
  // sheep front and centre (the hero), rooster back-left facing in, duck back-right facing in, both raised to peek over
  const fl = basketFloor(p);
  const spots: [AnimalKind, number, number, number, boolean][] = [["rooster", -0.42, -0.3, 0.72, false], ["duck", 0.45, -0.3, 0.7, true], ["sheep", -0.05, 0.22, 0.42, false]];
  spots.forEach(([kind, k, toward, dy, mirror], i) => {
    const at = along(cam, [p.x, fl + dy, p.z], k, toward);
    animal(out, cam, kind, at, { expr: m[kind], blink: lidAt(t, 40 + i), bandage: kind === "rooster" && x.bandage, bob: q(6 * Math.sin(t * 3 + i * 2), 2) }, { noBlob: true, mirror, scale: 0.85 });
  });
  if (x.dazed) {
    const s = (t * 0.9) % 1, at = along(cam, [p.x, fl, p.z], -0.42, -0.3);
    fxAt(out, `stars${q(s, 30)}`, 420, 210, (pp) => fxStars(pp, q(s, 30)), [at[0], fl + 1.85, at[2]], 0.55, 0.28);
  }
};

/** smoke: puffs rising from the fire pit through the deck hole into the neck (strength 0..1), plus leaks at the neck */
const smokeColumn = (out: Stage, t: number, k: number, leak = 0) => {
  if (k <= 0) return;
  for (let i = 0; i < 9; i++) {
    const u = (t * 0.45 + i / 9) % 1, y = D0 + 0.9 + u * (NECK0 - D0 - 0.4), sz = (0.9 + 1.8 * u) * (0.6 + 0.4 * k);
    const a = q(0.85 * k * Math.min(1, u * 6) * (1 - u * 0.7), 10);
    fxAt(out, `smoke${a}`, 256, 256, (p) => fxSmoke(p, a), [STAGE.x + 0.35 * Math.sin(i * 2.1 + t * 0.8), y, STAGE.z + 0.3 * Math.cos(i * 1.7)], sz, sz, { soft: true });
  }
  for (let i = 0; i < 6 * leak; i++) {
    const u = (t * 0.3 + i / 6) % 1, a = q(0.7 * (1 - u), 10), ang = i * 1.05 + 0.4, r = 1.7 + u * 3.5;
    fxAt(out, `smoke${a}`, 256, 256, (p) => fxSmoke(p, a), [STAGE.x + Math.cos(ang) * r, NECK0 - 0.3 + u * 1.2, STAGE.z + Math.sin(ang) * r], 1.2 + 2.2 * u, 1.2 + 2.2 * u, { soft: true });
  }
};
const fire = (out: Stage, t: number, at: V3, w = 1.7) => fxAt(out, `fire${q(t, 15)}`, 300, 300, (p) => fxFire(p, q(t, 15)), at, w);

/** the crowd in the court around the stage */
const courtCrowd = (out: Stage, cam: CamInfo, t: number, n: number, cheer: boolean, gasp = false) => {
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / 14), a = -1.25 + (i % 14) * 0.19 + hh(i, 51) * 0.08, r = 11 + row * 2.2 + hh(i, 52) * 1.0;
    const at: V3 = [STAGE.x + Math.sin(a) * r * 1.5, D0, STAGE.z + Math.cos(a) * r];
    const hop = cheer && i % 4 === 1 ? Math.max(0, Math.sin(t * 7 + i)) * 0.15 : 0;
    const expr: Expr = gasp ? (i % 2 ? "shock" : "nervous") : cheer ? (["grin", "laugh", "smile"] as Expr[])[i % 3] : (["smile", "smile_closed", "neutral"] as Expr[])[i % 3];
    add(out, cam, { i: 800 + i, o: FOLK[i % 6], okey: `f${i % 6}` }, [at[0], at[1] + hop, at[2]], { mode: "stand", expr, wave: cheerWave(t, i, cheer), blink: lidAt(t, 800 + i), look: at[0] > 0 ? -1 : 1 });
  }
};
const ROPE_AT: V3[] = [[-4.6, DECK, -62.2], [4.6, DECK, -62.4], [-4.8, DECK, -69.8], [4.8, DECK, -70]];
const ropemen = (out: Stage, cam: CamInfo, t: number, mode: "hold" | "let" | "idle" | "gasp") => ROPE_AT.forEach((at, k) =>
  add(out, cam, { i: 700 + k, o: ROPE[k % 3], okey: `r${k % 3}` }, at, {
    mode: "stand", blink: lidAt(t, 700 + k), look: at[0] > 0 ? -1 : 1,
    expr: mode === "gasp" ? "shock" : mode === "let" ? (k % 2 ? "laugh" : "grin") : mode === "hold" ? "nervous" : "smile",
    wave: mode === "let" ? q(0.8 + 0.2 * Math.sin(t * 8 + k), 30) : mode === "hold" ? 0.35 : undefined,
  }));

/** the brothers, side by side at the front of the deck */
const brothers = (out: Stage, cam: CamInfo, t: number, ej: Expr, ee: Expr, at: [V3, V3] = BRO_AT, wave?: number) => {
  add(out, cam, JOSEPH, at[0], { mode: "stand", expr: ej, blink: lidAt(t, 300), look: 1, facing: 1, wave });
  add(out, cam, ETIENNE, at[1], { mode: "stand", expr: ee, blink: lidAt(t, 301), look: -1, facing: -1, wave });
};

/** shot 3: feeding the fire; fuel arcs from a brother's hand down through the hole */
const FIRE_BRO: [V3, V3] = [[-1.3, DECK, -63.9], [1.3, DECK, -64.1]];
const fuel = (out: Stage, f: number, f0: number, kind: number, from: V3) => {
  const u = (f - f0) / 22;
  if (u < 0 || u >= 1) return;
  const x = from[0] + (STAGE.x - from[0]) * u, z = from[2] + (STAGE.z - from[2]) * u, y = from[1] + 1.2 + (D0 + 0.8 - from[1] - 1.2) * u + 1.0 * Math.sin(Math.PI * u);
  fxAt(out, `fuel${kind}`, 300, 300, (p) => fxFuel(p, kind), [x, y, z], 0.9, 0.9, { rot: u * 3 });
};

/** everything with a face (and the flat effects) in shot `id` at time t */
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t), p = balloonPose(id, f);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "basket": {
      if (p) basketCrew(out, cam, t, p, { sheep: f >= W.sheep - 2 ? "smug" : "neutral", duck: "happy", rooster: "happy" });
      break;
    }
    case "brothers": {
      const proud = after(t, W.paper);
      brothers(out, cam, t, proud ? "grin" : "smile", after(t, W.balloon) ? "laugh" : proud ? "grin" : "smile_closed");
      ropemen(out, cam, t, "idle");
      courtCrowd(out, cam, t, 14, false);
      break;
    }
    case "fire": {
      const ej: Expr = after(t, W.smokiest) ? "laugh" : "grin", ee: Expr = after(t, W.straw) ? "grin" : "smile";
      brothers(out, cam, t, ej, ee, FIRE_BRO);
      fuel(out, f, W.straw - 8, 0, FIRE_BRO[0]); fuel(out, f, W.wool - 8, 1, FIRE_BRO[1]); fuel(out, f, W.shoes - 8, 2, FIRE_BRO[0]);
      fire(out, t, [STAGE.x, D0 + 1.3, STAGE.z + 0.2]);
      smokeColumn(out, t, Math.min(1, 0.4 + (f - 264) / 120));
      ropemen(out, cam, t, "idle");
      courtCrowd(out, cam, t, 14, false);
      break;
    }
    case "king": {
      const ek: Expr = after(t, W.criminals) ? "grin" : after(t, W.suggestion) ? "smile_closed" : "stern";
      add(out, cam, KINGW, KING_AT, { mode: "stand", expr: ek, blink: lidAt(t, 500, [W.suggestion / FPS, W.criminals / FPS]), facing: 1, look: 1 });
      add(out, cam, QUEENW, QUEEN_AT, { mode: "stand", expr: after(t, W.criminals) ? "nervous" : "smile", blink: lidAt(t, 501), facing: -1, look: -1 });
      add(out, cam, { i: 510, o: FOLK[2], okey: "f2" }, [KING_AT[0] - 3.2, D0, KING_AT[2] + 1.8], { mode: "stand", expr: "neutral", blink: lidAt(t, 510) });
      if (f >= W.criminals - 6) {
        const pop = q(easeO((f - (W.criminals - 6)) / 8), 20);
        fxAt(out, `convicts${pop}`, 600, 600, (pp) => fxConvicts(pp, pop), [KING_AT[0] + 1.2, KING_AT[1] + 2.75, KING_AT[2] + 0.3], 1.35);
      }
      smokeColumn(out, t, 0.8);
      break;
    }
    case "lineup": {
      const pol = !after(t, W.sheep2);
      brothers(out, cam, t, f >= 676 ? "grin" : pol ? "smile_closed" : "smile", f >= 676 ? "grin" : pol ? "nervous" : "smile");
      ([["sheep", W.sheep2], ["duck", W.duck], ["rooster", W.rooster]] as [AnimalKind, number][]).forEach(([kind, w0], i) => {
        if (f < w0 - 3) return;
        const pop = easeO((f - w0 + 3) / 6), at = LINE_AT[i];
        animal(out, cam, kind, at, { expr: kind === "sheep" ? "smug" : "happy", blink: lidAt(t, 40 + i) }, { scale: 0.3 + 0.7 * pop, mirror: kind === "duck" });
        const u = (f - w0 + 3) / 10;
        if (u < 1) fxAt(out, `burst${q(u, 30)}`, 500, 500, (pp) => fxBurst(pp, q(u, 30), "#fff3b0"), [at[0], at[1] + 0.5, at[2] + 0.1], 1.1);
      });
      smokeColumn(out, t, 1);
      break;
    }
    case "launch": {
      const cheer = after(t, W.crowd), smell = after(t, W.smoke2) && f < 820;
      if (p) basketCrew(out, cam, t, p, { sheep: "smug", duck: "happy", rooster: "happy" });
      courtCrowd(out, cam, t, 42, cheer);
      ropemen(out, cam, t, "hold");
      add(out, cam, KINGW, KING_AT, { mode: "stand", expr: smell ? "pained" : "grin", blink: lidAt(t, 500, [W.smoke2 / FPS]), facing: 1, wave: !smell && after(t, W.king2) ? q(Math.sin(t * 6), 30) : undefined });
      add(out, cam, QUEENW, QUEEN_AT, { mode: "stand", expr: smell ? "pained" : "smile", blink: lidAt(t, 501, [W.smoke2 / FPS]), facing: -1 });
      smokeColumn(out, t, 1, 1);
      break;
    }
    case "ropes": {
      const gone = after(t, W.go);
      if (p) basketCrew(out, cam, t, p, { sheep: "neutral", duck: gone ? "shock" : "happy", rooster: gone ? "shock" : "happy" });
      ropemen(out, cam, t, gone ? "let" : "hold");
      courtCrowd(out, cam, t, 42, gone);
      fire(out, t, [STAGE.x, D0 + 1.3, STAGE.z + 0.2], 1.4);
      smokeColumn(out, t, Math.max(0, 1 - (f - W.go) / 30));
      break;
    }
    case "meadow": {
      if (!p) break;
      const hurt = after(t, W.rooster2) || id === 10;
      basketCrew(out, cam, t, p, { sheep: id === 10 ? "smug" : "neutral", duck: "happy", rooster: hurt ? "dazed" : "neutral" }, { bandage: hurt, dazed: hurt });
      if (id === 8) {
        const u = (f - W.down + 2) / 24;
        if (u >= 0 && u < 1) for (const k of [-1, 1]) fxAt(out, `puff${q(u, 30)}`, 300, 300, (pp) => fxPuff(pp, q(u, 30)), along(cam, [MEADOW.x, D0 + 0.4, MEADOW.z], k * 1.4, 0.8), 2.4 + 2 * u, 2.4 + 2 * u, { soft: true });
      }
      break;
    }
    case "kick": {
      // flashback on the deck before takeoff: the sheep kicks the rooster on "kick"; the witnesses gasp
      const k0 = W.kick - 2, kick = f < k0 ? 0 : f < k0 + 3 ? (f - k0) / 3 : Math.max(0, 1 - (f - k0 - 3) / 8);
      const sheepAt: V3 = [0.15, DECK, -60.6];
      animal(out, cam, "sheep", sheepAt, { expr: f >= k0 + 10 ? "smug" : f >= k0 ? "angry" : "neutral", kick: q(kick, 20), blink: lidAt(t, 41) });
      const u = clamp01((f - k0 - 1) / 12);
      const rAt: V3 = [-0.75 - 0.8 * u, DECK + 0.8 * Math.sin(Math.PI * u), -60.6 - 0.2 * u];
      animal(out, cam, "rooster", rAt, { expr: u > 0 ? (u >= 1 ? "dazed" : "shock") : "neutral", blink: lidAt(t, 42), flap: u > 0 && u < 1 ? q(Math.sin(t * 40), 10) : 0 },
        { roll: u > 0 && u < 1 ? -u * 5 : 0, noBlob: u > 0 && u < 1 });
      if (f >= k0 && f < k0 + 8) { const b = q((f - k0) / 8, 30); fxAt(out, `burst${b}`, 500, 500, (pp) => fxBurst(pp, b, "#fff3b0"), [-0.5, DECK + 0.55, -60.5], 1.0); }
      if (u >= 1) { const sp = (t * 0.9) % 1; fxAt(out, `stars${q(sp, 30)}`, 420, 210, (pp) => fxStars(pp, q(sp, 30)), [rAt[0], DECK + 1.05, rAt[2]], 0.6, 0.3); }
      animal(out, cam, "duck", [1.35, DECK, -61.3], { expr: f >= k0 ? "shock" : "neutral", blink: lidAt(t, 40) }, { mirror: true });
      const gasp = after(t, W.witnesses);
      ([[-2.4, -63.0], [-0.9, -63.6], [0.9, -63.4], [2.5, -62.8]] as const).forEach(([x, z], i) =>
        add(out, cam, { i: 720 + i, o: i % 2 ? FOLK[i] : ROPE[i % 3], okey: i % 2 ? `f${i}` : `r${i % 3}` }, [x, DECK, z],
          { mode: "stand", expr: f >= k0 ? "shock" : gasp ? (i % 2 ? "nervous" : "stern") : "neutral", blink: lidAt(t, 720 + i), look: x > 0 ? -1 : 1 }));
      break;
    }
    case "none": {
      // the diagram over the golden canal: stage 0 (smoke crossed out, heat), 1 (warm air spreads), 2 (lift arrow)
      const st = f < W.hot - 2 ? 0 : f < W.pushes - 2 ? 1 : 2;
      const u = st === 0 ? clamp01((f - 1245) / 40) : st === 1 ? clamp01((f - W.spreads + 4) / 50) : clamp01((f - W.pushes + 2) / 20);
      const pop = q(easeO((f - 1229) / 10), 20), tt = q(t, 15);
      fxAt(out, `hotair${st}|${q(u, 30)}|${tt}`, 900, 900, (pp) => fxHotAir(pp, st, q(u, 30), tt), CARD_AT, 2.0 * pop + 0.01);
      break;
    }
    case "fountain": {
      const ball = ballAt(f), bonk = f >= W.up + 1;
      const ee: Expr = bonk ? "dazed" : f >= W.shoves - 2 ? "shock" : f >= W.push - 2 ? "nervous" : "grin";
      add(out, cam, ETIENNE, ETIENNE_AT, { mode: "stand", expr: ee, blink: lidAt(t, 301), facing: -1, look: -1, wave: f >= W.push - 2 && f < W.shoves ? 0.15 : undefined });
      add(out, cam, JOSEPH, [FOUNT.x + 3.4, D0, FOUNT.z + 3.6], { mode: "stand", expr: bonk ? "laugh" : "smile", blink: lidAt(t, 300), facing: -1, look: -1 });
      if (ball[1] > FOUNT.water - 0.25) fxAt(out, "ball", 300, 300, fxBall, ball, 0.6, 0.6, { rot: f >= W.shoves ? (f - W.shoves) * 0.35 : 0 });
      const su = (f - W.shoves + 1) / 22;
      if (su >= 0 && su < 1) fxAt(out, `splash${q(su, 30)}`, 800, 800, (pp) => fxSplash(pp, q(su, 30)), [FOUNT.x + 0.3, FOUNT.water + 0.7, FOUNT.z + 1.8], 2.2);
      if (f >= W.up && f < W.up + 8) { const b = q((f - W.up) / 8, 30); fxAt(out, `burst${b}`, 500, 500, (pp) => fxBurst(pp, b, "#fff3b0"), [ETIENNE_AT[0], D0 + 2.0, ETIENNE_AT[2] + 0.1], 0.9); }
      if (bonk) { const sp = (t * 0.9) % 1; fxAt(out, `stars${q(sp, 30)}`, 420, 210, (pp) => fxStars(pp, q(sp, 30)), [ETIENNE_AT[0], D0 + 2.25, ETIENNE_AT[2]], 0.75, 0.375); }
      break;
    }
    case "shoe": {
      fire(out, t, [STAGE.x + 0.05, D0 + 1.2, STAGE.z - 0.2], 1.3);
      fxAt(out, "shoe", 300, 300, (pp) => fxFuel(pp, 2), [STAGE.x, D0 + 0.95, STAGE.z + 0.3], 1.05, 1.05, { rot: 0.15 });
      fire(out, t + 0.37, [STAGE.x - 0.05, D0 + 0.95, STAGE.z + 0.55], 0.85);
      smokeColumn(out, t, 0.9);
      break;
    }
    case "pen": case "end": {
      if (s.crowd === "end" && f < W.retire - 2) {
        const ek: Expr = after(t, W.criminal) ? "shock" : "smile_closed";
        add(out, cam, KINGW, KING_AT, { mode: "stand", expr: ek, blink: lidAt(t, 500, [W.criminal / FPS]), facing: 1, look: 1 });
        add(out, cam, QUEENW, QUEEN_AT, { mode: "stand", expr: after(t, W.criminal) ? "laugh" : "smile", blink: lidAt(t, 501), facing: -1, look: -1 });
        if (f >= W.criminal - 4) {
          // callback to the convicts bubble: the criminal on the first flight was the sheep
          const pop = q(easeO((f - (W.criminal - 4)) / 8), 20);
          fxAt(out, `convictSheep${pop}`, 600, 600, (pp) => fxConvictSheep(pp, pop), [KING_AT[0] + 0.45, KING_AT[1] + 2.45, KING_AT[2] + 0.4], 1.0);
        }
        break;
      }
      const medal = s.crowd === "end" || after(t, W.heroes);
      animal(out, cam, "sheep", [PEN.x, D0 + 0.28, PEN.z], { expr: "smug", blink: lidAt(t, 41), medal }, { noBlob: true });
      animal(out, cam, "duck", [PEN.x - 1.5, D0, PEN.z + 0.5], { expr: "happy", blink: lidAt(t, 40), medal });
      animal(out, cam, "rooster", [PEN.x + 1.5, D0, PEN.z + 0.4], { expr: "neutral", blink: lidAt(t, 42), medal, bandage: true }, { mirror: true });
      if (s.crowd === "pen") {
        if (f >= W.heroes - 2 && f < W.heroes + 10) {
          const b = q((f - W.heroes + 2) / 12, 30);
          for (const dx of [-1.5, 0, 1.5]) fxAt(out, `burst${b}`, 500, 500, (pp) => fxBurst(pp, b, "#ffe27a"), [PEN.x + dx, D0 + 1.3, PEN.z + 0.5], 1.1);
        }
        ([[-5.2, 4.6], [-3.6, 5.6], [4.4, 5.4]] as const).forEach(([dx, dz], i) =>
          add(out, cam, { i: 760 + i, o: FOLK[(i + 3) % 6], okey: `f${(i + 3) % 6}` }, [PEN.x + dx, D0, PEN.z + dz], { mode: "stand", expr: (["grin", "smile", "laugh"] as Expr[])[i], blink: lidAt(t, 760 + i), look: dx > 0 ? -1 : 1, wave: after(t, W.heroes) && i !== 1 ? q(Math.sin(t * 7 + i), 30) : undefined }));
      }
      break;
    }
    case "humans": {
      if (!p) break;
      const c: V3 = [p.x, basketFloor(p), p.z];
      [0, 1].forEach((v) => add(out, cam, { i: 400 + v, o: AERONAUT(v), okey: `aer${v}` }, along(cam, c, v ? 0.38 : -0.38), { mode: "stand", expr: v ? "laugh" : "grin", blink: lidAt(t, 400 + v), facing: v ? -1 : 1, wave: q(Math.sin(t * 6 + v * 2), 30) }, { noBlob: true }));
      break;
    }
  }
  return out;
};
export { FPS };
