// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxBang, fxPuff, fxBubble, fxCross, fxSun, fxCheck, fxBeta, fxMedal, fxTwoCard, fxRaysCard, fxPencilCard, fxOrangeCard, fxAngleCard, fxTripCard, fxFiftyCard } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, ROOM, SQ, PZ, STICK, STICK_H, WELL } from "./story";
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
const R_ = (o: V3) => (d: V3): V3 => [o[0] + d[0], D0 + d[1], o[2] + d[2]];
const Rm = R_(ROOM), Wl = R_(WELL), Sq = R_(SQ), St = R_(STICK);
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

// ---------------- the cast of Alexandria (our own caricatures, not likenesses) ----------------
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
/** Eratosthenes: white hair and beard, a white robe under a blue mantle, sandals; with and without his stick */
const ERA_O = { jacket: "#2f6f8f", pants: "#e8dcc4", boots: "#8a5a34", hat: "hair", hair: "#ece8e0", beard: "#ece8e0", dress: "#f4f0e6", belt: "#c8573a", skin: SKINS[1] } as Outfit;
const ERA = who(900, ERA_O, "era");
const ERA_STICK = who(900, { ...ERA_O, cane: true } as Outfit, "era_stick");
/** the traveller from the south: a sun hat and a dusty ochre robe */
const TRAVELLER = who(901, { jacket: "#c8863a", pants: "#e8dcc4", boots: "#6a4a2a", hat: "brim", hatCol: "#d9b25a", dress: "#d9a45a", skin: SKINS[3] } as Outfit, "traveller");
/** a villager at the Syene well: a white head cloth and robe */
const VILLAGER = who(902, { jacket: "#f2e6cc", pants: "#e8dcc4", boots: "#6a4a2a", hat: "hood", hatCol: "#f4efe4", dress: "#f2e6cc", skin: SKINS[3] } as Outfit, "villager");
/** the surveyors: one uniform (and one seed, so they walk in perfect step) */
const SURVEYOR = who(903, { jacket: "#c8573a", pants: "#e8dcc4", boots: "#5a3a2a", hat: "brim", hatCol: "#e8d29a", belt: "#6a4a2a", skin: SKINS[2] } as Outfit, "surveyor");
/** scholars of the Library: robes in many colours, beards and bald heads */
const SCHOLARS: Who[] = Array.from({ length: 6 }, (_, v) => who(1100 + v, { jacket: ["#7a4a8a", "#4a6a4a", "#8a3a3a", "#3a5a8a", "#b8864a", "#4a8a8a"][v], pants: "#e8dcc4", boots: "#6a4a2a",
  hat: v % 2 ? "hair" : "hair", hair: ["#5a3b2a", "#2b2730", "#c8c4bc", "#8a6a4a", "#1d1b22", "#d8d4cc"][v], beard: v % 3 !== 2 ? ["#5a3b2a", "#2b2730", "#c8c4bc", "#8a6a4a", "#1d1b22", "#d8d4cc"][v] : undefined,
  dress: ["#d9c4e8", "#cfe0c4", "#f0c8b8", "#c4d4ec", "#f2e2b8", "#c4e8e4"][v], fringe: v === 2 ? 0.2 : undefined, skin: SKINS[v % 4] } as Outfit, `scholar${v}`));
/** folk of Alexandria in the courtyard */
const FOLK: Who[] = Array.from({ length: 8 }, (_, v) => who(1200 + v, { jacket: ["#3a5a8a", "#c25a7a", "#4a6a4a", "#d9a441", "#8a3a3a", "#5a8fc2", "#6a5a7a", "#b8864a"][v], pants: "#e8dcc4", boots: "#6a4a2a",
  hat: v % 3 === 0 ? "hood" : "hair", hatCol: "#f4efe4", hair: ["#2b2730", "#5a3b2a", "#1d1b22"][v % 3], dress: ["#f2e6cc", "#e8c4d0", "#d4e4c4", "#f4e0b0"][v % 4], skin: SKINS[(v + 1) % 4] } as Outfit, `folk${v}`));

