import type { LightName } from "../../engine/lights";
// Timeline of "The Frog That Wasn't Electric" (Bologna, 1780s-1800: Luigi Galvani hangs frog legs on brass hooks from
// an iron railing and they kick; he calls it animal electricity; Alessandro Volta copies it, then decides the two
// metals did it and the frog was only the detector; he stacks copper and zinc discs with brine-soaked cardboard, the
// first battery, writes to the Royal Society in 1800, and names the effect galvanism; nerves do run on electricity, so
// Galvani was half right): shots timed to the voice words (voice/frogs/words.json, frames = s x 30), the pile posed per
// frame, and the camera grammar of the earlier shorts: smootherstep glides, every hold creeps in, big reframes are
// cuts, impacts are 7-frame kicks.
export const FPS = 30;
export const TOTAL = 2045;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/frogs/words.json) ----------------
export const W = {
  worlds: 2, battery: 15, argument: 41, frog: 69, legs: 79,
  in: 98, bologna: 100, luigi: 152, galvani: 161, muscles: 186, move: 197,
  one: 216, hung: 228, frog2: 237, legs2: 247, iron: 262, railing: 270, brass: 294, hooks: 302,
  whenever: 319, touched: 339, leg: 363, kicked: 370,
  hung2: 387, wood: 394, glass: 402, nothing: 415,
  galvani2: 432, thrilled: 448, frog3: 471, electricity: 514,
  animal: 539, electricity2: 546, living: 570, battery2: 578, legs3: 591,
  then: 610, physicist: 614, alessandro: 634, volta: 648, paper: 668, copied: 690, experiment: 701,
  luckily: 720, voltas: 730, frogs: 740, kicked2: 747,
  unluckily: 767, galvani3: 785, volta2: 811, decided: 819, nothing2: 845,
  you: 872, metals: 897, touching: 905, wet: 921, push: 936, current: 941,
  think: 969, water: 980, tanks: 987, heights: 1005, joined: 1020, pipe: 1034,
  water2: 1048, flows: 1054, wiggles: 1096,
  brass2: 1114, iron2: 1133, tanks2: 1147, frog4: 1172, leg2: 1181, wiggled: 1208,
  to: 1224, prove: 1226, volta3: 1243, frogs2: 1257, entirely: 1270,
  he: 1292, stacked: 1294, copper: 1302, zinc: 1316, discs: 1321, cardboard: 1342, soaked: 1355, salt: 1365, water3: 1372,
  tall: 1400, pile: 1407, sandwiches: 1424, pushed: 1456, steady: 1462, current2: 1471, itself: 1492,
  in2: 1525, y1800: 1528, wrote: 1552, royal: 1562, society: 1570, london: 1587, battery3: 1609, arrived: 1622,
  and: 1645, name: 1649, galvanism: 1708, after: 1732, rival: 1743,
  but: 1760, twist: 1776, nerves: 1787, electrical: 1830, signals: 1851,
  so: 1867, galvani4: 1870, half: 1889, right: 1895,
  the: 1907, frog5: 1909, electric: 1923, not: 1949, enough: 1964, power: 1970, anything: 1981,
};

// ---------------- places ----------------
/** Galvani's roof terrace: the flat top of his palazzo, floor at TER_Y; an iron railing runs along its front edge
 *  (z = RAIL_Z, x from -9 to 9) with the city of red roofs and the two leaning towers beyond (toward -z) */
export const TER_Y = D0 + 14;
export const TER: V3 = [0, TER_Y, 0];
export const RAIL_Z = -6, RAIL_H = 1.05;
/** the two towers (Asinelli, tall; Garisenda, short and leaning) */
export const TOWER_A: V3 = [-60, D0, -190], TOWER_G: V3 = [-44, D0, -184];
/** Galvani's study and Volta's laboratory (one room plan each, sets.ts buildRoom) */
export const STUDY: V3 = [-900, D0, -700];
export const LAB: V3 = [-900, D0, 700];
export const ROOM_H = 3.6;
/** the pile stands on Volta's bench */
export const PILE: V3 = [LAB[0] - 1.0, D0 + 0.95, LAB[2] - 2.7];
/** the frog-leg stand on Volta's bench */
export const STAND: V3 = [LAB[0] - 2.1, D0 + 0.95, LAB[2] - 2.65];
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];

// ---------------- the pile ----------------
/** cells: copper-cardboard-zinc sandwiches stacked so far (0..CELLS); drop: the falling top cell 0..1 (1 = landed);
 *  show: the pile is in the shot; live: the wires spark 0..1 */
