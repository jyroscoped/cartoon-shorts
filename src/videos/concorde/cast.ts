// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxPuff, fxBang, fxSweat, fxSpeed, fxStretch, fxShrink, fxAirPile, fxHeat, fxTray, fxRoller, fxBulb, fxThermo, fxTug, fxBoilCard, fxBarCard, fxJarCard, fxLidCard, fxRulerCard } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, CAB, CK, AP, CK_X, CON_Z1, PARK_Y, FR, LEN, planeAt } from "./story";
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
const C_ = R_(CAB), K_ = R_(CK), A_ = R_(AP);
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
/** someone sitting (front view) */
const sitter = (out: Stage, cam: CamInfo, w: Who, at: V3, t: number, expr: Expr, more: Partial<FrontOpts> = {}, swaps: number[] = [], near = 1.4) =>
  add(out, cam, w, at, { mode: "sit", expr, blink: lidAt(t, w.i, swaps.map((s) => s / FPS)), look: 0, ...more }, { near, noBlob: true });
/** someone walking along (dx, dz) at `speed` m/s: side view across the lens, front view toward it */
const walker = (out: Stage, cam: CamInfo, w: Who, at: V3, dx: number, dz: number, speed: number, t: number, expr: Expr = "neutral") => {
  const stride = 0.75, phase = q((((speed * t) / (1.6 * stride) + hh(w.i, 3)) % 1 + 1) % 1, 24), blink = lidAt(t, w.i);
  add(out, cam, w, at, { mode: "stroll", phase, expr, blink, look: dx * cam.right.x + dz * cam.right.z > 0 ? 1 : -1 },
    { side: { dx, dz, so: { mode: "march", phase, stride, expr, blink } }, near: 3 });
};
/** a point on the plane in its own frame (x along the body, stretched like the body) */
const onPlane = (id: number, f: number, v: V3): V3 => {
  const p = planeAt(id, f), sx = 1 + 0.05 * p.stretch;
  return [p.pos[0] + v[0] * sx, p.pos[1] + v[1], p.pos[2] + v[2]];
};

// ---------------- the cast (our own caricatures, not likenesses) ----------------
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
/** the flight engineer: navy uniform, a peaked cap with a gold band, a brown moustache */
const ENGO = { jacket: "#26314f", pants: "#26314f", boots: "#1d1b22", hat: "cap", cap: "#26314f", hair: "#7a5a3a", moustache: "#7a5a3a", buttons: "#e0b24a", skin: SKINS[1], build: "stout" } as Outfit;
const ENG = who(900, ENGO, "eng");
/** the engineer after the cap has gone into the wall */
const ENGB = who(900, { ...ENGO, hat: "hair" } as Outfit, "engb");
/** the cabin crew member: navy dress, fair hair */
const STEW = who(901, { jacket: "#2b3a6a", pants: "#2b3a6a", boots: "#1d1b22", dress: "#2b3a6a", hat: "hair", hair: "#c9a46a", buttons: "#e0b24a", skin: SKINS[2] } as Outfit, "stew");
/** two painters in white overalls and blue caps */
const PAINT: Who[] = [0, 1].map((v) => who(910 + v, { jacket: "#f1efe6", pants: "#f1efe6", boots: "#5a5a62", hat: "cap", cap: v ? "#3f6fb5" : "#c8323a", hair: v ? "#2b2730" : "#c9a46a", skin: SKINS[v ? 3 : 0], buttons: "#c9ced6" } as Outfit, `paint${v}`));
/** the passengers: suits, a dress, spectacles, smart hats */
const PAX: Who[] = Array.from({ length: 8 }, (_, v) => who(1000 + v, {
  jacket: ["#2b2f3a", "#6a3a4a", "#3a4a6a", "#8a7a5a", "#4a5a4a", "#2b2730", "#7a5a8a", "#5a4a3a"][v], pants: ["#2b2f3a", "#5a5a62", "#3b3f52", "#4a4038"][v % 4], boots: "#2b2730",
  hat: ["hair", "hair", "brim", "hair", "hair", "tophat", "hair", "hair"][v], hatCol: v === 2 ? "#4a4038" : v === 5 ? "#1d1b22" : undefined,
  hair: ["#5a3b2a", "#c9a46a", "#2b2730", "#8a8a8a", "#8a4a2a", "#e8e4dc", "#2b2730", "#c9a46a"][v],
  dress: v === 1 || v === 6 ? ["", "#6a3a4a", "", "", "", "", "#7a5a8a"][v] : undefined, specs: v === 3 || v === 7, moustache: v === 0 || v === 5 ? "#5a3b2a" : undefined, skin: SKINS[v % 4],
} as Outfit, `pax${v}`));

