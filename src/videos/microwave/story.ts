// Timeline of "A Pocketful of Radar" (Percy Spencer and the microwave oven, 1945): shots timed to the voice words
// (voice/microwave/words.json, frames = s x 30), the lab props posed per frame (the magnetron's glow, the factory's
// growing rows of tubes, the giant oven's steam and water pipes, the kitchen oven), and the camera grammar of the
// earlier shorts: smootherstep glides 18-40 f, every hold creeps in, big reframes are cuts, impacts are 7-frame kicks.
import type { LightName } from "./lights";
export const FPS = 30;
export const TOTAL = 1920;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/microwave/words.json) ----------------
export const W = {
  seven: 0, hundred: 6, and: 14, fifty: 17, pounds: 25, thats: 51, what: 56, the: 59, first: 61, microwave: 71, oven: 86, weighed: 91, and2: 106, it: 111, began: 113, with: 123, a: 126, melted: 128, candy: 138, bar: 146, its: 161, n1945: 167, in: 197, massachusetts: 202, percy: 226, spencer: 238, builds: 250, radar: 256, parts: 267, for: 273, the2: 279, war: 285, he: 295, never: 296, finished: 302, school: 309, he2: 326, taught: 329, himself: 334, physics: 342, from: 349, books: 353, his: 368, speciality: 370, magnetrons: 398, the3: 424, glowing: 427, tubes: 437, that: 448, make: 451, radars: 457, invisible: 471, waves: 482, he3: 507, got: 509, his2: 514, factory: 518, from2: 528, a2: 533, hundred2: 534, a3: 542, day: 543, to: 550, two: 554, thousand: 558, six: 566, hundred3: 571, one: 584, day2: 588, standing: 594, next: 603, to2: 608, a4: 610, running: 611, magnetron: 619, he4: 644, feels: 646, something: 652, warm: 660, and3: 671, sticky: 674, in2: 684, his3: 686, pocket: 689, his4: 704, candy2: 706, bar2: 715, has: 723, melted2: 727, so: 742, he5: 746, does: 747, what2: 753, any: 756, good: 760, scientist: 765, would: 781, do: 784, he6: 801, gets: 803, more: 808, snacks: 813, he7: 832, holds: 834, a5: 841, bag: 842, of: 850, popcorn: 852, kernels: 864, up: 874, to3: 876, the4: 878, tube: 880, and4: 900, they: 904, pop: 907, all: 915, over: 924, the5: 927, lab: 929, that2: 946, same: 949, year: 956, his5: 968, company: 971, patents: 979, a6: 989, brandnew: 991, way: 1002, to4: 1007, cook: 1009, luckily: 1024, it2: 1035, could: 1037, cook2: 1041, food: 1045, in3: 1052, minutes: 1054, unluckily: 1070, it3: 1089, weighed2: 1091, as: 1098, much: 1101, as2: 1106, five: 1109, grown: 1119, men: 1126, and5: 1143, needed: 1147, its2: 1152, own: 1156, water: 1162, pipes: 1170, to5: 1177, keep: 1179, it4: 1184, cool: 1186, you: 1201, see: 1203, those: 1212, invisible2: 1219, waves2: 1230, grab: 1239, the6: 1248, water2: 1250, inside: 1258, food2: 1268, and6: 1278, twist: 1282, it5: 1289, back: 1291, and7: 1298, forth: 1300, billions: 1320, of2: 1332, times: 1334, a7: 1343, second: 1344, all2: 1358, that3: 1362, twisting: 1366, makes: 1378, the7: 1383, water3: 1385, bump: 1393, and8: 1400, rub: 1403, against: 1410, everything: 1418, around: 1426, it6: 1436, and9: 1447, rubbing: 1451, makes2: 1457, heat: 1463, its3: 1473, like: 1476, rubbing2: 1480, your: 1486, hands: 1490, together: 1498, on: 1506, a8: 1509, cold: 1510, morning: 1517, only: 1536, very: 1541, very2: 1555, fast: 1561, twenty: 1580, years: 1586, later: 1593, a9: 1608, microwave2: 1610, finally: 1623, fit: 1633, on2: 1640, a10: 1642, kitchen: 1643, counter: 1652, and10: 1668, it7: 1670, still: 1672, cooks: 1677, exactly: 1687, the8: 1700, way2: 1702, that4: 1708, candy3: 1711, bar3: 1720, melted3: 1726, and11: 1742, percy2: 1744, his6: 1766, company2: 1769, paid: 1777, him: 1783, the9: 1787, usual: 1789, reward: 1798, for2: 1808, a11: 1812, patent: 1813, two2: 1827, dollars: 1831, not: 1851, even: 1856, enough: 1862, for3: 1867, a12: 1870, lifetime: 1871, of3: 1884, candy4: 1886, bars: 1894,
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "factory" | "study" | "magnetron" | "pocket" | "melted" | "snacks" | "popcorn" | "patent" | "luckily" | "unluckily"
  | "card1" | "card2" | "card3" | "kitchen" | "cooks" | "paid" | "dollars";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 161, light: "day", crowd: "hook" },
  { id: 2, a: 161, b: 295, light: "day", crowd: "factory" },
  { id: 3, a: 295, b: 368, light: "lamp", crowd: "study" },
  { id: 4, a: 368, b: 584, light: "day", crowd: "magnetron" },
  { id: 5, a: 584, b: 704, light: "day", crowd: "pocket" },
  { id: 6, a: 704, b: 742, light: "day", crowd: "melted" },
  { id: 7, a: 742, b: 832, light: "day", crowd: "snacks" },
  { id: 8, a: 832, b: 946, light: "day", crowd: "popcorn" },
  { id: 9, a: 946, b: 1024, light: "day", crowd: "patent" },
  { id: 10, a: 1024, b: 1070, light: "day", crowd: "luckily" },
  { id: 11, a: 1070, b: 1201, light: "day", crowd: "unluckily" },
  { id: 12, a: 1201, b: 1358, light: "day", crowd: "card1" },
  { id: 13, a: 1358, b: 1473, light: "day", crowd: "card2" },
  { id: 14, a: 1473, b: 1580, light: "day", crowd: "card3" },
  { id: 15, a: 1580, b: 1668, light: "day", crowd: "kitchen" },
  { id: 16, a: 1668, b: 1742, light: "day", crowd: "cooks" },
  { id: 17, a: 1742, b: 1827, light: "day", crowd: "paid" },
  { id: 18, a: 1827, b: TOTAL, light: "day", crowd: "dollars" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 8, 4: 8, 12: 8, 13: 8, 14: 8, 15: 10, 17: 10 };
