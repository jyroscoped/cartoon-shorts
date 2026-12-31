// Timeline of "Breakfast on a Tightrope" (1859: the French acrobat Charles Blondin and his rope over the Niagara gorge):
// shots timed to the voice words (voice/blondin/words.json, frames = s x 30), the walker on the rope posed per frame, and
// the camera grammar of the earlier shorts: smootherstep glides, every hold creeps in, big reframes are cuts.
// World layout (metres): the gorge runs along z between x = -60 and 60, the falls close it at z ~ -100, the rims lie at
// y = 0 and the river at y = LOW. The rope crosses it diagonally from A (far left) to B (near right), so that someone
// walking toward the lens has the falls behind him and his pole across the frame.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 1912;
export const D0 = 0; // the rims' ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/blondin/words.json) ----------------
export const W = {
  thisman: 0, cooked: 19, omelette: 28, tightrope: 44, high: 68, niagara: 86,
  in59: 114, french: 158, blondin: 191, came: 205, famous: 219, waterfalls: 231,
  other: 257, admired: 274, view: 290, blondin2: 308, wanted: 320, walk: 329, across: 336,
  so: 354, stretched: 360, rope: 370, gorge: 385, longer: 407, football: 428, sixteen: 455, up: 478,
  all: 486, carried: 492, pole: 529, thousands: 542, watch: 573,
  partway: 592, sat: 614, lowered: 643, line: 651, boat: 678, pulled: 690, bottle: 701,
  drink: 725, strolled: 740, too: 789, easy: 796, again: 827, blindfolded: 838, pushing: 878, wheelbarrow: 887,
  carried2: 914, stove: 928, lit: 948, fire: 952, made: 970, omelette2: 979,
  when: 996, ran: 1001, things: 1015, carry: 1026, he: 1042, manager: 1059,
  luckily: 1080, harry: 1092, exactly: 1120, told: 1150, unluckily: 1166, when2: 1196, wobble: 1202, you: 1222, wobble2: 1225, too2: 1234,
  yousee: 1248, secret: 1261, pole2: 1278, balance: 1292, pencil: 1303, finger: 1319, falls: 1338, once: 1349,
  broom: 1373, tips: 1383, slowly: 1390, catch: 1416, weight: 1432, far: 1444, middle: 1457, hard: 1474, turn: 1483,
  so2: 1499, long: 1506, pole3: 1514, still: 1536, wobbled: 1544, slowly2: 1567, fix: 1585,
  crossed: 1602, again2: 1624, again3: 1636, never: 1657, fell: 1663, named: 1686, house: 1698,
  and: 1723, omelette3: 1728, lowered2: 1753, passengers: 1768, boat2: 1792,
  nobody: 1804, knows: 1814, tipped: 1829, blondin3: 1844, never2: 1869, did: 1877,
};

