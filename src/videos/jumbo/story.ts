// Timeline of "Why 21 Elephants Crossed the Brooklyn Bridge" (1884: Barnum's elephants march over the bridge that New
// York no longer trusts, and the rotten wire that is still in its cables): shots timed to the voice words
// (voice/jumbo/words.json, frames = s x 30), the procession posed per frame, and the camera grammar of the earlier
// shorts: smootherstep glides, every hold creeps in, big reframes are cuts.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 1992;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/jumbo/words.json) ----------------
export const W = {
  twentyone: 0, elephants: 13, marched: 35, brooklyn: 54, toprove: 81, fall: 100, down: 106,
  whenit: 120, y1883: 136, longest: 176, earth: 217,
  six: 232, woman: 251, fell: 258, stairs: 268, crowd: 292, panicked: 302, twelve: 319, died: 333,
  itwasnt: 347, fault: 369, but: 386, stopped: 397, trusting: 404,
  now: 422, circus: 433, barnum: 449, offered: 505, five: 512, dollars: 530, walk: 542, star: 551, elephant: 560, across: 570,
  bosses: 599, no: 616, suddenly: 632, yes: 650,
  soone: 665, evening: 674, out: 698, twenty: 709, elephants2: 718, seventeen: 730, camels: 742,
  andat: 761, back: 775, sixt: 789, tons: 795, jumbo: 804,
  thousands: 821, held: 844, breath: 853, thebridge: 868, didnt: 881, flinch: 892,
  because: 908, giant: 922, cable: 931, bundle: 955, fivet: 985, thousand: 995, steel: 1007, wires: 1015,
  pull: 1033, hair: 1040, snaps: 1055, pull2: 1078, ponytail: 1090, entire: 1118, person: 1128,
  every: 1144, carries: 1159, tiny: 1168, share: 1178, jumbo2: 1207, spread: 1220, thin: 1227,
  but2: 1239, hiding: 1260,
  while: 1282, crooked: 1315, dealer: 1324, slipped: 1335, rotten: 1348, wire: 1355,
  engineers: 1373, tested: 1387, eighty: 1397, rolls: 1402, fiveg: 1422, good: 1436, andit: 1453, woven: 1470,
  but3: 1490, roebling: 1507, designed: 1522, sixtimes: 1555, stronger: 1569,
  withthe: 1602, badwire: 1607, four: 1641, stronger2: 1655,
  added: 1676, hundred: 1684, goodw: 1706, everyc: 1724, made: 1751, crook: 1758, pay: 1765,
  nobody: 1778, took: 1793, out2: 1818, still: 1835, today: 1847,
  so: 1865, elephants3: 1875, prove: 1889, safe: 1908, rotten2: 1929, all: 1952,
};

