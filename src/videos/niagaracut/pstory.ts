import type { LightName } from "../../engine/lights";
// Timeline of "The Day the Army Switched Off Niagara Falls" (1931 and 1954 rockfalls piled boulders (talus) at the
// foot of the American Falls; in June 1969 the US Army Corps of Engineers dumped 28,000 tons of rock into the river to
// build a 600-foot cofferdam just above the falls, sent the river over the Horseshoe Falls, left the American Falls a
// trickle, mapped the bare cliff, and in November took the dam out; years later the report said leave the boulders,
// which probably prop the cliff up): shots timed to the voice words (voice/niagara/words.json, frames = s x 30), the
// falls and the dam posed per frame, and the camera grammar of the earlier shorts: smootherstep glides, every hold creeps
// in, big reframes are cuts, impacts are 7-frame kicks.
// World layout (metres): the American Falls' brink runs along x -40..40 at z = 0, the river above it at y = TOP flowing
// toward +z, the gorge below at y = LOW; the talus pile lies at the foot (z 0..16); the Horseshoe Falls curve round
// HS (x 230) on the right, Goat Island between; the cofferdam crosses the American channel at z = DAM_Z.
export const FPS = 30;
export const TOTAL = 2052;
export const D0 = 0.2; // the upper river's bed level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/niagara/words.json) ----------------
export const W = {
  army: 14, switched: 28, off: 37, niagara: 40, falls: 49, not: 67, giant: 73, horseshoe: 85, smaller: 120, american: 144,
  sixties: 181, problem: 221, chunks: 241, cliff: 253, snapping: 267, twice: 292, rockfalls: 310, crashed: 325, bottom: 339,
  boulders: 358, piled: 370, ten: 383, stories: 390, high: 401, famous: 429, lost: 451, half: 466, drop: 477, whole: 494,
  crumbling: 509, nobody: 535, see: 550, rock: 556, behind: 566, water: 585, so: 600, corps: 615, engineers: 626,
  decided: 646, turn: 659, off2: 669, june: 686, sixtynine: 704, trucks: 732, dumped: 741, tons: 775, rock2: 786, river: 801,
  dam: 817, six: 832, feet: 845, above: 868, falls2: 877, like: 896, wall: 901, sand: 912, beach: 926, water2: 948,
  through: 968, around: 994, river2: 1013, swung: 1021, horseshoe2: 1036, american2: 1076, slowed: 1099, trickle: 1114,
  crowds: 1130, walk: 1145, riverbed: 1168, engineers2: 1186, mapped: 1200, crack: 1219, cliff2: 1238, question: 1265,
  should: 1287, clear: 1295, away: 1318, years: 1334, answer: 1351, leave: 1379, them: 1388, most: 1399, survey: 1418,
  agreed: 1430, moving: 1457, fortune: 1486, pile: 1508, view: 1545, holding: 1582, up: 1604, books: 1616, leaning: 1625,
  shelf: 1647, take: 1668, away2: 1678, row: 1699, tips: 1707, over: 1715, november: 1731, dam2: 1747, out: 1761,
  water3: 1776, roared: 1784, back: 1792, five: 1808, months: 1816, waterfall: 1835, everything: 1866, left: 1882,
  found: 1906, rocks: 1925, broke: 1940, niagara2: 1947, keeping: 1982, standing: 1994,
};

// ---------------- places ----------------
/** the upper river's water level, the land on both banks, the lower river in the gorge */
export const TOP = D0, BANK = 2.2, LOW = -24;
export const AF_X0 = -40, AF_X1 = 40; // the American Falls' brink (z = 0)
export const DAM_Z = -60;
export const HS: V3 = [230, BANK, 12]; // the Horseshoe's centre (its arc bulges upstream to z = HS - HS_R)
export const HS_R = 40;
/** Prospect Point (the railing by the brink, on the US bank), the engineers' camp upstream, the hook's rock */
export const PP: V3 = [-50, BANK, -4];
export const CAMP: V3 = [-70, BANK, -36];
export const TOE: V3 = [5, LOW + 0.6, 17.5];
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];
/** talus height above LOW at a distance z in front of the face (0 at z = 16) */
export const talusH = (x: number, z: number) => Math.max(0, 11.5 * Math.max(0, 1 - z / 16) ** 1.3 * (1 - 0.25 * Math.abs(Math.sin(x * 0.11 + 1.3)))) ;

