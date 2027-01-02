// Timeline of "She Solved Napoleon's Dancing Sand" (Sophie Germain, 1809-1816): shots timed to the voice words
// (voice/germain/words.json, frames = s x 30), with the camera grammar of the earlier shorts: smootherstep glides, every hold creeps in,
// big reframes are cuts. Places (metres): a palace room with the singing plate (HALL), her bedroom and study (STUDY), a professor's office
// (OFFICE), an exam room (EXAM), the university's front (UNI), a yard (YARD), a giant plate in a garden (MAC), Paris (PARIS) and the
// row of names on the tower (FRZ).
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 2040;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/germain/words.json) ----------------
export const W = {
  napoleon: 0, prize: 26, anyone: 40, explain: 60, dancing: 72, sand: 81, paris: 94, chladni: 144, sprinkles: 156, plate: 187, strokes: 205, edge: 218, bow: 243,
  sings: 267, marches: 303, star: 320, higher: 339, makes: 355, star2: 365, nobody: 390, why: 408, best: 426, look: 464, remember: 491, busy: 507,
  exactly: 522, enters: 546, sophie: 563, worse: 598, parents: 631, stop: 653, maths: 670, took: 691, fire: 703, clothes: 730, candles: 749,
  quilts: 793, lit: 813, did: 843, anyway: 849, university: 868, women: 897, homework: 930, man: 945, monsieur: 961, blanc: 975, good: 1002, professor: 1019, meet: 1038, him: 1043,
  fills: 1061, years: 1088, wrong: 1104, two2: 1120, years2: 1127, wrong2: 1144, luckily: 1159, beaten: 1186, unluckily: 1208, else: 1237, trying: 1250,
  rope: 1293, fast: 1297, splits: 1326, two: 1338, still: 1361, middle: 1379, every: 1418, kicked: 1457, parts: 1468, jump: 1480, piles: 1502, nothing: 1518, moves: 1526,
  star3: 1546, map: 1561, stillness: 1570, third: 1618, won: 1644, built: 1674, eiffel: 1683, wrote: 1705, seventy: 1710, names: 1731, hers: 1757, missing: 1767,
  in2026: 1784, city: 1816, list: 1833, women2: 1842, add: 1850, on: 1877, it: 1883, needed: 1897, three: 1905, tries: 1909, paris2: 1929, hundred: 1945, thirty: 1965, years3: 1978,
};

