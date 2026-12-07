// Timeline of "Slower Than Watching Paint Dry" (1927: Thomas Parnell pours hot pitch into a sealed glass funnel in
// Brisbane, waits three years, snips it open; drops fall in 1938 and 1947 with nobody watching; from 1961 John
// Mainstone keeps it, misses 1979 over a weekend and 1988 stepping out for a drink; in 2000 a camera loses power; the
// funnel wins an Ig Nobel in 2005; in 2014 the ninth drop touches down without letting go): shots timed to the voice
// words (voice/pitch/words.json, frames = s x 30), the funnel and its drop posed per frame, and the camera grammar of
// the earlier shorts: smootherstep glides, every hold creeps in, big reframes are cuts, impacts are 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 1920;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/pitch/words.json) ----------------
export const W = {
  slowest: 5, watched: 50,
  y1927: 68, brisbane: 106, professor: 128, parnell: 145, students: 174, strange: 191,
  heats: 214, pitch: 236, pours: 254, funnel: 288, settle: 308,
  three: 324, years: 337,
  snips: 359, open: 375, waits: 392, drop: 401,
  eight: 417, y1938: 434, first: 460, falls: 472, nobody: 493, sees: 503,
  second: 521, comes: 532, y1947: 539, nobody2: 575, either: 601,
  y1961: 615, mainstone: 662, takes: 675, funnel2: 687,
  ready: 706, patient: 719, watching: 736,
  y1979: 759, waits2: 794, week: 804, goes: 810, home: 815, weekend: 830, misses: 845,
  y1988: 866, steps: 891, out: 897, drink: 904, course: 924, falls2: 932,
  so: 951, point: 978, camera: 985,
  luckily: 1005, y2000: 1018, rolling: 1056, drop2: 1072, close: 1084,
  unluckily: 1101, power: 1116, out2: 1130, camera2: 1146, dark: 1162,
  you: 1176, pitch2: 1184, looks: 1194, solid: 1199,
  hit: 1215, hammer: 1224, shatters: 1240, glass: 1256,
  but: 1273, liquid: 1286, thick: 1328, glacier: 1351, creeping: 1362, valley: 1377,
  give: 1394, decade: 1405, gravity: 1431, stretches: 1439, fat: 1457, drop3: 1465,
  y2005: 1479, funnel3: 1517, wins: 1525, nobel: 1543, prize: 1552, nothing: 1596, happen: 1612,
  y2014: 1629, ninth: 1660, drop4: 1668, finally: 1674, reaches: 1686, bottom: 1696, gently: 1719, never: 1731, lets: 1742, go: 1747,
  nearly: 1761, hundred: 1768, years2: 1775, nine: 1790, drops: 1798,
  still: 1818, nobody3: 1828, seen: 1847, fall: 1856,
};

