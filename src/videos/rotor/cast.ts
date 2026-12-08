// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxBang, fxPuff, fxBubble, fxNoSail, fxNoOar, fxCross, fxMotor, fxWind, fxFwd, fxSpinCard, fxKickCard, fxSweepCard, fxFastCard, fxTowerCard, fxFuelCard } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, ROOM, ROOM2, RIVER, RIVER_W, STAITHE, SEA, BEACH_Z, DECK, ROT_X, TDECK, TROT_X, shipAt, shipPt, tankPt } from "./story";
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

// ---------------- the cast of 1955 (our own caricatures, not likenesses) ----------------
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
/** Cockerell: a brown cardigan over a shirt, grey hair, spectacles, a moustache */
/** Anton Flettner: dark suit, a fedora, round specs, a dark moustache */
const FLETT = who(900, { jacket: "#2b2f3a", pants: "#2b2f3a", boots: "#1d1b26", hat: "brim", hatCol: "#4a4038", specs: true, moustache: "#3a2a20", buttons: "#c9a46a", skin: SKINS[0] } as Outfit, "flett");
/** the captain: navy coat, white cap, a grey beard */
const CAPT = who(901, { jacket: "#1f2f5a", pants: "#1f2f5a", boots: "#1d1b26", hat: "cap", cap: "#f4f1ea", buttons: "#e8c45a", beard: "#c8c4bc", build: "stout", skin: SKINS[1] } as Outfit, "capt");
/** the 2018 deckhand: orange overalls, a white hard cap */
const DECKY = who(902, { jacket: "#e8792e", pants: "#e8792e", boots: "#2b2730", hat: "cap", cap: "#f4f1ea", skin: SKINS[2] } as Outfit, "decky");
const CREW: Who[] = Array.from({ length: 3 }, (_, v) => who(1000 + v, { jacket: ["#d8d4c8", "#3a4a5a", "#c8573a"][v], pants: "#3a3a44", boots: "#2b2730", hat: v === 1 ? "cap" : "hair", cap: "#2b2730", hair: ["#5a3b2a", "#2b2730", "#8a5a2a"][v], skin: SKINS[(v + 1) % 4] } as Outfit, `crew${v}`));
const FOLK: Who[] = Array.from({ length: 8 }, (_, v) => who(1100 + v, { jacket: ["#3a7ab8", "#c25a7a", "#5a8a4a", "#d9a441", "#7a4a8a", "#c8573a", "#4a8a8a", "#b8864a"][v], pants: ["#3b3f52", "#5a5a62", "#d8cfb8"][v % 3], boots: "#2b2730",
  hat: v % 3 === 0 ? "brim" : v % 3 === 1 ? "cap" : "hair", hatCol: "#e8dcc0", cap: "#2b2730", hair: ["#5a3b2a", "#2b2730", "#c9a46a"][v % 3], skin: SKINS[v % 4] } as Outfit, `folk${v}`));

