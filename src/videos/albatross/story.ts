// Timeline of "He Pedalled a Plane to France" (12 June 1979: Bryan Allen, Paul MacCready and the Gossamer Albatross): shots
// timed to the voice words (voice/albatross/words.json, frames = s x 30), the camera grammar of the earlier shorts:
// smootherstep glides, every hold creeps in, big reframes are cuts.
// Places (metres): the English beach under white cliffs (COAST), the open Channel (OPEN), a French beach (FRANCE), the
// airfield, the workshop, Paul's office, a snowfield and two diagram skies. The plane flies toward +x; pod floor = its origin.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 1996;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/albatross/words.json) ----------------
export const W = {
  in79: 0, man: 39, pedalled: 47, england: 60, france: 73, through: 93, air: 106, his: 118, plane: 122, wings: 134, wide: 148, airliner: 163,
  but: 188, thin: 202, tubes: 210, foam: 229, plastic: 247, film: 260, it: 274, weighed: 276, ten: 305, its: 333, engine: 337, cyclist: 357, bryan: 378, allen: 390,
  its2: 405, inventor: 409, paul: 424, maccready: 432, backed: 459, friend: 469, loan: 479, now: 498, owed: 508, hundred: 515, dollars: 538,
  and: 558, big: 568, prize: 574, crossing: 592, channel: 604, muscle: 624, power: 632, just: 647, six: 660, morning: 671, bryan2: 682, took: 696, off: 701, five: 724, feet: 734, sea: 749,
  he: 763, enough: 768, water: 777, two: 789, hours: 796, wind: 818, turned: 826, against: 834, radio: 863, failed: 876,
  after: 896, water2: 923, gone: 935, legs: 961, cramping: 974, still: 999, see: 1014, france2: 1019, itwas: 1039, over: 1046, boat: 1062, tow: 1078, bryan3: 1097, climbed: 1107, so: 1132, hook: 1144, line: 1155,
  luckily: 1170, up: 1189, smoother: 1198, unluckily: 1216, keep: 1254, pedalling: 1260, yousee: 1277, wing: 1289, stays: 1299, pushing: 1314, down: 1328,
  small: 1343, rush: 1366, takes: 1394, big2: 1402, engine2: 1409, huge: 1427, snowshoe: 1455, spreads: 1483, weight: 1496, slowly: 1522, slowly2: 1543, one: 1559, pair: 1567, legs2: 1576,
  cramp: 1595, oneleg: 1606, other: 1629, both: 1642, after2: 1658, fortynine: 1684, he2: 1717, landed: 1720, beach: 1745, prize2: 1762, worth: 1777, twice: 1784, owed2: 1813,
  flight: 1828, pilot: 1848, passenger: 1873, engine3: 1898, all: 1917, three: 1923, needed: 1942, lie: 1950, down2: 1958,
};