// ---------------- places ----------------
/** a storybook square: the university town in 1927 (shot 2) */
export const SQ: V3 = [0, D0, 0];
export const TRIB_Z = -12.5, TRIB_H = 1.7, TRIB_W = 22;
/** the interiors (one plan): Parnell's lecture room by day and by night, Mainstone's office by day and in the evening */
export const ROOM: V3 = [-900, D0, 300], ROOM2: V3 = [-900, D0, -300], ROOM3: V3 = [-900, D0, 900], ROOM4: V3 = [-900, D0, -900];
export const ROOMS: V3[] = [ROOM, ROOM2, ROOM3, ROOM4];
/** the river (Mainstone's weekend, shot 12): water along x at RIVER z; the staithe on the camera side near rel. x = STAITHE */
export const RIVER: V3 = [700, D0, 700];
export const RIVER_W = 16, STAITHE = -60, WATER_Y = 0.05;
/** the sea set is kept from the earlier short but unused */
export const SEA: V3 = [-700, D0, 1400];
export const CLIFF_Z = -250, BEACH_Z = -232;
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];
/** the funnel's little table (rel. each room): top at TABLE_Y; the stem tip at TIP_Y, the beaker floor at PILE_Y */
export const FUN: V3 = [-0.5, 0, -1.0];
export const TABLE_Y = 0.9, TIP_Y = 1.45, PILE_Y = 0.94, MOUTH_Y = 1.75;
/** the video camera on its tripod (rel. ROOM2 / ROOM4), aimed at the funnel; the chair in front of the funnel */
export const TRIPOD: V3 = [0.5, 0, 0.3], CHAIR: V3 = [0.3, 0, 0.9];

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "town" | "class" | "heats" | "years" | "snips" | "first" | "second" | "takes" | "ready" | "week" | "weekend"
  | "misses" | "drink" | "falls2" | "camera" | "rolling" | "power" | "dark" | "solidcard" | "liquidcard" | "decadecard" | "prize" | "ninth"
  | "nine" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 64, light: "day", crowd: "hook", pool: 0.35 },
  { id: 2, a: 64, b: 126, light: "day", crowd: "town" },
  { id: 3, a: 126, b: 208, light: "day", crowd: "class", pool: 0.35 },
  { id: 4, a: 208, b: 320, light: "day", crowd: "heats", pool: 0.35 },
  { id: 5, a: 320, b: 352, light: "day", crowd: "years", pool: 0.35 },
  { id: 6, a: 352, b: 414, light: "day", crowd: "snips", pool: 0.35 },
  { id: 7, a: 414, b: 516, light: "lamp", crowd: "first" },
  { id: 8, a: 516, b: 610, light: "day", crowd: "second", pool: 0.35 },
  { id: 9, a: 610, b: 700, light: "day", crowd: "takes", pool: 0.35 },
  { id: 10, a: 700, b: 750, light: "day", crowd: "ready", pool: 0.35 },
  { id: 11, a: 750, b: 808, light: "day", crowd: "week", pool: 0.35 },
  { id: 12, a: 808, b: 842, light: "day", crowd: "weekend" },
  { id: 13, a: 842, b: 862, light: "day", crowd: "misses", pool: 0.35 },
  { id: 14, a: 862, b: 920, light: "day", crowd: "drink", pool: 0.35 },
  { id: 15, a: 920, b: 948, light: "day", crowd: "falls2", pool: 0.35 },
  { id: 16, a: 948, b: 1000, light: "day", crowd: "camera", pool: 0.35 },
  { id: 17, a: 1000, b: 1098, light: "lamp", crowd: "rolling" },
  { id: 18, a: 1098, b: 1128, light: "lamp", crowd: "power" },
  { id: 19, a: 1128, b: 1172, light: "night", crowd: "dark" },
  { id: 20, a: 1172, b: 1270, light: "day", crowd: "solidcard" },
  { id: 21, a: 1270, b: 1390, light: "day", crowd: "liquidcard" },
  { id: 22, a: 1390, b: 1474, light: "day", crowd: "decadecard" },
  { id: 23, a: 1474, b: 1622, light: "day", crowd: "prize", pool: 0.35 },
  { id: 24, a: 1622, b: 1756, light: "day", crowd: "ninth", pool: 0.35 },
  { id: 25, a: 1756, b: 1810, light: "day", crowd: "nine", pool: 0.35 },
  { id: 26, a: 1810, b: TOTAL, light: "golden", crowd: "ending", pool: 0.4 },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 10, 5: 8, 6: 8, 7: 12, 8: 12, 9: 12, 11: 10, 12: 8, 14: 10, 16: 8, 17: 10, 20: 10, 21: 8, 22: 8, 23: 12, 24: 12, 26: 14 };
export const FLASH_AT = 64;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
/** which room a shot plays in (0..3 = ROOMS index), -1 outside */
export const roomOf = (id: number) => (id === 1 ? 1 : id <= 6 || id === 8 ? 0 : id === 7 ? 2 : id >= 17 && id <= 19 ? 3 : id === 2 || id === 12 || (id >= 20 && id <= 22) ? -1 : 1);

