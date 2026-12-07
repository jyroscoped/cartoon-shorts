// Timeline of "Out of Tune on Purpose" (1845: Buys Ballot doubts Doppler, loads trumpeters onto an open train car, is
// hailed off in February, tries again in June on the line from Utrecht to Maarssen and hears the note go half a tone
// high coming and half a tone low going): shots timed to the voice words (voice/trumpets/words.json, frames = s x 30),
// the train posed per frame, and the camera grammar of the earlier shorts: smootherstep glides, every hold creeps in,
// big reframes are cuts, impacts are 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 2041;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/trumpets/words.json) ----------------
export const W = {
  steam: 3, train: 13, car: 29, trumpeters: 39, half: 66, note: 72, proved: 78, strange: 85, idea: 98,
  y1842: 118, christian: 150, doppler: 159, makes: 169, bold: 176, claim: 185,
  star: 200, rushing: 210, toward: 218, should: 227, look: 232, bluer: 236, rushing2: 256, away: 263, redder: 272,
  utrecht: 312, young: 330, dutch: 336, scientist: 342, named: 359, buys: 365, ballot: 371, doesnt: 382, believe: 394,
  nobody: 415, race: 428, star2: 434, but: 443, race2: 463, sound: 487,
  february: 516, y1845: 530, loads: 551, musicians: 554, onto: 565, open: 575, train2: 582, car2: 585,
  plan: 607, hold: 616, steady: 626, note2: 636, train3: 650, rushes: 655, past: 664, musicians2: 669, tracks: 693,
  hail: 705, snow: 715, have: 723, other: 729, plans: 733,
  frozen: 752, fingers: 761, experiment: 780, cancelled: 793,
  june: 814, try: 827, again: 834, line: 858, utrecht2: 870, maarssen: 882,
  buys2: 900, ballot2: 906, rides: 916, front: 926, locomotive: 947, itself: 960,
  train4: 980, charges: 989, past2: 999, trumpets: 1018, blaring: 1026, listeners: 1043, frown: 1054,
  coming: 1071, closer: 1077, note3: 1096, sounds: 1100, half2: 1108, tone: 1114, too: 1122, high: 1126,
  going: 1139, away2: 1144, half3: 1153, tone2: 1160, too2: 1165, low: 1170,
  luckily: 1183, doppler2: 1196, trumpets2: 1219, agree: 1229, him: 1240,
  unluckily: 1251, buys3: 1268, ballot3: 1275, just: 1297, proved2: 1303, man: 1314, doubted: 1324,
  see: 1342, sound2: 1348, travels: 1356, waves: 1370, squeezed: 1381, air: 1393,
  imagine: 1406, friend: 1417, throwing: 1430, ball: 1449, second: 1466, walking: 1480, toward2: 1490,
  ball2: 1512, shorter: 1524, trip: 1534, arrive: 1549, closer2: 1556, together: 1564, walk: 1586, away3: 1592, spread: 1609, out: 1616,
  squashed: 1626, waves2: 1634, sound3: 1642, higher: 1649, stretched: 1666, waves3: 1674, sound4: 1683, lower: 1690,
  why: 1709, siren: 1719, drops: 1728, pitch: 1737, ambulance: 1750, passes: 1764,
  buys4: 1781, ballot4: 1787, went: 1801, found: 1813, dutch2: 1824, weather: 1831, institute: 1837,
  measure: 1866, wind: 1874, inside: 1889, rain: 1901, showers: 1907, today: 1918,
  doppler3: 1934, radar: 1943, same: 1966, trick: 1972, trumpet: 1986, train5: 1995,

};

// ---------------- places ----------------
/** the Utrecht square (our storybook square, reused from the earlier shorts): cobbles |x| < 40, |z| < 24, a canopied
 *  stand on the north side (front edge z = TRIB_Z, deck at TRIB_H) */
