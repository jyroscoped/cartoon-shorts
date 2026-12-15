// Timeline of "The Apology That Took 49 Years" (New York, 1920: a newspaper laughs at Robert Goddard for saying a rocket
// could reach the Moon; the boy up a cherry tree; the vacuum tank that had already proved him right; the first
// liquid-fuelled rocket on Aunt Effie's snowy farm, March 1926, 2.5 seconds and a cabbage patch; why a rocket needs no
// air: a skateboard and a heavy ball; July 1969, and the correction): shots timed to the voice words
// (voice/goddard/words.json, frames = s x 30), the props posed per frame in hero.ts.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 2098;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/goddard/words.json) ----------------
export const W = {
  y1920: 2, times: 51, made: 63, fun: 69, scientist: 80, saying: 105, rocket: 116, reach: 132, moon: 142,
  his: 156, robert: 174, goddard: 185, dreamed: 216, space: 230, seventeen: 251, sitting: 278, up: 286, cherry: 290, tree: 301,
  paper: 317, rockets: 333, couldnt: 346, work: 354, space2: 363, because: 376, no: 403, air: 410, push: 429, against: 437,
  even: 455, high: 460, school: 467, kids: 476, knew: 485,
  but: 511, tested: 537, fired: 567, rocket2: 578, engine: 590, air2: 610, pumped: 617, out: 628,
  itworked: 652, worked: 669, better: 678, quietly: 699, started: 714, building: 725, new: 738, rocket3: 755,
  old: 774, burned: 790, powder: 800, burn: 832, gasoline: 842, liquid: 862, oxygen: 872,
  march: 893, y1926: 904, he: 941, set: 944, upp: 952, snow: 960, aunt: 986, effies: 992, farm: 1001,
  looked: 1019, somebody: 1032, launch: 1062, plumbing: 1075, luckily: 1091, flew: 1105,
  unluckily: 1121, flew2: 1141, two: 1153, half: 1163, seconds: 1170, crashed: 1195, cabbage: 1213, patch: 1226,
  you: 1242, rocket4: 1255, doesnt: 1267, push2: 1275, air3: 1290, all: 1299,
  throws: 1313, hot: 1322, gas: 1330, outback: 1340, back: 1346, gas2: 1369, shoves: 1377, forward: 1388,
  stand: 1406, skateboard: 1419, throwit: 1441, heavy: 1448, ball: 1456, roll: 1480, backwards: 1488,
  air4: 1513, nothing: 1528, space3: 1563, no2: 1588, air5: 1596, way: 1605, slow: 1613, down: 1627,
  july: 1643, y1969: 1654, three: 1695, men: 1704, blasted: 1713, off: 1725, moon2: 1737, burning: 1756, liquid2: 1769, oxygen2: 1779,
  like: 1811, goddards: 1816, rocket5: 1829, very: 1846, next: 1853, day: 1862, times2: 1892, printed: 1904, correction: 1915,
  rockets2: 1936, work2: 1952, space4: 1961, said: 1975, times3: 1994, regrets: 2006, error: 2024,
  only: 2043, fortynine: 2049, years: 2068, late: 2076,
};

// ---------------- places ----------------
/** a New York street, 1920 (sets.ts buildStreet: brick fronts face +z at z = 0) */
export const HOME: V3 = [0, D0, 0];
/** Aunt Effie's farm: the launch frame at the origin, the cabbage patch round x = 16 */
export const FARM: V3 = [1500, D0, 0];
export const ORCH: V3 = [1500, D0, 800];
export const PARK: V3 = [1500, D0, 1500];
export const PAD: V3 = [1500, D0, -900];
export const MOON: V3 = [3300, D0, 0];
export const SPACE: V3 = [0, 700, 3300];
/** rooms on one plan: the newspaper office, the college laboratory, the schoolroom, Goddard's workshop at night */
export const NEWS: V3 = [-900, D0, -700], LAB: V3 = [-900, D0, 0], CLASSR: V3 = [-900, D0, 700], WORK: V3 = [-900, D0, -1400];
export const ROOM_H = 3.6;
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 6.5];
export const CRASH_X = 16;
/** the boy's seat on the branch (relative to ORCH) */
export const SEAT: V3 = [1.0, 3.55, 0.5];

