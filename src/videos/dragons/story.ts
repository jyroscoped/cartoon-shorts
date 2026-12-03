// Timeline of "The Dragon That Felt It First": shots timed to the voice words (voice/dragons/words.json, frames = s x 30),
// Zhang Heng's bronze jar posed per frame (which dragon has let go of its ball, the jar's little shake, the cloth on the
// unveiling, the buried jar at the end), and the camera grammar of the Vasa short: smootherstep glides 18-40 f, every
// hold creeps in, big reframes are cuts, impacts are 7-frame kicks.
export const FPS = 30;
export const TOTAL = 1980;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ---------------- key word frames (voice/dragons/words.json) ----------------
export const W = {
  how: 0, do: 3, you: 5, catch: 10, an: 18, earthquake: 21, that: 33, nobody: 36, can: 46, feel: 49, its: 64, the: 67, year: 69,
  n132: 74, in: 96, china: 99, and: 119, the2: 123, emperors: 126, chief: 135, astronomer: 142, zhang: 157, heng: 164, has: 181,
  built: 184, something: 189, new: 198, a: 209, huge: 210, bronze: 221, jar: 232, with: 249, eight: 254, dragons: 259, around: 271,
  the3: 277, top: 279, each: 297, holding: 303, a2: 310, bronze2: 311, ball: 320, in2: 329, its2: 331, mouth: 334, under: 350,
  every: 356, dragon: 360, sits: 370, a3: 376, bronze3: 377, toad: 386, with2: 403, its3: 408, mouth2: 411, wide: 421, open: 430,
  when: 444, the4: 446, earth: 450, shakes: 454, one: 475, dragon2: 479, drops: 489, its4: 497, ball2: 499, into: 508, a4: 513,
  toad2: 514, clang: 528, and2: 547, points: 551, to: 558, where: 560, the5: 564, quake: 566, came: 573, from: 577, the6: 588,
  court: 590, is: 598, very: 600, impressed: 606, then: 626, for: 631, years: 634, nothing: 645, happens: 652, until: 669, one2: 674,
  quiet: 679, day: 686, a5: 695, dragon3: 698, on: 709, the7: 711, west: 712, side: 719, lets: 725, go: 729, clang2: 747,
  everybody: 764, stops: 774, nobody2: 794, in3: 805, the8: 807, whole: 809, capital: 814, felt: 824, a6: 830, thing: 831,
  zhangs: 844, rivals: 855, are: 866, delighted: 868, the9: 883, great: 891, machine: 897, is2: 907, broken: 909, luckily: 925,
  for2: 933, zhang2: 938, a7: 958, messenger: 960, rides: 971, in4: 982, a8: 984, few: 985, days: 991, later: 998, unluckily: 1010,
  for3: 1022, his: 1026, rivals2: 1029, the10: 1051, messenger2: 1053, brings: 1064, news: 1072, of: 1082, an2: 1084,
  earthquake2: 1086, far: 1104, away: 1111, in5: 1120, the11: 1123, west2: 1125, you2: 1141, see: 1142, the12: 1148, ground: 1150,
  didnt: 1157, shake: 1162, hard: 1168, it: 1182, shook: 1185, far2: 1189, inside: 1204, the13: 1214, jar2: 1216, most: 1228,
  historians: 1235, think: 1249, hung: 1265, a9: 1269, heavy: 1270, weight: 1276, on2: 1284, a10: 1286, rope: 1287, its5: 1299,
  like: 1301, standing: 1305, on3: 1314, a11: 1317, bus: 1318, when2: 1339, the14: 1342, bus2: 1344, jerks: 1351, forward: 1358,
  your: 1372, body: 1375, wants: 1382, to2: 1390, stay: 1391, put: 1396, so: 1403, you3: 1407, sway: 1411, the15: 1426, jar3: 1427,
  moves: 1435, with3: 1444, the16: 1446, ground2: 1448, the17: 1468, heavy2: 1470, weight2: 1476, stays: 1482, behind: 1488,
  and3: 1510, that2: 1514, tiny: 1518, sway2: 1527, nudges: 1537, one3: 1547, ball3: 1553, out: 1561, nobody3: 1569, knows: 1579,
  exactly: 1588, what: 1600, was: 1604, inside2: 1608, because: 1631, the18: 1638, original: 1642, jar4: 1651, was2: 1659,
  lost: 1663, but: 1679, in6: 1682, n2005: 1684, scientists: 1722, built2: 1738, a12: 1744, new2: 1745, one4: 1750, from2: 1754,
  the19: 1758, old: 1760, description: 1767, and4: 1786, it2: 1790, worked: 1792, so2: 1807, somewhere: 1810, out2: 1820,
  there: 1822, the20: 1837, worlds: 1839, first: 1849, earthquake3: 1857, detector: 1866, is3: 1876, still: 1879, missing: 1885,
  and5: 1904, nobody4: 1909, felt2: 1917, that3: 1923, either: 1927,
};

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "hook" | "palace" | "zhang" | "reveal" | "ballcu" | "toad" | "demo" | "court" | "years" | "quiet" | "stops"
  | "rivals" | "gate" | "news" | "card1" | "card2" | "card3" | "card4" | "lost" | "lab" | "finale";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 64, light: "golden", crowd: "hook" },
  { id: 2, a: 64, b: 155, light: "day", crowd: "palace" },
  { id: 3, a: 155, b: 209, light: "day", crowd: "zhang" },
  { id: 4, a: 209, b: 297, light: "day", crowd: "reveal" },
  { id: 5, a: 297, b: 350, light: "day", crowd: "ballcu" },
  { id: 6, a: 350, b: 444, light: "day", crowd: "toad" },
  { id: 7, a: 444, b: 588, light: "day", crowd: "demo" },
  { id: 8, a: 588, b: 626, light: "day", crowd: "court" },
  { id: 9, a: 626, b: 669, light: "golden", crowd: "years" },
  { id: 10, a: 669, b: 764, light: "day", crowd: "quiet" },
  { id: 11, a: 764, b: 844, light: "day", crowd: "stops" },
  { id: 12, a: 844, b: 925, light: "day", crowd: "rivals" },
  { id: 13, a: 925, b: 1010, light: "day", crowd: "gate" },
  { id: 14, a: 1010, b: 1141, light: "day", crowd: "news" },
  { id: 15, a: 1141, b: 1204, light: "day", crowd: "card1" },
  { id: 16, a: 1204, b: 1299, light: "day", crowd: "card2" },
  { id: 17, a: 1299, b: 1426, light: "day", crowd: "card3" },
  { id: 18, a: 1426, b: 1569, light: "day", crowd: "card4" },
  { id: 19, a: 1569, b: 1679, light: "golden", crowd: "lost" },
  { id: 20, a: 1679, b: 1807, light: "day", crowd: "lab" },
  { id: 21, a: 1807, b: TOTAL, light: "golden", crowd: "finale", sunAz: 130, sunEl: 14 },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 9: 8, 10: 8, 13: 8, 15: 8, 16: 8, 17: 8, 18: 8, 19: 10, 20: 10, 21: 10 };
