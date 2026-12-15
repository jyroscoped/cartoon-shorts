// Timeline of "Mom Took the Car" (Mannheim to Pforzheim, August 1888: Bertha Benz and her two sons take Karl's car for the
// first long drive; a hatpin, a garter, leather on the brakes, water at every stop, fuel from a pharmacy): shots timed to
// the voice words (voice/benz/words.json, frames = s x 30), the car and the props posed per frame in hero.ts.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 2000;
export const D0 = 0.2; // ground level of every set (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/benz/words.json) ----------------
export const W = {
  who: 0, road: 33, trip: 41, mom: 54, didnt: 72, tell: 79, husband: 88, taking: 114, car: 124,
  y1888: 142, germany: 174, karl: 198, benz: 208, built: 218, car2: 226, nobody: 242, wanted: 254, one: 266,
  bertha: 287, paid: 301, most: 313, done: 348, waiting: 355, dawn: 376, morning: 390, she: 408, two: 420, sons: 439, took: 448, car3: 456,
  going: 476, sixtysix: 484, miles: 502, cars: 526, only: 539, short: 552, tests: 560,
  first: 578, fuel: 590, pipe: 598, blocked: 614, poked: 638, clean: 647, hatpin: 662, wire: 684, insulating: 706, used: 736, garter: 746,
  hills: 765, steep: 782, boys: 806, out: 822, pushed: 831, down: 856, worse: 868, wooden: 889, brakes: 898, wearing: 911, out2: 922,
  shoemaker: 946, cover: 965, leather: 982, invented: 1003, brake: 1018, lining: 1028, allday: 1048, engine: 1073, thirsty: 1089,
  luckily: 1106, fill: 1126, water: 1139, every: 1155, stop: 1163, unluckily: 1178, boiling: 1203, water2: 1225, away: 1235,
  engine2: 1264, makes: 1275, more: 1288, heat: 1294, push: 1306, stays: 1336, inside: 1345, metal: 1368, swells: 1375, jams: 1395,
  engine3: 1424, jacket: 1443, water3: 1457, steam: 1482, carried: 1493, away2: 1511, same: 1531, sweat: 1555, run: 1571,
  wasnt: 1594, broken: 1602, sweating: 1624, dark: 1650, finally: 1665, made: 1680, sent: 1712, telegram: 1729,
  gave: 1758, list: 1774, things: 1784, fix: 1795, fuel2: 1817, bought: 1840, way: 1855, pharmacy: 1868, today: 1889, known: 1909, first3: 1922, gas: 1932, station: 1940, world: 1955,
};

// ---------------- places ----------------
export const YARD: V3 = [2500, D0, 0], ROAD: V3 = [2500, D0, 900], VILL: V3 = [2500, D0, -900];
export const SHOP: V3 = [-2500, D0, 0], HOME: V3 = [-2500, D0, 700];
export const ROOM_H = 3.6;
export const CARD_AT: V3 = [0, 250, 2500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 6.5];
/** height of the country road along x: flat, a steep hill up (30..75), a steep hill down (95..140), flat */
export const roadY = (x: number) => 9 * smooth((x - 30) / 45) - 9 * smooth((x - 95) / 45);
export const roadPitch = (x: number) => Math.atan((roadY(x + 0.6) - roadY(x - 0.6)) / 1.2);
/** the village row: [centre x, width, wall height, wall colour]; the shoemaker, a house, the pharmacy, the inn */
export type VHouse = { x: number; w: number; h: number; c: string; k: "shoe" | "house" | "pharm" | "inn" };
export const VHOUSES: VHouse[] = [
  { x: -17.5, w: 5.6, h: 5.0, c: "#e8d2a0", k: "house" }, { x: -11.4, w: 5.4, h: 5.6, c: "#f2e6cc", k: "house" }, { x: -5.4, w: 5.6, h: 5.2, c: "#f0d9a8", k: "shoe" }, { x: 0.6, w: 5.4, h: 5.8, c: "#f4ead4", k: "house" },
  { x: 6.8, w: 6.0, h: 5.4, c: "#cfe0cc", k: "pharm" }, { x: 13.2, w: 5.8, h: 5.8, c: "#f2d8b0", k: "inn" }, { x: 19.4, w: 5.6, h: 5.2, c: "#e4c8b0", k: "house" },
];
export const VZ = -5.2; // the house fronts
/** upper-floor and ground-floor window centres of a village house (local x, y) */
export const winsOf = (h: VHouse): [number, number, number, number][] => [
  [h.x - h.w * 0.27, h.h * 0.74, 0.85, 1.05], [h.x + h.w * 0.27, h.h * 0.74, 0.85, 1.05],
  ...(h.k === "house" || h.k === "inn" ? ([[h.x + h.w * 0.27, 1.55, 0.95, 1.15]] as [number, number, number, number][]) : ([[h.x + h.w * 0.2, 1.5, 2.2, 1.4]] as [number, number, number, number][])),
];

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "sneak" | "proud" | "nobody" | "paid" | "leave" | "wide" | "tests" | "pipe" | "poke" | "wire" | "push" | "down" | "cobbler" | "thirsty" | "fill" | "boil"
  | "heat" | "jam" | "jacket" | "sweat" | "sweating" | "arrive" | "telegram" | "list" | "shop" | "station";
