// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so spectators cheering in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, SCIENTIST, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxSparks, fxBang, fxWhat, fxPuff, fxDrip, fxJug, fxStream, fxSplashLow, fxHalo, fxShovel, fxHalfCard, fxBridgeCard } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, TOMB, LAB, SL, POUR_AT, ROPES, CASTLES, BENCH_Y, HAUL0, HAUL_DZ, HAULERS_PER_ROPE, sledgeZ } from "./story";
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


// ---------------- the sledge cast (our own caricatures, not likenesses) ----------------
const SK = ["#b97a4f", "#a8693f", "#c98a5c", "#9a5f38"];
const SASH = ["#c0453a", "#2f7fd0", "#d9a441", "#2fa59a"];
const darker = (h: string) => { const n = parseInt(h.slice(1), 16), c = (s: number) => Math.round(((n >> s) & 255) * 0.72).toString(16).padStart(2, "0"); return `#${c(16)}${c(8)}${c(0)}`; };
/** a hauler: a linen tunic with a coloured sash, bare legs and feet */
const hauler = (v: number): Outfit => {
  const sk = SK[v % 4];
  return { jacket: ["#f4ecd8", "#efe2c4", "#f8f2e4"][v % 3], pants: sk, boots: darker(sk), hat: "hair", hair: v % 2 ? "#1d1b22" : "#2b2328", sash: SASH[(v * 3 + 1) % 4], buttons: "#efe2c4", skin: sk, build: v % 5 === 2 ? "stout" : "adult" };
};
/** the water man: the same linen, a turquoise sash, a gold collar */
const WATERMAN_O: Outfit = { jacket: "#fbf6ea", pants: "#a8693f", boots: "#7a4a2c", hat: "hair", hair: "#1d1b22", sash: "#2fa59a", buttons: "#d9a441", skin: "#a8693f" };
/** the 1900s experts: khaki and a sun hat with a moustache; a dark suit with specs and a beard; tweed and a brown hat */
const EXPERT_O: Outfit[] = [
  { jacket: "#c9b48a", pants: "#b8a37a", boots: "#5a3b2a", hat: "brim", hatCol: "#ece0b8", moustache: "#6a4428", build: "stout", buttons: "#5a3b2a", skin: SKINS[1] },
  { jacket: "#3a3f52", pants: "#3a3f52", boots: "#1e2026", hat: "hair", hair: "#cfcac0", specs: true, beard: "#cfcac0", moustache: "#cfcac0", buttons: "#d9dde0", skin: SKINS[0] },
  { jacket: "#8a5a35", pants: "#6b5a44", boots: "#3a2a20", hat: "brim", hatCol: "#5a3b2a", moustache: "#3a2a20", buttons: "#e8c45a", skin: SKINS[2] },
];
const PHYS_O: Outfit[] = [{ ...SCIENTIST(0), specs: true }, { ...SCIENTIST(2), hair: "#b5652a" }];
const WATERMAN: Who = { i: 900, o: WATERMAN_O, okey: "waterman" };
const CREW: Who[] = Array.from({ length: ROPES.length * HAULERS_PER_ROPE }, (_, i) => ({ i: 910 + i, o: hauler(i % 12), okey: `crew${i % 12}` }));
const EXPERTS: Who[] = EXPERT_O.map((o, k) => ({ i: 950 + k, o, okey: `expert${k}` }));
const PHYS: Who[] = PHYS_O.map((o, k) => ({ i: 960 + k, o, okey: `phys${k}` }));

const at_ = (o: V3) => (d: V3): V3 => [o[0] + d[0], D0 + d[1], o[2] + d[2]];
const TM_ = at_(TOMB), LB_ = at_(LAB);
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
/** someone standing, with blinks across expression swaps */
const man = (out: Stage, cam: CamInfo, who: Who, at: V3, t: number, expr: Expr, more: Partial<FrontOpts> = {}, swaps: number[] = [], scale = 1, near = 2.2) =>
  add(out, cam, who, at, { mode: "stand", expr, blink: lidAt(t, who.i, swaps.map((w) => w / FPS)), look: 1, ...more }, { near, scale });
