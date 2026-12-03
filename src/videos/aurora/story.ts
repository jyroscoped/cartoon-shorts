// Timeline of "Powered by the Sky" (the Carrington Event, 1859): shots timed to the voice words (voice/aurora/words.json,
// frames = s x 30), the telegraph desks posed per frame (batteries plugged or pulled, the key and sounder clicking,
// the paper tape burning), the aurora's strength per shot, and the camera grammar of the earlier shorts: smootherstep
// glides 18-40 f, every hold creeps in, big reframes are cuts, impacts are 7-frame kicks.
import type { LightName } from "./lights";
export const FPS = 30;
export const TOTAL = 2040;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/aurora/words.json) ----------------
export const W = {
  two: 0, telegraph: 4, operators: 15, once: 27, unplugged: 35, their: 48, batteries: 51, kept: 74, chatting: 82, powered: 101,
  northern: 119, lights: 127, its: 143, september: 149, n1859: 164, england: 195, astronomer: 211, richard: 237, carrington: 247,
  sketching: 268, dark: 278, spots: 283, sun: 299, suddenly: 308, blinding: 326, white: 338, patches: 343, flare: 356, them: 373,
  five: 388, minutes: 395, gone: 413, next: 430, night: 435, sky: 446, goes: 454, wild: 460, northern2: 482, lights2: 490, glow: 496,
  red: 503, green: 514, as: 522, far: 525, south: 530, cuba: 541, rocky: 558, mountains: 567, gold: 587, miners: 596, wake: 605,
  start: 617, cooking: 624, breakfast: 632, they: 653, think: 656, morning: 664, then: 679, telegraphs: 684, crazy: 698, sparks: 719,
  fly: 728, operators2: 742, zapped: 759, at: 774, stations: 781, paper: 801, tape: 808, catches: 812, fire: 822, boston: 838,
  one: 854, operator: 861, idea: 881, he: 904, asks: 908, portland: 917, unplug: 928, battery: 941, portland2: 956, unplugs: 963,
  boston2: 986, unplugs2: 997, and5: 1017, messages: 1022, keep: 1035, coming: 1040, luckily: 1054, line: 1067, working: 1082,
  better: 1089, ever: 1097, unluckily: 1109, running: 1136, sky2: 1148, nobody: 1173, switch: 1186, off: 1204, you: 1218, sun2: 1232,
  flung: 1240, giant: 1249, magnetic: 1261, cloud: 1270, earth: 1283, shook: 1308, planets: 1316, field: 1339, shake: 1355, wire: 1397,
  electricity: 1418, starts: 1433, flow: 1442, its4: 1461, dynamo: 1471, bicycle: 1487, spin: 1510, magnet: 1517, wire2: 1542,
  lamp: 1562, lights3: 1569, up3: 1575, n18592: 1586, magnet2: 1624, whole: 1640, planet: 1645, wires: 1668, crossed: 1679,
  countries: 1693, today: 1712, scientists: 1726, watch: 1740, sun3: 1749, clock: 1762, so: 1782, power: 1786, companies: 1794,
  warned: 1806, before: 1818, storm: 1832, and11: 1848, those: 1850, operators3: 1862, boston3: 1876, portland3: 1890, they2: 1908,
  sent: 1913, messages2: 1918, solar: 1938, power2: 1948, ninetyfive: 1958, years: 1973, before2: 1978, first: 1994, practical: 1999,
  solar2: 2014, cell: 2024,
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "england" | "flare" | "sky" | "miners" | "sparks" | "fire" | "idea" | "unplug" | "luckily" | "unluckily"
  | "card1" | "card2" | "card3" | "card4" | "today" | "finale" | "solar";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 143, light: "lamp", crowd: "hook" },
  { id: 2, a: 143, b: 308, light: "day", crowd: "england" },
  { id: 3, a: 308, b: 428, light: "day", crowd: "flare" },
  { id: 4, a: 428, b: 555, light: "night", crowd: "sky" },
  { id: 5, a: 555, b: 679, light: "night", crowd: "miners" },
  { id: 6, a: 679, b: 774, light: "lamp", crowd: "sparks" },
  { id: 7, a: 774, b: 837, light: "lamp", crowd: "fire" },
  { id: 8, a: 837, b: 956, light: "lamp", crowd: "idea" },
  { id: 9, a: 956, b: 1054, light: "lamp", crowd: "unplug" },
  { id: 10, a: 1054, b: 1109, light: "lamp", crowd: "luckily" },
  { id: 11, a: 1109, b: 1218, light: "night", crowd: "unluckily" },
  { id: 12, a: 1218, b: 1355, light: "day", crowd: "card1" },
  { id: 13, a: 1355, b: 1461, light: "day", crowd: "card2" },
  { id: 14, a: 1461, b: 1583, light: "day", crowd: "card3" },
  { id: 15, a: 1583, b: 1712, light: "day", crowd: "card4" },
  { id: 16, a: 1712, b: 1848, light: "day", crowd: "today" },
  { id: 17, a: 1848, b: 1958, light: "lamp", crowd: "finale" },
  { id: 18, a: 1958, b: TOTAL, light: "day", crowd: "solar" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 4: 10, 5: 8, 6: 8, 12: 8, 13: 8, 14: 8, 15: 8, 16: 10, 17: 10, 18: 8 };
