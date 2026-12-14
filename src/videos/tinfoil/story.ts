// Timeline of "Mary Had a Little Machine" (1877: at his Menlo Park lab Edison hands his machinist a sketch; thirty
// hours later the tinfoil phonograph is built; Edison shouts "Mary had a little lamb" into the horn and the machine
// says it back; the foil tears after a few plays; sound is air shaking (a paper cup), the disc pushes the needle into
// the foil, the dents shake it back out; weeks later it bids a New York magazine office good night; the man who taught
// a machine to listen was partly deaf): shots timed to the voice words (voice/tinfoil/words.json, frames = s x 30),
// the machine posed per frame, and the camera grammar of the earlier shorts: smootherstep glides, every hold creeps
// in, big reframes are cuts, impacts are 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 2025;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/tinfoil/words.json) ----------------
export const W = {
  y1877: 2, machine: 37, spoke: 46, first: 57, time: 63, and: 76, thing: 91, said: 105, nursery: 128, rhyme: 141,
  thomas: 155, edison: 165, ran: 184, busy: 195, invention: 206, lab: 220, menlo: 237, park: 248, jersey: 267,
  one: 286, day: 292, handed: 302, machinist: 318, strange: 337, little: 352, sketch: 357,
  metal: 377, cylinder: 384, crank: 406, horn: 421, needle: 437,
  thirty: 454, hours: 464, later: 473, machine2: 487, built: 502,
  edison2: 517, wrapped: 526, cylinder2: 538, sheet: 556, tinfoil: 568,
  leaned: 591, horn2: 605, turned: 622, crank2: 631, shouted: 646, mary: 664, had: 672, little2: 678, lamb: 684,
  then: 698, moved: 703, needle2: 714, back: 724, start: 737, turned2: 762, crank3: 770, again: 779,
  machine3: 795, said2: 809, back2: 818, him: 830,
  luckily: 841, worked: 857, very: 866, first2: 874, time2: 884,
  unluckily: 898, tinfoil2: 917, tore: 931, few: 950, plays: 956, every: 983, recording: 991, gone: 1018,
  you: 1034, sound: 1043, air: 1064, shaking: 1069, shout: 1093, paper: 1109, cup: 1119, bottom: 1138, trembles: 1151,
  edisons: 1174, horn3: 1184, thin: 1201, disc: 1210, trembled: 1222, pushing: 1264, needle3: 1274, foil: 1291, trail: 1308, dents: 1333,
  run: 1351, needle4: 1359, back3: 1368, dents2: 1385, shake: 1406, disc2: 1419, shakes: 1453, air2: 1468, again2: 1474,
  few2: 1489, weeks: 1495, edisons2: 1521, team: 1532, walked: 1545, magazine: 1559, office: 1574, york: 1591,
  put: 1609, machine4: 1615, desk: 1629, turned3: 1646, crank4: 1655, asked: 1673, editors: 1687, how: 1697, wished: 1728, good: 1739, night: 1745,
  man: 1761, taught: 1773, listen: 1797, partly: 1816, deaf: 1828, nearly: 1842, life: 1862,
  so: 1879, heard: 1885, marys: 1893, lamb2: 1911, less: 1936, clearly: 1942, machine5: 1960, did: 1972,
};

// ---------------- places ----------------
/** a New York street of brick terraces (sets.ts buildStreet: fronts face +z at z = 0, the door at x = 0) */
export const HOME: V3 = [0, D0, 0];
/** Menlo Park: the lab building's yard (sets.ts buildGarden: the building's front at z = 0 facing +z) */
export const GARDEN: V3 = [1400, D0, 0];
/** Edison's lab (STUDY) and the magazine office (HALL), one room plan each */
export const STUDY: V3 = [-900, D0, -700];
export const HALL: V3 = [-900, D0, 0];
export const ROOM_H = 3.6;
/** the machine's table in the middle of each room */
export const TABLE: V3 = [0.2, 0, -0.2], TABLE_H = 0.85;
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];

