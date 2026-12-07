// Timeline of "Two Hundred Monks Jumped at Once" (1746: Musschenbroek in Leiden stores electricity in a jar of water,
// touches it and swears off a second shock; the Abbe Nollet builds his own jar, makes 180 royal guards leap for King
// Louis XV, then joins about two hundred monks with iron wire in a circle a mile round and makes them all jump at once):
// shots timed to the voice words (voice/monks/words.json, frames = s x 30), the props posed per frame (the friction
// globe spinning, the jars' glow, the monastery wire lighting up), and the camera grammar of the earlier shorts:
// smootherstep glides, every hold creeps in, big reframes are cuts, impacts are 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 1965;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/monks/words.json) ----------------
export const W = {
  two: 0, hundred: 4, monks: 10, once: 26, jumped: 33, exactly: 44, same: 57, moment: 63,
  starts: 78, y1746: 88, leiden: 122, netherlands: 141,
  professor: 162, musschenbroek: 171, stored: 187, electricity: 196, inside: 222, glass: 234, jar: 244, water: 256,
  then: 270, touches: 276, it: 287,
  writes: 297, paris: 304, terrible: 325, shock: 335,
  would: 352, not: 356, again: 368, says: 379, whole: 400, kingdom: 406, france: 415,
  paris2: 436, abbe: 453, nollet: 460, reads: 470, letter: 479, builds: 498, own: 509, jar2: 514,
  king: 532, louis: 537, fifteenth: 546, lines: 570, hundred2: 583, royal: 604, guards: 613, hand: 632, hand2: 643,
  one: 659, spark: 663, hundred3: 687, soldiers: 704, leap: 717, together: 721, nobody: 738, asked: 750, guards2: 760,
  monastery: 782, links: 808, two2: 820, monks2: 831, iron: 844, wire: 853, circle: 874, mile: 886, around: 894,
  touches2: 914, jar3: 926, first: 939, monk: 945, whole2: 963, mile2: 970, monks3: 982, jumps: 989, at: 1011, once2: 1014,
  luckily: 1031, nollet2: 1045, learns: 1052, electricity2: 1067, travels: 1082, incredibly: 1094, fast: 1108,
  unluckily: 1127, so: 1140, monks4: 1150,
  you: 1167, see: 1168, jar4: 1178, bucket: 1192, electricity3: 1204, glass2: 1232, stops: 1241, leaking: 1251,
  connect: 1266, inside2: 1275, outside: 1293, all: 1321, rushes: 1327, out: 1336,
  think: 1346, full: 1353, garden: 1360, hose: 1369, open: 1391, tap: 1400, water2: 1414, pours: 1422, far: 1438, end: 1447, instantly: 1453,
  wire2: 1473, monks5: 1490, hose2: 1504, push: 1530, went: 1538, round: 1542, whole3: 1549, circle2: 1556, once3: 1565,
  nollet3: 1581, named: 1588, leyden: 1598, jar5: 1606, after: 1626, town: 1634, zapped: 1651, professor2: 1659,
  its: 1678, descendants: 1681, capacitors: 1702, sit: 1728, inside3: 1732, every: 1755, gadget: 1761, own2: 1776,
  and: 1788, musschenbroek2: 1793, would2: 1811, not2: 1818, take: 1823, shock2: 1829, kingdom2: 1844, france2: 1853,
  nollet4: 1871, handed: 1878, one2: 1886, kings: 1897, own3: 1906, guards3: 1912, instead: 1920,
};

// ---------------- places ----------------
/** the palace courtyard (our storybook square): cobbles |x| < 40, |z| < 24, the king's canopied stand on the north
 *  side (front edge z = TRIB_Z, deck at TRIB_H) */