// ---------------- the funnel and its drop ----------------
/** fill: pitch level in the funnel 0..1; open: the stem tip cut; len: the hanging drop below the tip (m);
 *  fall: 0..1 the drop falling into the beaker (then pile + 1); pile: drops already in the beaker; touch: the 2014 drop
 *  stretched down to the pile; web: the cobweb over the sealed funnel; cam: the video camera on its tripod (0 none,
 *  1 there, 2 its red light on) */
export type Drip = { fill: number; open: boolean; len: number; fall: number; pile: number; touch: number; web: number; cam: number };
const fallAt = (f: number, f0: number) => clamp01((f - f0) / 7);
export const dripAt = (id: number, f: number): Drip => {
  const d: Drip = { fill: 1, open: true, len: 0.06, fall: 0, pile: 8, touch: 0, web: 0, cam: 0 };
  switch (id) {
    case 1: return { ...d, len: 0.05 + 0.002 * Math.sin(f * 0.05) };
    case 3: return { ...d, fill: 0, open: false, len: 0, pile: 0 };
    case 4: return { ...d, fill: smooth((f - W.pours + 4) / 50), open: false, len: 0, pile: 0 };
    case 5: return { ...d, open: false, len: 0, pile: 0, web: smooth((f - 322) / 26) };
    case 6: { const o = f >= W.snips - 1; return { ...d, open: o, len: o ? 0.012 * smooth((f - W.snips) / 30) : 0, pile: 0 }; }
    case 7: return { ...d, len: 0.07 + 0.11 * smooth((f - 414) / 56), fall: fallAt(f, W.falls - 2), pile: 0 };
    case 8: return { ...d, len: 0.08 + 0.1 * smooth((f - 516) / 40), fall: fallAt(f, W.y1947 + 6), pile: 1 };
    case 9: case 10: return { ...d, len: 0.04, pile: 3 };
    case 11: case 12: return { ...d, len: 0.16, pile: 5 };
    case 13: return { ...d, len: 0.18, fall: fallAt(f, W.misses - 2), pile: 5 };
    case 14: return { ...d, len: 0.15 + 0.03 * smooth((f - 862) / 50), pile: 6 };
    case 15: return { ...d, len: 0.18, fall: fallAt(f, W.falls2 - 2), pile: 6 };
    case 16: return { ...d, len: 0.05, pile: 7, cam: 1 };
    case 17: return { ...d, len: 0.12 + 0.06 * smooth((f - W.drop2) / 24), pile: 7, cam: 2 };
    case 18: return { ...d, len: 0.18, pile: 7, cam: f >= W.out2 - 2 ? 1 : 2 };
    case 19: return { ...d, len: 0.18, pile: 7, cam: 1 };
    case 23: return { ...d, len: 0.07, pile: 8 };
    case 24: return { ...d, len: 0.12, pile: 8, touch: smooth((f - W.finally) / 40) };
    case 25: return { ...d, len: 0.12, pile: 8, touch: 1 };
    case 26: return { ...d, len: 0.12, pile: 8, touch: 1 };
    default: return d;
  }
};