export const CELLS = 18;
export type Poses = { cells: number; drop: number; show: boolean; live: number };
const NOP: Poses = { cells: 0, drop: 1, show: false, live: 0 };
const S0 = 1300, S1 = 1446;
export const posesAt = (id: number, f: number): Poses => {
  switch (id) {
    case 1: return { ...NOP, show: true, cells: CELLS, live: 1 };
    case 13: {
      const x = clamp01((f - S0) / (S1 - S0)) * CELLS, n = Math.floor(x);
      return { ...NOP, show: true, cells: Math.min(CELLS, n), drop: n >= CELLS ? 1 : x - n, live: f >= W.pushed - 2 ? 1 : 0 };
    }
    default: return NOP;
  }
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "city" | "railing" | "woodcard" | "study" | "voltaread" | "luckily" | "unluckily" | "metalcard" | "tankcard"
  | "tankcard2" | "nofrogs" | "stack" | "lettercard" | "galvanism" | "nervecard" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 98, light: "day", crowd: "hook", pool: 0.3 },
  { id: 2, a: 98, b: 214, light: "day", crowd: "city" },
  { id: 3, a: 214, b: 385, light: "day", crowd: "railing" },
  { id: 4, a: 385, b: 430, light: "day", crowd: "woodcard" },
  { id: 5, a: 430, b: 608, light: "day", crowd: "study", pool: 0.3 },
  { id: 6, a: 608, b: 718, light: "day", crowd: "voltaread", pool: 0.3 },
  { id: 7, a: 718, b: 765, light: "day", crowd: "luckily", pool: 0.3 },
  { id: 8, a: 765, b: 870, light: "day", crowd: "unluckily", pool: 0.3 },
  { id: 9, a: 870, b: 967, light: "day", crowd: "metalcard" },
  { id: 10, a: 967, b: 1110, light: "day", crowd: "tankcard" },
  { id: 11, a: 1110, b: 1222, light: "day", crowd: "tankcard2" },
  { id: 12, a: 1222, b: 1290, light: "day", crowd: "nofrogs", pool: 0.3 },
  { id: 13, a: 1290, b: 1523, light: "day", crowd: "stack", pool: 0.3 },
  { id: 14, a: 1523, b: 1643, light: "day", crowd: "lettercard" },
  { id: 15, a: 1643, b: 1758, light: "day", crowd: "galvanism", pool: 0.3 },
  { id: 16, a: 1758, b: 1865, light: "day", crowd: "nervecard" },
  { id: 17, a: 1865, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 4: 8, 5: 12, 6: 12, 9: 10, 10: 8, 11: 8, 12: 10, 14: 10, 15: 12, 16: 10, 17: 16 };
