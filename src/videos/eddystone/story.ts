// Timeline of "The Lighthouse That Outlived Its Rock" (the Eddystone reef off Plymouth, 1756-1882: John Smeaton's stone
// tower shaped like an oak, its stones cut like jigsaw pieces and locked into the rock; the sea gives up on the tower and
// eats the rock instead; the top half goes home, the bottom half will not): shots timed to the voice words
// (voice/eddystone/words.json, frames = s x 30), the props and the sea posed per frame in hero.ts.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 2046;
export const D0 = 0.2; // ground level of the land sets (m); the sea level is y = 0
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/eddystone/words.json) ----------------
export const W = {
  lighthouse: 4, strong: 28, rock: 54, underneath: 64, gave: 81, up: 88, first: 92,
  eddystone: 112, hide: 139, far: 148, sea: 162, england: 201, ships: 223, smashing: 240, them: 259,
  first2: 272, swept: 307, away: 315, storm: 326, second: 345, wood: 368, burned: 391, down: 401,
  so: 415, y1756: 421, engineer: 465, john: 478, smeaton: 490, what: 522, storm2: 533, never: 547, knock: 553, over: 563,
  oak: 580, tree: 586, drew: 613, tower: 620, like: 630, trunk: 636, wide: 651, heavy: 666, bottom: 678,
  cut: 701, stones: 709, jigsaw: 730, pieces: 741, locked: 765, each: 783, into: 805, rock2: 812, itself: 821,
  meanwhile: 840, navy: 859, kidnapping: 876, workers: 890, sailors: 908, builder: 941, carried: 951, medal: 962, said: 990, please: 1008, dont: 1018, take: 1023, me: 1032,
  luckily: 1043, tower2: 1058, stood: 1068, every: 1081, storm3: 1090, more: 1106, century: 1118, unluckily: 1139, rock3: 1156, didnt: 1166,
  you: 1179, stack: 1201, blocks: 1210, wave: 1236, push: 1264, out: 1272, one: 1279,
  but: 1289, pulling: 1299, piece: 1315, finished: 1335, jigsaw2: 1346, cant: 1367, neighbours: 1398, hold: 1408, on: 1417,
  move: 1430, stone: 1444, sea2: 1464, move2: 1479, them2: 1486, all: 1490,
  held: 1516, sea3: 1540, wore: 1548, away2: 1556, rock4: 1566, instead: 1590, soon: 1610, big: 1629, wave2: 1636, whole: 1652, shake: 1671,
  built: 1690, new: 1698, one2: 1704, door: 1717, took: 1737, old: 1747, apart: 1759, top: 1775, half: 1782, moved: 1790, land: 1807,
  bottom2: 1829, wouldnt: 1852, apart2: 1863, just: 1888, gave2: 1894, up2: 1903,
  still: 1917, there: 1931, right: 1945, next: 1952, replacement: 1965, refusing: 1981, leave: 2000,
};

// ---------------- places ----------------
/** the reef: the tower's foot at the origin of ROCK, its flat top at ROCK_Y */
export const ROCK: V3 = [0, 0, 0], ROCK_Y = 1.7;
/** the next rock, where the new lighthouse goes */
export const ROCK2: V3 = [9.5, 0, -9];
export const OAK: V3 = [2500, D0, 0], YARD: V3 = [2500, D0, 800], QUAY: V3 = [2500, D0, -800], HOE: V3 = [2500, D0, 1600], BEACH: V3 = [2500, D0, 2400];
export const STUDY: V3 = [-2500, D0, 0], PLAY: V3 = [-2500, D0, 700];
export const ROOM_H = 3.6;
export const CARD_AT: V3 = [0, 250, 2500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 6.5];

// ---------------- the tower: an oak-trunk curve ----------------
export const TOWER_H = 13, SPLIT = 5.6;
/** outside radius at height y over its foot */
export const towerR = (y: number) => 1.62 + 1.85 * Math.exp(-y / 2.5);