// ---------------- places ----------------
export const LOW = -46, EDGE = 60, TOP = -1.2;
/** the rope's two ends (on timber A-frames at the rims), its sag */
export const A: V3 = [-63, 2.4, -76], B: V3 = [63, 2.4, 76], SAG = 5;
const LEN = Math.hypot(B[0] - A[0], B[2] - A[2]);
/** unit vectors: U along the rope (the way he walks, toward the lens), N to screen right when he walks toward us */
export const U: V3 = [(B[0] - A[0]) / LEN, 0, (B[2] - A[2]) / LEN], N: V3 = [U[2], 0, -U[0]];
export const ropeAt = (s: number): V3 => [A[0] + (B[0] - A[0]) * s, A[1] - 4 * SAG * s * (1 - s), A[2] + (B[2] - A[2]) * s];
/** a point near the rope: `fwd` metres along it, `side` to screen right, `up` */
export const RP = (s: number, fwd = 0, side = 0, up = 0): V3 => {
  const p = ropeAt(s + fwd / LEN), q = ropeAt(s);
  return [q[0] + U[0] * fwd + N[0] * side, (Math.abs(fwd) < 3 ? p[1] : q[1]) + up, q[2] + U[2] * fwd + N[2] * side];
};
/** the lookout on the near right rim (the falls behind it), the park of the demonstrations, the house in London */
export const OV: V3 = [61.7, 0, 60], PARK: V3 = [0, 0, 3000], TURN: V3 = [30, 0, 3000], HOUSE: V3 = [600, 0, 3000];
const S7 = 0.47;
/** the tour boat: its deck, right under the walker of shots 7 and 23 */
export const BOAT: V3 = [ropeAt(S7)[0] + 0.6, LOW, ropeAt(S7)[2] + 0.4], DECK = 1.75;

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "arrive" | "view" | "stretch" | "pole" | "crowd" | "bottle" | "drink" | "easy" | "blind" | "barrow" | "stove" | "heap" | "manager"
  | "harry" | "wobble" | "secret" | "pencil" | "weights" | "fix" | "golden" | "house" | "lower" | "purse" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 112, light: "day", crowd: "hook" },
  { id: 2, a: 112, b: 255, light: "day", crowd: "arrive" },
  { id: 3, a: 255, b: 352, light: "day", crowd: "view" },
  { id: 4, a: 352, b: 484, light: "day", crowd: "stretch" },
  { id: 5, a: 484, b: 540, light: "day", crowd: "pole" },
  { id: 6, a: 540, b: 590, light: "day", crowd: "crowd" },
  { id: 7, a: 590, b: 716, light: "day", crowd: "bottle" },
  { id: 8, a: 716, b: 762, light: "day", crowd: "drink" },
  { id: 9, a: 762, b: 809, light: "day", crowd: "easy" },
  { id: 10, a: 809, b: 863, light: "golden", crowd: "blind" },
  { id: 11, a: 863, b: 907, light: "day", crowd: "barrow" },
  { id: 12, a: 907, b: 992, light: "day", crowd: "stove" },
  { id: 13, a: 992, b: 1040, light: "day", crowd: "heap" },
  { id: 14, a: 1040, b: 1077, light: "day", crowd: "manager" },
  { id: 15, a: 1077, b: 1164, light: "day", crowd: "harry" },
  { id: 16, a: 1164, b: 1246, light: "day", crowd: "wobble" },
  { id: 17, a: 1246, b: 1290, light: "day", crowd: "secret" },
  { id: 18, a: 1290, b: 1430, light: "day", crowd: "pencil" },
  { id: 19, a: 1430, b: 1497, light: "day", crowd: "weights" },
  { id: 20, a: 1497, b: 1598, light: "day", crowd: "fix" },
  { id: 21, a: 1598, b: 1676, light: "golden", crowd: "golden" },
  { id: 22, a: 1676, b: 1721, light: "golden", crowd: "house" },
  { id: 23, a: 1721, b: 1802, light: "day", crowd: "lower" },
  { id: 24, a: 1802, b: 1842, light: "day", crowd: "purse" },
  { id: 25, a: 1842, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 4: 8, 9: 8, 10: 8, 11: 8, 13: 8, 18: 8, 20: 8, 21: 10, 22: 10, 23: 10, 25: 8 };
export const FLASH_AT = 112;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the walker on the rope ----------------
export const CUT4B = W.longer - 3, CUT4C = W.sixteen - 6, CUT7B = W.lowered - 3, CUT7C = W.pulled - 4, CUT12 = W.lit - 4, CUT18 = W.broom - 5, CUT2 = W.famous - 4, CUT3 = W.blondin2 - 4;
/** s: where on the rope; sit: he sits on it; speed: m/s (0 = standing); roll: his lean about the rope (rad); pole: he holds it */
export type Rig = { s: number; sit: boolean; speed: number; roll: number; pole: boolean };
/** a wobble that rings and is caught: amplitude a from frame f0, period p frames */
const ring = (f: number, f0: number, a: number, p: number, d: number) => (f < f0 ? 0 : a * Math.sin(((f - f0) * 2 * Math.PI) / p) * Math.exp(-(f - f0) / d));
export const rigAt = (id: number, f: number): Rig | null => {
  const c = SHOTS[id - 1], t = (f - c.a) / FPS, go = (s: number, v: number, roll = 0.02 * Math.sin(f * 0.13), pole = true): Rig => ({ s: s + (v * t) / LEN, sit: false, speed: v, roll, pole });
  const still = (s: number, roll = 0.018 * Math.sin(f * 0.1), pole = false): Rig => ({ s, sit: false, speed: 0, roll, pole });
  switch (c.crowd) {
    case "hook": return still(0.5);
    case "stretch": return f >= CUT4C ? null : null;
    case "pole": return go(0.1, 0.9);
    case "bottle": return { s: S7, sit: f >= W.sat - 6, speed: 0, roll: f >= W.sat - 6 ? 0.02 * Math.sin(f * 0.08) : 0.02 * Math.sin(f * 0.13), pole: f < W.sat - 6 };
    case "drink": return f < W.strolled - 4 ? { s: S7, sit: true, speed: 0, roll: 0.02 * Math.sin(f * 0.08), pole: false } : { ...go(S7, 1.0), s: S7 + (0.9 * (f - W.strolled + 4)) / FPS / LEN };
    case "blind": return go(0.55, 0.8, 0.05 * Math.sin(f * 0.16));
    case "barrow": return go(0.6, 1.0, 0.03 * Math.sin(f * 0.18), false);
    case "stove": return f < CUT12 ? go(0.42, 0.7, 0.05 * Math.sin(f * 0.17)) : still(0.5);
    case "manager": return go(0.32, 0.6, 0.03 * Math.sin(f * 0.15));
    case "harry": return go(0.34, 0.45, 0.025 * Math.sin(f * 0.13));
    case "wobble": return go(0.37, 0.0, 0.02 * Math.sin(f * 0.13) + ring(f, W.wobble - 3, 0.24, 22, 46) + ring(f, W.wobble2 - 3, 0.2, 22, 60));
    case "secret": return go(0.55, 0.0, 0.02 * Math.sin(f * 0.1));
    case "fix": return go(0.45, 0.35, 0.02 * Math.sin(f * 0.1) + (f < W.wobbled - 4 ? 0 : 0.17 * Math.sin(((f - W.wobbled + 4) * 2 * Math.PI) / 62) * (1 - smooth((f - W.fix + 6) / 14))));
    case "golden": return go(0.5, 1.0);
    case "lower": return { s: S7, sit: true, speed: 0, roll: 0.02 * Math.sin(f * 0.08), pole: false };
    case "ending": return still(0.52, 0.02 * Math.sin(f * 0.12) + ring(f, W.never2 - 8, 0.13, 20, 12), true);
    default: return null;
  }
};
/** his feet (standing) or seat (sitting) in the world */
export const rigPos = (r: Rig): V3 => ropeAt(r.s);