// ---------------- places ----------------
export const COAST: V3 = [-600, 0, 0], OPEN: V3 = [900, 0, 0], FRANCE: V3 = [2400, 0, 0], FIELD: V3 = [0, 0, 1500], SHED: V3 = [1000, 0, 1500], OFFICE: V3 = [1000, 0, 1560], SNOW: V3 = [500, 0, 1500];
/** diagram skies: the wing's slice, the little jet */
export const SLICE: V3 = [0, 0, 3000], JET: V3 = [80, 0, 3000];

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "span" | "parts" | "scale" | "engine" | "loan" | "debt" | "prize" | "map" | "takeoff" | "low" | "bottle" | "wind" | "radio" | "empty" | "legs" | "haze" | "boat" | "climb"
  | "calm" | "keep" | "slice" | "jet" | "snow" | "slow" | "pair" | "cramp" | "coast" | "land" | "money" | "three" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 116, light: "day", crowd: "hook" },
  { id: 2, a: 116, b: 186, light: "day", crowd: "span" },
  { id: 3, a: 186, b: 271, light: "day", crowd: "parts", pool: 0.35 },
  { id: 4, a: 271, b: 330, light: "day", crowd: "scale" },
  { id: 5, a: 330, b: 401, light: "day", crowd: "engine", pool: 0.35 },
  { id: 6, a: 401, b: 491, light: "day", crowd: "loan", pool: 0.35 },
  { id: 7, a: 491, b: 554, light: "day", crowd: "debt", pool: 0.35 },
  { id: 8, a: 554, b: 588, light: "day", crowd: "prize", pool: 0.35 },
  { id: 9, a: 588, b: 641, light: "day", crowd: "map", pool: 0.35 },
  { id: 10, a: 641, b: 716, light: "golden", crowd: "takeoff" },
  { id: 11, a: 716, b: 757, light: "golden", crowd: "low" },
  { id: 12, a: 757, b: 807, light: "day", crowd: "bottle" },
  { id: 13, a: 807, b: 850, light: "day", crowd: "wind" },
  { id: 14, a: 850, b: 891, light: "day", crowd: "radio" },
  { id: 15, a: 891, b: 950, light: "day", crowd: "empty" },
  { id: 16, a: 950, b: 992, light: "day", crowd: "legs" },
  { id: 17, a: 992, b: 1035, light: "day", crowd: "haze" },
  { id: 18, a: 1035, b: 1093, light: "day", crowd: "boat" },
  { id: 19, a: 1093, b: 1166, light: "day", crowd: "climb" },
  { id: 20, a: 1166, b: 1212, light: "day", crowd: "calm" },
  { id: 21, a: 1212, b: 1273, light: "day", crowd: "keep" },
  { id: 22, a: 1273, b: 1339, light: "day", crowd: "slice" },
  { id: 23, a: 1339, b: 1421, light: "day", crowd: "jet" },
  { id: 24, a: 1421, b: 1477, light: "day", crowd: "snow" },
  { id: 25, a: 1477, b: 1540, light: "day", crowd: "slow" },
  { id: 26, a: 1540, b: 1590, light: "day", crowd: "pair" },
  { id: 27, a: 1590, b: 1655, light: "day", crowd: "cramp" },
  { id: 28, a: 1655, b: 1716, light: "golden", crowd: "coast" },
  { id: 29, a: 1716, b: 1757, light: "golden", crowd: "land" },
  { id: 30, a: 1757, b: 1824, light: "day", crowd: "money", pool: 0.35 },
  { id: 31, a: 1824, b: 1912, light: "golden", crowd: "three" },
  { id: 32, a: 1912, b: TOTAL, light: "golden", crowd: "ending" },
];
/** the shots inside a room (world.ts lights them warmer) */
export const ROOMS = [3, 5, 6, 7, 8, 9, 30];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 8, 4: 8, 5: 8, 10: 10, 12: 8, 15: 10, 22: 8, 25: 8, 28: 10, 30: 8, 31: 8 };
export const FLASH_AT = 116;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the plane ----------------
export const CUT3 = W.foam - 3, CUT3C = W.plastic - 3, CUT31B = W.passenger - 5, CUT31C = W.engine3 - 6;
export type PropPose = { t: number; id: number; f: number; cam: V3 };
export type Fly = { on: boolean; x: number; y: number; z: number; roll: number; pitch: number; turn: number; spin: number };
/** pedal turns so far (the propeller goes twice as fast): 1.3 turns a second in flight, dragging when he is spent */
const RATE: Record<number, number> = { 1: 1.35, 10: 1.5, 11: 1.35, 13: 1.6, 15: 0.95, 16: 0.8, 18: 0.65, 19: 1.5, 20: 1.1, 21: 1.0, 25: 1.0, 26: 1.15, 27: 0.75, 28: 1.0 };
const V: Record<number, number> = { 1: 0.12, 10: 0, 11: 0.12, 12: 0.1, 13: 0.04, 14: 0.09, 15: 0.08, 16: 0.08, 17: 0.08, 18: 0.06, 19: 0.09, 20: 0.1, 21: 0.1, 25: 0.09, 26: 0.1, 27: 0.08, 28: 0.12 };
export const planeAt = (id: number, f: number): Fly => {
  const s = SHOTS[id - 1], u = f - s.a, p: Fly = { on: true, x: 0, y: 1.5, z: 0, roll: 0.012 * Math.sin(f * 0.09), pitch: 0.012 * Math.sin(f * 0.07), turn: (RATE[id] ?? 1.2) * (f / FPS), spin: 0 };
  p.spin = p.turn * 2.2; const o = id === 1 || id === 11 ? [COAST[0] + 120, 0] : id === 10 ? [COAST[0], 0] : id >= 28 && id !== 30 ? [FRANCE[0], 0] : [OPEN[0], 0];
  p.x = o[0] + (V[id] ?? 0) * u; p.y += 0.07 * Math.sin(f * 0.11);
  switch (s.crowd) {
    case "span": return { ...p, x: FIELD[0], y: 0.32, z: FIELD[2], roll: 0, pitch: 0, turn: 0, spin: 0 };
    case "takeoff": { const g = Math.max(0, f - 655), lift = smooth((f - W.took) / 24); return { ...p, x: COAST[0] - 14 + 0.0042 * g * g, y: 0.62 + 1.1 * lift, pitch: 0.05 * Math.sin(Math.PI * lift), turn: 0.00055 * (f - 600) ** 2, spin: 0.0012 * (f - 600) ** 2 }; }
    case "wind": return { ...p, roll: 0.1 * Math.sin(f * 0.42), pitch: 0.06 * Math.sin(f * 0.61), y: 1.45 + 0.2 * Math.sin(f * 0.33) };
    case "empty": case "legs": case "boat": return { ...p, y: 1.15 + 0.12 * Math.sin(f * 0.13), roll: 0.03 * Math.sin(f * 0.15) };
    case "climb": return { ...p, y: 1.15 + 2.7 * smooth((f - W.climbed + 2) / 34), pitch: 0.09 * Math.sin(Math.PI * smooth((f - W.climbed + 2) / 34)) };
    case "calm": case "keep": return { ...p, y: 3.9 + 0.05 * Math.sin(f * 0.08), roll: 0, pitch: 0 };
    case "slow": return { ...p, y: 2.2 };
    case "coast": return { ...p, x: FRANCE[0] - 40 + 0.13 * u, y: 1.7 };
    case "land": { const g = u / 41, e = 1 - (1 - clamp01(g)) ** 2.2; return { ...p, x: FRANCE[0] - 5.5 + 5.5 * e, y: 0.62 + 0.75 * (1 - smooth((f - 1712) / 14)), pitch: 0.05 * (1 - e), turn: p.turn * 0.0 + 2 * e, spin: 5 * e }; }
    case "three": case "ending": return { ...p, x: FRANCE[0] + 2.5, y: 0.62, z: -4.8, roll: 0.05, pitch: 0, turn: 0.1, spin: 0.2 };
    case "hook": case "low": case "bottle": case "radio": case "haze": case "pair": case "cramp": return p;
    default: return { ...p, on: false };
  }
};
/** [near, far] haze per shot */
const FARV: [number, number] = [50, 700], CLOSEV: [number, number] = [40, 400];
export const FOG_SHOT: Record<number, [number, number]> = { ...Object.fromEntries(SHOTS.map((s) => [s.id, FARV])), ...Object.fromEntries([22, 23].map((k) => [k, CLOSEV])), 17: [14, 150], 24: [40, 300] };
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
const FI = at(FIELD), S = at(SHED), O = at(OFFICE), N = at(SNOW), SL = at(SLICE), J = at(JET), FR = at(FRANCE);
/** a camera that flies along with the plane: offsets from the pod floor (height of the plane left out by `ky`) */
const fly = (id: number, f0: number, pos: V3, look: V3, fov: number, roll = 0, rate = 0.0026, punch = 0.006, ky = 1) =>
  (f: number) => { const p = planeAt(id, f), o: V3 = [p.x, ky * 1.5 + (1 - ky) * p.y, p.z]; return dolly(add3(o, pos), add3(o, look), pushK(f, f0, rate, punch), { fov, roll }); };

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: a cyclist at work, white cliffs going by; then the whole plane over the sea
  1: [{ f: 0, s: fly(1, 0, [0.35, 1.15, 3.0], [0.1, 1.12, 0], 42, -0.03, 0.0026, 0.006) }, { f: W.through - 6, dur: 20, s: fly(1, W.through - 6, [9.5, 0.9, 15.5], [-0.6, 1.9, 0], 52, 0.03, 0.002, 0.003) }],
  // 2 the wing against an airliner's
  2: [{ f: 116, cut: true, s: cam(116, FI([34, 28, -8.4]), FI([3.6, 1.0, -9.4]), 62, 0.02, 0.0009, 0.0015) }],
  // 3 tubes, foam, film
  3: [{ f: 182, s: cam(182, S([-0.6, 1.55, 3.7]), S([0.05, 1.4, 0]), 46, 0.03, 0.003, 0.006) }, { f: CUT3, cut: true, s: cam(CUT3, S([0.7, 1.55, 3.4]), S([0.05, 1.42, 0]), 45, -0.04, 0.003, 0.006) }, { f: CUT3C, cut: true, s: cam(CUT3C, S([-0.5, 1.5, 3.1]), S([0, 1.42, 0]), 45, 0.04, 0.0034, 0.007) }],
  // 4 on the scales with a ten-year-old
  4: [{ f: 267, s: cam(267, FI([60.6, 1.5, 10.2]), FI([60.05, 1.75, 0]), 49, -0.03, 0.003, 0.006) }],
  // 5 the engine
  5: [{ f: 326, s: cam(326, S([0.9, 1.4, 4.7]), S([0.02, 1.3, 0]), 47, 0.03, 0.003, 0.006) }, { f: W.bryan - 5, dur: 18, s: cam(W.bryan - 5, S([0.3, 1.5, 3.2]), S([0.02, 1.42, 0]), 44, -0.02, 0.0026, 0.006) }],
  // 6 a friend's loan
  6: [{ f: 401, cut: true, s: cam(401, O([-0.6, 1.6, 3.9]), O([-0.05, 1.42, 0]), 46, 0.03, 0.003, 0.006) }, { f: W.backed - 4, cut: true, s: cam(W.backed - 4, O([0.8, 1.55, 4.4]), O([0.1, 1.35, 0]), 47, -0.03, 0.003, 0.006) }],
  // 7 a hundred thousand dollars
  7: [{ f: 491, cut: true, s: cam(491, O([0.3, 2.0, 5.0]), O([0, 1.35, 0]), 48, -0.04, 0.0035, 0.008) }],
  // 8 a prize
  8: [{ f: 554, cut: true, s: cam(554, O([-0.5, 1.5, 3.4]), O([0.05, 1.6, 0]), 48, 0.04, 0.0032, 0.007) }],
  // 9 the Channel on the table
  9: [{ f: 588, cut: true, s: cam(588, O([0.5, 2.05, 2.9]), O([0.0, 1.05, 0.4]), 50, -0.03, 0.0032, 0.006) }],
  // 10 dawn, the beach, off
  10: [{ f: 636, s: (f) => { const p = planeAt(10, f); return dolly([COAST[0] - 5, 1.5, 12.5], [p.x * 0.75 + (COAST[0] - 9) * 0.25, 2.0, 0], pushK(f, 636, 0.002, 0.004), { fov: 54, roll: 0.02 }); } }],
  // 11 five feet over the water
  11: [{ f: 716, cut: true, s: fly(11, 716, [3.4, -0.75, 6.8], [0.1, 0.75, 0], 52, -0.04, 0.003, 0.006) }],
  // 12 the bottle
  12: [{ f: 753, s: fly(12, 753, [0.8, 1.35, 2.9], [0.2, 1.22, 0], 43, 0.03, 0.003, 0.006) }],
  // 13 head wind
  13: [{ f: 807, cut: true, s: fly(13, 807, [5.6, 0.4, 7.6], [0.2, 1.45, 0], 52, -0.05, 0.004, 0.009, 0.7) }],
  // 14 the radio
  14: [{ f: 850, cut: true, s: fly(14, 850, [1.0, 1.3, 2.7], [0.3, 1.25, 0], 43, 0.04, 0.0034, 0.008) }],
  // 15 no water
  15: [{ f: 886, s: fly(15, 886, [0.2, 1.3, 3.0], [0.15, 1.25, 0], 43, -0.03, 0.003, 0.006, 0) }],
  // 16 the legs
  16: [{ f: 950, cut: true, s: fly(16, 950, [0.7, 0.75, 2.3], [0.1, 0.62, 0], 44, 0.05, 0.0035, 0.008, 0) }],
  // 17 no France
  17: [{ f: 992, cut: true, s: fly(17, 992, [-6.5, 2.7, 3.6], [6, 1.2, -1.2], 54, 0.02, 0.004, 0.007) }],
  // 18 the boat
  18: [{ f: 1035, cut: true, s: fly(18, 1035, [4.6, 0.6, 9.8], [0.7, 0.75, 1.2], 52, -0.03, 0.003, 0.006, 0) }],
  // 19 up, for the line
  19: [{ f: 1093, cut: true, s: (f) => { const p = planeAt(19, f); return dolly([p.x + 4.2, 1.3, 11.0], [p.x + 0.2, 2.3, 0.6], pushK(f, 1093, 0.0024, 0.005), { fov: 54, roll: 0.03 }); } }],
  // 20 smooth air
  20: [{ f: 1166, cut: true, s: fly(20, 1166, [1.1, 1.35, 3.3], [0.1, 1.2, 0], 45, -0.03, 0.0026, 0.005, 0) }],
  // 21 so he has to go on
  21: [{ f: 1212, cut: true, s: fly(21, 1212, [0.2, 1.2, 2.7], [0.16, 1.28, 0], 42, 0.03, 0.0036, 0.008, 0) }, { f: W.keep - 3, dur: 16, s: fly(21, W.keep - 3, [-4.8, 1.0, 8.2], [0, 1.4, 0], 52, 0.03, 0.002, 0.003, 0) }],
  // 22 a slice of wing, air going down
  22: [{ f: 1268, s: cam(1268, SL([1.0, 2.6, 9.0]), SL([0, 2.3, 0]), 52, -0.03, 0.003, 0.006) }],
  // 23 small wing, big engine
  23: [{ f: 1339, cut: true, s: cam(1339, J([-2.0, 2.2, 9.6]), J([0.2, 2.3, 0]), 52, 0.04, 0.003, 0.006) }],
  // 24 the snowshoe
  24: [{ f: 1421, cut: true, s: cam(1421, N([0.7, 1.5, 5.4]), N([0.02, 1.15, 0]), 48, -0.03, 0.003, 0.006) }],
  // 25 the weight spread along the wing
  25: [{ f: 1472, s: fly(25, 1472, [-14, 6.6, 7.6], [0.3, 1.0, 0], 54, 0.03, 0.0028, 0.005, 0.5) }],
  // 26 one pair of legs
  26: [{ f: 1540, cut: true, s: fly(26, 1540, [0.5, 0.95, 3.0], [0.06, 0.95, 0], 45, -0.04, 0.0032, 0.006) }],
  // 27 cramp
  27: [{ f: 1590, cut: true, s: fly(27, 1590, [0.9, 0.9, 3.0], [0.1, 0.95, 0], 45, 0.04, 0.0036, 0.008) }],
  // 28 France
  28: [{ f: 1650, s: fly(28, 1650, [-7.5, 2.2, 7.5], [3.5, 1.6, -3], 54, -0.03, 0.003, 0.005) }],
  // 29 down on the sand
  29: [{ f: 1716, cut: true, s: cam(1716, FR([3.6, 1.35, 8.6]), FR([-0.5, 1.75, 0]), 54, 0.03, 0.003, 0.006) }],
  // 30 twice what he owed
  30: [{ f: 1753, s: cam(1753, O([0.5, 1.6, 4.4]), O([0, 1.35, 0]), 47, 0.03, 0.0032, 0.007) }],
  // 31 pilot, passenger, engine
  31: [{ f: 1820, s: cam(1820, FR([-0.7, 1.55, 3.9]), FR([0.03, 1.38, 0]), 46, -0.03, 0.003, 0.007) }, { f: CUT31B, cut: true, s: cam(CUT31B, FR([0.7, 1.5, 3.5]), FR([0.03, 1.42, 0]), 45, 0.04, 0.003, 0.007) }, { f: CUT31C, cut: true, s: cam(CUT31C, FR([-0.3, 1.1, 3.9]), FR([0.0, 1.2, 0]), 46, -0.05, 0.004, 0.009) }],
  // 32 all three lie down
  32: [{ f: 1912, cut: true, s: cam(1912, FR([0.9, 1.4, 5.2]), FR([0.05, 1.15, 0]), 48, 0.03, 0.0026, 0.005) }, { f: W.down2 + 4, dur: 30, s: cam(W.down2 + 4, FR([1.1, 1.9, 5.4]), FR([-0.1, 1.2, -1]), 50, -0.02, 0.0022, 0.003) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.through), 0.3], [T(W.airliner), 0.35], [T(W.thin), 0.25], [T(W.film), 0.35], [T(W.ten), 0.35], [T(W.bryan), 0.3], [T(W.loan), 0.3], [T(W.owed), 0.45], [T(W.hundred), 0.4], [T(W.prize), 0.35], [T(W.took), 0.35], [T(W.wind), 0.4], [T(W.turned), 0.4], [T(W.against), 0.45], [T(W.failed), 0.5], [T(W.gone), 0.35], [T(W.cramping), 0.5], [T(W.over), 0.3], [T(W.unluckily), 0.35], [T(W.rush), 0.35], [T(W.engine2), 0.4], [T(W.snowshoe), 0.35], [T(W.oneleg), 0.45], [T(W.other), 0.45], [T(W.both), 0.55], [T(1727), 0.4], [T(W.twice), 0.35], [T(W.engine3), 0.35], [T(W.down2), 0.55]];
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
  { f: 0, cInf: 11 }, { f: W.through - 6, dur: 20, cInf: 0 }, { f: 186, cInf: 10 }, { f: 271, cInf: 4 }, { f: 330, cInf: 8 }, { f: 491, cInf: 7 }, { f: 554, cInf: 10 }, { f: 588, cInf: 9 }, { f: 641, cInf: 0 }, { f: 716, cInf: 5 },
  { f: 757, cInf: 12 }, { f: 807, cInf: 3 }, { f: 850, cInf: 12 }, { f: 992, cInf: 0 }, { f: 1035, cInf: 4 }, { f: 1093, cInf: 0 }, { f: 1166, cInf: 10 }, { f: W.keep - 3, dur: 16, cInf: 3 }, { f: 1273, cInf: 5 }, { f: 1421, cInf: 7 },
  { f: 1477, cInf: 0 }, { f: 1540, cInf: 12 }, { f: 1655, cInf: 0 }, { f: 1716, cInf: 3 }, { f: 1757, cInf: 8 }, { f: 1824, cInf: 10 }, { f: 1912, cInf: 6 }, { f: W.down2 + 4, dur: 26, cInf: 0 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i < DOF.length - 1 && f >= DOF[i + 1].f) i++;
  const d = DOF[i], k = d.dur && i ? smooth((f - d.f) / d.dur) : 1;
  return { focus: d.focus, cInf: i ? DOF[i - 1].cInf + (d.cInf - DOF[i - 1].cInf) * k : d.cInf };
};

// ---------------- near framing objects (world positions) ----------------
export type Fg = { kit: string; pos: V3; a: number; b: number; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { kit: "tubes", pos: S([-1.25, 0, 1.9]), a: 182, b: CUT3, s: 0.9 },
  { kit: "tubes", pos: S([1.55, 0, 2.2]), a: 326, b: 401, s: 0.9 },
  { kit: "cone", pos: FI([62.4, 0, 3.4]), a: 267, b: 330, s: 1 },
  { kit: "bucket", pos: FR([2.1, 0.3, 4.6]), a: 1716, b: 1757, s: 1 },
  { kit: "bucket", pos: FR([-1.5, 0.3, 2.0]), a: 1912, b: W.down2 + 3, s: 0.8 },
];
