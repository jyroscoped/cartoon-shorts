// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxBang, fxPuff, fxBubble, fxCross, fxWind, fxCalIcon, fxBow, fxSplash, fxFieldsCard, fxSideCard, fxGripCard, fxFridgeCard, fxMapCard } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, ROOM, RIVER, RIVER_W, HW, GL, GB, GD, GF, FUN_X, FUN_H, Z0, RAM_Z, RAM_X, DRUM, BARGE, BR1, BR2, BR3, posesAt, shipPt, ShipPose } from "./story";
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
const LB_ = R_(ROOM);
/** ground height under (x, z): the courtyard follows sets.ts hgt; the rooms and the meadow are flat */
const gyAt = (x: number, z: number) => D0 + hgt(x, z);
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

// ---------------- the cast of 1857 (our own caricatures, not likenesses) ----------------
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
/** Brunel: a very tall black stovepipe hat, a dark frock coat, a short build */
const BRUNEL = who(900, { jacket: "#2a2830", pants: "#3a3a44", boots: "#1d1b26", hat: "tophat", hatCol: "#1d1b26", buttons: "#c9a46a", hair: "#3a2a20", skin: SKINS[0] } as Outfit, "brunel");
/** the yard gang: shirtsleeves, waistcoats, flat caps */
const GANG: Who[] = Array.from({ length: 6 }, (_, v) => who(910 + v, { jacket: ["#eceae2", "#7a9ac0", "#d8c8a0", "#c8573a", "#eceae2", "#6a8a5a"][v], pants: ["#3b3f52", "#5a4a3a", "#3a3a44"][v % 3], boots: "#2b2730", belt: "#4a3a2a",
  hat: "cap", cap: ["#3a3a44", "#5a4a3a", "#2b2730"][v % 3], moustache: v % 2 ? "#5a3b2a" : undefined, skin: SKINS[v % 4] } as Outfit, `gang${v}`));
/** the foreman: a bowler-ish brimmed hat and a brown coat */
const FOREMAN = who(920, { jacket: "#6a4a34", pants: "#3a3a44", boots: "#1d1b26", hat: "brim", hatCol: "#2b2730", moustache: "#8a5a3a", build: "stout", skin: SKINS[1] } as Outfit, "foreman");
/** the cable ship's sailor */
const SAILOR = who(930, { jacket: "#24304e", pants: "#24304e", boots: "#1d1b26", hat: "cap", cap: "#f4f1ea", beard: "#6a4a3a", skin: SKINS[2] } as Outfit, "sailor");
/** the Victorian crowd: bonnets and dresses, top hats */
const FOLK: Who[] = Array.from({ length: 12 }, (_, v) => who(1100 + v, { jacket: ["#3a5a8a", "#8a3a3a", "#4a6a4a", "#6a4a7a", "#2a2830", "#b8864a"][v % 6], pants: ["#3b3f52", "#5a5a62", "#2b2730"][v % 3], boots: "#2b2730",
  hat: v % 3 === 0 ? "tophat" : v % 3 === 1 ? "bonnet" : "brim", hatCol: v % 3 === 0 ? "#1d1b26" : "#e8dcc0", hair: ["#5a3b2a", "#2b2730", "#c9a46a"][v % 3], dress: v % 3 === 1 ? ["#c25a7a", "#7a4a8a", "#4a8a8a", "#d9a441"][v % 4] : undefined, skin: SKINS[v % 4] } as Outfit, `folk${v}`));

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
/** smoke from the funnels at sea, puffs drifting aft and up */
const shipSmoke = (out: Stage, s: ShipPose, t: number) => {
  if (!s) return;
  FUN_X.forEach((x, j) => {
    for (let i = 0; i < 3; i++) {
      const u = q(((t * 0.35 + i / 3 + j * 0.17) % 1), 24), at = shipPt(s, [x + 2 + 16 * u, GF + FUN_H + 2 + 9 * u, 0]);
      fxAt(out, `puff|${u}`, 300, 300, (p) => fxPuff(p, u, "110,108,118"), at, 5 + 7 * u, 5 + 7 * u, { soft: true });
    }
  });
};
/** people standing on the ship's deck (local coords), no contact blob */
const onShip = (out: Stage, cam: CamInfo, w: Who, s: ShipPose, d: V3, t: number, expr: Expr, more: Partial<FrontOpts> = {}, swaps: number[] = [], near = 1.4) => {
  if (!s) return;
  add(out, cam, w, shipPt(s, d), { mode: "stand", expr, blink: lidAt(t, w.i, swaps.map((x) => x / FPS)), look: 0, ...more }, { noBlob: true, near });
};
/** the near-quay crowd: n folk along the quay edge from rel x x0 spaced dx */
const quayCrowd = (out: Stage, cam: CamInfo, t: number, f: number, n: number, x0: number, dx: number, react: number, rexpr: Expr, wave = false, look = -1) => {
  for (let k = 0; k < n; k++) {
    const at = R_RV([x0 + k * dx + 0.4 * hh(k, 3), 0.47, HW + 2.2 + (k % 2) * 1.3]);
    const r = f >= react - 2 + (k % 3) * 2;
    man(out, cam, FOLK[k % FOLK.length], at, t, r ? (k % 4 === 3 ? "relief_open" : rexpr) : "smile", { look, wave: wave && r && k % 3 !== 2 ? q(Math.sin(t * 9 + k * 1.3), 30) : undefined }, [react], 1.6);
  }
};
/** the yard crowd: rows of folk standing in the yard (rel coords), cheering from `react` */
const yardCrowd = (out: Stage, cam: CamInfo, t: number, f: number, spots: [number, number][], react: number, rexpr: Expr, wave = true) => {
  spots.forEach(([x, z], k) => {
    const r = f >= react - 2 + (k % 3) * 2;
    man(out, cam, FOLK[k % FOLK.length], R_RV([x, 0, z]), t, r ? (k % 5 === 4 ? "laugh" : rexpr) : "smile", { look: k % 2 ? 1 : -1, wave: wave && r && k % 3 !== 2 ? q(Math.sin(t * 9 + k * 1.3), 30) : undefined }, [react], 1.6);
  });
};
/** a worker shoving (side view, push pose) toward +z */
const shover = (out: Stage, cam: CamInfo, w: Who, at: V3, t: number, expr: Expr, swaps: number[] = []) =>
  profile(out, cam, w, at, 0, 1, { mode: "push", expr, blink: lidAt(t, w.i, swaps.map((x) => x / FPS)), phase: q((t * 1.2 + hh(w.i, 2)) % 1, 12) });