// ---------------- the sea ----------------
/** a big single wave rolling in: passes z = 0 at frame f0, rolling from +z... or from -x (dir 0 = along +x) */
export type Surge = { f0: number; h: number; w: number; v: number; dir: number };
export const SURGES: Surge[] = [
  { f0: 30, h: 4.2, w: 4.5, v: 0.34, dir: 0 }, { f0: 309, h: 9.5, w: 5.5, v: 0.5, dir: 0 },
  { f0: 1066, h: 4.0, w: 4.5, v: 0.36, dir: 0 }, { f0: 1096, h: 4.3, w: 4.5, v: 0.36, dir: 0 },
  { f0: 1550, h: 3.0, w: 3.5, v: 0.26, dir: 0 }, { f0: 1580, h: 3.2, w: 3.5, v: 0.26, dir: 0 }, { f0: 1634, h: 5.4, w: 4.5, v: 0.38, dir: 0 },
];
/** sea height at (x, z) on frame f, chop = wave amplitude of the shot */
export const seaAt = (x: number, z: number, f: number, chop: number) => {
  const t = f / FPS;
  let y = chop * (0.42 * Math.sin(0.34 * x + 0.11 * z + 1.5 * t) + 0.3 * Math.sin(0.19 * x - 0.42 * z + 1.9 * t + 1.3) + 0.2 * Math.sin(0.75 * x + 0.6 * z - 2.4 * t) + 0.12 * Math.sin(1.3 * x - 0.9 * z + 3.1 * t + 2));
  for (const s of SURGES) {
    const u = f - s.f0; if (Math.abs(u) > 70) continue;
    const d = x - u * s.v; // the crest runs along +x
    y += s.h * Math.exp(-((d / s.w) ** 2)) * Math.exp(-((z / 14) ** 2)) * (u > 0 ? Math.exp(-u / 26) : 1);
  }
  return y;
};
/** the ship in shots 2-3: [x, z, heading tilt]; it strikes the reef at W.smashing */
export const shipAt = (f: number) => {
  const u = clamp01((f - 107) / (W.smashing - 107)), hit = f >= W.smashing;
  return { x: -19.5 + 9.1 * u, z: 3.2, roll: hit ? 0.3 * easeOut((f - W.smashing) / 14) + 0.03 * Math.sin((f - W.smashing) * 0.6) * Math.exp(-(f - W.smashing) / 20) : 0.05 * Math.sin(f / 13), pitch: hit ? 0.2 * easeOut((f - W.smashing) / 8) : 0.05 * Math.sin(f / 17 + 1) };
};
/** how far the tower sways (rad) when a wave hits, shot "shake" */
export const swayAt = (f: number) => (f < 1634 ? 0 : 0.045 * Math.sin((f - 1634) * 0.62) * Math.exp(-Math.max(0, f - 1690) / 20) * smooth((f - 1634) / 5));

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "reef" | "wreck" | "swept" | "burned" | "study" | "ask" | "oak" | "trunk" | "yard" | "lock" | "navy" | "medal" | "stood" | "didnt"
  | "stack" | "jigsaw" | "neighbours" | "course" | "wore" | "shake" | "built" | "hoe" | "stump" | "ending";
/** pool: a lit room by day; storm: grey-green sky, rain, flat light; chop: wave height of the sea */
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; storm?: number; chop?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 107, light: "day", crowd: "hook", sunAz: 120, sunEl: 40, storm: 1, chop: 1.5 },
  { id: 2, a: 107, b: 215, light: "day", crowd: "reef", sunAz: 120, sunEl: 40, chop: 0.55 },
  { id: 3, a: 215, b: 267, light: "day", crowd: "wreck", sunAz: 120, sunEl: 40, chop: 0.8 },
  { id: 4, a: 267, b: 342, light: "day", crowd: "swept", sunAz: 120, sunEl: 40, storm: 1, chop: 1.6 },
  { id: 5, a: 342, b: 413, light: "night", crowd: "burned", sunAz: 120, sunEl: 40, chop: 0.6 },
  { id: 6, a: 413, b: 500, light: "day", crowd: "study", pool: 1 },
  { id: 7, a: 500, b: 575, light: "day", crowd: "ask", pool: 1 },
  { id: 8, a: 575, b: 608, light: "day", crowd: "oak", sunAz: 130, sunEl: 38, storm: 1 },
  { id: 9, a: 608, b: 694, light: "day", crowd: "trunk", sunAz: 130, sunEl: 38 },
  { id: 10, a: 694, b: 760, light: "day", crowd: "yard", sunAz: 125, sunEl: 42 },
  { id: 11, a: 760, b: 838, light: "day", crowd: "lock", sunAz: 125, sunEl: 42, chop: 0.5 },
  { id: 12, a: 838, b: 927, light: "day", crowd: "navy", sunAz: 130, sunEl: 40 },
  { id: 13, a: 927, b: 1041, light: "day", crowd: "medal", sunAz: 130, sunEl: 40 },
  { id: 14, a: 1041, b: 1137, light: "day", crowd: "stood", sunAz: 120, sunEl: 40, storm: 1, chop: 1.5 },
  { id: 15, a: 1137, b: 1177, light: "day", crowd: "didnt", sunAz: 120, sunEl: 40, chop: 0.7 },
  { id: 16, a: 1177, b: 1287, light: "day", crowd: "stack", sunAz: 125, sunEl: 42 },
  { id: 17, a: 1287, b: 1363, light: "day", crowd: "jigsaw", pool: 1 },
  { id: 18, a: 1363, b: 1426, light: "day", crowd: "neighbours" },
  { id: 19, a: 1426, b: 1500, light: "day", crowd: "course", sunAz: 125, sunEl: 46, chop: 0.8 },
  { id: 20, a: 1500, b: 1607, light: "day", crowd: "wore", sunAz: 120, sunEl: 40, storm: 1, chop: 1.2 },
  { id: 21, a: 1607, b: 1681, light: "day", crowd: "shake", sunAz: 120, sunEl: 40, storm: 1, chop: 1.4 },
  { id: 22, a: 1681, b: 1771, light: "day", crowd: "built", sunAz: 125, sunEl: 42, chop: 0.5 },
  { id: 23, a: 1771, b: 1823, light: "day", crowd: "hoe", sunAz: 130, sunEl: 40 },
  { id: 24, a: 1823, b: 1912, light: "day", crowd: "stump", sunAz: 125, sunEl: 42, chop: 0.5 },
  { id: 25, a: 1912, b: TOTAL, light: "golden", crowd: "ending", sunAz: 75, sunEl: 18, chop: 0.5 },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 4: 8, 5: 8, 6: 10, 12: 10, 14: 8, 16: 8, 19: 8, 22: 10, 25: 10 };