export type PropPose = { t: number; id: number; f: number; cam: V3 };
/** [near, far] haze of the wide open shots */
const HIGH: [number, number] = [130, 900];
export const FOG_SHOT: Record<number, [number, number]> = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 20, 21, 23, 24, 25].map((k) => [k, HIGH]));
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
const at = (o: V3) => (d: V3): V3 => add3(o, d);
const O = at(OV), P = at(PARK), Q = at(TURN), H = at(HOUSE), BO = at(BOAT);
/** a camera that travels along with the walker (offsets [forward, side, up] from his feet) while creeping in */
const along = (id: number, f0: number, pos: V3, look: V3, fov: number, roll = 0, rate = 0.0024, punch = 0.005) => (f: number): Shot => {
  const s = rigAt(id, Math.max(f, SHOTS[id - 1].a - 6))?.s ?? 0.5;
  return dolly(RP(s, ...pos), RP(s, ...look), pushK(f, f0, rate, punch), { fov, roll });
};
/** the frame of shots 7 and 23: the boat at the bottom, the line, the tiny man on the rope at the top */
const drop = (f0: number, roll: number) => cam(f0, BO([9, 13, 34]), BO([0, 23.5, 0]), 72, roll, 0.0022, 0.003);

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: a man, a stove and an omelette; then back and up: it is all standing on a rope
  1: [{ f: 0, s: along(1, 0, [3.5, -1.15, 1.95], [0.35, 0.05, 1.12], 49, -0.04, 0.003, 0.006) }, { f: W.tightrope - 4, dur: 30, s: along(1, W.tightrope, [13, -7.6, 8.2], [-1, 0.3, -2.0], 56, 0.05, 0.002) }],
  // 2 he comes to see the falls
  2: [{ f: 112, s: cam(112, O([2.7, 1.75, 6.9]), O([0.1, 1.5, 0]), 48, 0.03) }, { f: CUT2, cut: true, s: cam(CUT2, [30, 15, 44], [-14, -14, -100], 54, -0.03, 0.003, 0.005) }],
  // 3 everybody admires; he measures the gap
  3: [{ f: 255, s: cam(255, O([2.3, 1.75, 7.5]), O([0.15, 1.45, 0]), 50, -0.03) }, { f: CUT3, cut: true, s: cam(CUT3, O([1.7, 1.6, 3.7]), O([-0.05, 1.75, 0]), 48, 0.05, 0.003, 0.007) }],
  // 4 the rope across; its length from the air; its height from the river
  4: [{ f: 348, s: cam(348, [74, 7.5, 93], [28, -3, 30], 52, 0.03, 0.0026, 0.004) }, { f: CUT4B, cut: true, s: cam(CUT4B, [118, 74, 62], [0, -16, -14], 56, -0.05, 0.0028, 0.004) }, { f: CUT4C, cut: true, s: cam(CUT4C, [16, LOW + 3, 42], [-4, -20, -8], 74, 0.04, 0.003, 0.005) }],
  // 5 only a pole
  5: [{ f: 484, s: along(5, 484, [6.4, -2.0, 2.3], [0, 0.05, 1.25], 52, -0.03, 0.003, 0.006) }],
  // 6 thousands of people
  6: [{ f: 540, s: cam(540, [-47, 4.2, -58], [-66, 1.0, -78], 50, 0.03, 0.0032, 0.006) }],
  // 7 he sits down; the line to the boat; the bottle
  7: [{ f: 590, s: along(7, 590, [4.6, -1.7, 1.9], [0, 0.05, 1.15], 50, 0.03) }, { f: CUT7B, cut: true, s: drop(CUT7B, -0.03) }, { f: CUT7C, cut: true, s: along(7, CUT7C, [3.5, -1.0, 1.35], [0, 0.18, 0.72], 48, 0.05, 0.003, 0.007) }],
  // 8 a drink; on he goes
  8: [{ f: 716, s: along(8, 716, [3.4, -1.2, 1.3], [0, 0.05, 0.85], 47, -0.03, 0.003, 0.006) }, { f: W.strolled - 4, cut: true, s: along(8, W.strolled - 4, [7.4, -3.6, 3.2], [0, 0.1, 0.9], 52, 0.04, 0.003, 0.005) }],
  // 9 too easy
  9: [{ f: 757, s: cam(757, O([2.0, 1.65, 4.6]), O([0.05, 1.6, 0]), 48, -0.04, 0.003, 0.007) }],
  // 10 blindfolded
  10: [{ f: 805, s: along(10, 805, [4.4, -1.7, 1.75], [0, 0.0, 1.25], 48, 0.05, 0.003, 0.006) }],
  // 11 the wheelbarrow
  11: [{ f: 859, s: along(11, 859, [6.2, -3.1, 2.3], [0.6, 0.0, 0.95], 48, -0.05, 0.003, 0.006) }],
  // 12 the stove on his back; lit; the omelette
  12: [{ f: 907, s: along(12, 907, [4.9, -1.8, 1.5], [0, 0.0, 1.35], 50, 0.04, 0.003, 0.005) }, { f: CUT12, cut: true, s: along(12, CUT12, [3.4, -1.7, 1.75], [0.45, 0.0, 1.0], 50, -0.05, 0.003, 0.007) }],
  // 13 nothing left to carry ... except
  13: [{ f: 988, s: cam(988, O([2.1, 1.75, 6.0]), O([0.1, 1.45, 0]), 50, 0.03, 0.003, 0.006) }],
  // 14 his manager
  14: [{ f: 1040, s: along(14, 1040, [6.2, -2.3, 1.6], [0, 0.0, 1.35], 52, -0.05, 0.004, 0.008) }],
  // 15 Harry did as he was told
  15: [{ f: 1077, s: along(15, 1077, [3.7, -1.2, 1.95], [0, 0.0, 1.62], 46, 0.03, 0.0028, 0.006) }],
  // 16 when I wobble, you wobble
  16: [{ f: 1164, cut: true, s: along(16, 1164, [3.0, -0.6, 2.05], [0, 0.0, 1.8], 44, -0.04) }, { f: W.when2 - 6, cut: true, s: along(16, W.when2 - 6, [6.4, -2.0, 1.9], [0, 0.0, 1.25], 52, 0.03, 0.0028, 0.005) }],
  // 17 the secret: the whole pole
  17: [{ f: 1246, s: along(17, 1246, [11.5, -4.4, 2.9], [0, 0.0, 0.9], 50, -0.03, 0.003, 0.006) }],
  // 18 the pencil; the broom
  18: [{ f: 1286, s: cam(1286, P([0.7, 1.65, 4.2]), P([0.12, 1.5, 0]), 46, 0.03, 0.0026, 0.005) }, { f: CUT18, cut: true, s: cam(CUT18, P([-0.8, 1.45, 5.8]), P([0.05, 1.75, 0]), 48, -0.04, 0.0026, 0.005) }],
  // 19 weights near the middle, weights far from it
  19: [{ f: 1430, cut: true, s: cam(1430, Q([0.5, 1.75, 8.6]), Q([0, 1.5, 0]), 52, 0.03, 0.0028, 0.005) }],
  // 20 a slow wobble, caught
  20: [{ f: 1493, s: along(20, 1493, [8.4, -3.0, 2.4], [0, 0.0, 1.05], 50, 0.03, 0.0022, 0.004) }],
  // 21 again and again, in the evening
  21: [{ f: 1592, s: along(21, 1592, [17, -10, 5.5], [0, 0.4, 0.2], 48, -0.04, 0.0028, 0.004) }],
  // 22 Niagara House
  22: [{ f: 1670, s: cam(1670, H([-2.6, 1.7, 11.0]), H([0.2, 2.7, 0]), 52, 0.03, 0.003, 0.006) }],
  // 23 breakfast goes down to the boat
  23: [{ f: 1716, s: along(23, 1716, [3.6, -1.2, 1.4], [0, 0.12, 0.72], 48, 0.03, 0.003) }, { f: W.lowered2 - 6, cut: true, s: drop(W.lowered2 - 6, 0.03) }],
  // 24 did they tip?
  24: [{ f: 1802, cut: true, s: cam(1802, BO([3.4, DECK + 1.9, 8.2]), BO([2.5, DECK + 1.35, 1.7]), 48, -0.04, 0.003, 0.006) }],
  // 25 he never did
  25: [{ f: 1838, s: along(25, 1838, [4.4, -1.5, 1.6], [0, 0.0, 1.3], 48, 0.03, 0.0024, 0.005) }, { f: W.did + 2, dur: 32, s: along(25, W.did, [12, -6.4, 3.6], [0, 0.2, 0.6], 52, -0.02) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.tightrope), 0.35], [T(W.across), 0.3], [T(W.sixteen), 0.3], [T(W.bottle), 0.35], [T(W.blindfolded), 0.35], [T(W.wheelbarrow), 0.35], [T(W.fire), 0.4], [T(W.omelette2), 0.35], [T(W.manager), 0.5], [T(W.wobble), 0.45], [T(W.wobble2), 0.45], [T(W.pole2), 0.35], [T(W.falls), 0.4], [T(W.house), 0.3], [T(W.tipped), 0.35]];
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
  { f: 0, cInf: 9 }, { f: W.tightrope - 4, dur: 24, cInf: 0 }, { f: 112, cInf: 5 }, { f: CUT2, cInf: 0 }, { f: 255, cInf: 5 }, { f: CUT3, cInf: 11 }, { f: 352, cInf: 0 },
  { f: 484, cInf: 5 }, { f: 540, cInf: 3 }, { f: 590, cInf: 7 }, { f: CUT7B, cInf: 0 }, { f: CUT7C, cInf: 11 }, { f: 716, cInf: 11 }, { f: W.strolled - 4, cInf: 3 }, { f: 762, cInf: 9 },
  { f: 809, cInf: 9 }, { f: 863, cInf: 6 }, { f: 907, cInf: 7 }, { f: CUT12, cInf: 10 }, { f: 992, cInf: 7 }, { f: 1040, cInf: 6 }, { f: 1077, cInf: 12 }, { f: 1164, cInf: 14 }, { f: W.when2 - 6, cInf: 6 },
  { f: 1246, cInf: 2 }, { f: 1290, cInf: 11 }, { f: CUT18, cInf: 8 }, { f: 1430, cInf: 6 }, { f: 1497, cInf: 3 }, { f: 1598, cInf: 0 }, { f: 1676, cInf: 3 }, { f: 1721, cInf: 10 }, { f: W.lowered2 - 6, cInf: 0 },
  { f: 1802, cInf: 9 }, { f: 1842, cInf: 9 }, { f: W.did + 2, dur: 26, cInf: 0 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i < DOF.length - 1 && f >= DOF[i + 1].f) i++;
  const d = DOF[i], k = d.dur && i ? smooth((f - d.f) / d.dur) : 1;
  return { focus: d.focus, cInf: i ? DOF[i - 1].cInf + (d.cInf - DOF[i - 1].cInf) * k : d.cInf };
};

// ---------------- near framing objects (world positions) ----------------
export type Fg = { kit: string; pos: V3; a: number; b: number; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { kit: "trunk", pos: O([-0.75, 0, 2.9]), a: 112, b: CUT2, s: 1.0, yaw: 0.4 },
  { kit: "post", pos: O([-1.9, 0, 3.4]), a: 255, b: CUT3, s: 1.0 },
  { kit: "coil", pos: [70.6, 0, 86.5], a: 348, b: CUT4B, s: 1.2 },
  { kit: "coil", pos: O([-1.6, 0, 2.6]), a: 988, b: 1040, s: 0.8 },
  { kit: "plant_bushLarge", pos: P([-1.7, 0, 1.5]), a: CUT18, b: 1430, s: 0.9 },
  { kit: "plant_bushDetailed", pos: H([3.0, 0, 4.5]), a: 1670, b: 1726, s: 1.0 },
];