// ---------------- motion shared by the camera, the props and the cast ----------------
export const LIFT = 1099, CRASH = 1194;
/** the little rocket's flight from the launch frame into the cabbages: base position (relative to FARM) and lean (rad) */
export const flightAt = (f: number): { pos: V3; lean: number } => {
  const at = (u: number): V3 => [CRASH_X * u ** 1.5, Math.max(0.12, 0.12 + 9.2 * Math.sin(Math.PI * u ** 0.82)), 0];
  const u = clamp01((f - LIFT) / (CRASH - LIFT));
  if (u <= 0) return { pos: at(0), lean: 0 };
  const a = at(Math.max(0, u - 0.02)), b = at(Math.min(1, u + 0.02));
  return { pos: at(u), lean: Math.min(2.75, Math.atan2(b[0] - a[0], b[1] - a[1])) };
};
export const THROW = 1453, THROW2 = 1520;
/** the skateboard: how far the kid has rolled (m, negative = backwards) and where the ball is (relative to the kid's start) */
export const skateAt = (f: number, f0: number, space: boolean): { x: number; ball: V3; held: boolean } => {
  const t = (f - f0) / FPS;
  if (t <= 0) return { x: 0, ball: [0.36, 1.02, 0.1], held: true };
  const x = -1.25 * t * (space ? 1 : 1 - Math.min(0.2, t * 0.1));
  return { x, ball: space ? [0.36 + 3.0 * t, 1.02 + 0.35 * t, 0.1] : [0.36 + 3.0 * t, Math.max(0.2, 1.02 + 1.4 * t - 4.9 * t * t), 0.1], held: false };
};
/** the Moon rocket's height above its pad (m) */
export const IGN = 1708;
export const moonshotAt = (f: number) => { const t = Math.max(0, f - IGN - 8) / FPS; return 1.15 * t * t + 0.4 * t; };

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "laughed" | "name" | "tree" | "editor" | "editor2" | "school" | "tank" | "tankcu" | "better" | "building"
  | "powder" | "liquid" | "farm" | "plumbing" | "flight" | "crash" | "pushcard" | "thrustcard" | "skate" | "skatespace" | "coast"
  | "crew" | "liftoff" | "press" | "sorry" | "ending";
/** pool: a lit room by day; space: black starry sky, hard white sun */
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number; space?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 78, light: "day", crowd: "hook", sunAz: 130, sunEl: 42 },
  { id: 2, a: 78, b: 154, light: "day", crowd: "laughed", sunAz: 130, sunEl: 42 },
  { id: 3, a: 154, b: 213, light: "day", crowd: "name", pool: 1 },
  { id: 4, a: 213, b: 313, light: "golden", crowd: "tree", sunAz: 140, sunEl: 20 },
  { id: 5, a: 313, b: 398, light: "day", crowd: "editor", pool: 1 },
  { id: 6, a: 398, b: 453, light: "day", crowd: "editor2", pool: 1 },
  { id: 7, a: 453, b: 509, light: "day", crowd: "school", pool: 1 },
  { id: 8, a: 509, b: 564, light: "day", crowd: "tank", pool: 1 },
  { id: 9, a: 564, b: 636, light: "day", crowd: "tankcu", pool: 1 },
  { id: 10, a: 636, b: 692, light: "day", crowd: "better", pool: 1 },
  { id: 11, a: 692, b: 770, light: "lamp", crowd: "building" },
  { id: 12, a: 770, b: 822, light: "lamp", crowd: "powder" },
  { id: 13, a: 822, b: 889, light: "lamp", crowd: "liquid" },
  { id: 14, a: 889, b: 1015, light: "day", crowd: "farm", sunAz: 125, sunEl: 34 },
  { id: 15, a: 1015, b: 1089, light: "day", crowd: "plumbing", sunAz: 125, sunEl: 34 },
  { id: 16, a: 1089, b: 1181, light: "day", crowd: "flight", sunAz: 125, sunEl: 34 },
  { id: 17, a: 1181, b: 1240, light: "day", crowd: "crash", sunAz: 125, sunEl: 34 },
  { id: 18, a: 1240, b: 1309, light: "day", crowd: "pushcard" },
  { id: 19, a: 1309, b: 1404, light: "day", crowd: "thrustcard" },
  { id: 20, a: 1404, b: 1508, light: "day", crowd: "skate", sunAz: 130, sunEl: 44 },
  { id: 21, a: 1508, b: 1556, light: "night", crowd: "skatespace", sunAz: 130, sunEl: 40, space: 1 },
  { id: 22, a: 1556, b: 1639, light: "night", crowd: "coast", sunAz: 120, sunEl: 40, space: 1 },
  { id: 23, a: 1639, b: 1709, light: "day", crowd: "crew", sunAz: 135, sunEl: 36 },
  { id: 24, a: 1709, b: 1842, light: "day", crowd: "liftoff", sunAz: 135, sunEl: 36 },
  { id: 25, a: 1842, b: 1933, light: "day", crowd: "press", pool: 1 },
  { id: 26, a: 1933, b: 2036, light: "day", crowd: "sorry", pool: 1 },
  { id: 27, a: 2036, b: TOTAL, light: "night", crowd: "ending", sunAz: 125, sunEl: 35, space: 1 },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 4: 10, 5: 8, 8: 8, 11: 10, 14: 10, 18: 8, 20: 8, 23: 10, 25: 8, 27: 10 };
