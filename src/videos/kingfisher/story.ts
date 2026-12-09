import type { LightName } from "../../engine/lights";
// Timeline of "The Librarian Who Measured the World" (about 240 BC: Eratosthenes, chief librarian at Alexandria, hears
// that at noon on the longest day the sun shines straight down a well at Syene; on that day at noon a stick in
// Alexandria casts a small shadow, about one fiftieth of a circle; the surveyors' 5,000 stadia times 50 gives the
// Earth's girth; his colleagues nickname him Beta): shots timed to the voice words (voice/shadow/words.json, frames =
// s x 30), the stick and its shadow posed per frame, and the camera grammar of the earlier shorts: smootherstep glides,
// every hold creeps in, big reframes are cuts, impacts are 7-frame kicks.
export const FPS = 30;
export const TOTAL = 1945;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/shadow/words.json) ----------------
export const W = {
  over: 0, librarian: 35, measured: 51, whole: 60, earth: 68, with: 85, stick: 91,
  name: 110, eratosthenes: 121, ran: 161, great: 170, library: 176, alexandria: 193, egypt: 218,
  day: 241, heard: 250, strange: 256, story: 267, south: 281,
  syene: 299, noon: 322, longest: 333, year: 351, sunlight: 368, straight: 385, down: 393, deep: 399, well: 406,
  no: 418, shadow: 421, all: 434, sun: 451, directly: 463, overhead: 473,
  so: 491, same: 502, noon2: 516, eratosthenes2: 536, stood: 556, stick2: 562, alexandria2: 574,
  cast: 601, shadow2: 610, small: 628, but: 644, definitely: 649, shadow3: 662,
  luckily: 680, easy: 704, measure: 714,
  unluckily: 729, sun2: 746, two2: 765, different: 769, shadows: 776, unless: 798, ground: 806, curved: 818,
  see: 837, sun3: 847, far: 859, away: 866, rays: 880, arrive: 896, side: 904, side2: 916,
  push: 932, pencils: 941, flat: 958, table: 965, both: 989, stand: 995, straight2: 1003, up2: 1011,
  push2: 1019, orange: 1036, lean: 1063, apart: 1068, earth2: 1087, orange2: 1099,
  shadow5: 1120, leaned: 1127, seven: 1140, degrees: 1147, fiftieth: 1181, full: 1196, circle: 1202,
  trip: 1223, alexandria3: 1234, syene2: 1255, fiftieth2: 1288, way: 1303, round: 1310, whole2: 1318, world: 1325,
  surveyors: 1341, walking: 1354, perfectly: 1368, even: 1387, steps: 1392, paced: 1404, five: 1430, stadia: 1452,
  fifty: 1469, times: 1476, five2: 1485, two4: 1514, hundred: 1518, thousand4: 1536, stadia2: 1545, round2: 1574,
  nobody: 1591, knows: 1606, exactly: 1611, long: 1631, stadium: 1641, guesses: 1671, remarkably: 1696, close: 1716,
  other: 1738, scholars: 1742, thank: 1755, nicknamed: 1772, beta: 1786, second: 1801, best: 1809, everything: 1819,
  second2: 1836, best2: 1842, measuring: 1858, planet: 1869, stick3: 1885,
};

// ---------------- places ----------------
/** Alexandria: a courtyard (white houses round it, the Library's portico on its north side at z = PZ) */
export const SQ: V3 = [0, D0, 0];
export const PZ = -40;
/** where Eratosthenes plants his stick in the courtyard (stick STICK_H m tall) */
export const STICK: V3 = [3, D0, -12];
export const STICK_H = 1.5;
/** Syene: a desert village with a deep well (radius WELL_R, WELL_D deep); the surveyors' road runs past it */
export const WELL: V3 = [600, D0, 400];
export const WELL_R = 0.9, WELL_D = 4.0;
/** the Library reading room (one room plan, scrolls on the shelves) */
export const ROOM: V3 = [-900, D0, -700];
export const ROOM_H = 4.4;
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];

// ---------------- the stick ----------------
/** stick: 0 = none, 0..1 = being pushed into the ground, 1 = standing; shadow: its length on the ground (m, drawn away
 *  from the camera's sun); sun: the bright disc at the bottom of the well (0..1) */