export const FLASH_AT = 64;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- places ----------------
export const PLINTH_H = 0.35;
export const JAR: V3 = [0, D0 + PLINTH_H, 0];             // the jar's foot on its plinth, courtyard centre (north = -z)
export const GATE_Z = 48;
export const STOOL: V3 = [2.5, D0, 2.65];               // the guard's stool (shots 9-10)                                 // the south gate tower
export const LAB: V3 = [3000, D0, 0];                     // a 2005 lab room, far away
export const LAB_JAR: V3 = [LAB[0], D0 + PLINTH_H, LAB[2]];
export const HILL: V3 = [-3000, D0, 0];                   // the hillside at the end
export const BURIED: V3 = [HILL[0], D0 - 1.2, HILL[2]];  // the lost jar, mostly underground
export const BURIED_TILT = -0.2;
export const CARD_AT: V3 = [-1500, 150, 1200];           // the diagrams
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];
/** jar geometry shared with jar.ts: dragon k looks out along dirOf(k) (k 0 = south +z, 2 = east +x, 4 = north, 6 = west) */
export const BALL_R = 1.4, MOUTH_Y = 1.7, TOAD_Y = 0.38;
export const dirOf = (k: number): V3 => [Math.sin((k * Math.PI) / 4), 0, Math.cos((k * Math.PI) / 4)];
export const WEST = 6, DEMO = 1;
/** a point on a jar at `at`: dragon k's mouth (toad = false) or the toad's mouth below it */
export const mouthAt = (at: V3, k: number, toad = false): V3 => { const d = dirOf(k); return [at[0] + d[0] * BALL_R, at[1] + (toad ? TOAD_Y : MOUTH_Y), at[2] + d[2] * BALL_R]; };