// ---------------- places ----------------
export const HALL: V3 = [0, 0, 0], STUDY: V3 = [200, 0, 0], OFFICE: V3 = [400, 0, 0], EXAM: V3 = [600, 0, 0], UNI: V3 = [1000, 0, 0], YARD: V3 = [1400, 0, 0], MAC: V3 = [1800, 0, 0], PARIS: V3 = [2400, 0, 0], FRZ: V3 = [3200, 0, 0];

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "chladni" | "bow" | "star" | "higher" | "savants" | "enters" | "parents" | "took" | "quilts" | "uni" | "man" | "prof" | "pages" | "wrong" | "lucky" | "alone" | "rope" | "every" | "kicked" | "map" | "won" | "tower" | "names" | "list" | "tries" | "years";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 92, light: "day", crowd: "hook" },
  { id: 2, a: 92, b: 152, light: "day", crowd: "chladni" },
  { id: 3, a: 152, b: 257, light: "day", crowd: "bow" },
  { id: 4, a: 257, b: 338, light: "day", crowd: "star" },
  { id: 5, a: 338, b: 424, light: "day", crowd: "higher" },
  { id: 6, a: 424, b: 522, light: "day", crowd: "savants" },
  { id: 7, a: 522, b: 592, light: "day", crowd: "enters" },
  { id: 8, a: 592, b: 689, light: "lamp", crowd: "parents" },
  { id: 9, a: 689, b: 770, light: "lamp", crowd: "took" },
  { id: 10, a: 770, b: 866, light: "lamp", crowd: "quilts" },
  { id: 11, a: 866, b: 915, light: "day", crowd: "uni" },
  { id: 12, a: 915, b: 991, light: "day", crowd: "man" },
  { id: 13, a: 991, b: 1053, light: "day", crowd: "prof" },
  { id: 14, a: 1053, b: 1120, light: "lamp", crowd: "pages" },
  { id: 15, a: 1120, b: 1159, light: "lamp", crowd: "wrong" },
  { id: 16, a: 1159, b: 1208, light: "day", crowd: "lucky" },
  { id: 17, a: 1208, b: 1268, light: "day", crowd: "alone" },
  { id: 18, a: 1268, b: 1392, light: "day", crowd: "rope" },
  { id: 19, a: 1392, b: 1442, light: "day", crowd: "every" },
  { id: 20, a: 1442, b: 1544, light: "day", crowd: "kicked" },
  { id: 21, a: 1544, b: 1588, light: "day", crowd: "map" },
  { id: 22, a: 1588, b: 1657, light: "lamp", crowd: "won" },
  { id: 23, a: 1657, b: 1705, light: "day", crowd: "tower" },
  { id: 24, a: 1705, b: 1781, light: "day", crowd: "names" },
  { id: 25, a: 1781, b: 1890, light: "day", crowd: "list" },
  { id: 26, a: 1890, b: 1929, light: "lamp", crowd: "tries" },
  { id: 27, a: 1929, b: TOTAL, light: "golden", crowd: "years" },
];
const IDS = (...c: Crowd[]) => SHOTS.filter((s) => c.includes(s.crowd)).map((s) => s.id);
/** daylight rooms, and every room (for the window light) */
export const ROOMS = IDS("hook", "chladni", "bow", "star", "higher", "savants", "enters", "prof", "lucky", "alone");
export const INDOORS = [...ROOMS, ...IDS("parents", "took", "quilts", "pages", "wrong", "won", "tries")];
export const XFADE: Record<number, number> = { 8: 8, 11: 8, 14: 8, 16: 8, 18: 8, 22: 8, 23: 8, 25: 8, 26: 8, 27: 8 };
export const FLASH_AT = 92;
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- what moves ----------------
export type PropPose = { t: number; id: number; f: number; cam: V3 };
export const CUT1 = 58, CUT3 = 201, CUT5 = 384, CUT12 = 941, CUT18 = 1350, CUT20 = 1496, CUT24 = 1755, CUT25 = 1866;
/** the palace plate: centre, height, radius; the giant one */
export const PX = 0.1, PZ = 0.2, PY = 1.0, PR = 0.52, MY = 1.2, MR = 2.3;
/** the sand: figure it leaves, figure it makes, how far it has got, how hard the plate shakes; pour 0..1 = sprinkling */
export type SandPose = { on: boolean; big: boolean; from: number; to: number; u: number; vib: number; pour: number };
export const sandAt = (id: number, f: number): SandPose => {
  const S = (from: number, to: number, u: number, vib: number, pour = 1, big = false) => ({ on: true, big, from, to, u: clamp01(u), vib, pour }), c = SHOTS[id - 1].crowd;
  switch (c) {
    case "hook": return S(0, 1, (f - 62) / 24, f >= 50 ? 1 : 0.5);
    case "chladni": return S(0, 0, 0, 0, 0);
    case "bow": return S(0, 0, 0, f >= W.strokes ? 0.5 : 0, (f - W.sprinkles + 4) / 34);
    case "star": return S(0, 1, (f - W.sings - 6) / 52, f >= W.sings - 3 ? 1 : 0.5);
    case "higher": return S(1, 2, (f - W.higher - 4) / 26, f < W.star2 + 8 ? 1 : 0);
    case "savants": case "enters": return S(2, 2, 1, 0);
    case "every": return S(0, 0, 0, smooth((f - 1396) / 10), 1, true);
    case "kicked": return S(0, 1, (f - W.kicked + 2) / 56, 1, 1, true);
    case "map": return S(1, 1, 1, 0.25 * (1 - smooth((f - 1550) / 20)), 1, true);
    default: return { on: false, big: false, from: 0, to: 0, u: 0, vib: 0, pour: 1 };
  }
};
/** the skipping rope: how many bellies (1 -> 2), and its turn */
export const ropeAt = (f: number) => { const k = smooth((f - W.splits + 4) / 12); return { one: 1 - k, two: k, ph: f < W.fast ? (f - 1268) * 0.3 : (W.fast - 1268) * 0.3 + (f - W.fast) * 0.3 + 0.0042 * Math.min(f - W.fast, 60) ** 2 * 1.2 }; };
/** room light: 1 = lit, lower = the fire and the candles are gone */
export const dimAt = (id: number, f: number) => { const c = SHOTS[id - 1].crowd; return c === "took" ? 1 - 0.22 * smooth((f - W.fire) / 5) - 0.36 * smooth((f - W.candles) / 5) : c === "quilts" ? 0.42 + 0.5 * smooth((f - W.lit + 2) / 6) : 1; };
const FARV: [number, number] = [90, 700];
export const FOG_SHOT: Record<number, [number, number]> = Object.fromEntries(SHOTS.map((s) => [s.id, FARV]));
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
const H = at(HALL), S = at(STUDY), O = at(OFFICE), E = at(EXAM), U = at(UNI), Y = at(YARD), M = at(MAC), P = at(PARIS), Z = at(FRZ);
/** cut keys: [frame, camera] */
const C0 = (f: number, pos: V3, look: V3, fov: number, roll = 0, rate = 0.003, punch = 0.007): Key => ({ f, cut: true, s: cam(f, pos, look, fov, roll, rate, punch) });
const CAMS: Record<number, Key[]> = {
  // 1 Napoleon and his prize; the sand dances
  1: [C0(0, H([0.0, 1.95, 4.3]), H([-0.1, 1.38, -0.1]), 44, 0.03, 0.0034), C0(CUT1, H([0.45, 2.85, 3.5]), H([-0.16, 1.24, -0.02]), 46, -0.05, 0.0044, 0.009)],
  // 2 Chladni
  2: [C0(92, H([-0.35, 1.9, 4.5]), H([0.05, 1.42, -0.3]), 46, -0.03, 0.0036)],
  // 3 sand, then the bow
  3: [C0(152, H([0.1, 2.5, 3.0]), H([0.08, 1.35, -0.1]), 46, 0.03, 0.0032), C0(CUT3, H([1.35, 1.95, 2.3]), H([0.34, 1.2, 0.1]), 44, -0.05, 0.0034)],
  // 4 the star, from above
  4: [C0(257, H([0.15, 3.75, 1.75]), H([PX, 1.0, PZ + 0.02]), 42, 0.05, 0.0024, 0.005)],
  // 5 a new star; nobody can say why
  5: [C0(338, H([0.05, 3.7, 1.55]), H([PX, 1.0, PZ + 0.02]), 42, -0.06, 0.003, 0.006), C0(CUT5, H([0.05, 1.5, 3.1]), H([0.05, 1.5, -0.9]), 46, 0.03, 0.0036)],
  // 6 the best mathematicians in France
  6: [C0(424, H([0.15, 2.1, 4.4]), H([0.05, 1.35, -0.5]), 46, -0.03, 0.0026, 0.005)],
  // 7 exactly one
  7: [C0(522, H([-0.3, 1.9, 4.6]), H([-0.12, 1.35, 0]), 45, 0.03, 0.0036)],
  // 8 parents
  8: [C0(588, S([0.05, 1.9, 4.9]), S([0.0, 1.42, -0.6]), 46, -0.03, 0.0026)],
  // 9 took away
  9: [C0(689, S([0.1, 2.0, 5.0]), S([0.0, 1.45, -1.2]), 50, 0.03, 0.0026)],
  // 10 quilts
  10: [C0(770, S([-0.1, 1.75, 3.9]), S([0, 1.3, -0.3]), 44, -0.03, 0.0026)],
  // 11-12 the university
  11: [C0(862, U([-0.4, 2.0, 7.4]), U([0, 1.75, 0]), 46, 0.03, 0.0036)],
  12: [C0(915, U([0.5, 1.9, 6.4]), U([0.05, 1.5, 1.0]), 46, -0.03, 0.003), C0(CUT12, U([-0.2, 1.75, 5.1]), U([-0.02, 1.5, 1.6]), 42, 0.04, 0.0034)],
  // 13 the professor
  13: [C0(991, O([-0.1, 1.85, 4.6]), O([0.0, 1.42, -0.4]), 46, -0.03, 0.0032)],
  // 14-15 pages and pages
  14: [C0(1049, S([0.1, 2.0, 4.8]), S([0, 1.5, -0.5]), 46, 0.03, 0.0028)],
  15: [C0(1120, S([-0.5, 2.3, 4.6]), S([0.02, 1.5, -0.4]), 47, -0.05, 0.004, 0.008)],
  // 16-17 the exam room
  16: [C0(1155, E([0.15, 1.85, 5.3]), E([0.08, 1.3, 0]), 45, 0.03, 0.0034)],
  17: [C0(1208, E([0.1, 3.3, 5.1]), E([0, 0.95, -0.3]), 52, -0.03, 0.003, 0.006)],
  // 18 the rope
  18: [C0(1264, Y([0.15, 1.7, 7.1]), Y([0, 1.3, 0]), 50, 0.02, 0.0016, 0.003), C0(CUT18, Y([0.2, 1.6, 6.9]), Y([0, 1.1, 0]), 50, -0.03, 0.0034)],
  // 19-21 the giant plate
  19: [C0(1392, M([-1.2, 4.3, 8.2]), M([0, 1.15, 0]), 46, 0.04, 0.003)],
  20: [C0(1442, M([1.0, 5.6, 7.0]), M([0, 1.1, 0.1]), 45, -0.04, 0.0026, 0.005), C0(CUT20, M([0.5, 2.5, 4.2]), M([0.0, 1.25, 0.5]), 46, 0.05, 0.003)],
  21: [C0(1544, M([0.1, 10.6, 2.6]), M([0, 1.2, 0.06]), 44, 0.06, 0.0028, 0.006)],
  // 22 she won
  22: [C0(1584, S([0.0, 1.85, 4.6]), S([0, 1.45, -0.4]), 45, -0.03, 0.0034)],
  // 23 the tower
  23: [C0(1653, P([5, 2.2, 60]), P([0, 23, 0]), 56, 0.03, 0.003, 0.006)],
  // 24 the names; the gap
  24: [C0(1705, Z([-2.6, 2.3, 5.6]), Z([-1.0, 2.35, 0]), 44, -0.04, 0.003), C0(CUT24, Z([1.62, 2.45, 7.2]), Z([1.36, 2.02, 0]), 50, 0.04, 0.0034)],
  // 25 the list
  25: [C0(1777, P([-1.4, 1.7, 116.5]), P([0.1, 2.5, 110]), 48, -0.03, 0.0024, 0.005), C0(CUT25, P([0.5, 1.7, 115.2]), P([0.22, 1.5, 110]), 44, 0.04, 0.0044, 0.009)],
  // 26 three tries
  26: [C0(1886, S([0.1, 1.85, 4.5]), S([0, 1.45, -0.4]), 45, 0.03, 0.0038)],
  // 27 a hundred and thirty-seven years
  27: [C0(1925, P([0.9, 1.7, 116.2]), P([0, 2.4, 110]), 48, -0.02, 0.0024, 0.005)],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = ([["prize", 0.3], ["dancing", 0.35], ["plate", 0.3], ["bow", 0.3], ["sings", 0.5], ["star", 0.45], ["star2", 0.45], ["why", 0.3], ["busy", 0.4], ["enters", 0.35], ["sophie", 0.4], ["stop", 0.4], ["fire", 0.45], ["clothes", 0.4], ["candles", 0.5], ["lit", 0.35], ["anyway", 0.35], ["women", 0.45], ["man", 0.3], ["blanc", 0.35], ["good", 0.3], ["him", 0.4], ["wrong", 0.55], ["wrong2", 0.55], ["beaten", 0.3], ["trying", 0.3], ["splits", 0.45], ["still", 0.3], ["every", 0.45], ["jump", 0.45], ["nothing", 0.3], ["map", 0.3], ["won", 0.55], ["eiffel", 0.4], ["seventy", 0.35], ["missing", 0.45], ["list", 0.35], ["it", 0.45], ["tries", 0.3], ["years3", 0.4]] as [keyof typeof W, number][]).map(([w, g]) => [T(W[w]), g]);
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
  { f: 0, cInf: 7 }, { f: CUT1, cInf: 6 }, { f: 92, cInf: 7 }, { f: 152, cInf: 7 }, { f: CUT3, cInf: 9 }, { f: 257, cInf: 4 }, { f: CUT5, cInf: 9 }, { f: 424, cInf: 6 }, { f: 522, cInf: 7 }, { f: 592, cInf: 6 }, { f: 689, cInf: 0 }, { f: 770, cInf: 8 }, { f: 866, cInf: 6 }, { f: CUT12, cInf: 9 }, { f: 991, cInf: 7 }, { f: 1053, cInf: 5 }, { f: 1159, cInf: 7 }, { f: 1208, cInf: 0 }, { f: 1268, cInf: 5 }, { f: 1392, cInf: 4 }, { f: CUT20, cInf: 8 }, { f: 1544, cInf: 0 }, { f: 1588, cInf: 7 }, { f: 1657, cInf: 0 }, { f: CUT24, cInf: 7 }, { f: 1781, cInf: 6 }, { f: CUT25, cInf: 9 }, { f: 1890, cInf: 7 }, { f: 1929, cInf: 6 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i < DOF.length - 1 && f >= DOF[i + 1].f) i++;
  return { focus: DOF[i].focus, cInf: DOF[i].cInf };
};

// ---------------- near framing objects (world positions) ----------------
export type Fg = { kit: string; pos: V3; a: number; b: number; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