// ---------------- the props ----------------
/** flow: the American Falls' water (1 full .. 0.08 a trickle); dry: its channel above (0 water .. 1 bare bed); dam: the
 *  cofferdam built out from the US bank (0..1); tip1/tip2: the two dump trucks' beds; chunk: the small rockfall (0..1
 *  falling, -1 none); slab: the big one; marks: the engineers' paint marks on the bare cliff (0..1); lever: the hook's
 *  switch (0 up, 1 thrown); ropes: the engineers' ropes on the face */
export type Poses = { flow: number; dry: number; dam: number; tip1: number; tip2: number; chunk: number; slab: number; marks: number; lever: number; ropes: boolean; trucks: boolean };
const P0: Poses = { flow: 1, dry: 0, dam: 0, tip1: 0, tip2: 0, chunk: -1, slab: -1, marks: 0, lever: 0, ropes: false, trucks: false };
const ramp = (f: number, a: number, len: number) => clamp01((f - a) / len);
const pulse = (f: number, a: number, up: number, hold: number, down: number) => ramp(f, a, up) * (1 - ramp(f, a + up + hold, down));
export const posesAt = (id: number, f: number): Poses => {
  const p: Poses = { ...P0 };
  if (id === 1) { p.lever = ramp(f, W.switched - 3, 6); p.flow = 1 - 0.92 * smooth((f - W.switched - 2) / 30); }
  if (id === 4) p.chunk = f >= W.snapping - 5 ? clamp01((f - W.snapping + 5) / 16) : -1;
  if (id === 5) p.slab = f >= W.rockfalls - 4 ? clamp01((f - W.rockfalls + 4) / (W.crashed - W.rockfalls + 4)) : -1;
  if (id === 11) { p.trucks = true; p.dam = 0.3 + 0.4 * ramp(f, 683, 132); p.tip1 = pulse(f, W.dumped - 6, 8, 26, 12); p.tip2 = pulse(f, W.rock2 - 8, 8, 20, 10); }
  if (id === 12) { p.trucks = true; p.dam = 0.72 + 0.28 * smooth((f - 815) / 50); }
  if (id === 14) { p.dam = 1; p.flow = 1 - 0.92 * smooth((f - W.american2 + 10) / 46); p.dry = smooth((f - W.swung) / 90); }
  if (id >= 15 && id <= 21) { p.dam = 1; p.flow = 0.08; p.dry = 1; }
  if (id === 16) { p.ropes = true; p.marks = ramp(f, W.mapped - 4, 50); }
  if (id === 17 || id === 19 || id === 20) p.marks = 1;
  if (id === 22) { p.dam = 1 - smooth((f - W.dam2) / 30); p.trucks = f < W.out; p.flow = 0.08 + 0.92 * smooth((f - W.water3 + 6) / 26); p.dry = 1 - smooth((f - W.water3 + 10) / 30); p.marks = 1; }
  return p;
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "aerial" | "point" | "lip" | "slab" | "talus" | "halfcard" | "worry" | "curtain" | "camp" | "trucks"
  | "damwide" | "sandcard" | "swing" | "crowd" | "ropes" | "question" | "reportcard" | "survey" | "prop" | "bookscard" | "return" | "golden" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; space?: boolean; grey?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 67, light: "day", crowd: "hook", sunAz: 150, sunEl: 36 },
  { id: 2, a: 67, b: 176, light: "day", crowd: "aerial", sunAz: 130, sunEl: 45 },
  { id: 3, a: 176, b: 241, light: "day", crowd: "point", sunAz: 120, sunEl: 40 },
  { id: 4, a: 241, b: 292, light: "day", crowd: "lip", sunAz: 150, sunEl: 36 },
  { id: 5, a: 292, b: 356, light: "day", crowd: "slab", sunAz: 150, sunEl: 36 },
  { id: 6, a: 356, b: 427, light: "day", crowd: "talus", sunAz: 150, sunEl: 36 },
  { id: 7, a: 427, b: 489, light: "day", crowd: "halfcard" },
  { id: 8, a: 489, b: 535, light: "day", crowd: "worry", sunAz: 150, sunEl: 36 },
  { id: 9, a: 535, b: 600, light: "day", crowd: "curtain", sunAz: 150, sunEl: 36 },
  { id: 10, a: 600, b: 683, light: "day", crowd: "camp", sunAz: 125, sunEl: 40 },
  { id: 11, a: 683, b: 815, light: "day", crowd: "trucks", sunAz: 125, sunEl: 42 },
  { id: 12, a: 815, b: 896, light: "day", crowd: "damwide", sunAz: 130, sunEl: 45 },
  { id: 13, a: 896, b: 1012, light: "day", crowd: "sandcard" },
  { id: 14, a: 1012, b: 1130, light: "day", crowd: "swing", sunAz: 155, sunEl: 45 },
  { id: 15, a: 1130, b: 1186, light: "day", crowd: "crowd", sunAz: 120, sunEl: 40 },
  { id: 16, a: 1186, b: 1253, light: "day", crowd: "ropes", sunAz: 150, sunEl: 36 },
  { id: 17, a: 1253, b: 1334, light: "day", crowd: "question", sunAz: 150, sunEl: 36 },
  { id: 18, a: 1334, b: 1399, light: "day", crowd: "reportcard" },
  { id: 19, a: 1399, b: 1504, light: "day", crowd: "survey", sunAz: 120, sunEl: 40 },
  { id: 20, a: 1504, b: 1612, light: "day", crowd: "prop", sunAz: 150, sunEl: 36 },
  { id: 21, a: 1612, b: 1729, light: "day", crowd: "bookscard" },
  { id: 22, a: 1729, b: 1808, light: "day", crowd: "return", sunAz: 125, sunEl: 40 },
  { id: 23, a: 1808, b: 1923, light: "golden", crowd: "golden", sunAz: 140, sunEl: 12 },
  { id: 24, a: 1923, b: TOTAL, light: "golden", crowd: "ending", sunAz: 135, sunEl: 10 },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 10, 7: 10, 8: 10, 10: 12, 13: 10, 14: 10, 17: 12, 18: 10, 19: 10, 21: 10, 22: 10, 23: 16 };
