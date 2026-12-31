// Timeline of "Going Down? Not This Time" (Elisha Otis, 1852-1857): shots timed to the voice words (voice/otis/words.json,
// frames = s x 30), the camera grammar of the earlier shorts: smootherstep glides, every hold creeps in, big reframes are cuts.
// Places (metres): a warehouse cut open (HOUSE), the sawmill outside (MILL) and inside (WORK), the iron-and-glass fair hall
// (FAIR), three diagram skies (BOW, SLICE, ARCH), a store street (STREET), a cabin (CABIN), a growing city (CITY), Paris (PARIS),
// a modern lift (LIFT). Every hoist is hero.ts `Hoist`: guide rails with teeth, a platform, a bow of spring on top, a rope.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 1920;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/otis/words.json) ----------------
export const W = {
  early: 0, elevators: 7, small: 34, flaw: 42, when: 59, rope: 64, broke: 71, fell: 85, people: 103, up: 117, boxes: 119, took: 141, stairs: 147, in52: 166, mechanic: 206, elisha: 228, otis: 238, turning: 254, sawmill: 273, newyork: 292, bed: 314, factory: 320,
  he: 340, heavy: 354, machines: 362, upstairs: 376, didnt: 406, trust: 412, rope2: 424, so: 436, took2: 442, wagon: 458, spring: 470, bolted: 495, top: 511, platform: 522, brilliant: 548, nobody: 583, bought: 595,
  so54: 614, giant: 650, fair: 662, otis2: 694, show: 712, he2: 727, stood: 729, elevator: 742, high: 760, above: 769, crowd: 778, then: 798, order: 814, cut: 828, rope3: 835, upwent: 850, axe: 863, snap: 879,
  luckily: 899, only: 915, fell2: 921, inches: 936, unluckily: 952, stairs2: 970, everybody: 989, saw: 1003, yousee: 1018, spring2: 1030, bow: 1053, rope4: 1078, string: 1093, aslong: 1109, pulled: 1128, spring3: 1147, bent: 1166, out: 1178, way: 1185,
  cut2: 1197, rope5: 1203, sprang: 1218, open: 1228, straight: 1246, teeth: 1261, both: 1274, walls: 1281, so2: 1299, broken: 1305, rope6: 1317, pulled2: 1324, own: 1335, brake: 1341, three: 1356, store: 1401, elevator2: 1422, customers: 1443,
  it: 1466, five: 1481, floors: 1490, didnt2: 1515, need: 1521, one: 1529, just: 1546, wanted: 1552, come: 1570, look: 1580, after: 1594, buildings: 1610, grow: 1626, tall: 1640, liked: 1654, otis3: 1669, went: 1691, eiffel: 1702, tower: 1710, empire: 1738, state: 1750, building: 1759,
  so3: 1775, nervous: 1794, elevator3: 1811, relax: 1830, somebody: 1851, already: 1865, cut3: 1875, rope7: 1882,
};

