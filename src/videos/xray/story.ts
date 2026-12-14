// Timeline of "X Still Means Unknown" (1895: in his Wurzburg lab Roentgen wraps a glowing tube in black cardboard;
// across the dark room a painted screen shines; a book does not stop it, his hand shows its bones; he calls the rays X;
// his wife Anna Bertha's hand is the first picture, ring and all; skin lets the rays through, bone and gold stop them,
// like a torch through fingers; doctors find bullets within weeks; the first Nobel Prize in Physics, no patent; in German
// they are Roentgen rays, in English still the unknown rays): shots timed to the voice words (voice/xray/words.json,
// frames = s x 30), the apparatus posed per frame, and the camera grammar of the earlier shorts: smootherstep glides,
// every hold creeps in, big reframes are cuts, impacts are 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 2010;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/xray/words.json) ----------------
export const W = {
  showed: 35, wedding: 45, ring: 56, skeleton: 76, still: 116, wearing: 124, y1895: 144, wurzburg: 184, germany: 201,
  wilhelm: 226, roentgen: 238, testing: 254, tube: 278, glowed: 290, electricity: 305,
  night: 334, wrapped: 345, tube2: 356, black: 367, cardboard: 374, no: 400, light: 406, out: 424,
  switched: 437, on: 452, across: 465, dark: 476, room: 486, little: 502, screen: 521, began: 532, shine: 543,
  something: 560, invisible: 571, escaping: 592, cardboard2: 624, room2: 656,
  book: 678, screen2: 707, still2: 718, glowed2: 726, hand: 755, way: 770, screen3: 788, saw: 808, bones: 816, fingers: 837, moving: 855,
  didnt: 873, rays: 898, called: 926, x: 938, unknown: 951,
  luckily: 971, wife: 988, anna: 998, agreed: 1021, test: 1049,
  unluckily: 1065, saw2: 1087, picture: 1094, hand2: 1118, reportedly: 1142, said: 1157, seen: 1181, death: 1197,
  see: 1214, rays2: 1224, straight: 1240, soft: 1255, skin: 1279, dense: 1297, bone: 1322, gold: 1335, stop: 1351,
  torch: 1390, fingers2: 1409, night2: 1422, glow: 1443, red: 1452, except: 1467, bones2: 1482, block: 1494,
  within: 1511, weeks: 1519, doctors: 1537, find: 1579, bullets: 1588, broken: 1602, bones3: 1612,
  won: 1634, first: 1647, nobel: 1660, prize: 1670, physics: 1685, never: 1710, patented: 1717, thing: 1732,
  germany2: 1748, called2: 1776, roentgen2: 1785, rays3: 1797, english: 1821, never2: 1844, name: 1876,
  century: 1895, later: 1907, still3: 1927, call: 1934, unknown2: 1949, rays4: 1965,
};

// ---------------- places ----------------
/** a Wurzburg street (sets.ts buildStreet: fronts face +z at z = 0, the door at x = 0) */
export const HOME: V3 = [0, D0, 0];
/** the Physics Institute in Wurzburg (sets.ts buildGarden: the building's front at z = 0 facing +z) */
export const GARDEN: V3 = [1400, D0, 0];
/** Roentgen's lab (STUDY) and a hospital room (HALL), one room plan each */
export const STUDY: V3 = [-900, D0, -700];
export const HALL: V3 = [-900, D0, 0];
export const ROOM_H = 3.6;
/** the apparatus table, the screen across the room, the book stand between */
export const TABLE: V3 = [0.6, 0, -0.4], TABLE_H = 0.85;
export const SCREEN: V3 = [-2.4, 0, -1.4], BOOK: V3 = [-0.9, 0, -0.9];
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];

// ---------------- the apparatus ----------------
/** place: which room (null = hidden); wrap: black cardboard on the tube 0..1; on: tube current 0..1; screen glow 0..1;
 *  book on its stand; plate on the table (Anna's hand) */
