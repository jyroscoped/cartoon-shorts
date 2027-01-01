// Timeline of "They Blamed the Pigeons" (Penzias and Wilson, 1964): shots timed to the voice words (voice/pigeons/words.json,
// frames = s x 30), with the camera grammar of the earlier shorts: smootherstep glides, every hold creeps in, big reframes are cuts.
// Places (metres): the hill with the horn antenna (HILL, people stand at z = 5..6), the inside of the horn (INSIDE), the receiver cab
// (LAB), a police line-up wall (LINE), space (SPACE), a kitchen (KITCH), the inside of a giant oven (OVIN), a country road (ROAD),
// Princeton (PRIN), the prize stage (STAGE), a museum (MUS), a living room (LIV).
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 2040;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/pigeons/words.json) ----------------
export const W = {
  two: 0, pigeons: 4, blamed: 28, sound: 44, big: 58, bang: 64, arno: 115, penzias: 122, wilson: 151, giant: 169, metal: 182, ear: 188, hill: 209, built: 245, satellites: 257, hear: 292, space: 296,
  hiss: 337, pointed: 356, york: 375, wasnt: 394, york2: 404, pointed2: 424, sky: 446, hiss2: 472, day: 491, night: 501, every: 512, cooled: 537, receiver: 545, absolute: 567, zero: 580, hiss3: 599,
  climbed: 620, inside: 630, found: 652, suspects: 664, pair: 686, pigeons2: 695, moved: 709, redecorated: 742, scientists: 771, caught: 787, sent: 809, thirty: 819, away: 838, pigeons3: 856, straight: 871, back: 878,
  out: 897, went: 904, physicists: 949, scrubbing: 977, switched: 997, on: 1007, hiss4: 1014, luckily: 1032, ruled: 1056, everything: 1070, earth: 1082, unluckily: 1098, left: 1117, else: 1131,
  universe: 1157, hot: 1174, oven: 1195, switch: 1217, off: 1232, kitchen: 1249, warm: 1264, cooling: 1300, fourteen: 1325, years: 1350, still: 1378, cold: 1399, last: 1420, warmth: 1436, hiss5: 1451, came: 1475, everywhere: 1484, everywhere2: 1515, oven3: 1539,
  down: 1559, team: 1587, princeton: 1598, ready: 1619, exactly: 1635, phone: 1664, rang: 1674, penzias2: 1689, wilson2: 1710, won: 1720, nobel: 1727, prize: 1735, trap: 1769, smithsonian: 1787,
  snow: 1816, television: 1840, little: 1864, same: 1885, hiss6: 1893, watching: 1914, birth: 1927, universe2: 1940, never: 1970, pigeons4: 1981,
};