/** pool: a lit room by day; storm: unused here (world.ts reads it) */
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; storm?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 46, light: "golden", crowd: "hook", sunAz: 128, sunEl: 22 },
  { id: 2, a: 46, b: 138, light: "golden", crowd: "sneak", sunAz: 128, sunEl: 24 },
  { id: 3, a: 138, b: 238, light: "day", crowd: "proud", sunAz: 125, sunEl: 42 },
  { id: 4, a: 238, b: 273, light: "day", crowd: "nobody", sunAz: 125, sunEl: 42 },
  { id: 5, a: 273, b: 366, light: "day", crowd: "paid", pool: 1 },
  { id: 6, a: 366, b: 470, light: "golden", crowd: "leave", sunAz: 128, sunEl: 24 },
  { id: 7, a: 470, b: 524, light: "day", crowd: "wide", sunAz: 120, sunEl: 40 },
  { id: 8, a: 524, b: 575, light: "day", crowd: "tests", sunAz: 125, sunEl: 42 },
  { id: 9, a: 575, b: 632, light: "day", crowd: "pipe", sunAz: 120, sunEl: 42 },
  { id: 10, a: 632, b: 677, light: "day", crowd: "poke", sunAz: 120, sunEl: 42 },
  { id: 11, a: 677, b: 760, light: "day", crowd: "wire", sunAz: 120, sunEl: 42 },
  { id: 12, a: 760, b: 845, light: "day", crowd: "push", sunAz: 120, sunEl: 42 },
  { id: 13, a: 845, b: 929, light: "day", crowd: "down", sunAz: 120, sunEl: 42 },
  { id: 14, a: 929, b: 1044, light: "day", crowd: "cobbler", sunAz: 130, sunEl: 44 },
  { id: 15, a: 1044, b: 1104, light: "day", crowd: "thirsty", sunAz: 120, sunEl: 42 },
  { id: 16, a: 1104, b: 1175, light: "day", crowd: "fill", sunAz: 130, sunEl: 44 },
  { id: 17, a: 1175, b: 1247, light: "day", crowd: "boil", sunAz: 130, sunEl: 44 },
  { id: 18, a: 1247, b: 1320, light: "day", crowd: "heat" },
  { id: 19, a: 1320, b: 1413, light: "day", crowd: "jam" },
  { id: 20, a: 1413, b: 1523, light: "day", crowd: "jacket" },
  { id: 21, a: 1523, b: 1582, light: "day", crowd: "sweat", sunAz: 120, sunEl: 42 },
  { id: 22, a: 1582, b: 1641, light: "day", crowd: "sweating", sunAz: 120, sunEl: 42 },
  { id: 23, a: 1641, b: 1708, light: "night", crowd: "arrive", sunAz: 120, sunEl: 45 },
  { id: 24, a: 1708, b: 1750, light: "lamp", crowd: "telegram" },
  { id: 25, a: 1750, b: 1811, light: "day", crowd: "list", pool: 1 },
  { id: 26, a: 1811, b: 1887, light: "day", crowd: "shop", pool: 1 },
  { id: 27, a: 1887, b: TOTAL, light: "golden", crowd: "station", sunAz: 130, sunEl: 26 },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 6: 10, 9: 8, 14: 8, 16: 8, 18: 8, 21: 8, 23: 10, 25: 8, 27: 10 };