export type Poses = { place: V3 | null; wrap: number; on: number; screen: number; book: boolean; plate: boolean };
const NOP: Poses = { place: null, wrap: 1, on: 0, screen: 0, book: false, plate: false };
const ramp = (f: number, f0: number, d = 8) => smooth((f - f0) / d);
export const posesAt = (id: number, f: number): Poses => {
  switch (id) {
    case 1: return { ...NOP, place: STUDY, wrap: 0, on: 1, screen: 0.3, plate: true };
    case 3: return { ...NOP, place: STUDY, wrap: 0, on: 1 };
    case 4: return { ...NOP, place: STUDY, wrap: ramp(f, W.wrapped, W.cardboard - W.wrapped), on: 0 };
    case 5: return { ...NOP, place: STUDY, on: ramp(f, W.switched - 2, 4), screen: ramp(f, W.began - 2, 14) };
    case 7: return { ...NOP, place: STUDY, on: 1, screen: 1, book: f >= W.book - 3 };
    case 8: case 9: return { ...NOP, place: STUDY, on: 1, screen: 1 };
    case 10: case 11: return { ...NOP, place: STUDY, wrap: 0, on: id === 10 ? 1 : 0, plate: true };
    case 17: return { ...NOP, place: STUDY, wrap: 0, on: 1, screen: 0.8 };
    default: return NOP;
  }
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "platecard" | "intro" | "wrap" | "switch" | "invcard" | "book" | "hand" | "x" | "anna" | "death"
  | "rayscard" | "torchcard" | "doctors" | "nobelcard" | "street" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 93, light: "lamp", crowd: "hook" },
  { id: 2, a: 93, b: 142, light: "day", crowd: "platecard" },
  { id: 3, a: 142, b: 329, light: "day", crowd: "intro", sunAz: 150, pool: 0.3 },
  { id: 4, a: 329, b: 435, light: "lamp", crowd: "wrap" },
  { id: 5, a: 435, b: 560, light: "lamp", crowd: "switch" },
  { id: 6, a: 560, b: 670, light: "day", crowd: "invcard" },
  { id: 7, a: 670, b: 744, light: "lamp", crowd: "book" },
  { id: 8, a: 744, b: 871, light: "lamp", crowd: "hand" },
  { id: 9, a: 871, b: 971, light: "lamp", crowd: "x" },
  { id: 10, a: 971, b: 1065, light: "day", crowd: "anna", pool: 0.3 },
  { id: 11, a: 1065, b: 1213, light: "day", crowd: "death", pool: 0.3 },
  { id: 12, a: 1213, b: 1379, light: "day", crowd: "rayscard" },
  { id: 13, a: 1379, b: 1511, light: "day", crowd: "torchcard" },
  { id: 14, a: 1511, b: 1632, light: "day", crowd: "doctors", pool: 0.3 },
  { id: 15, a: 1632, b: 1745, light: "day", crowd: "nobelcard" },
  { id: 16, a: 1745, b: 1891, light: "day", crowd: "street", sunAz: 150 },
  { id: 17, a: 1891, b: TOTAL, light: "golden", crowd: "ending", pool: 0.3 },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 2: 0, 3: 12, 4: 12, 6: 10, 7: 10, 10: 14, 12: 10, 13: 8, 14: 12, 15: 10, 16: 12, 17: 14 };