// ---------------- places ----------------
export const HILL: V3 = [0, 0, 0], INSIDE: V3 = [1000, 0, 0], LAB: V3 = [1100, 0, 0], LINE: V3 = [1200, 0, 0], KITCH: V3 = [1300, 0, 0], PRIN: V3 = [1400, 0, 0], STAGE: V3 = [1500, 0, 0], MUS: V3 = [1600, 0, 0], LIV: V3 = [1700, 0, 0];
export const SPACE: V3 = [0, 600, -4000], OVIN: V3 = [0, 0, 2000], ROAD: V3 = [-2000, 0, 0];

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "setup" | "sat" | "hiss" | "ny" | "sky" | "nightsky" | "cold" | "climb" | "nest" | "catch" | "back" | "scrub" | "hiss2" | "ruled" | "unlucky" | "oven" | "kitchen" | "cooling" | "every" | "inoven" | "princeton" | "nobel" | "museum" | "tv" | "birth" | "end";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 76, light: "day", crowd: "hook", pool: 0.3 },
  { id: 2, a: 76, b: 238, light: "day", crowd: "setup" },
  { id: 3, a: 238, b: 313, light: "day", crowd: "sat" },
  { id: 4, a: 313, b: 351, light: "day", crowd: "hiss", pool: 0.3 },
  { id: 5, a: 351, b: 420, light: "day", crowd: "ny" },
  { id: 6, a: 420, b: 498, light: "day", crowd: "sky" },
  { id: 7, a: 498, b: 532, light: "night", crowd: "nightsky" },
  { id: 8, a: 532, b: 613, light: "day", crowd: "cold", pool: 0.3 },
  { id: 9, a: 613, b: 683, light: "lamp", crowd: "climb" },
  { id: 10, a: 683, b: 764, light: "day", crowd: "nest", pool: 0.3 },
  { id: 11, a: 764, b: 852, light: "day", crowd: "catch" },
  { id: 12, a: 852, b: 891, light: "day", crowd: "back" },
  { id: 13, a: 891, b: 993, light: "day", crowd: "scrub" },
  { id: 14, a: 993, b: 1030, light: "day", crowd: "hiss2", pool: 0.3 },
  { id: 15, a: 1030, b: 1096, light: "day", crowd: "ruled" },
  { id: 16, a: 1096, b: 1143, light: "night", crowd: "unlucky" },
  { id: 17, a: 1143, b: 1208, light: "night", crowd: "oven" },
  { id: 18, a: 1208, b: 1279, light: "day", crowd: "kitchen", pool: 0.3 },
  { id: 19, a: 1279, b: 1415, light: "night", crowd: "cooling" },
  { id: 20, a: 1415, b: 1495, light: "night", crowd: "every" },
  { id: 21, a: 1495, b: 1551, light: "lamp", crowd: "inoven", pool: 0.2 },
  { id: 22, a: 1551, b: 1687, light: "day", crowd: "princeton", pool: 0.3 },
  { id: 23, a: 1687, b: 1757, light: "lamp", crowd: "nobel", pool: 0.3 },
  { id: 24, a: 1757, b: 1810, light: "day", crowd: "museum", pool: 0.3 },
  { id: 25, a: 1810, b: 1908, light: "lamp", crowd: "tv", pool: 0.3 },
  { id: 26, a: 1908, b: 1958, light: "lamp", crowd: "birth", pool: 0.2 },
  { id: 27, a: 1958, b: 2040, light: "golden", crowd: "end" },
];
/** daylight rooms */
export const ROOMS = SHOTS.filter((s) => ["hook", "hiss", "cold", "nest", "hiss2", "kitchen", "princeton", "museum"].includes(s.crowd)).map((s) => s.id);
export const XFADE: Record<number, number> = { 4: 8, 8: 8, 15: 8, 17: 10, 20: 8, 22: 8, 23: 8, 25: 8, 27: 8 };
export const FLASH_AT = 76;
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
export const CUT1 = 54, CUT2 = 118, CUT2B = 166, CUT3 = 272, CUT5 = 390, CUT8 = 594, CUT9 = 648, CUT10 = 729, CUT11 = 803, CUT13 = 926, CUT19 = 1370, CUT22 = 1657, CUT25 = 1860, CUT26 = 1924;
/** the horn: turn (rad; 0 = mouth toward +z), tilt (rad; up), place */
export const hornAt = (id: number, f: number): { on: boolean; az: number; el: number; at: V3; s: number } => {
  const H = (az: number, el = 0, at: V3 = HILL, s = 1) => ({ on: true, az, el, at, s });
  switch (SHOTS[id - 1].crowd) {
    case "setup": return H(f < CUT2 ? 0.25 + 0.0016 * (f - 76) : f < CUT2B ? 0.12 : -0.3 + 0.12 * smooth((f - CUT2B) / 40));
    case "sat": return H(0.3, f < CUT3 ? 0.5 + 0.25 * smooth((f - 240) / 30) : 0.1);
    case "ny": return H(f < CUT5 ? 0.1 + 1.35 * smooth((f - 352) / 24) : 1.45);
    case "sky": return H(0.25, 1.15 * smooth((f - 424) / 24));
    case "nightsky": return H(0.25 + 2.6 * smooth((f - 500) / 34), 0.75);
    case "unlucky": return H(0.35, 0.9);
    case "every": return H(0.2 + 0.003 * (f - 1415), 0.55);
    case "inoven": return H(0.25 + 0.002 * (f - 1495), 0.2, OVIN, 1);
    case "catch": return { ...H(0.15), on: f < CUT11 };
    case "scrub": return { ...H(0.1), on: f < CUT13 };
    case "back": case "ruled": case "end": return H(SHOTS[id - 1].crowd === "ruled" ? 0.3 : 0);
    default: return { on: false, az: 0, el: 0, at: HILL, s: 1 };
  }
};
/** how hot the oven glows, 0..1 */
export const heatAt = (id: number, f: number) => {
  switch (SHOTS[id - 1].crowd) {
    case "oven": return 0.25 + 0.75 * smooth((f - 1160) / 20);
    case "kitchen": return f < W.off - 2 ? 1 : 0.22 + 0.2 * (1 - smooth((f - W.off) / 20));
    case "cooling": return f < CUT19 ? 1 - 0.8 * smooth((f - 1290) / 74) : 0.04 + 0.03 * Math.sin(f * 0.2);
    default: return 0;
  }
};
const FARV: [number, number] = [90, 700];
export const FOG_SHOT: Record<number, [number, number]> = { ...Object.fromEntries(SHOTS.map((s) => [s.id, FARV])), ...Object.fromEntries(SHOTS.filter((s) => ["oven", "cooling", "birth", "hook"].includes(s.crowd)).map((s) => [s.id, [900, 4000] as [number, number]])), ...Object.fromEntries(SHOTS.filter((s) => s.crowd === "climb").map((s) => [s.id, [6, 22] as [number, number]])) };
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
const H = at(HILL), I = at(INSIDE), B = at(LAB), N = at(LINE), S = at(SPACE), K = at(KITCH), O = at(OVIN), R = at(ROAD), P = at(PRIN), G = at(STAGE), M = at(MUS), L = at(LIV);

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: a line-up; then the Big Bang
  1: [{ f: 0, s: cam(0, N([0.12, 1.5, 4.9]), N([0, 1.26, 0]), 46, -0.03, 0.0034, 0.007) }, { f: CUT1, cut: true, s: cam(CUT1, S([0, 0, 30]), S([0, 0, 0]), 52, 0.08, 0.006, 0.01) }],
  // 2 the hill, the two men, the giant metal ear
  2: [{ f: 76, cut: true, s: cam(76, H([-9, 3.4, 29]), H([0.6, 5.0, 0]), 52, -0.02, 0.003, 0.005) }, { f: CUT2, cut: true, s: cam(CUT2, H([0.1, 1.75, 12.4]), H([0, 1.5, 6.7]), 46, 0.04, 0.003, 0.007) }, { f: CUT2B, cut: true, s: cam(CUT2B, H([7.2, 1.5, 21.5]), H([1.6, 4.6, 2]), 52, -0.05, 0.003, 0.006) }],
  // 3 a balloon satellite; listening
  3: [{ f: 238, cut: true, s: cam(238, H([-4, 1.5, 17]), H([2.4, 9.5, -6]), 56, 0.04, 0.0028, 0.005) }, { f: CUT3, cut: true, s: cam(CUT3, H([-0.3, 1.75, 12.0]), H([0, 1.5, 6.7]), 46, -0.04, 0.0032, 0.007) }],
  // 4 a hiss
  4: [{ f: 309, s: cam(309, B([-0.1, 1.8, 5.7]), B([-0.22, 1.62, -1]), 50, 0.04, 0.0036, 0.007) }],
  // 5 New York; not New York
  5: [{ f: 351, cut: true, s: cam(351, H([-7, 3.6, 30]), H([7.5, 5.6, -8]), 52, -0.04, 0.0032, 0.006) }, { f: CUT5, cut: true, s: cam(CUT5, H([2.2, 1.85, 20.2]), H([2.9, 2.0, 13]), 47, 0.04, 0.0034, 0.007) }],
  // 6 empty sky, then at night
  6: [{ f: 420, cut: true, s: cam(420, H([-7.5, 1.6, 21]), H([0.8, 6.6, 0]), 56, 0.05, 0.003, 0.006) }],
  7: [{ f: 498, cut: true, s: cam(498, H([-7.5, 1.6, 21]), H([0.8, 7.4, 0]), 58, -0.05, 0.0034, 0.006) }],
  // 8 colder
  8: [{ f: 528, s: cam(528, B([0.0, 1.75, 5.6]), B([0.0, 1.5, -1]), 50, -0.03, 0.003, 0.006) }, { f: CUT8, cut: true, s: cam(CUT8, B([-0.6, 2.0, 1.1]), B([-0.9, 1.95, -2.6]), 42, 0.05, 0.0044, 0.009) }],
  // 9 inside, in the dark
  9: [{ f: 613, cut: true, s: cam(613, I([0.25, 1.7, 7.0]), I([0, 1.55, 0]), 50, -0.04, 0.0034, 0.006) }, { f: CUT9, cut: true, s: cam(CUT9, I([0.1, 1.5, 1.2]), I([0, 1.15, -3.2]), 43, 0.03, 0.0044, 0.009) }],
  // 10 the nest; redecorated
  10: [{ f: 683, cut: true, s: cam(683, I([0.5, 1.75, 1.2]), I([0, 1.05, -3.2]), 44, -0.04, 0.0034, 0.007) }, { f: CUT10, cut: true, s: cam(CUT10, I([-0.1, 1.9, 7.0]), I([0, 1.75, 0]), 52, 0.05, 0.0034, 0.008) }],
  // 11 caught; thirty miles away
  11: [{ f: 764, cut: true, s: cam(764, H([0.15, 1.8, 13.0]), H([0, 1.4, 6.7]), 48, 0.03, 0.0032, 0.007) }, { f: CUT11, cut: true, s: cam(CUT11, R([-4, 2.6, 13.5]), R([0, 2.3, 0]), 50, -0.05, 0.003, 0.006) }],
  // 12 straight back
  12: [{ f: 852, cut: true, s: cam(852, H([-0.9, 1.6, 12.9]), H([0.2, 2.0, 5]), 50, 0.05, 0.0036, 0.007) }],
  // 13 out again; scrubbing
  13: [{ f: 891, cut: true, s: cam(891, H([1.1, 1.7, 13.0]), H([0.4, 2.0, 5.3]), 50, -0.05, 0.0036, 0.007) }, { f: CUT13, cut: true, s: cam(CUT13, I([0.05, 1.7, 7.0]), I([0, 1.35, -1]), 50, 0.04, 0.0026, 0.005) }],
  // 14 switched on
  14: [{ f: 993, cut: true, s: cam(993, B([-0.3, 1.75, 5.5]), B([-0.22, 1.62, -1]), 49, -0.04, 0.0044, 0.009) }],
  // 15 everything on Earth
  15: [{ f: 1026, s: cam(1026, H([0.1, 1.9, 13.0]), H([0, 1.75, 6.7]), 48, 0.03, 0.003, 0.006) }],
  // 16 everything else
  16: [{ f: 1096, cut: true, s: cam(1096, H([-5, 1.4, 22]), H([0.6, 5.6, 0]), 56, 0.03, 0.003, 0.005) }, { f: 1108, dur: 30, s: cam(1108, H([-5, 1.4, 22]), H([0.6, 14.2, 0]), 60, -0.03, 0.003, 0.005) }],
  // 17 like an oven
  17: [{ f: 1138, s: cam(1138, S([-1.6, 1.6, 30]), S([0, 0.5, 0]), 48, -0.05, 0.0044, 0.008) }],
  // 18 the kitchen stays warm
  18: [{ f: 1208, cut: true, s: cam(1208, K([-0.3, 1.8, 6.0]), K([-0.26, 1.45, -1]), 48, 0.04, 0.0032, 0.007) }],
  // 19 cooling; not quite cold
  19: [{ f: 1279, cut: true, s: cam(1279, S([3.5, 2.2, 24]), S([0, 0.4, 0]), 50, 0.06, 0.0026, 0.004) }, { f: CUT19, cut: true, s: cam(CUT19, S([0.3, 0.6, 9.4]), S([0.1, 0.1, 1.5]), 48, -0.04, 0.0034, 0.007) }],
  // 20 from everywhere
  20: [{ f: 1411, s: cam(1411, H([-5.4, 1.8, 28.5]), H([3.0, 6.6, 0]), 56, 0.04, 0.0028, 0.005) }],
  // 21 everywhere used to be the oven
  21: [{ f: 1495, cut: true, s: cam(1495, O([-7, 3.5, 30]), O([0.6, 7.5, 0]), 56, -0.05, 0.0034, 0.006) }],
  // 22 Princeton; the phone
  22: [{ f: 1547, s: cam(1547, P([-0.1, 1.85, 5.9]), P([0, 1.55, -0.8]), 50, 0.03, 0.0026, 0.005) }, { f: CUT22, cut: true, s: cam(CUT22, P([0.6, 1.7, 4.1]), P([0.45, 1.5, 0]), 46, -0.05, 0.005, 0.01) }],
  // 23 the prize
  23: [{ f: 1683, s: cam(1683, G([-0.3, 1.5, 6.3]), G([0, 1.7, 0]), 48, -0.04, 0.0032, 0.007) }],
  // 24 the trap
  24: [{ f: 1757, cut: true, s: cam(1757, M([0.5, 1.75, 6.8]), M([0, 1.5, 0]), 48, 0.05, 0.0034, 0.007) }],
  // 25 snow on an old television
  25: [{ f: 1806, s: cam(1806, L([-0.1, 1.7, 5.9]), L([-0.08, 1.3, -1]), 50, -0.03, 0.003, 0.006) }, { f: CUT25, cut: true, s: cam(CUT25, L([0.9, 1.25, 1.15]), L([0.82, 1.15, -2]), 42, 0.04, 0.004, 0.008) }],
  // 26 the birth of the universe
  26: [{ f: 1908, cut: true, s: cam(1908, L([-0.5, 1.35, 3.1]), L([-1.0, 1.15, -0.6]), 44, 0.05, 0.0044, 0.008) }, { f: CUT26, cut: true, s: cam(CUT26, S([0.1, 0.5, 10.2]), S([0.2, 0.55, 0]), 54, -0.05, 0.0044, 0.008) }],
  // 27 never the pigeons
  27: [{ f: 1954, s: cam(1954, H([3.05, 2.3, 10.1]), H([3.18, 1.7, 2.9]), 50, 0.03, 0.0017, 0.0035) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.blamed), 0.35], [T(W.big), 0.6], [T(W.bang), 0.5], [T(W.ear), 0.35], [T(W.hiss), 0.4], [T(W.york2), 0.25], [T(W.hiss2), 0.3], [T(W.hiss3), 0.5], [T(W.suspects), 0.45], [T(W.redecorated), 0.4], [T(W.caught), 0.35], [T(W.back), 0.35], [T(W.hiss4), 0.5], [T(W.earth), 0.35], [T(W.hot), 0.5], [T(W.off), 0.25], [T(W.rang), 0.45], [T(W.prize), 0.35], [T(W.hiss6), 0.35], [T(W.birth), 0.5], [T(W.pigeons4), 0.3]];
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
  { f: 0, cInf: 7 }, { f: CUT1, cInf: 0 }, { f: 76, cInf: 0 }, { f: CUT2, cInf: 10 }, { f: CUT2B, cInf: 0 }, { f: CUT3, cInf: 10 }, { f: 313, cInf: 5 }, { f: 351, cInf: 0 }, { f: CUT5, cInf: 6 }, { f: 420, cInf: 0 }, { f: 532, cInf: 5 }, { f: CUT8, cInf: 6 }, { f: 613, cInf: 4 }, { f: CUT9, cInf: 5 }, { f: 683, cInf: 7 }, { f: CUT10, cInf: 3 }, { f: 764, cInf: 10 }, { f: CUT11, cInf: 0 }, { f: 852, cInf: 4 }, { f: 891, cInf: 5 }, { f: CUT13, cInf: 4 }, { f: 993, cInf: 6 }, { f: 1030, cInf: 9 }, { f: 1096, cInf: 0 }, { f: 1208, cInf: 6 }, { f: 1279, cInf: 0 }, { f: 1551, cInf: 5 }, { f: CUT22, cInf: 9 }, { f: 1687, cInf: 7 }, { f: 1757, cInf: 6 }, { f: 1810, cInf: 5 }, { f: CUT25, cInf: 5 }, { f: 1908, cInf: 8 }, { f: CUT26, cInf: 0 }, { f: 1958, cInf: 10 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i < DOF.length - 1 && f >= DOF[i + 1].f) i++;
  return { focus: DOF[i].focus, cInf: DOF[i].cInf };
};

// ---------------- near framing objects (world positions) ----------------
export type Fg = { kit: string; pos: V3; a: number; b: number; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { kit: "reeds", pos: H([-5.2, 0, 21]), a: 76, b: CUT2, s: 1.5 }, 
  { kit: "reeds", pos: H([-3.2, 0, 25]), a: 351, b: CUT5, s: 1.5 }, { kit: "fence", pos: R([0, 0, 5.5]), a: CUT11, b: 852, s: 1.2 },
];
