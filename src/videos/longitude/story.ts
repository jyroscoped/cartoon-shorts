// Timeline of "A Carpenter Beat the Astronomers" (the 1700s: ships lost at sea; sailors can find north-south from the sun but not east-west;
// Britain offers a prize; the astronomers look to the stars, the village carpenter John Harrison to clocks; wooden clocks
// that hardly go wrong; a sea clock the size of a cupboard, then another and another, thirty years; his best fits in his
// hand; in 1761 his son William carries it to Jamaica; the judges are astronomers; the Earth turns 15 degrees an hour,
// so home time against local noon gives how far round you have sailed; five seconds out after 81 days; more tests; paid
// with the King's help at eighty): shots timed to the voice words (voice/longitude/words.json, frames = s x 30), the
// clocks posed per frame, and the camera grammar of the earlier shorts: smootherstep glides, every hold creeps in, big
// reframes are cuts, impacts are 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 2025;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/xray/words.json) ----------------
export const W = {
  five: 0, seconds: 5, carpenters: 34, watch: 50, lost: 62, eighty: 76, days: 90, sea: 100,
  in1: 113, y1700s: 117, ships: 147, kept: 157, lost2: 171,
  sailors: 190, tell: 206, north: 230, sun: 254, but: 268, east: 285, west: 294, nobody: 313, knew: 326,
  so: 340, britain: 344, offered: 353, prize: 363, millions: 386, today: 398, anyone: 415, solve: 434,
  great: 453, astronomers: 460, looked: 478, stars: 488,
  village: 511, carpenter: 521, named: 537, john: 544, harrison: 552, looked2: 565, clocks: 575,
  already: 596, built: 605, clocks2: 612, wood: 632, hardly: 648, ever: 661, wrong: 675,
  now: 687, built2: 696, one: 706, sea2: 717, size: 745, cupboard: 759, then: 776, another: 779, another2: 795,
  took: 818, thirty: 837, years: 847,
  and: 864, best: 871, one2: 880, fit: 896, hand: 908,
  luckily: 926, y1761: 942, son: 988, william: 995, carried: 1005, little: 1020, watch2: 1027, warship: 1042, way: 1068, jamaica: 1079,
  unluckily: 1101, judges: 1121, astronomers2: 1138, did: 1174, not: 1179, like: 1186, answer: 1196,
  see: 1214, earth: 1228, turns: 1235, full: 1244, circle: 1251, every: 1265, twenty: 1274, hours: 1289,
  thats: 1306, fifteen: 1312, degrees: 1322, hour: 1345, why: 1363, calling: 1370, friend: 1382, across: 1391, world: 1403,
  wake: 1425, night: 1441,
  so2: 1454, watch3: 1463, still: 1474, home: 1489, time: 1498, sun2: 1525, says: 1533, noon: 1544, where: 1552,
  gap: 1584, tells: 1592, exactly: 1605, far: 1626, around: 1637, world2: 1646, sailed: 1661,
  after: 1678, eighty2: 1685, days2: 1700, harrisons: 1719, watch4: 1733, just: 1748, five2: 1754, seconds2: 1763, out: 1774,
  judges2: 1786, demanded: 1799, tests: 1819, then2: 1834, more: 1844,
  harrison2: 1860, finally: 1875, paid: 1887, help: 1910, king: 1922, himself: 1929,
  he: 1950, eighty3: 1958, years2: 1966, old: 1974,
};

// ---------------- places ----------------
/** a London street (sets.ts buildStreet: fronts face +z at z = 0, the door at x = 0) */
export const HOME: V3 = [0, D0, 0];
/** Harrison's village (sets.ts buildGarden: a cottage front at z = 0 facing +z) */
export const GARDEN: V3 = [1400, D0, 0];
/** Harrison's workshop (STUDY) and the Board's room (HALL), one room plan each */
export const STUDY: V3 = [-900, D0, -700];
export const HALL: V3 = [-900, D0, 0];
export const ROOM_H = 3.6;
/** the workbench with the sea clocks, the wooden clock on the back wall; the Board's long table */
export const TABLE: V3 = [0.6, 0, -0.4], TABLE_H = 0.85;
export const CASE: V3 = [-1.6, 0, -2.6], BOARD: V3 = [0, 0, -1.4];
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];

// ---------------- the clocks ----------------
/** place: which room (null = hidden); shop: the workshop set (bench, wooden clock, sea clocks); h: sea clocks H1..H3
 *  grown 0..1; board: the Board's table; scope: the astronomer's telescope at the window */
