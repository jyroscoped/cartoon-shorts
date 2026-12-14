// Timeline of "Goodyear's Bad Years" (1839: in his Woburn kitchen Charles Goodyear's rubber, mixed with sulfur, touches
// a hot stove and chars like leather instead of melting; the craze for rubber raincoats and boots that melted in summer
// and cracked in winter; years of failed mixtures, his family's things sold, prison for debt; the stove; the explainer
// cards (tangled spaghetti, strings sliding, sulfur bridges, springing back); every car tyre on the road; the tyre
// company named after him): shots timed to the voice words (voice/rubber/words.json, frames = s x 30), the stove,
// the lump and the cars posed per frame, and the camera grammar of the earlier shorts.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 1935;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/rubber/words.json) ----------------
export const W = {
  y1839: 2, penniless: 42, inventor: 56, rubber: 79, close: 95, hot: 108, stove: 116, changed: 142, world: 155,
  back: 167, craze: 193, raincoats: 214, boots: 229, even: 240, life: 249, jackets: 256,
  summer: 280, melted: 303, smelly: 317, sticky: 328, goo: 338, winter: 356, hard: 381, rock: 393, cracked: 406,
  charles: 423, goodyear: 433, sure: 449, fix: 461, mixed: 479, anything: 501, find: 516, magnesia: 535, lime: 548, acid: 560,
  nothing: 578, worked: 587, failure: 613, cost: 625, money: 637, sold: 652, familys: 665, things: 680, even2: 703, prison: 716, debts: 734,
  people: 751, thought: 759, lost: 773, mind: 787, then2: 804, day: 814, lump: 829, sulfur: 858, touched: 870, hot2: 878, stove2: 885,
  should: 904, melted2: 911, didnt: 934, charred: 949, leather: 962, stayed: 973, bendy: 982,
  luckily: 1000, realised: 1021, heat: 1040, missing: 1057, ingredient: 1067, unluckily: 1087, took: 1109, years: 1117, every2: 1149, time: 1156,
  you: 1171, see: 1173, long: 1204, tangled: 1216, strings: 1228, molecules: 1241, bowl: 1274, cooked: 1287, spaghetti: 1295,
  warm: 1320, slide: 1344, past: 1355, melting: 1393, heat2: 1411, sulfur2: 1420, ties: 1462, together: 1486, tiny: 1499, bridges: 1509,
  now: 1529, stretch: 1541, always: 1562, spring: 1572, back2: 1582, vulcanised: 1601, car: 1656, tyre: 1665, road: 1682,
  today: 1699, biggest: 1723, tyre2: 1734, companies: 1742, called: 1773, goodyear3: 1782, nothing2: 1804, do: 1815, named: 1844,
  after: 1853, him3: 1861, long2: 1874, gone: 1895,
};

// ---------------- places ----------------
/** a Woburn street (sets.ts buildStreet: fronts face +z at z = 0, the door at x = 0) */
export const HOME: V3 = [0, D0, 0];
/** a modern road and the tyre shop (sets.ts buildRoad: the shop front at z = -2 facing +z, the road along x) */
export const GARDEN: V3 = [1400, D0, 0];
/** Goodyear's kitchen (STUDY) and the debtors' cell (HALL), one room plan each */
export const STUDY: V3 = [-900, D0, -700];
export const HALL: V3 = [-900, D0, 0];
export const ROOM_H = 3.6;
/** the kitchen stove (in front of the window), its hot top plate height, Goodyear's marks at the stove and the bench */
export const STOVE: V3 = [2.45, 0, -1.35], STOVE_H = 0.82;
export const GY: V3 = [1.5, 0, -0.75], GB: V3 = [-1.3, 0, -1.7];
/** the giant display tyre outside the shop */
export const BIGTYRE: V3 = [2.6, 0, -0.6];
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];

