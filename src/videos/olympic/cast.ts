// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxBang, fxPuff, fxBubble, fxCross, fxWind, fxRope, fxSwirl, fxGavel, fxMoney, fxGap, fxGapCard, fxHoseCard, fxLessCard, fxShipsCard, fxBiggerCard, fxCalCard } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, ROOM, ROOM2, RIVER, RIVER_W, STAITHE, LDECK, LSUP, LB, FUN_X, FUN_H, HDECK, HL, NB, NDECK, NL, posesAt, shipPt, ShipPose } from "./story";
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

// ---------------- the cast of 1911 (our own caricatures, not likenesses) ----------------
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
/** Captain Smith: navy coat, white cap, a white beard */
const SMITH = who(900, { jacket: "#1f2f5a", pants: "#1f2f5a", boots: "#1d1b26", hat: "cap", cap: "#f4f1ea", buttons: "#e8c45a", beard: "#f1ede4", build: "stout", skin: SKINS[1] } as Outfit, "smith");
/** the Hawke's commander: dark navy coat, a dark cap, a ginger moustache */
const BLUNT = who(901, { jacket: "#1a2440", pants: "#1a2440", boots: "#1d1b26", hat: "cap", cap: "#23242c", buttons: "#e8c45a", moustache: "#b8643a", skin: SKINS[0] } as Outfit, "blunt");
/** the helmsman: white jumper, navy cap */
const HELM = who(902, { jacket: "#eceae2", pants: "#24304e", boots: "#1d1b26", hat: "cap", cap: "#24304e", skin: SKINS[2] } as Outfit, "helm");
/** the judge: black robe, a white wig, spectacles */
const JUDGE = who(903, { jacket: "#1d1b26", pants: "#1d1b26", boots: "#1d1b26", hat: "hair", hair: "#f4f1ea", specs: true, build: "stout", skin: SKINS[1] } as Outfit, "judge");
/** the shipowner: grey suit, top hat, moustache */
const OWNER = who(904, { jacket: "#4a4e5a", pants: "#3a3a44", boots: "#1d1b26", hat: "tophat", hatCol: "#1d1b26", moustache: "#5a4a3a", buttons: "#c9a46a", skin: SKINS[0] } as Outfit, "owner");
/** the rower: a red jumper, a straw-coloured cap */
const ROWER = who(905, { jacket: "#c8573a", pants: "#3a3a44", boots: "#2b2730", hat: "cap", cap: "#e8c45a", skin: SKINS[3] } as Outfit, "rower");
/** the New York's deckhand */
const DECKY = who(906, { jacket: "#2f4a6a", pants: "#2b2f3a", boots: "#2b2730", hat: "cap", cap: "#f4f1ea", skin: SKINS[2] } as Outfit, "decky");
const FOLK: Who[] = Array.from({ length: 10 }, (_, v) => who(1100 + v, { jacket: ["#3a7ab8", "#c25a7a", "#5a8a4a", "#d9a441", "#7a4a8a", "#c8573a", "#4a8a8a", "#b8864a", "#8a3a3a", "#3a5a8a"][v], pants: ["#3b3f52", "#5a5a62", "#d8cfb8"][v % 3], boots: "#2b2730",
  hat: v % 3 === 0 ? "brim" : v % 3 === 1 ? "cap" : "hair", hatCol: "#e8dcc0", cap: "#2b2730", hair: ["#5a3b2a", "#2b2730", "#c9a46a"][v % 3], dress: v % 4 === 1 ? ["#c25a7a", "#7a4a8a"][v % 2] : undefined, skin: SKINS[v % 4] } as Outfit, `folk${v}`));