export const FLASH_AT = 143;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- places ----------------
/** Boston: the telegraph office (its room centred here, the street to +z), the town round it, the pole line along x */
export const BOS: V3 = [0, D0, 0];
/** Portland: the same kind of office far to the north (-z), its own little street */
export const POR: V3 = [0, D0, -700];
export const POLE_Z = 3.6, POLE_DX = 14, POLE_H = 7;
export const ENG: V3 = [-900, D0, 300];        // Carrington's garden, England (day)
export const CAMP: V3 = [-900, D0, -900];      // the miners' camp, Rocky Mountains (night)
export const ROOM: V3 = [900, D0, 900];        // a space-weather room today (day)
export const PYL: V3 = [900, D0, -900];        // power lines today (day)
export const CARD_AT: V3 = [0, 150, 1500];     // the diagrams
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];
/** office room (local): window wall at z 2.4, desk z 0.2..0.9 top 0.78, operator behind the desk at z 1.4 */
export const DESK_Y = 0.78;
export const KEY: V3 = [-0.3, DESK_Y, 0.45], SOUNDER: V3 = [0.15, DESK_Y, 0.6], REGISTER: V3 = [0.55, DESK_Y, 0.5], BATTERY: V3 = [-0.8, DESK_Y, 0.55];
export const OP_AT: V3 = [0.05, 0, 1.4];
/** Carrington's garden (local): telescope at the origin, the projection board on its easel, Carrington beside it */
export const BOARD: V3 = [0.95, 1.25, 0.55];    // board centre (faces +z, a 0.9 m disc of the Sun's image on it)
export const CARR_AT: V3 = [-0.55, 0, 0.9];
export const FIRE: V3 = [0, 0, 0];             // the campfire (CAMP local)

