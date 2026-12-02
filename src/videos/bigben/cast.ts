// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxShadow, fxContact, fxPuff, fxNote, fxBurst,
  DESIGNER, MAKER, MEMBER, TREASURER, ENGINEER, townsfolk, tourist, ropeman, Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import { fxSound, fxGloom, fxMoneyBag, fxNoBell, fxGlass, fxSpoon, fxMolten, fxHat, fxIdea, fxBronzeCard, fxHammerCard } from "./fx";
import {
  FPS, D0, SHOTS, V3, clamp01, W, bellPose, BELL_AT, BF, TW, TEST, FOUNDRY, CARD_AT, GLASS_AT, HAMMER_ANG, TURN, QUARTER,
} from "./story";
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


const fxAt = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h = w, more: Partial<FxPlace> = {}) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, ...more });
/** a point d metres from `at` toward the lens */
const toCam = (cam: CamInfo, at: V3, d: number): V3 => {
  const v = tmp.set(cam.pos.x - at[0], cam.pos.y - at[1], cam.pos.z - at[2]).normalize();
  return [at[0] + v.x * d, at[1] + v.y * d, at[2] + v.z * d];
};
/** sound rings from f0 for dur frames */
const ring = (out: Stage, cam: CamInfo, f: number, f0: number, dur: number, at: V3, size: number, wob = 0, near = 0.6) => {
  const u = (f - f0) / dur;
  if (u < 0 || u >= 1) return;
  const k = q(u, 30);
  fxAt(out, `sound${k}|${wob}`, 800, 800, (p) => fxSound(p, k, wob), toCam(cam, at, near), size);
};
const burst = (out: Stage, f: number, f0: number, dur: number, at: V3, size: number, col = "#fff3b0") => {
  const u = (f - f0) / dur;
  if (u < 0 || u >= 1) return;
  const b = q(u, 30);
  fxAt(out, `burst${b}|${col}`, 500, 500, (pp) => fxBurst(pp, b, col), at, size);
};
const smooth01 = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

const DES: Who = { i: 300, o: DESIGNER, okey: "des" };
const MK: Who[] = [0, 1].map((v) => ({ i: 301 + v, o: MAKER(v), okey: `mk${v}` }));
const MPS: Who[] = [0, 1, 2, 3, 4, 5].map((v) => ({ i: 810 + v, o: MEMBER(v), okey: `mp${v}` }));
const TRES: Who = { i: 500, o: TREASURER, okey: "tres" };
const ENG: Who = { i: 510, o: ENGINEER, okey: "eng" };
const WORK: Who[] = [0, 1, 2].map((v) => ({ i: 700 + v, o: ropeman(v), okey: `w${v}` }));
const TOWN: Outfit[] = [0, 1, 2, 3, 4, 5].map((v) => townsfolk(v));
const TOUR: Outfit[] = [0, 1, 2, 3, 4, 5].map((v) => tourist(v));
const [BX, BY, BZ] = BELL_AT;
/** a point on the lip zone of the belfry bell at world angle ang (from +x toward +z) */
const lipAt = (ang: number, r = 1.45, y = BY - 1.95): V3 => [BX + r * Math.cos(ang), y, BZ + r * Math.sin(ang)];
/** the crack on the lip for a bell yawed by `yaw` */
const crackAt = (yaw: number) => lipAt(HAMMER_ANG - yaw, 1.42, BY - 1.75);

