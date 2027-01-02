// Timeline of "The Cat That Lit Up the Road" (Percy Shaw, 1930s): shots timed to the voice words (voice/catseye/words.json,
// frames = s x 30), with the camera grammar of the earlier shorts: smootherstep glides, every hold creeps in, big reframes are cuts.
// Places (metres): the hill road (HILL: the car drives toward +z in the lane x = 1.3, the fence and the drop are on +x), the workshop
// (SHOP), a patch of road with a giant stud (MAC), a yard (PLAY), a town street (STREET), the factory (FACT), a bare living room
// (LIV), a theatre (STAGE) and the front of a big house (HOUSE).
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 2052;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/catseye/words.json) ----------------
export const W = {
  cat: 13, lit: 25, darkest: 34, earth: 57, yorkshire: 71, percy: 122, drives: 139, foggy: 165, steep: 195, drop: 205,
  trick: 243, tram: 256, rails: 267, shine: 291, follows: 328, line: 343, company: 374, takes: 383, away: 402, steering: 432, hope: 446,
  night: 468, two: 506, lights: 510, stared: 519, him: 538, cat2: 552, fence: 575, above: 597, drop2: 605,
  went: 627, built: 643, eyes: 652, beads: 677, mirror: 702, rubber: 728, dug: 752, asking: 780, planted: 796, drove: 819, road2: 850, stared2: 859,
  luckily: 883, shone: 897, cat3: 910, unluckily: 924, roads: 937, filthy: 948, muddy: 973, blind: 990, gave: 1023, eyelid: 1036, tyre: 1077, squeezes: 1086, wipes: 1121, glass: 1132,
  flat: 1162, throws: 1180, away2: 1197, throwb: 1221, corner: 1247, bounces: 1271, twice: 1284, straight: 1311, back: 1319, bead: 1333, light: 1353, sends: 1375, home: 1384, car: 1400, from: 1420,
  hardly: 1433, bought: 1455, war: 1495, lamp: 1530, dark: 1555, suddenly: 1572, forty: 1598, week: 1620,
  rolls: 1651, threw: 1682, carpets: 1696, four: 1724, televisions: 1732, once: 1751, cat4: 1769, nothing: 1783, comedian: 1807, ken: 1821, dodd: 1829, lucky: 1866, facing: 1889, percy2: 1900,
  other: 1921, round: 1934, invented: 1963, pencil: 1978, sharpener: 1987,
};

