import type { LightName } from "../../engine/lights";
// Timeline of "How Heavy Is the Earth?" (London, 1797-98: Henry Cavendish, rich and painfully shy, writes his servants
// notes and builds a back staircase to dodge his housekeeper; he takes over John Michell's torsion balance, two small lead
// balls on a rod hung from a wire with two big lead balls beside them, seals it in a room, reads the tiny twist through a
// telescope in the wall, and finds the Earth about five and a half times denser than water): shots timed to the voice
// words (voice/weigh/words.json, frames = s x 30), the balance posed per frame, and the camera grammar of the earlier
// shorts: smootherstep glides, every hold creeps in, big reframes are cuts, impacts are 7-frame kicks.
export const FPS = 30;
export const TOTAL = 2100;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/weigh/words.json) ----------------
export const W = {
  weigh: 9, planet: 16, ask: 35, shyest: 45, man: 58, london: 69,
  henry: 84, cavendish: 90, richest: 121, scientists: 134, lived: 161,
  he: 177, shy: 199, wrote: 223, servants: 232, notes: 244, talking: 264,
  even: 283, built: 290, back: 297, staircase: 305, dodge: 338, housekeeper: 354,
  in: 376, seventeen: 379, set: 423, weigh2: 437, earth: 450,
  his: 464, tool: 468, designed: 482, john: 499, michell: 510, never: 532, use: 549,
  two: 566, small: 569, lead: 578, balls: 585, rod: 598, hung: 616, wire: 628,
  and: 645, beside: 647, huge: 673, lead2: 684, balls2: 692, heavy: 722, grown: 740, men: 748,
  luckily: 763, everything: 773, pulls: 784, even2: 823, balls3: 839,
  unluckily: 859, pull: 883, fifty: 901, million: 912, weaker: 934, weight: 952,
  you: 964, gravity: 975, isnt: 990, earth2: 1015, does: 1021,
  every: 1034, object: 1041, tugs: 1053, other: 1072, even3: 1088, you2: 1097, phone: 1111,
  its: 1127, faint: 1140, notice: 1149, unless: 1170, hangs: 1186, perfectly: 1195, still: 1209,
  the: 1223, big: 1225, tugged: 1243, closer: 1266, rod2: 1286, twisted: 1297, just: 1320, hair: 1328,
  measure: 1344, twist: 1353, know: 1377, hard: 1388, pulls2: 1406,
  compare: 1425, earths: 1449, pull2: 1457, much: 1490, earth3: 1496,
  but: 1522, slightest: 1527, draught: 1541, spoil: 1556, person: 1587, walking: 1598,
  so: 1621, cavendish2: 1624, sealed: 1638, room: 1653, watched: 1676, telescope: 1693, wall: 1714,
  a: 1728, shy2: 1729, dream: 1749, experiment: 1758,
  his2: 1779, answer: 1784, earth4: 1810, five: 1823, half: 1837, denser: 1856, water: 1873,
  within: 1886, one: 1900, percent: 1907, todays: 1921, value: 1932,
  weighed: 1949, shyest2: 1962, london2: 1986, without: 2007, setting: 2020, foot: 2031, room2: 2043,
};

// ---------------- places ----------------
/** Cavendish's town house: its brick front faces +z at z = 0, the black front door at x = 0; the street runs along x */
export const HOME: V3 = [0, D0, 0];
/** the garden at Clapham: the brick shed (the sealed experiment room) has its front wall at z = 0 facing +z, x -3..3;
 *  the telescope pokes out of that wall at TUBE */
export const GARDEN: V3 = [1400, D0, 0];
export const TUBE: V3 = [GARDEN[0] + 1.2, D0 + 1.9, GARDEN[2] + 0.42];
/** the study, the hall (with the back staircase) and the experiment room (one room plan each, sets.ts buildRoom) */
export const STUDY: V3 = [-900, D0, -700];
export const HALL: V3 = [-900, D0, 0];
export const LAB: V3 = [-900, D0, 700];
export const ROOM_H = 3.6;
/** the torsion balance stands on the floor of the experiment room: rod along x at ROD_Y, the wire hung from a frame */
export const BAL: V3 = [LAB[0] - 0.9, D0, LAB[2] - 0.9];
export const ROD_Y = 1.15, ROD_L = 1.2;
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];