// ---------------- the jar's state ----------------
export type JarPose = { show: boolean; pos: V3; tilt: number; drop: number[]; wob: number; cloth: number; plinth: boolean; replica: boolean; ballOut: number; empty: boolean; stool: boolean };
type Drop = [k: number, f0: number, f1: number];
const fall = (f: number, f0: number, f1: number) => { const u = clamp01((f - f0) / (f1 - f0)); return u * u; };
const DROPS: Record<number, Drop[]> = {
  1: [[WEST, 38, 56]],
  7: [[DEMO, 500, 524]],
  10: [[WEST, 727, 745]],
  20: [[0, 1770, 1790]],
};
const STAYS: Record<number, number[]> = { 11: [WEST], 12: [WEST], 14: [WEST] };
export const jarPose = (id: number, f: number): JarPose => {
  const drop = [0, 0, 0, 0, 0, 0, 0, 0];
  for (const [k, a, b] of DROPS[id] ?? []) drop[k] = fall(f, a, b);
  for (const k of STAYS[id] ?? []) drop[k] = 1;
  const wob = id === 7 ? Math.sin((f - W.shakes) * 1.9) * Math.exp(-Math.max(0, f - W.shakes) / 12) * (f >= W.shakes ? 1 : 0) : 0;
  const base = { show: true, pos: JAR, tilt: 0, drop, wob, cloth: 0, plinth: true, replica: false, ballOut: 0, empty: false, stool: id === 9 || id === 10 };
  switch (id) {
    case 3: return { ...base, cloth: 1 - smooth((f - (W.new - 4)) / 14) };
    case 15: case 16: case 17: case 18: return { ...base, show: false };
    case 19: return { ...base, empty: true };
    case 20: return { ...base, pos: LAB_JAR, replica: true };
    case 21: return { ...base, pos: BURIED, tilt: BURIED_TILT, plinth: false, ballOut: fall(f, 1906, 1922) };
    default: return base;
  }
};

