// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing. Characters are yaw-only billboards shaded by cardShade() (scene tint,
// bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a soft multiply contact
// blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines them.
// The jack men stand behind their bar ends and lean into them with both hands ON the bar (bodySide push mode with the
// hand target set to the bar end projected into the card).
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxBurst, SKINS, Outfit, Expr, FrontOpts, SideOpts } from "../../engine/toon";
import { sparkle, fxBang, fxWhat, fxPuff, fxBlast, fxPig, fxSplat, fxContract, fxCup, fxPaper, fxBag, fxPlans, fxSleeper, fxMoon, fxCoins, fxScrewCard, fxRampCard, fxDozen } from "./fx";
import { FPS, D0, SHOTS, V3, clamp01, W, CARD_AT, HOTEL, ROOM, RAIL, JACKS_X, JACK_Z, HJACKS_X, HJACK_Z, ROW_Z, ROW_X0, DOOR_X, CART, SHORE_X, SUNK_HOUSE_X, FILL_H, TURNS, propPose } from "./story";
import { barEnd, barYaw, barSide } from "./lift";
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


// ---------------- the Chicago cast (our own caricatures, not likenesses) ----------------
const JACKETS = ["#8a5a3a", "#3f5a7a", "#7a3a34", "#5d6a3a", "#c9b48a", "#4a4a52", "#a8693f", "#2f5f6a", "#d8cdb4", "#6a4a7a", "#9a7a4a", "#3a4a3a"];
const PANTS = ["#3b3f52", "#5a4a3a", "#4a3a2a", "#6b5a44", "#2f3540"];
const HAIR = ["#2b2328", "#5a3b2a", "#8a5a34", "#1d1b22", "#9a8a7a"];
/** a jack man: work jacket or vest, cap / straw hat / felt hat / bare head, moustaches and beards, varied builds */
const jackman = (v: number): Outfit => {
  const hair = HAIR[(v * 3) % 5], kind = v % 4;
  const o: Outfit = {
    jacket: JACKETS[v % 12], pants: PANTS[(v * 3 + 1) % 5], boots: ["#3a2a20", "#2b2328", "#5a3b2a"][v % 3], skin: SKINS[(v * 7 + 1) % 4],
    hair, buttons: ["#d9c08a", "#2b2328", "#c9c2b6"][v % 3], build: v % 5 === 3 ? "stout" : "adult",
    hat: kind === 0 ? "cap" : kind === 2 ? "hair" : "brim",
  };
  if (kind === 0) o.cap = ["#4a4a52", "#7a5a3a", "#2f3540", "#8a3b4a", "#5d6a3a"][v % 5];
  if (kind === 1) o.hatCol = ["#d9c08a", "#cdb07a", "#e2cf98"][v % 3]; // straw
  if (kind === 3) o.hatCol = ["#5a4030", "#3a3040", "#6a5a48"][v % 3]; // felt
  if (v % 3 === 0) o.moustache = hair;
  if (v % 7 === 5) o.beard = hair;
  if (v % 4 === 2) o.belt = "#3a2a20";
  return o;
};
const COATS = ["#3f5f8a", "#8c3b4a", "#5d7a3a", "#7a5a3a", "#2f5f6a", "#6a4a7a", "#a8693f", "#4a4a52"];
const DRESS = ["#d9a441", "#c25a7a", "#5a8fc2", "#8a5aa8", "#3f8a6a", "#c8643a"];
/** townsfolk: gents in top hats and felt hats (canes, specs, whiskers), ladies in bonnets and coloured dresses */
const folk = (v: number, lady = v % 3 === 1): Outfit => {
  const skin = SKINS[(v * 5 + 2) % 4], hair = HAIR[(v * 2) % 5];
  if (lady) return { jacket: COATS[(v + 3) % 8], pants: "#3b3f52", boots: "#4a3426", skin, hat: "bonnet", dress: DRESS[v % 6], hair };
  const o: Outfit = { jacket: COATS[v % 8], pants: PANTS[(v + 2) % 5], boots: "#2b2328", skin, hair, hat: v % 2 ? "tophat" : "brim",
    hatCol: ["#3a3040", "#5a4030", "#2b2730", "#6a5a48"][v % 4], buttons: "#d9c08a", build: v % 5 === 4 ? "stout" : "adult" };
  if (v % 4 === 1) o.moustache = hair;
  if (v % 7 === 3) o.beard = hair;
  if (v % 5 === 2) o.specs = true;
  if (v % 6 === 0) o.cane = true;
  return o;
};
const who = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
const CREW: Who[] = Array.from({ length: 24 }, (_, v) => who(1000 + v, jackman(v), `jack${v}`));
const FOLK: Who[] = Array.from({ length: 18 }, (_, v) => who(1100 + v, folk(v), `folk${v}`));
const GENTS: Who[] = Array.from({ length: 10 }, (_, v) => who(1200 + v, folk(v * 3, false), `gent${v}`));
const FOREMAN = who(900, { jacket: "#6a4a2a", pants: "#3b3f52", boots: "#3a2a20", hat: "brim", hatCol: "#4a3a30", moustache: "#5a3a22", build: "stout", belt: "#2b2328", buttons: "#d9c08a", skin: SKINS[3] }, "foreman");
const SHOPKEEPER = who(901, { jacket: "#f4ecd8", pants: "#3a3540", boots: "#2b2328", hat: "hair", hair: "#5a3b2a", moustache: "#5a3b2a", specs: true, buttons: "#3a3540", skin: SKINS[1] }, "shopkeeper");
const CUSTOMER = who(902, { jacket: "#3f6fb5", pants: "#5a4a3a", boots: "#3a2a20", hat: "brim", hatCol: "#2b2730", skin: SKINS[2], buttons: "#d9c08a" }, "customer");
const BUYER = who(903, { jacket: "#8c3b4a", pants: "#3b3f52", boots: "#2b2328", hat: "tophat", moustache: "#3a2a20", skin: SKINS[0], buttons: "#d9c08a" }, "buyer");
const MANAGER = who(904, { jacket: "#4a3a5a", pants: "#2f2a36", boots: "#1d1b22", hat: "tophat", moustache: "#3a2a20", buttons: "#d9a441", build: "stout", skin: SKINS[2] }, "manager");
const PULLMAN = who(905, { jacket: "#3a2f3a", pants: "#2b2730", boots: "#1d1b22", hat: "tophat", beard: "#4a3020", buttons: "#d9a441", skin: SKINS[1] }, "pullman");
const SPOTTER = who(906, { jacket: "#5d7a3a", pants: "#c9b48a", boots: "#5a3b2a", hat: "tophat", specs: true, moustache: "#8a6a4a", hair: "#8a6a4a", buttons: "#d9c08a", skin: SKINS[0] }, "spotter");
const MUDMAN = who(907, { jacket: "#a8693f", pants: "#4a3a2a", boots: "#3a2a20", hat: "brim", hatCol: "#cdb07a", moustache: "#3a2a20", skin: SKINS[3] }, "mudman");
const RESIDENT = who(908, { jacket: "#e8dcc2", pants: "#e8dcc2", boots: "#7a5a3a", hat: "hair", hair: "#9a9a9a", moustache: "#9a9a9a", skin: SKINS[1] }, "resident");
const WAITER = who(909, { jacket: "#1d1b22", pants: "#1d1b22", boots: "#1d1b22", hat: "hair", hair: "#2b2328", buttons: "#f4ecd8", skin: SKINS[2] }, "waiter");
const CONDUCTOR = who(910, { jacket: "#24407a", pants: "#24407a", boots: "#1d1b22", hat: "cap", cap: "#24407a", moustache: "#c9c2b6", buttons: "#d9a441", build: "stout", skin: SKINS[0] }, "conductor");
const GUESTS: Who[] = [who(920, folk(4, true), "g0"), who(921, { ...folk(1, false), hat: "tophat" }, "g1"), who(922, folk(7, true), "g2"), who(923, { ...folk(6, false), specs: true }, "g3"), who(924, folk(10, true), "g4")];

