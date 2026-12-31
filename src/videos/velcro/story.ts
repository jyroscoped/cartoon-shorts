// Timeline of "The Dog Behind Velcro" (1940s Switzerland: George de Mestral, his dog and a coat full of burrs):
// shots timed to the voice words (voice/velcro/words.json, frames = s x 30), the camera grammar of the earlier shorts:
// smootherstep glides, every hold creeps in, big reframes are cuts.
// Places (metres): the alpine meadow with the chalet around MEAD, the study, a street and a weaving workshop in Lyon, the
// moon, and MICRO: a world where one tiny hook is as tall as a person (burr, fur, strips, scissors).
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 1996;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/velcro/words.json) ----------------
export const W = {
  what: 0, best: 8, idea: 18, stuck: 45, dog: 58, in40: 73, swiss: 113, george: 145, went: 176, mountains: 194,
  he: 214, happy: 241, dog2: 250, covered: 267, burrs: 281, burrs2: 300, prickly: 310, seeds: 320, dont: 347, letgo: 356,
  most: 375, pull: 393, off: 403, grumble: 418, george2: 435, one: 449, microscope: 468, covered2: 494, hundreds: 507, hooks: 534,
  andthey: 553, grabbed: 563, loops: 587, fur: 599, wondered: 624, make: 647, purpose: 663, took: 683, weavers: 708, lyon: 723,
  hardly: 749, seriously: 779, but: 802, weaver: 812, two: 830, strips: 844, onehooks: 862, hooks2: 869, oneloops: 878, loops2: 891,
  they: 908, stuck2: 910, together: 918, then: 931, cotton: 942, wore: 952, out: 960, so: 971, tried: 982, nylon: 990,
  under: 1010, lamp: 1023, set: 1044, loops3: 1054, almost: 1071, indestr: 1083, luckily: 1111, perfect: 1132, loops4: 1143,
  unluckily: 1159, also: 1177, hooks3: 1192, answer: 1212, scissors: 1235, snip: 1252, loop: 1259, top: 1273, turns: 1295, hook: 1312,
  yousee: 1325, little: 1339, weak: 1354, but2: 1374, hundreds2: 1378, pull2: 1392, together2: 1399, crowd: 1420, tug: 1439, war: 1449,
  peel: 1462, corner: 1473, though: 1483, only: 1505, onerow: 1519, attime: 1534, so2: 1553, holds: 1559, tight: 1569, toddler: 1589, open: 1615, it: 1622,
  after: 1630, ten: 1643, right: 1668, called: 1693, velcro: 1703, from: 1718, velvet: 1738, andhook: 1749, hook2: 1753,
  then2: 1766, flew: 1771, moon: 1782, people: 1806, nasa: 1832, invented: 1843, but3: 1864, first: 1869, test: 1884, dog3: 1900,
  and: 1918, wanted: 1929, get: 1951, off2: 1959,
};