export type Poses = { stick: number; shadow: number; sun: number; held: boolean };
const NOP: Poses = { stick: 0, shadow: 0, sun: 0, held: false };
/** a cartoon noon shadow: the real one at 7.2 degrees is 0.19 m on a 1.5 m stick; drawn a touch longer so it reads */
export const NOON_SHADOW = 0.34;
export const posesAt = (id: number, f: number): Poses => {
  switch (id) {
    case 6: case 7: return { ...NOP, sun: 1 };
    case 8: return { ...NOP, stick: f < W.stick2 - 8 ? 0 : smooth((f - (W.stick2 - 8)) / 10), shadow: 0 };
    case 9: return { ...NOP, stick: 1, shadow: NOON_SHADOW * easeOut((f - (W.shadow2 - 4)) / 14) };
    case 10: case 19: return { ...NOP, stick: 1, shadow: NOON_SHADOW };
    case 21: return { ...NOP, stick: 1, shadow: 2.6 };
    default: return NOP;
  }
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "name" | "libext" | "heard" | "syene" | "well" | "noshadow" | "plant" | "shadow" | "luckily"
  | "twocard" | "rayscard" | "pencilcard" | "orangecard" | "anglecard" | "tripcard" | "surveyors" | "fiftycard" | "nobody" | "beta" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 104, light: "day", crowd: "hook" },
  { id: 2, a: 104, b: 176, light: "day", crowd: "name", pool: 0.3 },
  { id: 3, a: 176, b: 236, light: "day", crowd: "libext" },
  { id: 4, a: 236, b: 296, light: "day", crowd: "heard", pool: 0.3 },
  { id: 5, a: 296, b: 388, light: "day", crowd: "syene" },
  { id: 6, a: 388, b: 416, light: "day", crowd: "well" },
  { id: 7, a: 416, b: 490, light: "day", crowd: "noshadow" },
  { id: 8, a: 490, b: 594, light: "day", crowd: "plant" },
  { id: 9, a: 594, b: 678, light: "day", crowd: "shadow" },
  { id: 10, a: 678, b: 728, light: "day", crowd: "luckily" },
  { id: 11, a: 728, b: 832, light: "day", crowd: "twocard" },
  { id: 12, a: 832, b: 928, light: "day", crowd: "rayscard" },
  { id: 13, a: 928, b: 1016, light: "day", crowd: "pencilcard" },
  { id: 14, a: 1016, b: 1116, light: "day", crowd: "orangecard" },
  { id: 15, a: 1116, b: 1216, light: "day", crowd: "anglecard" },
  { id: 16, a: 1216, b: 1338, light: "day", crowd: "tripcard" },
  { id: 17, a: 1338, b: 1466, light: "day", crowd: "surveyors" },
  { id: 18, a: 1466, b: 1588, light: "day", crowd: "fiftycard" },
  { id: 19, a: 1588, b: 1722, light: "day", crowd: "nobody" },
  { id: 20, a: 1722, b: 1834, light: "day", crowd: "beta", pool: 0.3 },
  { id: 21, a: 1834, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 10, 4: 10, 5: 14, 8: 14, 11: 10, 12: 8, 13: 8, 14: 8, 15: 8, 16: 8, 17: 10, 18: 10, 19: 10, 20: 12, 21: 16 };