// ---------------- the desks' state ----------------
export type PropPose = {
  plugB: number; plugP: number;      // 1 = battery wire on its terminal, 0 = pulled off
  tapB: number; tapP: number;        // key lever down 0..1
  clickB: number; clickP: number;    // sounder arm down 0..1
  burn: number;                      // the register's paper tape burning 0..1
  tape: number;                      // paper tape fed (m)
  glass: boolean;                    // the office window glows from outside (street shots)
  spin: number;                      // the space-weather room's screens (time)
};
const morse = (f: number, seed: number) => { // dots and dashes: a deterministic on/off pattern
  const x = Math.floor(f / 3), h = Math.sin(x * 12.9898 + seed * 78.233) * 43758.5453;
  return h - Math.floor(h) > 0.5 ? 1 : 0;
};
export const propPose = (id: number, f: number): PropPose => {
  const base: PropPose = { plugB: 1, plugP: 1, tapB: 0, tapP: 0, clickB: 0, clickP: 0, burn: 0, tape: f * 0.004, glass: false, spin: f / FPS };
  switch (id) {
    case 1: return { ...base, plugB: f < W.unplugged ? 1 : 0, tapB: f > W.kept - 4 ? morse(f, 1) : 0, clickB: f > W.chatting ? morse(f + 2, 2) : 0 };
    case 6: return { ...base, clickB: f > W.crazy - 4 ? morse(f, 3) : 0 };
    case 7: return { ...base, burn: clamp01((f - (W.catches - 2)) / 30) };
    case 8: return { ...base, tapB: f > W.asks - 2 ? morse(f, 4) : 0, burn: 0 };
    case 9: return { ...base, plugP: f < W.unplugs ? 1 : 0, plugB: f < W.unplugs2 ? 1 : 0, tapP: f > W.messages - 4 ? morse(f, 5) : 0, clickB: f > W.messages - 4 ? morse(f + 1, 5) : 0 };
    case 10: return { ...base, plugB: 0, tapB: morse(f, 6), clickB: morse(f + 5, 7) };
    case 11: return { ...base, plugB: 0, glass: true };
    case 4: return { ...base, glass: true };
    case 17: return { ...base, plugB: 0, plugP: 0, tapB: morse(f, 8), clickB: morse(f + 3, 9), tapP: morse(f + 7, 10), clickP: morse(f + 1, 11) };
    default: return base;
  }
};