// ---------------- moments ----------------
const R_RV = R_(RIVER);
const sparkAt = (out: Stage, f: number, f0: number, at: V3, size = 0.35) => {
  const u = (f - f0) / 14;
  if (u < 0 || u >= 1) return;
  const pop = q(Math.sin(Math.PI * u), 12);
  fxAt(out, `spk${pop}`, 200, 200, (p) => sparkle(p, 100, 100, 70 * pop + 2, "#fff3b0"), at, size);
};
const shake = (f: number, f0: number, f1: number) => (f < f0 || f > f1 ? 0 : q(0.14 * Math.sin((f - f0) * 0.75), 20));
/** a pop-in icon floating in front of the lens (d metres ahead), from f0 to f1 */
const lensPop = (out: Stage, cam: CamInfo, f: number, f0: number, f1: number, key: string, draw: (pop: number) => (p: Pen) => void, d: number, r: number, u: number, size: number) => {
  if (f < f0 - 1 || f > f1) return;
  const pop = q(easeO((f - f0) / 7) * (1 - easeO((f - f1 + 6) / 6)), 16);
  if (pop < 0.02) return;
  fxAt(out, `${key}${pop}`, 400, 400, draw(pop), lensAt(cam, d, r, u), size);
};
/** smoke from a liner's funnels (or the Hawke's), puffs drifting aft and up */
const smokeOf = (out: Stage, s: ShipPose, t: number, xs: number[], top: number, k = 1, n = 3) => {
  if (!s) return;
  xs.forEach((x, j) => {
    for (let i = 0; i < n; i++) {
      const u = q(((t * 0.35 + i / n + j * 0.17) % 1), 24), at = shipPt(s, [x + 2 + 16 * u * k, top + 2 + 9 * u * k, 0]);
      fxAt(out, `puff|${u}`, 300, 300, (p) => fxPuff(p, u, "120,118,128"), at, (5 + 7 * u) * k, (5 + 7 * u) * k, { soft: true });
    }
  });
};
const linerSmoke = (out: Stage, s: ShipPose, t: number) => smokeOf(out, s, t, FUN_X.slice(0, Math.round(4 * (s?.funnels ?? 1))), LSUP + 2.2 + FUN_H);
/** people standing on a ship's deck (local coords), no contact blob */
const onShip = (out: Stage, cam: CamInfo, w: Who, s: ShipPose, d: V3, t: number, expr: Expr, more: Partial<FrontOpts> = {}, swaps: number[] = [], near = 1.4) => {
  if (!s) return;
  add(out, cam, w, shipPt(s, d), { mode: "stand", expr, blink: lidAt(t, w.i, swaps.map((x) => x / FPS)), look: 0, ...more }, { noBlob: true, near });
};
/** the quay crowd: n folk along the quay edge from rel x x0 spaced dx */
const quayCrowd = (out: Stage, cam: CamInfo, t: number, f: number, n: number, x0: number, dx: number, react: number, rexpr: Expr, wave = false, look = -1) => {
  const HW = RIVER_W / 2;
  for (let k = 0; k < n; k++) {
    const at = R_RV([x0 + k * dx + 0.4 * hh(k, 3), 0.47, HW + 2.2 + (k % 2) * 1.3]);
    const r = f >= react - 2 + (k % 3) * 2;
    man(out, cam, FOLK[k % FOLK.length], at, t, r ? (k % 4 === 3 ? "relief_open" : rexpr) : "smile", { look, wave: wave && k % 3 !== 2 ? q(Math.sin(t * 9 + k * 1.3), 30) : r && k % 3 === 0 ? 0.8 : undefined }, [react], 1.6);
  }
};

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t), P = posesAt(id, f);
  LNAME = s.light;
  findSun(cam, SUN);
  const HW = RIVER_W / 2;
  linerSmoke(out, P.liner, t); linerSmoke(out, P.twin, t);
  if (P.hawke) smokeOf(out, P.hawke, t, [-4, 5], HDECK + 8, 0.6);
  switch (s.crowd) {
    case "hook": {
      // the rower, drawn toward the passing liner at "rude habit"
      const r = P.row;
      onShip(out, cam, ROWER, r, [0.6, 0.15, 0], t, f >= W.rude - 2 ? "shock" : f >= W.titanic - 2 ? "smile_closed" : "neutral", { mode: "sit", look: -1, headTilt: shake(f, W.rude - 2, W.rude + 14) }, [W.rude], 1.2);
      if (f >= W.rude - 3 && r) { const pop = q(easeO((f - W.rude + 3) / 6), 16); fxAt(out, `bang${pop}`, 400, 400, (p) => fxBang(p, pop), off(cam, shipPt(r, [0.6, 0.15, 0]), 0.6, 2.2, 0.3), 0.9); }
      break;
    }
    case "biggest": {
      if (f < W.biggest - 4) quayCrowd(out, cam, t, f, 8, STAITHE + 8, 2.6, W.olympic, "grin", true);
      else {
        quayCrowd(out, cam, t, f, 4, STAITHE + 6, 2.2, W.biggest, "shock", false, 1);
        sparkAt(out, f, W.world - 6, toCam(cam, shipPt(P.liner!, [FUN_X[1], LSUP + FUN_H + 1, 0]), 6), 4);
      }
      break;
    }
    case "smith": {
      if (f < W.steamed - 4) {
        const at: V3 = [-40, LSUP + 2.9, LB / 2 + 0.8];
        onShip(out, cam, SMITH, P.liner, at, t, f >= W.smith - 2 ? "grin" : f >= W.captain - 2 ? "smile" : "smile_closed", { look: 1, wave: f >= W.smith - 2 && f < W.smith + 20 ? 0.6 : undefined }, [W.captain, W.smith], 1.2);
        sparkAt(out, f, W.smith - 2, off(cam, shipPt(P.liner!, at), 0.5, 2.3, 0.3), 0.3);
      } else quayCrowd(out, cam, t, f, 9, STAITHE + 40, 2.4, W.steamed, "grin", true, -1);
      break;
    }
    case "hawke": {
      if (f >= W.hawke - 4) {
        onShip(out, cam, BLUNT, P.hawke, [-12.2, HDECK + 3.45, 3.0], t, f >= W.same - 2 ? "smile_closed" : "stern", { look: -1 }, [W.same], 1.2);
        onShip(out, cam, HELM, P.hawke, [-12.6, HDECK + 3.45, 0.6], t, "neutral", { look: -1 }, [], 1.2);
      }
      break;
    }
    case "closer": break;
    case "wheel": {
      const hs = P.hawke;
      onShip(out, cam, HELM, hs, [-12.4, HDECK + 3.45, 0.6], t, f >= W.didnt - 2 ? "shock" : f >= W.steered - 2 ? "pained" : "neutral", { look: 1, headTilt: f >= W.steered - 2 && f < W.didnt - 2 ? q(0.08 * Math.sin(t * 12), 20) : undefined }, [W.steered, W.didnt], 1.2);
      onShip(out, cam, BLUNT, hs, [-12.0, HDECK + 3.45, 3.0], t, f >= W.didnt - 2 ? "dazed" : f >= W.hard - 2 ? "nervous" : "stern", { look: -1, wave: f >= W.steered - 2 && f < W.didnt - 2 ? 0.9 : undefined, headTilt: shake(f, W.didnt - 2, W.didnt + 14) }, [W.hard, W.didnt], 1.2);
      lensPop(out, cam, f, W.didnt - 1, 2000, "cross", (pop) => (p) => fxCross(p, pop), 6, 0.4, 1.0, 1.2);
      break;
    }
    case "slid": {
      const L = P.liner!, H = P.hawke!;
      if (f >= W.invisible - 4) {
        const a = shipPt(L, [40, 6, LB / 2]), b = shipPt(H, [-HL / 2 + 6, HDECK, 0]), m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2, (a[2] + b[2]) / 2];
        const u = q(clamp01((f - W.invisible + 4) / 16), 16), ph = q(t % 2, 30), w = Math.hypot(a[0] - b[0], a[2] - b[2]);
        fxAt(out, `rope${u}|${ph}`, 600, 200, (p) => fxRope(p, u, ph), m, w * 1.1, w * 0.37);
      }
      break;
    }
    case "swung": {
      const L = P.liner!, H = P.hawke!, bow = shipPt(H, [-HL / 2, HDECK, 0]);
      ([[FOLK[0], [47, LDECK + 0.05, 5.6]], [FOLK[1], [50, LDECK + 0.05, 4.8]], [FOLK[2], [45, LDECK + 0.05, 4.4]]] as const).forEach(([w, d], k) => {
        const at = shipPt(L, d as V3), react = f >= W.straight - 2 + 2 * k;
        profile(out, cam, w, at, bow[0] - at[0], bow[2] - at[2], { mode: "stand", expr: react ? "shock" : "neutral", blink: lidAt(t, w.i, [W.straight / FPS]) });
      });
      break;
    }
    case "crunch": {
      const L = P.liner!, hit = shipPt(L, [39, 4.6, LB / 2 + 0.5]);
      burst(out, f, W.crunch - 1, 12, toCam(cam, hit, 4), 14);
      for (let i = 0; i < 4; i++) { const u = q(clamp01((f - W.crunch - 2 * i) / 40), 24); if (u > 0 && u < 1) fxAt(out, `dust${i}|${u}`, 300, 300, (p) => fxPuff(p, u, "200,196,190"), toCam(cam, [hit[0] + 3 * Math.sin(i * 2), hit[1] + 2 + 5 * u, hit[2] + 2 + i], 3), 4 + 6 * u, 4 + 6 * u, { soft: true }); }
      if (f < W.two2 - 4 && f >= W.crunch - 3) { const pop = q(easeO((f - W.crunch + 3) / 6), 16); fxAt(out, `bang${pop}`, 400, 400, (p) => fxBang(p, pop), toCam(cam, [hit[0], hit[1] + 12, hit[2]], 8), 7); }
      if (f >= W.two2 - 4) { sparkAt(out, f, W.two2 - 2, toCam(cam, shipPt(L, [36, 4.2, LB / 2]), 2), 2.2); sparkAt(out, f, W.huge - 2, toCam(cam, shipPt(L, [42.5, 5.2, LB / 2]), 2), 2.2); }
      break;
    }
    case "afloat": {
      sparkAt(out, f, W.stayed - 2, toCam(cam, shipPt(P.liner!, [0, LSUP + FUN_H + 4, 0]), 10), 8);
      break;
    }
    case "blamed": {
      const at: V3 = [-12.2, HDECK + 3.45, 3.0];
      onShip(out, cam, BLUNT, P.hawke, at, t, f >= W.sucked - 2 ? "laugh" : f >= W.blamed - 2 ? "stern" : "nervous", { look: -1, wave: f >= W.blamed - 2 ? 1 : undefined, headTilt: f >= W.big2 - 2 && f < W.sucked ? 0.1 : undefined }, [W.blamed, W.sucked], 1.2);
      if (f >= W.sucked - 3) { const pop = q(easeO((f - W.sucked + 3) / 7), 16), ph = q(t % 3, 30); fxAt(out, `swirl${pop}|${ph}`, 400, 400, (p) => fxSwirl(p, pop, ph), toCam(cam, shipPt(P.liner!, [-10, LDECK, -LB / 2 + 2]), 30), 9); }
      break;
    }
    case "gapcard": { const u = q(clamp01((f - (W.squeezes - 10)) / 60), 40), ph = q(t % 20, 30); card(out, `gap${u}|${ph}`, (p) => fxGapCard(p, u, ph), f, 951); break; }
    case "hosecard": { const u = q(clamp01((f - (W.put)) / 80), 40), ph = q(t % 20, 30); card(out, `hose${u}|${ph}`, (p) => fxHoseCard(p, u, ph), f, 1044); break; }
    case "lesscard": { const u = q(clamp01((f - (W.fast - 4)) / 60), 40), ph = q(t % 20, 30); card(out, `less${u}|${ph}`, (p) => fxLessCard(p, u, ph), f, 1121); break; }
    case "shipscard": { const u = q(clamp01((f - (W.between - 4)) / 120), 60), ph = q(t % 20, 30); card(out, `ships${u}|${ph}`, (p) => fxShipsCard(p, u, ph), f, 1198); break; }
    case "biggercard": { const u = q(clamp01((f - (W.bigger - 4)) / 40), 40), ph = q(t % 20, 30); card(out, `bigger${u}|${ph}`, (p) => fxBiggerCard(p, u, ph), f, 1323); break; }
    case "court": {
      const Rm = R_(ROOM);
      man(out, cam, JUDGE, Rm([2.3, 0, -1.6]), t, f >= W.pay - 2 ? "stern" : f >= W.agreed - 2 ? "smile_closed" : "neutral", { look: -1 }, [W.agreed, W.pay], 1.6);
      man(out, cam, OWNER, Rm([0.9, 0, 0.4]), t, f >= W.pay - 2 ? "pained" : f >= W.owners - 2 ? "nervous" : "neutral", { look: 1, prop: "paper" }, [W.owners, W.pay], 1.6);
      man(out, cam, BLUNT, Rm([0.6, 0, -1.0]), t, f >= W.agreed - 2 ? "grin" : "stern", { look: 1 }, [W.agreed], 1.6);
      const ga = f >= W.pay - 4 && f < W.pay ? 1 : f >= W.agreed - 4 && f < W.agreed ? 1 : f >= W.agreed + 6 && f < W.pay - 4 ? 0.6 : 0;
      fxAt(out, `gavel${q(ga, 10)}`, 300, 300, (p) => fxGavel(p, ga), Rm([1.9, 1.05, -0.6]), 0.55);
      if (f >= W.pay - 1) { const pop = q(easeO((f - W.pay + 1) / 7), 16); fxAt(out, `money${pop}`, 300, 300, (p) => fxMoney(p, pop), Rm([1.2, 0.95, -0.3]), 0.5); }
      break;
    }
    case "shaft": {
      quayCrowd(out, cam, t, f, 4, STAITHE + 18, 3, W.borrowed, "grin", false, -1);
      sparkAt(out, f, W.shaft - 2, toCam(cam, R_RV([STAITHE + 10, 14, HW - 22]), 6), 4);
      break;
    }
    case "calcard": { const u = q(clamp01((f - (W.delaying - 4)) / 40), 40), ph = q(t % 20, 30); card(out, `cal${u}|${ph}`, (p) => fxCalCard(p, u, ph), f, 1557); break; }
    case "april": quayCrowd(out, cam, t, f, 6, 101, 1.5, W.titanic2, "grin", true, 1); break;
    case "ropes": {
      if (f >= W.ropes - 4 && f < W.swung2 - 6) {
        man(out, cam, FOLK[3], R_RV([-40 + 30, 0.47, HW + 3.4]), t, f >= W.snapped - 2 ? "shock" : "smile", { look: -1, headTilt: shake(f, W.snapped - 2, W.snapped + 14) }, [W.snapped], 1.4);
        for (const lx of [NL / 2 - 10, NL / 2 - 4]) burst(out, f, W.snapped - 1, 10, toCam(cam, R_RV([-40 + lx + 6, 0.9, HW + 1.0]), 1), 1.6);
      } else if (f >= W.swung2 - 6) {
        quayCrowd(out, cam, t, f, 6, -40 + 10, 3, W.swung2, "shock", false, -1);
        onShip(out, cam, DECKY, P.ny, [NL / 2 - 6, NDECK + 0.05, -NB / 2 + 1.0], t, f >= W.right - 2 ? "shock" : "nervous", { look: -1 }, [W.right], 1.6);
      } else quayCrowd(out, cam, t, f, 6, -40 + 10, 3, W.passed, "smile", true, -1);
      break;
    }
    case "missed": {
      onShip(out, cam, DECKY, P.ny, [NL / 2 - 7, NDECK + 0.05, -NB / 2 + 1.2], t, f >= W.metre - 2 ? "relief_open" : "shock", { look: 1 }, [W.metre], 1.6);
      lensPop(out, cam, f, W.metre - 3, 2000, "gap", (pop) => (p) => fxGap(p, pop), 6, 0, -0.6, 1.4);
      break;
    }
    case "ending": {
      const r = P.row;
      onShip(out, cam, ROWER, r, [0.6, 0.15, 0], t, f >= W.again - 2 ? "dazed" : f >= W.trick - 2 ? "nervous" : f >= W.olympic4 - 2 ? "smile_closed" : "smile", { mode: "sit", look: -1, headTilt: f >= W.again - 2 ? 0.12 : undefined }, [W.olympic4, W.trick, W.again], 1.2);
      if (r && f >= W.again - 3) { const pop = q(easeO((f - W.again + 3) / 7), 16); fxAt(out, `bub${pop}`, 500, 420, (p) => fxBubble(p, pop, "boat", t % 4), off(cam, shipPt(r, [0.6, 0.15, 0]), 0.7, 2.5, 0.3), 1.2, 1.0); }
      break;
    }
  }
  return out;
};
export { FPS };
void after; void bodySide; void fxBurst; void ROOM2; void CARD_AT; void cheerWave; void gyAt; void smooth01; void LB_; void ST_; void walker; void fxWind; void NB; void D0;