export const FLASH_AT = 104;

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
const R = (o: V3) => (d: V3): V3 => add3(o, d);
const Rm = R(ROOM), Wl = R(WELL), Sq = R(SQ), St = R(STICK);
/** a slow crane between two positions */
const crane = (f0: number, p0: V3, p1: V3, look0: V3, look1: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur), L = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  return { pos: L(p0, p1), look: L(look0, look1), fov, roll };
};
/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: Eratosthenes in the courtyard holding up his stick, the Library behind; push in on "stick"
  1: [{ f: 0, s: cam(0, Sq([4.2, 1.5, -7.0]), Sq([2.2, 1.7, -12.6]), 46, -0.04, 0.0022, 0.006) },
    { f: W.with - 4, dur: 18, s: cam(W.with - 4, Sq([3.6, 1.6, -9.0]), Sq([2.4, 1.6, -12.6]), 42, -0.03, 0.002, 0.004) }],
  // 2 the reading room: Eratosthenes with a scroll among the shelves
  2: [{ f: 100, s: cam(100, Rm([1.4, 1.5, 2.8]), Rm([-0.8, 1.4, -1.6]), 48, 0.03, 0.002, 0.005) }],
  // 3 the Library from the courtyard: a crane up its portico
  3: [{ f: 172, s: crane(172, Sq([6, 1.6, 6]), Sq([2, 7, 16]), Sq([0, 6, PZ]), Sq([0, 14, PZ]), 54, 64, 0.02) }],
  // 4 a traveller whispers the story from the south
  4: [{ f: 232, s: cam(232, Rm([0.4, 1.4, 3.3]), Rm([-0.45, 1.5, -0.85]), 46, -0.03, 0.002, 0.005) }],
  // 5 Syene: the well in the desert village at noon
  5: [{ f: 292, s: cam(292, Wl([3.6, 1.8, 7.2]), Wl([0, 1.0, 0]), 50, 0.03, 0.0018, 0.004) }],
  // 6 straight down the well: the sun in the water at the bottom
  6: [{ f: 388, cut: true, s: (f) => ({ pos: Wl([0.05, 2.6 - 0.006 * (f - 388), 0.35]), look: Wl([0, -WELL_D + 0.2, 0]), fov: 50, roll: 0.02 * (f - 388) / 28 }) }],
  // 7 a villager by the well at noon: no shadow at all; the sun overhead
  7: [{ f: 412, s: cam(412, Wl([2.6, 1.2, 4.4]), Wl([1.4, 1.4, 1.2]), 48, -0.03, 0.002, 0.005) }],
  // 8 Alexandria at noon: Eratosthenes pushes his stick into the ground
  8: [{ f: 486, s: cam(486, St([2.4, 1.5, 4.8]), St([0.2, 1.2, 0]), 48, 0.03, 0.002, 0.005) }],
  // 9 low by the stick's foot: a small shadow grows out of it
  9: [{ f: 590, cut: true, s: cam(590, St([0.5, 1.25, 2.3]), St([-0.3, 0.3, -0.1]), 46, -0.03, 0.0018, 0.004) },
    { f: W.small - 4, dur: 18, s: cam(W.small - 4, St([0.25, 0.95, 1.4]), St([-0.22, 0.05, -0.1]), 42, -0.03, 0.0016, 0.004) }],
  // 10 Eratosthenes measures it, beaming
  10: [{ f: 674, s: cam(674, St([-1.6, 1.3, 3.6]), St([0.2, 0.9, -0.2]), 46, -0.03, 0.0018, 0.005) }],
  11: [{ f: 724, s: SC(724) }],
  12: [{ f: 828, s: SC(828) }],
  13: [{ f: 924, s: SC(924) }],
  14: [{ f: 1012, s: SC(1012) }],
  15: [{ f: 1112, s: SC(1112) }],
  16: [{ f: 1212, s: SC(1212) }],
  // 17 the surveyors pacing the desert road in step
  17: [{ f: 1334, s: (f) => ({ pos: Wl([-14 + 0.045 * (f - 1334), 1.4, 9.0]), look: Wl([-12 + 0.05 * (f - 1334), 1.1, 2.0]), fov: 50, roll: 0.03 }) }],
  18: [{ f: 1462, s: SC(1462) }],
  // 19 the courtyard: Eratosthenes and the scholars at the stick, a shrug
  19: [{ f: 1584, s: cam(1584, St([1.6, 1.5, 5.6]), St([-0.35, 1.3, 0]), 50, 0.03, 0.002, 0.005) }],
  // 20 the reading room: the scholars give him his nickname
  20: [{ f: 1718, s: cam(1718, Rm([2.0, 1.5, 3.6]), Rm([-0.4, 1.3, -0.4]), 50, -0.03, 0.002, 0.005) },
    { f: W.beta - 4, dur: 16, s: cam(W.beta - 4, Rm([0.4, 1.5, 2.6]), Rm([-0.9, 1.5, -0.6]), 44, -0.03, 0.002, 0.004) }],
  // 21 golden: Eratosthenes by his stick, a long evening shadow, the medal on his chest
  21: [{ f: 1830, s: cam(1830, St([2.6, 1.4, 4.2]), St([-0.5, 1.1, -0.6]), 50, -0.03, 0.0014, 0.004) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.stick), 0.3], [T(W.library), 0.25], [T(W.strange), 0.2], [T(W.down), 0.2], [T(W.overhead), 0.2],
  [T(W.stick2), 0.35], [T(W.definitely), 0.25], [T(W.unluckily), 0.25], [T(W.curved), 0.25], [T(W.apart), 0.2], [T(W.fiftieth), 0.2],
  [T(W.steps), 0.2], [T(W.round2), 0.25], [T(W.close), 0.2], [T(W.beta), 0.35], [T(W.second), 0.25], [T(W.stick3), 0.35]];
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
  { f: 0, cInf: 6 }, { f: 100, cInf: 8 }, { f: 172, cInf: 2 }, { f: 232, cInf: 8 }, { f: 292, cInf: 4 }, { f: 388, cInf: 3 },
  { f: 412, cInf: 6 }, { f: 486, cInf: 6 }, { f: 590, cInf: 12 }, { f: 674, cInf: 7 }, { f: 724, cInf: 10 }, { f: 1334, cInf: 4 },
  { f: 1462, cInf: 10 }, { f: 1584, cInf: 6 }, { f: 1718, cInf: 8 }, { f: 1830, cInf: 7 },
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
  { a: 412, b: 490, kit: "barrels", pos: Wl([3.1, 0, 3.4]), s: 0.9, yaw: 0.5 },
  { a: 674, b: 728, kit: "barrels", pos: St([-1.9, 0, 2.7]), s: 0.8, yaw: 0.3 },
  { a: 1584, b: 1722, kit: "barrels", pos: St([-1.6, 0, 3.6]), s: 0.9, yaw: 0.8 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 3: [80, 600], 5: [60, 500], 17: [60, 500] };