// ---------------- places ----------------
const R_ = (o: V3) => (d: V3): V3 => [o[0] + d[0], D0 + d[1], o[2] + d[2]];
const HT_ = R_(HOTEL), RM_ = R_(ROOM), RL_ = R_(RAIL);
/** ground height under (x, z): the town and the hotel street follow sets.ts hgt; the room and the railway are flat */
const gyAt = (x: number, z: number) => (x < -600 || x > 400 ? D0 : z < -200 ? D0 + hgt(x, z - HOTEL[2] - 8) : D0 + hgt(x, z));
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

// ---------------- the jack crews ----------------
/** how far behind the bar end the jack man's hips are (m) */
const REACH = 0.42;
type CrewOpt = { expr?: (i: number) => Expr | undefined; only?: (i: number) => boolean; face?: boolean };
/** the men at the front jacks of a rig: each stands behind his bar end, leaning into it, both hands ON the bar (bodySide
 *  push mode with the hand target = the bar end projected into his card), turning with the shared stroke */
const jackCrew = (out: Stage, cam: CamInfo, t: number, o: V3, xs: number[], jz: number, stroke: number, k0: number,
  opt: CrewOpt = {}) => {
  for (let i = 0; i < xs.length; i++) {
    if (opt.only && !opt.only(i)) continue;
    const w = CREW[(k0 + i) % CREW.length];
    const E = barEnd(o, xs[i], jz, i, stroke), a = barYaw(i, stroke), sd = barSide(i);
    const fx = sd * Math.cos(a), fz = -sd * Math.sin(a);
    // slide the man along the card normal so his card plane passes through the bar end: the hand then lands on the bar
    // in any view (a card behind the bar end met it at the chin/neck after perspective)
    const nx = cam.right.z, nz = -cam.right.x, d0 = -(fx * REACH * nx + fz * REACH * nz);
    const px = E[0] - fx * REACH + nx * d0, pz = E[2] - fz * REACH + nz * d0, gy = gyAt(px, pz);
    const fr = (E[0] - px) * cam.right.x + (E[2] - pz) * cam.right.z;
    const hand: [number, number] = [q(300 + Math.max(0.16, Math.abs(fr)) / SU, 0.25), q(975 - (E[1] - gy) / SU, 0.25)];
    const expr: Expr = opt.expr?.(i) ?? (stroke > 0.05 ? (i % 3 ? "pained" : "stern") : i % 4 === 0 ? "smile_closed" : "neutral");
    // face: the hotel crew is seen from the street side, where the plain push facing put the bar end at his back
    profile(out, cam, w, [px, gy, pz], opt.face ? -fx : fx, opt.face ? -fz : fz, { mode: "push", pose: 1, expr, blink: lidAt(t, w.i), hand });
  }
};
const rowCrew = (out: Stage, cam: CamInfo, t: number, stroke: number, opt: CrewOpt = {}) =>
  jackCrew(out, cam, t, [0, D0, 0], JACKS_X, JACK_Z, stroke, 0, opt);