// ---------------- the balance ----------------
/** show: in the shot; big: the big balls swung in beside the small ones 0..1; twist: the rod's turn (rad);
 *  wob: the draught's wobble amplitude (rad) */
export type Poses = { show: boolean; big: number; twist: number; wob: number };
const NOP: Poses = { show: false, big: 1, twist: 0, wob: 0 };
export const posesAt = (id: number, f: number): Poses => {
  switch (id) {
    case 8: return { ...NOP, show: true, big: 0, wob: 0.015 };
    case 9: return { ...NOP, show: true, big: smooth((f - W.beside + 4) / (W.huge + 6 - W.beside + 4)) };
    case 11: case 13: return { ...NOP, show: true };
    case 14: return { ...NOP, show: true, twist: 0.13 * smooth((f - W.tugged + 2) / (W.twisted + 6 - W.tugged + 2)) };
    case 16: return { ...NOP, show: true, twist: 0.1, wob: f < W.draught - 2 ? 0 : f < W.person - 4 ? 0.12 : 0.32 };
    default: return NOP;
  }
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "planetcard" | "door" | "rich" | "notes" | "stairs" | "garden" | "michell" | "small" | "big" | "pullcard"
  | "weak" | "tugcard" | "still" | "twist" | "comparecard" | "draught" | "telescope" | "dream" | "densitycard" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 35, light: "day", crowd: "planetcard" },
  { id: 2, a: 35, b: 84, light: "day", crowd: "door", sunAz: 150 },
  { id: 3, a: 84, b: 176, light: "day", crowd: "rich", pool: 0.3 },
  { id: 4, a: 176, b: 281, light: "day", crowd: "notes", pool: 0.3 },
  { id: 5, a: 281, b: 376, light: "day", crowd: "stairs", pool: 0.3 },
  { id: 6, a: 376, b: 464, light: "day", crowd: "garden", sunAz: 150 },
  { id: 7, a: 464, b: 566, light: "day", crowd: "michell" },
  { id: 8, a: 566, b: 645, light: "day", crowd: "small", pool: 0.3 },
  { id: 9, a: 645, b: 763, light: "day", crowd: "big", pool: 0.3 },
  { id: 10, a: 763, b: 859, light: "day", crowd: "pullcard" },
  { id: 11, a: 859, b: 964, light: "day", crowd: "weak", pool: 0.3 },
  { id: 12, a: 964, b: 1127, light: "day", crowd: "tugcard" },
  { id: 13, a: 1127, b: 1223, light: "day", crowd: "still", pool: 0.3 },
  { id: 14, a: 1223, b: 1344, light: "day", crowd: "twist", pool: 0.3 },
  { id: 15, a: 1344, b: 1522, light: "day", crowd: "comparecard" },
  { id: 16, a: 1522, b: 1621, light: "day", crowd: "draught", pool: 0.3 },
  { id: 17, a: 1621, b: 1728, light: "day", crowd: "telescope", sunAz: 150 },
  { id: 18, a: 1728, b: 1779, light: "day", crowd: "dream", sunAz: 150 },
  { id: 19, a: 1779, b: 1949, light: "day", crowd: "densitycard" },
  { id: 20, a: 1949, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 12, 4: 10, 6: 12, 7: 10, 8: 10, 10: 8, 11: 8, 12: 8, 13: 8, 15: 8, 16: 8, 17: 12, 19: 10, 20: 16 };