/** aurora strength per shot (0 = none, ~1 = bright curtains) */
export const aurAt = (id: number, f: number) => {
  switch (id) {
    case 1: return 0.55 + 0.45 * smooth((f - (W.northern - 6)) / 20);
    case 4: return 0.35 + 0.75 * smooth((f - (W.wild - 8)) / 22) + 0.2 * smooth((f - W.red) / 20);
    case 5: return 1.15;
    case 6: case 7: case 9: case 10: return 0.95;
    case 8: return 1.0;
    case 11: return 1.3;
    case 17: return 1.05;
    default: return 0;
  }
};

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
const run = (keys: Key[], f: number) => {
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
const B = (d: V3): V3 => add3(BOS, d);
const P = (d: V3): V3 => add3(POR, d);
const E = (d: V3): V3 => add3(ENG, d);
const C = (d: V3): V3 => add3(CAMP, d);
const R = (d: V3): V3 => add3(ROOM, d);
const Y = (d: V3): V3 => add3(PYL, d);

// 1: hook: inside the Boston office at night, the operator at his desk, the aurora through the window behind him
const S1a = (f: number) => dolly(B([1.0, 1.5, -2.5]), B([-0.15, 1.15, 1.2]), pushK(f, 0, 0.0024, 0.006), { fov: 44, roll: -0.03 });
// 2: England, a garden: Carrington at his telescope, the Sun's image on a board; glides in to him sketching
const S2a = (f: number) => dolly(E([4.2, 2.1, 7.4]), E([0.3, 1.1, 0.4]), pushK(f, 139, 0.002), { fov: 44 });
const S2b = (f: number) => dolly(E([1.4, 1.6, 4.0]), E([0.35, 1.3, 0.6]), pushK(f, W.sketching - 8, 0.002), { fov: 44, roll: 0.02 });
// 3: the board: the spots, two white patches flare up; cut to his face; back to the board as they fade
const S3a = (f: number) => dolly(add3(E(BOARD), [0.05, 0.02, 2.3]), E(BOARD), pushK(f, 304, 0.0022, 0.007), { fov: 40 });
const S3b = (f: number) => dolly(E([-0.05, 1.7, 3.0]), E([-0.5, 1.6, 0.9]), pushK(f, W.flare - 3, 0.003, 0.007), { fov: 40, roll: -0.04 });
const S3c = (f: number) => dolly(add3(E(BOARD), [-0.08, 0.0, 2.1]), E(BOARD), pushK(f, W.five - 3, 0.002), { fov: 40 });
// 4: the next night: the street, townsfolk under the aurora; cut to the globe card ("as far south as Cuba")
const S4a = (f: number) => dolly(B([-5.5, 1.1, 16.5]), B([1.5, 4.2, 4.5]), pushK(f, 424, 0.0016), { fov: 54, roll: 0.03 });
const SC = (f0: number) => (f: number) => dolly(CARD_CAM, CARD_AT, pushK(f, f0, 0.0016), { fov: 40 });
// 5: the Rockies: a miners' camp, the campfire, the sky ablaze
const S5a = (f: number) => dolly(C([3.6, 1.2, 7.8]), C([-0.4, 1.8, 0]), pushK(f, 551, 0.0018, 0.004), { fov: 50, roll: -0.03 });
// 6: the office again: the sounder spits sparks, the operator gets zapped
const S6a = (f: number) => dolly(B([-1.6, 1.45, -1.9]), B([0.1, 1.1, 1.0]), pushK(f, 675, 0.0022, 0.006), { fov: 46, roll: 0.03 });
// 7: the register: the paper tape catches fire
const S7a = (f: number) => dolly(add3(B(REGISTER), [0.3, 0.5, -1.05]), add3(B(REGISTER), [-0.03, 0.04, -0.2]), pushK(f, 770, 0.003, 0.007), { fov: 44, roll: -0.04 });
// 8: the Boston operator has an idea; cut out to the wire running north to Portland
const S8a = (f: number) => dolly(B([0.3, 1.45, -1.6]), B([0.05, 1.3, 1.4]), pushK(f, 833, 0.0024, 0.005), { fov: 44 });
const S8b = (f: number) => dolly(B([96, 1.4, 9.5]), B([150, POLE_H - 0.8, POLE_Z]), pushK(f, W.portland - 2, 0.002), { fov: 48, roll: -0.05 });
// 9: Portland unplugs; Boston unplugs; the key and the sounder keep clicking on their own
const S9a = (f: number) => dolly(P([0.9, 1.45, -1.8]), P([-0.3, 1.1, 1.2]), pushK(f, 952, 0.0026, 0.005), { fov: 44, roll: -0.03 });
const S9b = (f: number) => dolly(B([-0.9, 1.45, -1.7]), B([-0.15, 1.1, 1.2]), pushK(f, W.boston2 - 2, 0.0026, 0.005), { fov: 44, roll: 0.03 });
const S9c = (f: number) => dolly(B([0.05, 1.25, -0.55]), B([-0.05, 0.85, 0.55]), pushK(f, W.messages - 3, 0.003), { fov: 48 });
// 10: luckily: the line works better than ever
const S10a = (f: number) => dolly(B([-0.6, 1.55, -2.2]), B([0.0, 1.25, 1.3]), pushK(f, 1050, 0.0028, 0.006), { fov: 44 });
// 11: unluckily: the office from the street under a huge aurora; the operator outside, looking up
const S11a = (f: number) => dolly(B([6.5, 1.0, 15.5]), B([0.5, 4.5, 2.6]), pushK(f, 1105, 0.0016), { fov: 54, roll: -0.03 });
const S11b = (f: number) => dolly(B([4.4, 1.2, 9.6]), B([1.9, 2.6, 3.6]), pushK(f, W.nobody - 2, 0.0024, 0.005), { fov: 50, roll: 0.04 });
// 16: today: a space-weather room; cut to power lines and a lineman getting the warning
const S16a = (f: number) => dolly(R([2.4, 2.3, 5.2]), R([-0.4, 1.5, -2.0]), pushK(f, 1708, 0.0018), { fov: 46 });
const S16b = (f: number) => dolly(Y([3.2, 1.3, 7.2]), Y([-1.0, 3.2, 0]), pushK(f, W.so - 2, 0.0018, 0.004), { fov: 50, roll: 0.03 });
// 17: the two operators chatting on sky power
const S17a = (f: number) => dolly(B([0.7, 1.45, -1.9]), B([0.0, 1.2, 1.3]), pushK(f, 1844, 0.0026), { fov: 44 });
const S17b = (f: number) => dolly(P([-0.6, 1.45, -1.9]), P([0.0, 1.2, 1.3]), pushK(f, W.portland3 - 2, 0.0028, 0.005), { fov: 44, roll: 0.03 });
const S17c = (f: number) => dolly(B([-0.3, 1.5, -2.3]), B([0.0, 1.2, 1.3]), pushK(f, W.they2 - 3, 0.0026), { fov: 44, roll: -0.02 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 139, s: S2a }, { f: W.sketching - 8, dur: 36, s: S2b }],
  3: [{ f: 304, s: S3a }, { f: W.flare - 3, cut: true, s: S3b }, { f: W.five - 3, cut: true, s: S3c }],
  4: [{ f: 424, s: S4a }, { f: W.as - 2, cut: true, s: SC(W.as - 2) }],
  5: [{ f: 551, s: S5a }],
  6: [{ f: 675, s: S6a }],
  7: [{ f: 770, s: S7a }],
  8: [{ f: 833, s: S8a }, { f: W.portland - 2, cut: true, s: S8b }],
  9: [{ f: 952, s: S9a }, { f: W.boston2 - 2, cut: true, s: S9b }, { f: W.messages - 3, cut: true, s: S9c }],
  10: [{ f: 1050, s: S10a }],
  11: [{ f: 1105, s: S11a }, { f: W.nobody - 2, cut: true, s: S11b }],
  12: [{ f: 1214, s: SC(1214) }],
  13: [{ f: 1351, s: SC(1351) }],
  14: [{ f: 1457, s: SC(1457) }],
  15: [{ f: 1579, s: SC(1579) }],
  16: [{ f: 1708, s: S16a }, { f: W.so - 2, cut: true, s: S16b }],
  17: [{ f: 1844, s: S17a }, { f: W.portland3 - 2, cut: true, s: S17b }, { f: W.they2 - 3, cut: true, s: S17c }],
  18: [{ f: 1954, s: SC(1954) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.sparks), 0.35], [T(W.zapped), 0.6], [T(W.fire), 0.25]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const Ln = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * Ln * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 9 },      // hook: the operator sharp, the window soft
  { f: 139, cInf: 4 },    // garden wide
  { f: W.sketching - 8, dur: 30, cInf: 10 },
  { f: 304, cInf: 12 },   // board CU
  { f: W.flare - 3, cInf: 13 },
  { f: W.five - 3, cInf: 12 },
  { f: 424, cInf: 0 },    // street under the aurora
  { f: W.as - 2, cInf: 10 },
  { f: 551, cInf: 3 },    // camp
  { f: 675, cInf: 10 },   // office
  { f: 770, cInf: 15 },   // register CU
  { f: 833, cInf: 10 },
  { f: W.portland - 2, cInf: 0 },
  { f: 952, cInf: 10 },
  { f: W.messages - 3, cInf: 14 },
  { f: 1050, cInf: 10 },
  { f: 1105, cInf: 0 },   // street wide
  { f: W.nobody - 2, cInf: 8 },
  { f: 1214, cInf: 10 },  // cards
  { f: 1708, cInf: 8 },   // today
  { f: W.so - 2, cInf: 5 },
  { f: 1844, cInf: 10 },
  { f: 1954, cInf: 10 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};

/** near framing objects (Kenney GLB name, base pos, height, yaw), visible while a <= f < b within one shot */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { a: 139, b: W.sketching - 8, kit: "flower_redA", pos: add3(ENG, [3.2, 0, 5.6]), s: 0.6 },
  { a: 551, b: 679, kit: "tree_cone", pos: add3(CAMP, [4.6, 0, 5.2]), s: 4.5 },
];
/** per-shot fog (near, far) override */
export const FOG_SHOT: Record<number, [number, number]> = { 4: [40, 320], 5: [60, 700], 8: [60, 500], 11: [40, 320], 16: [40, 500] };