export const FLASH_AT = 161;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- places ----------------
/** the Raytheon lab, 1945: a brick room (open toward -z), the magnetron test bench, the giant oven in the corner */
export const LAB: V3 = [0, D0, 0];
/** the factory hall: long tables filling up with magnetrons */
export const FAC: V3 = [0, D0, -700];
/** Percy's study at night: books on a desk under an oil lamp (the office room, no instruments) */
export const STUDY: V3 = [-900, D0, 300];
/** the factory from outside: brick blocks and chimneys */
export const EXT: V3 = [900, D0, -900];
/** a kitchen in 1967 */
export const KITCHEN: V3 = [900, D0, 900];
export const CARD_AT: V3 = [0, 150, 1500];     // the diagrams
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];
// lab layout (local): bench, magnetron, oven, people
export const BENCH_Y = 0.9;
export const MAG: V3 = [0, BENCH_Y, 2.0];               // the magnetron on the test bench
export const RANGE: V3 = [3.4, 0, 3.6];                // the giant oven (1.44 w x 1.04 d x 2.25 h)
export const PERCY_AT: V3 = [-0.9, 0, 1.3];
export const SCI_AT: V3 = [1.3, 0, 1.2];
export const MEN: V3[] = [[-0.35, 0, 1.0], [0.25, 0, 0.8], [0.85, 0, 1.0], [1.45, 0, 0.8], [2.05, 0, 1.0]];
// kitchen (local): the counter along z -2.5..-1.9, the oven on it
export const COUNTER_Y = 0.92;
export const KIT_MW: V3 = [0.6, COUNTER_Y, -2.2];
// study (local): the office room's desk
export const DESK_Y = 0.78;
export const OP_AT: V3 = [0.05, 0, 1.15];