export const FLASH_AT = 138;
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the posed props ----------------
export type PropPose = { t: number; id: number; f: number; crowd: Crowd };
export const propPose = (id: number, f: number): PropPose => ({ t: f / FPS, id, f, crowd: SHOTS[id - 1].crowd });
/** no aurora in this short (world.ts reads it for the sky shader) */
export const aurAt = (_id: number, _f: number) => 0;
const R = (o: V3) => (d: V3): V3 => add3(o, d);
export const Yd = R(YARD), Vl = R(VILL), Sh = R(SHOP), Hm = R(HOME);
/** a point on the country road: x along it, dy over the ground, z across */
export const Rd = (x: number, dy = 0, z = 0): V3 => [ROAD[0] + x, ROAD[1] + roadY(x) + dy, ROAD[2] + z];
/** where the car stands in each shot: ground point under its middle, its pitch, and how far its wheels have rolled */
export type CarPose = { p: V3; pitch: number; run: number; on: boolean };
const onRoad = (x: number): CarPose => ({ p: Rd(x, 0.045), pitch: roadPitch(x), run: x, on: true });
const onYard = (x: number, z = 0): CarPose => ({ p: Yd([x, 0, z]), pitch: 0, run: x, on: true });
const inVill = (x: number, z = 0): CarPose => ({ p: Vl([x, 0, z]), pitch: 0, run: x, on: true });
export const carAt = (crowd: Crowd, f: number): CarPose => {
  switch (crowd) {
    case "hook": return onRoad(-26 + 0.1 * f);
    case "sneak": return onYard(-0.6 + 0.01 * (f - 46), 0.9);
    case "proud": case "nobody": return onYard(0.1);
    case "leave": { const u = Math.max(0, (f - 438) / 30); return onYard(-0.5 + 3.4 * u * u, 0.9); }
    case "wide": return onRoad(2 + 0.11 * (f - 470));
    case "tests": return onYard(-2.6 + 2.6 * smooth((f - 520) / 34), 0.9);
    case "pipe": return onRoad(4 + 4 * easeOut((f - 571) / 36));
    case "poke": case "wire": return onRoad(8);
    case "push": return onRoad(44 + 0.035 * (f - 760));
    case "down": return onRoad(101 + 0.2 * (f - 845));
    case "cobbler": return inVill(-5.0, -0.6);
    case "thirsty": return onRoad(150 + 0.08 * (f - 1044));
    case "fill": case "boil": return inVill(0.2, 0.2);
    case "sweating": return onRoad(162 + 0.07 * (f - 1582));
    case "arrive": return inVill(7.5 + 5 * easeOut((f - 1636) / 52), 0.4);
    case "station": return inVill(7.4, 0.5);
    default: return { p: [0, -500, 0], pitch: 0, run: 0, on: false };
  }
};
/** the shaking of the running engine (m) */
export const bobAt = (crowd: Crowd, f: number) => {
  const k = { hook: 1, wide: 1, push: 0.8, down: 1.2, thirsty: 1.2, sweating: 1, arrive: 0.8, boil: 1.1, tests: 1 }[crowd as string] ?? (crowd === "leave" ? smooth((f - 428) / 6) : crowd === "pipe" ? 1.5 * (1 - smooth((f - 600) / 8)) : 0);
  return k * (0.014 * Math.sin(f * 2.2) + 0.01 * Math.sin(f * 0.9));
};
/** a point of the car in the world: x toward its front, y up, z toward the lens */
export const carPt = (crowd: Crowd, f: number, d: V3): V3 => {
  const c = carAt(crowd, f), k = Math.cos(c.pitch), s = Math.sin(c.pitch);
  return [c.p[0] + d[0] * k - d[1] * s, c.p[1] + bobAt(crowd, f) + d[0] * s + d[1] * k, c.p[2] + d[2]];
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
/** a slow crane between two positions and two targets */
const crane = (f0: number, p0: V3, p1: V3, l0: V3, l1: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur), k = Math.exp(-0.0014 * Math.max(0, f - f0)); // keeps creeping in after the move
  const look: V3 = [l0[0] + (l1[0] - l0[0]) * u, l0[1] + (l1[1] - l0[1]) * u, l0[2] + (l1[2] - l0[2]) * u];
  const pos: V3 = [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u];
  return dolly(pos, look, k, { fov, roll });
};
/** a camera that rides along with the car of a shot: lens and target as offsets from the car */
const ride = (cr: Crowd, f0: number, dp: V3, dl: V3, fov: number, roll = 0, rate = 0.0024, punch = 0.006) => (f: number) => {
  const p = carAt(cr, f).p;
  return dolly(add3(p, dp), add3(p, dl), pushK(f, f0, rate, punch), { fov, roll });
};
const CAMS: Record<number, Key[]> = {
  // 1 the car comes chugging at dawn; 2 past the sleeping husband
  1: [{ f: 0, s: ride("hook", 0, [1.3, 1.8, 7.0], [0.0, 1.15, 0], 48, -0.04, 0.003, 0.007) }],
  2: [{ f: 46, cut: true, s: cam(46, Yd([0.0, 1.9, 9.0]), Yd([-0.6, 1.6, 0]), 48, 0.03, 0.002, 0.005) }],
  // 3-4 a car nobody wants
  3: [{ f: 138, cut: true, s: cam(138, Yd([-0.6, 1.8, 8.4]), Yd([0.25, 1.5, 0]), 48, -0.03, 0.002, 0.005) }],
  4: [{ f: 238, cut: true, s: cam(238, Yd([1.7, 1.6, 5.2]), Yd([0.8, 1.25, 0]), 46, 0.05, 0.003, 0.008) }],
  // 5 she paid for it; 6 at dawn they take it
  5: [{ f: 273, cut: true, s: cam(273, Hm([0.5, 1.6, 2.7]), Hm([0.0, 1.35, -0.9]), 46, -0.03, 0.0024, 0.006) }],
  6: [{ f: 361, s: cam(361, Yd([-0.4, 1.8, 8.6]), Yd([-0.05, 1.5, 0]), 48, 0.03, 0.002, 0.005) }],
  // 7 sixty-six miles; 8 a short test
  7: [{ f: 470, cut: true, s: crane(470, Rd(0, 2.4, 12), Rd(5, 3.4, 14), Rd(3, 1.3, 0), [ROAD[0] + 7.6, ROAD[1] + 2.5, ROAD[2]], 50, 50, -0.02) }],
  8: [{ f: 524, cut: true, s: cam(524, Yd([0.8, 1.8, 8.4]), Yd([0.3, 1.35, 0.8]), 48, 0.04, 0.0024, 0.006) }],
  // 9-11 the fuel pipe and the wire
  9: [{ f: 571, s: ride("pipe", 571, [-0.3, 1.7, 6.9], [-0.15, 1.25, 0], 48, -0.03) }],
  10: [{ f: 632, cut: true, s: cam(632, Rd(8 - 0.95, 1.6, 6.9), Rd(8 - 1.12, 1.2, 0.4), 44, 0.04, 0.0026, 0.006) }],
  11: [{ f: 677, cut: true, s: cam(677, Rd(8 - 1.4, 1.55, 7.2), Rd(8 - 1.2, 1.2, 0.4), 44, -0.04, 0.002, 0.005) }],
  // 12 up the hill; 13 down the hill
  12: [{ f: 760, cut: true, s: ride("push", 760, [-0.6, 1.5, 8.8], [-0.75, 1.1, 0], 48, -0.06) }],
  13: [{ f: 845, cut: true, s: ride("down", 845, [0.6, 1.5, 8.4], [-0.35, 1.15, 0], 48, 0.06, 0.003, 0.008) }],
  // 14 the shoemaker; 15 thirsty; 16-17 the pump
  14: [{ f: 925, s: cam(925, Vl([-5.2, 1.8, 9.6]), Vl([-5.55, 1.4, -0.6]), 48, 0.03, 0.0022, 0.005) }],
  15: [{ f: 1044, cut: true, s: ride("thirsty", 1044, [-0.3, 1.7, 6.3], [-0.4, 1.4, 0], 46, -0.04) }],
  16: [{ f: 1100, s: cam(1100, Vl([0.0, 1.8, 7.8]), Vl([-0.5, 1.3, 0]), 48, 0.03) }],
  17: [{ f: 1175, cut: true, s: cam(1175, Vl([-1.9, 1.6, 5.2]), Vl([-1.25, 1.45, 0]), 46, -0.04, 0.0026, 0.006) }],
  18: [{ f: 1243, s: SC(1243) }], 19: [{ f: 1320, cut: true, s: SC(1320) }], 20: [{ f: 1413, cut: true, s: SC(1413) }],
  // 21 running; 22 not broken, sweating
  21: [{ f: 1519, s: (f: number) => { const x = 178 + 0.1 * (f - 1519); return dolly(Rd(x + 0.9, 1.25, 4.6), Rd(x + 0.1, 0.95, 0), pushK(f, 1519, 0.0024, 0.006), { fov: 46, roll: 0.04 }); } }],
  22: [{ f: 1582, cut: true, s: ride("sweating", 1582, [0.6, 1.7, 6.2], [-0.3, 1.35, 0], 48, -0.03, 0.0026, 0.006) }],
  // 23 after dark; 24 the telegram; 25 the list
  23: [{ f: 1636, s: cam(1636, Vl([12.0, 1.9, 8.6]), Vl([12.4, 2.0, 0]), 50, 0.02, 0.002, 0.005) }],
  24: [{ f: 1708, cut: true, s: cam(1708, Hm([-0.35, 1.6, 2.1]), Hm([0.05, 1.45, -0.9]), 46, 0.05, 0.003, 0.008) }],
  25: [{ f: 1746, s: cam(1746, Hm([0.25, 1.6, 3.8]), Hm([0.03, 1.2, -0.9]), 48, -0.03, 0.002, 0.005) }],
  // 26 the pharmacy; 27 the first gas station
  26: [{ f: 1811, cut: true, s: cam(1811, Sh([0.3, 1.6, 3.7]), Sh([-0.02, 1.3, -0.9]), 47, 0.03, 0.0024, 0.006) }],
  27: [{ f: 1882, s: crane(1882, Vl([7.0, 1.8, 9.0]), Vl([5.8, 2.8, 12.6]), Vl([6.8, 1.5, 0]), Vl([6.15, 2.1, 0]), 48, 80, 0.02) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.nobody), 0.2], [T(W.took), 0.3], [T(W.short), 0.25], [T(W.blocked), 0.4], [T(W.hatpin), 0.3], [T(W.garter), 0.25], [T(W.pushed), 0.3], [T(W.worse), 0.4],
  [T(W.leather), 0.25], [T(W.boiling), 0.3], [T(W.jams), 0.6], [T(W.telegram), 0.4], [T(W.list), 0.3], [T(W.gas), 0.3]];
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
  { f: 0, cInf: 8 }, { f: 46, cInf: 5 }, { f: 238, cInf: 11 }, { f: 273, cInf: 11 }, { f: 361, cInf: 5 }, { f: 470, cInf: 1 }, { f: 524, cInf: 6 }, { f: 571, cInf: 9 }, { f: 632, cInf: 13 }, { f: 760, cInf: 6 },
  { f: 845, cInf: 7 }, { f: 925, cInf: 7 }, { f: 1044, cInf: 11 }, { f: 1100, cInf: 7 }, { f: 1175, cInf: 11 }, { f: 1519, cInf: 10 }, { f: 1582, cInf: 9 }, { f: 1636, cInf: 4 }, { f: 1708, cInf: 11 }, { f: 1746, cInf: 2 }, { f: 1811, cInf: 8 }, { f: 1882, cInf: 4 },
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
  { a: 46, b: 138, kit: "pots", pos: [YARD[0] + 1.25, D0, YARD[2] + 4.2], s: 1, yaw: 0.2 },
  { a: 138, b: 238, kit: "pots", pos: [YARD[0] - 1.55, D0, YARD[2] + 4.3], s: 1, yaw: 0.6 },
  { a: 470, b: 524, kit: "flowers", pos: [ROAD[0] + 4.2, D0, ROAD[2] + 6.4], s: 1.5, yaw: 0.2 },
  { a: 470, b: 524, kit: "flowers", pos: [ROAD[0] + 7.6, D0, ROAD[2] + 7.0], s: 1.3, yaw: 1.2 },
  { a: 571, b: 632, kit: "flowers", pos: [ROAD[0] + 8.5, D0, ROAD[2] + 3.4], s: 1, yaw: 0.2 },
  { a: 1100, b: 1175, kit: "flowers", pos: [VILL[0] - 1.55, D0, VILL[2] + 4.0], s: 1, yaw: 0.2 },
  { a: 1582, b: 1641, kit: "flowers", pos: [ROAD[0] + 165.6, D0, ROAD[2] + 3.2], s: 1, yaw: 0.8 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 7: [40, 420], 9: [40, 420], 12: [40, 420], 13: [40, 420], 23: [20, 160] };