// ---------------- moments ----------------
const R_RV = R_(RIVER), R_SE = R_(SEA);
const sparkAt = (out: Stage, f: number, f0: number, at: V3, size = 0.35) => {
  const u = (f - f0) / 14;
  if (u < 0 || u >= 1) return;
  const pop = q(Math.sin(Math.PI * u), 12);
  fxAt(out, `spk${pop}`, 200, 200, (p) => sparkle(p, 100, 100, 70 * pop + 2, "#fff3b0"), at, size);
};
const shake = (f: number, f0: number, f1: number) => (f < f0 || f > f1 ? 0 : q(0.14 * Math.sin((f - f0) * 0.75), 20));
/** a thought bubble over someone's head, popping in at f0 */
const bubble = (out: Stage, cam: CamInfo, at: V3, f: number, f0: number, kind: string, t: number, size = 0.9, f1 = 1e9) => {
  if (f < f0 - 1 || f > f1) return;
  const pop = q(easeO((f - f0) / 8), 16), ph = q(t % 4, 30);
  fxAt(out, `bub${kind}|${pop}|${ph}`, 500, 420, (p) => fxBubble(p, pop, kind, ph), off(cam, at, 0.55 * size, 2.15 + 0.35 * size, 0.2), size, size * 0.84);
};
/** a pop-in icon floating in front of the lens (d metres ahead), from f0 to f1 */
const lensPop = (out: Stage, cam: CamInfo, f: number, f0: number, f1: number, key: string, draw: (pop: number) => (p: Pen) => void, d: number, r: number, u: number, size: number) => {
  if (f < f0 - 1 || f > f1) return;
  const pop = q(easeO((f - f0) / 7) * (1 - easeO((f - f1 + 6) / 6)), 16);
  if (pop < 0.02) return;
  fxAt(out, `${key}${pop}`, 400, 400, draw(pop), lensAt(cam, d, r, u), size);
};
/** people on the ship's deck at local (x, z) */
const onDeck = (id: number, f: number, x: number, z: number): V3 => shipPt(id, f, [x, DECK + 0.02, z]);
const crewOn = (out: Stage, cam: CamInfo, id: number, f: number, t: number, n: number, withFlett: boolean, withCapt = true) => {
  if (!shipAt(id, f)) return;
  const spots: [number, number][] = [[13, 3.0], [9, -1.8], [-4, 2.4], [-14, -2.0], [5, 2.6]];
  let k = 0;
  if (withCapt) add(out, cam, CAPT, onDeck(id, f, spots[k][0], spots[k++][1]), { mode: "stand", expr: "smile", blink: lidAt(t, CAPT.i), look: -1 }, { noBlob: true, near: 1.4 });
  if (withFlett) add(out, cam, FLETT, onDeck(id, f, spots[k][0], spots[k++][1]), { mode: "stand", expr: "grin", blink: lidAt(t, FLETT.i), look: -1 }, { noBlob: true, near: 1.4 });
  for (let i = 0; i < n; i++, k++) add(out, cam, CREW[i % 3], onDeck(id, f, spots[k][0], spots[k][1]), { mode: "stand", expr: "smile", blink: lidAt(t, CREW[i % 3].i), look: 0, wave: i === 1 ? q(0.5 + 0.4 * Math.sin(t * 6), 20) : undefined }, { noBlob: true, near: 1.4 });
};
/** wind streaks drifting across, centred at `at` */
const windAt = (out: Stage, t: number, at: V3, w: number, u = 1, k = 0) => {
  const ph = q((t * 0.7 + k * 0.37) % 1, 30);
  fxAt(out, `wind${ph}|${q(u, 10)}`, 600, 300, (p) => fxWind(p, ph, u), at, w, w / 2, { soft: true });
};

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  const HW = RIVER_W / 2, quayY = 0.47, Q = (x: number, z: number): V3 => R_RV([STAITHE + x, quayY, z]);
  switch (s.crowd) {
    case "hook": {
      // Flettner on the quay, grinning as the sails come down; two hands on deck
      const at = Q(15, HW + 3.6);
      man(out, cam, FLETT, at, t, f >= W.off - 2 ? "grin" : f >= W.engineer - 2 ? "smile" : "neutral", { look: -1 }, [W.engineer, W.off], 1.6);
      crewOn(out, cam, id, f, t, 2, false, false);
      sparkAt(out, f, W.off - 2, toCam(cam, onDeck(id, f, -1.5, 0).map((v, i) => (i === 1 ? v + 9 : v)) as V3, 2), 2.4);
      break;
    }
    case "chimneys": {
      man(out, cam, FLETT, Q(20, HW + 3.4), t, f >= W.chimneys - 2 ? "laugh" : "grin", { look: -1, wave: f >= W.chimneys - 2 ? 0.8 : undefined }, [W.chimneys], 1.6);
      ([[FOLK[0], 23.5, HW + 2.8], [FOLK[1], 25, HW + 3.8]] as const).forEach(([w, x, z], k) => man(out, cam, w, Q(x, z), t, f >= W.spinning - 2 + 4 * k ? "shock" : "neutral", { look: -1 }, [W.spinning], 1.6));
      break;
    }
    case "name": {
      if (f < W.ship2 - 4) {
        const at = Q(-2.4, HW + 3.6);
        man(out, cam, FLETT, at, t, f >= W.flettner - 2 ? "grin" : "smile", { look: 1, wave: f >= W.flettner - 2 && f < W.flettner + 18 ? 0.7 : undefined }, [W.flettner], 1.2);
        sparkAt(out, f, W.flettner - 2, off(cam, at, 0.5, 2.3, 0.3), 0.3);
      } else {
        man(out, cam, FLETT, Q(14, HW + 2.6), t, "grin", { look: -1 }, [], 1.6);
        crewOn(out, cam, id, f, t, 2, false, true);
        sparkAt(out, f, W.buckau - 2, toCam(cam, onDeck(id, f, 17, 0).map((v, i) => (i === 1 ? v + 1.2 : v)) as V3, 3), 1.2);
      }
      break;
    }
    case "tall": {
      if (f < W.little - 4) {
        man(out, cam, FOLK[2], Q(-14, HW + 3.4), t, f >= W.taller - 2 ? "shock" : "neutral", { look: -1 }, [W.taller], 1.6);
        sparkAt(out, f, W.house - 2, toCam(cam, R_RV([STAITHE - 14, 7.2, HW + 19]), 3), 1.4);
      } else {
        const ph = q(t % 4, 30), mt = R_RV([0, 0, 0]); void mt;
        const foot = onDeck(id, f, ROT_X[0] + 1.6, 2.4);
        fxAt(out, `motor${ph}`, 300, 300, (p) => fxMotor(p, ph), toCam(cam, [foot[0], foot[1] + 0.9, foot[2]], 1.2), 1.8);
        man(out, cam, CREW[1], onDeck(id, f, -4.5, 3.2), t, f >= W.spun - 2 ? "grin" : "smile", { look: -1, wave: f >= W.round - 2 ? q(Math.sin(t * 10), 20) : undefined }, [W.spun], 1.2);
      }
      break;
    }
    case "nosail": {
      lensPop(out, cam, f, W.no - 2, W.no2 - 4, "nosail", (pop) => (p) => fxNoSail(p, pop), 9, -1.0, 2.4, 2.3);
      lensPop(out, cam, f, W.no2 - 2, W.just - 2, "nooar", (pop) => (p) => fxNoOar(p, pop), 9, 1.0, 2.4, 2.3);
      for (const x of ROT_X) sparkAt(out, f, W.towers - 2 + (x > 0 ? 4 : 0), toCam(cam, onDeck(id, f, x, 0).map((v, i) => (i === 1 ? v + 15 : v)) as V3, 3), 1.6);
      man(out, cam, FLETT, Q(4, HW + 3.4), t, "grin", { look: -1 }, [], 1.6);
      break;
    }
    case "stare": {
      // the people of Kiel along the quay
      const xs = [-2, 0.4, 2.6, 4.6, 6.8, 9, 11.2, 13.2];
      xs.forEach((x, k) => {
        const z = HW + 2.6 + (k % 2) * 1.4, react = f >= W.stared - 2 + (k % 3) * 2;
        man(out, cam, FOLK[k], Q(x, z), t, react ? (k % 3 === 2 ? "relief_open" : "shock") : f >= W.stopped - 2 ? "neutral" : "smile", { look: k < 4 ? 1 : -1, headTilt: react ? 0.1 + shake(f, W.stared - 2, W.stared + 12) : undefined, wave: react && k === 3 ? 0.9 : undefined }, [W.stopped, W.stared], 1.6);
      });
      if (f >= W.stared - 3) { const pop = q(easeO((f - W.stared + 3) / 6), 16); fxAt(out, `bang${pop}`, 400, 400, (p) => fxBang(p, pop), off(cam, Q(4.6, HW + 2.6), 0.6, 2.6, 0.3), 0.9); }
      break;
    }
    case "away": {
      ([[0, 12, HW + 3.2], [1, 13.6, HW + 2.6], [2, 10.2, HW + 2.8], [3, 15.4, HW + 3.6], [4, 8.6, HW + 3.4]] as const).forEach(([k, x, z]) =>
        man(out, cam, FOLK[k], Q(x, z), t, k % 2 ? "laugh" : "grin", { look: -1, wave: k % 3 !== 2 ? q(Math.sin(t * 9 + k * 1.3), 30) : undefined }, [], 1.6));
      crewOn(out, cam, id, f, t, 1, true, true);
      break;
    }
    case "north": crewOn(out, cam, id, f, t, 2, true, true); break;
    case "atlantic": {
      crewOn(out, cam, id, f, t, 2, true, true);
      sparkAt(out, f, W.renamed - 2, toCam(cam, onDeck(id, f, 18, 0).map((v, i) => (i === 1 ? v + 0.8 : v)) as V3, 3), 1.6);
      if (f >= W.newyork - 6) sparkAt(out, f, W.newyork + 2, toCam(cam, R_SE([0, 60, 520]), 40), 14);
      break;
    }
    case "luckily": {
      const at = onDeck(id, f, 8, 2.2);
      add(out, cam, CAPT, at, { mode: "stand", expr: f >= W.wind - 2 ? "whistle" : "smile_closed", blink: lidAt(t, CAPT.i, [W.wind / FPS]), look: 1 }, { noBlob: true, near: 1.2 });
      for (let k = 0; k < 2; k++) windAt(out, t, lensAt(cam, 9, -0.8 + 1.4 * k, 1.5 - 0.5 * k), 2.6, clamp01((f - W.luckily) / 15), k);
      bubble(out, cam, at, f, W.most - 4, "zzz", t, 0.8);
      break;
    }
    case "unluckily": {
      const ph = q(t % 4, 30), foot = onDeck(id, f, ROT_X[0] + 1.6, 2.4);
      fxAt(out, `motor${ph}`, 300, 300, (p) => fxMotor(p, ph), toCam(cam, [foot[0], foot[1] + 0.9, foot[2]], 1.2), 1.8);
      add(out, cam, CAPT, onDeck(id, f, -4.5, 3.2), { mode: "stand", expr: f >= W.dont - 2 ? "dazed" : f >= W.unluckily - 2 ? "nervous" : "smile", blink: lidAt(t, CAPT.i, [W.unluckily / FPS, W.dont / FPS]), look: -1, headTilt: shake(f, W.dont - 2, W.dont + 14) }, { noBlob: true, near: 1.2 });
      lensPop(out, cam, f, W.they - 2, 2000, "fwd", (pop) => (p) => fxFwd(p, pop), 6, -0.2, 1.5, 1.5);
      lensPop(out, cam, f, W.dont - 1, 2000, "cross", (pop) => (p) => fxCross(p, pop), 5.9, -0.2, 1.5, 1.1);
      break;
    }
    case "spincard": { const u = q(clamp01((f - (W.shoved - 10)) / 26), 30), ph = q(t % 20, 30); card(out, `spin${u}|${ph}`, (p) => fxSpinCard(p, u, ph), f, 926); break; }
    case "kickcard": { const u = q(clamp01((f - (W.kick + 4)) / 40), 40), ph = q(t % 20, 30); card(out, `kick${u}|${ph}`, (p) => fxKickCard(p, u, ph), f, 1004); break; }
    case "sweepcard": { const u = q(clamp01((f - (W.sweeps - 10)) / 90), 60), ph = q(t % 20, 30); card(out, `sweep${u}|${ph}`, (p) => fxSweepCard(p, u, ph), f, 1059); break; }
    case "fastcard": { const u = q(clamp01((f - (W.rushes - 6)) / 90), 60), ph = q(t % 20, 30); card(out, `fast${u}|${ph}`, (p) => fxFastCard(p, u, ph), f, 1181); break; }
    case "towercard": { const u = q(clamp01((f - (W.footballs - 6)) / 40), 40), ph = q(t % 20, 30); card(out, `tower${u}|${ph}`, (p) => fxTowerCard(p, u, ph), f, 1296); break; }
    case "forward": {
      crewOn(out, cam, id, f, t, 1, true, true);
      for (let k = 0; k < 2; k++) windAt(out, t, lensAt(cam, 16, -1.4 + 2.6 * k, 2.6 - 1.2 * k), 4, clamp01((f - W.blew) / 12), k);
      lensPop(out, cam, f, W.forward - 3, 2000, "fwdbig", (pop) => (p) => fxFwd(p, pop), 9, -0.4, -0.6, 3.4);
      break;
    }
    case "fuelcard": { const u = q(clamp01((f - (W.twelve - 6)) / 110), 60), ph = q(t % 20, 30); card(out, `fuel${u}|${ph}`, (p) => fxFuelCard(p, u, ph), f, 1451); break; }
    case "down": {
      man(out, cam, FLETT, Q(14, HW + 3.2), t, f >= W.back - 2 ? "pained" : f >= W.down - 2 ? "shock" : f >= W.cheap - 2 ? "nervous" : "smile", { look: -1, headTilt: f >= W.back - 2 ? 0.12 : undefined }, [W.cheap, W.down, W.back], 1.6);
      crewOn(out, cam, id, f, t, 2, false, false);
      break;
    }
    case "century": {
      for (let k = 0; k < 2; k++) walker(out, cam, FOLK[5 + k], Q(10 + ((t * 0.7 * (k ? 1 : -1)) % 6) + 4 * k, HW + 2.8 + k * 0.8), k ? 1 : -1, 0, 0.7, t, "smile_closed");
      break;
    }
    case "tanker": {
      if (f >= W.thirty - 4) {
        const at = tankPt(id, f, [TROT_X[0] + 5, TDECK + 0.05, 3.6]);
        man(out, cam, DECKY, at, t, f >= W.tall2 - 2 ? "shock" : "grin", { look: -1, wave: f < W.tall2 - 2 ? q(Math.sin(t * 9), 30) : undefined }, [W.tall2], 1.2);
        sparkAt(out, f, W.tall2 - 2, toCam(cam, tankPt(id, f, [TROT_X[0], TDECK + 31, 0]), 4), 3);
      }
      break;
    }
    case "ending": {
      const at = R_SE([0.6, 0.25, BEACH_Z + 7]);
      man(out, cam, FLETT, at, t, f >= W.now - 2 ? (f >= W.chimneys3 - 2 ? "laugh" : "grin") : f >= W.off2 - 2 ? "smile_closed" : "smile", { look: 1, wave: f >= W.chimneys3 - 2 ? 0.8 : undefined }, [W.off2, W.now, W.chimneys3], 1.2);
      sparkAt(out, f, W.on2 - 2, off(cam, at, 0.55, 2.35, 0.3), 0.35);
      break;
    }
  }
  return out;
};
export { FPS };
void after; void profile; void bodySide; void fxBurst; void burst; void ROOM; void CARD_AT; void cheerWave; void gyAt; void smooth01; void fxPuff; void LB_; void ST_;