// ---------------- places ----------------
/** the East River runs along x between z = -HW and +HW; the bridge runs along z at x = 0, its deck at DY */
export const HW = 64, WY = D0 - 1.45, DY = 14, BW = 6.6, TZ = 58, TOP = 37, ANCHZ = 128;
export const LANES = [-3.7, 3.7];
/** height of the main cables over the deck line */
export const cableY = (z: number): number => {
  const a = Math.abs(z), top = TOP + 0.3;
  if (a <= TZ) return DY + 2.1 + (top - DY - 2.1) * (a / TZ) ** 2;
  const u = Math.min(1, (a - TZ) / (ANCHZ - TZ));
  return top + (DY + 0.4 - top) * u - 4 * 3.2 * u * (1 - u);
};
/** height of the bridge stairs' treads above the street (z from the stair head) */
export const stepY = (z: number) => (z >= 3.78 ? 0 : z <= 0 ? 2 : 0.2 * Math.ceil((3.78 - z) / 0.42));
export const CX = 7.0; // x of the two outer cables (the inner pair runs over the middle pier)
export const STAIR: V3 = [-900, D0, 700], CIRCUS: V3 = [900, D0, 700], OFFICE: V3 = [-900, D0, -700], STUDY: V3 = [-1000, D0, -1000];
export const YARD: V3 = [900, D0, -700], CUT: V3 = [0, 220, 1500], RIG: V3 = [960, D0, 700];

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "setting" | "stairs" | "quiet" | "trust" | "barnum" | "office" | "parade" | "jumbo" | "breath" | "flinch"
  | "cable" | "hair" | "share" | "hiding" | "dealer" | "test" | "roebling" | "adding" | "today" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 118, light: "golden", crowd: "hook" },
  { id: 2, a: 118, b: 229, light: "day", crowd: "setting" },
  { id: 3, a: 229, b: 317, light: "day", crowd: "stairs" },
  { id: 4, a: 317, b: 384, light: "golden", crowd: "quiet" },
  { id: 5, a: 384, b: 420, light: "day", crowd: "trust" },
  { id: 6, a: 420, b: 587, light: "day", crowd: "barnum" },
  { id: 7, a: 587, b: 663, light: "day", crowd: "office", pool: 0.4 },
  { id: 8, a: 663, b: 759, light: "golden", crowd: "parade" },
  { id: 9, a: 759, b: 819, light: "golden", crowd: "jumbo" },
  { id: 10, a: 819, b: 866, light: "golden", crowd: "breath" },
  { id: 11, a: 866, b: 907, light: "golden", crowd: "flinch" },
  { id: 12, a: 907, b: 1031, light: "day", crowd: "cable" },
  { id: 13, a: 1031, b: 1142, light: "day", crowd: "hair" },
  { id: 14, a: 1142, b: 1238, light: "day", crowd: "share" },
  { id: 15, a: 1238, b: 1281, light: "night", crowd: "hiding" },
  { id: 16, a: 1281, b: 1369, light: "day", crowd: "dealer" },
  { id: 17, a: 1369, b: 1488, light: "day", crowd: "test" },
  { id: 18, a: 1488, b: 1672, light: "day", crowd: "roebling", pool: 0.4 },
  { id: 19, a: 1672, b: 1777, light: "day", crowd: "adding" },
  { id: 20, a: 1777, b: 1863, light: "day", crowd: "today" },
  { id: 21, a: 1863, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 8, 4: 10, 6: 8, 8: 10, 12: 8, 15: 10, 16: 8, 18: 8, 20: 10, 21: 10 };
export const FLASH_AT = 118;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the procession (marching toward -z) ----------------
export const VW = 1.3; // walking speed (m/s)
export const STRIDE = 1.46; // metres walked per leg cycle
/** z of the leading elephant */
export const headZ = (id: number, f: number): number => {
  const t = (f - SHOTS[id - 1].a) / FPS;
  switch (id) {
    case 1: return 27 - VW * t;
    case 8: return 49 - VW * t;
    case 9: return -58 - VW * t;
    case 11: return -30 - VW * t;
    case 21: return 24 - VW * t;
    default: return NaN;
  }
};
export type Beast = { i: number; kind: "ele" | "camel" | "jumbo"; x: number; z: number; s: number };
/** twenty elephants two by two, then seventeen camels, then Jumbo */
export const herd = (id: number, f: number): Beast[] => {
  const hz = headZ(id, f), out: Beast[] = [];
  if (!isFinite(hz)) return out;
  for (let k = 0; k < 20; k++) out.push({ i: k, kind: "ele", x: LANES[k % 2] + 0.25 * Math.sin(k * 2.3), z: hz + 2.9 * k, s: 0.96 + 0.09 * Math.sin(k * 1.7) });
  for (let k = 0; k < 17; k++) out.push({ i: 30 + k, kind: "camel", x: (k % 2 ? -2.2 : -4.9) + 0.25 * Math.sin(k * 1.9), z: hz + 62 + 1.75 * k, s: 0.95 });
  out.push({ i: 60, kind: "jumbo", x: LANES[0] + 0.5, z: hz + 97, s: 1.42 });
  return out;
};
/** in the second half of shot 8 the procession has moved on: the camels pass */
export const paradeShift = (f: number) => (f >= W.seventeen - 3 ? -92 : 0);