// ---------------- the messenger's ride ----------------
/** horse + rider along the gate road (z from outside the gate toward the jar), slowing to a stop */
export const ridePos = (f: number): V3 => {
  const u = clamp01((f - 925) / 80), z = 62 - 34 * (1 - (1 - u) ** 2);
  return [1.0, D0, z];
};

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
const run = (keys: Key[], f: number) => {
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
const J = (d: V3): V3 => add3(JAR, d);
const L = (d: V3): V3 => add3(LAB, d);
const H = (d: V3): V3 => add3(HILL, d);

// 1: hook, golden: low across the evening courtyard, the jar against the hall; the west dragon lets go
const S1a = (f: number) => dolly(J([-5.2, 1.0, 7.4]), J([-0.6, 1.5, 0]), pushK(f, 0, 0.0024, 0.006), { fov: 46, roll: -0.03 });
// 2: the palace from above, settling down over the roofs into the courtyard
const S2a = (f: number) => dolly([34, 30, 86], [0, 3, -6], pushK(f, 60, 0.0015), { fov: 42 });
const S2b = (f: number) => dolly([14, 9, 30], [0, 2.4, -2], pushK(f, 100, 0.0016), { fov: 44 });
// 3: Zhang Heng beside his covered invention
const S3a = (f: number) => dolly(J([-0.4, 1.55, 7.6]), J([-0.9, 1.45, 1.4]), pushK(f, 151, 0.0026, 0.005), { fov: 44, roll: 0.02 });
// 4: the jar revealed: a low orbit round it
const S4a = (f: number) => {
  const a = 0.75 - 0.9 * smooth((f - 205) / 92), r = 5.6 - 0.6 * smooth((f - 205) / 92);
  return { pos: J([Math.sin(a) * r, 0.55, Math.cos(a) * r]), look: J([0, 1.7, 0]), fov: 50, roll: -0.04 };
};
// 5: one dragon, its ball
const S5a = (f: number) => { const m = mouthAt(JAR, 0); return dolly(add3(m, [1.9, -0.25, 0.75]), add3(m, [0, -0.02, -0.08]), pushK(f, 293, 0.003, 0.007), { fov: 40, roll: 0.05 }); };
// 6: the toad below it, mouth open; tilts up to the dragon on "wide open"
const S6a = (f: number) => { const t = mouthAt(JAR, 0, true); return dolly(add3(t, [-0.75, 0.12, 1.45]), add3(t, [0, 0.05, 0]), pushK(f, 346, 0.0026), { fov: 40, roll: -0.05 }); };
const S6b = (f: number) => { const t = mouthAt(JAR, 0, true); return dolly(add3(t, [-1.05, 0.1, 1.9]), add3(t, [0.05, 0.75, 0]), pushK(f, W.wide - 6, 0.002), { fov: 50, roll: -0.05 }); };
// 7: the demonstration: Zhang and the emperor at the jar, the ground shakes, one ball drops
const S7a = (f: number) => dolly(J([0.6, 1.7, 10.5]), J([-0.15, 1.3, 1.4]), pushK(f, 440, 0.0012), { fov: 44 });
const S7b = (f: number) => { const m = mouthAt(JAR, DEMO); return dolly(add3(m, [1.7, -0.45, 1.6]), add3(m, [0, -0.7, 0]), pushK(f, W.drops - 8, 0.0024), { fov: 52, roll: 0.04 }); };
const S7c = (f: number) => dolly(J([4.2, 2.6, 6.2]), J([1.2, 0.4, 1.2]), pushK(f, W.points - 3, 0.002), { fov: 46 });
// 8: the court applauds (from behind the jar, looking south at the courtiers)
const S8a = (f: number) => dolly(J([0.8, 4.6, -8.5]), J([0, 1.0, 6]), pushK(f, 584, 0.0026), { fov: 48, roll: 0.03 });
// 9: years pass: evening, a guard dozing by the jar, leaves falling
const S9a = (f: number) => dolly(J([5.6, 1.7, 8.2]), J([1.0, 1.05, 1.2]), pushK(f, 622, 0.0022), { fov: 44 });
// 10: one quiet day: the courtyard wide; cut to the west dragon as it lets go
const S10a = (f: number) => dolly(J([1.0, 3.0, 15]), J([0, 1.5, 0]), pushK(f, 665, 0.002), { fov: 42 });
const S10b = (f: number) => { const m = mouthAt(JAR, WEST); return dolly(add3(m, [-1.25, -0.25, 1.35]), add3(m, [0, -0.62, 0]), pushK(f, W.a5 - 2, 0.0024, 0.006), { fov: 54, roll: -0.05 }); };
// 11: everybody stops; cut to the calm capital from above
const S11a = (f: number) => dolly(J([-1.6, 2.6, -6.5]), J([0.3, 1.1, 8]), pushK(f, 760, 0.0024), { fov: 50, roll: -0.03 });
const S11b = (f: number) => dolly([70, 48, 130], [0, 2, 10], pushK(f, W.nobody2 - 2, 0.0014), { fov: 40 });
// 12: the rivals enjoy it
const S12a = (f: number) => dolly(J([1.0, 1.6, 10]), J([0.42, 1.4, 2.6]), pushK(f, 840, 0.0016, 0.004), { fov: 48, roll: -0.03 });
// 13: a messenger gallops in through the south gate
const S13a = (f: number) => { const r = ridePos(f); return { pos: [9, D0 + 1.5, 35] as V3, look: lerp3([r[0], D0 + 1.7, r[2]], [1, D0 + 1.7, 38], 0.15), fov: 46 }; };
// 14: the news: the messenger kneels with a scroll, the rivals' faces drop
const S14a = (f: number) => dolly(J([0.2, 1.7, 12.5]), J([0.5, 1.3, 2.6]), pushK(f, 1006, 0.0012), { fov: 46 });
const S14b = (f: number) => dolly(J([0.2, 1.55, 7.2]), J([0.9, 1.75, 3.0]), pushK(f, W.far - 4, 0.002), { fov: 46 });
// 15-18: the diagrams
const SC = (f0: number) => (f: number) => dolly(CARD_CAM, CARD_AT, pushK(f, f0, 0.0016), { fov: 40 });
// 19: the empty plinth at dusk
const S19a = (f: number) => dolly(J([3.0, 1.2, 6.2]), J([0, 0.7, 0]), pushK(f, 1565, 0.0022, 0.005), { fov: 44, roll: 0.03 });
// 20: 2005, a lab: the new jar, the scientists
const S20a = (f: number) => dolly(L([3.6, 1.75, 6.6]), L([0, 1.3, 0.4]), pushK(f, 1675, 0.0018), { fov: 46 });
const S20b = (f: number) => { const m = mouthAt(LAB_JAR, 0); return dolly(add3(m, [1.2, -0.3, 1.9]), add3(m, [0, -0.6, 0]), pushK(f, 1762, 0.0024), { fov: 52 }); };
// 21: somewhere out there: a hillside at sunset, a farmer walks past; cut to the dragon head in the grass
const S21a = (f: number) => dolly(H([6.5, 1.8, 10.5]), H([0, 0.6, 0.6]), pushK(f, 1803, 0.0018), { fov: 44 });
const S21b = (f: number) => { const m = buriedMouth(); return dolly(add3(m, [-0.75, 0.18, 2.25]), add3(m, [-0.04, -0.36, 0.06]), pushK(f, W.the20 - 2, 0.0018, 0.004), { fov: 44, roll: 0.04 }); };

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 60, s: S2a }, { f: 98, dur: 40, s: S2b }],
  3: [{ f: 151, s: S3a }],
  4: [{ f: 205, s: S4a }],
  5: [{ f: 293, s: S5a }],
  6: [{ f: 346, s: S6a }, { f: W.wide - 6, dur: 28, s: S6b }],
  7: [{ f: 440, s: S7a }, { f: W.drops - 8, cut: true, s: S7b }, { f: W.points - 3, cut: true, s: S7c }],
  8: [{ f: 584, s: S8a }],
  9: [{ f: 622, s: S9a }],
  10: [{ f: 665, s: S10a }, { f: W.a5 - 2, cut: true, s: S10b }],
  11: [{ f: 760, s: S11a }, { f: W.nobody2 - 2, cut: true, s: S11b }],
  12: [{ f: 840, s: S12a }],
  13: [{ f: 921, s: S13a }],
  14: [{ f: 1006, s: S14a }, { f: W.far - 4, cut: true, s: S14b }],
  15: [{ f: 1137, s: SC(1137) }],
  16: [{ f: 1200, s: SC(1200) }],
  17: [{ f: 1295, s: SC(1295) }],
  18: [{ f: 1422, s: SC(1422) }],
  19: [{ f: 1565, s: S19a }],
  20: [{ f: 1675, s: S20a }, { f: 1762, cut: true, s: S20b }],
  21: [{ f: 1803, s: S21a }, { f: W.the20 - 2, cut: true, s: S21b }],
};