// ---------------- moments ----------------
const sparkAt = (out: Stage, f: number, f0: number, at: V3, size = 0.35) => {
  const u = (f - f0) / 14;
  if (u < 0 || u >= 1) return;
  const pop = q(Math.sin(Math.PI * u), 12);
  fxAt(out, `spk${pop}`, 200, 200, (p) => sparkle(p, 100, 100, 70 * pop + 2, "#fff3b0"), at, size);
};
const popAt = (f: number, f0: number, n = 8) => q(easeO((f - f0) / n), 16);
/** the seated passengers of the cabin: [seat x, row z, who, expression] */
const CABIN_SEATS: [number, number, number][] = [[-0.95, -2.1, 0], [0.47, -2.1, 1], [0.95, -1.15, 2], [-0.47, -1.15, 3], [-0.95, -0.2, 4], [0.95, 0.75, 5], [-0.47, 0.75, 6], [0.47, 1.7, 7], [-0.95, 1.7, 0], [0.95, 2.65, 3]];
const cabinPax = (out: Stage, cam: CamInfo, t: number, f: number, mood: (k: number) => Expr, near = 1.4) => {
  CABIN_SEATS.forEach(([x, z, k], i) => sitter(out, cam, PAX[k], C_([x, 0.5, z - 0.02]), t, mood(i), { look: x < 0 ? -1 : 1, headTilt: i % 3 ? 0 : 0.05 }, [], near));
  void f;
};
/** the cockpit: the engineer on his swivel seat, turned toward the room */
const ENG_AT: V3 = [0.6, 0.54, 0.38];
const engineer = (out: Stage, cam: CamInfo, t: number, w: Who, expr: Expr, swaps: number[] = [], more: Partial<FrontOpts> = {}) => {
  const at = K_(ENG_AT);
  sitter(out, cam, w, at, t, expr, { look: 1, ...more }, swaps, 0.9);
  return at;
};
const GAP_AT = (): V3 => K_([CK_X - 0.05, 1.02, CON_Z1 + 0.1]);

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  const ph = q((t * 1.6) % 1, 16);
  switch (s.crowd) {
    case "hook": {
      if (f >= W.grow - 2) fxAt(out, `stretch${popAt(f, W.grow - 2)}`, 600, 200, (p) => fxStretch(p, popAt(f, W.grow - 2)), onPlane(id, f, [0, 6.5, 0]), 52, 17);
      fxAt(out, `speed${ph}`, 600, 200, (p) => fxSpeed(p, ph), onPlane(id, f, [-40, 0.5, 4]), 22, 7, { soft: true });
      break;
    }
    case "board": {
      // passengers walk from the terminal to the steps; one already climbing; the crew member waits at the door
      const sill = PARK_Y - 0.75, z0 = FR + 0.3, L = 5.6;
      for (let k = 0; k < 5; k++) {
        const z = 40 - 2.2 * (t - 109 / FPS) * 1.0 - 3.4 * k;
        if (z > z0 + L + 0.8) walker(out, cam, PAX[k], A_([17.2 + (k % 2 ? 0.7 : -0.5), 0, z]), 0, -1, 1.2, t, k % 2 ? "smile" : "grin");
      }
      for (const [i, k] of [[0.35, 5], [0.7, 6]] as const) man(out, cam, PAX[k], A_([17.2, sill * (1 - i), z0 + L * i]), t, "smile", { look: -1 }, [], 3);
      man(out, cam, STEW, A_([17.2, sill, z0 - 0.05]), t, "smile", { look: 1, wave: f >= W.passengers - 4 ? q(0.5 + 0.4 * Math.sin(t * 9), 20) : undefined }, [], 3);
      break;
    }
    case "streak": {
      for (const [dz, dy] of [[5, -0.5], [-5, -0.5], [0, 4]] as const) fxAt(out, `speed${ph}|${dz}`, 600, 200, (p) => fxSpeed(p, (ph + dz * 0.1 + 1) % 1), onPlane(id, f, [-36, dy, dz]), 20, 6.5, { soft: true });
      break;
    }
    case "cabin": {
      if (f < W.tiny - 4) {
        cabinPax(out, cam, t, f, (k) => (k % 3 === 0 ? "grin" : k % 3 === 1 ? "smile" : "smile_closed"));
        const sa = C_([0.05, 0, -1.7]);
        man(out, cam, STEW, sa, t, f >= W.champagne - 2 ? "grin" : "smile", { look: -1 }, [W.champagne], 1.4);
        fxAt(out, "tray", 400, 300, (p) => fxTray(p), off(cam, sa, 0.32, 1.05, 0.2), 0.42, 0.32);
        sparkAt(out, f, W.champagne - 2, off(cam, sa, 0.36, 1.12, 0.25), 0.12);
      } else {
        // the tiny window: a passenger leans to it, delighted
        sitter(out, cam, PAX[4], C_([-0.95, 0.5, -1.17]), t, f >= W.windows - 2 ? "laugh" : "grin", { look: -1 }, [W.windows], 0.8);
        sparkAt(out, f, W.windows - 2, C_([-1.3, 1.3, -1.05]), 0.12);
      }
      break;
    }
    case "fast": {
      if (f < W.but - 4) fxAt(out, `speed${ph}`, 600, 200, (p) => fxSpeed(p, ph), onPlane(id, f, [-38, 0, 2]), 26, 8.5, { soft: true });
      else if (f >= W.effect - 2) fxAt(out, `heat${ph}|s`, 300, 400, (p) => fxHeat(p, ph, 0.6), onPlane(id, f, [27, 2.6, 0]), 2.4, 3.2, { soft: true });
      break;
    }
    case "air": {
      const k = q(clamp01((f - W.air) / 40), 12);
      fxAt(out, `air${ph}|${k}`, 600, 600, (p) => fxAirPile(p, ph, k), onPlane(id, f, [34.9, 0.2, 0]), 7, 7, { soft: true });
      break;
    }
    case "squash": {
      if (f < W.rubs) fxAt(out, `air${ph}|1`, 600, 600, (p) => fxAirPile(p, ph, 1), onPlane(id, f, [34.9, 0.2, 0]), 7, 7, { soft: true });
      else if (f < W.whole - 4) for (const [x, y] of [[18, 1.9], [8, 1.7], [-2, 1.7]] as const) fxAt(out, `speed${ph}|${x}`, 600, 200, (p) => fxSpeed(p, (ph + x * 0.07) % 1), onPlane(id, f, [x, y, 1.0]), 9, 3, { soft: true });
      if (f >= W.heats - 6) {
        const k = q(clamp01((f - W.heats + 6) / 20), 10);
        for (const [x, y, z, w] of [[26, 2.2, 0, 4], [12, 2.6, 0, 5], [-8, 2.6, 0, 6], [-14, -0.2, 9, 6]] as const)
          fxAt(out, `heat${ph}|${x}|${k}`, 300, 400, (p) => fxHeat(p, (ph + x * 0.03) % 1, k), onPlane(id, f, [x, y + w * 0.5, z]), w, w * 1.33, { soft: true });
      }
      break;
    }
    case "boil": { const u = q(clamp01((f - 640) / 45), 40), ph2 = q(t % 20, 30); card(out, `boil${u}|${ph2}`, (p) => fxBoilCard(p, u, ph2), f, 634); break; }
    case "paint": {
      // the painters on the lift, rolling; a thermometer pops on "cooler" and dips
      const ly = PARK_Y - 0.6, lz = FR + 1.15;
      PAINT.forEach((w, k) => {
        const at = A_([-3.0 + 2.2 * k, ly, lz + 0.1]);
        man(out, cam, w, at, t, f >= W.white - 2 ? "grin" : "smile", { look: -1, wave: q(0.55 + 0.35 * Math.sin(t * 7 + k * 2), 20) }, [W.white], 3);
        fxAt(out, `roller${k}`, 200, 400, (p) => fxRoller(p), off(cam, at, -0.45, 2.15 + 0.12 * Math.sin(t * 7 + k * 2), 0.3), 0.45, 0.9);
      });
      if (f >= W.just - 4) {
        const lv = q(0.75 - 0.18 * clamp01((f - W.cooler + 2) / 12), 30), pop = popAt(f, W.just - 4);
        fxAt(out, `thermo${lv}|${pop}`, 200, 500, (p) => { const g = p.g; g.save(); g.translate(100, 250); g.scale(pop, pop); g.translate(-100, -250); fxThermo(p, lv); g.restore(); }, A_([8, 9.5, 6]), 1.4, 3.5);
      }
      break;
    }
    case "grew": {
      const pop = popAt(f, W.grew - 3, 6);
      fxAt(out, `stretch${pop}|big`, 600, 200, (p) => fxStretch(p, pop), onPlane(id, f, [0, 11, 0]), 44, 15);
      break;
    }
    case "felt": {
      cabinPax(out, cam, t, f, (k) => (f >= W.nothing - 2 ? (k % 2 ? "smile_closed" : "relief") : k % 2 ? "smile" : "grin"), 1.4);
      man(out, cam, STEW, C_([0.05, 0, -1.6]), t, "smile", { look: 1 }, [], 1.4);
      break;
    }
    case "gapopen": {
      const ex: Expr = f >= W.engineer - 2 ? "nervous" : f >= W.gap - 2 ? "shock" : "neutral";
      const at = engineer(out, cam, t, ENG, ex, [W.gap, W.engineer]);
      if (f >= W.gap - 2 && f < W.engineer + 10) { const pop = popAt(f, W.gap - 2); fxAt(out, `bang${pop}`, 400, 400, (p) => fxBang(p, pop), off(cam, at, 0.25, 1.65, 0.2), 0.32); }
      if (f >= W.engineer - 2) fxAt(out, "sweat", 200, 200, (p) => fxSweat(p), off(cam, at, 0.18, 1.2, 0.25), 0.08);
      if (f >= W.gap) sparkAt(out, f, W.opened - 2, GAP_AT(), 0.12);
      break;
    }
    case "stretch": { const u = q(clamp01((f - W.heat) / 30), 40), ph2 = q(t % 20, 30); card(out, `bar${u}|${ph2}`, (p) => fxBarCard(p, u, ph2), f, 1034); break; }
    case "jar": { const u = q(clamp01((f - W.jam) / 85), 40), ph2 = q(t % 20, 30); card(out, `jar${u}|${ph2}`, (p) => fxJarCard(p, u, ph2), f, 1083); break; }
    case "lid": { const u = q(clamp01((f - W.metal) / 118), 50), ph2 = q(t % 20, 30); card(out, `lid${u}|${ph2}`, (p) => fxLidCard(p, u, ph2), f, 1183); break; }
    case "ruler": { const u = q(clamp01((f - W.plane2) / 128), 60), ph2 = q(t % 20, 30); card(out, `ruler${u}|${ph2}`, (p) => fxRulerCard(p, u, ph2), f, 1312); break; }
    case "shrink": {
      if (f >= W.shrank - 4) { const pop = popAt(f, W.shrank - 4, 6); fxAt(out, `shrink${pop}`, 600, 200, (p) => fxShrink(p, pop), onPlane(id, f, [0, 7, 0]), 56, 18); }
      break;
    }
    case "gapclose": {
      engineer(out, cam, t, ENG, f >= W.closed - 2 ? "relief_open" : "nervous", [W.closed]);
      sparkAt(out, f, W.closed, GAP_AT(), 0.12);
      break;
    }
    case "idea": {
      const ex: Expr = f >= W.idea - 2 ? "grin" : f >= W.engineers2 - 2 ? "smile" : "neutral";
      const at = engineer(out, cam, t, ENG, ex, [W.engineers2, W.idea]);
      if (f >= W.idea - 2) { const pop = popAt(f, W.idea - 2); fxAt(out, `bulb${pop}`, 300, 400, (p) => fxBulb(p, pop), off(cam, at, 0.05, 1.55, 0.2), 0.3, 0.4); }
      break;
    }
    case "tuck": {
      engineer(out, cam, t, f >= W.tucked - 2 ? ENGB : ENG, f >= W.caps - 2 ? "laugh" : "grin", [W.tucked, W.caps]);
      break;
    }
    case "stuck": {
      if (f < W.stuck - 4) {
        if (f >= W.closed2 - 4) { const u = q(clamp01((f - W.closed2 + 4) / 16), 12); if (u < 1) fxAt(out, `puff${u}`, 300, 300, (p) => fxPuff(p, u, "230,225,215"), GAP_AT(), 0.25); }
      } else {
        const at = engineer(out, cam, t, ENGB, f >= W.wall - 2 ? "laugh" : "shock", [W.stuck, W.wall]);
        fxAt(out, `tug${ph}`, 400, 200, (p) => fxTug(p, ph), GAP_AT(), 0.3, 0.15);
        void at;
      }
      break;
    }
    case "end": {
      if (f >= W.one - 4) { sparkAt(out, f, W.hat - 2, GAP_AT(), 0.1); sparkAt(out, f, W.richer, K_([CK_X - 0.05, 1.12, CON_Z1 + 0.02]), 0.08); }
      break;
    }
  }
  return out;
};
export { FPS };
void after; void fxBang; void bodySide; void fxBurst; void CARD_AT; void cheerWave; void smooth01; void lensAt; void LEN; void burst;
