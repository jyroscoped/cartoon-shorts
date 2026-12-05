// Timeline of "Beaten by Nothing" (Regensburg, 1654: Otto von Guericke, mayor of Magdeburg, pumps the air out of two
// copper bowls fitted rim to rim, and two teams of horses cannot pull them apart; a little valve lets the air back in
// and they fall apart): shots timed to the voice words (voice/magdeburg/words.json, frames = s x 30), the props posed
// per frame (the bowls closing, the pump handle, the chains, the valve, the bowls dropping apart), and the camera
// grammar of the earlier shorts: smootherstep glides 18-40 f, every hold creeps in, big reframes are cuts, impacts are
// 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 2068;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/magdeburg/words.json) ----------------
export const W = {
  can: 0, teams: 10, horses: 22, lose: 42, tug: 50, war: 60, against: 79, absolutely: 87, nothing: 105,
  its: 121, y1654: 124, regensburg: 162, germany: 191, most: 221, important: 229, people: 242, empire: 259, watching: 275,
  mayor: 294, otto: 311, guericke: 328, brought: 351, two: 357, copper: 364, bowls: 374, pump: 397, built: 409, himself: 415,
  puts: 436, bowls2: 444, together: 454, rim: 473, rim2: 482, pumps: 503, air: 516, out: 520, inside: 529,
  no: 548, glue: 551, no2: 561, bolts: 567, just: 584, bowls3: 595, touching: 604,
  then: 621, hooks: 626, team: 636, horses2: 645, each: 661, side: 665,
  drivers: 682, shout: 693, horses3: 708, pull: 719, crowd: 735, leans: 746,
  ball: 770, doesnt: 780, open: 788,
  pull2: 805, harder: 811, still: 823, nothing2: 831, horses4: 854, losing: 869, empty: 886, ball2: 896,
  luckily: 912, guericke2: 921, knows: 934, trick: 945, opens: 969, little: 978, valve: 984, air2: 1001, hisses: 1007,
  fall: 1048, apart: 1054,
  unluckily: 1069, horses5: 1089, everyone: 1114, knows2: 1131, lost: 1143, mayor2: 1154, pump2: 1167,
  see: 1184, ball3: 1193, isnt: 1203, held: 1208, inside2: 1231, held2: 1258, outside: 1270,
  air3: 1291, presses: 1294, everything: 1310, usually: 1337, pushes: 1352, same: 1364, inside3: 1374, out2: 1390, never: 1411, feel: 1417,
  suction: 1437, cup: 1449, window: 1459, squeeze: 1480, air4: 1497, out3: 1503, room: 1533, pins: 1542, flat: 1552,
  empty2: 1566, bowls4: 1575, whole: 1595, sky: 1601, squeezes: 1612, together2: 1629, horses6: 1652, cant: 1664, beat: 1672, sky2: 1679,
  guericke3: 1696, kept: 1707, showing: 1713, bowls5: 1730, years: 1744, theyre: 1766, museum: 1784, munich: 1802,
  right: 1820, now: 1826, air5: 1851, pressing: 1860, every: 1874, fingernail: 1883, patch: 1911, you: 1922, weight: 1939, bag: 1951, sugar: 1961,
  you2: 1977, dont: 1979, notice: 1985, because: 1997, pushing: 2007, back: 2018,
};

// ---------------- places ----------------
/** the market square of Regensburg: cobbles inside |x| < 40, |z| < 24; gabled houses all round; the stand for the
 *  Empire's great and good on the north side (front edge at z = TRIB_Z, deck at TRIB_H); the ball in the middle */