/** a loose crowd of Members and Londoners in New Palace Yard */
const yardCrowd = (out: Stage, cam: CamInfo, t: number, n: number, mood: "calm" | "cheer" | "gasp", cx = -24, cz = -52, sx = 26, sz = 18) => {
  for (let i = 0; i < n; i++) {
    const at: V3 = [cx + (hh(i, 61) - 0.5) * sx, D0, cz + (hh(i, 62) - 0.5) * sz];
    const o = i % 3 === 2 ? TOWN[i % 6] : MEMBER(i);
    const expr: Expr = mood === "gasp" ? (i % 2 ? "shock" : "nervous") : mood === "cheer" ? (["grin", "laugh", "smile"] as Expr[])[i % 3] : (["smile", "smile_closed", "neutral"] as Expr[])[i % 3];
    add(out, cam, { i: 840 + i, o, okey: i % 3 === 2 ? `t${i % 6}` : `mp${i % 6}` }, at, { mode: "stand", expr, blink: lidAt(t, 840 + i), wave: cheerWave(t, i, mood === "cheer"), look: at[0] > cx ? -1 : 1 });
  }
};
/** people along the south embankment railing (1859 Londoners or today's tourists) */
const bankCrowd = (out: Stage, cam: CamInfo, t: number, n: number, today: boolean, mood: "calm" | "cheer" | "puzzled", x0 = -30, x1 = 0) => {
  for (let i = 0; i < n; i++) {
    const at: V3 = [x0 + ((i + hh(i, 71) * 0.6) / n) * (x1 - x0), D0, 31.2 + hh(i, 72) * 2.6];
    const expr: Expr = mood === "puzzled" ? (i % 2 ? "nervous" : "smile_closed") : mood === "cheer" ? (["grin", "laugh", "smile"] as Expr[])[i % 3] : (["smile", "smile_closed", "grin"] as Expr[])[i % 3];
    add(out, cam, { i: 900 + i, o: today ? TOUR[i % 6] : TOWN[i % 6], okey: (today ? "tr" : "t") + (i % 6) }, at,
      { mode: "stand", expr, blink: lidAt(t, 900 + i), wave: cheerWave(t, i, mood === "cheer"), headTilt: mood === "puzzled" && i % 2 ? 0.25 : 0 });
  }
};
/** flames for the furnace mouth and the casting pit (300 x 300 canvas) */
const fxFireLike = (p: Pen, t: number) => {
  for (const [x, h, w, c, ph] of [[150, 230, 70, "#ff7a22", 0], [105, 160, 45, "#ff9a2a", 1.7], [195, 175, 48, "#ff9a2a", 3.1], [150, 140, 38, "#ffd24a", 0.6]] as const) {
    const k = 1 + 0.12 * Math.sin(t * 13 + ph) + 0.06 * Math.sin(t * 29 + ph * 2), top = 285 - h * k, sw = 9 * Math.sin(t * 7 + ph);
    p.poly([[x - w, 285], [x - w * 0.7, 285 - h * 0.45], [x - w * 0.25 + sw * 0.5, 285 - h * 0.8], [x + sw, top], [x + w * 0.3 + sw * 0.5, 285 - h * 0.7], [x + w * 0.75, 285 - h * 0.4], [x + w, 285]], c, c === "#ffd24a" ? 0 : 8);
  }
};

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t), bp = bellPose(id, f);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "hook": {
      if (f < W.bell - 3) ring(out, cam, f, W.sound, 26, [TW.x, BF + 3, TW.z], 26, 0, 8);
      else { ring(out, cam, f, W.bell, 22, [BX, BY - 1.5, BZ], 3.2, 0, 1.6); burst(out, f, W.broken - 2, 8, toCam(cam, crackAt(TURN), 0.2), 0.5); }
      break;
    }
    case "mps": {
      const keen = after(t, W.wants);
      [[-16.5, -45.8], [-15.2, -45.0], [-13.9, -45.9]].forEach(([x, z], i) =>
        add(out, cam, MPS[i], [x, D0, z], { mode: "stand", expr: keen ? (["grin", "laugh", "smile"] as Expr[])[i] : "smile_closed", blink: lidAt(t, 810 + i, [W.wants / FPS]),
          wave: i === 1 && after(t, W.giant) && f < W.brandnew ? q(0.9 + 0.1 * Math.sin(t * 8), 30) : undefined, look: x > -15.2 ? -1 : 1 }));
      yardCrowd(out, cam, t, 14, "calm", -26, -55);
      for (const [k, dy] of [[0, 0], [1, 7], [2, 14]]) burst(out, f, W.brandnew - 4 + k * 6, 14, [TW.x - TW.half - 0.6, D0 + 30 + dy, TW.z + TW.half + 0.6], 4.5, "#fff6c8");
      break;
    }
    case "test": {
      const cracked = after(t, W.cracks);
      add(out, cam, WORK[0], [TEST.x + 1.9, D0, TEST.z + 1.2], { mode: "stand", expr: cracked ? "shock" : "grin", blink: lidAt(t, 700, [W.cracks / FPS]), look: -1, facing: -1 });
      [[TEST.x - 1.6, TEST.z + 2.2], [TEST.x - 0.6, TEST.z + 3.0], [TEST.x - 2.5, TEST.z + 3.4]].forEach(([x, z], i) =>
        add(out, cam, MPS[i + 2], [x, D0, z], { mode: "stand", expr: cracked ? (i % 2 ? "shock" : "nervous") : "smile", blink: lidAt(t, 812 + i, [W.cracks / FPS]), look: 1, facing: 1 }));
      if (bp) { const c: V3 = [bp.x + 1.42 * Math.cos(HAMMER_ANG), bp.y - 1.75, bp.z + 1.42 * Math.sin(HAMMER_ANG)]; burst(out, f, W.cracks - 1, 9, toCam(cam, c, 0.3), 1.2); }
      break;
    }
    case "foundry": {
      const F = FOUNDRY, shown = f >= W.shiny - 2;
      fxAt(out, `fire${q(t, 15)}`, 300, 300, (p) => fxFireLike(p, q(t, 15)), [F.x - 5.0, D0 + 1.1, F.z - 2.0], 2.2);
      if (!shown) {
        fxAt(out, `molten${q(t, 15)}`, 300, 600, (p) => fxMolten(p, q(t, 15)), [F.x - 0.95, D0 + 1.15, F.z - 1.7], 0.55, 1.6);
        fxAt(out, `fire${q(t + 0.4, 15)}`, 300, 300, (p) => fxFireLike(p, q(t + 0.4, 15)), [F.x, D0 + 0.55, F.z], 1.6);
      } else {
        for (const [k, dx, dy] of [[0, -1.2, 2.2], [1, 1.3, 1.8], [2, 0.2, 2.9]]) burst(out, f, W.shiny - 2 + k * 5, 14, toCam(cam, [F.x + dx, D0 + dy, F.z], 1.0), 0.9, "#fff6c8");
      }
      ([[F.x - 2.2, F.z + 1.6, 0], [F.x + 2.0, F.z + 2.0, 1]] as const).forEach(([x, z, v]) =>
        add(out, cam, MK[v], [x, D0, z], { mode: "stand", expr: shown ? (v ? "laugh" : "grin") : after(t, W.cast) ? "grin" : "smile_closed", blink: lidAt(t, 301 + v, [W.shiny / FPS]),
          wave: shown ? q(Math.sin(t * 7 + v), 30) : undefined, look: x < F.x ? 1 : -1, facing: x < F.x ? 1 : -1 }));
      break;
    }
    case "haul": {
      [[-11.2, -42.6], [-12.8, -41.8], [-14.4, -41.0]].forEach(([x, z], i) =>
        add(out, cam, WORK[i], [x, D0, z], { mode: "stand", expr: after(t, W.july) ? "grin" : "pained", blink: lidAt(t, 700 + i), wave: q(0.55 + 0.15 * Math.sin(t * 5 + i), 30), look: 1, facing: 1 }));
      yardCrowd(out, cam, t, 10, after(t, W.july) ? "cheer" : "calm", -26, -48);
      break;
    }
    case "booms": {
      ring(out, cam, f, W.booms - 1, 30, [TW.x, BF + 3, TW.z], 46, 0, 10);
      ring(out, cam, f, W.across, 26, [TW.x, BF + 3, TW.z], 46, 0, 10);
      bankCrowd(out, cam, t, 16, false, after(t, W.booms) ? "cheer" : "calm", -34, -4);
      for (const [k, x] of [[0, -26], [1, -17], [2, -9]]) {
        const u = (f - W.booms - k * 2) / 30;
        if (u >= 0 && u < 1) fxAt(out, "hat", 300, 300, fxHat, [x, D0 + 2.0 + 4 * u - 2 * u * u, 32.2 - 2 * u], 0.8, 0.8, { rot: u * 6 });
      }
      break;
    }
    case "denison": {
      const big = after(t, W.hammer), shocked = after(t, W.twice);
      add(out, cam, DES, [-1.3, BF, -47.0], { mode: "stand", expr: big ? "laugh" : "grin", blink: lidAt(t, 300, [W.hammer / FPS]), look: 1, facing: 1, wave: big && f < W.weight ? q(0.8 + 0.1 * Math.sin(t * 6), 30) : undefined });
      add(out, cam, MK[0], [-0.15, BF, -46.3], { mode: "stand", expr: shocked ? "shock" : "smile", blink: lidAt(t, 301, [W.twice / FPS]), look: 1 });
      add(out, cam, MK[1], [1.2, BF, -46.8], { mode: "stand", expr: shocked ? "shock" : "nervous", blink: lidAt(t, 302, [W.twice / FPS]), look: 1, facing: 1 });
      if (bp) burst(out, f, W.hammer - 2, 10, toCam(cam, lipAt(HAMMER_ANG, 1.6 + 0.21 * bp.hammer), 0.4), 1.6);
      break;
    }
    case "applause": {
      yardCrowd(out, cam, t, 12, "cheer", -12, -44.5, 9, 5);
      for (let k = 0; k < 4; k++) {
        const u = (t * 0.5 + k / 4) % 1, at: V3 = [-15 + k * 2.2, D0 + 3 + 3 * u, -44 + k * 0.5];
        fxAt(out, `note${k % 2}`, 220, 240, (p) => fxNote(p, k % 2), at, 0.8, 0.87, { rot: q(0.3 * Math.sin(t * 3 + k), 20) });
      }
      break;
    }
    case "crack": {
      ring(out, cam, f, W.bong, 18, [BX, BY - 1.5, BZ], 4.0, 0, 1.6);
      burst(out, f, W.crack - 1, 10, toCam(cam, crackAt(0), 0.25), 1.1);
      if (f >= W.broken2 - 4) {
        add(out, cam, DES, [-1.3, BF, -47.2], { mode: "stand", expr: "shock", blink: lidAt(t, 300), look: 1, facing: 1 });
        add(out, cam, MK[0], [-0.2, BF, -46.5], { mode: "stand", expr: "pained", blink: lidAt(t, 301), look: 1 });
        add(out, cam, MK[1], [1.25, BF, -46.9], { mode: "stand", expr: "shock", blink: lidAt(t, 302), look: 1 });
      }
      break;
    }
    case "treasurer": {
      const phew = after(t, W.nobody);
      add(out, cam, TRES, [-15.9, D0, -44.0], { mode: "stand", expr: phew ? (after(t, W.third) ? "relief_open" : "relief") : "nervous", blink: lidAt(t, 500, [W.nobody / FPS]), facing: 0 });
      fxAt(out, "moneybag", 300, 300, fxMoneyBag, [-15.9, D0 + 1.12, -43.72], 0.56, 0.56, { rot: 0.12 });
      if (f >= W.third - 6) { const pop = q(easeO((f - W.third + 6) / 8), 20); fxAt(out, `nobell${pop}`, 600, 600, (p) => fxNoBell(p, pop), [-15.05, D0 + 2.55, -43.9], 1.1); }
      add(out, cam, MPS[3], [-18.6, D0, -47.8], { mode: "stand", expr: phew ? "grin" : "neutral", blink: lidAt(t, 813) });
      add(out, cam, MPS[4], [-12.9, D0, -48.2], { mode: "stand", expr: phew ? "smile" : "neutral", blink: lidAt(t, 814) });
      break;
    }
    case "plaster": {
      const on = after(t, W.keep);
      add(out, cam, DES, [-1.2, BF, -47.2], { mode: "stand", expr: on ? "grin" : "nervous", blink: lidAt(t, 300, [W.keep / FPS]), look: 1, facing: 1 });
      add(out, cam, WORK[1], [1.9, BF, -47.2], { mode: "stand", expr: on ? "grin" : "smile_closed", blink: lidAt(t, 701), look: 1, facing: 1, wave: f >= W.keep - 8 && f < W.keep + 14 ? 0.7 : undefined });
      burst(out, f, W.keep - 1, 10, toCam(cam, crackAt(0), 0.25), 0.9, "#ffe0c8");
      break;
    }
    case "card1": {
      const st = f < W.brittle - 2 ? 0 : 1, u = st === 0 ? clamp01((f - 1060) / 56) : clamp01((f - W.brittle + 2) / 14);
      const pop = q(easeO((f - 1048) / 10), 20), uu = q(u, 30);
      fxAt(out, `bronze${st}|${uu}`, 900, 900, (p) => fxBronzeCard(p, st, uu), CARD_AT, 2.3 * pop + 0.01);
      break;
    }
    case "glass": {
      const crack = f < W.whack ? 0 : f < W.cracks2 - 1 ? 0.3 : 0.5 + 0.5 * clamp01((f - W.cracks2 + 1) / 14);
      const ck = q(crack, 20);
      fxAt(out, `glass${ck}`, 400, 600, (p) => fxGlass(p, ck), GLASS_AT, 0.3, 0.45);
      // the spoon: taps on "tap" and after "gently", winds up and whacks on "whack"
      const tapAt = (h: number, lift: number) => { const d = f - h; return d >= -8 && d < -2 ? lift * smooth01((d + 8) / 6) : d >= -2 && d < 0 ? lift * (-d / 2) : 0; };
      const lift = Math.max(tapAt(W.tap, 0.12), tapAt(W.gently + 6, 0.1), tapAt(W.whack, 0.42));
      const w = 0.5, tip: V3 = [GLASS_AT[0] + 0.12 + lift * 0.6, GLASS_AT[1] + 0.12 + lift, GLASS_AT[2] + 0.02];
      if (f < W.cracks2 + 20) fxAt(out, "spoon", 600, 300, fxSpoon, [tip[0] + 0.433 * w, tip[1], tip[2]], w, w / 2, { rot: q(-lift * 1.2, 40) });
      for (let k = 0; k < 3; k++) {
        const u = (f - W.sings + 4 - k * 6) / 30;
        if (u >= 0 && u < 1) fxAt(out, `bnote${k % 2}`, 220, 240, (p) => fxNote(p, k % 2, "#3a6fb0"), [GLASS_AT[0] - 0.15 + k * 0.12, GLASS_AT[1] + 0.25 + 0.35 * u, GLASS_AT[2]], 0.12, 0.13, { rot: q(0.3 * Math.sin(u * 6 + k), 20) });
      }
      burst(out, f, W.cracks2 - 1, 9, [GLASS_AT[0], GLASS_AT[1] + 0.08, GLASS_AT[2] + 0.05], 0.6);
      break;
    }
    case "card2": {
      const st = f < W.bigger - 2 ? 0 : f < W.makes - 2 ? 1 : 2;
      const u = st === 0 ? clamp01((f - 1274) / 28) : st === 1 ? clamp01((f - W.bigger + 2) / 30) : clamp01((f - W.bigger2 + 2) / 12);
      const pop = q(easeO((f - 1266) / 10), 20), uu = q(u, 30);
      fxAt(out, `hammer${st}|${uu}`, 900, 900, (p) => fxHammerCard(p, st, uu), CARD_AT, 2.3 * pop + 0.01);
      break;
    }
    case "quarter": {
      const Qa = QUARTER[0];
      for (const h of [W.hours, W.rung, W.bell4]) ring(out, cam, f, h, 16, [Qa[0], Qa[1] - 0.8, Qa[2]], 1.8, 0, 0.8);
      if (f >= W.big - 8) fxAt(out, `gloom${q(t, 15)}`, 600, 500, (p) => fxGloom(p, q(t, 15)), [BX, BY + 0.95, BZ + 0.9], 3.0, 2.5);
      break;
    }
    case "turn": {
      const idea = after(t, W.idea), pushing = f >= W.turn - 4 && f < W.turn + 26;
      add(out, cam, ENG, [-0.9, BF, -46.8], { mode: "stand", expr: idea ? "grin" : "neutral", blink: lidAt(t, 510, [W.idea / FPS]), look: 1, facing: 1, wave: idea && f < W.turn ? 0.9 : undefined });
      const iu = (f - W.idea + 3) / 16;
      if (iu >= 0 && iu < 1) { const k = q(iu, 30); fxAt(out, `idea${k}`, 500, 500, (p) => fxIdea(p, k), [-0.9, BF + 2.45, -46.7], 1.0); }
      add(out, cam, WORK[0], [-1.75, BF, -49.6], { mode: "stand", expr: pushing ? "pained" : "smile", blink: lidAt(t, 700), look: 1, facing: 1, wave: pushing ? 0.45 : undefined });
      burst(out, f, W.hits - 1, 8, toCam(cam, lipAt(HAMMER_ANG, 1.42, BY - 1.75), 0.2), 0.7);
      for (const h of [W.swap - 2, W.lighter - 2]) {
        const u = (f - h) / 14;
        if (u >= 0 && u < 1) { const k = q(u, 30); fxAt(out, `puff${k}`, 300, 300, (p) => fxPuff(p, k), toCam(cam, lipAt(HAMMER_ANG, 1.8, BY - 1.95), 0.3), 1.1, 1.1, { soft: true }); }
      }
      ring(out, cam, f, W.hammer4 + 4, 16, [BX, BY - 1.5, BZ], 3.0, 0, 1.6);
      break;
    }
    case "works": {
      ring(out, cam, f, W.works, 20, [BX, BY - 1.5, BZ], 4.0, 0, 1.6);
      const cheer = after(t, W.works);
      add(out, cam, ENG, [-1.3, BF, -47.2], { mode: "stand", expr: cheer ? "laugh" : "nervous", blink: lidAt(t, 510), look: 1, wave: cheer ? q(Math.sin(t * 7), 30) : undefined });
      add(out, cam, WORK[0], [-0.1, BF, -46.5], { mode: "stand", expr: cheer ? "grin" : "nervous", blink: lidAt(t, 700), look: 1, wave: cheer ? q(Math.sin(t * 7 + 1), 30) : undefined });
      add(out, cam, DES, [1.3, BF, -46.9], { mode: "stand", expr: cheer ? "grin" : "stern", blink: lidAt(t, 300), look: 1, facing: 1 });
      break;
    }
    case "tourists": {
      ring(out, cam, f, W.bell6 - 1, 30, [TW.x, BF + 3, TW.z], 40, 1, 10);
      const puz = after(t, W.slightly);
      bankCrowd(out, cam, t, 14, true, puz ? "puzzled" : "calm", -34, -10);
      if (puz) for (let k = 0; k < 3; k++) {
        const u = (t * 0.45 + k / 3) % 1, at: V3 = [-26.4 + k * 0.7, D0 + 2.3 + 1.2 * u, 32.0];
        fxAt(out, `wnote${k % 2}`, 220, 240, (p) => fxNote(p, k % 2, "#7a5ac9"), at, 0.32, 0.35, { rot: q(0.5 * Math.sin(t * 5 + k * 2), 20) });
      }
      break;
    }
    case "end": {
      ring(out, cam, f, W.bong3 - 1, 34, [TW.x, BF + 3, TW.z], 70, 0, 12);
      ring(out, cam, f, W.world, 34, [TW.x, BF + 3, TW.z], 90, 1, 12);
      ring(out, cam, f, W.bell7 - 2, 20, [BX, BY - 1.5, BZ], 4.0, 0, 1.6);
      break;
    }
  }
  return out;
};
export { FPS };