// ---------------- the machine ----------------
/** place: which room the machine sits in (null = hidden); parts shown (0..4: cylinder, crank, horn, needle); foil 0 none,
 *  1 wrapped, 2 torn; spin = cylinder turn (rad); arm = needle arm swung back 0..1 */
export type Poses = { place: V3 | null; parts: number; foil: number; spin: number; arm: number; sketch: boolean };
const NOP: Poses = { place: null, parts: 4, foil: 1, spin: 0, arm: 0, sketch: false };
const crankFrom = (f: number, f0: number, f1: number) => Math.max(0, Math.min(f, f1) - f0) * 0.35;
export const posesAt = (id: number, f: number): Poses => {
  switch (id) {
    case 1: case 2: return { ...NOP, place: STUDY, spin: f * 0.3 };
    case 4: return { ...NOP, place: null, sketch: true };
    case 5: return { ...NOP, place: STUDY, foil: 0, parts: f >= W.needle - 2 ? 4 : f >= W.horn - 2 ? 3 : f >= W.crank - 2 ? 2 : f >= W.cylinder - 4 ? 1 : 0 };
    case 6: return { ...NOP, place: STUDY, foil: 0, parts: 4 };
    case 7: return { ...NOP, place: STUDY, foil: f >= W.tinfoil - 2 ? 1 : 0 };
    case 8: return { ...NOP, place: STUDY, spin: crankFrom(f, W.turned, 700) };
    case 9: return { ...NOP, place: STUDY, spin: crankFrom(f, W.turned2, 800) + 6, arm: smooth((f - W.moved) / 20) * (1 - smooth((f - W.start) / 12)) };
    case 10: case 11: return { ...NOP, place: STUDY, spin: f * 0.3 };
    case 12: return { ...NOP, place: STUDY, foil: f >= W.tore - 2 ? 2 : 1, spin: Math.min(f, W.tore) * 0.3 };
    case 17: return { ...NOP, place: HALL, spin: crankFrom(f, W.turned3, 1760) };
    case 18: return { ...NOP, place: STUDY, spin: f * 0.25 };
    default: return NOP;
  }
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "rhyme" | "menlo" | "sketch" | "parts" | "night" | "foil" | "shout" | "needle" | "saidback" | "luckily" | "tore"
  | "cupcard" | "disccard" | "playcard" | "street" | "office" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 76, light: "day", crowd: "hook", pool: 0.3 },
  { id: 2, a: 76, b: 152, light: "day", crowd: "rhyme", pool: 0.3 },
  { id: 3, a: 152, b: 284, light: "day", crowd: "menlo", sunAz: 150 },
  { id: 4, a: 284, b: 374, light: "day", crowd: "sketch", pool: 0.3 },
  { id: 5, a: 374, b: 452, light: "day", crowd: "parts", pool: 0.3 },
  { id: 6, a: 452, b: 515, light: "lamp", crowd: "night" },
  { id: 7, a: 515, b: 587, light: "day", crowd: "foil", pool: 0.3 },
  { id: 8, a: 587, b: 696, light: "day", crowd: "shout", pool: 0.3 },
  { id: 9, a: 696, b: 791, light: "day", crowd: "needle", pool: 0.3 },
  { id: 10, a: 791, b: 839, light: "day", crowd: "saidback", pool: 0.3 },
  { id: 11, a: 839, b: 896, light: "day", crowd: "luckily", pool: 0.3 },
  { id: 12, a: 896, b: 1032, light: "day", crowd: "tore", pool: 0.3 },
  { id: 13, a: 1032, b: 1172, light: "day", crowd: "cupcard" },
  { id: 14, a: 1172, b: 1349, light: "day", crowd: "disccard" },
  { id: 15, a: 1349, b: 1486, light: "day", crowd: "playcard" },
  { id: 16, a: 1486, b: 1604, light: "day", crowd: "street", sunAz: 150 },
  { id: 17, a: 1604, b: 1754, light: "day", crowd: "office", pool: 0.3 },
  { id: 18, a: 1754, b: TOTAL, light: "golden", crowd: "ending", pool: 0.3 },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 2: 0, 3: 12, 4: 12, 6: 12, 7: 12, 13: 10, 14: 8, 15: 8, 16: 14, 17: 12, 18: 14 };