export const SQ: V3 = [0, D0, 0];
export const TRIB_Z = -12.5, TRIB_H = 1.7, TRIB_W = 22;
/** Buys Ballot's study in Utrecht (day) and Doppler's study (night): interiors, same plan */
export const ROOM: V3 = [-900, D0, 300], ROOM2: V3 = [-900, D0, -300];
/** the railway line through the polder: the track runs along x at z = LINE z; the station near rel. x = STATION */
export const LINE: V3 = [700, D0, 700];
export const STATION = -60, RAIL_Y = 0.32, CAR_Y = 1.12;
/** the listeners beside the track (rel. to LINE): five musicians in a row on the camera side */
export const LISTEN: V3[] = [[-3.4, 0, 4.6], [-1.6, 0, 5.2], [0.3, 0, 4.7], [2.1, 0, 5.3], [3.9, 0, 4.8]];
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "doppler" | "starcard" | "buys" | "race" | "load" | "hail" | "june" | "pass" | "high" | "low"
  | "luckily" | "unluckily" | "wavecard" | "ballcard" | "pitchcard" | "sirencard" | "institute" | "radarcard" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 113, light: "day", crowd: "hook" },
  { id: 2, a: 113, b: 197, light: "lamp", crowd: "doppler" },
  { id: 3, a: 197, b: 303, light: "day", crowd: "starcard" },
  { id: 4, a: 303, b: 411, light: "day", crowd: "buys", pool: 0.35 },
  { id: 5, a: 411, b: 505, light: "day", crowd: "race", pool: 0.35 },
  { id: 6, a: 505, b: 700, light: "day", crowd: "load", snow: 0.6 },
  { id: 7, a: 700, b: 805, light: "day", crowd: "hail", snow: 1 },
  { id: 8, a: 805, b: 975, light: "day", crowd: "june" },
  { id: 9, a: 975, b: 1067, light: "day", crowd: "pass" },
  { id: 10, a: 1067, b: 1137, light: "day", crowd: "high" },
  { id: 11, a: 1137, b: 1180, light: "day", crowd: "low" },
  { id: 12, a: 1180, b: 1248, light: "lamp", crowd: "luckily" },
  { id: 13, a: 1248, b: 1336, light: "day", crowd: "unluckily" },
  { id: 14, a: 1336, b: 1402, light: "day", crowd: "wavecard" },
  { id: 15, a: 1402, b: 1620, light: "day", crowd: "ballcard" },
  { id: 16, a: 1620, b: 1700, light: "day", crowd: "pitchcard" },
  { id: 17, a: 1700, b: 1777, light: "day", crowd: "sirencard" },
  { id: 18, a: 1777, b: 1851, light: "golden", crowd: "institute" },
  { id: 19, a: 1851, b: 1958, light: "day", crowd: "radarcard" },
  { id: 20, a: 1958, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 8, 4: 10, 6: 12, 8: 14, 12: 10, 13: 10, 14: 8, 15: 8, 16: 8, 17: 8, 18: 10, 19: 8, 20: 12 };
export const FLASH_AT = 113;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the train ----------------
/** the front of the locomotive, metres along the track from LINE (NaN: no train in this shot) */
export const trainX = (id: number, f: number): number => {
  switch (id) {
    case 1: return -30 + 0.5 * f;
    case 6: case 7: return STATION + 5;
    case 8: { const u = f - 810; return STATION + 5 + (u < 0 ? 0 : u < 100 ? 0.0025 * u * u : 25 + 0.5 * (u - 100)); }
    case 9: return -28 + 0.5 * (f - 975);
    case 10: return -34 + 0.45 * (f - 1067);
    case 11: return 4 + 0.5 * (f - 1137);
    case 13: return 60 + 0.5 * (f - 1248);
    case 20: return -26 + 0.45 * (f - 1958);
    default: return NaN;
  }
};
/** where things sit on the train (rel. to the front): the open car's trumpeters, the footplate */
export const TRUMP_DX = (i: number) => -16.9 + i * 0.95, TRUMP_DZ = (i: number) => (i % 2 ? -0.45 : 0.45), NTRUMP = 8;
export const FOOT_DX = -5.0;