export const SQ: V3 = [0, D0, 0];
export const TRIB_Z = -12.5, TRIB_H = 1.7, TRIB_W = 22;
/** the guards' snake: three rows of 60, hand in hand (row z, x from -GX to GX) */
export const GROWS = [0, -2.6, -5.2], GN = 60, GX = 14.75;
/** Musschenbroek's laboratory in Leiden and Nollet's study in Paris (interiors, same plan) */
export const ROOM: V3 = [-900, D0, 300], ROOM2: V3 = [-900, D0, -300];
/** on the bench (room-relative): the friction globe and the jar */
export const GLOBE: V3 = [-2.3, 0.95, -2.75], JAR: V3 = [-0.6, 0.95, -2.7];
/** the monastery meadow: the ring of monks round its middle (radius RR, the wire at hand height WIRE_Y) */
export const MON: V3 = [700, D0, 700];
export const RR = 24, NMONK = 200, WIRE_Y = 1.02;
export const monkAt = (i: number): V3 => { const a = Math.PI / 2 + (i / NMONK) * Math.PI * 2; return [MON[0] + RR * Math.cos(a), D0, MON[2] + RR * Math.sin(a)]; };
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "lab" | "crank" | "zap" | "letter" | "nollet" | "court" | "spark" | "dazed" | "monastery" | "ring"
  | "luckily" | "unluckily" | "bucketcard" | "connectcard" | "hosecard" | "pulse" | "named" | "gadgetcard" | "refuse" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 76, light: "day", crowd: "hook" },
  { id: 2, a: 76, b: 162, light: "day", crowd: "lab", pool: 0.35 },
  { id: 3, a: 162, b: 270, light: "day", crowd: "crank", pool: 0.35 },
  { id: 4, a: 270, b: 295, light: "day", crowd: "zap", pool: 0.35 },
  { id: 5, a: 295, b: 434, light: "day", crowd: "letter", pool: 0.35 },
  { id: 6, a: 434, b: 529, light: "lamp", crowd: "nollet" },
  { id: 7, a: 529, b: 655, light: "day", crowd: "court" },
  { id: 8, a: 655, b: 736, light: "day", crowd: "spark" },
  { id: 9, a: 736, b: 779, light: "day", crowd: "dazed" },
  { id: 10, a: 779, b: 910, light: "golden", crowd: "monastery" },
  { id: 11, a: 910, b: 1029, light: "golden", crowd: "ring" },
  { id: 12, a: 1029, b: 1125, light: "golden", crowd: "luckily" },
  { id: 13, a: 1125, b: 1165, light: "golden", crowd: "unluckily" },
  { id: 14, a: 1165, b: 1264, light: "day", crowd: "bucketcard" },
  { id: 15, a: 1264, b: 1344, light: "day", crowd: "connectcard" },
  { id: 16, a: 1344, b: 1469, light: "day", crowd: "hosecard" },
  { id: 17, a: 1469, b: 1579, light: "golden", crowd: "pulse" },
  { id: 18, a: 1579, b: 1676, light: "lamp", crowd: "named" },
  { id: 19, a: 1676, b: 1786, light: "day", crowd: "gadgetcard" },
  { id: 20, a: 1786, b: 1869, light: "day", crowd: "refuse", pool: 0.35 },
  { id: 21, a: 1869, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 6: 10, 7: 10, 10: 12, 12: 10, 14: 8, 15: 8, 16: 8, 17: 8, 18: 10, 19: 8, 20: 8, 21: 12 };
export const FLASH_AT = 76;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- moments ----------------
/** a jump: height (m) of someone leaping at f0 (14 frames up and down) */
export const jumpY = (f: number, f0: number) => { const u = (f - f0) / 14; return u < 0 || u > 1 ? 0 : 0.85 * Math.sin(Math.PI * u); };
/** frames when the whole ring (or the guard line) leaps, per shot */
export const LEAPS: Record<number, number[]> = { 1: [W.jumped - 2], 8: [W.leap - 3], 11: [W.jumps - 2], 17: [W.circle2 - 2], 21: [W.instead - 2] };
export const leapAt = (id: number, f: number) => Math.max(0, ...(LEAPS[id] ?? []).map((f0) => jumpY(f, f0)));