export const SQ: V3 = [0, D0, 0];
export const TRIB_Z = -12.5, TRIB_H = 1.7, TRIB_W = 22;
/** the copper ball: centre height above the cobbles, radius; the chains run along x to the teams' bars at +-BAR_X */
export const BALL_Y = 1.25, BALL_R = 0.32, BAR_X = 3.4;
/** the horses of one team: [distance from the middle along x, z]; the left team is the mirror image */
export const HORSES: [number, number][] = [[4.6, -0.75], [4.6, 0.75], [7.2, -0.75], [7.2, 0.75], [9.8, -0.75], [9.8, 0.75]];
/** the table the bowls sit on while he pumps, and the pump beside it */
export const TABLE: V3 = [0, D0, 0];
export const PUMP: V3 = [1.25, D0, 0.35];
/** the museum room (interior set) */
export const ROOM: V3 = [-900, D0, 300];
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "town" | "stand" | "mayor" | "pumpcu" | "bowls" | "pumping" | "seam" | "hookup" | "driver" | "pull"
  | "strain" | "harder" | "losing" | "valve" | "apart" | "laugh" | "ballcard" | "aircard" | "cupcard" | "sky" | "shrug"
  | "show" | "museum" | "finger";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 118, light: "day", crowd: "hook", pool: 0.12 },
  { id: 2, a: 118, b: 290, light: "day", crowd: "town" },
  { id: 3, a: 290, b: 432, light: "day", crowd: "mayor", pool: 0.12 },
  { id: 4, a: 432, b: 618, light: "day", crowd: "bowls", pool: 0.12 },
  { id: 5, a: 618, b: 762, light: "day", crowd: "hookup", pool: 0.12 },
  { id: 6, a: 762, b: 910, light: "day", crowd: "strain", pool: 0.12 },
  { id: 7, a: 910, b: 1066, light: "day", crowd: "valve", pool: 0.12 },
  { id: 8, a: 1066, b: 1180, light: "day", crowd: "laugh", pool: 0.12 },
  { id: 9, a: 1180, b: 1288, light: "day", crowd: "ballcard" },
  { id: 10, a: 1288, b: 1430, light: "day", crowd: "aircard" },
  { id: 11, a: 1430, b: 1562, light: "day", crowd: "cupcard" },
  { id: 12, a: 1562, b: 1693, light: "day", crowd: "sky", pool: 0.12 },
  { id: 13, a: 1693, b: 1763, light: "golden", crowd: "show" },
  { id: 14, a: 1763, b: 1814, light: "day", crowd: "museum", pool: 0.35 },
  { id: 15, a: 1814, b: TOTAL, light: "golden", crowd: "finger" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 9: 8, 10: 8, 11: 8, 12: 8, 13: 12, 14: 10, 15: 12 };