export const FLASH_AT = 154;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the posed props ----------------
export type PropPose = { t: number; id: number; f: number; crowd: Crowd };
export const propPose = (id: number, f: number): PropPose => ({ t: f / FPS, id, f, crowd: SHOTS[id - 1].crowd });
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
  const u = glide((f - f0) / dur), k = Math.exp(-0.0014 * Math.max(0, f - f0)); // keeps creeping in after the move
  const look: V3 = [l0[0] + (l1[0] - l0[0]) * u, l0[1] + (l1[1] - l0[1]) * u, l0[2] + (l1[2] - l0[2]) * u];
  const pos: V3 = [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u];
  return dolly(pos, look, k, { fov, roll });
};
const R = (o: V3) => (d: V3): V3 => add3(o, d);
export const Hm = R(HOME), Fm = R(FARM), Or = R(ORCH), Pk = R(PARK), Pd = R(PAD), Mn = R(MOON), Sp = R(SPACE);
export const Nw = R(NEWS), Lb = R(LAB), Cl = R(CLASSR), Wk = R(WORK);
/** cut keys: [frame, camera] (xfade shots key at a - x/2, cut shots at a) */
const CAMS: Record<number, Key[]> = {
  // 1 hook: a wall of newspapers on a New York street, Goddard in front of it with his little rocket
  1: [{ f: 0, s: cam(0, Hm([0.5, 1.75, 9.6]), Hm([0.0, 1.3, 4.6]), 44, -0.03, 0.0022, 0.006) }],
  // 2 close on Goddard, the laughing readers behind him
  2: [{ f: 78, cut: true, s: cam(78, Hm([-0.5, 1.65, 7.6]), Hm([0.05, 1.62, 5.2]), 44, 0.04, 0.0024, 0.006) }],
  // 3 the name: in his laboratory at the college
  3: [{ f: 154, cut: true, s: cam(154, Lb([-0.9, 1.5, 2.1]), Lb([-1.05, 1.25, -0.6]), 46, -0.03, 0.0026, 0.007) }],
  // 4 a crane up the cherry tree to the boy on the branch, the evening sky over the hills
  4: [{ f: 208, s: crane(200, Or([5.6, 1.4, 9.4]), Or([2.0, 4.75, 5.0]), Or([0.4, 2.4, 0]), Or([1.12, 4.62, 0]), 48, 95, 0.03) }],
  // 5-6 the newspaper office: the editor who wrote it
  5: [{ f: 309, s: cam(309, Nw([1.0, 1.65, 3.2]), Nw([0.1, 1.3, -0.8]), 46, 0.03, 0.0022, 0.006) }],
  6: [{ f: 398, cut: true, s: cam(398, Nw([-0.55, 1.6, 1.75]), Nw([0.02, 1.5, -1.0]), 44, -0.04, 0.0028, 0.007) }],
  // 7 the schoolroom
  7: [{ f: 453, cut: true, s: cam(453, Cl([-0.7, 1.7, 3.4]), Cl([0.0, 1.25, -1.2]), 50, 0.03, 0.0028, 0.007) }],
  // 8-10 the vacuum tank: wide, the window, the result
  8: [{ f: 505, s: cam(505, Lb([0.5, 1.6, 3.45]), Lb([0.24, 1.2, -0.9]), 54, -0.03, 0.0028, 0.006) }],
  9: [{ f: 564, cut: true, s: cam(564, Lb([0.2, 1.25, 1.55]), Lb([0.62, 1.16, -0.9]), 46, 0.03, 0.0026, 0.006) }],
  10: [{ f: 636, cut: true, s: cam(636, Lb([0.5, 1.6, 3.5]), Lb([0.28, 1.28, -0.8]), 53, -0.04, 0.003, 0.008) }],
  // 11 the workshop at night: the new rocket growing
  11: [{ f: 687, s: cam(687, Wk([-0.75, 1.7, 3.4]), Wk([-0.32, 1.45, -0.6]), 55, 0.03, 0.0024, 0.005) }],
  // 12-13 the table: old powder against gasoline and liquid oxygen
  12: [{ f: 770, cut: true, s: cam(770, Wk([1.75, 1.5, 1.35]), Wk([2.1, 1.12, -0.5]), 44, -0.03, 0.003, 0.007) }],
  13: [{ f: 822, cut: true, s: cam(822, Wk([2.5, 1.45, 1.35]), Wk([2.25, 1.1, -0.5]), 44, 0.03, 0.0028, 0.007) }],
  // 14 the snowy farm: a crane down to the launch frame
  14: [{ f: 884, s: crane(884, Fm([7.5, 6.0, 17.5]), Fm([2.2, 1.8, 8.4]), Fm([-1.0, 3.4, -6]), Fm([-0.1, 1.8, 0]), 50, 96, 0.0) }],
  // 15 low beside the rocket: pipes and tanks
  15: [{ f: 1015, cut: true, s: cam(1015, Fm([1.8, 1.0, 5.2]), Fm([-0.42, 1.72, 0]), 54, -0.04, 0.0022, 0.005) }],
  // 16 the flight: the camera pans with it
  16: [{ f: 1089, cut: true, s: (f) => { const p = flightAt(f - 2).pos, u = smooth((f - 1096) / 60); return { pos: Fm([2.5 + p[0] * 0.55, 1.5 + 1.2 * u, 8.6 + 4.2 * u]), look: Fm([-0.4 + p[0] * 0.96 + 0.4 * u, 1.9 + p[1] * 0.78, 0]), fov: 50, roll: 0.03 * u }; } }],
  // 17 the cabbage patch
  17: [{ f: 1181, cut: true, s: cam(1181, Fm([CRASH_X + 1.6, 1.5, 7.4]), Fm([CRASH_X - 0.1, 1.35, 0]), 48, -0.04, 0.0024, 0.006) }],
  18: [{ f: 1236, s: SC(1236) }],
  19: [{ f: 1309, cut: true, s: SC(1280) }],
  // 20 the park: a skateboard and a heavy ball; the camera trucks back with the kid
  20: [{ f: 1400, s: (f) => { const x = skateAt(f, THROW, false).x * 0.8, k = pushK(f, 1400, 0.0016); return { pos: Pk([0.5 + x, 1.15, 5.0 * k + 0.2]), look: Pk([0.15 + x, 0.98, 0]), fov: 46, roll: -0.03 }; } }],
  // 21 the same thing with no air at all
  21: [{ f: 1508, cut: true, s: (f) => { const x = skateAt(f, THROW2, true).x * 0.7, k = pushK(f, 1508, 0.002); return { pos: Sp([300.5 + x, 1.1, 5.2 * k]), look: Sp([300.1 + x, 1.05, 0]), fov: 46, roll: 0.05 }; } }],
  // 22 nothing in the way: the rocket coasts past the Earth
  22: [{ f: 1556, cut: true, s: (f) => { const u = (f - 1556) / 83; return { pos: Sp([2.6 - 1.2 * u, 0.9 + 0.5 * u, 7.4 - 0.8 * u]), look: Sp([0.2 + 0.5 * u, 0.35 + 0.5 * u, 0]), fov: 50, roll: -0.06 + 0.04 * u }; } }],
  // 23 July 1969: three men and a very big rocket
  23: [{ f: 1634, s: crane(1634, Pd([3.0, 5.0, 87]), Pd([0.5, 1.6, 79.2]), Pd([0.5, 22, 0]), Pd([0.1, 3.1, 60]), 52, 62, 0.02) }],
  // 24 lift-off: the camera tilts up with it
  24: [{ f: 1709, cut: true, s: (f) => { const h = moonshotAt(f - 3), u = smooth((f - 1709) / 133); return { pos: Pd([13 - 3 * u, 2.2 + h * 0.3, 74 - 4 * u]), look: Pd([1.2, 17 + h * 0.97, 0]), fov: 50, roll: 0.02 }; } }],
  // 25-26 the newspaper, the next day
  25: [{ f: 1838, s: cam(1838, Nw([-0.25, 1.65, 3.5]), Nw([0.33, 1.2, -0.5]), 54, -0.03, 0.0024, 0.006) }],
  26: [{ f: 1933, cut: true, s: cam(1933, Nw([0.5, 1.6, 1.95]), Nw([0.02, 1.48, -1.0]), 44, 0.04, 0.0022, 0.006) }],
  // 27 the paper arrives on the Moon
  27: [{ f: 2031, s: cam(2031, Mn([0.5, 1.5, 4.7]), Mn([0.34, 1.38, 0]), 49, -0.03, 0.0024, 0.006) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.fun), 0.25], [T(W.fired), 0.3], [T(W.better), 0.25], [T(W.flew), 0.25], [T(W.crashed), 0.7],
  [T(W.shoves), 0.25], [T(W.ball), 0.2], [T(W.blasted), 0.4], [T(W.printed), 0.2]];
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
  { f: 0, cInf: 7 }, { f: 78, cInf: 12 }, { f: 154, cInf: 10 }, { f: 208, cInf: 5 }, { f: 309, cInf: 9 }, { f: 398, cInf: 12 }, { f: 453, cInf: 7 },
  { f: 505, cInf: 8 }, { f: 564, cInf: 11 }, { f: 636, cInf: 10 }, { f: 687, cInf: 8 }, { f: 770, cInf: 11 }, { f: 884, cInf: 2 },
  { f: 1015, cInf: 9 }, { f: 1089, cInf: 2 }, { f: 1181, cInf: 8 }, { f: 1236, cInf: 10 }, { f: 1400, cInf: 8 }, { f: 1508, cInf: 3 },
  { f: 1634, cInf: 1 }, { f: 1838, cInf: 8 }, { f: 1933, cInf: 12 }, { f: 2031, cInf: 4 },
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
  { a: 0, b: 78, kit: "papers", pos: [-0.22, D0, 7.25], s: 1, yaw: 0.3 },
  { a: 1015, b: 1089, kit: "bucket", pos: [FARM[0] + 1.35, D0, FARM[2] + 2.6], s: 1, yaw: 0.4 },
  { a: 1181, b: 1240, kit: "cabbages", pos: [FARM[0] + CRASH_X + 0.2, D0, FARM[2] + 4.4], s: 1 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 1: [25, 320], 2: [25, 320], 4: [40, 420], 14: [30, 330], 15: [30, 330], 16: [35, 340], 17: [30, 330],
  20: [30, 320], 21: [3000, 6000], 22: [3000, 6000], 23: [90, 700], 24: [90, 700], 27: [400, 2000] };