export type PropPose = { t: number; id: number; f: number };
export const propPose = (id: number, f: number): PropPose => ({ t: f / FPS, id, f });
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
const S3 = at(STAIR), CI = at(CIRCUS), OF = at(OFFICE), ST = at(STUDY), YA = at(YARD), CT = at(CUT), RI = at(RIG);
/** a camera that retreats in front of the procession (z relative to its head) while creeping in */
const lead = (id: number, f0: number, pos: V3, look: V3, fov: number, roll: number, rate = 0.0022, punch = 0.004) => (f: number): Shot => {
  const z = headZ(id, f);
  return dolly([pos[0], pos[1], z + pos[2]], [look[0], look[1], z + look[2]], pushK(f, f0, rate, punch), { fov, roll });
};

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: the herd marching right at us; the long bridge full of elephants
  1: [{ f: 0, s: lead(1, 0, [-2.2, DY + 1.15, -8.4], [-2.8, DY + 1.95, 0], 48, -0.04) }, { f: W.toprove - 4, cut: true, s: cam(W.toprove - 4, [19, DY + 6.5, 0], [0.5, DY + 2.2, 25], 50, 0.03, 0.003, 0.006) }],
  // 2 1883: the bridge over the harbour; the towers and the web of cables from the deck
  2: [{ f: 112, s: cam(112, [23, 31, 120], [-5, 17, 0], 54, -0.02, 0.0024, 0.004) }, { f: W.longest - 3, cut: true, s: cam(W.longest - 3, [3.4, DY + 1.9, 22], [1.2, DY + 10.5, 58], 56, 0.03, 0.003, 0.005) }],
  // 3 the stairs
  3: [{ f: 224, s: cam(224, S3([1.6, 2.5, 9.6]), S3([0, 1.9, 0]), 48, 0.02) }, { f: W.crowd - 3, cut: true, s: cam(W.crowd - 3, S3([-1.9, 2.6, 8.2]), S3([0.1, 2.1, -0.4]), 46, -0.06, 0.003, 0.008) }],
  // 4 the empty stairs, then up to the bridge standing there
  4: [{ f: 311, s: cam(311, S3([1.2, 1.35, 6.8]), S3([0.1, 0.9, 1.6]), 40, -0.02, 0.0018, 0.003) }, { f: W.itwasnt - 4, dur: 34, s: cam(W.itwasnt - 4, S3([1.6, 1.7, 8.6]), S3([0, 7.2, -12]), 50, 0.0, 0.0018, 0.003) }],
  // 5 nobody wants to walk on it
  5: [{ f: 384, s: cam(384, [-1.6, DY + 1.9, 26.5], [-2.9, DY + 2.15, 35], 44, 0.04, 0.003, 0.006) }],
  // 6 Barnum at his circus; his star
  6: [{ f: 415, s: cam(415, CI([0.6, 1.7, 7.6]), CI([0.75, 2.15, 0]), 48, -0.02) }, { f: W.barnum - 3, cut: true, s: cam(W.barnum - 3, CI([-0.4, 1.75, 4.9]), CI([0.3, 1.62, 0]), 43, 0.04, 0.0026, 0.006) }, { f: W.walk - 3, cut: true, s: cam(W.walk - 3, CI([-1.0, 1.35, 9.4]), CI([1.3, 2.35, -2]), 47, -0.04, 0.003, 0.007) }],
  // 7 the bridge bosses
  7: [{ f: 587, s: cam(587, OF([0.9, 1.7, 4.6]), OF([0.08, 1.55, -1.4]), 50, 0.03) }, { f: W.suddenly - 3, cut: true, s: cam(W.suddenly - 3, OF([-0.8, 1.6, 4.0]), OF([-0.12, 1.66, -1.6]), 46, -0.04, 0.003, 0.008) }],
  // 8 out of the arch; the camels
  8: [{ f: 658, s: cam(658, [-2.3, DY + 1.5, 35.5], [-3.1, DY + 4.2, 56], 50, 0.03) }, { f: W.seventeen - 3, cut: true, s: cam(W.seventeen - 3, [5.9, DY + 2.0, 15.6], [-3.3, DY + 1.5, 20.4], 45, -0.04) }],
  // 9 Jumbo
  9: [{ f: 759, s: (f) => { const z = headZ(9, f) + 97; return dolly([8.6, DY + 2.7, z - 6.6], [-2.6, DY + 2.0, z - 0.2], pushK(f, 759, 0.0026, 0.005), { fov: 50, roll: -0.03 }); } },
    { f: W.sixt - 3, cut: true, s: (f) => { const z = headZ(9, f) + 97; return dolly([-2.2, DY + 0.75, z - 8.6], [-2.95, DY + 2.35, z], pushK(f, W.sixt - 3, 0.0032, 0.008), { fov: 47, roll: 0.05 }); } }],
  // 10 the crowd on the quay
  10: [{ f: 819, s: cam(819, [24.5, D0 + 2.5, HW - 5.2], [23.2, D0 + 1.75, HW + 4.5], 46, -0.03, 0.003, 0.007) }],
  // 11 the bridge does not move
  11: [{ f: 866, s: cam(866, [-19, DY + 6.5, -52], [0.3, DY + 2.6, -26], 50, -0.03, 0.003, 0.006) }],
  // 12 the cable over the deck; cut open
  12: [{ f: 902, s: cam(902, [2.6, DY + 1.75, -1.6], [5.95, DY + 1.95, 5.4], 48, 0.04) }, { f: W.bundle - 3, cut: true, s: cam(W.bundle - 3, CT([3.6, 1.2, 9.4]), CT([0.15, 0.05, 0]), 46, -0.05, 0.003, 0.005) }],
  // 13 one hair; the whole ponytail
  13: [{ f: 1031, s: cam(1031, CI([0.5, 1.7, 12.0]), CI([0.62, 1.45, 6.5]), 43, 0.03, 0.0028, 0.006) }, { f: W.pull2 - 3, cut: true, s: cam(W.pull2 - 3, CI([0.2, 1.55, 13.0]), CI([0.62, 1.35, 6.5]), 45, -0.04, 0.003, 0.007) }],
  // 14 Jumbo hung from the bundle, then spread thin
  14: [{ f: 1142, s: cam(1142, RI([1.4, 2.2, 10.6]), RI([0, 4.3, 0]), 56, 0.02, 0.0024, 0.004) }, { f: W.jumbo2 - 5, cut: true, s: cam(W.jumbo2 - 5, RI([-1.0, 2.6, 9.2]), RI([0, 3.1, 0]), 50, -0.04, 0.003, 0.008) }],
  // 15 night: the cable and its secret
  15: [{ f: 1233, s: cam(1233, [11.6, DY + 3.4, -3.5], [7.5, DY + 2.75, 5.4], 42, 0.04, 0.005, 0.011) }],
  // 16 the crooked dealer
  16: [{ f: 1277, s: cam(1277, YA([2.2, 2.2, 9.2]), YA([0.2, 1.5, 0]), 48, -0.02) }, { f: W.crooked - 3, cut: true, s: cam(W.crooked - 3, YA([-1.1, 1.6, 6.4]), YA([0.42, 1.42, 0]), 45, 0.05, 0.003, 0.007) }],
  // 17 eighty rolls; five good; already woven in
  17: [{ f: 1369, s: cam(1369, YA([26.6, 2.4, 9.6]), YA([25, 2.2, 0]), 50, 0.02) }, { f: W.fiveg - 3, cut: true, s: cam(W.fiveg - 3, YA([23.4, 2.0, 6.8]), YA([25, 2.5, -1.2]), 47, -0.04, 0.003, 0.006) }, { f: W.andit - 3, cut: true, s: cam(W.andit - 3, CT([-2.8, 1.5, 6.6]), CT([0.1, 0.1, 0]), 42, 0.06, 0.0034, 0.008) }],
  // 18 Roebling at his window, six elephants on the model; four with the bad wire
  18: [{ f: 1484, s: cam(1484, ST([1.9, 1.75, 4.4]), ST([-0.1, 1.62, -1.3]), 48, -0.02) }, { f: W.designed + 8, cut: true, s: cam(W.designed + 8, ST([0.3, 1.8, 4.2]), ST([0.04, 1.62, -1.2]), 50, 0.04) }, { f: W.withthe - 3, cut: true, s: cam(W.withthe - 3, ST([1.2, 1.8, 3.9]), ST([0.06, 1.6, -1.2]), 49, -0.05, 0.003, 0.007) }],
  // 19 good wires added; the crook pays
  19: [{ f: 1672, s: cam(1672, [2.4, DY + 1.9, -2.6], [5.6, DY + 1.75, 4.6], 47, 0.03) }, { f: W.goodw - 3, cut: true, s: cam(W.goodw - 3, CT([3.2, -1.0, 7.4]), CT([0.1, 0.1, 0]), 43, 0.05) }, { f: W.made - 4, cut: true, s: cam(W.made - 4, YA([0.8, 1.7, 5.6]), YA([0.45, 1.5, 0]), 43, -0.04, 0.003, 0.008) }],
  // 20 today; still up there
  20: [{ f: 1772, s: cam(1772, [23, DY + 8, 3], [0, DY + 3.6, 33], 52, -0.03, 0.0026, 0.004) }, { f: W.still - 5, cut: true, s: cam(W.still - 5, CT([2.6, 1.6, 6.0]), CT([0.5, 0.35, 0]), 38, 0.05, 0.003, 0.007) }],
  // 21 the herd again; Jumbo and one rusty wire
  21: [{ f: 1858, s: lead(21, 1858, [-1.9, DY + 2.1, -10.2], [-2.5, DY + 2.5, 0], 49, 0.03) }, { f: W.rotten2 - 4, cut: true, s: cam(W.rotten2 - 4, [-0.9, DY + 1.75, -8.4], [-4.9, DY + 2.6, 1.2], 47, -0.05, 0.0028, 0.006) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.marched), 0.3], [T(W.fall), 0.25], [T(W.fell), 0.3], [T(W.no), 0.45], [T(W.yes), 0.35], [T(W.sixt), 0.5], [T(W.tons), 0.5], [T(W.jumbo), 0.7], [T(W.snaps), 0.5], [T(W.entire), 0.5], [T(W.thin), 0.6], [T(W.slipped), 0.3], [T(W.sixtimes), 0.3], [T(W.four), 0.35], [T(W.pay), 0.35], [T(W.all), 0.35]];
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
  { f: 0, cInf: 9 }, { f: W.toprove - 4, cInf: 3 },
  { f: 118, cInf: 0 }, { f: W.longest - 3, cInf: 3 },
  { f: 225, cInf: 6 }, { f: W.crowd - 3, cInf: 12 },
  { f: 312, cInf: 11 }, { f: W.itwasnt - 4, dur: 30, cInf: 2 },
  { f: 384, cInf: 10 },
  { f: 416, cInf: 8 }, { f: W.barnum - 3, cInf: 14 }, { f: W.walk - 3, cInf: 8 },
  { f: 587, cInf: 11 }, { f: W.suddenly - 3, cInf: 12 },
  { f: 658, cInf: 5 }, { f: W.seventeen - 3, cInf: 9 },
  { f: 759, cInf: 8 }, { f: W.sixt - 3, cInf: 9 },
  { f: 819, cInf: 11 }, { f: 866, cInf: 0 },
  { f: 903, cInf: 12 }, { f: W.bundle - 3, cInf: 7 },
  { f: 1031, cInf: 12 }, { f: W.pull2 - 3, cInf: 11 },
  { f: 1142, cInf: 5 }, { f: W.jumbo2 - 5, cInf: 6 },
  { f: 1233, cInf: 8 },
  { f: 1277, cInf: 9 }, { f: W.crooked - 3, cInf: 13 },
  { f: 1369, cInf: 6 }, { f: W.fiveg - 3, cInf: 8 }, { f: W.andit - 3, cInf: 8 },
  { f: 1484, cInf: 9 }, { f: W.designed + 8, cInf: 10 }, { f: W.withthe - 3, cInf: 12 },
  { f: 1672, cInf: 11 }, { f: W.goodw - 3, cInf: 7 }, { f: W.made - 4, cInf: 13 },
  { f: 1772, cInf: 2 }, { f: W.still - 5, cInf: 9 },
  { f: 1858, cInf: 6 }, { f: W.rotten2 - 4, cInf: 9 },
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
  { a: 229, b: W.crowd - 3, kit: "lamp", pos: S3([-1.7, 0, 5.6]), s: 1 },
  { a: 420, b: W.barnum - 3, kit: "barrels", pos: CI([2.7, 0, 4.4]), s: 0.9, yaw: 0.4 },
  { a: W.walk - 3, b: 587, kit: "drum", pos: CI([-1.9, 0, 4.2]), s: 1 },
  { a: 819, b: 866, kit: "post", pos: [25.5, D0, HW + 0.6], s: 1 },
  { a: 1281, b: W.crooked - 3, kit: "crates", pos: YA([3.2, 0, 4.6]), s: 1, yaw: 0.5 },
  { a: 1369, b: W.fiveg - 3, kit: "barrels", pos: YA([28.0, 0, 5.2]), s: 0.9, yaw: 1.1 },
  { a: W.made - 4, b: 1777, kit: "reel", pos: YA([-0.9, 0, 2.4]), s: 0.8 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = {
  1: [30, 260], 2: [60, 520], 8: [30, 260], 9: [30, 260], 11: [50, 420], 15: [30, 300], 20: [50, 420], 21: [30, 260],
};