const hotelCrew = (out: Stage, cam: CamInfo, t: number, stroke: number, opt: CrewOpt = {}) =>
  jackCrew(out, cam, t, HOTEL, HJACKS_X, HJACK_Z, stroke, 7, { face: true, ...opt });
/** the inner jacks under the row that the low shot 6b looks along: the ten nearest its view line */
const INNER: V3[] = (() => {
  const cx = JACKS_X[9] + 3.0, cz = -3.3, lx = JACKS_X[9] - 0.6, lz = -10.5, dx = lx - cx, dz = lz - cz, dl = Math.hypot(dx, dz);
  const all: V3[] = [];
  JACKS_X.filter((_, i) => i % 2 === 0).forEach((x) => [ROW_Z - 2.4, ROW_Z - 5.6, ROW_Z - 9.0].forEach((z) => all.push([x + 1.2, D0 + 1.06, z])));
  const ang = (p: V3) => { const vx = p[0] - cx, vz = p[2] - cz; return Math.acos((vx * dx + vz * dz) / (Math.hypot(vx, vz) * dl)); };
  return all.filter((p) => ang(p) < 0.42).sort((a, b) => Math.hypot(a[0] - cx, a[2] - cz) - Math.hypot(b[0] - cx, b[2] - cz)).slice(0, 10);
})();
/** watchers on the plank walk across the street from the row */
const watchers = (out: Stage, cam: CamInfo, t: number, f: number, n: number, cheer = false) => {
  for (let k = 0; k < n; k++) {
    const w = FOLK[k % FOLK.length], x = -13 + k * (27 / Math.max(1, n - 1)) + 0.8 * (hh(k, 2) - 0.5), z = 6.7 + 0.8 * hh(k, 5);
    if (cam.pos.distanceTo(tmp.set(x, D0 + 1.2, z)) < 7) continue;
    const ex: Expr = cheer ? (k % 3 ? "grin" : "smile") : k % 4 === 0 ? "smile" : k % 4 === 1 ? "neutral" : "smile_closed";
    man(out, cam, w, [x, D0 + 0.26, z], t, ex, { look: x > 0 ? -1 : 1, wave: cheer && k % 3 !== 2 ? cheerWave(t, k, true) : undefined });
  }
  void f;
};
/** a shovel held at the hand (canvas units, unmirrored side view): shaft down and forward, blade at the dirt */
const shovel = (hand: [number, number]) => (p: Pen) => {
  const [hx, hy] = hand, bx = hx + 150, by = 950;
  p.line([[hx - 36, hy - 34], [bx, by - 40]], "#8a5a34", 10);
  p.poly([[bx - 26, by - 52], [bx + 30, by - 40], [bx + 26, by + 16], [bx - 30, by + 6]], "#8d949c", 6);
  p.dot(hx, hy, 13);
};
/** a digger shovelling toward the middle of the street (z = 0), the dig bobbing his hands */
const digger = (out: Stage, cam: CamInfo, w: Who, x: number, z: number, t: number, k: number, fill = 0) => {
  const fz = -Math.sign(z), gy = Math.max(gyAt(x, z), D0 + fill - 0.02), fr = fz * cam.right.z;
  const bob = Math.sin(t * 4.2 + k * 1.9);
  const hand: [number, number] = [q(300 + (0.38 * Math.abs(fr) + 0.12) / SU, 0.25), q(975 - (0.9 + 0.12 * bob) / SU, 0.25)];
  profile(out, cam, w, [x, gy, z], 0, fz, { mode: "push", pose: 1, expr: k % 3 ? "stern" : "neutral", blink: lidAt(t, w.i), hand }, shovel(hand));
  // a toss of dirt at the top of every dig
  const u = q(((t * 4.2 + k * 1.9) / (Math.PI * 2) + 0.75) % 1, 15);
  if (u < 0.6) fxAt(out, `puffD${u}`, 300, 300, (p) => fxPuff(p, u / 0.6, "150,112,78"), [x + 0.1 * u, gy + 0.5 + 0.6 * u, z + fz * (0.9 + 0.6 * u)], 0.5 + 0.4 * u, 0.5 + 0.4 * u, { soft: true });
};