export type Poses = { place: V3 | null; shop: boolean; h: [number, number, number]; board: boolean; scope: boolean };
const NOP: Poses = { place: null, shop: false, h: [0, 0, 0], board: false, scope: false };
const ramp = (f: number, f0: number, d = 8) => smooth((f - f0) / d);
const ALL3: [number, number, number] = [1, 1, 1];
export const posesAt = (id: number, f: number): Poses => {
  switch (id) {
    case 1: case 9: case 15: case 18: return { ...NOP, place: STUDY, shop: true, h: ALL3 };
    case 5: return { ...NOP, place: HALL, scope: true };
    case 6: return { ...NOP, place: f >= W.harrison - 4 ? STUDY : null, shop: true };
    case 7: return { ...NOP, place: STUDY, shop: true };
    case 8: return { ...NOP, place: STUDY, shop: true, h: [ramp(f, W.built2 - 2, 10), ramp(f, W.another - 2, 10), ramp(f, W.another2 - 2, 10)] };
    case 11: case 16: case 17: return { ...NOP, place: HALL, board: true };
    default: return NOP;
  }
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "shipcard" | "globecard" | "prize" | "astro" | "village" | "wood" | "seaclocks" | "hand" | "voyagecard"
  | "judges" | "earthcard" | "hourcard" | "gapcard" | "five" | "tests" | "king" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 111, light: "lamp", crowd: "hook" },
  { id: 2, a: 111, b: 188, light: "day", crowd: "shipcard" },
  { id: 3, a: 188, b: 338, light: "day", crowd: "globecard" },
  { id: 4, a: 338, b: 450, light: "day", crowd: "prize", sunAz: 150 },
  { id: 5, a: 450, b: 507, light: "lamp", crowd: "astro" },
  { id: 6, a: 507, b: 590, light: "day", crowd: "village", sunAz: 150, pool: 0.3 },
  { id: 7, a: 590, b: 686, light: "day", crowd: "wood", pool: 0.3 },
  { id: 8, a: 686, b: 862, light: "day", crowd: "seaclocks", pool: 0.3 },
  { id: 9, a: 862, b: 925, light: "lamp", crowd: "hand" },
  { id: 10, a: 925, b: 1100, light: "day", crowd: "voyagecard" },
  { id: 11, a: 1100, b: 1212, light: "day", crowd: "judges", pool: 0.3 },
  { id: 12, a: 1212, b: 1305, light: "day", crowd: "earthcard" },
  { id: 13, a: 1305, b: 1454, light: "day", crowd: "hourcard" },
  { id: 14, a: 1454, b: 1678, light: "day", crowd: "gapcard" },
  { id: 15, a: 1678, b: 1785, light: "day", crowd: "five", pool: 0.3 },
  { id: 16, a: 1785, b: 1860, light: "day", crowd: "tests", pool: 0.3 },
  { id: 17, a: 1860, b: 1950, light: "day", crowd: "king", pool: 0.3 },
  { id: 18, a: 1950, b: TOTAL, light: "golden", crowd: "ending", pool: 0.3 },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 2: 0, 3: 8, 4: 10, 5: 10, 6: 12, 7: 10, 9: 10, 10: 12, 11: 12, 12: 10, 13: 8, 14: 8, 15: 12, 16: 10, 18: 14 };