export const FLASH_AT = 118;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the posed props ----------------
const run = (f: number, f0: number, dur: number) => smooth((f - f0) / dur);
export type PropPose = {
  t: number;
  gap: number;      // the bowls' gap (m): 0 = rim to rim
  drop: number;     // 0 hanging .. 1 the two halves fallen apart onto the cobbles
  table: number;    // 1 = on the table (shots 3-4), 0 = hanging between the chains
  chains: number;   // 0 slack on the cobbles .. 1 taut
  shake: number;    // the strain wobble amplitude (m)
  handle: number;   // pump lever angle (rad)
  valve: number;    // valve tap turned 0..1
};
/** pump strokes (shot 4): the lever goes down and up once per 18 f */
const strokes = (f: number, a: number, b: number) => (f < a || f > b ? 0 : 0.5 - 0.5 * Math.cos(((f - a) / 18) * Math.PI * 2));
export const propPose = (id: number, f: number): PropPose => {
  const base: PropPose = { t: f / FPS, gap: 0, drop: 0, table: 0, chains: 1, shake: 0, handle: 0, valve: 0 };
  switch (id) {
    case 1: return { ...base, shake: 0.012 };
    case 2: return { ...base, shake: 0.008 };
    case 3: return { ...base, table: 1, chains: 0, gap: 0.75 };
    case 4: return { ...base, table: 1, chains: 0, gap: 0.75 * (1 - run(f, W.together - 4, 30)), handle: 0.55 * strokes(f, W.pumps - 4, W.no - 4) };
    case 5: return { ...base, chains: f < W.hooks ? 0 : run(f, W.hooks, 40), shake: f > W.pull - 4 ? 0.01 : 0 };
    case 6: return { ...base, shake: f < W.pull2 - 3 ? 0.012 : 0.02 };
    case 7: return { ...base, shake: f < W.apart - 8 ? 0.006 : 0, valve: run(f, W.opens - 2, 16),
      drop: f < W.apart - 8 ? 0 : clamp01((f - (W.apart - 8)) / 9), chains: f < W.apart - 8 ? 1 : 0.4 };
    case 8: return { ...base, drop: 1, chains: 0.3, valve: 1 };
    case 12: return { ...base, shake: 0.014 };
    case 13: return { ...base, table: 1, chains: 0, gap: 0 };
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
const RM = (d: V3): V3 => add3(ROOM, d);
const SC = (f0: number) => (f: number) => dolly(CARD_CAM, CARD_AT, pushK(f, f0, 0.0016), { fov: 40 });
const BY = D0 + BALL_Y;

// 1: hook: both teams straining, low and wide from the front; cut to the ball, close: nothing inside it
const S1a = (f: number) => dolly([15, 1.6, 4.6], [-1, 1.1, -0.8], pushK(f, 0, 0.0024, 0.005), { fov: 52, roll: -0.03 });
const S1b = (f: number) => dolly([0.9, BY + 0.25, 2.3], [0, BY, 0], pushK(f, W.nothing - 3, 0.003, 0.007), { fov: 40, roll: 0.04 });
// 2: high over the square and its roofs, craning down onto the crowd; cut to the stand of the great and good
const S2a = (f: number) => dolly([30, 34, 42], [-4, 1, -6], pushK(f, 114, 0.0024, 0.005), { fov: 50, roll: 0.02 });
const S2b = (f: number) => dolly([5.5, 2.6, -3.6], [0.6, D0 + TRIB_H + 1.3, TRIB_Z - 2.2], pushK(f, W.important - 3, 0.003, 0.006), { fov: 46, roll: -0.04 });
// 3: the mayor at his table with the bowls apart and his pump; cut to the pump, close
const S3a = (f: number) => dolly([-0.4, 1.75, 5.4], [-0.45, 1.35, 0], pushK(f, 286, 0.0026, 0.006), { fov: 46, roll: 0.03 });
const S3b = (f: number) => dolly([PUMP[0] + 2.3, 1.55, PUMP[2] + 2.6], [PUMP[0] - 0.15, 1.25, PUMP[2]], pushK(f, W.pump - 3, 0.003, 0.006), { fov: 42, roll: -0.04 });
// 4: the bowls slide together on the table; cut to him pumping; cut to the seam, close
const S4a = (f: number) => dolly([0.1, 1.95, 3.5], [-0.3, 1.1, 0], pushK(f, 428, 0.0028, 0.006), { fov: 46, roll: -0.03 });
const S4b = (f: number) => dolly([2.9, 1.6, 4.0], [0.7, 1.35, 0.2], pushK(f, W.pumps - 3, 0.0026, 0.006), { fov: 46, roll: 0.04 });
const S4c = (f: number) => dolly([0.55, 1.3, 1.55], [0, 1.05 + 0.32, 0], pushK(f, W.no - 3, 0.0034, 0.007), { fov: 38, roll: -0.04 });
// 5: the teams hooked on, wide; the driver with his whip; low from behind the left team as they pull, the crowd beyond
const S5a = (f: number) => dolly([-6, 4.2, 15], [1, 1.2, 0], pushK(f, 614, 0.0022, 0.005), { fov: 52, roll: 0.02 });
const S5b = (f: number) => dolly([-4.2, 1.85, 5.6], [-6.7, 1.75, 1.9], pushK(f, W.drivers - 3, 0.003, 0.006), { fov: 44, roll: -0.04 });
const S5c = (f: number) => dolly([-15, 1.8, 11.5], [-4.5, 1.5, -0.3], pushK(f, W.pull - 3, 0.0026, 0.006), { fov: 50, roll: 0.03 });
// 6: the ball between taut chains, close; wide from the front as they pull harder; a horse looking back, puzzled
const S6a = (f: number) => dolly([1.4, BY + 0.15, 2.6], [0, BY, 0], pushK(f, 758, 0.003, 0.007), { fov: 40, roll: -0.03 });
const S6b = (f: number) => dolly([-2.8, 1.0, 14.5], [0.6, 1.9, 0], pushK(f, W.pull2 - 3, 0.0026, 0.006), { fov: 56, roll: 0.04 });
const S6c = (f: number) => dolly([6.6, 2.2, 4.4], [9.9, 2.2, 0.75], pushK(f, W.horses4 - 3, 0.003, 0.006), { fov: 44, roll: -0.04 });
// 7: the mayor walks up to the ball; cut to the valve, close, as it opens and the bowls drop
const S7a = (f: number) => dolly([-2.6, 1.7, 5.0], [-0.2, 1.45, 0], pushK(f, 906, 0.0026, 0.006), { fov: 44, roll: 0.03 });
const S7b = (f: number) => dolly([1.1, BY + 0.45, 2.1], [0, BY - 0.25, 0], pushK(f, W.opens - 3, 0.003, 0.007), { fov: 42, roll: -0.03 });
// 8: wide: the horses shamefaced, the crowd laughing; cut to the mayor and his pump
const S8a = (f: number) => dolly([4.5, 2.6, 16], [-1, 1.6, -2], pushK(f, 1062, 0.0024, 0.005), { fov: 54, roll: -0.02 });
const S8b = (f: number) => dolly([2.4, 1.7, 4.2], [0.55, 1.5, 0.6], pushK(f, W.mayor2 - 3, 0.003, 0.006), { fov: 44, roll: 0.04 });
// 12: under the great sky: low looking up past the ball between the teams; cut to a horse looking up at the sky
const S12a = (f: number) => dolly([13, 0.9, 4.8], [-1, BY + 1.6 - 0.9 * glide((f - 1562) / 60), -0.6], pushK(f, 1558, 0.0024, 0.005), { fov: 58, roll: 0.03 });
const S12b = (f: number) => dolly([4.6, 1.7, 8.2], [9.4, 2.6, 0.75], pushK(f, W.horses6 - 3, 0.003, 0.006), { fov: 48, roll: -0.04 });
// 13: golden, years later: the mayor holding his bowls up to another crowd
const S13a = (f: number) => dolly([1.0, 1.6, 3.6], [-0.15, 1.45, -0.3], pushK(f, 1689, 0.0028, 0.006), { fov: 46, roll: 0.03 });
// 14: the museum: the bowls and the pump in their case
const S14a = (f: number) => dolly(RM([2.0, 1.8, 4.2]), RM([-0.4, 1.15, -0.6]), pushK(f, 1759, 0.003, 0.006), { fov: 46, roll: -0.03 });
// 15: golden: a girl in the empty square holds up a fingertip; cut close as she pushes back with a grin; crane up
const S15a = (f: number) => dolly([1.6, 1.25, 4.4], [0, 1.25, 0], pushK(f, 1810, 0.0026, 0.006), { fov: 44, roll: -0.03 });
const S15b = (f: number) => dolly([0.8, 1.05, 2.9], [0, 1.0, 0], pushK(f, W.you2 - 3, 0.003, 0.007), { fov: 40, roll: 0.04 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: W.nothing - 3, cut: true, s: S1b }],
  2: [{ f: 114, s: S2a }, { f: W.important - 3, cut: true, s: S2b }],
  3: [{ f: 286, s: S3a }, { f: W.pump - 3, cut: true, s: S3b }],
  4: [{ f: 428, s: S4a }, { f: W.pumps - 3, cut: true, s: S4b }, { f: W.no - 3, cut: true, s: S4c }],
  5: [{ f: 614, s: S5a }, { f: W.drivers - 3, cut: true, s: S5b }, { f: W.pull - 3, cut: true, s: S5c }],
  6: [{ f: 758, s: S6a }, { f: W.pull2 - 3, cut: true, s: S6b }, { f: W.horses4 - 3, cut: true, s: S6c }],
  7: [{ f: 906, s: S7a }, { f: W.opens - 3, cut: true, s: S7b }],
  8: [{ f: 1062, s: S8a }, { f: W.mayor2 - 3, cut: true, s: S8b }],
  9: [{ f: 1176, s: SC(1176) }],
  10: [{ f: 1284, s: SC(1284) }],
  11: [{ f: 1426, s: SC(1426) }],
  12: [{ f: 1558, s: S12a }, { f: W.horses6 - 3, cut: true, s: S12b }],
  13: [{ f: 1689, s: S13a }],
  14: [{ f: 1759, s: S14a }],
  15: [{ f: 1810, s: S15a }, { f: W.you2 - 3, cut: true, s: S15b }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.nothing), 0.3], [T(W.shout), 0.25], [T(W.open), 0.3], [T(W.harder), 0.3], [T(W.apart), 0.4], [T(W.pump2), 0.3], [T(W.sky2), 0.3], [T(W.sugar), 0.3], [T(W.back), 0.35]];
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
  { f: 0, cInf: 5 },
  { f: W.nothing - 3, cInf: 16 },     // the ball, close
  { f: 114, cInf: 0 },                // the square from high up
  { f: W.important - 3, cInf: 13 },
  { f: 286, cInf: 12 },
  { f: W.pump - 3, cInf: 15 },
  { f: 428, cInf: 14 },
  { f: W.pumps - 3, cInf: 12 },
  { f: W.no - 3, cInf: 18 },
  { f: 614, cInf: 4 },
  { f: W.drivers - 3, cInf: 13 },
  { f: W.pull - 3, cInf: 7 },
  { f: 758, cInf: 16 },
  { f: W.pull2 - 3, cInf: 5 },
  { f: W.horses4 - 3, cInf: 13 },
  { f: 906, cInf: 12 },
  { f: W.opens - 3, cInf: 16 },
  { f: 1062, cInf: 4 },
  { f: W.mayor2 - 3, cInf: 13 },
  { f: 1176, cInf: 10 },              // cards
  { f: 1558, cInf: 8 },
  { f: W.horses6 - 3, cInf: 12 },
  { f: 1689, cInf: 13 },
  { f: 1759, cInf: 13 },              // museum
  { f: 1810, cInf: 13 },
  { f: W.you2 - 3, cInf: 16 },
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
  { a: 0, b: W.nothing - 3, kit: "barrels", pos: [5.4, D0, 10.6], s: 1, yaw: 0.5 },
  { a: 286, b: W.pump - 3, kit: "crates", pos: [-2.7, D0, 3.9], s: 1, yaw: 0.4 },
  { a: 614, b: W.drivers - 3, kit: "post", pos: [-5.2, D0, 12.2], s: 1 },
  { a: W.pull - 3, b: 762, kit: "barrels", pos: [-13.6, D0, 3.3], s: 1, yaw: 0.2 },
  { a: W.pull2 - 3, b: W.horses4 - 3, kit: "post", pos: [-1.7, D0, 12.0], s: 1 },
  { a: 1062, b: W.mayor2 - 3, kit: "crates", pos: [5.6, D0, 13.2], s: 1.1, yaw: 0.8 },
  { a: 1810, b: W.you2 - 3, kit: "barrels", pos: [2.6, D0, 2.6], s: 0.9, yaw: 0.3 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = {
  1: [26, 240], 2: [60, 420], 3: [20, 200], 4: [20, 200], 5: [24, 220], 6: [24, 220], 7: [20, 200], 8: [24, 240],
  12: [30, 260], 13: [30, 300], 15: [30, 320],
};