// ---------------- the posed props ----------------
/** place: kitchen or null; lump on the stove 0 = hidden, char 0..1 (pale tan -> black), smoke 0..1; cars: road on */
export type Poses = { place: V3 | null; lump: boolean; char: number; smoke: number; cars: boolean };
const NOP: Poses = { place: null, lump: false, char: 0, smoke: 0, cars: false };
const ramp = (f: number, f0: number, d = 8) => smooth((f - f0) / d);
export const posesAt = (id: number, f: number): Poses => {
  switch (id) {
    case 1: return { ...NOP, place: STUDY, lump: f >= W.stove - 8, char: 0.6 * ramp(f, W.stove, 30), smoke: ramp(f, W.stove - 2, 6) };
    case 5: case 6: case 7: case 14: case 15: return { ...NOP, place: STUDY };
    case 11: return { ...NOP, place: STUDY, lump: f >= W.touched - 4, smoke: ramp(f, W.touched - 1, 6) };
    case 12: return { ...NOP, place: STUDY, lump: true, char: 0.5 * ramp(f, 900, 30), smoke: 1 };
    case 13: return { ...NOP, place: STUDY, lump: f < W.stayed - 6, char: 0.5 + 0.5 * ramp(f, 932, 12), smoke: 1 - ramp(f, W.stayed - 6, 10) };
    case 20: return { ...NOP, cars: true };
    default: return NOP;
  }
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "craze" | "summer" | "winter" | "sure" | "jars" | "nothing" | "sold" | "prison" | "mind" | "stove"
  | "melt" | "bendy" | "luckily" | "unluckily" | "spagcard" | "slidecard" | "bridgecard" | "springcard" | "road" | "shop" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 166, light: "lamp", crowd: "hook" },
  { id: 2, a: 166, b: 270, light: "day", crowd: "craze", sunAz: 150 },
  { id: 3, a: 270, b: 350, light: "day", crowd: "summer", sunAz: 160, sunEl: 62 },
  { id: 4, a: 350, b: 420, light: "day", crowd: "winter", snow: 1 },
  { id: 5, a: 420, b: 530, light: "lamp", crowd: "sure" },
  { id: 6, a: 530, b: 575, light: "lamp", crowd: "jars" },
  { id: 7, a: 575, b: 650, light: "lamp", crowd: "nothing" },
  { id: 8, a: 650, b: 700, light: "day", crowd: "sold", sunAz: 150 },
  { id: 9, a: 700, b: 750, light: "night", crowd: "prison" },
  { id: 10, a: 750, b: 804, light: "day", crowd: "mind", sunAz: 150 },
  { id: 11, a: 804, b: 900, light: "lamp", crowd: "stove" },
  { id: 12, a: 900, b: 932, light: "lamp", crowd: "melt" },
  { id: 13, a: 932, b: 1000, light: "lamp", crowd: "bendy" },
  { id: 14, a: 1000, b: 1087, light: "lamp", crowd: "luckily" },
  { id: 15, a: 1087, b: 1171, light: "lamp", crowd: "unluckily" },
  { id: 16, a: 1171, b: 1314, light: "day", crowd: "spagcard" },
  { id: 17, a: 1314, b: 1405, light: "day", crowd: "slidecard" },
  { id: 18, a: 1405, b: 1525, light: "day", crowd: "bridgecard" },
  { id: 19, a: 1525, b: 1596, light: "day", crowd: "springcard" },
  { id: 20, a: 1596, b: 1699, light: "day", crowd: "road", sunAz: 160, sunEl: 58 },
  { id: 21, a: 1699, b: 1798, light: "day", crowd: "shop", sunAz: 160, sunEl: 58 },
  { id: 22, a: 1798, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 4: 10, 5: 12, 8: 10, 9: 10, 10: 10, 11: 12, 16: 10, 17: 8, 18: 8, 19: 8, 20: 12, 21: 10, 22: 12 };