// ---------------- places ----------------
export const MEAD: V3 = [0, 0, 0], HOME: V3 = [26, 0, -14], TUG: V3 = [-44, 0, 6], STUDY: V3 = [1000, 0, 0], LYON: V3 = [600, 0, 600], SHOP: V3 = [1000, 0, 60], MOON: V3 = [0, 0, -4000], HILL: V3 = [0, 0, 60];
/** the macro worlds, each in front of its own soft backdrop: burr in the fur, the peel rig, the scissors, one hook */
export const BURR: V3 = [0, 0, 3000], PEEL: V3 = [60, 0, 3000], SNIP: V3 = [120, 0, 3000], ONE: V3 = [180, 0, 3000], BED: V3 = [240, 0, 3000];

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "walk" | "home" | "burr" | "grumble" | "scope" | "micro" | "wonder" | "lyon" | "laughs" | "weaver" | "pair" | "worn" | "nylon" | "lamp" | "perfect"
  | "noh" | "scissors" | "snip" | "weak" | "tug" | "peel" | "wall" | "years" | "words" | "moon" | "nasa" | "hero" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 70, light: "day", crowd: "hook" },
  { id: 2, a: 70, b: 211, light: "day", crowd: "walk" },
  { id: 3, a: 211, b: 296, light: "day", crowd: "home" },
  { id: 4, a: 296, b: 371, light: "day", crowd: "burr" },
  { id: 5, a: 371, b: 432, light: "day", crowd: "grumble" },
  { id: 6, a: 432, b: 487, light: "day", crowd: "scope", pool: 0.35 },
  { id: 7, a: 487, b: 612, light: "day", crowd: "micro" },
  { id: 8, a: 612, b: 679, light: "day", crowd: "wonder", pool: 0.35 },
  { id: 9, a: 679, b: 745, light: "day", crowd: "lyon" },
  { id: 10, a: 745, b: 799, light: "day", crowd: "laughs", pool: 0.3 },
  { id: 11, a: 799, b: 858, light: "day", crowd: "weaver", pool: 0.3 },
  { id: 12, a: 858, b: 928, light: "day", crowd: "pair" },
  { id: 13, a: 928, b: 968, light: "day", crowd: "worn" },
  { id: 14, a: 968, b: 1007, light: "day", crowd: "nylon", pool: 0.35 },
  { id: 15, a: 1007, b: 1106, light: "lamp", crowd: "lamp" },
  { id: 16, a: 1106, b: 1156, light: "day", crowd: "perfect", pool: 0.35 },
  { id: 17, a: 1156, b: 1205, light: "day", crowd: "noh", pool: 0.35 },
  { id: 18, a: 1205, b: 1248, light: "day", crowd: "scissors", pool: 0.35 },
  { id: 19, a: 1248, b: 1322, light: "day", crowd: "snip" },
  { id: 20, a: 1322, b: 1371, light: "day", crowd: "weak" },
  { id: 21, a: 1371, b: 1459, light: "day", crowd: "tug" },
  { id: 22, a: 1459, b: 1550, light: "day", crowd: "peel" },
  { id: 23, a: 1550, b: 1627, light: "day", crowd: "wall", pool: 0.35 },
  { id: 24, a: 1627, b: 1715, light: "day", crowd: "years", pool: 0.35 },
  { id: 25, a: 1715, b: 1763, light: "day", crowd: "words", pool: 0.35 },
  { id: 26, a: 1763, b: 1802, light: "night", crowd: "moon" },
  { id: 27, a: 1802, b: 1861, light: "night", crowd: "nasa" },
  { id: 28, a: 1861, b: 1914, light: "golden", crowd: "hero" },
  { id: 29, a: 1914, b: TOTAL, light: "golden", crowd: "ending" },
];
/** the shots inside a room (world.ts lights them warmer) */
export const ROOMS = [6, 8, 10, 11, 14, 16, 17, 18, 23, 24, 25];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 8, 6: 8, 7: 8, 9: 10, 14: 8, 19: 8, 22: 8, 24: 10, 26: 10, 28: 10 };
export const FLASH_AT = 70;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- cuts inside shots, the peel ----------------
export const CUT1 = W.stuck + 3, CUT2 = W.went - 3, CUT3 = W.covered - 5, CUT7 = W.andthey - 5, CUT15B = W.set - 4, CUT15C = W.almost - 3, CUT21B = W.together2 + 9, CUT23B = W.toddler - 5;
export type PropPose = { t: number; id: number; f: number; cam: V3 };
/** how far the upper strip has come off the lower one (m along x from the left end), and the gap when it is off altogether */
export const peelAt = (id: number, f: number): { x: number; gap: number } => {
  if (id === 12) return { x: -9, gap: f < W.they - 3 ? 2.1 + 0.05 * Math.sin(f * 0.12) : 2.1 * (1 - smooth((f - W.they + 3) / 8)) };
  if (id === 13) return { x: -9, gap: 3.0 * smooth((f - W.cotton) / 22) };
  if (id === 22) { // one row (0.8 m) lets go after the other
    if (f < W.corner - 4) return { x: -5.2 + 1.2 * smooth((f - W.peel) / 12), gap: 0 };
    const k = (f - W.corner + 4) / 9.5, n = Math.floor(k); return { x: -4.0 + 0.8 * (n + smooth((k - n) * 2.2)), gap: 0 };
  }
  return { x: -9, gap: 0 };
};
/** [near, far] haze per shot */
const FARV: [number, number] = [60, 900], CLOSEV: [number, number] = [40, 400];
export const FOG_SHOT: Record<number, [number, number]> = { ...Object.fromEntries([1, 2, 3, 5, 9, 21, 27, 28, 29].map((k) => [k, FARV])), ...Object.fromEntries([4, 7, 12, 13, 19, 20, 22, 26].map((k) => [k, CLOSEV])) };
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
const M = at(MEAD), H = at(HOME), G = at(TUG), S = at(STUDY), L = at(LYON), P = at(SHOP), B = at(BURR), E = at(PEEL), N = at(SNIP), O = at(ONE), BD = at(BED), MO = at(MOON), HI = at(HILL);

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: a dog covered in burrs, its owner staring at it; then nose to nose with the dog
  1: [{ f: 0, s: cam(0, M([0.25, 0.95, 3.1]), M([0.02, 0.98, 0]), 44, -0.03, 0.0035, 0.007) }, { f: CUT1, cut: true, s: cam(CUT1, M([-0.2, 0.62, 1.75]), M([0.02, 0.58, 0]), 42, 0.05, 0.004, 0.008) }],
  // 2 the two of them on the mountain path; the mountains
  2: [{ f: 70, s: (f) => { const z = 0.03 * (f - 70); return dolly(M([1.1, 1.25, 5.2 + z]), M([-0.06, 1.08, z]), pushK(f, 70, 0.0026, 0.005), { fov: 46, roll: 0.03 }); } }, { f: CUT2, cut: true, s: cam(CUT2, [-13, 5.4, 34], [2, 6.8, -40], 54, -0.03, 0.003, 0.005) }],
  // 3 home, the dog dancing round him; covered in burrs
  3: [{ f: 207, s: cam(207, H([-1.5, 1.4, 6.9]), H([0.3, 1.12, 0]), 47, 0.03, 0.003, 0.006) }, { f: CUT3, cut: true, s: cam(CUT3, H([0.5, 0.75, 2.7]), H([0.42, 0.52, 0]), 42, -0.05, 0.0035, 0.008) }],
  // 4 one burr and a pair of tweezers
  4: [{ f: 296, s: cam(296, B([1.6, 3.0, 8.6]), B([0, 2.35, 0]), 50, 0.03, 0.003, 0.006) }],
  // 5 pull and grumble
  5: [{ f: 371, cut: true, s: cam(371, H([-0.9, 1.45, 4.5]), H([0.0, 1.3, 0]), 46, -0.04, 0.003, 0.007) }],
  // 6 the microscope
  6: [{ f: 428, s: cam(428, S([-1.5, 1.7, 3.9]), S([0.0, 1.32, 0]), 46, 0.03, 0.003, 0.006) }],
  // 7 the burr's hooks, a forest of them; and the fur's loops in their grip
  7: [{ f: 483, s: cam(483, B([-3.4, 5.4, 6.0]), B([0, 2.5, 0]), 52, -0.05, 0.0055, 0.009) }, { f: CUT7, cut: true, s: cam(CUT7, B([21.4, 1.9, 6.6]), B([20, 1.6, 0]), 50, 0.04, 0.0034, 0.007) }],
  // 8 could he make that on purpose?
  8: [{ f: 612, cut: true, s: cam(612, S([0.7, 1.6, 3.4]), S([0.02, 1.62, 0]), 48, 0.03, 0.003, 0.006) }],
  // 9 to Lyon
  9: [{ f: 674, s: (f) => { const x = 0.026 * (f - 679); return dolly(L([1.6 + x, 1.5, 6.6]), L([0.1 + x, 1.55, 0]), pushK(f, 674, 0.0022, 0.004), { fov: 50, roll: -0.03 }); } }],
  // 10 the weavers laugh
  10: [{ f: 745, cut: true, s: cam(745, P([0.5, 1.6, 5.4]), P([0.0, 1.4, 0]), 47, 0.04, 0.0032, 0.007) }],
  // 11 one of them does not
  11: [{ f: 799, cut: true, s: cam(799, P([-1.0, 1.6, 3.7]), P([0.02, 1.36, 0]), 46, -0.03, 0.003, 0.006) }],
  // 12 the two strips; together
  12: [{ f: 858, cut: true, s: cam(858, E([-3.0, 2.6, 8.6]), E([0, 1.75, 0]), 48, 0.03, 0.0028, 0.005) }],
  // 13 worn out
  13: [{ f: 928, cut: true, s: cam(928, E([2.6, 2.2, 8.0]), E([0, 1.7, 0]), 50, -0.04, 0.003, 0.006) }],
  // 14 nylon
  14: [{ f: 964, s: cam(964, S([-0.8, 1.55, 3.3]), S([0.08, 1.45, 0]), 45, 0.04, 0.0032, 0.007) }],
  // 15 the hot lamp; the loops set; the hammer bounces
  15: [{ f: 1007, cut: true, s: cam(1007, S([1.2, 1.65, 3.9]), S([0.05, 1.28, 0]), 46, -0.03, 0.003, 0.005) }, { f: CUT15B, cut: true, s: cam(CUT15B, BD([2.0, 2.4, 6.6]), BD([0, 1.1, 0]), 48, 0.04, 0.004, 0.007) }, { f: CUT15C, cut: true, s: cam(CUT15C, S([-0.9, 1.6, 4.1]), S([0.0, 1.35, 0]), 46, 0.03, 0.003, 0.006) }],
  // 16 perfect loops
  16: [{ f: 1106, cut: true, s: cam(1106, S([0.8, 1.5, 3.9]), S([0.2, 1.3, 0]), 46, 0.03, 0.003, 0.006) }],
  // 17 but no hooks
  17: [{ f: 1156, cut: true, s: cam(1156, S([-0.5, 1.6, 3.1]), S([0, 1.42, 0]), 45, -0.03, 0.0028, 0.005) }],
  // 18 the scissors
  18: [{ f: 1205, cut: true, s: cam(1205, S([0.5, 1.5, 3.0]), S([0.04, 1.5, 0]), 44, 0.05, 0.0036, 0.008) }],
  // 19 snip
  19: [{ f: 1244, s: cam(1244, N([1.3, 2.4, 7.2]), N([0.15, 1.75, 0]), 48, -0.03, 0.0032, 0.006) }],
  // 20 one hook is weak
  20: [{ f: 1322, cut: true, s: cam(1322, O([-1.6, 1.9, 7.2]), O([0, 2.0, 0]), 48, 0.03, 0.003, 0.006) }],
  // 21 hundreds pull together; a crowd in a tug of war
  21: [{ f: 1371, cut: true, s: cam(1371, E([3.8, 1.9, 7.6]), E([0.3, 1.35, 0]), 50, -0.05, 0.0045, 0.008) }, { f: CUT21B, cut: true, s: cam(CUT21B, G([-2.3, 1.9, 6.4]), G([0.35, 1.0, -1.6]), 52, 0.03, 0.003, 0.006) }],
  // 22 the peel, following the row that lets go
  22: [{ f: 1455, s: (f) => { const x = Math.min(2.6, -3.6 + 0.062 * Math.max(0, f - W.corner)); return dolly(E([x + 1.7, 2.6, 8.4]), E([x + 0.4, 1.5, 0]), pushK(f, 1455, 0.0022, 0.004), { fov: 50, roll: 0.03 }); } }],
  // 23 stuck to the wall; the toddler
  23: [{ f: 1550, cut: true, s: cam(1550, S([1.0, 1.55, 4.3]), S([0, 1.42, 0]), 47, -0.03, 0.003, 0.006) }, { f: CUT23B, cut: true, s: cam(CUT23B, S([-0.6, 1.35, 5.2]), S([0.12, 1.2, 0]), 48, 0.03, 0.003, 0.006) }],
  // 24 ten years later
  24: [{ f: 1622, s: cam(1622, S([1.2, 1.65, 4.9]), S([0.12, 1.2, 0]), 47, 0.03, 0.003, 0.006) }, { f: W.called - 4, cut: true, s: cam(W.called - 4, S([-0.4, 1.6, 3.0]), S([0.05, 1.5, 0]), 45, -0.04, 0.003, 0.007) }],
  // 25 velvet and hook
  25: [{ f: 1715, cut: true, s: cam(1715, S([0.35, 1.6, 3.3]), S([0.0, 1.27, 0.2]), 44, 0.03, 0.0032, 0.006) }],
  // 26 the moon
  26: [{ f: 1758, s: cam(1758, MO([1.6, 1.3, 5.2]), MO([0.05, 1.45, 0]), 50, -0.04, 0.003, 0.006) }],
  // 27 everybody thanks the sky
  27: [{ f: 1802, cut: true, s: cam(1802, HI([0.9, 1.25, 5.0]), HI([0.05, 1.62, 0]), 54, 0.03, 0.0028, 0.005) }],
  // 28 the first tester
  28: [{ f: 1856, s: cam(1856, HI([-1.0, 0.36, 3.1]), HI([0.05, 0.85, 0]), 46, -0.03, 0.0032, 0.006) }],
  // 29 get it off
  29: [{ f: 1914, cut: true, s: cam(1914, HI([0.8, 0.95, 4.6]), HI([0.04, 0.95, 0]), 46, 0.04, 0.0028, 0.006) }, { f: W.off2 + 6, dur: 30, s: cam(W.off2 + 6, HI([2.6, 2.1, 8.2]), HI([0.1, 1.35, 0]), 50, -0.02, 0.0022, 0.003) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.stuck), 0.45], [T(W.burrs), 0.35], [T(W.letgo), 0.5], [T(W.off), 0.35], [T(W.hooks), 0.3], [T(W.grabbed), 0.45], [T(W.purpose), 0.3], [T(W.seriously), 0.35], [T(W.stuck2 + 3), 0.45], [T(W.out), 0.35], [T(W.nylon), 0.35], [T(W.indestr - 2), 0.5], [T(W.indestr + 12), 0.5], [T(W.scissors), 0.35], [T(W.top + 4), 0.45], [T(W.weak), 0.35], [T(W.tug), 0.35], [T(W.tight), 0.35], [T(W.it + 1), 0.5], [T(W.velcro), 0.35], [T(W.nasa), 0.3], [T(W.off2), 0.5]];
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
  { f: 0, cInf: 10 }, { f: CUT1, cInf: 13 }, { f: 70, cInf: 6 }, { f: CUT2, cInf: 0 }, { f: 211, cInf: 5 }, { f: CUT3, cInf: 11 }, { f: 296, cInf: 9 }, { f: 371, cInf: 9 }, { f: 432, cInf: 8 },
  { f: 487, cInf: 9 }, { f: CUT7, cInf: 10 }, { f: 612, cInf: 10 }, { f: 679, cInf: 5 }, { f: 745, cInf: 7 }, { f: 799, cInf: 10 }, { f: 858, cInf: 7 }, { f: 968, cInf: 11 }, { f: 1007, cInf: 8 },
  { f: CUT15B, cInf: 9 }, { f: CUT15C, cInf: 8 }, { f: 1106, cInf: 9 }, { f: 1156, cInf: 11 }, { f: 1205, cInf: 12 }, { f: 1248, cInf: 9 }, { f: 1371, cInf: 8 }, { f: CUT21B, cInf: 4 }, { f: 1459, cInf: 8 },
  { f: 1550, cInf: 7 }, { f: 1627, cInf: 7 }, { f: W.called - 4, cInf: 11 }, { f: 1715, cInf: 9 }, { f: 1763, cInf: 5 }, { f: 1802, cInf: 5 }, { f: 1861, cInf: 9 }, { f: 1914, cInf: 8 }, { f: W.off2 + 6, dur: 26, cInf: 2 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i < DOF.length - 1 && f >= DOF[i + 1].f) i++;
  const d = DOF[i], k = d.dur && i ? smooth((f - d.f) / d.dur) : 1;
  return { focus: d.focus, cInf: i ? DOF[i - 1].cInf + (d.cInf - DOF[i - 1].cInf) * k : d.cInf };
};

// ---------------- near framing objects (world positions) ----------------
export type Fg = { kit: string; pos: V3; a: number; b: number; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { kit: "flower_yellowA", pos: M([-0.85, 0, 1.1]), a: 0, b: CUT1, s: 0.42 },
  { kit: "post", pos: M([1.75, 0, 2.6]), a: 70, b: CUT2, s: 0.9 },
  { kit: "flower_redA", pos: H([-1.35, 0, 2.4]), a: 207, b: CUT3, s: 0.6 },
  { kit: "spools", pos: P([-1.25, 0, 2.2]), a: 745, b: 799, s: 1.0 },
  { kit: "post", pos: G([-1.9, 0, 3.0]), a: CUT21B, b: 1459, s: 0.8 },
  { kit: "flower_yellowA", pos: HI([1.05, 0, 1.5]), a: 1856, b: 1914, s: 0.5 },
];