// ---------------- the posed props ----------------
export type PropPose = { t: number; id: number; f: number; room: number; drip: Drip; dark: number };
export const propPose = (id: number, f: number): PropPose =>
  ({ t: f / FPS, id, f, room: roomOf(id), drip: dripAt(id, f), dark: id === 19 ? 1 : id === 18 ? smooth((f - W.out2 + 3) / 3) : 0 });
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
const Rm = (o: V3) => (d: V3): V3 => add3(o, d);
const A = Rm(ROOM), B = Rm(ROOM2), C = Rm(ROOM3), Dn = Rm(ROOM4), L = Rm(RIVER), Q = Rm(SQ);
/** a point near the funnel in room r: offsets from the funnel's stem tip */
const tipOf = (o: V3, d: V3 = [0, 0, 0]): V3 => [o[0] + FUN[0] + d[0], o[1] + TIP_Y + d[1], o[2] + FUN[2] + d[2]];
/** a slow crane between two positions */
const crane = (f0: number, p0: V3, p1: V3, look: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur);
  return { pos: [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u] as V3, look, fov, roll };
};
const S0 = STAITHE;

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: very close on the hanging drop, then pull back to the students staring at it
  1: [{ f: 0, s: cam(0, tipOf(ROOM2, [0.54, -0.02, 0.31]), tipOf(ROOM2, [0, -0.06, 0]), 30, -0.03, 0.002, 0.004) },
    { f: W.watched - 12, cut: true, s: cam(W.watched - 12, B([1.6, 1.8, 3.4]), B([-0.4, 1.3, -0.6]), 46, 0.03, 0.003, 0.006) }],
  // 2 the town in 1927: a slow crane down over the square to the university's stand
  2: [{ f: 60, s: crane(60, Q([6, 14, 34]), Q([3, 4, 24]), Q([0, 3, -10]), 48, 60, -0.02) }],
  // 3 the lecture room: Parnell at the front, the students in rows
  3: [{ f: 122, s: cam(122, A([1.0, 1.6, 2.6]), A([-1.2, 1.3, -1.4]), 42, 0.02) }, { f: W.students - 4, cut: true, s: cam(W.students - 4, A([0.6, 1.6, 1.4]), A([-1.0, 1.5, -1.0]), 38, -0.03, 0.003, 0.008) }],
  // 4 he heats the pitch and pours it into the funnel: close on the funnel filling
  4: [{ f: 204, s: cam(204, A([-2.4, 1.6, 1.6]), A([-1.5, 1.3, -0.2]), 46, -0.03) }, { f: W.pours - 4, cut: true, s: cam(W.pours - 4, tipOf(ROOM, [0.4, 0.3, 0.9]), tipOf(ROOM, [0, 0.18, 0]), 34, 0.03, 0.002, 0.005) }],
  // 5 three years: the sealed funnel under a cobweb
  5: [{ f: 316, s: cam(316, tipOf(ROOM, [-0.3, 0.2, 0.75]), tipOf(ROOM, [0, 0.15, 0]), 34, -0.03, 0.003, 0.004) }],
  // 6 the snip, then Parnell settles down to wait
  6: [{ f: 348, s: cam(348, tipOf(ROOM, [0.25, 0.0, 0.5]), tipOf(ROOM, [0, -0.02, 0]), 30, 0.03, 0.003, 0.008) }, { f: W.waits - 6, cut: true, s: cam(W.waits - 6, A([2.6, 1.4, 0.4]), A([0.3, 0.85, 0.8]), 44, -0.02) }],
  // 7 1938, at night: the empty room, the drop falls with nobody there
  7: [{ f: 410, s: cam(410, C([1.8, 1.6, 2.8]), C([-0.5, 1.2, -1.0]), 44, 0.02, 0.0015, 0.003) }, { f: W.first - 6, cut: true, s: cam(W.first - 6, tipOf(ROOM3, [0.35, -0.2, 1.15]), tipOf(ROOM3, [0, -0.27, 0]), 34, -0.03, 0.002, 0.006) },
    { f: W.nobody - 4, cut: true, s: cam(W.nobody - 4, C([1.2, 1.4, 2.6]), C([0.3, 1.0, 0.6]), 42, 0.03) }],
  // 8 1947: Parnell lecturing with his back to the funnel; the drop falls behind him
  8: [{ f: 512, s: cam(512, A([1.6, 1.6, 2.6]), A([-0.6, 1.4, -1.0]), 42, -0.02) }, { f: W.nobody2 - 4, cut: true, s: cam(W.nobody2 - 4, tipOf(ROOM, [0.35, -0.2, 1.15]), tipOf(ROOM, [0, -0.27, 0]), 34, 0.03, 0.002, 0.006) }],
  // 9 1961: Mainstone's office; he takes the funnel over
  9: [{ f: 606, s: cam(606, B([2.4, 1.8, 3.4]), B([-0.4, 1.3, -0.8]), 46, 0.02) }, { f: W.takes - 4, cut: true, s: cam(W.takes - 4, B([0.9, 1.6, 1.4]), B([-0.3, 1.45, -0.7]), 38, -0.03, 0.003, 0.008) }],
  // 10 ready / patient / watching: three close-ups
  10: [{ f: 696, s: cam(696, B([1.5, 1.35, 3.2]), B([1.0, 1.2, 0.9]), 32, 0.03, 0.003, 0.008) },
    { f: W.patient - 4, cut: true, s: cam(W.patient - 4, B([0.5, 1.3, 3.2]), B([1.0, 1.2, 0.9]), 30, -0.03, 0.003, 0.008) },
    { f: W.watching - 4, cut: true, s: cam(W.watching - 4, B([1.05, 1.25, 2.6]), B([1.0, 1.22, 0.9]), 26, 0.0, 0.004, 0.01) }],
  // 11 1979: waiting all week (wide, the chair, the drop)
  11: [{ f: 746, s: cam(746, B([2.8, 1.4, 0.5]), B([0.3, 0.85, 0.8]), 46, -0.02, 0.0015, 0.003) }],
  // 12 the weekend: Mainstone fishing on the staithe
  12: [{ f: 804, s: cam(804, L([S0 + 3, 1.3, 15.8]), L([S0 + 0.2, 1.4, 10.6]), 40, 0.03) }],
  // 13 the drop falls in the empty office
  13: [{ f: 838, s: cam(838, tipOf(ROOM2, [0.3, -0.2, 1.15]), tipOf(ROOM2, [0, -0.27, 0]), 34, -0.03, 0.002, 0.006) }],
  // 14 1988: he steps out for a drink, past the lens toward the door
  14: [{ f: 858, s: cam(858, B([2.8, 1.6, 2.6]), B([0.4, 1.3, 0.4]), 44, 0.02) }],
  // 15 of course it falls
  15: [{ f: 916, s: cam(916, tipOf(ROOM2, [-0.35, -0.2, 1.1]), tipOf(ROOM2, [0, -0.27, 0]), 34, 0.03, 0.002, 0.008) }],
  // 16 the video camera goes up on its tripod
  16: [{ f: 944, s: cam(944, B([2.6, 1.6, 3.2]), B([0.3, 1.2, -0.2]), 44, -0.02) }],
  // 17 2000, evening: the camera rolling, close on the drop as it gets close
  17: [{ f: 996, s: cam(996, Dn([1.9, 1.5, 1.6]), Dn([0.2, 1.3, -0.4]), 42, 0.02) }, { f: W.drop2 - 6, cut: true, s: cam(W.drop2 - 6, tipOf(ROOM4, [0.3, -0.12, 0.8]), tipOf(ROOM4, [0, -0.22, 0]), 32, -0.03, 0.002, 0.006) }],
  // 18 unluckily: Mainstone by the camera as the lights die
  18: [{ f: 1094, s: cam(1094, Dn([1.4, 1.65, 2.6]), Dn([0.7, 1.55, 0.7]), 36, 0.03, 0.003, 0.008) }],
  // 19 dark: only his eyes and the dead camera
  19: [{ f: 1124, s: cam(1124, Dn([1.3, 1.65, 2.4]), Dn([0.7, 1.55, 0.7]), 34, -0.03, 0.002, 0.004) }],
  20: [{ f: 1168, s: SC(1168) }],
  21: [{ f: 1266, s: SC(1266) }],
  22: [{ f: 1386, s: SC(1386) }],
  // 23 2005: the prize on the funnel table, Mainstone beaming; then deadpan, nothing happens
  23: [{ f: 1470, s: cam(1470, B([2.0, 1.6, 2.8]), B([0.15, 1.2, -1.2]), 44, -0.02) }, { f: W.nothing - 12, cut: true, s: cam(W.nothing - 12, B([1.0, 1.7, 2.6]), B([0.1, 1.55, -0.2]), 36, 0.03, 0.002, 0.004) }],
  // 24 2014: close on the ninth drop reaching down, touching, not letting go
  24: [{ f: 1618, s: cam(1618, B([1.5, 1.6, 2.6]), B([-0.4, 1.3, -0.8]), 40, 0.02) }, { f: W.ninth - 6, cut: true, s: cam(W.ninth - 6, tipOf(ROOM2, [0.3, -0.2, 0.75]), tipOf(ROOM2, [0, -0.3, 0]), 32, -0.03, 0.002, 0.006) }],
  // 25 nearly a hundred years: crane up and back from the beaker
  25: [{ f: 1752, s: crane(1752, tipOf(ROOM2, [0.2, -0.35, 0.6]), tipOf(ROOM2, [0.6, 0.3, 1.6]), tipOf(ROOM2, [0, -0.3, 0]), 36, 54, 0.02) }],
  // 26 golden: students crowded round the funnel, staring; hold on the hanging drop
  26: [{ f: 1806, s: cam(1806, B([1.3, 1.6, 3.1]), B([-0.5, 1.3, -0.8]), 44, -0.02, 0.0015, 0.003) },
    { f: W.seen - 8, cut: true, s: cam(W.seen - 8, tipOf(ROOM2, [0.35, -0.15, 1.05]), tipOf(ROOM2, [0, -0.25, 0]), 34, 0.03, 0.002, 0.004) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.strange), 0.15], [T(W.snips), 0.25], [T(W.falls), 0.3], [T(W.nobody), 0.15], [T(W.misses), 0.3],
  [T(W.falls2), 0.35], [T(W.out2), 0.35], [T(W.shatters), 0.4], [T(W.prize), 0.25], [T(W.bottom), 0.15], [T(W.fall), 0.15]];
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
  { f: 0, cInf: 16 }, { f: W.watched - 12, cInf: 8 }, { f: 60, cInf: 3 }, { f: 122, cInf: 8 }, { f: W.students - 4, cInf: 12 },
  { f: 204, cInf: 10 }, { f: W.pours - 4, cInf: 16 }, { f: 316, cInf: 16 }, { f: 348, cInf: 18 }, { f: W.waits - 6, cInf: 9 },
  { f: 410, cInf: 6 }, { f: W.first - 6, cInf: 16 }, { f: W.nobody - 4, cInf: 8 }, { f: 512, cInf: 8 }, { f: W.nobody2 - 4, cInf: 16 },
  { f: 606, cInf: 7 }, { f: W.takes - 4, cInf: 12 }, { f: 696, cInf: 14 }, { f: 746, cInf: 7 }, { f: 804, cInf: 11 }, { f: 838, cInf: 16 },
  { f: 858, cInf: 8 }, { f: 916, cInf: 16 }, { f: 944, cInf: 9 }, { f: 996, cInf: 9 }, { f: W.drop2 - 6, cInf: 16 }, { f: 1094, cInf: 13 },
  { f: 1168, cInf: 10 }, { f: 1470, cInf: 8 }, { f: W.nothing - 12, cInf: 12 }, { f: 1618, cInf: 8 }, { f: W.ninth - 6, cInf: 16 },
  { f: 1752, cInf: 14 }, { f: 1806, cInf: 8 }, { f: W.seen - 8, cInf: 18 },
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
  { a: 122, b: W.students - 4, kit: "books", pos: A([1.2, 0.0, 2.2]), s: 1.0, yaw: 0.3 },
  { a: 606, b: W.takes - 4, kit: "books", pos: B([1.7, 0.0, 2.4]), s: 1.0, yaw: -0.4 },
  { a: 804, b: 842, kit: "post", pos: L([S0 + 2.2, 0.47, 13.6]), s: 1.0 },
  { a: 944, b: 1000, kit: "books", pos: B([1.4, 0.0, 1.7]), s: 1.0, yaw: 0.5 },
  { a: 1806, b: W.seen - 8, kit: "books", pos: B([1.3, 0.0, 2.3]), s: 1.0, yaw: 0.2 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 2: [60, 420], 12: [60, 420] };
void smooth; void easeOut; void TRIB_H; void TRIB_W; void TRIB_Z; void CHAIR; void TRIPOD; void MOUTH_Y; void PILE_Y; void TABLE_Y;
