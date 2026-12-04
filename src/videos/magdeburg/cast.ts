// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
// The horses are one lit card each (fx.ts horse, x2.2), mirrored to face the way their team pulls.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts, folk1628, tourist } from "../../engine/toon";
import { sparkle, fxBang, fxWhat, fxPuff, fxShout, fxCrack, fxSweat, fxHiss, fxPressIn, fxSugar, horse, HorseMood, fxBallCard, fxAirCard, fxCupCard } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, ROOM, HORSES, PUMP, BALL_Y, BALL_R, TRIB_Z, TRIB_H, propPose } from "./story";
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
const RM_ = R_(ROOM);
/** ground height under (x, z): the square follows sets.ts hgt; the museum room is flat */
const gyAt = (x: number, z: number) => (x < -600 ? D0 : D0 + hgt(x, z));
/** a point offset from `at`: `r` metres toward screen right, `up` metres up, `fwd` metres toward the lens */
const off = (cam: CamInfo, at: V3, r: number, up: number, fwd = 0.12): V3 => toCam(cam, [at[0] + cam.right.x * r, at[1] + up, at[2] + cam.right.z * r], fwd);
/** a point in front of the lens: d metres ahead, r to the right, u up (screen space) */
const lensAt = (cam: CamInfo, d: number, r: number, u: number): V3 => {
  const fw = cam.fwd ?? new THREE.Vector3(0, 0, -1), up = new THREE.Vector3().crossVectors(cam.right, fw).normalize();
  return [cam.pos.x + fw.x * d + cam.right.x * r + up.x * u, cam.pos.y + fw.y * d + cam.right.y * r + up.y * u, cam.pos.z + fw.z * d + cam.right.z * r + up.z * u];
};
const bang = (out: Stage, f: number, f0: number, at: V3, size = 0.55, what = false) => {
  if (f < f0 || f > f0 + 34) return;
  const pop = q(easeO((f - f0) / 8), 20);
  fxAt(out, `${what ? "what" : "bang"}${pop}`, 400, 400, (p) => (what ? fxWhat(p, pop) : fxBang(p, pop)), at, size);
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

// ---------------- the cast of 1654 (our own caricatures, not likenesses) ----------------
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
/** the mayor: black coat, a gold chain of office (sash), wide black hat, moustache and beard */
const GUERICKE = who(900, { jacket: "#2b2730", pants: "#2b2730", boots: "#1d1b22", hat: "brim", hatCol: "#1d1b22", moustache: "#7a5a3a", beard: "#7a5a3a", sash: "#e3b23c", buttons: "#e3b23c", skin: SKINS[0] }, "guericke");
const DRIVERS: Who[] = [
  who(901, { jacket: "#8a5a3a", pants: "#5a4a3a", boots: "#3a2a20", hat: "cap", cap: "#c0353a", moustache: "#3a2a20", build: "stout", skin: SKINS[3], belt: "#3a2a20" }, "driverA"),
  who(902, { jacket: "#3f6a4a", pants: "#4a3a2a", boots: "#3a2a20", hat: "brim", hatCol: "#6a5a48", moustache: "#8a5a34", skin: SKINS[1], belt: "#3a2a20" }, "driverB"),
];
const NOBLE_COATS = ["#7a2a6a", "#1f3f7a", "#a8262e", "#2f6a43", "#5a3a7a", "#c9a46a", "#3a3550", "#8c3b4a"];
/** the great and good on the stand: plumed hats, sashes, swords, stout builds; two ladies in court dress */
const NOBLES: Who[] = Array.from({ length: 10 }, (_, v) => who(1000 + v, v % 4 === 3
  ? { jacket: NOBLE_COATS[v % 8], pants: "#3a3550", boots: "#f4f1ea", hat: "bonnet", dress: ["#e889a8", "#5a8fc2", "#d9a441"][v % 3], skin: SKINS[v % 3], hair: "#5a3b2a" }
  : { jacket: NOBLE_COATS[v % 8], pants: "#2a2f45", boots: "#1d1b22", hat: "brim", hatCol: ["#1d1b22", "#3a3040", "#5a2f2a"][v % 3], plume: ["#f4f1ea", "#e3b23c", "#c0453a", "#6fb3e0"][v % 4],
    sash: ["#e3b23c", "#f4f1ea", "#c0353a"][v % 3], sword: v % 2 === 0, moustache: ["#cfcac0", "#3a2a20", "#8a5a2a"][v % 3], beard: v % 3 === 1 ? "#cfcac0" : undefined, build: v % 3 === 0 ? "stout" : "adult", buttons: "#e3b23c", skin: SKINS[(v + 1) % 4] }, `noble${v}`));
const CROWD: Who[] = Array.from({ length: 24 }, (_, v) => {
  const o = folk1628(v);
  if (v % 5 === 2) o.moustache = "#5a3b2a";
  if (v % 7 === 4) o.beard = "#8a6a4a";
  if (v % 6 === 3) o.build = "stout";
  if (v % 9 === 7) o.build = "kid";
  return who(1100 + v, o, `crowd${v}`);
});
const GIRL = who(930, { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", hair: "#8a4a2a", build: "kid", skin: SKINS[1] }, "girl");
const VISITORS: Who[] = [who(931, { ...tourist(1), build: "kid" }, "visitorKid"), who(932, tourist(4), "visitorMum")];

// ---------------- the horses ----------------
/** the horses of both teams; team s (-1 left, +1 right) pulls toward s*x; mood/lean per team or per horse */
const horses = (out: Stage, cam: CamInfo, t: number, mood: (s: number, k: number) => HorseMood, lean: (s: number, k: number) => number, only?: (s: number, k: number) => boolean) => {
  for (const s of [-1, 1]) HORSES.forEach(([hx, hz], k) => {
    if (only && !only(s, k)) return;
    const x = s * hx, z = hz, y = gyAt(x, z);
    if (cam.pos.distanceTo(tmp.set(x, y + 1.6, z)) < 2.4) return;
    const seed = (s > 0 ? 3 : 0) + k, md = mood(s, k), ln = q(lean(s, k), 10), ph = q((t * 2.2 + k * 0.37) % 1, 12);
    const mirror = s * cam.right.x + 0 * cam.right.z < 0;
    out.places.push({ key: `horse|${md}|${ln}|${md === "strain" ? ph : 0}|${seed}`, draw: (p) => horse(p, md, ln, ph, seed), x, y, z, scale: 2.2, mirror, size: [900, 1500, 1.5] });
    blob(out, x, y, z, 2.6);
  });
};
const sweat = (out: Stage, cam: CamInfo, f: number, every = 26) => {
  for (const s of [-1, 1]) HORSES.forEach(([hx, hz], k) => {
    const u = ((f + k * 7 + (s > 0 ? 11 : 0)) % every) / 16;
    if (u >= 1 || k % 2) return;
    const uu = q(u, 16);
    fxAt(out, `sweat${uu}`, 300, 300, (p) => fxSweat(p, uu), off(cam, [s * (hx + 0.9), gyAt(0, hz), hz], 0, 2.0, 0.3), 0.6);
  });
};

// ---------------- people ----------------
/** a whip held up at the hand (canvas units, side view): stock up and forward, lash curling */
const whip = (hand: [number, number], crack: number) => (p: Pen) => {
  const [hx, hy] = hand, tx = hx + 120, ty = hy - 260;
  p.line([[hx, hy], [tx, ty]], "#5a3a2a", 10);
  const pts: [number, number][] = [];
  for (let i = 0; i <= 10; i++) { const v = i / 10; pts.push([tx + 120 * v * (1 - crack) - 60 * v * crack, ty - 40 * Math.sin(v * 3) + 120 * v * crack]); }
  p.line(pts, "#3a2a20", 5, false);
  p.dot(hx, hy, 13);
};
/** a team's driver beside his lead horse, whip up, shouting on cue */
const driver = (out: Stage, cam: CamInfo, t: number, f: number, s: number, shout: boolean, ex: Expr = "stern") => {
  const w = DRIVERS[s > 0 ? 1 : 0], x = s * 8.4, z = 2.3, gy = gyAt(x, z);
  const hand: [number, number] = [q(300 + 0.22 / SU, 0.25), q(975 - 1.45 / SU, 0.25)];
  const crack = shout ? q(clamp01(((f - W.shout + 2) % 30) / 10), 10) : 0;
  profile(out, cam, w, [x, gy, z], s, 0, { mode: "stand", expr: shout ? "laugh" : ex, blink: lidAt(t, w.i), hand }, whip(hand, crack));
  if (shout && crack < 1) fxAt(out, `crack${crack}`, 400, 400, (p) => fxCrack(p, crack), off(cam, [x, gy, z], s * 0.6, 2.7, 0.2), 0.8);
};
/** the crowd behind the rope line (front row along z = 7.4, the sides along |x| = 16.4) */
const crowd = (out: Stage, cam: CamInfo, t: number, f: number, n: number, ex: (k: number) => Expr, cheer = false, lean = 0) => {
  for (let k = 0; k < n; k++) {
    const w = CROWD[k % CROWD.length], side = k % 5 === 4 ? (k % 10 === 4 ? -1 : 1) : 0;
    const x = side ? side * (16.4 + 0.7 * hh(k, 4)) : -13.5 + ((k * 7.3) % 27) + 0.6 * (hh(k, 2) - 0.5);
    const z = side ? -4.5 + ((k * 3.1) % 9.5) : 7.4 + 1.3 * Math.floor(hh(k, 5) * 2.2) + 0.3 * hh(k, 6);
    if (cam.pos.distanceTo(tmp.set(x, D0 + 1.2, z)) < (side ? 7 : 4)) continue;
    man(out, cam, w, [x, gyAt(x, z), z], t, ex(k), { look: x > 0 ? -1 : 1, wave: cheer ? cheerWave(t, k, true) : undefined, headTilt: lean * (x > 0 ? -1 : 1) * 0.12 });
  }
  void f;
};
/** the nobles on the stand's three tiers */
const nobles = (out: Stage, cam: CamInfo, t: number, ex: (k: number) => Expr, lean = 0, cheer = false) => {
  for (let k = 0; k < NOBLES.length; k++) {
    const tier = k < 4 ? 0 : k < 7 ? 1 : 2, i = tier === 0 ? k : tier === 1 ? k - 4 : k - 7;
    const x = -6 + i * (tier === 0 ? 4 : 5) + tier * 1.2 + 0.4 * hh(k, 1), z = TRIB_Z - 1.0 - tier * 1.5, y = D0 + TRIB_H + tier * 0.45;
    const w = NOBLES[k];
    add(out, cam, w, [x, y, z], { mode: tier === 0 ? "stand" : "sit", expr: ex(k), blink: lidAt(t, w.i), look: x > 0 ? -1 : 1, headTilt: lean * 0.1, wave: cheer && k % 2 ? cheerWave(t, k, true) : undefined }, { near: 2.2, noBlob: tier > 0 });
  }
};
/** the mayor at the lever end of his pump: side view, both hands on the lever */
const pumper = (out: Stage, cam: CamInfo, t: number, handle: number, ex: Expr) => {
  const a = -0.5, ex0 = PUMP[0] + 0.75 * Math.cos(a), ez0 = PUMP[2] - 0.75 * Math.sin(a), ey = D0 + 1.97 + 0.75 * Math.sin(-handle + 0.12);
  const fx = -Math.cos(a), fz = Math.sin(a), REACH = 0.45;
  const nx = cam.right.z, nz = -cam.right.x, d0 = -(fx * REACH * nx + fz * REACH * nz);
  const px = ex0 - fx * REACH + nx * d0, pz = ez0 - fz * REACH + nz * d0, gy = gyAt(px, pz);
  const fr = (ex0 - px) * cam.right.x + (ez0 - pz) * cam.right.z;
  const hand: [number, number] = [q(300 + Math.max(0.16, Math.abs(fr)) / SU, 0.25), q(975 - (ey - gy) / SU, 0.25)];
  profile(out, cam, GUERICKE, [px, gy, pz], fx, fz, { mode: "push", pose: 1, expr: ex, blink: lidAt(t, GUERICKE.i), hand });
};
const ballAt: V3 = [0, D0 + BALL_Y, 0];

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t), P = propPose(id, f);
  LNAME = s.light;
  findSun(cam, SUN);
  const cr = (k: number): Expr => (["neutral", "smile_closed", "nervous", "smile", "neutral", "shock"] as Expr[])[k % 6];
  switch (s.crowd) {
    case "hook": {
      horses(out, cam, t, () => "strain", () => 1);
      sweat(out, cam, f, 30);
      if (f < W.nothing - 3) {
        driver(out, cam, t, f, -1, true); driver(out, cam, t, f, 1, false, "pained");
        crowd(out, cam, t, f, 24, (k) => (k % 3 ? "shock" : "nervous"), false, 1);
        nobles(out, cam, t, (k) => (k % 2 ? "shock" : "nervous"), 1);
      } else {
        // the ball, close: nothing inside it, and still it holds; a "?" pops at "nothing"
        bang(out, f, W.nothing - 2, off(cam, ballAt, 0.42, 0.42, 0.2), 0.3, true);
      }
      break;
    }
    case "town": {
      horses(out, cam, t, () => "stand", () => 0);
      crowd(out, cam, t, f, 24, (k) => cr(k));
      nobles(out, cam, t, (k) => (f >= W.watching - 2 ? (k % 3 ? "smile_closed" : "stern") : k % 2 ? "neutral" : "smile_closed"), f >= W.watching - 2 ? 0.6 : 0);
      if (f < W.important - 3) for (let k = 0; k < 6; k++) { const x0 = -26 + 9 * k, dir = k % 2 ? -1 : 1; walker(out, cam, CROWD[(k + 11) % 24], [x0 + dir * 1.1 * (t - 4), gyAt(x0, 14), 13 + 2 * (k % 3)], dir, 0, 1.1, t, "smile_closed"); }
      break;
    }
    case "mayor": {
      if (f < W.pump - 3) {
        const pr = f >= W.bowls - 2;
        man(out, cam, GUERICKE, [-1.15, gyAt(-1.15, 0.35), 0.35], t, f >= W.guericke - 2 ? "smile" : "smile_closed", { look: 1, wave: pr ? q(0.45 + 0.1 * Math.sin(t * 3), 20) : undefined }, [W.guericke, W.bowls]);
        nobles(out, cam, t, (k) => (k % 2 ? "neutral" : "stern"));
        crowd(out, cam, t, f, 16, (k) => cr(k));
      } else {
        man(out, cam, GUERICKE, [PUMP[0] + 0.15, gyAt(PUMP[0] + 0.15, PUMP[2] - 0.6), PUMP[2] - 0.6], t, f >= W.himself - 2 ? "grin" : "smile", { look: 1, wave: f >= W.built - 2 ? q(0.55 + 0.25 * Math.sin(t * 7), 20) : undefined }, [W.himself]);
        if (f >= W.himself - 2) { const u = (f - W.himself + 2) / 14; if (u < 1) { const pop = q(Math.sin(Math.PI * u), 12); fxAt(out, `spk${pop}`, 200, 200, (p) => sparkle(p, 100, 100, 70 * pop + 2, "#fff3b0"), off(cam, [PUMP[0], D0 + 2.05, PUMP[2]], 0.15, 0, 0.2), 0.4); } }
      }
      break;
    }
    case "bowls": {
      if (f < W.pumps - 3) {
        // he slides the two bowls together across the table
        man(out, cam, GUERICKE, [-0.75, gyAt(-0.75, -0.6), -0.6], t, f >= W.rim - 2 ? "smile" : "stern", { look: 1, wave: q(0.25 + 0.05 * Math.sin(t * 4), 20) }, [W.rim]);
        nobles(out, cam, t, (k) => (k % 3 ? "neutral" : "smile_closed"));
      } else if (f < W.no - 3) {
        man(out, cam, GUERICKE, [PUMP[0] + 0.15, gyAt(PUMP[0] + 0.15, PUMP[2] - 0.6), PUMP[2] - 0.6], t, P.handle > 0.3 ? "pained" : "stern", { look: -1, wave: q(0.35 + 0.5 * P.handle, 20) });
        void pumper;
        // a puff of air from the pump's valve on every down-stroke
        const u = ((f - W.pumps + 4) % 18) / 12;
        if (u < 1) { const uu = q(u, 12); fxAt(out, `puffA${uu}`, 300, 300, (p) => fxPuff(p, uu, "235,245,255"), [PUMP[0] - 0.05, D0 + 1.95 + 0.4 * uu, PUMP[2] + 0.1], 0.5 + 0.4 * uu, 0.5 + 0.4 * uu, { soft: true }); }
        crowd(out, cam, t, f, 14, (k) => (k % 2 ? "smile_closed" : "neutral"));
      } else {
        // the seam, close: two bowls just touching; a sparkle runs along the rim on "touching"
        nobles(out, cam, t, (k) => (k % 2 ? "nervous" : "neutral"));
        if (f >= W.touching - 2) { const u = (f - W.touching + 2) / 14; if (u < 1) { const pop = q(Math.sin(Math.PI * u), 12); fxAt(out, `spk${pop}`, 200, 200, (p) => sparkle(p, 100, 100, 70 * pop + 2, "#fff3b0"), off(cam, ballAt, 0.02, BALL_R * 1.05, 0.25), 0.25); } }
      }
      break;
    }
    case "hookup": {
      if (f < W.drivers - 3) {
        horses(out, cam, t, () => "stand", () => 0);
        man(out, cam, GUERICKE, [1.0, gyAt(1, 2.2), 2.2], t, f >= W.each - 2 ? "grin" : "smile", { look: -1, wave: f >= W.hooks - 2 && f < W.hooks + 30 ? 0.7 : undefined }, [W.hooks, W.each]);
        driver(out, cam, t, f, -1, false, "smile_closed"); driver(out, cam, t, f, 1, false, "neutral");
        crowd(out, cam, t, f, 24, (k) => cr(k));
        nobles(out, cam, t, (k) => (k % 2 ? "smile_closed" : "neutral"));
      } else if (f < W.pull - 3) {
        horses(out, cam, t, () => (f >= W.shout - 2 ? "pull" : "stand"), () => (f >= W.shout - 2 ? 0.5 : 0));
        driver(out, cam, t, f, -1, f >= W.shout - 2);
        if (f >= W.shout - 2) { const u = q(((f - W.shout + 2) / 14) % 1, 14); fxAt(out, `shout${u}`, 400, 300, (p) => fxShout(p, u), off(cam, [-8.4, D0, 2.3], 0.45, 1.75, 0.2), 0.62, 0.46); }
      } else {
        horses(out, cam, t, () => "strain", () => 1);
        driver(out, cam, t, f, -1, true); driver(out, cam, t, f, 1, true);
        crowd(out, cam, t, f, 24, (k) => (k % 3 ? "nervous" : "shock"), false, f >= W.leans - 2 ? 1 : 0);
        nobles(out, cam, t, (k) => (k % 2 ? "nervous" : "stern"), f >= W.leans - 2 ? 1 : 0);
      }
      break;
    }
    case "strain": {
      if (f < W.pull2 - 3) {
        horses(out, cam, t, () => "strain", () => 1);
        nobles(out, cam, t, (k) => (f >= W.open - 2 ? (k % 2 ? "shock" : "nervous") : "nervous"), 0.5);
        if (f >= W.open - 2) bang(out, f, W.open - 2, off(cam, ballAt, -0.45, 0.4, 0.2), 0.3, true);
      } else if (f < W.horses4 - 3) {
        horses(out, cam, t, () => "strain", () => 1);
        sweat(out, cam, f, 20);
        driver(out, cam, t, f, -1, true); driver(out, cam, t, f, 1, true);
        crowd(out, cam, t, f, 24, (k) => (f >= W.nothing2 - 2 ? (k % 2 ? "shock" : "laugh") : "nervous"), false, 1);
        nobles(out, cam, t, (k) => (f >= W.nothing2 - 2 ? (k % 3 ? "shock" : "grin") : "nervous"), 0.8);
      } else {
        // the lead horse of the right team looks back at the ball, baffled
        const puzzled = f >= W.losing - 2;
        horses(out, cam, t, (_s, k) => (k >= 4 && puzzled ? "puzzled" : "strain"), (_s, k) => (k >= 4 && puzzled ? 0.3 : 1), (s2) => s2 > 0);
        if (puzzled) bang(out, f, W.losing - 2, off(cam, [9.8, D0, 0.75], -0.5, 3.0, 0.4), 0.55, true);
        sweat(out, cam, f, 22);
      }
      break;
    }
    case "valve": {
      if (f < W.opens - 3) {
        horses(out, cam, t, () => "pull", () => 0.6);
        // he strolls up to the ball and reaches for the little tap
        const arr = clamp01((f - 906) / 50), x = -2.3 + 1.75 * smooth01(arr);
        if (arr < 1) walker(out, cam, GUERICKE, [x, gyAt(x, 0.55), 0.55], 1, 0, 1.0, t, "smile_closed");
        else man(out, cam, GUERICKE, [-0.55, gyAt(-0.55, 0.55), 0.55], t, f >= W.trick - 2 ? "grin" : "smile", { look: 1, wave: f >= W.trick - 2 ? 0.35 : undefined }, [W.trick]);
        nobles(out, cam, t, () => "nervous");
      } else {
        // the tap, close: the air hisses in, then the bowls drop apart
        if (f >= W.air2 - 3 && f < W.apart - 6) { const u = q((f * 0.07) % 1, 14); fxAt(out, `hiss${u}`, 400, 400, (p) => fxHiss(p, u), off(cam, [-BALL_R * 0.35, D0 + BALL_Y + BALL_R + 0.12, 0], 0, 0, 0.12), 0.55); }
        if (f >= W.apart - 1) for (const sg of [-1, 1]) { const u = (f - W.apart + 1) / 16; if (u < 1) { const uu = q(u, 16); fxAt(out, `puffD${uu}`, 300, 300, (p) => fxPuff(p, uu, "200,180,150"), [sg * 0.45, D0 + 0.2 + 0.2 * uu, 0.2], 0.7 + 0.4 * uu, 0.7 + 0.4 * uu, { soft: true }); } }
        if (f >= W.apart - 1) burst(out, f, W.apart - 1, 10, off(cam, ballAt, 0, -0.4, 0.3), 0.9);
      }
      break;
    }
    case "laugh": {
      horses(out, cam, t, () => "shame", () => 0);
      if (f < W.mayor2 - 3) {
        crowd(out, cam, t, f, 24, (k) => (f >= W.everyone - 2 ? (k % 3 ? "laugh" : "grin") : k % 2 ? "grin" : "smile"), f >= W.everyone - 2);
        nobles(out, cam, t, (k) => (f >= W.knows2 - 2 ? (k % 2 ? "laugh" : "grin") : "smile"), 0, f >= W.knows2 - 2);
        man(out, cam, GUERICKE, [0.55, gyAt(0.55, 0.6), 0.6], t, "grin", { look: 1, wave: q(0.6 + 0.3 * Math.sin(t * 6), 20) });
        driver(out, cam, t, f, -1, false, "dazed"); driver(out, cam, t, f, 1, false, "nervous");
      } else {
        man(out, cam, GUERICKE, [0.55, gyAt(0.55, 0.6), 0.6], t, "grin", { look: 1, wave: q(0.75 + 0.2 * Math.sin(t * 8), 20), headTilt: 0.08 }, [W.pump2]);
        if (f >= W.pump2 - 2) { const u = (f - W.pump2 + 2) / 14; if (u < 1) { const pop = q(Math.sin(Math.PI * u), 12); fxAt(out, `spk${pop}`, 200, 200, (p) => sparkle(p, 100, 100, 70 * pop + 2, "#fff3b0"), [PUMP[0] + 0.9, D0 + 2.1, PUMP[2] + 1.1], 0.45); } }
      }
      break;
    }
    case "ballcard": {
      const qq = q(smooth01((f - (W.inside2 - 4)) / 10), 12), o = q(smooth01((f - (W.outside - 6)) / 16), 24), ph = q(t % 20, 30);
      card(out, `ballc${qq}|${o}|${ph}`, (p) => fxBallCard(p, qq, o, ph), f, 1178);
      break;
    }
    case "aircard": {
      const n = q(smooth01((f - (W.presses - 4)) / 26), 20), inn = q(smooth01((f - (W.inside3 - 4)) / 14), 14), calm = f >= W.never - 2 ? 1 : 0, ph = q(t % 20, 30);
      card(out, `airc${n}|${inn}|${calm}|${ph}`, (p) => fxAirCard(p, n, inn, calm, ph), f, 1286);
      break;
    }
    case "cupcard": {
      const sq = q(smooth01((f - (W.squeeze - 4)) / 16), 16), pin = q(smooth01((f - (W.room - 6)) / 18), 18), ph = q(t % 20, 30);
      card(out, `cupc${sq}|${pin}|${ph}`, (p) => fxCupCard(p, sq, pin, ph), f, 1428);
      break;
    }
    case "sky": {
      if (f < W.horses6 - 3) {
        horses(out, cam, t, () => "strain", () => 1);
        // the whole sky leans on the ball: arrows from all round, arriving one by one
        if (f >= W.sky - 6) { const n = q(Math.min(12, (f - W.sky + 6) * 0.5), 2), ph = q(t % 4, 15); fxAt(out, `press${n}|${ph}`, 600, 600, (p) => fxPressIn(p, n, ph), toCam(cam, ballAt, 0.4), 1.5); }
      } else {
        const up = f < W.beat - 2;
        horses(out, cam, t, (_s, k) => (k >= 4 ? (up ? "up" : "shame") : "strain"), (_s, k) => (k >= 4 ? 0 : 1), (s2) => s2 > 0);
        if (!up) bang(out, f, W.beat - 2, off(cam, [9.8, D0, 0.75], -0.5, 3.1, 0.4), 0.55, true);
      }
      break;
    }
    case "show": {
      // years later, golden: the mayor shows off his bowls to another delighted crowd
      man(out, cam, GUERICKE, [-0.8, gyAt(-0.8, -0.5), -0.5], t, f >= W.years - 2 ? "laugh" : "grin", { look: 1, wave: q(0.85 + 0.1 * Math.sin(t * 5), 20) }, [W.years]);
      crowd(out, cam, t, f, 24, (k) => (k % 2 ? "grin" : "smile"), f >= W.showing - 2);
      nobles(out, cam, t, (k) => (k % 2 ? "smile" : "grin"), 0, true);
      break;
    }
    case "museum": {
      man(out, cam, VISITORS[0], RM_([1.1, 0, 0.75]), t, f >= W.munich - 2 ? "grin" : "smile", { look: -1 }, [W.munich], 2.0);
      man(out, cam, VISITORS[1], RM_([1.1, 0, 0.3]), t, "smile_closed", { look: 1 }, [], 2.0);
      break;
    }
    case "finger": {
      // golden, the empty square: a girl holds up a fingertip; the air presses on it with the weight of a bag of sugar
      const gat: V3 = [0, gyAt(0, 0), 0];
      if (f < W.you2 - 3) {
        man(out, cam, GIRL, gat, t, f >= W.sugar - 2 ? "shock" : f >= W.every - 2 ? "nervous" : "smile", { look: 1, wave: f >= W.right - 2 ? 0.95 : undefined }, [W.every, W.sugar]);
        if (f >= W.pressing - 4) { const n = q(Math.min(12, (f - W.pressing + 4) * 0.4), 2), ph = q(t % 4, 15); fxAt(out, `press${n}|${ph}`, 600, 600, (p) => fxPressIn(p, n, ph), off(cam, gat, -0.3, 1.25, 0.3), 1.6); }
        if (f >= W.bag - 2) { const pop = q(easeO((f - W.bag + 2) / 8), 20), sq = q(clamp01((f - W.sugar) / 6), 6); fxAt(out, `sugar${pop}|${sq}`, 300, 340, (p) => fxSugar(p, sq), off(cam, gat, 0.4, 1.6, 0.35), 0.42 * pop + 0.01, 0.48 * pop + 0.01); }
        for (let k = 0; k < 5; k++) { const x = -9 + 4.5 * k + 0.5 * hh(k, 3), z = -6 - 3 * hh(k, 8); man(out, cam, CROWD[(k * 5) % 24], [x, gyAt(x, z), z], t, "smile_closed", { look: x > 0 ? -1 : 1 }); }
      } else {
        // she pushes back: arrows out from her, and a grin
        man(out, cam, GIRL, gat, t, "grin", { look: 1, wave: q(0.7 + 0.25 * Math.sin(t * 9), 20) }, [W.pushing], 1.0);
        if (f >= W.pushing - 3) { const n = q(Math.min(12, (f - W.pushing + 3) * 0.8), 2), ph = q(t % 4, 15); fxAt(out, `pressO${n}|${ph}`, 600, 600, (p) => fxPressIn(p, n, ph, "#e8792e", true), off(cam, gat, 0, 0.9, 0.3), 1.9); }
        if (f >= W.back - 2) bang(out, f, W.back - 2, off(cam, gat, 0.55, 1.65, 0.25), 0.4);
      }
      break;
    }
  }
  return out;
};
export { FPS };
void after; void BALL_R; void lensAt; void fxBang; void fxWhat;