export const FLASH_AT = 93;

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
/** the tube on its table, and the marks of the cast */
export const MACH: V3 = [TABLE[0], TABLE_H + 0.3, TABLE[2]];
export const RO: V3 = [TABLE[0] - 0.55, 0, TABLE[2] - 0.5], AN: V3 = [TABLE[0] + 0.55, 0, TABLE[2] - 0.5];
const SC_: V3 = [SCREEN[0], 1.25, SCREEN[2]];

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: lamplit, Roentgen holding up the plate beside the glowing tube
  1: [{ f: 0, s: cam(0, Lb([MACH[0] - 0.05, 1.5, MACH[2] + 3.6]), Lb([MACH[0] - 0.05, 1.35, MACH[2] - 0.3]), 48, -0.03, 0.0018, 0.004) }],
  2: [{ f: 89, s: SC(89) }],
  // 3 Wurzburg: a crane down onto the institute; cut at "Wilhelm" to the lab, the tube glowing on the table
  3: [{ f: 138, s: crane(138, Gd([14, 12, 26]), Gd([8, 4, 18]), Gd([0, 3, 0]), Gd([-0.5, 2, 2]), 50, 80, 0.02) },
    { f: W.wilhelm - 4, cut: true, s: cam(W.wilhelm - 4, Lb([MACH[0] + 0.1, 1.5, MACH[2] + 3.2]), Lb([MACH[0] - 0.2, 1.3, MACH[2] - 0.3]), 46, 0.03, 0.002, 0.005) }],
  // 4 night: wrapping the tube, close on the table
  4: [{ f: 325, s: cam(325, Lb([MACH[0] + 0.2, 1.45, MACH[2] + 2.4]), Lb([MACH[0] - 0.1, 1.2, MACH[2] - 0.2]), 44, -0.03, 0.0018, 0.004) }],
  // 5 the switch, then cut across the dark room to the screen
  5: [{ f: 431, s: cam(431, Lb([MACH[0] + 0.3, 1.4, MACH[2] + 2.2]), Lb([MACH[0], 1.15, MACH[2]]), 44, 0.03, 0.0016, 0.004) },
    { f: W.across + 4, cut: true, s: cam(W.across + 4, Lb([SC_[0] + 2.0, 1.45, SC_[2] + 2.6]), Lb([SC_[0] + 0.35, 1.2, SC_[2] - 0.1]), 44, -0.03, 0.0022, 0.005) }],
  6: [{ f: 556, s: SC(556) }],
  // 7 the book in the way: the book near, the screen glowing behind it
  7: [{ f: 666, s: cam(666, Lb([0.3, 1.5, 2.0]), Lb([-1.3, 1.15, -1.1]), 46, 0.03, 0.0018, 0.004) }],
  // 8 his hand in the way: close on the screen, his hand in front of it
  8: [{ f: 740, s: cam(740, Lb([SC_[0] + 1.6, 1.5, SC_[2] + 3.2]), Lb([SC_[0] + 0.4, 1.3, SC_[2] + 0.3]), 44, -0.03, 0.0016, 0.004) }],
  // 9 X: Roentgen alone, puzzled
  9: [{ f: 867, s: cam(867, Lb([SC_[0] + 1.6, 1.5, SC_[2] + 3.0]), Lb([SC_[0] + 1.0, 1.4, SC_[2] + 0.6]), 44, 0.03, 0.002, 0.005) }],
  // 10-11 Anna at the table, her hand on the plate
  10: [{ f: 967, s: cam(967, Lb([MACH[0] + 0.05, 1.5, MACH[2] + 3.2]), Lb([MACH[0], 1.3, MACH[2] - 0.3]), 46, 0.03, 0.0018, 0.004) }],
  11: [{ f: 1061, s: cam(1061, Lb([MACH[0] + 0.05, 1.55, MACH[2] + 3.8]), Lb([MACH[0] + 0.0, 1.45, MACH[2] - 0.4]), 48, -0.03, 0.0018, 0.004) }],
  12: [{ f: 1209, s: SC(1209) }],
  13: [{ f: 1375, s: SC(1375) }],
  // 14 the hospital: a doctor holds a plate to the window, the patient in bed
  14: [{ f: 1507, s: cam(1507, Of([0.2, 1.55, 3.2]), Of([-0.1, 1.3, -1.2]), 46, 0.03, 0.0018, 0.004) }],
  15: [{ f: 1628, s: SC(1628) }],
  // 16 the street: townsfolk talking, two bubbles
  16: [{ f: 1741, s: cam(1741, Hm([4.5, 1.7, 9.5]), Hm([0.5, 1.8, 2]), 46, 0.03, 0.0016, 0.004) }],
  // 17 golden: Roentgen by the glowing tube at the window
  17: [{ f: 1887, s: cam(1887, Lb([MACH[0] + 0.05, 1.5, MACH[2] + 3.4]), Lb([MACH[0] - 0.15, 1.35, MACH[2] - 0.3]), 46, -0.03, 0.0014, 0.003) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.skeleton), 0.3], [T(W.on), 0.25], [T(W.shine), 0.25], [T(W.bones), 0.3], [T(W.x), 0.35],
  [T(W.death), 0.3], [T(W.bullets), 0.2], [T(W.nobel), 0.25], [T(W.unknown2), 0.3]];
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
  { f: 0, cInf: 9 }, { f: 89, cInf: 10 }, { f: 138, cInf: 2 }, { f: W.wilhelm - 4, cInf: 9 }, { f: 325, cInf: 10, focus: () => Lb(MACH) },
  { f: 431, cInf: 10 }, { f: W.across + 4, cInf: 9 }, { f: 556, cInf: 10 }, { f: 666, cInf: 8 }, { f: 740, cInf: 10 }, { f: 867, cInf: 9 },
  { f: 967, cInf: 8 }, { f: 1061, cInf: 9 }, { f: 1209, cInf: 10 }, { f: 1507, cInf: 8 }, { f: 1628, cInf: 10 }, { f: 1741, cInf: 4 },
  { f: 1887, cInf: 9 },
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
  { a: 142, b: W.wilhelm - 4, kit: "pots", pos: Gd([2.2, 0, 4.4]), s: 1.0 },
  { a: 1741, b: 1891, kit: "crate", pos: Hm([4.4, 0, 6.2]), s: 0.75, yaw: 0.4 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 3: [60, 500], 16: [40, 400] };