// ---------------- the props' state ----------------
export type PropPose = {
  mag: number;      // magnetron running 0..1 (glow)
  rows: number;     // factory rows of tubes 0..1
  steam: number;    // the giant oven's plate steaming 0..1
  drip: number;     // the water pipes running 0..1
  oven: number;     // the kitchen oven's window glow 0..1
  t: number;
};
export const propPose = (id: number, f: number): PropPose => {
  const base: PropPose = { mag: 0, rows: 0, steam: 0, drip: 0, oven: 0, t: f / FPS };
  switch (id) {
    case 1: return { ...base, mag: 0.6 };
    case 2: return { ...base, mag: 0.5 };
    case 4: return { ...base, mag: 1, rows: 0.04 + 0.96 * smooth((f - (W.to - 4)) / Math.max(1, W.hundred3 - W.to + 10)) };
    case 5: case 7: case 8: return { ...base, mag: 1 };
    case 10: return { ...base, mag: 0.6, steam: smooth((f - (W.cook2 - 3)) / 10) };
    case 11: return { ...base, mag: 0.6, steam: 0.6, drip: smooth((f - (W.water - 4)) / 8) };
    case 15: return { ...base, oven: 1 };
    case 17: case 18: return { ...base, mag: 0.4 };
    default: return base;
  }
};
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
const run = (keys: Key[], f: number) => {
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
const L = (d: V3): V3 => add3(LAB, d);
const FA = (d: V3): V3 => add3(FAC, d);
const ST = (d: V3): V3 => add3(STUDY, d);
const X = (d: V3): V3 => add3(EXT, d);
const K = (d: V3): V3 => add3(KITCHEN, d);
const SC = (f0: number) => (f: number) => dolly(CARD_CAM, CARD_AT, pushK(f, f0, 0.0016), { fov: 40 });

// 1: hook: the giant oven in the lab with five men lined up beside it; cut to the melted candy bar card
const S1a = (f: number) => dolly(L([1.3, 1.65, -7.4]), L([1.8, 1.75, 2.6]), pushK(f, 0, 0.0022, 0.006), { fov: 54, roll: -0.03 });
// 2: the factory from outside (glide in), cut to Percy at his bench with radar parts
const S2a = (f: number) => dolly(X([-16, 2.0, 30]), X([0, 7, 0]), pushK(f, 157, 0.0016), { fov: 50 });
const S2b = (f: number) => dolly(X([-10, 1.7, 20]), X([0, 6, 0]), pushK(f, 190, 0.0016), { fov: 50, roll: 0.02 });
const S2c = (f: number) => dolly(L([-2.2, 1.55, -1.6]), L([-0.4, 1.2, 1.8]), pushK(f, W.percy - 2, 0.0024, 0.005), { fov: 46, roll: 0.03 });
// 3: the study at night: he teaches himself from books
const S3a = (f: number) => dolly(ST([0.8, 1.45, -1.8]), ST([0.0, 1.2, 1.2]), pushK(f, 291, 0.0026, 0.005), { fov: 44, roll: -0.02 });
// 4: the magnetron close up, its waves; cut to the factory hall filling with tubes
const S4a = (f: number) => dolly(L([1.45, 1.7, 0.75]), L([MAG[0], MAG[1] + 0.2, MAG[2] - 0.15]), pushK(f, 364, 0.0022, 0.006), { fov: 42, roll: 0.03 });
const S4b = (f: number) => dolly(FA([-3.2, 2.8, -6.5]), FA([0.2, 0.9, 5]), pushK(f, W.he3 - 2, 0.0018, 0.004), { fov: 50, roll: -0.03 });
// 5: Percy beside the running magnetron feels something warm in his pocket
const S5a = (f: number) => dolly(L([-1.6, 1.5, -1.4]), L([-0.45, 1.25, 1.7]), pushK(f, 580, 0.0024, 0.007), { fov: 44, roll: 0.02 });
// 6: card: the melted candy bar
// 7: Percy's idea: more snacks
const S7a = (f: number) => dolly(L([-1.0, 1.6, -1.7]), L([-0.4, 1.3, 1.6]), pushK(f, 738, 0.0024, 0.005), { fov: 44, roll: -0.03 });
// 8: popcorn at the tube; it pops all over the lab
const S8a = (f: number) => dolly(L([0.0, 1.55, -1.5]), L([-0.42, 1.2, 1.7]), pushK(f, 828, 0.0022, 0.006), { fov: 48 });
// 9: card: the patent; 10: luckily: food in minutes; 11: unluckily: five grown men and water pipes
const S10a = (f: number) => dolly(L([1.2, 1.6, -1.0]), L([2.9, 1.35, 3.3]), pushK(f, 1020, 0.0028, 0.006), { fov: 48, roll: 0.03 });
const S11a = (f: number) => dolly(L([-3.9, 1.3, -3.4]), L([2.0, 1.3, 1.9]), pushK(f, 1066, 0.0018, 0.004), { fov: 50, roll: -0.04 });
const S11b = (f: number) => dolly(L([4.4, 1.7, 0.2]), L([3.4, 3.0, 4.0]), pushK(f, W.water - 3, 0.0024, 0.005), { fov: 48, roll: 0.03 });
// 15: a kitchen twenty years later: the oven on the counter
const S15a = (f: number) => dolly(K([0.45, 1.5, 4.2]), K([0.4, 1.1, -2.0]), pushK(f, 1575, 0.0022, 0.005), { fov: 50 });
// 17: the company pays Percy; 18: two dollars
const S17a = (f: number) => dolly(L([-1.15, 1.55, -2.3]), L([-1.1, 1.25, 1.5]), pushK(f, 1737, 0.0022), { fov: 48, roll: 0.02 });
const S18a = (f: number) => dolly(L([-1.05, 1.6, -1.4]), L([-1.05, 1.4, 1.3]), pushK(f, 1823, 0.0022, 0.005), { fov: 44, roll: -0.03 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: W.melted - 2, cut: true, s: SC(W.melted - 2) }],
  2: [{ f: 157, s: S2a }, { f: 190, dur: 34, s: S2b }, { f: W.percy - 2, cut: true, s: S2c }],
  3: [{ f: 291, s: S3a }],
  4: [{ f: 364, s: S4a }, { f: W.he3 - 2, cut: true, s: S4b }],
  5: [{ f: 580, s: S5a }],
  6: [{ f: 700, s: SC(700) }],
  7: [{ f: 738, s: S7a }],
  8: [{ f: 828, s: S8a }],
  9: [{ f: 942, s: SC(942) }],
  10: [{ f: 1020, s: S10a }],
  11: [{ f: 1066, s: S11a }, { f: W.water - 3, cut: true, s: S11b }],
  12: [{ f: 1197, s: SC(1197) }],
  13: [{ f: 1354, s: SC(1354) }],
  14: [{ f: 1469, s: SC(1469) }],
  15: [{ f: 1575, s: S15a }],
  16: [{ f: 1664, s: SC(1664) }],
  17: [{ f: 1737, s: S17a }],
  18: [{ f: 1823, s: S18a }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.pop), 0.45], [T(W.patents), 0.25], [T(W.dollars), 0.3]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const Ln = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * Ln * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 3 },      // hook: the oven and the men (wide)
  { f: W.melted - 2, cInf: 10 },
  { f: 157, cInf: 0 },    // factory exterior
  { f: W.percy - 2, cInf: 10 },
  { f: 291, cInf: 10 },   // study
  { f: 364, cInf: 14 },   // magnetron CU
  { f: W.he3 - 2, cInf: 3 },
  { f: 580, cInf: 10 },
  { f: 700, cInf: 10 },
  { f: 738, cInf: 12 },
  { f: 828, cInf: 7 },
  { f: 942, cInf: 10 },
  { f: 1020, cInf: 10 },
  { f: 1066, cInf: 3 },
  { f: W.water - 3, cInf: 10 },
  { f: 1197, cInf: 10 },  // cards
  { f: 1575, cInf: 8 },   // kitchen
  { f: 1664, cInf: 10 },
  { f: 1737, cInf: 9 },
  { f: 1823, cInf: 12 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};

/** near framing objects (Kenney GLB name, base pos, height, yaw), visible while a <= f < b within one shot */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { a: 157, b: W.percy - 2, kit: "tree_default", pos: add3(EXT, [-13, 0, 24]), s: 6 },
];
/** per-shot fog (near, far) override */
export const FOG_SHOT: Record<number, [number, number]> = {};