export const FLASH_AT = 35;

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
/** a slow crane between two positions */
const crane = (f0: number, p0: V3, p1: V3, look0: V3, look1: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur), L = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  return { pos: L(p0, p1), look: L(look0, look1), fov, roll };
};
/** cut keys: [frame, camera] */
const R = (o: V3) => (d: V3): V3 => add3(o, d);
const Hm = R(HOME), Gd = R(GARDEN), Sm = R(STUDY), Hl = R(HALL), Bl = R(BAL);
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: SC(0) }],
  // 2 the street: down from the chimneys to Cavendish peeking out of his front door
  2: [{ f: 31, cut: true, s: crane(31, Hm([7.5, 8.5, 20]), Hm([2.0, 1.6, 6.6]), Hm([-2, 4, 0]), Hm([0, 1.45, 0.4]), 46, 34, 0.02) },
    { f: 66, s: cam(66, Hm([2.0, 1.6, 6.6]), Hm([0, 1.45, 0.4]), 46, 0.02, 0.002, 0.004) }],
  // 3 the study: Cavendish among his books; closer on "richest"
  3: [{ f: 80, s: cam(80, Sm([1.0, 1.5, 2.6]), Sm([-0.5, 1.35, -1.3]), 46, -0.03, 0.002, 0.005) },
    { f: W.richest - 4, cut: true, s: cam(W.richest - 4, Sm([0.15, 1.52, 0.9]), Sm([-0.55, 1.5, -1.3]), 38, 0.03, 0.0022, 0.005) }],
  // 4 the hall: he hands the maid a note rather than speak
  4: [{ f: 172, s: cam(172, Hl([0.3, 1.5, 3.4]), Hl([-0.35, 1.35, -1.4]), 48, 0.03, 0.002, 0.005) },
    { f: W.notes - 4, cut: true, s: cam(W.notes - 4, Hl([-0.35, 1.55, 3.0]), Hl([-0.4, 1.45, -1.4]), 44, -0.03, 0.002, 0.004) }],
  // 5 the back staircase: the housekeeper comes in, he bolts up the stairs
  5: [{ f: 281, cut: true, s: cam(281, Hl([0.6, 1.8, 3.8]), Hl([-0.8, 1.6, -1.8]), 52, -0.03, 0.0016, 0.004) }],
  // 6 the garden at Clapham: the brick shed, Cavendish beside it, thinking about the Earth
  6: [{ f: 372, s: crane(372, Gd([5.5, 7.0, 19]), Gd([2.4, 1.5, 10.2]), Gd([-1, 3.0, 0]), Gd([-0.5, 2.0, 0.6]), 46, 40, 0.02) },
    { f: 412, s: cam(412, Gd([2.4, 1.5, 10.2]), Gd([-0.5, 2.0, 0.6]), 46, 0.02, 0.002, 0.004) }],
  7: [{ f: 460, s: SC(460) }],
  // 8 the balance: down the rod to a small lead ball, the wire running up out of frame
  8: [{ f: 562, s: cam(562, Bl([0.2, 1.4, 1.6]), Bl([0.42, 1.12, 0]), 42, -0.03, 0.002, 0.005) }],
  // 9 wider: the big balls swing in beside the small ones; Cavendish to the right
  9: [{ f: 641, cut: true, s: cam(641, Bl([0.35, 1.9, 3.3]), Bl([0, 1.45, -0.1]), 48, 0.03, 0.002, 0.005) }],
  10: [{ f: 759, s: SC(759) }],
  // 11 Cavendish beside the balance, dazed by fifty million
  11: [{ f: 855, s: cam(855, Bl([1.75, 1.55, 2.1]), Bl([0.7, 1.45, -0.3]), 42, -0.03, 0.002, 0.005) }],
  12: [{ f: 960, s: SC(960) }],
  // 13 close on a small ball and its wire, hanging still
  13: [{ f: 1123, s: cam(1123, Bl([-0.1, 1.3, 0.75]), Bl([-0.55, 1.18, -0.05]), 38, 0.02, 0.0016, 0.003) }],
  // 14 from above: the rod twists toward the big balls; closer on the hair's breadth
  14: [{ f: 1219, s: cam(1219, Bl([0.55, 2.5, 1.35]), Bl([0, 1.15, -0.05]), 44, 0.03, 0.002, 0.004) },
    { f: W.twisted - 6, cut: true, s: cam(W.twisted - 6, Bl([-0.4, 1.95, 0.8]), Bl([-0.62, 1.1, -0.05]), 42, -0.03, 0.002, 0.004) }],
  15: [{ f: 1340, s: SC(1340) }],
  // 16 the draught: the maid walks in, the rod swings wildly, Cavendish aghast
  16: [{ f: 1518, s: cam(1518, Bl([0.2, 1.8, 4.6]), Bl([0.1, 1.3, -0.2]), 56, -0.03, 0.0016, 0.004) }],
  // 17 outside the sealed shed: Cavendish at the telescope in the wall
  17: [{ f: 1617, s: cam(1617, Gd([4.6, 1.6, 7.4]), Gd([0.6, 2.0, 0.3]), 46, 0.02, 0.002, 0.005) },
    { f: W.telescope - 6, cut: true, s: cam(W.telescope - 6, Gd([3.0, 1.75, 3.6]), Gd([1.2, 1.6, 0.4]), 40, 0.02, 0.002, 0.004) }],
  // 18 close: a shy man's dream
  18: [{ f: 1728, cut: true, s: cam(1728, Gd([2.6, 1.8, 2.7]), Gd([1.55, 1.7, 0.55]), 38, -0.03, 0.0022, 0.005) }],
  19: [{ f: 1775, s: SC(1775) }],
  // 20 golden: the garden at sunset, the shed door shut, Cavendish outside it
  20: [{ f: 1945, s: cam(1945, Gd([3.6, 1.3, 8.0]), Gd([0.3, 2.4, 0.4]), 46, -0.03, 0.0016, 0.004) },
    { f: W.without - 8, s: crane(W.without - 8, Gd([3.4, 1.4, 6.6]), Gd([6.5, 6.5, 17]), Gd([0.8, 2.0, 0.8]), Gd([0, 3.2, 0]), 46, 80, -0.02) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.planet), 0.3], [T(W.london), 0.25], [T(W.richest), 0.2], [T(W.notes), 0.25], [T(W.housekeeper), 0.35],
  [T(W.earth), 0.3], [T(W.never), 0.2], [T(W.huge), 0.35], [T(W.men), 0.2], [T(W.pulls), 0.2], [T(W.weaker), 0.3], [T(W.phone), 0.25],
  [T(W.still), 0.15], [T(W.twisted), 0.3], [T(W.pulls2), 0.2], [T(W.earth3), 0.25], [T(W.walking), 0.35], [T(W.telescope), 0.2],
  [T(W.dream), 0.2], [T(W.water), 0.25], [T(W.value), 0.25], [T(W.room2), 0.3]];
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
  { f: 0, cInf: 10 }, { f: 31, cInf: 2 }, { f: 66, dur: 18, cInf: 6 }, { f: 80, cInf: 8 }, { f: W.richest - 4, cInf: 11 },
  { f: 172, cInf: 8 }, { f: W.notes - 4, cInf: 10 }, { f: 281, cInf: 8 }, { f: 372, cInf: 3 }, { f: 412, dur: 20, cInf: 6 }, { f: 460, cInf: 10 },
  { f: 562, cInf: 9 }, { f: 641, cInf: 5 }, { f: 759, cInf: 10 }, { f: 855, cInf: 10 }, { f: 960, cInf: 10 }, { f: 1123, cInf: 14 },
  { f: 1219, cInf: 9 }, { f: W.twisted - 6, cInf: 13 }, { f: 1340, cInf: 10 }, { f: 1518, cInf: 8 }, { f: 1617, cInf: 7 },
  { f: W.telescope - 6, cInf: 10 }, { f: 1728, cInf: 12 }, { f: 1775, cInf: 10 },
  { f: 1945, cInf: 8, focus: () => Gd([0.9, 1.5, 1.3]) },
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
  { a: 412, b: 464, kit: "pots", pos: Gd([2.6, 0, 5.4]), s: 1.0, yaw: 0.4 },
  { a: 1617, b: 1728, kit: "pots", pos: Gd([3.3, 0, 3.6]), s: 1.0, yaw: 1.0 },
  { a: 1945, b: TOTAL, kit: "pots", pos: Gd([-1.6, 0, 3.2]), s: 1.0, yaw: 1.2 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 2: [40, 500], 6: [60, 600], 17: [60, 600], 18: [60, 600], 20: [60, 700] };
void add3; void smooth;