// ---------------- places ----------------
export const HILL: V3 = [0, 0, 0], SHOP: V3 = [1000, 0, 0], MAC: V3 = [1200, 0, 0], PLAY: V3 = [1400, 0, 0], STREET: V3 = [1600, 0, 0], FACT: V3 = [1800, 0, 0], LIV: V3 = [1900, 0, 0], STAGE: V3 = [2000, 0, 0], HOUSE: V3 = [2200, 0, 0];

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "drive" | "rails" | "crew" | "hope" | "eyes" | "cat" | "shop" | "parts" | "dig" | "test" | "twins" | "mud" | "lid" | "tyre" | "mirror" | "corner" | "bead" | "home" | "stall" | "war" | "factory" | "rolls" | "tvs" | "nothing" | "dodd" | "facing" | "other" | "sharp";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 68, light: "night", crowd: "hook" },
  { id: 2, a: 68, b: 236, light: "night", crowd: "drive" },
  { id: 3, a: 236, b: 355, light: "night", crowd: "rails" },
  { id: 4, a: 355, b: 414, light: "day", crowd: "crew" },
  { id: 5, a: 414, b: 458, light: "night", crowd: "hope" },
  { id: 6, a: 458, b: 544, light: "night", crowd: "eyes" },
  { id: 7, a: 544, b: 617, light: "night", crowd: "cat" },
  { id: 8, a: 617, b: 665, light: "lamp", crowd: "shop" },
  { id: 9, a: 665, b: 745, light: "lamp", crowd: "parts" },
  { id: 10, a: 745, b: 813, light: "night", crowd: "dig" },
  { id: 11, a: 813, b: 880, light: "night", crowd: "test" },
  { id: 12, a: 880, b: 921, light: "night", crowd: "twins" },
  { id: 13, a: 921, b: 1007, light: "day", crowd: "mud" },
  { id: 14, a: 1007, b: 1056, light: "day", crowd: "lid" },
  { id: 15, a: 1056, b: 1148, light: "day", crowd: "tyre" },
  { id: 16, a: 1148, b: 1215, light: "day", crowd: "mirror" },
  { id: 17, a: 1215, b: 1328, light: "day", crowd: "corner" },
  { id: 18, a: 1328, b: 1369, light: "night", crowd: "bead" },
  { id: 19, a: 1369, b: 1430, light: "night", crowd: "home" },
  { id: 20, a: 1430, b: 1477, light: "day", crowd: "stall" },
  { id: 21, a: 1477, b: 1569, light: "night", crowd: "war" },
  { id: 22, a: 1569, b: 1632, light: "day", crowd: "factory" },
  { id: 23, a: 1632, b: 1710, light: "day", crowd: "rolls" },
  { id: 24, a: 1710, b: 1766, light: "lamp", crowd: "tvs" },
  { id: 25, a: 1766, b: 1796, light: "golden", crowd: "nothing" },
  { id: 26, a: 1796, b: 1858, light: "lamp", crowd: "dodd" },
  { id: 27, a: 1858, b: 1914, light: "night", crowd: "facing" },
  { id: 28, a: 1914, b: 1952, light: "night", crowd: "other" },
  { id: 29, a: 1952, b: 2052, light: "lamp", crowd: "sharp" },
];
/** daylight rooms */
export const ROOMS = SHOTS.filter((s) => ["factory"].includes(s.crowd)).map((s) => s.id);
export const XFADE: Record<number, number> = { 4: 8, 8: 8, 13: 8, 16: 8, 20: 8, 22: 8, 25: 8, 26: 8, 29: 8 };
export const FLASH_AT = 68;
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
export const CUT1 = 24, CUT2 = 118, CUT2B = 184, CUT3 = 318, CUT6 = 515, CUT7 = 589, CUT11 = 842, CUT13 = 966, CUT23 = 1680;
/** the cat's place on the fence, and the stud's place on the road */
export const CZ = 20, FX = 4.2, FY = 1.2, SZ = 4;
/** the car on the hill: place along the road, lane, heading (rad), headlights */
export const carAt = (id: number, f: number): { on: boolean; x: number; z: number; yaw: number; lamps: boolean } => {
  const C = (z: number, x = 1.3, yaw = 0) => ({ on: true, x, z, yaw, lamps: true });
  switch (SHOTS[id - 1].crowd) {
    case "drive": return C(-14 + 0.13 * (f - 68));
    case "rails": return C(-30 + 0.16 * (f - 236));
    case "hope": return C(-20 + 0.07 * (f - 414), 1.3 + 0.35 * Math.sin(f * 0.16), 0.12 * Math.cos(f * 0.16));
    case "eyes": return C(CZ - 15 + 7.5 * smooth((f - 458) / 76), 1.6 + 0.5 * smooth((f - 458) / 76), 0.2 * smooth((f - 470) / 60));
    case "cat": case "facing": case "other": return C(CZ - 3.3, 1.6, 0.36);
    case "test": return f < CUT11 ? C(-18 + 0.3 * (f - 813), 0.4) : C(SZ - 9.5 + 2.4 * smooth((f - CUT11) / 30), 0.5);
    case "home": return C(SZ - 6.2, 0.9);
    default: return { on: false, x: 0, z: 0, yaw: 0, lamps: false };
  }
};
/** where the corner ball is: throw, left wall, right wall, catch (yard coordinates) */
export const ballAt = (f: number): V3 => {
  const P0: [number, number, number][] = [[W.throwb - 2, -0.95, 2.5], [W.bounces - 2, -0.95, -1.02], [W.twice, 0.95, -1.02], [W.back, 0.95, 2.5]];
  let k = 0; while (k < 2 && f >= P0[k + 1][0]) k++;
  const a = P0[k], b = P0[k + 1], u = clamp01((f - a[0]) / (b[0] - a[0]));
  return [a[1] + (b[1] - a[1]) * u, 1.0 + 0.12 * Math.sin(Math.PI * u), a[2] + (b[2] - a[2]) * u];
};
/** the giant tyre's place as it crosses the stud */
export const tyreX = (id: number, f: number) => (SHOTS[id - 1].crowd === "mud" ? -9 + 0.62 * (f - 921) : -9 + 9 * smooth((f - 1058) / 36) * 0.97 + 10 * smooth((f - 1096) / 36));
/** 0 = the rubber stands up, 1 = pressed flat */
export const squashAt = (id: number, f: number) => {
  const c = SHOTS[id - 1].crowd;
  if (c === "tyre") return smooth((f - 1076) / 12) * (1 - smooth((f - 1104) / 10));
  if (c === "lid") return [W.gave + 4, W.eyelid].reduce((m, k) => Math.max(m, clamp01(1 - Math.abs(f - k - 4) / 5)), 0);
  return 0;
};
/** how muddy the glass is, 0..1 */
export const mudAt = (id: number, f: number) => { const c = SHOTS[id - 1].crowd; return c === "mud" ? smooth((f - 940) / 8) * 0.6 + 0.4 * smooth((f - 966) / 8) : c === "lid" ? 1 : c === "tyre" ? (f < 1098 ? 1 : 0) : 0; };
const FARV: [number, number] = [90, 700];
const FG: Partial<Record<Crowd, [number, number]>> = { drive: [16, 130], rails: [14, 70], hope: [7, 34], eyes: [14, 70], cat: [14, 90], dig: [14, 90], test: [12, 70], home: [14, 80], hook: [20, 160], facing: [14, 90], other: [14, 90], war: [18, 120] };
export const FOG_SHOT: Record<number, [number, number]> = Object.fromEntries(SHOTS.map((s) => [s.id, FG[s.crowd] ?? FARV]));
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
const H = at(HILL), S = at(SHOP), M = at(MAC), P = at(PLAY), T2 = at(STREET), K = at(FACT), L = at(LIV), G = at(STAGE), O = at(HOUSE);