// ---------------- crowd by shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = F_(t), P = propPose(id, f);
  LNAME = s.light;
  findSun(cam, SUN);
  switch (s.crowd) {
    case "hook": {
      if (f < W.with - 3) {
        rowCrew(out, cam, t, P.stroke);
        watchers(out, cam, t, f, 9);
        for (let k = 0; k < 3; k++) walker(out, cam, GENTS[k], [-6 + 9 * k - 1.1 * t * (k % 2 ? 1 : -1), gyAt(0, 2.5), 2.2 + 1.3 * k], k % 2 ? -1 : 1, 0, 1.1, t);
      } else {
        rowCrew(out, cam, t, P.stroke, { only: (i) => i >= 6 && i <= 11 });
        // a customer coming down the stairs from the open shop with his parcel; the shopkeeper waving him off
        const n = Math.max(1, Math.round(P.row / 0.2)), rise = P.row / n, sN = Math.min(n - 0.6, 0.4 + (f - (W.with - 3)) / 7);
        const cz = ROW_Z + 0.05 + 0.3 * sN + 0.15, cy = D0 + P.row - sN * rise;
        const cph = q((sN / 2) % 1, 24);
        add(out, cam, CUSTOMER, [DOOR_X + 0.15, cy, cz], { mode: "stroll", phase: cph, expr: "smile_closed", blink: lidAt(t, CUSTOMER.i), look: 1 });
        fxAt(out, "bag", 300, 260, (p) => fxBag(p), off(cam, [DOOR_X + 0.15, cy, cz], 0.3, 0.72, 0.2), 0.34, 0.3);
        man(out, cam, SHOPKEEPER, [DOOR_X - 0.2, D0 + P.row, ROW_Z + 0.12], t, f >= W.open - 2 ? "grin" : "smile", { wave: q(0.55 + 0.35 * Math.sin(t * 8), 20), look: 1 }, [W.open]);
      }
      break;
    }
    case "swamp": {
      rowCrew(out, cam, t, 0);
      for (let k = 0; k < 10; k++) { const x0 = -70 + 17 * k, dir = k % 2 ? -1 : 1; walker(out, cam, GENTS[k % 10], [x0 + dir * 1.2 * t, gyAt(x0, 0), (k % 2 ? -3 : 3) + 0.8 * hh(k)], dir, 0, 1.2, t); }
      for (let k = 0; k < 6; k++) man(out, cam, FOLK[k + 6], [-40 + 26 * k, D0 + 0.26, k % 2 ? 7 : -7], t, "neutral");
      break;
    }
    case "mud": {
      if (f < W.streets - 3) {
        // the shore: townsfolk at the water's edge, a pig wallowing in a puddle by the lens
        for (let k = 0; k < 4; k++) man(out, cam, FOLK[k], [SHORE_X - 10 - 3.2 * k, gyAt(SHORE_X - 10 - 3.2 * k, -2 + 1.6 * k), -2 + 1.6 * k], t, k % 2 ? "neutral" : "smile_closed", { look: 1 });
      } else {
        // the cart stuck in the mud: the carter shoving the tailboard, sunk to the boot tops
        const c = Math.cos(0.25), sn = Math.sin(0.25), lx = 1.62;
        const bx = CART[0] + lx * c, bz = CART[2] - lx * sn, fx = -c, fz = sn, fr = fx * cam.right.x + fz * cam.right.z;
        const strain = f >= W.mud - 2;
        const hand: [number, number] = [q(300 + (0.42 * Math.abs(fr)) / SU, 0.25), q(975 - (0.82 + 0.14) / SU, 0.25)];
        profile(out, cam, MUDMAN, [bx, D0 - 0.14, bz], fx, fz, { mode: "push", pose: 1, expr: strain ? "pained" : "stern", blink: lidAt(t, MUDMAN.i, [W.mud / FPS]), hand });
        if (f >= W.mud - 2 && f < W.mud + 14) { const u = q((f - W.mud + 2) / 16, 16); fxAt(out, `splat${u}`, 400, 300, (p) => fxSplat(p, u), [CART[0] + 0.5, D0 + 0.4, CART[2] + 0.95], 1.1, 0.82); }
        man(out, cam, FOLK[5], [CART[0] - 3.4, D0 + 0.26, 6.9], t, f >= W.mud - 2 ? "grin" : "smile_closed", { look: 1 }, [W.mud]);
        const ph = q(t % 4, 30);
        fxAt(out, `pig${ph}`, 500, 360, (p) => fxPig(p, ph), [CART[0] - 2.6, D0 + 0.3, CART[2] - 1.6], 1.1, 0.8);
      }
      break;
    }
    case "sewer": {
      const xs = [-79.5, -83, -86.5, -90.5, -95, -99.5, -104];
      xs.forEach((x, k) => digger(out, cam, CREW[k + 3], x, k % 2 ? -3.4 : 3.4, t, k, P.fill));
      if (f < W.buries - 3) man(out, cam, FOREMAN, [-88.5, gyAt(-88.5, 7.3), 7.3], t, f >= W.pipes - 2 ? "smile" : "stern", { look: -1, wave: f >= W.pipes - 2 && f < W.pipes + 30 ? 0.6 : undefined }, [W.pipes]);
      if (f >= W.dirt - 3 && f < W.dirt + 20) for (let k = 0; k < 3; k++) { const u = q(clamp01((f - W.dirt + 3 - 2 * k) / 18), 18); if (u > 0 && u < 1) fxAt(out, `puffD${u}`, 300, 300, (p) => fxPuff(p, u, "150,112,78"), [-88.8 + 0.9 * k, D0 + P.fill + 0.2, 1.4 - 0.8 * k], 1.4, 1.4, { soft: true }); }
      break;
    }
    case "doors": {
      if (f < W.lifts - 3) {
        // the new street level: a front door now below it; its owner peering up, a passer-by looking down
        const rx = SUNK_HOUSE_X + 0.1;
        man(out, cam, RESIDENT, [rx, D0, -7.6], t, f >= W.doors - 2 ? "shock" : "nervous", { look: 1 }, [W.doors]);
        if (f >= W.doors - 2) bang(out, f, W.doors - 2, off(cam, [rx, D0, -7.6], 0.4, 2.15, 0.2), 0.42, true);
        man(out, cam, GENTS[2], [SUNK_HOUSE_X - 1.6, D0 + FILL_H, -5.5], t, f >= W.higher - 2 ? "grin" : "smile", { look: -1 }, [W.higher]);
        walker(out, cam, GENTS[5], [SUNK_HOUSE_X + 6 - 1.0 * (t - 16.3), D0 + FILL_H, -2.6], -1, 0, 1.0, t);
      } else {
        rowCrew(out, cam, t, 0, { expr: (i) => (i % 3 === 0 ? "smile_closed" : undefined) });
        watchers(out, cam, t, f, 7);
      }
      break;
    }
    case "lakest": {
      if (f < W.ten - 3) rowCrew(out, cam, t, 0, { expr: (i) => (i % 5 === 1 ? "smile" : undefined) });
      else {
        rowCrew(out, cam, t, 0, { only: (i) => i >= 7 && i <= 12, expr: (i) => (i === 9 ? (f >= W.each - 2 ? "smile" : "stern") : undefined) });
        // men crouched by the inner jacks under the block; at "ten jacks" ten of them light up one by one
        INNER.forEach((j, k) => {
          const w = CREW[(k + 9) % CREW.length];
          add(out, cam, w, [j[0] + 0.45, D0, j[2] + 0.2], { mode: "sit", expr: k % 3 ? "neutral" : "stern", blink: lidAt(t, w.i), look: -1 }, { near: 2.2 });
          const f0 = W.ten - 2 + 2 * k, u = (f - f0) / 14;
          if (u >= 0 && u < 1) { const pop = q(Math.sin(Math.PI * u), 12); fxAt(out, `spk${pop}`, 200, 200, (p) => sparkle(p, 100, 100, 70 * pop + 2, "#fff3b0"), [j[0], j[1] + 0.25, j[2] + 0.3], 0.45); }
        });
      }
      break;
    }
    case "signal": {
      if (f < W.everyone - 3) {
        const wh = f >= W.signal - 3;
        man(out, cam, FOREMAN, [-4.5, gyAt(-4.5, -4.6), -4.6], t, wh ? "whistle" : "stern", { look: 1, wave: wh ? 0.85 : undefined }, [W.signal]);
        if (wh) { const u = q(((f - W.signal + 3) / 14) % 1, 14); fxAt(out, `blast${u}`, 400, 300, (p) => fxBlast(p, u), off(cam, [-4.5, D0, -4.6], 0.42, 1.68, 0.2), 0.62, 0.46); }
        rowCrew(out, cam, t, 0, { only: (i) => i >= 4 && i <= 10, expr: () => "neutral" });
      } else {
        rowCrew(out, cam, t, P.stroke);
        for (const t0 of TURNS) {
          const u = (f - t0 - 6) / 14;
          if (u >= 0 && u < 1) for (let i = 8; i < JACKS_X.length; i += 2) { const uu = q(u, 14); fxAt(out, `puffD${uu}`, 300, 300, (p) => fxPuff(p, uu, "190,160,120"), [JACKS_X[i], D0 + 0.25, JACK_Z + 0.4], 0.7, 0.7, { soft: true }); }
        }
      }
      break;
    }
    case "rises": {
      if (f < W.shopkeepers - 3) {
        rowCrew(out, cam, t, P.stroke);
        watchers(out, cam, t, f, 10, f >= W.rises - 2);
      } else {
        // the shopkeeper never stops selling: parcel over, coins back, the shop floor still rising under them
        const top = D0 + P.row, sell = f >= W.selling - 2;
        man(out, cam, SHOPKEEPER, [DOOR_X + 0.32, top, ROW_Z + 0.14], t, f >= W.never - 2 ? "grin" : "smile", { look: -1, wave: sell ? 0.3 : undefined }, [W.never, W.selling]);
        const n = Math.max(1, Math.round(P.row / 0.2)), rise = P.row / n;
        profile(out, cam, BUYER, [DOOR_X - 0.42, top - rise, ROW_Z + 0.4], 1, 0, { mode: "stand", expr: sell ? "smile" : "smile_closed", blink: lidAt(t, BUYER.i) });
        fxAt(out, "bag", 300, 260, (p) => fxBag(p), off(cam, [DOOR_X - 0.05, top, ROW_Z + 0.3], 0, 0.95, 0.25), 0.32, 0.28);
        if (sell) { const u = q(clamp01((f - W.selling + 2) / 16), 16); if (u < 1) fxAt(out, `coins${u}`, 400, 400, (p) => fxCoins(p, u), off(cam, [DOOR_X - 0.05, top, ROW_Z + 0.3], 0, 1.25, 0.3), 0.5); }
        rowCrew(out, cam, t, P.stroke, { only: (i) => i >= 8 && i <= 10 });
      }
      break;
    }
    case "hotel": {
      hotelCrew(out, cam, t, 0, { expr: (i) => (i % 4 === 1 ? "smile" : undefined) });
      if (f < W.signs - 3) {
        for (let k = 0; k < 5; k++) { const x0 = -18 + 9 * k, dir = k % 2 ? -1 : 1; walker(out, cam, GENTS[k + 3], HT_([x0 + dir * 1.1 * (t - 32), 0, 11 + 1.4 * (k % 3)]), dir, 0, 1.1, t, "smile_closed"); }
        for (let k = 0; k < 3; k++) man(out, cam, FOLK[k + 9], HT_([-9 + 9 * k, 0.26, 15]), t, "smile_closed", { look: k ? -1 : 1 });
      } else {
        // the manager signs, the foreman beams
        const sg = q(smooth01((f - (W.signs - 2)) / 16), 16);
        man(out, cam, MANAGER, HT_([0.55, 0, 5.5]), t, f >= W.next - 2 ? "grin" : "smile_closed", { look: 1 }, [W.next]);
        man(out, cam, FOREMAN, HT_([1.75, 0, 5.25]), t, f >= W.signs - 2 ? "grin" : "smile", { look: -1, wave: f >= W.next - 2 ? 0.7 : undefined }, [W.signs]);
        fxAt(out, `contract${sg}`, 360, 420, (p) => fxContract(p, sg), off(cam, HT_([1.3, 0, 5.45]), 0, 1.18, 0.3), 0.42, 0.49);
      }
      break;
    }
    case "hotellift": {
      const h = P.hotel, bal = D0 + h + 4.36;
      const guest = (k: number, x: number, z: number, ex: Expr, cup: boolean) => {
        const at: V3 = [HOTEL[0] + x, bal, HOTEL[2] + z];
        man(out, cam, GUESTS[k], at, t, ex, { look: x > 0 ? -1 : 1 }, [], 2.2);
        if (cup) { const ph = q(t % 3, 20); fxAt(out, `cup${ph}`, 240, 260, (p) => fxCup(p, ph), off(cam, at, 0.27, 1.12, 0.18), 0.2, 0.22); }
      };
      if (f < W.so3 - 3) {
        hotelCrew(out, cam, t, P.stroke);
        for (let k = 0; k < 4; k++) man(out, cam, FOLK[k + 2], HT_([-11 + 6.5 * k, 0.26, 15.2]), t, f >= W.stays - 2 ? "shock" : "neutral", { look: 1 }, [W.stays]);
        guest(0, -2.4, 1.7, "smile_closed", true); guest(1, -0.6, 1.5, "smile", true); guest(2, 1.6, 1.8, "smile_closed", false); guest(3, 3.2, 1.6, "neutral", true);
      } else if (f < W.guests - 3) {
        hotelCrew(out, cam, t, P.stroke, { expr: (i) => (P.stroke > 0.05 ? (i % 2 ? "pained" : "stern") : f >= W.lift - 2 && i % 3 === 0 ? "smile_closed" : undefined) });
        if (f >= W.feet3 - 2) for (const x of [5.9, 8.1]) { const u = (f - W.feet3 + 2) / 16; if (u < 1) { const uu = q(u, 16); fxAt(out, `puffD${uu}`, 300, 300, (p) => fxPuff(p, uu, "190,160,120"), HT_([x, 0.2, 1.6]), 0.8, 0.8, { soft: true }); } }
      } else {
        // the balcony: tea as usual while the whole front rises past the lens
        guest(0, -1.5, 1.6, "smile_closed", true); guest(1, 0.2, 1.4, f >= W.all - 2 ? "smile" : "smile_closed", true);
        guest(4, 1.9, 1.7, "smile_closed", false); guest(3, 3.4, 1.3, "neutral", true);
        if (f >= W.all - 2) { const ph = q(t % 3, 20); fxAt(out, `paper`, 420, 300, (p) => fxPaper(p), off(cam, [HOTEL[0] + 1.9, bal, HOTEL[2] + 1.7], 0, 1.35, 0.25), 0.5, 0.36); void ph; }
      }
      break;
    }
    case "screwcard": {
      const wrap = q(smooth01((f - (W.wrapped - 6)) / (W.pole - W.wrapped + 12)), 30), ph = q(t % 20, 30);
      card(out, `screw${wrap}|${ph}`, (p) => fxScrewCard(p, wrap, ph), f, 1216);
      break;
    }
    case "rampcard": {
      const prog = q(smooth01((f - (W.gentle - 4)) / (W.high - W.gentle)), 30), lev = q(smooth01((f - (W.end - 4)) / 12), 12), ph = q(t % 20, 30);
      card(out, `ramp${prog}|${lev}|${ph}`, (p) => fxRampCard(p, prog, lev, ph), f, 1288);
      break;
    }
    case "oneman": {
      rowCrew(out, cam, t, P.stroke, {
        only: (i) => i >= 6 && i <= 11,
        expr: (i) => (i !== 8 ? undefined : f >= W.dozen - 2 ? "grin" : f >= W.one - 2 ? "smile" : P.stroke > 0.05 ? "pained" : "stern"),
      });
      if (f >= W.like - 2) {
        const pop = q(easeO((f - (W.like - 2)) / 8), 20), n = Math.min(12, Math.max(1, Math.floor((f - W.like + 2) * 1.5))), ph = q(t % 4, 15);
        fxAt(out, `dozen${pop}|${n}|${ph}`, 600, 600, (p) => fxDozen(p, pop, n, ph), lensAt(cam, 3.2, 0.28, 0.9), 0.85);
      }
      break;
    }
    case "lobby": {
      // breakfast as usual: three guests seated beyond the tables, a waiter, the street sliding down the window
      const seat = (tx: number, tz: number, k: number): V3 => { const a = k * 2.1 + tx; return RM_([tx + Math.cos(a) * 0.9, 0.22, tz + Math.sin(a) * 0.9]); };
      const notice = f >= W.notice - 2;
      const a = RM_([-0.4, 0.22, 1.0]), b = seat(-1.5, 0.4, 2), c = RM_([0.95, 0.22, 1.3]);
      add(out, cam, GUESTS[0], a, { mode: "sit", expr: "smile_closed", blink: lidAt(t, GUESTS[0].i), look: 1 }, { near: 2.0, noBlob: true });
      add(out, cam, GUESTS[3], b, { mode: "sit", expr: notice ? "smile" : "neutral", blink: lidAt(t, GUESTS[3].i, [W.notice / FPS]), look: 1 }, { near: 2.0, noBlob: true });
      add(out, cam, GUESTS[1], c, { mode: "sit", expr: "smile_closed", blink: lidAt(t, GUESTS[1].i), look: -1 }, { near: 2.0, noBlob: true });
      fxAt(out, "paper", 420, 300, (p) => fxPaper(p), off(cam, c, 0, 0.95, 0.35), 0.62, 0.44);
      const ph = q(t % 3, 20);
      fxAt(out, `cup${ph}`, 240, 260, (p) => fxCup(p, ph), off(cam, a, 0.24, 0.86, 0.3), 0.18, 0.2);
      man(out, cam, WAITER, RM_([0.3, 0, 2.15]), t, "smile_closed", { look: -1 }, [], 2.0);
      break;
    }
    case "steps": {
      hotelCrew(out, cam, t, 0, { expr: () => "neutral", only: (i) => f < W.checked - 3 || Math.abs(HJACKS_X[i] + 10.7) > 2.5 });
      if (f < W.checked - 3) {
        // every morning he comes down the front steps; every morning there are more of them
        const k = f < W.getting - 3 ? 0 : f < W.morning - 3 ? 1 : 2, f0 = [1558, W.getting - 3, W.morning - 3][k];
        const h = P.hotel, n = P.steps, rise = h / n, sN = Math.min(n - 0.6, 0.5 + (f - f0) / 8);
        const at = HT_([0.55, h - sN * rise, 2.75 + 0.3 * sN + 0.15]);
        const ex: Expr = k === 0 ? (f >= W.spotted - 2 ? "smile" : "smile_closed") : k === 1 ? "nervous" : "dazed";
        add(out, cam, SPOTTER, at, { mode: "stroll", phase: q((sN / 2) % 1, 24), expr: ex, blink: lidAt(t, SPOTTER.i, [W.spotted / FPS, f0 / FPS]), look: -1 });
        if (k === 1) bang(out, f, W.steeper - 2, off(cam, at, 0.45, 2.2, 0.15), 0.42, true);
        if (k === 2) bang(out, f, W.morning + 4, off(cam, at, 0.45, 2.2, 0.15), 0.42, true);
      } else {
        // checkout: the street is far below the windows now
        const at = HT_([-10.7, 0, 3.4]), hd = f >= W.head - 2;
        man(out, cam, SPOTTER, [at[0], gyAt(at[0], at[2]), at[2]], t, hd ? "shock" : f >= W.windows - 2 ? "nervous" : "smile_closed", { look: 1, headTilt: hd ? -0.1 : 0 }, [W.windows, W.head]);
        fxAt(out, "bag", 300, 260, (p) => fxBag(p), off(cam, at, -0.36, 0.38, 0.22), 0.36, 0.31);
        if (hd) bang(out, f, W.head - 2, off(cam, at, 0.5, 2.3, 0.15), 0.5);
      }
      break;
    }
    case "pullman": {
      hotelCrew(out, cam, t, P.stroke);
      const at = HT_([6.05, 0, 6.05]);
      man(out, cam, PULLMAN, [at[0], gyAt(at[0], at[2]), at[2]], t, f >= W.pullman - 2 ? "grin" : f >= W.george - 2 ? "smile" : "smile_closed", { look: -1, headTilt: f >= W.pullman - 2 ? 0.08 : 0 }, [W.george, W.pullman]);
      fxAt(out, "plans", 420, 300, (p) => fxPlans(p), off(cam, at, 0.5, 1.12, 0.3), 0.58, 0.41);
      man(out, cam, FOREMAN, HT_([3.9, 0, 4.8]), t, "smile", { look: 1 });
      break;
    }
    case "train": {
      // golden: sleeping faces at the berth windows; Pullman on the platform; coins, then the moon over the lake
      for (let i = 0; i < 12; i++) {
        const ph = q(t % 8, 15), x = -10 + (20 * (110 + 166 * i)) / 2048;
        fxAt(out, `sleep${i % 6}|${ph}`, 300, 300, (p) => fxSleeper(p, ph, i % 6), RL_([x, 2.43, 1.53]), 0.72);
      }
      if (f >= W.he - 3) man(out, cam, CONDUCTOR, RL_([-4.4, 0.6, 3.0]), t, "smile_closed", { look: -1 });
      const at = RL_([-11.15, 0.6, 3.75]);
      man(out, cam, PULLMAN, at, t, f >= W.rich - 2 ? "grin" : f >= W.practice - 2 ? "smile" : "smile_closed", { look: 1, headTilt: f >= W.rich - 2 ? 0.08 : 0 }, [W.practice, W.rich]);
      if (f >= W.rich - 2) { const u = q(clamp01((f - W.rich + 2) / 18), 18); if (u < 1) fxAt(out, `coins${u}`, 400, 400, (p) => fxCoins(p, u), off(cam, at, 0.1, 2.25, 0.2), 0.7); }
      if (f >= W.sleep - 3) { const pop = q(easeO((f - W.sleep + 3) / 10), 20); fxAt(out, `moon${pop}`, 200, 200, (p) => fxMoon(p), RL_([1.5, 6.8, -4]), 1.2 * pop + 0.01); }
      break;
    }
  }
  return out;
};
export { FPS };
void smooth01; void after; void burst; void ROW_X0;