/** a card stretched between two world points (a beam: the poured stream), canvas top at `a` */
const beam = (out: Stage, cam: CamInfo, key: string, cw: number, ch: number, draw: (p: Pen) => void, a: V3, b: V3, w: number) => {
  const fw = cam.fwd ?? new THREE.Vector3(0, 0, -1), up = new THREE.Vector3().crossVectors(cam.right, fw).normalize();
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  d.addScaledVector(fw, -d.dot(fw));
  const L = d.length() || 0.01, dx = d.dot(cam.right) / L, dy = d.dot(up) / L;
  out.fx.push({ key, cw, ch, draw, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: (a[2] + b[2]) / 2, w, h: L, rot: Math.atan2(dx, -dy), soft: true });
};
/** the water man on the front of the sledge: jug raised and pouring (pour 0..1), or held low */
const waterman = (out: Stage, cam: CamInfo, f: number, t: number, expr: Expr, pour: number, swaps: number[] = [], more: Partial<FrontOpts> = {}, k = 1) => {
  const wm = SL(f, POUR_AT);
  const up = pour > 0.02;
  man(out, cam, WATERMAN, wm, t, expr, { look: 1, wave: up ? 0.25 : undefined, ...more }, swaps, 1, 1.4);
  if (cam.pos.distanceTo(tmp.set(wm[0], wm[1] + 1.1, wm[2])) < 1.4) return;
  const tilt = q(up ? 0.5 + 0.55 * pour : 0.1, 20);
  const jug = up ? off(cam, wm, 0.44, 1.58, 0.1) : off(cam, wm, 0.33, 0.98, 0.14);
  fxAt(out, `jug${tilt}`, 300, 300, (p) => fxJug(p, tilt), jug, 0.42);
  if (pour > 0.3) {
    const spout = off(cam, wm, 0.6, 1.44, 0.12), land = off(cam, wm, 0.64, -0.55, 1.0), ph = q(t % 4, 30);
    beam(out, cam, `stream${ph}|${k}`, 120, 600, (p) => fxStream(p, ph, k), spout, land, 0.11 * k);
    fxAt(out, `splash${ph}`, 400, 200, (p) => fxSplashLow(p, ph), [land[0], land[1] + 0.12, land[2]], 0.75, 0.38, { soft: true });
  }
};
/** the haulers on the four ropes, leaning into the pull; strain 0..1 leans them harder; from frame `drop` every other
 *  one lets go and sits down where he stands (he stays behind as the sledge moves on) */