// ---------------- moments ----------------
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
/** a thought bubble over someone, popping in at f0 */
const bubble = (out: Stage, cam: CamInfo, f: number, f0: number, at: V3, kind: string, t: number, size = 1.0) => {
  if (f < f0 - 3) return;
  const pop = q(easeO((f - f0 + 3) / 7), 16);
  fxAt(out, `bub${kind}${pop}|${q(t % 2, 12)}`, 500, 420, (p) => fxBubble(p, pop, kind, t % 2), off(cam, at, 0.55, 2.3, 0.3), size * 1.2, size);
};
/** folk standing about the courtyard in front of the Library */
const squareCrowd = (out: Stage, cam: CamInfo, t: number, f: number, react: number, rexpr: Expr) => {
  const spots: [number, number][] = [[-6, -24], [-3.4, -22.5], [3.8, -23.4], [6.2, -21.8], [-8.6, -19], [9, -18.4], [0.6, -20.2], [-1.8, -17.6]];
  spots.forEach(([x, z], k) => {
    const on = f >= react - 2 + (k % 3) * 2;
    man(out, cam, FOLK[k % FOLK.length], Sq([x, 0, z]), t, on ? rexpr : "smile", { look: x > 0 ? -1 : 1, wave: on && k % 3 === 0 ? 0.8 : undefined }, [react], 2.0);
  });
};
/** a small medal on Eratosthenes' chest from f0 */
const medalOn = (out: Stage, cam: CamInfo, f: number, f0: number, at: V3, size = 0.34) => {
  if (f < f0 - 2) return;
  const pop = q(easeO((f - f0 + 2) / 8), 12);
  fxAt(out, `medal${pop}`, 400, 400, (p) => fxMedal(p, pop), off(cam, at, 0.05, 1.05, 0.25), size);
};

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "hook": {
      const at = Sq([2.0, 0, -12.8]);
      man(out, cam, ERA_STICK, at, t, f >= W.stick - 2 ? "grin" : f >= W.measured - 2 ? "smile" : "smile_closed", { look: 1 }, [W.measured, W.stick], 1.2);
      bubble(out, cam, f, W.whole, at, "earth", t, 0.75);
      sparkAt(out, f, W.stick - 2, off(cam, at, -0.55, 1.7, 0.3), 0.35);
      break;
    }
    case "name": {
      const at = Rm([-0.8, 0, -1.4]);
      man(out, cam, ERA, at, t, f >= W.eratosthenes - 2 ? "grin" : "smile", { look: 1, prop: "paper" }, [W.eratosthenes], 1.2);
      sparkAt(out, f, W.eratosthenes - 2, off(cam, at, 0.5, 2.0, 0.3), 0.3);
      break;
    }
    case "libext": {
      squareCrowd(out, cam, t, f, W.library, "grin");
      sparkAt(out, f, W.alexandria - 2, toCam(cam, Sq([0, 26, PZ + 6]), 8), 4);
      break;
    }
    case "heard": {
      const at = Rm([-1.2, 0, -1.0]);
      man(out, cam, ERA, at, t, f >= W.strange - 2 ? "shock" : "neutral", { look: 1 }, [W.strange], 1.2);
      man(out, cam, TRAVELLER, Rm([0.15, 0, -0.65]), t, f >= W.story - 2 ? "grin" : "whistle", { look: -1, wave: f >= W.south - 2 ? 0.8 : undefined }, [W.story, W.south], 1.2);
      bubble(out, cam, f, W.story, at, "well", t, 0.75);
      break;
    }
    case "syene": {
      man(out, cam, VILLAGER, Wl([1.6, 0, 1.4]), t, f >= W.noon - 2 ? "smile" : "smile_closed", { look: -1 }, [W.noon], 1.6);
      lensPop(out, cam, f, W.noon - 2, 392, "sun", (pop) => (p) => fxSun(p, pop, t), 4, 0.5, 1.15, 1.0);
      break;
    }
    case "well": sparkAt(out, f, W.deep - 2, Wl([0.15, -3.8, 0.1]), 0.6); break;
    case "noshadow": {
      const at = Wl([1.4, 0, 1.2]);
      man(out, cam, VILLAGER, at, t, f >= W.no - 2 ? "shock" : "neutral", { look: 1 }, [W.no], 1.4);
      lensPop(out, cam, f, W.overhead - 2, 494, "sun", (pop) => (p) => fxSun(p, pop, t), 4, 0.0, 1.2, 1.0);
      break;
    }
    case "plant": {
      const at = St([0.6, 0, 0.15]);
      man(out, cam, f < W.stick2 - 8 ? ERA_STICK : ERA, at, t, f >= W.stick2 - 2 ? "grin" : f >= W.same - 2 ? "smile" : "smile_closed", { look: -1, wave: f >= W.stick2 - 6 && f < W.stick2 + 14 ? 0.4 : undefined }, [W.same, W.stick2], 1.2);
      sparkAt(out, f, W.stick2 - 1, St([0, STICK_H + 0.1, 0]), 0.35);
      break;
    }
    case "shadow": {
      sparkAt(out, f, W.shadow2 - 2, St([-0.3, 0.05, -0.08]), 0.22);
      sparkAt(out, f, W.definitely - 2, St([-0.33, 0.05, -0.1]), 0.18);
      break;
    }
    case "luckily": {
      const at = St([0.55, 0, 0.35]);
      man(out, cam, ERA, at, t, f >= W.easy - 2 ? "laugh" : "grin", { look: -1, prop: "paper" }, [W.easy], 1.2);
      lensPop(out, cam, f, W.measure - 2, 732, "check", (pop) => (p) => fxCheck(p, pop), 3.2, -0.45, 0.55, 0.6);
      break;
    }
    case "twocard": { const u = q(clamp01((f - W.unluckily) / 40) * 0.49 + (f >= W.unless - 2 ? 0.5 + 0.5 * clamp01((f - W.unless + 2) / 40) : 0), 40); card(out, `two${u}|${q(t % 20, 30)}`, (p) => fxTwoCard(p, u, t % 20), f, 728); break; }
    case "rayscard": { const u = q(clamp01((f - W.rays + 10) / 40), 40); card(out, `rays${u}|${q(t % 20, 30)}`, (p) => fxRaysCard(p, u, t % 20), f, 832); break; }
    case "pencilcard": { const u = q(clamp01((f - W.pencils) / 70), 40); card(out, `pen${u}`, (p) => fxPencilCard(p, u), f, 928); break; }
    case "orangecard": { const u = q(clamp01((f - W.orange) / 30) * 0.4 + 0.22 * clamp01((f - W.lean + 4) / 12) + 0.38 * clamp01((f - W.earth2 + 4) / 14), 40); card(out, `orange${u}|${q(t % 20, 30)}`, (p) => fxOrangeCard(p, u, t % 20), f, 1016); break; }
    case "anglecard": { const u = q((f < W.fiftieth - 4 ? 0.49 * clamp01((f - W.shadow5) / 30) : 0.5 + 0.5 * clamp01((f - W.fiftieth + 4) / 24)), 40); card(out, `angle${u}|${q(t % 20, 30)}`, (p) => fxAngleCard(p, u, t % 20), f, 1116); break; }
    case "tripcard": { const u = q(clamp01((f - W.alexandria3) / 60) * 0.5 + 0.5 * clamp01((f - W.fiftieth2) / 40), 40); card(out, `trip${u}|${q(t % 20, 30)}`, (p) => fxTripCard(p, u, t % 20), f, 1216); break; }
    case "surveyors": {
      const t0 = 1334 / FPS;
      for (let k = 0; k < 4; k++) walker(out, cam, SURVEYOR, Wl([-12.6 + 1.4 * (t - t0) - 1.3 * k, 0, 3.5 + (k % 2) * 0.25]), 1, 0, 1.4, t, f >= W.even - 2 ? "grin" : "stern");
      sparkAt(out, f, W.steps - 2, toCam(cam, Wl([-12.6 + 1.4 * (W.steps / FPS - t0), 0.1, 3.5]), 0.5), 0.3);
      break;
    }
    case "fiftycard": { const u = q(clamp01((f - W.fifty) / (W.round2 - W.fifty)), 50); card(out, `fifty${u}|${q(t % 20, 30)}`, (p) => fxFiftyCard(p, u, t % 20), f, 1466); break; }
    case "nobody": {
      const at = St([0.55, 0, 0.25]);
      man(out, cam, ERA, at, t, f >= W.close - 2 ? "laugh" : f >= W.guesses - 2 ? "smile" : "nervous", { look: -1, wave: f >= W.knows - 2 && f < W.guesses ? 0.5 : undefined }, [W.knows, W.guesses, W.close], 1.2);
      man(out, cam, SCHOLARS[0], St([-1.3, 0, -0.6]), t, f >= W.close - 2 ? "grin" : "stern", { look: 1 }, [W.close], 1.2);
      man(out, cam, SCHOLARS[1], St([-2.2, 0, 0.4]), t, f >= W.close - 2 ? "shock" : "nervous", { look: 1 }, [W.close], 1.2);
      bubble(out, cam, f, W.knows, at, "question", t, 0.6);
      lensPop(out, cam, f, W.close - 2, 1726, "check", (pop) => (p) => fxCheck(p, pop), 3.2, 0.45, 0.6, 0.6);
      break;
    }
    case "beta": {
      const at = Rm([-0.9, 0, -0.6]);
      man(out, cam, ERA, at, t, f >= W.second - 2 ? "pained" : f >= W.beta - 2 ? "shock" : "smile", { look: 1 }, [W.beta, W.second], 1.2);
      [[-2.0, -1.3], [0.5, -1.5], [1.2, -0.4], [-1.7, -2.1]].forEach(([x, z], k) =>
        man(out, cam, SCHOLARS[k + 2], Rm([x, 0, z]), t, f >= W.nicknamed - 2 + 2 * k ? (k % 2 ? "laugh" : "grin") : "smile_closed", { look: x > -0.9 ? -1 : 1, wave: f >= W.beta - 2 && k % 2 === 0 ? 0.9 : undefined }, [W.nicknamed], 1.2));
      if (f >= W.beta - 2 && f < W.second - 2) { const pop = q(easeO((f - W.beta + 2) / 7), 12); fxAt(out, `beta${pop}`, 400, 400, (p) => fxBeta(p, pop), off(cam, at, 0.0, 2.25, 0.3), 0.6); }
      medalOn(out, cam, f, W.second, at, 0.36);
      break;
    }
    case "ending": {
      const at = St([0.55, 0, 0.25]);
      man(out, cam, ERA, at, t, f >= W.stick3 - 2 ? "laugh" : f >= W.planet - 2 ? "grin" : "smile", { look: -1 }, [W.planet, W.stick3], 1.2);
      medalOn(out, cam, f, 0, at, 0.34);
      bubble(out, cam, f, W.planet, at, "earth", t, 0.7);
      sparkAt(out, f, W.stick3 - 2, St([0, STICK_H + 0.12, 0]), 0.4);
      break;
    }
  }
  return out;
};
export { FPS };
void after; void bodySide; void fxBurst; void CARD_AT; void cheerWave; void gyAt; void smooth01; void walker; void profile; void D0; void fxBang; void fxCross; void burst; void blank; void fxPuff; void shake; void Sq; void PZ;