export const FLASH_AT = 111;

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
/** the bench, and the marks of the cast */
export const MACH: V3 = [TABLE[0], TABLE_H + 0.3, TABLE[2]];
export const HA: V3 = [TABLE[0] - 0.85, 0, TABLE[2] - 0.45], WI: V3 = [TABLE[0] + 0.8, 0, TABLE[2] - 0.3];
const BD: V3 = [BOARD[0], 1.3, BOARD[2]];
const near = (f0: number, look: V3, fov = 44, roll = 0.03) => cam(f0, [look[0] + 0.05, 1.55, look[2] + 4.2], [look[0], 1.32, look[2] - 0.3], fov, roll, 0.0018, 0.004);

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: lamplit, old Harrison at the bench holding up the little watch
  1: [{ f: 0, s: cam(0, Lb([MACH[0] - 0.05, 1.55, MACH[2] + 4.3]), Lb([MACH[0] - 0.05, 1.3, MACH[2] - 0.3]), 60, -0.03, 0.0018, 0.004) }],
  2: [{ f: 107, s: SC(107) }],
  3: [{ f: 184, s: SC(184) }],
  // 4 London: townsfolk at a poster, a crane down the street
  4: [{ f: 334, s: crane(334, Hm([5, 4.5, 13]), Hm([4.2, 1.8, 9.5]), Hm([0.5, 2.4, 2]), Hm([0.6, 1.8, 2.5]), 46, 118, 0.02) }],
  // 5 the astronomer at his telescope by the window
  5: [{ f: 446, s: cam(446, Of([0.9, 1.55, 2.4]), Of([0.2, 1.4, -1.2]), 44, -0.03, 0.002, 0.005) }],
  // 6 the village: a crane down onto the cottage; cut at "Harrison" to the workshop
  6: [{ f: 503, s: crane(503, Gd([14, 12, 26]), Gd([8, 4, 18]), Gd([0, 3, 0]), Gd([-0.5, 2, 2]), 50, 50, 0.02) },
    { f: W.harrison - 4, cut: true, s: cam(W.harrison - 4, Lb([MACH[0] - 0.4, 1.5, MACH[2] + 3.2]), Lb([MACH[0] - 0.45, 1.32, MACH[2] - 0.3]), 46, 0.03, 0.0018, 0.004) }],
  // 7 the wooden clock on the back wall, Harrison beside it
  7: [{ f: 586, s: cam(586, Lb([CASE[0] + 0.7, 1.55, CASE[2] + 4.4]), Lb([CASE[0] + 0.4, 1.4, CASE[2] + 0.2]), 50, 0.03, 0.002, 0.005) }],
  // 8 the sea clocks on the bench, a wider view as they multiply
  8: [{ f: 682, s: cam(682, Lb([MACH[0] - 0.15, 1.55, MACH[2] + 4.4]), Lb([MACH[0] - 0.15, 1.3, MACH[2] - 0.3]), 54, -0.03, 0.0016, 0.004) }],
  // 9 his best one: close on Harrison, the watch in his hand
  9: [{ f: 858, s: cam(858, Lb([MACH[0] - 0.5, 1.5, MACH[2] + 2.3]), Lb([MACH[0] - 0.65, 1.4, MACH[2] - 0.4]), 42, 0.03, 0.002, 0.005) }],
  10: [{ f: 921, s: SC(921) }],
  // 11 the judges at their table
  11: [{ f: 1096, s: near(1096, Of(BOARD), 48, -0.03) }],
  12: [{ f: 1208, s: SC(1208) }],
  13: [{ f: 1301, s: SC(1301) }],
  14: [{ f: 1450, s: SC(1450) }],
  // 15 home again: William back with the watch, Harrison beside him
  15: [{ f: 1674, s: cam(1674, Lb([MACH[0] - 0.05, 1.55, MACH[2] + 4.3]), Lb([MACH[0] - 0.05, 1.3, MACH[2] - 0.3]), 60, 0.03, 0.0018, 0.004) }],
  // 16-17 the Board again; then the King
  16: [{ f: 1781, s: near(1781, Of(BOARD), 48, 0.03) }],
  17: [{ f: 1856, s: near(1856, Of(BOARD), 46, -0.03) }],
  // 18 golden: old Harrison and his watch at the window
  18: [{ f: 1946, s: cam(1946, Lb([MACH[0] - 0.3, 1.5, MACH[2] + 3.4]), Lb([MACH[0] - 0.45, 1.35, MACH[2] - 0.3]), 46, -0.03, 0.0014, 0.003) }],
};
void BD;

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.five), 0.3], [T(W.nobody), 0.25], [T(W.cupboard), 0.25], [T(W.hand), 0.3], [T(W.not), 0.3],
  [T(W.five2), 0.35], [T(W.more), 0.2], [T(W.king), 0.25], [T(W.old), 0.25]];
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
  { f: 0, cInf: 9 }, { f: 107, cInf: 10 }, { f: 334, cInf: 4 }, { f: 446, cInf: 9 }, { f: 503, cInf: 2 }, { f: W.harrison - 4, cInf: 9 },
  { f: 586, cInf: 9 }, { f: 682, cInf: 8 }, { f: 858, cInf: 10 }, { f: 921, cInf: 10 }, { f: 1096, cInf: 8 }, { f: 1208, cInf: 10 },
  { f: 1674, cInf: 8 }, { f: 1781, cInf: 8 }, { f: 1946, cInf: 9 },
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
  { a: 507, b: W.harrison - 4, kit: "pots", pos: Gd([2.2, 0, 4.4]), s: 1.0 },
  { a: 334, b: 450, kit: "crate", pos: Hm([4.4, 0, 6.2]), s: 0.75, yaw: 0.4 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 4: [40, 400], 6: [60, 500] };