export const FLASH_AT = 76;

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
/** a slow crane between two positions and two targets */
const crane = (f0: number, p0: V3, p1: V3, l0: V3, l1: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur);
  return { pos: [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u] as V3, look: [l0[0] + (l1[0] - l0[0]) * u, l0[1] + (l1[1] - l0[1]) * u, l0[2] + (l1[2] - l0[2]) * u] as V3, fov, roll };
};
const R = (o: V3) => (d: V3): V3 => add3(o, d);
export const Lb = R(STUDY), Of = R(HALL), Hm = R(HOME), Gd = R(GARDEN);
/** the machine on its table (the cylinder's centre), and the marks of the cast round it */
export const MACH: V3 = [TABLE[0], TABLE_H + 0.16, TABLE[2]];
export const ED: V3 = [TABLE[0] - 0.55, 0, TABLE[2] - 0.55], KR: V3 = [TABLE[0] + 0.6, 0, TABLE[2] - 0.5];

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: close on the machine, the horn talking, Edison beside it
  1: [{ f: 0, s: cam(0, Lb([MACH[0] + 0.35, 1.45, MACH[2] + 3.0]), Lb([MACH[0] - 0.05, 1.35, MACH[2] - 0.2]), 46, -0.04, 0.0018, 0.004) }],
  // 2 the rhyme: a little wider, Edison and his machinist
  2: [{ f: 72, s: cam(72, Lb([MACH[0] + 0.2, 1.45, MACH[2] + 3.4]), Lb([MACH[0], 1.2, MACH[2]]), 48, 0.03, 0.0018, 0.004) }],
  // 3 Menlo Park: a crane down onto the lab's yard; cut at "lab" to Edison by the door
  3: [{ f: 148, s: crane(148, Gd([14, 12, 26]), Gd([8, 4, 18]), Gd([0, 3, 0]), Gd([-0.5, 2, 2]), 50, 80, 0.02) },
    { f: W.lab - 4, cut: true, s: cam(W.lab - 4, Gd([1.0, 1.6, 6.2]), Gd([-0.3, 1.45, 1.6]), 40, 0.03, 0.0022, 0.005) }],
  // 4 the sketch handed over: Edison and the machinist by the bench
  4: [{ f: 280, s: cam(280, Lb([0.2, 1.55, 3.4]), Lb([-0.3, 1.35, -1.6]), 44, 0.03, 0.002, 0.005) }],
  // 5 the parts: close on the table
  5: [{ f: 370, s: cam(370, Lb([MACH[0] + 0.15, 1.35, MACH[2] + 1.35]), Lb([MACH[0], 1.0, MACH[2]]), 44, -0.03, 0.0016, 0.004) }],
  // 6 night: the machinist hammering by lamplight
  6: [{ f: 448, s: cam(448, Lb([MACH[0] + 2.4, 1.4, MACH[2] + 2.6]), Lb([MACH[0] + 0.5, 1.1, MACH[2]]), 46, 0.03, 0.0018, 0.004) }],
  // 7 the tinfoil: Edison wrapping, close
  7: [{ f: 511, s: cam(511, Lb([MACH[0] - 0.1, 1.45, MACH[2] + 2.2]), Lb([MACH[0] - 0.25, 1.2, MACH[2] - 0.2]), 44, 0.03, 0.0018, 0.004) }],
  // 8 he leans into the horn and shouts
  8: [{ f: 583, s: cam(583, Lb([MACH[0] + 0.05, 1.5, MACH[2] + 3.4]), Lb([MACH[0] - 0.1, 1.35, MACH[2] - 0.1]), 46, -0.03, 0.0018, 0.004) }],
  // 9 the needle moved back to the start: very close on the cylinder
  9: [{ f: 692, s: cam(692, Lb([MACH[0] + 0.5, 1.2, MACH[2] + 0.8]), Lb([MACH[0], 1.02, MACH[2]]), 44, 0.03, 0.0014, 0.004) }],
  // 10 it says it back: everyone round the table
  10: [{ f: 787, s: cam(787, Lb([MACH[0] + 0.1, 1.6, MACH[2] + 3.6]), Lb([MACH[0], 1.25, MACH[2]]), 48, -0.03, 0.002, 0.005) }],
  // 11 luckily: Edison and the machinist cheering
  11: [{ f: 835, s: cam(835, Lb([MACH[0] - 0.6, 1.5, MACH[2] + 3.0]), Lb([MACH[0] - 0.1, 1.3, MACH[2] + 0.2]), 46, 0.03, 0.002, 0.005) }],
  // 12 the foil tears: close on the cylinder, Edison's face behind
  12: [{ f: 892, s: cam(892, Lb([MACH[0] - 0.2, 1.25, MACH[2] + 2.4]), Lb([MACH[0] - 0.1, 1.1, MACH[2] - 0.3]), 44, -0.03, 0.0016, 0.004) }],
  13: [{ f: 1028, s: SC(1028) }],
  14: [{ f: 1168, s: SC(1168) }],
  15: [{ f: 1345, s: SC(1345) }],
  // 16 New York: the team walks the box down the street to the office door
  16: [{ f: 1482, s: cam(1482, Hm([7, 1.7, 9.5]), Hm([1, 1.6, 2]), 48, 0.03, 0.0016, 0.004) }],
  // 17 the office: the editors at the desk, the machine on the table
  17: [{ f: 1600, s: cam(1600, Of([MACH[0] + 0.2, 1.6, MACH[2] + 3.8]), Of([MACH[0], 1.25, MACH[2] - 0.2]), 48, 0.03, 0.0018, 0.004) }],
  // 18 golden: Edison bent to the horn, a hand to his ear
  18: [{ f: 1750, s: cam(1750, Lb([MACH[0] + 0.05, 1.5, MACH[2] + 3.4]), Lb([MACH[0] - 0.1, 1.3, MACH[2] - 0.1]), 44, -0.03, 0.0014, 0.003) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.spoke), 0.3], [T(W.rhyme), 0.2], [T(W.sketch), 0.2], [T(W.built), 0.25], [T(W.shouted), 0.3], [T(W.lamb), 0.25],
  [T(W.said2), 0.35], [T(W.tore), 0.3], [T(W.night), 0.25], [T(W.deaf), 0.25], [T(W.did), 0.3]];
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
  { f: 0, cInf: 10, focus: () => Lb(MACH) }, { f: 72, cInf: 8 }, { f: 148, cInf: 2 }, { f: W.lab - 4, cInf: 12 }, { f: 280, cInf: 9 },
  { f: 370, cInf: 12, focus: () => Lb(MACH) }, { f: 448, cInf: 9 }, { f: 511, cInf: 10 }, { f: 583, cInf: 9 }, { f: 692, cInf: 12, focus: () => Lb(MACH) },
  { f: 787, cInf: 8 }, { f: 835, cInf: 9 }, { f: 892, cInf: 12, focus: () => Lb(MACH) }, { f: 1028, cInf: 10 }, { f: 1482, cInf: 4 },
  { f: 1600, cInf: 8 }, { f: 1750, cInf: 10 },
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
  { a: W.lab - 4, b: 284, kit: "pots", pos: Gd([2.2, 0, 4.4]), s: 1.0 },
  { a: 1482, b: 1604, kit: "crate", pos: Hm([5.0, 0, 5.4]), s: 0.75, yaw: 0.4 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 3: [60, 500], 16: [40, 400] };