const crew = (out: Stage, cam: CamInfo, f: number, t: number, o: { strain?: number; drop?: number; expr?: Expr; sweat?: boolean } = {}) => {
  const strain = o.strain ?? 0;
  for (let k = 0; k < ROPES.length; k++) for (let j = 0; j < HAULERS_PER_ROPE; j++) {
    const i = k * HAULERS_PER_ROPE + j, who = CREW[i], x = ROPES[k] + 0.26 * Math.sign(ROPES[k]), zl = HAUL0 + j * HAUL_DZ + 0.15 * hh(i, 4);
    const blink = lidAt(t, who.i);
    if (o.drop !== undefined && f >= o.drop - 2 && (j + k) % 2 === 1) {
      const at = SL(o.drop, [x, 0, zl]);
      add(out, cam, who, at, { mode: "sit", expr: i % 3 ? "relief" : "smile_closed", blink, look: 0 }, {});
      continue;
    }
    const at = SL(f, [x, 0, zl]);
    const pose = q(0.92 + 0.07 * Math.sin(t * 2.3 + i * 1.7) + 0.3 * strain, 20);
    const expr: Expr = o.expr ?? (strain > 0.5 ? (i % 3 ? "pained" : "nervous") : i % 4 === 0 ? "stern" : "neutral");
    add(out, cam, who, at, { mode: "stand", expr, blink, look: 0 }, { side: { dx: 0, dz: 1, so: { mode: "push", pose, expr, blink } } });
    if (o.sweat && i % 3 === 0) {
      const u = ((t * 1.1 + hh(i, 7)) % 1), base = off(cam, at, 0.2, 2.0, 0.06);
      fxAt(out, "drip", 120, 120, (p) => fxDrip(p), [base[0], base[1] - 0.5 * u * u, base[2]], 0.09 * Math.sin(Math.PI * u) + 0.005);
    }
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
      crew(out, cam, f, t);
      const cu = f >= W.smartest - 3, pr = f >= W.priest - 2;
      waterman(out, cam, f, t, pr ? "stern" : f >= W.mistaken - 2 ? "neutral" : cu ? "smile" : "smile_closed", 1, [W.smartest, W.mistaken, W.priest]);
      if (pr) { const pop = q(easeO((f - (W.priest - 2)) / 8), 20), ph = q(t % 2, 30); const wm = SL(f, POUR_AT); fxAt(out, `halo${pop}|${ph}`, 400, 200, (p) => fxHalo(p, pop, ph), off(cam, wm, 0, 2.38, 0.2), 0.62, 0.31); }
      break;
    }
    case "establish": case "haul": {
      crew(out, cam, f, t, { strain: s.crowd === "haul" ? 0.2 : 0 });
      waterman(out, cam, f, t, "neutral", 0);
      break;
    }
    case "plough": {
      const strain = f >= W.harder - 2 ? 1 : f >= W.so - 3 ? 0.4 : 0.2;
      crew(out, cam, f, t, { strain, sweat: f >= W.so - 3 });
      waterman(out, cam, f, t, "neutral", 0);
      if (f >= W.like - 2 && f < W.so - 3) {
        const pop = q(easeO((f - (W.like - 2)) / 8), 20), u = q(smooth01((f - W.snow) / 34), 20);
        fxAt(out, `shovel${pop}|${u}`, 600, 600, (p) => fxShovel(p, pop, u), lensAt(cam, 3.0, -0.2, 0.78), 0.8);
      }
      break;
    }
    case "waterman": {
      crew(out, cam, f, t);
      const pour = clamp01((f - (W.pouring - 8)) / 10);
      waterman(out, cam, f, t, f >= W.pouring - 2 ? "smile_closed" : f >= W.stands - 2 ? "smile" : "neutral", pour, [W.stands, W.pouring]);
      break;
    }
    case "tomb": {
      const rit = f >= W.ritual - 2, bl = f >= W.blessing - 2, cer = f >= W.ceremony - 2;
      man(out, cam, EXPERTS[0], TM_([-2.05, 0, 1.75]), t, cer ? "smile_closed" : rit ? "stern" : "neutral", { look: 1, wave: f >= W.experts - 2 ? 0.55 : undefined, headTilt: rit ? -0.08 : 0 }, [W.experts, W.ritual, W.ceremony]);
      man(out, cam, EXPERTS[1], TM_([2.05, 0, 1.55]), t, bl ? "smile_closed" : "neutral", { look: -1, headTilt: bl ? 0.12 : 0 }, [W.blessing]);
      man(out, cam, EXPERTS[2], TM_([0.95, 0, -0.55]), t, cer ? "grin" : "smile_closed", { look: -1, wave: cer ? cheer(t) : undefined }, [W.ceremony]);
      break;
    }
    case "lab": {
      const dr = f >= W.dragged - 2;
      man(out, cam, PHYS[0], LB_([-0.62, 0, 1.4]), t, dr ? "stern" : f >= W.physicists - 2 ? "grin" : "smile", { look: 1, wave: dr ? 0.1 : undefined }, [W.physicists, W.dragged], 1, 1.2);
      man(out, cam, PHYS[1], LB_([0.62, 0, 1.45]), t, f >= W.tiny - 2 ? "grin" : "smile_closed", { look: -1 }, [W.tiny], 1, 1.2);
      break;
    }
    case "trays": {
      if (f >= W.sticks - 2 && f < W.damp - 3) bang(out, f, W.sticks - 2, LB_([-0.42, 0.98, 0.5]), 0.12, true);
      if (f >= W.glides - 2) { const u = q(clamp01((f - W.glides + 2) / 16), 16); if (u < 1) fxAt(out, `spkG${u}`, 500, 500, (p) => fxSparks(p, u, 2), LB_([0.12, 0.92, 0.5]), 0.12); }
      break;
    }
    case "halfcard": {
      const sh = q(smooth01((f - (W.cut - 4)) / (W.half - W.cut + 8)), 24), st = q(smooth01((f - (W.half - 2)) / 8), 10), ph = q((t % 20) / 20, 600);
      card(out, `half${sh}|${st}|${ph}`, (p) => fxHalfCard(p, sh, st, ph * 20), f, 1074);
      break;
    }
    case "soaked": {
      if (f >= W.much - 2 && f < W.much + 30) for (let k = 0; k < 5; k++) { const u = clamp01((f - W.much + 2) / 24), a = k * 1.3; fxAt(out, "drip", 120, 120, (p) => fxDrip(p), LB_([0.36 + 0.06 * Math.cos(a) * u * 2, 0.88 + 0.12 * u - 0.2 * u * u, 0.45 + 0.03 * Math.sin(a)]), 0.03 * (1 - u) + 0.004); }
      if (f >= W.worse - 2) bang(out, f, W.worse - 2, LB_([0.62, 1.0, 0.5]), 0.12, true);
      break;
    }
    case "tricky": {
      crew(out, cam, f, t);
      waterman(out, cam, f, t, f >= W.trickiest - 2 ? "nervous" : "neutral", 1, [W.trickiest], { headTilt: f >= W.trickiest - 2 ? -0.12 : 0 }, 0.6);
      if (f >= W.job - 4) { const u = ((t * 1.1) % 1), base = off(cam, SL(f, POUR_AT), -0.25, 2.1, 0.08); fxAt(out, "drip", 120, 120, (p) => fxDrip(p), [base[0], base[1] - 0.4 * u * u, base[2]], 0.09 * Math.sin(Math.PI * u) + 0.005); }
      break;
    }
    case "bridgecard": {
      const wet = q(clamp01((f - (W.water3 - 6)) / 24), 24), br = q(smooth01((f - (W.bridges - 6)) / 20), 20), cl = q(smooth01((f - (W.cling - 4)) / 16), 16), ph = q((t % 20) / 20, 600);
      card(out, `brid${wet}|${br}|${cl}|${ph}`, (p) => fxBridgeCard(p, wet, br, cl, ph * 20), f, 1307);
      break;
    }
    case "castles": {
      const [cx0, cz0] = CASTLES[0], [cx1, cz1] = CASTLES[1];
      if (f >= W.pours - 2 && f < W.pours + 30) for (let k = 0; k < 3; k++) { const u = q(clamp01((f - W.pours + 2 - k * 5) / 22), 20); if (u > 0 && u < 1) fxAt(out, `puffS${u}`, 300, 300, (p) => fxPuff(p, u, "236,208,156"), LB_([cx0 + 0.05 * (k - 1), BENCH_Y + 0.12 + 0.05 * k, cz0 - 0.05]), 0.16, 0.16, { soft: true }); }
      if (f >= W.holds - 2) { const pop = q(easeO((f - (W.holds - 2)) / 8), 12), ph = q(t % 1, 20); fxAt(out, `spkC${pop}|${ph}`, 200, 200, (p) => sparkle(p, 100, 100, (50 + 12 * Math.sin(ph * 12)) * pop, "#fff3b0"), LB_([cx1 + 0.08, BENCH_Y + 0.26, cz1 - 0.06]), 0.07); }
      break;
    }
    case "slide": {
      crew(out, cam, f, t, { expr: "smile_closed" });
      waterman(out, cam, f, t, "smile_closed", 1);
      break;
    }
    case "half": {
      crew(out, cam, f, t, { drop: W.half2 });
      waterman(out, cam, f, t, f >= W.half2 - 2 ? "smile" : "smile_closed", 1, [W.half2]);
      break;
    }
    case "finale": {
      crew(out, cam, f, t, { drop: W.half2 });
      const he = f >= W.he - 3, end = f >= W.years - 2;
      waterman(out, cam, f, t, end ? "smile_closed" : f >= W.work - 2 ? "grin" : f >= W.wasnt - 2 ? "stern" : "smile_closed", 1, [W.wasnt, W.work, W.years], { headTilt: f >= W.wasnt - 2 && !he ? 0.1 : 0 });
      if (end) { const u = q(clamp01((f - W.years + 2) / 14), 14); if (u < 1) fxAt(out, `spkE${u}`, 500, 500, (p) => fxSparks(p, u, 5, "#fff3b0"), off(cam, SL(f, POUR_AT), 0.0, 2.3, 0.1), 0.9); }
      break;
    }
  }
  return out;
};
const cheer = (t: number) => q(0.4 + 0.4 * Math.sin(t * 9), 30);
export { FPS };
export const _helpers = { after, burst, sledgeZ, sparkle }; // shared cast helpers kept for later shots
void SKINS;