const cz = (id: number, f: number) => carAt(id, f).z;
/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 the stare; then the road lights up
  1: [{ f: 0, s: cam(0, H([0.95, 1.75, CZ + 2.0]), H([FX, 1.72, CZ]), 40, 0.03, 0.0044, 0.008) }, { f: CUT1, cut: true, s: cam(CUT1, H([0.55, 1.55, -11]), H([-0.1, 0.9, 6]), 50, -0.05, 0.0036, 0.008) }],
  // 2 the hill, the man, the drop
  2: [{ f: 68, cut: true, s: cam(68, H([8.6, 4.6, 14]), H([1.6, 1.3, -8]), 48, 0.03, 0.003, 0.006) }, { f: CUT2, cut: true, s: (f) => cam(CUT2, H([0.8, 2.9, cz(2, f) + 4.9]), H([1.3, 1.5, cz(2, f)]), 42, -0.04, 0.003, 0.007)(f) }, { f: CUT2B, cut: true, s: (f) => cam(CUT2B, H([-2.9, 4.0, cz(2, f) + 6.4]), H([2.5, 0.6, cz(2, f) - 0.6]), 50, 0.05, 0.003, 0.006)(f) }],
  // 3 the shining rails
  3: [{ f: 236, cut: true, s: (f) => cam(236, H([1.0, 3.3, cz(3, f) - 6.6]), H([1.3, 0.9, cz(3, f) + 5]), 50, -0.03, 0.0026, 0.005)(f) }, { f: CUT3, cut: true, s: (f) => cam(CUT3, H([2.0, 2.8, cz(3, f) + 4.7]), H([1.3, 1.5, cz(3, f)]), 42, 0.06, 0.0034, 0.007)(f) }],
  // 4 away they go
  4: [{ f: 351, s: cam(351, H([0.4, 2.1, 12.2]), H([0.5, 1.45, 4]), 46, 0.03, 0.0034, 0.007) }],
  // 5 steering by hope
  5: [{ f: 414, cut: true, s: (f) => cam(414, H([0.9, 2.8, cz(5, f) + 4.7]), H([1.3, 1.5, cz(5, f)]), 42, -0.06, 0.004, 0.008)(f) }],
  // 6 two lights
  6: [{ f: 458, cut: true, s: (f) => cam(458, H([1.2, 2.7, cz(6, f) - 5.6]), H([2.1, 1.35, cz(6, f) + 5]), 46, 0.03, 0.003, 0.005)(f) }, { f: CUT6, cut: true, s: cam(CUT6, H([2.3, 1.75, CZ - 3.3]), H([FX, 1.78, CZ]), 38, -0.04, 0.005, 0.009) }],
  // 7 a cat; above the drop
  7: [{ f: 544, cut: true, s: cam(544, H([2.3, 1.75, CZ - 3.3]), H([FX, 1.72, CZ]), 42, -0.04, 0.0034, 0.007) }, { f: CUT7, cut: true, s: cam(CUT7, H([9.4, 2.1, CZ + 2.3]), H([2.9, 0.85, CZ - 1.75]), 48, 0.05, 0.0036, 0.008) }],
  // 8-9 the workshop
  8: [{ f: 613, s: cam(613, S([0.05, 1.9, 4.9]), S([0.0, 1.5, -0.6]), 46, 0.03, 0.0036, 0.008) }],
  9: [{ f: 665, cut: true, s: cam(665, S([0.3, 2.05, 4.9]), S([0, 1.5, 0]), 45, -0.04, 0.0026, 0.005) }],
  // 10 a secret hole
  10: [{ f: 745, cut: true, s: cam(745, H([0.2, 1.9, SZ + 7.6]), H([0.1, 1.2, SZ]), 46, 0.04, 0.0034, 0.007) }],
  // 11 the road stares back
  11: [{ f: 813, cut: true, s: (f) => cam(813, H([0.0, 2.8, cz(11, f) + 4.9]), H([0.4, 1.45, cz(11, f)]), 42, -0.06, 0.003, 0.006)(f) }, { f: CUT11, cut: true, s: cam(CUT11, H([0.2, 1.7, SZ - 4.4]), H([0, 0.5, SZ]), 42, 0.03, 0.0066, 0.012) }],
  // 12 twins
  12: [{ f: 880, cut: true, s: cam(880, M([0.15, 1.5, 6.7]), M([0.02, 1.0, 0]), 48, -0.03, 0.004, 0.008) }],
  // 13 filth
  13: [{ f: 917, s: cam(917, M([-0.6, 1.9, 8.0]), M([0, 1.25, 0]), 46, 0.05, 0.003, 0.006) }, { f: CUT13, cut: true, s: cam(CUT13, M([0.3, 1.0, 4.4]), M([0, 0.85, 0]), 42, -0.04, 0.0044, 0.009) }],
  // 14 an eyelid
  14: [{ f: 1007, cut: true, s: cam(1007, M([0.3, 1.9, 7.4]), M([0, 1.3, 0]), 44, 0.04, 0.0034, 0.008) }],
  // 15 the tyre
  15: [{ f: 1056, cut: true, s: cam(1056, M([1.2, 1.5, 7.8]), M([0, 1.45, 0]), 48, -0.04, 0.0036, 0.006) }],
  // 16 the mirror
  16: [{ f: 1144, s: cam(1144, P([0.1, 3.9, 9.2]), P([0.02, 1.0, 0]), 42, 0.02, 0.0026, 0.005) }],
  // 17 the corner (seen over the walls)
  17: [{ f: 1215, cut: true, s: cam(1215, P([0.2, 5.5, -5.9]), P([0, 0.55, 0.55]), 45, -0.02, 0.0016, 0.003) }],
  // 18 the bead
  18: [{ f: 1328, cut: true, s: cam(1328, M([0.1, 1.9, 7.0]), M([0, 1.95, 0]), 44, 0.03, 0.0036, 0.007) }],
  // 19 home to the car
  19: [{ f: 1369, cut: true, s: cam(1369, H([-1.9, 2.5, SZ + 4.6]), H([0.5, 0.9, SZ - 3.6]), 46, 0.05, 0.003, 0.006) }],
  // 20 nobody buys
  20: [{ f: 1426, s: cam(1426, T2([0.1, 1.9, 7.6]), T2([0, 1.35, 0]), 46, -0.03, 0.0034, 0.007) }],
  // 21 the lamps go out
  21: [{ f: 1477, cut: true, s: cam(1477, T2([0.2, 1.9, 12.6]), T2([0, 2.75, 5]), 54, 0.04, 0.0028, 0.005) }],
  // 22 forty thousand a week
  22: [{ f: 1565, s: cam(1565, K([0.5, 2.2, 7.0]), K([0, 1.35, -0.4]), 48, -0.04, 0.0036, 0.008) }],
  // 23 a Rolls-Royce; the carpets
  23: [{ f: 1632, cut: true, s: cam(1632, O([-0.8, 2.3, 16]), O([0.05, 1.7, 3.5]), 50, 0.04, 0.0034, 0.007) }, { f: CUT23, cut: true, s: cam(CUT23, O([1.6, 1.9, 8.6]), O([0, 1.75, -1]), 48, -0.05, 0.004, 0.008) }],
  // 24 four televisions
  24: [{ f: 1710, cut: true, s: cam(1710, L([0.15, 2.6, 5.7]), L([0, 1.45, -1]), 50, 0.04, 0.0034, 0.007) }],
  // 25 the cat got nothing
  25: [{ f: 1762, s: cam(1762, H([1.6, 1.7, CZ + 2.8]), H([FX - 0.16, 1.55, CZ - 0.14]), 43, -0.03, 0.0034, 0.007) }],
  // 26 the comedian
  26: [{ f: 1792, s: cam(1792, G([-0.3, 1.7, 5.3]), G([0, 1.6, 0]), 46, 0.04, 0.0032, 0.007) }],
  // 27-28 facing, and not facing
  27: [{ f: 1858, cut: true, s: cam(1858, H([3.6, 2.1, CZ + 5.4]), H([3.42, 1.5, CZ]), 54, -0.03, 0.003, 0.006) }],
  28: [{ f: 1914, cut: true, s: cam(1914, H([3.6, 2.05, CZ + 5.2]), H([3.44, 1.55, CZ]), 54, 0.03, 0.004, 0.008) }],
  // 29 the pencil sharpener
  29: [{ f: 1948, s: cam(1948, S([0.05, 1.85, 4.8]), S([0.0, 1.5, -0.6]), 46, -0.03, 0.0022, 0.005) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.cat), 0.3], [T(W.lit), 0.5], [T(W.drop), 0.35], [T(W.shine), 0.3], [T(W.takes), 0.35], [T(W.two), 0.55], [T(W.stared), 0.4], [T(W.cat2), 0.4], [T(W.drop2), 0.45], [T(W.eyes), 0.35], [T(W.rubber), 0.35], [T(W.planted), 0.4], [T(W.road2), 0.6], [T(W.cat3), 0.3], [T(W.filthy), 0.5], [T(W.blind), 0.35], [T(W.eyelid), 0.3], [T(W.squeezes), 0.55], [T(W.glass), 0.3], [T(W.throws), 0.3], [T(W.bounces), 0.35], [T(W.twice), 0.35], [T(W.back), 0.3], [T(W.home), 0.35], [T(W.war), 0.5], [T(W.dark), 0.4], [T(W.forty), 0.4], [T(W.rolls), 0.35], [T(W.carpets), 0.35], [T(W.televisions), 0.35], [T(W.nothing), 0.25], [T(W.dodd), 0.3], [T(W.other), 0.3], [T(W.sharpener), 0.5]];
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
  { f: 0, cInf: 9 }, { f: CUT1, cInf: 0 }, { f: CUT2, cInf: 7 }, { f: CUT2B, cInf: 0 }, { f: CUT3, cInf: 7 }, { f: 355, cInf: 6 }, { f: 414, cInf: 7 }, { f: 458, cInf: 0 }, { f: CUT6, cInf: 10 }, { f: CUT7, cInf: 0 }, { f: 617, cInf: 6 }, { f: 665, cInf: 9 }, { f: 745, cInf: 6 }, { f: 813, cInf: 6 }, { f: CUT11, cInf: 7 }, { f: 880, cInf: 8 }, { f: 921, cInf: 5 }, { f: CUT13, cInf: 9 }, { f: 1007, cInf: 6 }, { f: 1148, cInf: 0 }, { f: 1369, cInf: 4 }, { f: 1430, cInf: 7 }, { f: 1477, cInf: 0 }, { f: 1569, cInf: 5 }, { f: 1632, cInf: 5 }, { f: CUT23, cInf: 5 }, { f: 1710, cInf: 5 }, { f: 1766, cInf: 10 }, { f: 1796, cInf: 7 }, { f: 1858, cInf: 6 }, { f: 1952, cInf: 6 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i < DOF.length - 1 && f >= DOF[i + 1].f) i++;
  return { focus: DOF[i].focus, cInf: DOF[i].cInf };
};

// ---------------- near framing objects (world positions) ----------------
export type Fg = { kit: string; pos: V3; a: number; b: number; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [{ kit: "reeds", pos: H([5.9, 0.6, 9.6]), a: 68, b: CUT2, s: 1.2 }];