export const FLASH_AT = 98;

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
const Tr = R(TER), Sm = R(STUDY), Lm = R(LAB);
const CAMS: Record<number, Key[]> = {
  // 1 hook: Volta's pile on the bench, close and low, the wires crackling; Volta grinning behind it
  1: [{ f: 0, s: cam(0, Lm([-1.85, 1.22, -1.55]), Lm([-0.95, 1.16, -2.7]), 40, -0.03, 0.0022, 0.006) },
    { f: W.frog - 8, dur: 18, s: cam(W.frog - 8, Lm([-1.65, 1.3, -1.25]), Lm([-0.7, 1.2, -2.6]), 44, -0.03, 0.002, 0.004) }],
  // 2 Bologna: high over the red roofs and the towers, craning down to Galvani on his roof terrace
  2: [{ f: 94, cut: true, s: crane(94, [26, TER_Y + 26, 44], Tr([3.2, 1.75, 4.6]), [-40, TER_Y + 22, -170], Tr([-0.7, 1.45, -3.8]), 46, 96, 0.02) },
    { f: 190, s: cam(190, Tr([3.2, 1.75, 4.6]), Tr([-0.7, 1.45, -3.8]), 46, 0.02, 0.002, 0.004) }],
  // 3 the railing: frog legs on brass hooks, Galvani hanging them; closer on the hook that swings onto the iron
  3: [{ f: 210, cut: true, s: cam(210, Tr([0.9, 1.5, -1.6]), Tr([-0.4, 1.0, -6.0]), 46, 0.03, 0.002, 0.005) },
    { f: W.touched - 6, cut: true, s: cam(W.touched - 6, Tr([-0.15, 1.15, -4.25]), Tr([-0.75, 0.88, -6.0]), 40, -0.03, 0.002, 0.004) }],
  4: [{ f: 381, s: SC(381) }],
  // 5 the study: Galvani thrilled; closer on "animal electricity"
  5: [{ f: 426, s: cam(426, Sm([1.0, 1.5, 2.6]), Sm([-0.5, 1.35, -1.3]), 46, -0.03, 0.002, 0.005) },
    { f: W.animal - 4, cut: true, s: cam(W.animal - 4, Sm([0.15, 1.52, 0.9]), Sm([-0.55, 1.5, -1.3]), 38, 0.03, 0.0022, 0.005) }],
  // 6 Volta's lab: Volta reads the paper, then sets up his own frog leg on the bench
  6: [{ f: 604, s: cam(604, Lm([1.6, 1.5, 1.4]), Lm([-0.5, 1.3, -1.9]), 46, 0.03, 0.002, 0.005) }],
  // 7 close on Volta's frog leg: it kicks too
  7: [{ f: 714, cut: true, s: cam(714, Lm([-0.3, 1.4, 0.5]), Lm([-1.5, 1.18, -2.55]), 42, -0.03, 0.002, 0.005) }],
  // 8 Volta decides the frog had nothing to do with it
  8: [{ f: 761, cut: true, s: cam(761, Lm([0.55, 1.52, 0.8]), Lm([-0.05, 1.42, -2.0]), 38, 0.03, 0.0022, 0.005) }],
  9: [{ f: 866, s: SC(866) }],
  10: [{ f: 963, s: SC(963) }],
  11: [{ f: 1106, s: SC(1106) }],
  // 12 Volta pushes the frog stand away
  12: [{ f: 1218, s: cam(1218, Lm([0.3, 1.45, 0.6]), Lm([-0.9, 1.2, -2.4]), 44, 0.03, 0.002, 0.005) }],
  // 13 the pile, disc by disc; wider as it stands tall and sparks
  13: [{ f: 1286, cut: true, s: cam(1286, Lm([-1.9, 1.28, -1.3]), Lm([-0.95, 1.12, -2.7]), 40, -0.03, 0.0018, 0.004) },
    { f: W.tall - 6, cut: true, s: cam(W.tall - 6, Lm([-1.2, 1.55, 0.9]), Lm([-0.6, 1.2, -2.5]), 44, -0.03, 0.002, 0.005) }],
  14: [{ f: 1519, s: SC(1519) }],
  // 15 the study: Galvani hears the name
  15: [{ f: 1639, s: cam(1639, Sm([0.5, 1.5, 1.4]), Sm([-0.6, 1.45, -1.3]), 40, -0.03, 0.002, 0.005) }],
  16: [{ f: 1754, s: SC(1754) }],
  // 17 golden: the terrace at sunset, Galvani and a live frog on the railing, the city glowing beyond
  17: [{ f: 1861, s: cam(1861, Tr([1.9, 1.6, -1.0]), Tr([-0.9, 1.3, -5.6]), 46, -0.03, 0.0016, 0.004) },
    { f: W.not - 8, dur: 20, s: cam(W.not - 8, Tr([1.4, 1.5, -1.6]), Tr([-0.5, 1.2, -5.8]), 40, -0.03, 0.0014, 0.003) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.battery), 0.35], [T(W.legs), 0.25], [T(W.galvani), 0.2], [T(W.kicked), 0.45], [T(W.nothing), 0.2],
  [T(W.electricity), 0.25], [T(W.legs3), 0.2], [T(W.experiment), 0.2], [T(W.kicked2), 0.4], [T(W.nothing2), 0.25], [T(W.current), 0.2],
  [T(W.wiggles), 0.2], [T(W.wiggled), 0.25], [T(W.entirely), 0.25], [T(W.water3), 0.2], [T(W.pushed), 0.4], [T(W.itself), 0.2],
  [T(W.arrived), 0.3], [T(W.galvanism), 0.35], [T(W.rival), 0.2], [T(W.signals), 0.2], [T(W.right), 0.25], [T(W.anything), 0.35]];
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
  { f: 0, cInf: 12 }, { f: 94, cInf: 2 }, { f: 190, dur: 20, cInf: 6 }, { f: 210, cInf: 9 }, { f: W.touched - 6, cInf: 12 }, { f: 381, cInf: 10 },
  { f: 426, cInf: 8 }, { f: W.animal - 4, cInf: 11 }, { f: 604, cInf: 8 }, { f: 714, cInf: 12 }, { f: 761, cInf: 11 }, { f: 866, cInf: 10 },
  { f: 1218, cInf: 9 }, { f: 1286, cInf: 12 }, { f: W.tall - 6, cInf: 9 }, { f: 1519, cInf: 10 }, { f: 1639, cInf: 10 }, { f: 1754, cInf: 10 },
  { f: 1861, cInf: 8, focus: () => Tr([-0.7, 1.4, -5.0]) },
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
  { a: 190, b: 214, kit: "pots", pos: Tr([2.4, 0, 2.8]), s: 1.0, yaw: 0.4 },
  { a: 1861, b: TOTAL, kit: "pots", pos: Tr([2.0, 0, -1.6]), s: 1.0, yaw: 1.2 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 2: [60, 700], 3: [40, 520], 17: [60, 700] };
void add3; void smooth;