export const FLASH_AT = 107;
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
export const Rk = R(ROCK), Ok = R(OAK), Yd = R(YARD), Qy = R(QUAY), Ho = R(HOE), Bc = R(BEACH), St = R(STUDY), Py = R(PLAY);
/** cut keys: [frame, camera] (xfade shots key at a - x/2, cut shots at a) */
const CAMS: Record<number, Key[]> = {
  // 1 hook: the tower in the storm, then down to the rock that has had enough
  1: [{ f: 0, s: cam(0, Rk([5, 5.4, 25]), Rk([0, 8.6, 0]), 50, -0.03, 0.0016, 0.004) }, { f: 44, dur: 30, s: cam(44, Rk([2.2, 4.2, 15.5]), Rk([0.2, 3.6, 0]), 48, 0.03, 0.0022, 0.005) }],
  // 2 the reef on a calm day, a ship coming; 3 it strikes
  2: [{ f: 107, cut: true, s: crane(107, Rk([3, 5.0, 25]), Rk([-5, 3.4, 25]), Rk([-1.5, 2.4, 0]), Rk([-11.0, 3.4, 2]), 52, 84, 0.02) }],
  3: [{ f: 215, cut: true, s: cam(215, Rk([-5.5, 3.6, 21]), Rk([-8.4, 3.7, 2]), 53, -0.05, 0.003, 0.007) }],
  // 4-5 the two lighthouses before
  4: [{ f: 263, s: cam(263, Rk([5, 6.4, 25]), Rk([0, 7.2, 0]), 50, 0.03, 0.0018, 0.004) }],
  5: [{ f: 338, s: cam(338, Rk([-4.5, 4.6, 22]), Rk([0, 6.6, 0]), 50, -0.03, 0.002, 0.005) }],
  // 6-7 Smeaton's study
  6: [{ f: 408, s: cam(408, St([0.75, 1.65, 3.2]), St([0.05, 1.3, -0.8]), 48, 0.03, 0.0022, 0.006) }],
  7: [{ f: 500, cut: true, s: cam(500, St([-0.45, 1.6, 1.8]), St([0.1, 1.52, -1.0]), 46, -0.04, 0.0026, 0.006) }],
  // 8 the oak in the gale; 9 the tower drawn like its trunk
  8: [{ f: 575, cut: true, s: cam(575, Ok([1.5, 2.2, 22]), Ok([-1.2, 5.8, 0]), 50, 0.05, 0.003, 0.007) }],
  9: [{ f: 608, cut: true, s: cam(608, Ok([1.2, 3.0, 27]), Ok([0.1, 6.4, 0]), 50, -0.02, 0.0018, 0.005) }],
  // 10 the stone yard; 11 the first courses on the rock
  10: [{ f: 694, cut: true, s: cam(694, Yd([0.7, 1.95, 7.0]), Yd([0.05, 1.12, 0]), 48, 0.03, 0.0024, 0.006) }],
  11: [{ f: 760, cut: true, s: cam(760, Rk([4.6, 8.8, 14.6]), Rk([0, 2.5, 0.7]), 50, -0.04, 0.0022, 0.006) }],
  // 12-13 the quay: the navy's press gang and the medal
  12: [{ f: 833, s: cam(833, Qy([0.5, 1.75, 7.2]), Qy([-0.1, 1.2, 0]), 48, 0.03, 0.0022, 0.005) }],
  13: [{ f: 927, cut: true, s: cam(927, Qy([-0.4, 1.6, 4.9]), Qy([0.1, 1.3, 0]), 46, -0.03, 0.0026, 0.006) }],
  // 14 a hundred years of storms; 15 the rock cracks
  14: [{ f: 1037, s: cam(1037, Rk([-6, 6.2, 26]), Rk([0, 8.4, 0]), 50, 0.03, 0.0016, 0.004) }],
  15: [{ f: 1137, cut: true, s: cam(1137, Rk([2.6, 4.4, 18.5]), Rk([0.1, 3.5, 1]), 48, -0.05, 0.003, 0.007) }],
  // 16 a stack of blocks on the beach; 17 a finished jigsaw; 18 the pieces hold on (card)
  16: [{ f: 1173, s: cam(1173, Bc([1.3, 1.6, 7.6]), Bc([0.3, 1.15, 0]), 48, 0.03, 0.0022, 0.005) }],
  17: [{ f: 1287, cut: true, s: cam(1287, Py([0.57, 1.58, 4.42]), Py([0.36, 1.2, -0.6]), 50, -0.03, 0.0026, 0.007) }],
  18: [{ f: 1363, cut: true, s: SC(1363) }],
  // 19 one ring of stones seen from above; 20 the sea eats the rock; 21 the gallery shakes
  19: [{ f: 1422, s: cam(1422, Rk([4.4, 11.0, 12.0]), Rk([0, 2.8, 0.2]), 47, 0.04, 0.0022, 0.005) }],
  20: [{ f: 1500, cut: true, s: cam(1500, Rk([3.0, 5.0, 23]), Rk([0.1, 3.9, 0]), 50, -0.03, 0.0022, 0.005) }],
  21: [{ f: 1607, cut: true, s: cam(1607, Rk([3.6, 14.2, 13.5]), Rk([0, 14.6, 0]), 48, 0.05, 0.0024, 0.006) }],
  // 22 the new lighthouse next door; 23 the top half on the Hoe; 24 the bottom half
  22: [{ f: 1676, s: cam(1676, Rk([-8, 7.5, 33]), Rk([3.7, 10.2, -4]), 52, -0.02, 0.0014, 0.004) }],
  23: [{ f: 1771, cut: true, s: cam(1771, Ho([1.6, 2.2, 23]), Ho([0, 4.7, 0]), 52, 0.03, 0.003, 0.007) }],
  24: [{ f: 1823, cut: true, s: cam(1823, Rk([1.4, 4.6, 19.5]), Rk([0, 3.9, 0]), 50, -0.03, 0.002, 0.005) }],
  // 25 sunset: the stump beside its replacement
  25: [{ f: 1907, s: crane(1907, Rk([-2.6, 3.8, 15.5]), Rk([-8.5, 6.6, 33]), Rk([0.2, 4.2, 0]), Rk([3.9, 9.4, -4]), 50, 96, 0.02) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.gave), 0.3], [T(W.smashing), 0.6], [T(W.swept), 0.5], [T(W.locked), 0.4], [T(W.kidnapping), 0.2], [T(W.stood), 0.4], [T(W.storm3 + 6), 0.4],
  [T(W.didnt), 0.6], [T(W.push + 4), 0.4], [T(W.held), 0.3], [T(W.wave2), 0.5], [T(W.land), 0.5], [T(W.gave2), 0.25]];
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
  { f: 0, cInf: 2 }, { f: 408, cInf: 9 }, { f: 500, cInf: 12 }, { f: 575, cInf: 3 }, { f: 694, cInf: 10 }, { f: 760, cInf: 5 }, { f: 833, cInf: 8 }, { f: 927, cInf: 11 },
  { f: 1037, cInf: 2 }, { f: 1137, cInf: 4 }, { f: 1173, cInf: 9 }, { f: 1287, cInf: 11 }, { f: 1363, cInf: 10 }, { f: 1422, cInf: 4 }, { f: 1500, cInf: 2 },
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
  { a: 694, b: 760, kit: "tools", pos: [YARD[0] - 0.55, D0, YARD[2] + 2.6], s: 1, yaw: 0.3 },
  { a: 838, b: 927, kit: "barrel", pos: [QUAY[0] + 1.35, D0, QUAY[2] + 3.2], s: 1, yaw: 0.4 },
  { a: 1177, b: 1287, kit: "bucket", pos: [BEACH[0] - 0.75, D0, BEACH[2] + 2.9], s: 1, yaw: 0.2 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 1: [26, 190], 2: [40, 700], 3: [40, 700], 4: [26, 190], 5: [40, 500], 8: [30, 260], 9: [40, 420], 11: [40, 600],
  14: [26, 190], 15: [40, 600], 19: [40, 600], 20: [26, 220], 21: [30, 240], 22: [50, 800], 23: [40, 500], 24: [40, 600], 25: [60, 900] };