export const FLASH_AT = 166;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the posed props ----------------
export type PropPose = { t: number; id: number; f: number } & Poses;
export const propPose = (id: number, f: number): PropPose => ({ t: f / FPS, id, f, ...posesAt(id, f) });
/** no aurora in this short (world.ts reads it for the sky shader) */
export const aurAt = (_id: number, _f: number) => 0;

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const runK = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** a camera that creeps in from f0: position, target, field of view, roll */
const cam = (f0: number, pos: V3, look: V3, fov: number, roll = 0, rate = 0.0026, punch = 0.006) =>
  (f: number) => dolly(pos, look, pushK(f, f0, rate, punch), { fov, roll });
const SC = (f0: number) => (f: number) => dolly(CARD_CAM, CARD_AT, pushK(f, f0, 0.0016), { fov: 40 });
/** a slow crane between two positions and two targets */
const crane = (f0: number, p0: V3, p1: V3, l0: V3, l1: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur);
  return { pos: [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u] as V3, look: [l0[0] + (l1[0] - l0[0]) * u, l0[1] + (l1[1] - l0[1]) * u, l0[2] + (l1[2] - l0[2]) * u] as V3, fov, roll };
};
const R = (o: V3) => (d: V3): V3 => add3(o, d);
export const Lb = R(STUDY), Of = R(HALL), Hm = R(HOME), Gd = R(GARDEN);
const K = (d: V3): V3 => d;
/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: lamplit kitchen, Goodyear by the stove, the lump on the hot plate
  1: [{ f: 0, s: cam(0, Lb([0.9, 1.45, 3.0]), Lb([1.95, 1.0, -1.1]), 46, -0.03, 0.0018, 0.005) }],
  // 2 the craze: a crane down into the street, folk in raincoats and boots
  2: [{ f: 162, s: crane(162, Hm([6, 3.6, 13.5]), Hm([4.2, 1.9, 10.2]), Hm([0, 2.6, 2]), Hm([0.4, 1.6, 3.2]), 48, 40, 0.02) }],
  // 3 summer: a man's boots melting on the street
  3: [{ f: 270, s: cam(270, Hm([1.7, 1.35, 7.4]), Hm([0.6, 1.05, 3.6]), 44, -0.03, 0.0022, 0.006) }],
  // 4 winter: the same street in snow, a man frozen stiff in his raincoat
  4: [{ f: 346, s: cam(346, Hm([-1.4, 1.6, 7.8]), Hm([-2.2, 1.35, 3.6]), 44, 0.03, 0.0022, 0.006) }],
  // 5-7 the bench: Goodyear sure of himself, mixing, the jars, nothing works
  5: [{ f: 416, s: cam(416, Lb([-0.8, 1.55, 2.7]), Lb([-1.2, 1.2, -1.8]), 46, 0.03, 0.0018, 0.004) }],
  6: [{ f: 530, cut: true, s: cam(530, Lb([-1.15, 1.5, 1.4]), Lb([-1.3, 1.3, -1.9]), 44, -0.03, 0.0024, 0.006) }],
  7: [{ f: 575, cut: true, s: cam(575, Lb([-0.3, 1.5, 2.5]), Lb([-1.2, 1.15, -1.8]), 46, 0.03, 0.0018, 0.004) }],
  // 8 selling the family's things in the street
  8: [{ f: 646, s: cam(646, Hm([1.2, 1.6, 9.0]), Hm([-0.3, 1.3, 3.0]), 46, -0.03, 0.002, 0.005) }],
  // 9 the debtors' cell, through the bars
  9: [{ f: 696, s: cam(696, Of([0.15, 1.4, 3.4]), Of([0.0, 0.85, -1.2]), 42, 0.03, 0.0022, 0.005) }],
  // 10 people whisper in the street
  10: [{ f: 746, s: cam(746, Hm([4.5, 1.7, 9.5]), Hm([0.5, 1.6, 3]), 46, 0.03, 0.0016, 0.004) }],
  // 11 the kitchen wide, the lump touches the stove; 12 close on the hot plate; 13 charred and bendy
  11: [{ f: 800, s: cam(800, Lb([1.0, 1.45, 2.3]), Lb([2.15, 0.95, -1.2]), 44, -0.03, 0.0018, 0.004) }],
  12: [{ f: 900, cut: true, s: cam(900, Lb([2.3, 1.3, 0.55]), Lb([2.45, 0.86, -1.35]), 40, 0.03, 0.0034, 0.008) }],
  13: [{ f: 932, cut: true, s: cam(932, Lb([1.65, 1.5, 2.3]), Lb([1.75, 1.3, -0.9]), 44, -0.03, 0.002, 0.006) }],
  // 14 luckily: the idea; 15 unluckily: years at the bench
  14: [{ f: 1000, cut: true, s: cam(1000, Lb([1.35, 1.55, 2.4]), Lb([1.55, 1.42, -0.8]), 42, 0.03, 0.002, 0.006) }],
  15: [{ f: 1087, cut: true, s: cam(1087, Lb([-0.6, 1.6, 2.8]), Lb([-1.2, 1.2, -1.8]), 46, -0.03, 0.0018, 0.004) }],
  16: [{ f: 1167, s: SC(1167) }],
  17: [{ f: 1310, s: SC(1310) }],
  18: [{ f: 1401, s: SC(1401) }],
  19: [{ f: 1521, s: SC(1521) }],
  // 20 a modern road: cars rush past, low by the tyres
  20: [{ f: 1592, s: cam(1592, Gd([9, 0.7, 11.2]), Gd([-6, 0.8, 5.5]), 46, 0.03, 0.0012, 0.003) }],
  // 21 the tyre shop: a crane up to the giant tyre
  21: [{ f: 1695, s: crane(1695, Gd([7.5, 0.9, 12.5]), Gd([6.0, 2.2, 10.0]), Gd([3.4, 1.0, 0.5]), Gd([3.2, 1.8, 0]), 46, 100, -0.02) }],
  // 22 golden: Goodyear himself beside the giant tyre
  22: [{ f: 1794, s: cam(1794, Gd([5.6, 1.5, 9.0]), Gd([3.6, 1.45, 1.0]), 44, 0.03, 0.0016, 0.004) }],
};
void K;

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.stove), 0.3], [T(W.cracked), 0.3], [T(W.prison), 0.25], [T(W.touched), 0.3], [T(W.bendy), 0.25],
  [T(W.realised), 0.25], [T(W.road), 0.2], [T(W.goodyear3), 0.3]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = runK(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const Ln = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * Ln * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 9 }, { f: 166, cInf: 3 }, { f: 270, cInf: 8 }, { f: 346, cInf: 8 }, { f: 416, cInf: 9 }, { f: 530, cInf: 10 }, { f: 575, cInf: 9 },
  { f: 646, cInf: 6 }, { f: 696, cInf: 8 }, { f: 746, cInf: 5 }, { f: 800, cInf: 8 }, { f: 900, cInf: 11 }, { f: 932, cInf: 9 }, { f: 1000, cInf: 10 },
  { f: 1087, cInf: 9 }, { f: 1167, cInf: 10 }, { f: 1592, cInf: 5 }, { f: 1695, cInf: 4 }, { f: 1794, cInf: 8 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};

/** near framing objects (our own procedural props, sets.ts fgProp), visible while a <= f < b within one shot */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { a: 162, b: 270, kit: "crate", pos: Hm([4.6, 0, 6.6]), s: 0.75, yaw: 0.4 },
  { a: 646, b: 700, kit: "crate", pos: Hm([2.6, 0, 6.4]), s: 0.7, yaw: -0.3 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 2: [40, 400], 4: [8, 90], 20: [60, 500], 21: [60, 500] };