// ---------------- the posed props ----------------
export type PropPose = { t: number; id: number; f: number; spin: number; charge: number; wire: number };
/** the friction globe spins while he cranks (shots 2-3); the lab jar glows as it fills; the monastery wire lights up */
export const propPose = (id: number, f: number): PropPose => {
  const t = f / FPS;
  const spin = id === 2 || id === 3 ? t * 9 : 0;
  const charge = id === 3 ? smooth((f - W.stored) / 50) : id === 2 ? 0.25 : id === 4 ? (f < W.it - 1 ? 1 : 0) : 0;
  let wire = 0;
  const flash = (f0: number) => (f < f0 ? 0 : Math.exp(-(f - f0) / 9));
  if (id === 1) wire = flash(W.jumped - 3);
  if (id === 11) wire = Math.max(flash(W.monk - 2) * 0.5, flash(W.jumps - 3));
  if (id === 17) wire = Math.max(f >= W.push - 3 ? 0.35 * smooth((f - W.push + 3) / 12) : 0, flash(W.circle2 - 3));
  return { t, id, f, spin, charge, wire };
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
/** a camera that creeps in from f0: position, target, field of view, roll */
const cam = (f0: number, pos: V3, look: V3, fov: number, roll = 0, rate = 0.0026, punch = 0.006) =>
  (f: number) => dolly(pos, look, pushK(f, f0, rate, punch), { fov, roll });
const SC = (f0: number) => (f: number) => dolly(CARD_CAM, CARD_AT, pushK(f, f0, 0.0016), { fov: 40 });
const Lb = (d: V3): V3 => add3(ROOM, d), St = (d: V3): V3 => add3(ROOM2, d), Mo = (d: V3): V3 => add3(MON, d), Sq = (d: V3): V3 => add3(SQ, d);
/** a slow crane up and back over the ring (aerials) */
const crane = (f0: number, p0: V3, p1: V3, look: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur);
  return { pos: [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u] as V3, look, fov, roll };
};

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: the ring of monks from above, all leaping at once; cut low to three of them landing
  1: [{ f: 0, s: cam(0, Mo([0, 15, 54]), Mo([0, 0.5, 6]), 50, 0.03, 0.0024, 0.005) }, { f: W.same - 3, cut: true, s: cam(W.same - 3, Mo([2.4, 1.45, 28.8]), Mo([0, 1.3, 24]), 40, -0.05, 0.003, 0.007) }],
  // 2 1746, Leiden: the laboratory wide, the professor cranking his glass globe
  2: [{ f: 72, s: cam(72, Lb([2.7, 1.95, 3.4]), Lb([-1.0, 1.2, -2.2]), 50, 0.03, 0.0024, 0.005) }],
  // 3 he stores electricity in a jar; cut to the jar, close
  3: [{ f: 158, s: cam(158, Lb([0.5, 1.6, 1.4]), Lb([-1.95, 1.35, -2.0]), 42, -0.04) }, { f: W.glass - 3, cut: true, s: cam(W.glass - 3, Lb([0.15, 1.3, -1.25]), Lb([-0.6, 1.15, -2.7]), 36, 0.05, 0.003, 0.007) }],
  // 4 then he touches it
  4: [{ f: 266, s: cam(266, Lb([0.6, 1.5, 0.7]), Lb([-0.9, 1.25, -2.2]), 40, -0.05, 0.003, 0.008) }],
  // 5 he writes to Paris by the window, frazzled; no second shock for all of France
  5: [{ f: 291, s: cam(291, Lb([-0.6, 1.6, 2.3]), Lb([1.3, 1.45, -1.3]), 42, 0.04) }, { f: W.would - 3, cut: true, s: cam(W.would - 3, Lb([-0.1, 1.62, 1.75]), Lb([1.3, 1.5, -1.2]), 36, -0.04, 0.003, 0.007) }],
  // 6 Paris, lamplight: the Abbe Nollet reads the letter; cut to him with his own jar
  6: [{ f: 430, s: cam(430, St([1.9, 1.65, 2.6]), St([-0.4, 1.4, -1.4]), 44, -0.03) }, { f: W.builds - 3, cut: true, s: cam(W.builds - 3, St([0.6, 1.5, 1.4]), St([-0.7, 1.3, -1.6]), 38, 0.05, 0.003, 0.007) }],
  // 7 the courtyard: the king on his stand, the guards march into line; cut low along their joined hands
  7: [{ f: 525, s: cam(525, Sq([0, 6.5, 22]), Sq([0, 2.0, -6]), 50, 0.02, 0.0022, 0.004) }, { f: W.hand - 3, cut: true, s: cam(W.hand - 3, Sq([3.2, 1.35, 3.4]), Sq([0.4, 1.15, 0]), 40, -0.05, 0.003, 0.007) }],
  // 8 one spark: Nollet and the first guard; cut wide as all 180 leap
  8: [{ f: 651, s: cam(651, Sq([-13.4, 1.6, 3.7]), Sq([-15.3, 1.3, 0.3]), 38, 0.05, 0.003, 0.008) }, { f: W.hundred3 - 3, cut: true, s: cam(W.hundred3 - 3, Sq([11, 4.6, 16]), Sq([-2, 1.3, -2.5]), 48, -0.03, 0.0024, 0.005) }],
  // 9 nobody asked the guards: one of them, close, smoking
  9: [{ f: 732, s: cam(732, Sq([1.0, 1.65, 3.0]), Sq([0.25, 1.5, 0]), 36, 0.04, 0.0026, 0.006) }],
  // 10 the monastery: Nollet walks the ring of monks; crane up to see the whole circle
  10: [{ f: 773, s: cam(773, Mo([-15, 3.8, 42]), Mo([0, 1.2, 22]), 46, 0.03) }, { f: W.circle - 3, cut: true, s: crane(W.circle - 3, Mo([0, 22, 50]), Mo([0, 44, 40]), Mo([0, 0, -2]), 50, 50, 0.02) }],
  // 11 the jar to the first monk; the whole mile jumps (from above); at once (low)
  11: [{ f: 906, s: cam(906, Mo([1.9, 1.6, 27.7]), Mo([-0.3, 1.3, 24.2]), 38, -0.05, 0.003, 0.008) }, { f: W.whole2 - 3, cut: true, s: cam(W.whole2 - 3, Mo([3, 3.2, 33]), Mo([-1, 1.5, 21]), 46, 0.02, 0.002, 0.004) },
    { f: W.at - 3, cut: true, s: cam(W.at - 3, Mo([-10, 0.9, 34]), Mo([4, 1.6, 18]), 44, 0.05, 0.003, 0.006) }],
  // 12 luckily: Nollet, golden, scribbling his discovery
  12: [{ f: 1025, s: cam(1025, Mo([1.7, 1.65, 29.4]), Mo([-0.4, 1.45, 25.6]), 40, 0.04) }],
  // 13 unluckily: the monks, smoking
  13: [{ f: 1121, s: cam(1121, Mo([-1.4, 1.45, 27.8]), Mo([0.3, 1.35, 23.8]), 38, -0.05, 0.003, 0.007) }],
  14: [{ f: 1161, s: SC(1161) }],
  15: [{ f: 1260, s: SC(1260) }],
  16: [{ f: 1340, s: SC(1340) }],
  // 17 the push goes round the whole circle at once: the ring from high above, golden
  17: [{ f: 1465, s: crane(1465, Mo([-3, 5.5, 37]), Mo([-3, 17, 46]), Mo([0, 0.8, 6]), 50, 110, 0.02) }],
  // 18 Nollet names it, lamplight; cut to Leiden, the professor zapped again
  18: [{ f: 1575, s: cam(1575, St([1.1, 1.55, 1.9]), St([-0.5, 1.5, -1.2]), 40, 0.04) }, { f: W.zapped - 3, cut: true, s: cam(W.zapped - 3, Lb([0.6, 1.5, 0.7]), Lb([-0.9, 1.25, -2.2]), 40, -0.05, 0.003, 0.008) }],
  19: [{ f: 1672, s: SC(1672) }],
  // 20 Musschenbroek, arms folded by his window: not for the kingdom of France
  20: [{ f: 1782, s: cam(1782, Lb([2.9, 1.6, 1.8]), Lb([1.0, 1.45, -1.2]), 40, -0.04) }],
  // 21 the guards again, golden; Nollet hands one to the king's own guards; they leap, the camera rises off them
  21: [{ f: 1865, s: cam(1865, Sq([-11.2, 1.7, 5.4]), Sq([-14.6, 1.4, 0.2]), 42, 0.04, 0.0026, 0.006) },
    { f: W.instead - 3, cut: true, s: crane(W.instead - 3, Sq([4, 2.6, 4]), Sq([3, 4.6, 7]), Sq([0, 2.7, -12.5]), 40, 60, -0.03) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.jumped), 0.3], [T(W.it), 0.6], [T(W.shock), 0.25], [T(W.france), 0.2], [T(W.spark), 0.45], [T(W.leap), 0.4],
  [T(W.monk), 0.35], [T(W.jumps), 0.45], [T(W.once2), 0.3], [T(W.fast), 0.25], [T(W.out), 0.3], [T(W.instantly), 0.3], [T(W.once3), 0.35],
  [T(W.zapped), 0.45], [T(W.france2), 0.2], [T(W.instead), 0.45]];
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
  { f: 0, cInf: 0 }, { f: W.same - 3, cInf: 13 },
  { f: 72, cInf: 6 },
  { f: 158, cInf: 10 }, { f: W.glass - 3, cInf: 16 },
  { f: 266, cInf: 13 },
  { f: 291, cInf: 10 }, { f: W.would - 3, cInf: 14 },
  { f: 430, cInf: 10 }, { f: W.builds - 3, cInf: 14 },
  { f: 525, cInf: 2 }, { f: W.hand - 3, cInf: 12 },
  { f: 651, cInf: 13 }, { f: W.hundred3 - 3, cInf: 3 },
  { f: 732, cInf: 15 },
  { f: 773, cInf: 4 }, { f: W.circle - 3, cInf: 0 },
  { f: 906, cInf: 13 }, { f: W.whole2 - 3, cInf: 0 }, { f: W.at - 3, cInf: 5 },
  { f: 1025, cInf: 12 },
  { f: 1121, cInf: 14 },
  { f: 1161, cInf: 10 }, { f: 1260, cInf: 10 }, { f: 1340, cInf: 10 },
  { f: 1465, cInf: 0 },
  { f: 1575, cInf: 12 }, { f: W.zapped - 3, cInf: 13 },
  { f: 1672, cInf: 10 },
  { f: 1782, cInf: 11 },
  { f: 1865, cInf: 11 }, { f: W.instead - 3, cInf: 3 },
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
  { a: 72, b: 162, kit: "crates", pos: Lb([2.3, 0, 1.6]), s: 0.6, yaw: 0.4 },
  { a: 525, b: W.hand - 3, kit: "barrels", pos: Sq([-8.5, 0, 15.5]), s: 0.9, yaw: 0.3 },
  { a: 773, b: W.circle - 3, kit: "well", pos: Mo([-11.5, 0, 36.5]), s: 1.0 },
  { a: W.at - 3, b: 1029, kit: "post", pos: Mo([-8.6, 0, 31.6]), s: 1.0 },
  { a: 1782, b: 1869, kit: "books", pos: Lb([2.4, 0.0, 0.9]), s: 1.0 },
  { a: 1865, b: W.instead - 3, kit: "barrels", pos: Sq([-10.3, 0, 3.2]), s: 0.75, yaw: 1.1 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 1: [60, 420], 7: [30, 260], 8: [30, 260], 10: [50, 420], 11: [50, 420], 17: [60, 460], 21: [40, 320] };