// ---------------- the posed props ----------------
export type PropPose = { t: number; id: number; f: number; train: number; vane: number; snow: number };
export const propPose = (id: number, f: number): PropPose => {
  const t = f / FPS;
  return { t, id, f, train: trainX(id, f), vane: id === 18 ? t * 7 : t * 2, snow: SHOTS[id - 1].snow ?? 0 };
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
const Lb = (d: V3): V3 => add3(ROOM, d), St = (d: V3): V3 => add3(ROOM2, d), L = (d: V3): V3 => add3(LINE, d), Sq = (d: V3): V3 => add3(SQ, d);
/** a camera riding with the train in shot id: offsets from the locomotive's front */
const ride = (id: number, dp: V3, dl: V3, fov: number, roll = 0) => (f: number) => {
  const x = trainX(id, f);
  return { pos: L([x + dp[0], dp[1], dp[2]]), look: L([x + dl[0], dl[1], dl[2]]), fov, roll };
};
/** a slow crane up and back over the ring (aerials) */
const crane = (f0: number, p0: V3, p1: V3, look: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur);
  return { pos: [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u] as V3, look, fov, roll };
};

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: low beside the track as the train charges at us; cut to the trumpeters blaring as the car rides past
  1: [{ f: 0, s: cam(0, L([9, 1.1, 9]), L([-8, 1.7, 0]), 44, -0.03, 0.002, 0.004) }, { f: W.half - 3, cut: true, s: ride(1, [-12.6, 2.75, 4.3], [-13.4, 2.45, 0], 38, 0.03) }],
  // 2 Doppler at his window at night, the telescope beside him
  2: [{ f: 109, s: cam(109, St([-0.6, 1.6, 2.3]), St([1.3, 1.5, -1.3]), 40, 0.03) }],
  3: [{ f: 193, s: SC(193) }],
  // 4 Utrecht: Buys Ballot at his bench; closer as he shakes his head
  4: [{ f: 299, s: cam(299, Lb([0.9, 1.6, 1.4]), Lb([-1.0, 1.35, -2.0]), 40, -0.03) }, { f: W.doesnt - 3, cut: true, s: cam(W.doesnt - 3, Lb([-0.3, 1.62, 0.75]), Lb([-1.1, 1.5, -1.95]), 36, 0.03, 0.003, 0.007) }],
  // 5 at the window: "but you can race a sound" - up comes the trumpet
  5: [{ f: 407, s: cam(407, Lb([-0.1, 1.62, 1.75]), Lb([1.3, 1.5, -1.2]), 36, -0.03, 0.003, 0.007) }],
  // 6 February: the snowy station, the musicians climbing aboard; along the car for the plan
  6: [{ f: 501, s: cam(501, L([-40, 3.4, 15]), L([-60, 1.4, 0]), 46, 0.02) }, { f: W.plan - 3, cut: true, s: cam(W.plan - 3, L([-66.5, 1.9, 7.2]), L([-68.4, 1.75, 0]), 40, -0.03) }],
  // 7 the hail: close on the trumpeters; one pair of frozen fingers; wide again for "cancelled"
  7: [{ f: 696, s: cam(696, L([-68.6, 2.0, 5.0]), L([-69, 1.8, 0]), 38, 0.04, 0.003, 0.007) },
    { f: W.frozen - 3, cut: true, s: cam(W.frozen - 3, L([-67.6, 2.65, 3.6]), L([-67.8, 2.5, 0.45]), 36, -0.04, 0.003, 0.008) },
    { f: W.experiment - 3, cut: true, s: cam(W.experiment - 3, L([-40, 3.4, 15]), L([-60, 1.4, 0]), 46, 0.02) }],
  // 8 June: the train pulls out across the green polder; ride on the footplate with Buys Ballot
  8: [{ f: 801, s: cam(801, L([-28, 4.2, 22]), L([-52, 1.5, 0]), 46, 0.02, 0.0015, 0.003) }, { f: W.buys2 - 3, cut: true, s: ride(8, [-7.4, 3.1, 3.9], [-5.0, 2.7, 0.1], 40, 0.03) }],
  // 9 the pass: low behind the listeners; the train thunders by; close on their frowns
  9: [{ f: 971, s: cam(971, L([7, 1.0, 10.5]), L([-4, 2.0, 0.5]), 46, -0.03, 0.002, 0.004) }, { f: W.listeners - 3, cut: true, s: cam(W.listeners - 3, L([1.0, 1.65, 8.6]), L([0.5, 1.55, 4.8]), 36, 0.03, 0.003, 0.007) }],
  // 10 coming closer: past a listener's shoulder down the track at the oncoming train
  10: [{ f: 1063, s: cam(1063, L([5.4, 1.75, 9.6]), L([-12, 1.8, 0.5]), 44, 0.03, 0.0008, 0.0012) }],
  // 11 going away: the other way, the car's back shrinking
  11: [{ f: 1133, s: cam(1133, L([-5.4, 1.75, 9.6]), L([12, 1.8, 0.5]), 44, -0.03, 0.0008, 0.0012) }],
  // 12 Doppler, smug, at night
  12: [{ f: 1176, s: cam(1176, St([1.1, 1.55, 1.9]), St([-0.5, 1.5, -1.2]), 40, 0.04) }],
  // 13 Buys Ballot on the footplate, defeated
  13: [{ f: 1244, s: ride(13, [-7.2, 3.05, 3.6], [-5.0, 2.7, 0.2], 38, -0.04) }],
  14: [{ f: 1332, s: SC(1332) }],
  15: [{ f: 1398, s: SC(1398) }],
  16: [{ f: 1616, s: SC(1616) }],
  17: [{ f: 1696, s: SC(1696) }],
  // 18 years later, golden: Buys Ballot in the square beside his wind gauge
  18: [{ f: 1773, s: cam(1773, Sq([0.6, 1.7, 10.5]), Sq([-2.4, 1.9, 3.6]), 40, 0.03) }],
  19: [{ f: 1847, s: SC(1847) }],
  // 20 the same trick: the trumpet train at golden hour, listeners in the foreground; a slow crane up
  20: [{ f: 1954, s: crane(1954, L([10, 1.3, 11.5]), L([14, 4.2, 17]), L([-3, 1.8, 0]), 46, 100, -0.02) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.note), 0.2], [T(W.bold), 0.15], [T(W.doesnt), 0.2], [T(W.sound), 0.25], [T(W.hail), 0.35],
  [T(W.cancelled), 0.4], [T(W.charges), 0.3], [T(W.frown), 0.2], [T(W.high), 0.25], [T(W.low), 0.25], [T(W.agree), 0.2], [T(W.doubted), 0.3],
  [T(W.radar), 0.3], [T(W.train5), 0.3]];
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
  { f: 0, cInf: 3 }, { f: W.half - 3, cInf: 12 },
  { f: 109, cInf: 12 }, { f: 193, cInf: 10 },
  { f: 299, cInf: 10 }, { f: W.doesnt - 3, cInf: 14 }, { f: 407, cInf: 14 },
  { f: 501, cInf: 3 }, { f: W.plan - 3, cInf: 11 }, { f: 696, cInf: 13 }, { f: W.frozen - 3, cInf: 16 }, { f: W.experiment - 3, cInf: 3 },
  { f: 801, cInf: 2 }, { f: W.buys2 - 3, cInf: 11 },
  { f: 971, cInf: 4 }, { f: W.listeners - 3, cInf: 14 }, { f: 1063, cInf: 2 }, { f: 1133, cInf: 2 },
  { f: 1176, cInf: 12 }, { f: 1244, cInf: 11 },
  { f: 1332, cInf: 10 }, { f: 1773, cInf: 11 }, { f: 1847, cInf: 10 }, { f: 1954, cInf: 4 },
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
  { a: 299, b: W.doesnt - 3, kit: "crates", pos: Lb([2.3, 0, 1.6]), s: 0.6, yaw: 0.4 },
  { a: 971, b: W.listeners - 3, kit: "post", pos: L([3.6, 0, 8.6]), s: 1.0 },
  { a: 1773, b: 1851, kit: "barrels", pos: Sq([-6.2, 0, 7.8]), s: 0.8, yaw: 0.6 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides; snow closes it right in */
export const FOG_SHOT: Record<number, [number, number]> = { 1: [60, 420], 6: [14, 130], 7: [8, 90], 8: [50, 420], 9: [50, 420], 20: [40, 320] };