// ---------------- places ----------------
export const HOUSE: V3 = [0, 0, 0], MILL: V3 = [300, 0, 0], WORK: V3 = [1000, 0, 0], FAIR: V3 = [600, 0, 600], STREET: V3 = [0, 0, 600], CABIN: V3 = [1000, 0, 60], CITY: V3 = [-600, 0, 0], PARIS: V3 = [-600, 0, 800], LIFT: V3 = [1000, 0, 120];
/** diagram skies: spring and teeth, the archer */
export const SLICE: V3 = [0, 0, 3000], ARCH: V3 = [80, 0, 3000];

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "fall" | "stairs" | "mill" | "meet" | "heavy" | "trust" | "wagon" | "bolt" | "nobody" | "fair" | "show" | "high" | "order" | "axe" | "drop" | "sad" | "bow" | "bent" | "sprang" | "brake" | "store" | "five" | "need" | "look" | "grow" | "eiffel" | "empire" | "nervous" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 66, light: "day", crowd: "hook" },
  { id: 2, a: 66, b: 99, light: "day", crowd: "fall" },
  { id: 3, a: 99, b: 162, light: "day", crowd: "stairs" },
  { id: 4, a: 162, b: 216, light: "golden", crowd: "mill" },
  { id: 5, a: 216, b: 336, light: "day", crowd: "meet", pool: 0.35 },
  { id: 6, a: 336, b: 398, light: "day", crowd: "heavy", pool: 0.35 },
  { id: 7, a: 398, b: 434, light: "day", crowd: "trust", pool: 0.35 },
  { id: 8, a: 434, b: 489, light: "golden", crowd: "wagon" },
  { id: 9, a: 489, b: 562, light: "day", crowd: "bolt", pool: 0.35 },
  { id: 10, a: 562, b: 610, light: "golden", crowd: "nobody" },
  { id: 11, a: 610, b: 686, light: "day", crowd: "fair" },
  { id: 12, a: 686, b: 724, light: "day", crowd: "show" },
  { id: 13, a: 724, b: 794, light: "day", crowd: "high" },
  { id: 14, a: 794, b: 846, light: "day", crowd: "order" },
  { id: 15, a: 846, b: 893, light: "day", crowd: "axe" },
  { id: 16, a: 893, b: 948, light: "day", crowd: "drop" },
  { id: 17, a: 948, b: 1014, light: "day", crowd: "sad" },
  { id: 18, a: 1014, b: 1105, light: "day", crowd: "bow" },
  { id: 19, a: 1105, b: 1193, light: "day", crowd: "bent" },
  { id: 20, a: 1193, b: 1295, light: "day", crowd: "sprang" },
  { id: 21, a: 1295, b: 1351, light: "day", crowd: "brake" },
  { id: 22, a: 1351, b: 1461, light: "day", crowd: "store" },
  { id: 23, a: 1461, b: 1508, light: "day", crowd: "five" },
  { id: 24, a: 1508, b: 1541, light: "day", crowd: "need" },
  { id: 25, a: 1541, b: 1589, light: "day", crowd: "look" },
  { id: 26, a: 1589, b: 1664, light: "day", crowd: "grow" },
  { id: 27, a: 1664, b: 1726, light: "golden", crowd: "eiffel" },
  { id: 28, a: 1726, b: 1769, light: "golden", crowd: "empire" },
  { id: 29, a: 1769, b: 1826, light: "day", crowd: "nervous", pool: 0.3 },
  { id: 30, a: 1826, b: TOTAL, light: "day", crowd: "ending", pool: 0.3 },
];
/** the shots inside a room (world.ts lights them warmer) */
export const ROOMS = [5, 6, 7, 9, 29, 30];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 4: 8, 8: 8, 11: 10, 18: 8, 22: 10, 26: 8, 27: 8, 29: 10 };
export const FLASH_AT = 99;
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the hoists ----------------
export const CUT5 = 300, CUT13 = W.high - 4, CUT15 = 872, CUT18 = W.bow - 6, CUT20 = 1242, CUT22 = 1417, CUT30 = W.somebody - 4;
export type PropPose = { t: number; id: number; f: number; cam: V3 };
/** one hoist's state: platform height, spring bend 0 flat .. 1 drawn, rope length left above it (1 whole, 0 gone), gap up to its loose end, shake */
export type Lift = { on: boolean; y: number; bend: number; cut: number; sway: number };
export const HOUSE_H = 11.5, FAIR_Y = 6.2;
export const liftAt = (id: number, f: number): Lift => {
  const c = SHOTS[id - 1].crowd, L: Lift = { on: true, y: 0.12, bend: 1, cut: -1, sway: 0.01 * Math.sin(f * 0.2) };
  switch (c) {
    case "hook": return { ...L, y: 3.4 + 0.022 * f, cut: -1 };
    case "fall": { const g = Math.max(0, f - W.broke) / FPS, up = 3.4 + 0.022 * 66; return { ...L, y: Math.max(0.12, f < W.broke ? up + 0.02 * (f - 66) : up + 0.1 - 9.8 * 1.25 * g * g), cut: f >= W.broke ? f - W.broke : -1 }; }
    case "stairs": return { ...L, y: 0.3 + 0.075 * (f - 99) };
    case "heavy": return { ...L, y: 0.12 };
    case "trust": case "bolt": return { ...L, y: 0.12 };
    case "nobody": return { ...L, y: 0.9 };
    case "fair": return { ...L, y: 0.5 };
    case "show": return { ...L, y: 0.35 };
    case "high": return { ...L, y: f < CUT13 ? 1.2 + 0.075 * (f - 724) : FAIR_Y };
    case "order": case "axe": { const s = W.snap; return { ...L, y: FAIR_Y, cut: f >= s ? f - s : -1, bend: f >= s ? 0 : 1 }; }
    case "drop": { const g = (f - 896) / FPS; const d = g < 0 ? 0 : Math.min(0.32, 5.5 * g * g); return { ...L, y: FAIR_Y - d + (d >= 0.32 ? 0.035 * Math.exp(-(f - 903) / 5) * Math.cos((f - 903) * 1.2) : 0), cut: Math.max(0, f - W.snap), bend: smooth((896 + 5 - f) / 5) }; }
    case "brake": return { ...L, y: FAIR_Y - 0.32, cut: 40, bend: 0 };
    case "sad": return { ...L, y: 1.6 + 0.05 * (f - 948) };
    default: return { ...L, on: false };
  }
};
/** the spring diagram: bend 1..0, platform y, frames since the cut */
export const sliceAt = (id: number, f: number) => {
  const c = SHOTS[id - 1].crowd, s = W.sprang; if (c === "sprang") { const u = clamp01((f - s) / 5), r = f >= s + 5 ? 0.12 * Math.exp(-(f - s - 5) / 6) * Math.cos((f - s - 5) * 1.1) : 0; return { on: true, bend: 1 - u - r * 0.5, y: -0.55 * smooth((f - s) / 6), cut: f >= W.cut2 + 3 ? f - W.cut2 - 3 : -1 }; }
  return { on: c === "bow" || c === "bent", bend: c === "bow" ? 0.25 + 0.75 * smooth((f - W.spring2 + 4) / 16) : 1 + 0.04 * Math.sin(f * 0.25), y: 0, cut: -1 };
};
/** [near, far] haze per shot */
const FARV: [number, number] = [50, 600], CLOSEV: [number, number] = [40, 400];
export const FOG_SHOT: Record<number, [number, number]> = { ...Object.fromEntries(SHOTS.map((s) => [s.id, FARV])), ...Object.fromEntries([18, 19, 20].map((k) => [k, CLOSEV])), 26: [60, 420], 28: [60, 420] };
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
const H = at(HOUSE), M = at(MILL), K = at(WORK), F = at(FAIR), S = at(STREET), C = at(CABIN), CI = at(CITY), P = at(PARIS), LI = at(LIFT), SL = at(SLICE), A = at(ARCH);
/** a camera riding with the platform of shot id */
const ridey = (id: number, o: V3, f0: number, pos: V3, look: V3, fov: number, roll = 0, rate = 0.0026, punch = 0.006) =>
  (f: number) => { const y = liftAt(id, f).y; return dolly([o[0] + pos[0], o[1] + pos[1] + y, o[2] + pos[2]], [o[0] + look[0], o[1] + look[1] + y, o[2] + look[2]], pushK(f, f0, rate, punch), { fov, roll }); };

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: two porters riding up, and the rope above them that is not well
  1: [{ f: 0, s: ridey(1, HOUSE, 0, [0.9, 1.35, 4.6], [0.05, 1.5, 0], 48, -0.03, 0.003, 0.006) }, { f: 30, dur: 14, s: ridey(1, HOUSE, 30, [0.55, 1.9, 3.4], [0.02, 2.25, 0], 48, 0.03, 0.003, 0.006) }],
  // 2 down
  2: [{ f: 66, cut: true, s: cam(66, H([3.9, 2.6, 10.4]), H([0.15, 3.3, 0]), 51, 0.07, 0.004, 0.008) }],
  // 3 boxes up, people on the stairs
  3: [{ f: 99, cut: true, s: cam(99, H([-7.4, 5.0, 17.5]), H([-2.3, 4.1, 0]), 48, -0.03, 0.003, 0.005) }, { f: 137, cut: true, s: cam(137, H([-3.2, 3.2, 5.4]), H([-4.9, 2.7, 0]), 48, 0.04, 0.003, 0.006) }],
  // 4 the sawmill
  4: [{ f: 158, s: cam(158, M([9, 2.6, 17]), M([0, 3.6, 0]), 52, 0.03, 0.003, 0.005) }],
  // 5 Otis; the beds
  5: [{ f: 216, cut: true, s: cam(216, K([-0.7, 1.55, 3.6]), K([0.05, 1.42, 0]), 45, -0.03, 0.0028, 0.006) }, { f: CUT5, cut: true, s: cam(CUT5, K([1.2, 1.7, 4.7]), K([0.1, 1.15, 0]), 48, 0.03, 0.003, 0.006) }],
  // 6 a heavy machine on the hoist
  6: [{ f: 336, cut: true, s: cam(336, K([-1.2, 1.7, 5.8]), K([0.35, 1.55, -0.4]), 50, -0.03, 0.003, 0.006) }],
  // 7 the rope
  7: [{ f: 398, cut: true, s: cam(398, K([1.5, 1.7, 3.9]), K([0.62, 1.62, -0.6]), 47, 0.05, 0.0036, 0.008) }],
  // 8 the wagon without its spring
  8: [{ f: 430, s: cam(430, M([10.5, 1.5, 16.6]), M([9.85, 1.35, 9]), 49, -0.03, 0.003, 0.006) }],
  // 9 bolted on top
  9: [{ f: 489, cut: true, s: cam(489, K([-0.3, 3.1, 5.2]), K([0.55, 2.2, -0.9]), 50, 0.03, 0.003, 0.006) }, { f: W.platform + 12, dur: 14, s: cam(W.platform + 12, K([0.2, 1.9, 6.3]), K([0.7, 1.8, -0.6]), 49, -0.02, 0.003, 0.006) }],
  // 10 nobody buys
  10: [{ f: 562, cut: true, s: cam(562, S([1.6, 1.5, 6.4]), S([0.15, 1.35, 0]), 50, 0.03, 0.003, 0.006) }],
  // 11 the fair
  11: [{ f: 605, s: cam(605, F([-7.5, 4.6, 25]), F([0, 6.2, 0]), 56, 0.02, 0.0035, 0.006) }],
  // 12 the showman
  12: [{ f: 686, cut: true, s: cam(686, F([0.7, 1.4, 4.4]), F([0.02, 1.62, 0]), 46, -0.04, 0.0034, 0.007) }],
  // 13 going up; high above the crowd
  13: [{ f: 724, cut: true, s: cam(724, F([2.6, 1.9, 11.2]), F([0, 2.75, 0]), 54, 0.05, 0.003, 0.005) }, { f: CUT13, cut: true, s: cam(CUT13, F([2.9, 11.6, 4.6]), F([0.55, 6.1, 1.0]), 60, -0.05, 0.0034, 0.006) }],
  // 14 the order
  14: [{ f: 794, cut: true, s: cam(794, F([-0.7, FAIR_Y + 1.35, 3.8]), F([0.0, FAIR_Y + 1.42, 0]), 45, 0.03, 0.003, 0.007) }],
  // 15 the axe; the rope
  15: [{ f: 846, cut: true, s: cam(846, F([-0.6, FAIR_Y + 4.8, 5.4]), F([0.55, FAIR_Y + 5.25, 0]), 50, -0.05, 0.0035, 0.007) }, { f: CUT15, cut: true, s: cam(CUT15, F([-0.5, FAIR_Y + 4.75, 4.1]), F([0.62, FAIR_Y + 4.75, 0]), 49, 0.06, 0.004, 0.009) }],
  // 16 a few inches
  16: [{ f: 893, cut: true, s: cam(893, F([1.0, FAIR_Y - 0.95, 6.3]), F([0.02, FAIR_Y + 1.3, 0]), 50, -0.03, 0.003, 0.006) }],
  // 17 the stairs, abandoned
  17: [{ f: 948, cut: true, s: cam(948, F([14.3, 1.5, 7.2]), F([15.0, 1.35, 0]), 50, 0.03, 0.003, 0.006) }],
  // 18 the spring; the archer
  18: [{ f: 1010, s: cam(1010, SL([0.9, 2.6, 10.6]), SL([0, 2.5, 0]), 50, -0.03, 0.003, 0.006) }, { f: CUT18, cut: true, s: cam(CUT18, A([-0.5, 1.5, 4.2]), A([0.08, 1.45, 0]), 46, 0.04, 0.003, 0.007) }],
  // 19 bent, clear of the teeth
  19: [{ f: 1105, cut: true, s: cam(1105, SL([-0.8, 2.3, 10.6]), SL([0, 2.6, 0]), 50, 0.03, 0.003, 0.005) }, { f: W.spring3 + 6, dur: 22, s: cam(W.spring3 + 6, SL([-0.9, 2.2, 6.8]), SL([-1.55, 2.0, 0]), 46, -0.03, 0.003, 0.006) }],
  // 20 cut: into the teeth
  20: [{ f: 1193, cut: true, s: cam(1193, SL([0.8, 2.4, 10.4]), SL([0, 2.55, 0]), 50, -0.04, 0.003, 0.006) }, { f: CUT20, cut: true, s: cam(CUT20, SL([0.8, 2.4, 6.2]), SL([1.65, 2.15, 0]), 47, 0.05, 0.0035, 0.008) }, { f: W.both - 5, dur: 16, s: cam(W.both - 5, SL([0, 2.4, 10.8]), SL([0, 2.4, 0]), 50, 0.0, 0.0026, 0.004) }],
  // 21 he hangs there, pleased
  21: [{ f: 1295, cut: true, s: cam(1295, F([-0.9, FAIR_Y - 0.8, 5.4]), F([0.0, FAIR_Y + 1.2, 0]), 50, 0.04, 0.0032, 0.007) }],
  // 22 the store; its cabin
  22: [{ f: 1346, s: cam(1346, S([6.5, 1.7, 19]), S([0, 6.8, -6]), 56, 0.03, 0.0035, 0.005) }, { f: CUT22, cut: true, s: cam(CUT22, C([0.6, 1.55, 5.0]), C([0.08, 1.4, 0]), 47, -0.03, 0.003, 0.006) }],
  // 23 five floors
  23: [{ f: 1461, cut: true, s: cam(1461, S([-3.0, 7.6, 20]), S([0, 8.4, -6]), 54, -0.03, 0.0035, 0.006) }],
  // 24 the stairs are quicker
  24: [{ f: 1508, cut: true, s: cam(1508, C([-1.5, 1.7, 5.6]), C([-0.55, 1.45, 0]), 48, 0.03, 0.003, 0.006) }],
  // 25 people looking
  25: [{ f: 1541, cut: true, s: cam(1541, S([0.8, 1.35, 5.4]), S([0, 1.55, 0]), 50, 0.04, 0.003, 0.006) }],
  // 26 the city grows
  26: [{ f: 1585, s: (f) => { const u = smooth((f - 1600) / 56); return dolly(CI([7 - 2 * u, 3 + 9 * u, 46 + 14 * u]), CI([0, 11 + 17 * u, 0]), pushK(f, 1585, 0.0015, 0.003), { fov: 56, roll: 0.03 }); } }],
  // 27 Paris
  27: [{ f: 1660, s: (f) => dolly(P([14, 2.0, 62]), P([0, 25 + 0.12 * (f - 1660), 0]), pushK(f, 1660, 0.0028, 0.005), { fov: 58, roll: -0.03 }) }],
  // 28 New York
  28: [{ f: 1726, cut: true, s: (f) => dolly(CI([-26, 30, 58]), CI([0, 40 + 0.1 * (f - 1726), -30]), pushK(f, 1726, 0.0034, 0.006), { fov: 54, roll: 0.04 }) }],
  // 29 a nervous passenger
  29: [{ f: 1764, s: cam(1764, LI([0.5, 1.6, 3.7]), LI([0.0, 1.38, 0]), 46, -0.03, 0.003, 0.006) }],
  // 30 somebody already cut the rope
  30: [{ f: 1826, cut: true, s: cam(1826, LI([-0.4, 1.55, 3.1]), LI([0.0, 1.45, 0]), 45, 0.03, 0.003, 0.006) }, { f: CUT30, dur: 16, s: cam(CUT30, LI([0.34, 1.6, 5.1]), LI([0.42, 1.4, 0]), 48, -0.02, 0.0026, 0.005) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.flaw), 0.3], [T(W.broke), 0.45], [T(90), 0.55], [T(W.otis), 0.3], [T(W.machines), 0.35], [T(W.spring), 0.4], [T(W.bolted), 0.35], [T(W.brilliant), 0.3], [T(W.fair), 0.3], [T(W.show), 0.35], [T(W.high), 0.3], [T(W.cut), 0.4], [T(W.snap), 0.6], [T(903), 0.5], [T(W.everybody), 0.3], [T(W.bow), 0.35], [T(W.sprang), 0.45], [T(W.teeth), 0.5], [T(W.brake), 0.35], [T(W.store), 0.3], [T(W.five), 0.3], [T(W.tall), 0.35], [T(W.eiffel), 0.35], [T(W.empire), 0.35], [T(W.nervous), 0.35], [T(W.cut3), 0.35], [T(W.rope7), 0.4]];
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
  { f: 0, cInf: 8 }, { f: 66, cInf: 0 }, { f: 137, cInf: 6 }, { f: 162, cInf: 0 }, { f: 216, cInf: 11 }, { f: 336, cInf: 5 }, { f: 398, cInf: 11 }, { f: 434, cInf: 7 }, { f: 489, cInf: 7 }, { f: 562, cInf: 6 }, { f: 610, cInf: 0 }, { f: 686, cInf: 10 },
  { f: 724, cInf: 0 }, { f: 794, cInf: 11 }, { f: 846, cInf: 7 }, { f: CUT15, cInf: 12 }, { f: 893, cInf: 5 }, { f: 948, cInf: 5 }, { f: 1014, cInf: 5 }, { f: CUT18, cInf: 7 }, { f: 1105, cInf: 4 }, { f: CUT20, cInf: 8 }, { f: W.both - 5, dur: 14, cInf: 3 }, { f: 1295, cInf: 6 }, { f: 1351, cInf: 0 }, { f: CUT22, cInf: 7 },
  { f: 1461, cInf: 0 }, { f: 1508, cInf: 5 }, { f: 1541, cInf: 7 }, { f: 1589, cInf: 0 }, { f: 1769, cInf: 8 }, { f: 1826, cInf: 9 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i < DOF.length - 1 && f >= DOF[i + 1].f) i++;
  const d = DOF[i], k = d.dur && i ? smooth((f - d.f) / d.dur) : 1;
  return { focus: d.focus, cInf: i ? DOF[i - 1].cInf + (d.cInf - DOF[i - 1].cInf) * k : d.cInf };
};

// ---------------- near framing objects (world positions) ----------------
export type Fg = { kit: string; pos: V3; a: number; b: number; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { kit: "crate", pos: H([-4.9, 0, 9.5]), a: 99, b: 137, s: 1.2 },
  { kit: "logs", pos: M([4.4, 0, 10.6]), a: 158, b: 216, s: 1.1 },
  { kit: "tools", pos: K([-1.35, 0, 1.7]), a: 216, b: CUT5, s: 1 },
  { kit: "tools", pos: K([-1.9, 0, 2.6]), a: 336, b: 398, s: 1 },
  { kit: "post", pos: S([1.75, 0, 2.8]), a: 562, b: 610, s: 1 },
  { kit: "post", pos: F([16.5, 0, 2.9]), a: 948, b: 1014, s: 1 },
  { kit: "post", pos: S([-0.75, 0, 2.7]), a: 1541, b: 1589, s: 0.8 },
];