export const FLASH_AT = 67;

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
/** a slow crane between two positions */
const crane = (f0: number, p0: V3, p1: V3, look0: V3, look1: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur), L = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  return { pos: L(p0, p1), look: L(look0, look1), fov, roll };
};
/** a crane that is already moving at frame 0 of its shot (the hook: never a static first frame) */
const lift = (f0: number, f1: number, p0: V3, p1: V3, look0: V3, look1: V3, fov: number, roll = 0) => (f: number) => {
  const u = clamp01((f - f0) / (f1 - f0)), k = u * (2 - u) * 0.85 + 0.15 * u; // starts at speed, eases out
  const L = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  return { pos: L(p0, p1), look: L(look0, look1), fov, roll };
};
const R = (o: V3) => (d: V3): V3 => add3(o, d);
const Lo = R([0, LOW, 0]), Up = R([0, TOP, 0]), Pp = R(PP), Cp = R(CAMP);
const CAMS: Record<number, Key[]> = {
  // 1 the hook: low on the gorge floor, the falls roaring, the engineer by his switch; already moving
  1: [{ f: 0, s: lift(0, 70, Lo([7.2, 0.9, 22.0]), Lo([6.9, 1.0, 21.4]), Lo([2.1, 6.8, 7.9]), Lo([2.1, 7.0, 7.9]), 56, 0.03) }],
  // 2 from the air: the giant Horseshoe first, then the glide over Goat Island to its smaller neighbour
  2: [{ f: 63, cut: true, s: cam(63, [262, 46, 128], [232, LOW + 6, 4], 46, -0.03, 0.0015, 0.003) },
    { f: W.smaller - 10, dur: 40, s: cam(W.smaller - 10, [34, 30, 92], [2, LOW + 10, 0], 46, 0.03, 0.0015, 0.003) }],
  // 3 Prospect Point: sightseers at the railing, the brink beyond
  3: [{ f: 170, s: cam(170, Pp([-6, 1.9, -12.5]), Pp([14, 1.2, 1]), 54, 0.03, 0.0026, 0.005) }],
  // 4 the lip: a chunk of the cliff snaps off and drops
  4: [{ f: 236, cut: true, s: cam(236, Lo([-12, 30, 22]), Lo([-17, 19, 0.5]), 40, -0.04, 0.0025, 0.005) }],
  // 5 the face, wide: a huge slab breaks away and crashes to the bottom
  5: [{ f: 287, cut: true, s: cam(287, Lo([18, 8, 62]), Lo([4, 10, 0]), 46, 0.03, 0.0015, 0.004) }],
  // 6 a crane up the pile of boulders, ten stories of it, a tiny man at its foot
  6: [{ f: 351, s: crane(351, Lo([-14, 1.5, 34]), Lo([-12, 15, 30]), Lo([-6, 2.5, 6]), Lo([-6, 12, 2]), 46, 60, -0.03) }],
  7: [{ f: 422, s: SC(422) }],
  // 8 close on the engineer under the falls, worried
  8: [{ f: 484, s: cam(484, Lo([7.4, 3.0, 26.0]), Lo([5.2, 2.7, 17.5]), 38, 0.04, 0.003, 0.006) }],
  // 9 close on the curtain of water hiding the rock
  9: [{ f: 530, cut: true, s: cam(530, Lo([-6, 15, 20]), Lo([-9, 16, 0]), 44, -0.03, 0.003, 0.006) }],
  // 10 the engineers' camp upstream on the US bank: a plan on the table
  10: [{ f: 594, s: cam(594, Cp([4.4, 2.0, 8.6]), Cp([0, 1.0, 0]), 48, 0.03, 0.0026, 0.005) }],
  // 11 the trucks backing out on the growing dam, dumping rock into the river
  11: [{ f: 677, s: cam(677, [AF_X0 + 6, BANK + 7, DAM_Z + 26], [AF_X0 + 26, TOP + 1, DAM_Z], 44, -0.03, 0.0018, 0.004) },
    { f: W.tons - 6, cut: true, s: cam(W.tons - 6, [AF_X0 + 32, TOP + 3.2, DAM_Z + 12], [AF_X0 + 26, TOP + 1.4, DAM_Z], 42, 0.04, 0.003, 0.006) }],
  // 12 from the air: the dam right across the channel, the brink beyond it
  12: [{ f: 809, cut: true, s: cam(809, [-58, 46, -118], [8, TOP, -20], 44, 0.03, 0.0016, 0.004) }],
  13: [{ f: 891, s: SC(891) }],
  // 14 the river swings to the Horseshoe; the American Falls thin to a trickle
  14: [{ f: 1006, s: cam(1006, [120, 70, -120], [150, LOW, 10], 46, -0.03, 0.0014, 0.003) },
    { f: W.american2 - 12, dur: 34, s: cam(W.american2 - 12, [38, 26, 74], [0, LOW + 8, 0], 46, 0.03, 0.002, 0.004) }],
  // 15 crowds walking on the bare riverbed above the dry brink
  15: [{ f: 1124, cut: true, s: cam(1124, Up([12, 4.2, -2]), Up([-2, 1.0, -30]), 50, 0.03, 0.002, 0.005) }],
  // 16 engineers on ropes down the naked cliff, paint marks on every crack
  16: [{ f: 1180, cut: true, s: cam(1180, Lo([-2.6, 15.4, 10.5]), Lo([-3, 15.0, 0.6]), 50, -0.03, 0.0016, 0.004) }],
  // 17 the big question: the engineer on the pile, looking up at it
  17: [{ f: 1247, s: cam(1247, Lo([9.5, 2.4, 25]), Lo([0, 5.5, 4]), 54, 0.03, 0.0012, 0.003) }],
  18: [{ f: 1329, s: SC(1329) }],
  // 19 Prospect Point again: people at the railing over the dry falls
  19: [{ f: 1393, s: cam(1393, Pp([-6.5, 2.0, -12.5]), Pp([14, 1.0, 0]), 54, -0.03, 0.002, 0.004) }],
  // 20 low at the foot: the pile leaning on the cliff
  20: [{ f: 1498, s: crane(1498, Lo([17, 1.8, 30]), Lo([14, 3.0, 25]), Lo([2, 6, 4]), Lo([0, 11, 2]), 44, 90, 0.03) }],
  21: [{ f: 1607, s: SC(1607) }],
  // 22 the brink from Prospect Point: the dam comes out, the water roars back
  22: [{ f: 1723, s: cam(1723, Pp([-4, 2.4, -13]), Pp([16, -1, 2]), 54, 0.03, 0.002, 0.005) }],
  // 23 golden: the falls back, the pile still there, mist and a rainbow
  23: [{ f: 1800, s: cam(1800, Lo([26, 12, 82]), Lo([2, 10, 0]), 46, -0.03, 0.0016, 0.004) }],
  // 24 the engineer at the foot, the falls behind, golden
  24: [{ f: 1917, cut: true, s: cam(1917, Lo([8.2, 2.3, 24.5]), Lo([4.4, 3.8, 15.5]), 48, 0.03, 0.0016, 0.003) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.switched), 0.3], [T(W.problem), 0.25], [T(W.snapping), 0.3], [T(W.crashed), 0.5], [T(W.high), 0.25],
  [T(W.crumbling), 0.3], [T(W.off2), 0.3], [T(W.dumped), 0.35], [T(W.rock2), 0.3], [T(W.through), 0.25], [T(W.trickle), 0.3],
  [T(W.crack), 0.25], [T(W.leave), 0.3], [T(W.fortune), 0.25], [T(W.tips), 0.35], [T(W.roared), 0.45], [T(W.standing), 0.3]];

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
/** where the engineer stands at the foot of the falls (chest height) */
const FOCUS_LEAD: V3 = [TOE[0] + 0.15, TOE[1] + 1.2, TOE[2]];
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 4, focus: () => FOCUS_LEAD }, { f: 63, cInf: 0.6 }, { f: 170, cInf: 5 }, { f: 236, cInf: 2 }, { f: 287, cInf: 1 }, { f: 351, cInf: 2 }, { f: 422, cInf: 10 },
  { f: 484, cInf: 7, focus: () => FOCUS_LEAD }, { f: 530, cInf: 3 }, { f: 594, cInf: 6 }, { f: 677, cInf: 2 }, { f: 809, cInf: 0.6 }, { f: 891, cInf: 10 }, { f: 1006, cInf: 0.6 },
  { f: 1124, cInf: 3 }, { f: 1180, cInf: 2.5 }, { f: 1247, cInf: 3, focus: () => [TOE[0] + 1, TOE[1] + 1.2, TOE[2] + 1.5] }, { f: 1329, cInf: 10 }, { f: 1393, cInf: 5 }, { f: 1498, cInf: 2, focus: () => [TOE[0] + 3.5, TOE[1] + 1.2, TOE[2] + 2] }, { f: 1607, cInf: 10 },
  { f: 1723, cInf: 4 }, { f: 1800, cInf: 0.8 }, { f: 1917, cInf: 3, focus: () => FOCUS_LEAD },
];

export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};

/** near framing objects (our own procedural props, sets.ts fgProp), visible while a <= f < b within one shot */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
/** per-shot fog (near, far) override: the aerials see far */
export const FOG_SHOT: Record<number, [number, number]> = { 2: [120, 1100], 12: [120, 1100], 14: [120, 1100], 23: [120, 1000] };
void add3; void smooth; void easeOut; void HS_R;