/** the dragon of the buried jar that faces the hillside camera (k 1), its mouth in world space */
export const BURIED_K = 1;
export const buriedMouth = (): V3 => {
  const d = dirOf(BURIED_K), c = Math.cos(BURIED_TILT), s = Math.sin(BURIED_TILT);
  // tilt about the x axis (toward +z): local (x, y, z) -> (x, y c - z s, y s + z c)
  const x = d[0] * BALL_R, y = MOUTH_Y, z = d[2] * BALL_R;
  return [BURIED[0] + x, BURIED[1] + y * c - z * s, BURIED[2] + y * s + z * c];
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(56), 0.3], [T(W.shakes), 0.6], [T(524), 0.4], [T(745), 0.6], [T(1790), 0.3]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const Ln = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * Ln * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 6 },      // hook: low, the jar sharp, the hall soft
  { f: 60, cInf: 0 },     // palace wide
  { f: 151, cInf: 11, focus: () => [-1.3, D0 + 1.75, 2.4] },  // Zhang MS
  { f: 205, cInf: 6 },    // reveal orbit
  { f: 293, cInf: 14 },   // ball CU
  { f: 346, cInf: 13 },   // toad CU
  { f: 440, cInf: 8 },    // demo
  { f: W.drops - 8, cInf: 12 },
  { f: W.points - 3, cInf: 6 },
  { f: 584, cInf: 9 },    // court
  { f: 622, cInf: 9 },    // years
  { f: 665, cInf: 0 },    // quiet wide
  { f: W.a5 - 2, cInf: 13 },
  { f: 760, cInf: 7 },    // everybody stops
  { f: W.nobody2 - 2, cInf: 0 },
  { f: 840, cInf: 10 },   // rivals
  { f: 921, cInf: 4 },    // gate
  { f: 1006, cInf: 8 },   // news
  { f: 1137, cInf: 10 },  // cards
  { f: 1565, cInf: 9 },   // empty plinth
  { f: 1675, cInf: 8 },   // lab
  { f: 1762, cInf: 12 },
  { f: 1803, cInf: 3 },   // hillside
  { f: W.the20 - 2, cInf: 13 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};

/** near framing objects (Kenney GLB name, base pos, height, yaw), visible while a <= f < b within one shot */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { a: 0, b: 64, kit: "plant_bushLarge", pos: [-4.4, D0, 4.8], s: 0.9 },
  { a: 1565, b: 1679, kit: "plant_bushLarge", pos: [2.0, D0, 3.9], s: 0.8 },
  { a: 1803, b: W.the20 - 2, kit: "grass_large", pos: [HILL[0] + 4.4, D0, HILL[2] + 7.6], s: 0.9 },
];
/** per-shot fog (near, far) override: the long aerials see further */
export const FOG_SHOT: Record<number, [number, number]> = { 2: [80, 600], 11: [120, 700], 21: [40, 500] };