/** a dust puff at the cradle (ship local coords) */
const cradleDust = (out: Stage, cam: CamInfo, s: ShipPose, f: number, f0: number, xs: number[]) => {
  if (!s) return;
  xs.forEach((x, i) => {
    const u = q(clamp01((f - f0 - 2 * i) / 34), 24);
    if (u <= 0 || u >= 1) return;
    fxAt(out, `dust${i}|${u}`, 300, 300, (p) => fxPuff(p, u, "196,176,150"), toCam(cam, shipPt(s, [x, -GD + 0.4 + 2 * u, -GB / 2 - 1]), 1), 3 + 5 * u, 3 + 5 * u, { soft: true });
  });
};
const HULL_L = Z0 - GB / 2;

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t), P = posesAt(id, f);
  LNAME = s.light;
  findSun(cam, SUN);
  if (P.ship?.sea) shipSmoke(out, P.ship, t);
  switch (s.crowd) {
    case "hook": {
      // Brunel puts his shoulder to the hull; it refuses; a calendar sheds pages for "three whole months"
      shover(out, cam, BRUNEL, R_RV(BR1), t, f >= W.wet - 2 ? "pained" : f >= W.refused - 2 ? "nervous" : "stern", [W.refused, W.wet]);
      if (f >= W.refused - 3 && f < W.three - 4) { const pop = q(easeO((f - W.refused + 3) / 6), 16); fxAt(out, `bang${pop}`, 400, 400, (p) => fxBang(p, pop), off(cam, R_RV(BR1), 0.7, 2.6, 0.3), 0.9); }
      lensPop(out, cam, f, W.three - 3, 100, "cal", (pop) => (p) => fxCalIcon(p, pop, t), 5, 0.7, 0.75, 1.3);
      break;
    }
    case "built": {
      if (f >= W.brunel - 4) {
        man(out, cam, BRUNEL, R_RV(BR2), t, f >= W.london - 2 ? "grin" : f >= W.great - 2 ? "smile" : "smile_closed", { look: 1, wave: f >= W.eastern - 2 && f < W.beside + 10 ? 0.7 : undefined }, [W.great, W.london], 2.0);
        sparkAt(out, f, W.brunel - 2, off(cam, R_RV(BR2), 0.45, 2.3, 0.3), 0.3);
      }
      break;
    }
    case "fieldscard": { const u = q(clamp01((f - 250) / 81), 40), ph = q(t % 20, 30); card(out, `fields${u}|${ph}`, (p) => fxFieldsCard(p, u, ph), f, 240); break; }
    case "narrow": lensPop(out, cam, f, W.narrow - 2, 432, "cross", (pop) => (p) => fxCross(p, pop), 6, 0, 0.3, 1.6); break;
    case "sidecard": { const u = q(clamp01((f - 436) / 90), 40), ph = q(t % 20, 30); card(out, `side${u}|${ph}`, (p) => fxSideCard(p, u, ph), f, 430); break; }
    case "crowds": {
      const spots: [number, number][] = [];
      for (let k = 0; k < 30; k++) { const row = Math.floor(k / 10); spots.push([6 + (k % 10) * 2.6 + row * 1.3 + 0.9 * (hh(k, 7) - 0.5), HULL_L - 9 - row * 3.2 - 1.2 * hh(k, 5)]); }
      yardCrowd(out, cam, t, f, spots, W.crowds, "grin");
      break;
    }
    case "chains": {
      if (f < W.ship2 - 6) {
        const sw = f >= W.go - 6 && f < W.go ? 1 : f >= 610 && f < W.go - 6 ? 0.2 : 0;
        man(out, cam, GANG[0], R_RV([DRUM[0] - 2.6, 0, DRUM[2] + 0.6]), t, f >= W.go - 2 ? "grin" : "stern", { look: 1, prop: ["hammer", sw] }, [W.go], 1.6);
        man(out, cam, FOREMAN, R_RV([DRUM[0] + 2.8, 0, DRUM[2] - 0.6]), t, f >= W.go - 2 ? "shock" : "nervous", { look: -1 }, [W.go], 1.6);
        if (f >= W.go - 1) { const u = q(clamp01((f - W.go + 1) / 8), 8); if (u < 1) burstAt(out, cam, f, W.go - 1, R_RV([DRUM[0] - 1.6, 1.6, DRUM[2]]), 2); void u; }
      } else cradleDust(out, cam, P.ship, f, W.moved - 2, [-80, -60, -40]);
      break;
    }
    case "stopped": {
      man(out, cam, BRUNEL, R_RV(BR2), t, f >= W.not - 2 ? "shock" : f >= W.stopped - 2 ? "dazed" : "grin", { look: 1, headTilt: shake(f, W.stopped - 2, W.stopped + 14) }, [W.stopped, W.not], 2.0);
      man(out, cam, GANG[1], R_RV([BR2[0] + 3.2, 0, BR2[2] + 2.4]), t, f >= W.stopped - 2 ? "nervous" : "smile", { look: -1 }, [W.stopped], 2.0);
      lensPop(out, cam, f, W.not - 2, 720, "cross", (pop) => (p) => fxCross(p, pop), 6, 0.5, 0.9, 1.1);
      break;
    }
    case "winch": {
      // four men walking the capstan bars round; they stall at "didn't budge"
      const a0 = P.capstan, stall = f >= W.didnt - 2;
      for (let k = 0; k < 4; k++) {
        const a = a0 + (k * Math.PI) / 2, at = R_RV([BARGE[0] + 2.3 * Math.cos(a), 1.06, BARGE[2] - 2.3 * Math.sin(a)]);
        profile(out, cam, GANG[k + 1], at, -Math.sin(a), -Math.cos(a), { mode: "push", expr: stall ? (k % 2 ? "dazed" : "pained") : "pained", blink: lidAt(t, GANG[k + 1].i, [W.didnt / FPS]), phase: stall ? 0 : q((t * 1.4 + k * 0.25) % 1, 12) });
      }
      lensPop(out, cam, f, W.budge - 3, 780, "cross", (pop) => (p) => fxCross(p, pop), 7, -0.6, 1.2, 1.2);
      break;
    }
    case "rams": {
      const rx = RAM_X[1];
      shover(out, cam, FOREMAN, R_RV([rx + 1.7, 0, RAM_Z + 1.4]), t, f >= W.burst - 2 ? "shock" : f >= W.pushing - 2 ? "pained" : "stern", [W.pushing, W.burst]);
      man(out, cam, GANG[2], R_RV([rx + 2.8, 0, RAM_Z + 3.9]), t, f >= W.burst - 2 ? "shock" : "nervous", { look: -1, headTilt: shake(f, W.burst - 2, W.burst + 14) }, [W.burst], 1.6);
      if (f >= W.burst - 1) {
        burstAt(out, cam, f, W.burst - 1, R_RV([rx, 1.3, RAM_Z + 1.8]), 4);
        for (let i = 0; i < 5; i++) { const u = q(clamp01((f - W.burst - i * 2) / 30), 24); if (u > 0 && u < 1) fxAt(out, `spray${i}|${u}`, 300, 300, (p) => fxPuff(p, u, "236,244,250"), toCam(cam, R_RV([rx + 0.6 * Math.sin(i * 2.1), 1.4 + 2.2 * u, RAM_Z + 1.6 + 0.4 * Math.cos(i * 1.3)]), 0.5), 1 + 2 * u, 1 + 2 * u, { soft: true }); }
      }
      break;
    }
    case "weeks": {
      add(out, cam, BRUNEL, R_RV([BR2[0] + 0.2, 0, BR2[2] + 1.2]), { mode: "sit", expr: f >= W.nowhere - 2 ? "dazed" : "pained", blink: lidAt(t, BRUNEL.i, [W.nowhere / FPS]), look: 1, headTilt: 0.08 }, { near: 1.6 });
      lensPop(out, cam, f, W.week - 2, 930, "calw", (pop) => (p) => fxCalIcon(p, pop, t), 5, -0.75, 0.9, 1.2);
      break;
    }
    case "luckily": {
      const rx = RAM_X[1];
      man(out, cam, GANG[3], R_RV([rx - 2.4, 0, RAM_Z - 0.4]), t, f >= W.stronger - 2 ? "grin" : "smile", { look: 1, wave: f >= W.stronger - 2 && f < W.stronger + 24 ? 0.9 : undefined }, [W.stronger], 1.6);
      man(out, cam, BRUNEL, R_RV([rx + 2.6, 0, RAM_Z - 1.6]), t, f >= W.luckily - 2 ? "grin" : "neutral", { look: -1 }, [W.luckily], 1.6);
      sparkAt(out, f, W.stronger - 2, toCam(cam, R_RV([rx, 2.4, RAM_Z + 1.6]), 0.5), 0.8);
      sparkAt(out, f, W.rams2 - 2, toCam(cam, R_RV([rx + 0.6, 1.6, RAM_Z + 2.6]), 0.5), 0.6);
      break;
    }
    case "unluckily": {
      RAM_X.slice(0, 2).forEach((rx, k) => shover(out, cam, GANG[k + 2], R_RV([rx - 1.9, 0, RAM_Z + 0.4]), t, f >= W.stopped2 - 2 ? "dazed" : "pained", [W.stopped2]));
      man(out, cam, BRUNEL, R_RV([RAM_X[1] - 9, 0, RAM_Z - 3]), t, f >= W.harder - 2 ? "pained" : f >= W.every - 2 ? "grin" : "nervous", { look: 1, headTilt: shake(f, W.stopped2 - 2, W.stopped2 + 14) }, [W.every, W.harder], 1.6);
      cradleDust(out, cam, P.ship, f, W.every, [-80, -64, -48, -32]);
      break;
    }
    case "gripcard": { const u = q(clamp01((f - 1104) / 70), 40), ph = q(t % 20, 30); card(out, `grip${u}|${ph}`, (p) => fxGripCard(p, u, ph), f, 1096); break; }
    case "fridgecard": { const u = q(clamp01((f - 1190) / 202), 50), ph = q(t % 20, 30); card(out, `fridge${u}|${ph}`, (p) => fxFridgeCard(p, u, ph), f, 1182); break; }
    case "night": {
      RAM_X.slice(0, 2).forEach((rx, k) => shover(out, cam, GANG[k + 3], R_RV([rx + 1.7, 0, RAM_Z + 1.4]), t, f >= W.push2 - 2 ? "pained" : "stern", [W.push2]));
      man(out, cam, BRUNEL, R_RV([RAM_X[1] + 3.0, 0, RAM_Z + 3.8]), t, f >= W.again3 - 2 ? "dazed" : "stern", { look: 1 }, [W.again3], 1.6);
      for (const x of [-52, -33, RAM_X[1] - 1.2]) { const at = toCam(cam, R_RV([x, x === RAM_X[1] - 1.2 ? 2.1 : 2.55, x === RAM_X[1] - 1.2 ? RAM_Z - 0.6 : HULL_L - 4.5]), 0.3); fxAt(out, `lglow${q(0.85 + 0.15 * Math.sin(t * 7 + x), 10)}`, 300, 300, (p) => fxPuff(p, 0.05, "255,190,110"), at, 3.2 * (0.9 + 0.1 * Math.sin(t * 7 + x)), 3.2, { soft: true }); }
      fxAt(out, `lantern`, 200, 200, (p) => sparkle(p, 100, 100, 60, "#ffd27a"), toCam(cam, R_RV([RAM_X[1] - 1.2, 2.1, RAM_Z - 0.6]), 0.4), 0.4);
      break;
    }
    case "launch": {
      if (f < W.almost - 4) {
        quayCrowd(out, cam, t, f, 9, -45, 2.0, W.floated, "grin", true, 1);
        if (P.ship) {
          const u = clamp01((f - W.floated + 10) / 40);
          if (u > 0 && u < 1) { const uq = q(u, 24); fxAt(out, `splash${uq}`, 500, 400, (p) => fxSplash(p, uq), shipPt(P.ship, [-20, 3, GB / 2 + 4]), 60, 48); }
        }
      } else {
        man(out, cam, BRUNEL, R_RV(BR3), t, f >= W.late - 2 ? "laugh" : f >= W.months2 - 2 ? "relief_open" : "dazed", { look: 1, wave: f >= W.late - 2 ? 0.8 : undefined }, [W.months2, W.late], 2.0);
        lensPop(out, cam, f, W.three2 - 3, 1560, "calb", (pop) => (p) => fxCalIcon(p, pop, t), 5, -0.7, 0.9, 1.0);
      }
      break;
    }
    case "sea": sparkAt(out, f, W.special - 2, toCam(cam, shipPt(P.ship!, [0, GF + 8, 0]), 10), 8); break;
    case "stern": {
      onShip(out, cam, SAILOR, P.ship, [GL / 2 - 7, GF + 0.05, -3.2], t, f >= W.cable - 2 ? "grin" : "smile", { look: 1 }, [W.cable], 1.4);
      sparkAt(out, f, W.telegraph - 2, toCam(cam, shipPt(P.ship!, [GL / 2 + 1.2, GF + 2.6, 0]), 1), 1.2);
      break;
    }
    case "mapcard": { const u = q(clamp01((f - 1700) / 44), 40), ph = q(t % 20, 30); card(out, `map${u}|${ph}`, (p) => fxMapCard(p, u, ph), f, 1696); break; }
    case "ending": {
      onShip(out, cam, SAILOR, P.ship, [GL / 2 - 3, GF + 0.05, -3.9], t, f >= W.together - 2 ? "laugh" : f >= W.tying - 2 ? "grin" : f >= W.wouldnt - 2 ? "smile_closed" : "smile", { look: 1, wave: f >= W.together - 2 ? 0.8 : undefined }, [W.wouldnt, W.tying, W.together], 1.5);
      if (P.ship && f >= W.tying - 3) { const pop = q(easeO((f - W.tying + 3) / 7), 16); fxAt(out, `bow${pop}`, 400, 300, (p) => fxBow(p, pop), toCam(cam, shipPt(P.ship, [GL / 2 + 3, GF + 1.6, 0]), 1), 1.6, 1.2); }
      break;
    }
  }
  return out;
};
const burstAt = (out: Stage, cam: CamInfo, f: number, f0: number, at: V3, size: number) => burst(out, f, f0, 12, toCam(cam, at, 0.4), size);
export { FPS };
void after; void bodySide; void fxBurst; void CARD_AT; void cheerWave; void gyAt; void smooth01; void LB_; void walker; void fxWind; void fxBubble; void D0; void RIVER_W; void FUN_H; void ROOM; void BR1; void quayCrowd; void DRUM;
