// Timeline of "Concorde Ate Their Hats" (Concorde cruising at twice the speed of sound heats up, its fuselage grows by
// up to 30 cm, a gap opens in the cockpit beside the flight engineer's console and closes again as the plane cools; on
// some of the last supersonic flights the flight engineers tucked their caps into it and the caps were wedged in):
// shots timed to the voice words (voice/concorde/words.json, frames = s x 30), the plane posed per frame, the cockpit
// gap and the cap, and the camera grammar of the earlier shorts: smootherstep glides, every hold creeps in, big
// reframes are cuts, impacts are 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 1970;
export const D0 = 0; // the airport ground; the sky shots fly around the origin, far above the cloud deck
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/concorde/words.json) ----------------
export const W = {
  thirty: 0, grow: 73, middle: 88, flight: 99,
  concorde2: 115, jet: 136, passengers: 161, london: 184, paris: 198, newyork: 222, twice: 243, sound: 270,
  champagne: 285, tiny: 301, windows: 314, over: 338, thousand: 350, hour: 380,
  but: 394, fast: 413, side: 429, effect: 439,
  air: 459, way: 484, time: 496,
  squashes: 513, nose: 538, rubs: 554, skin: 572, whole: 598, plane: 605, heats: 615,
  nose2: 636, hotter: 652, boiling: 666, water: 678,
  so: 692, engineers: 699, painted: 715, white: 751, just: 770, cooler: 808,
  still: 827, grew: 835,
  luckily: 851, felt: 884, nothing: 891,
  unluckily: 906, cockpit: 934, gap: 959, opened: 970, engineer: 1003, desk: 1018,
  you: 1034, heat: 1043, stretch: 1065,
  jam: 1088, lid: 1108, budge: 1128, run: 1149, hot: 1161, water2: 1170,
  metal: 1184, grows: 1200, glass: 1240, suddenly: 1267, twists: 1282, off: 1299,
  now: 1312, plane2: 1329, sixty: 1339, long: 1360, tiny2: 1375, every: 1399, adds: 1425, gap2: 1442, see: 1457,
  when: 1470, slowed: 1487, cooled: 1510, shrank: 1539, normal: 1559,
  and: 1576, gap3: 1580, closed: 1588,
  so2: 1614, last: 1633, supersonic: 1643, engineers2: 1692, idea: 1717,
  they: 1736, tucked: 1738, caps: 1750, gap4: 1768,
  plane3: 1782, cooled2: 1792, closed2: 1814, stuck: 1847, wall: 1859,
  thirty2: 1874, longer: 1897, one: 1920, hat: 1925, richer: 1933,
};

// ---------------- places ----------------
/** the sky: the plane cruises at the origin (nose +x), the cloud deck far below; the clouds scroll past */
export const SKYP: V3 = [0, 0, 0];
export const DECK_Y = -90;
/** the airport apron: the plane parked nose +x on its tall gear, the terminal along +z */
export const AP: V3 = [8000, 0, 0];
export const PARK_Y = 4.6;
/** the interiors: the passenger cabin (aisle along z, the front at -z) and the cockpit (windscreen at -z) */
export const CAB: V3 = [-9000, 0, 300], CK: V3 = [-9000, 0, -300];
export const ROOMS: V3[] = [CAB, CK];
export const CARD_AT: V3 = [-9000, 600, 9000];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];
/** the cockpit: the flight engineer's console on the right wall (x = CK_X) ends at z = CON_Z1; the bulkhead panel
 *  behind it moves back by the gap when the fuselage stretches */
export const CK_X = 1.45, CON_Z1 = 1.0, GAP_MAX = 0.22;
/** the plane: length, fuselage radius */
export const LEN = 62, FR = 1.45;

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "board" | "streak" | "cabin" | "fast" | "air" | "squash" | "boil" | "paint" | "grew" | "felt" | "gapopen"
  | "stretch" | "jar" | "lid" | "ruler" | "shrink" | "gapclose" | "idea" | "tuck" | "stuck" | "end";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 113, light: "day", crowd: "hook" },
  { id: 2, a: 113, b: 240, light: "day", crowd: "board" },
  { id: 3, a: 240, b: 283, light: "day", crowd: "streak" },
  { id: 4, a: 283, b: 334, light: "day", crowd: "cabin", pool: 0.3 },
  { id: 5, a: 334, b: 455, light: "day", crowd: "fast" },
  { id: 6, a: 455, b: 511, light: "day", crowd: "air" },
  { id: 7, a: 511, b: 634, light: "day", crowd: "squash" },
  { id: 8, a: 634, b: 692, light: "day", crowd: "boil" },
  { id: 9, a: 692, b: 824, light: "day", crowd: "paint" },
  { id: 10, a: 824, b: 851, light: "day", crowd: "grew" },
  { id: 11, a: 851, b: 906, light: "day", crowd: "felt", pool: 0.3 },
  { id: 12, a: 906, b: 1034, light: "day", crowd: "gapopen", pool: 0.35 },
  { id: 13, a: 1034, b: 1083, light: "day", crowd: "stretch" },
  { id: 14, a: 1083, b: 1183, light: "day", crowd: "jar" },
  { id: 15, a: 1183, b: 1312, light: "day", crowd: "lid" },
  { id: 16, a: 1312, b: 1470, light: "day", crowd: "ruler" },
  { id: 17, a: 1470, b: 1576, light: "golden", crowd: "shrink" },
  { id: 18, a: 1576, b: 1614, light: "day", crowd: "gapclose", pool: 0.5 },
  { id: 19, a: 1614, b: 1736, light: "day", crowd: "idea", pool: 0.5 },
  { id: 20, a: 1736, b: 1780, light: "day", crowd: "tuck", pool: 0.5 },
  { id: 21, a: 1780, b: 1874, light: "day", crowd: "stuck", pool: 0.5 },
  { id: 22, a: 1874, b: 1916, light: "golden", crowd: "end" },
  { id: 23, a: 1916, b: TOTAL, light: "day", crowd: "end", pool: 0.5 },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 10, 4: 12, 5: 10, 8: 8, 9: 12, 10: 8, 11: 10, 12: 10, 13: 8, 14: 8, 15: 8, 16: 8, 17: 14, 18: 10, 22: 12 };
export const FLASH_AT = 113;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
/** which room a shot plays in (0 cabin, 1 cockpit), -1 outside */
export const roomOf = (id: number) => (id === 4 || id === 11 ? 0 : id === 12 || (id >= 18 && id <= 21) || id === 23 ? 1 : -1);
export const SKY_SHOTS = [1, 3, 5, 6, 7, 10, 17, 22];

// ---------------- the plane ----------------
/** where the plane is and how it looks: stretch 0..1 (shown x6 exaggerated), heat 0..1 (nose glow), paint 0..1 (white
 *  from the nose back; the rest bare metal), droop (nose down, rad), gear 0 up .. 1 down */
export type PlanePose = { show: boolean; pos: V3; yaw: number; pitch: number; roll: number; stretch: number; heat: number; paint: number; droop: number; gear: number; clouds: number };
export const planeAt = (id: number, f: number): PlanePose => {
  const t = f / FPS;
  const fly: PlanePose = { show: true, pos: [0, 0.25 * Math.sin(t * 0.9), 0], yaw: 0, pitch: 0.012 * Math.sin(t * 0.7), roll: 0.01 * Math.sin(t * 0.5), stretch: 1, heat: 0, paint: 1, droop: 0, gear: 0, clouds: t * 24 };
  const park: PlanePose = { show: true, pos: add3(AP, [0, PARK_Y, 0]), yaw: 0, pitch: 0, roll: 0, stretch: 0, heat: 0, paint: 1, droop: 0.2, gear: 1, clouds: 0 };
  switch (id) {
    case 1: return { ...fly, stretch: smooth((f - W.grow + 2) / 16) };
    case 2: return park;
    case 3: return { ...fly, stretch: 0.6, heat: 0.1, clouds: t * 60 };
    case 5: return { ...fly, stretch: 0.6, heat: 0.1 + 0.2 * smooth((f - W.effect) / 20), clouds: t * 60 };
    case 6: return { ...fly, stretch: 0.3, heat: 0.25 + 0.25 * smooth((f - W.air) / 60) };
    case 7: return { ...fly, stretch: 0.4 + 0.4 * smooth((f - W.heats) / 20), heat: 0.55 + 0.45 * smooth((f - W.whole) / 30) };
    case 9: return { ...park, paint: 0.04 + 0.96 * smooth((f - W.painted + 10) / 90) };
    case 10: return { ...fly, stretch: smooth((f - W.grew + 3) / 8), heat: 0.9 };
    case 17: return { ...fly, pitch: -0.05 + 0.006 * Math.sin(t), stretch: 1 - smooth((f - W.shrank + 2) / 14), heat: 0.9 - 0.85 * smooth((f - W.cooled) / 40), clouds: t * 14 };
    case 22: return { ...fly, stretch: 0, heat: 0, pitch: 0.02 };
    default: return { ...fly, show: SKY_SHOTS.includes(id) };
  }
};

// ---------------- the cockpit gap and the cap ----------------
/** the gap 0 shut .. 1 wide open */
export const gapAt = (id: number, f: number) => {
  if (id === 12) return smooth((f - W.gap + 4) / 40);
  if (id === 18) return 1 - smooth((f - W.closed + 6) / 16);
  if (id === 19 || id === 20) return 1;
  if (id === 21) return 1 - smooth((f - W.closed2 + 8) / 18);
  return 0;
};
/** the cap: on the engineer's head (0), travelling from his hand into the gap (0..1 as u), squeezed by the closing
 *  gap (squash 0..1) */
export type CapPose = { show: boolean; u: number; squash: number };
export const capAt = (id: number, f: number): CapPose => {
  if (id === 20) return { show: f >= W.tucked - 2, u: smooth((f - W.tucked + 2) / 14), squash: 0 };
  if (id === 21) return { show: true, u: 1, squash: 1 - gapAt(21, f) };
  if (id === 23) return { show: true, u: 1, squash: 1 };
  return { show: false, u: 0, squash: 0 };
};

// ---------------- the posed props ----------------
export type PropPose = { t: number; id: number; f: number; room: number; plane: PlanePose; gap: number; cap: CapPose; golden: boolean };
export const propPose = (id: number, f: number): PropPose =>
  ({ t: f / FPS, id, f, room: roomOf(id), plane: planeAt(id, f), gap: gapAt(id, f), cap: capAt(id, f), golden: SHOTS[id - 1].light === "golden" || id >= 18 });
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
const Rm = (o: V3) => (d: V3): V3 => add3(o, d);
const C = Rm(CAB), K = Rm(CK), A = Rm(AP);
/** a slow crane between two positions */
const crane = (f0: number, p0: V3, p1: V3, look: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur);
  return { pos: [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u] as V3, look, fov, roll };
};
/** a camera that flies with the plane (it bobs; the lens rides along so the plane holds steady in frame) */
const withPlane = (id: number, s: (f: number) => Shot) => (f: number): Shot => {
  const p = planeAt(id, f).pos, c = s(f);
  return { ...c, pos: add3(c.pos, [0, p[1] * 0.85, 0]), look: add3(c.look, [0, p[1], 0]) };
};
const G = Rm(SKYP);

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: Concorde above the clouds, from ahead and below its wing; cut closer as it grows
  1: [{ f: 0, s: withPlane(1, crane(0, G([95, -16, 70]), G([80, -12, 58]), G([0, 2, 0]), 40, 110, -0.03)) },
    { f: W.grow - 6, cut: true, s: withPlane(1, cam(W.grow - 6, G([58, -3, 44]), G([-2, 1, 0]), 42, 0.04, 0.002, 0.006)) }],
  // 2 the airport: passengers walk out to the steps at the nose; the plane parked with its nose drooped
  2: [{ f: 109, s: cam(109, A([27, 1.5, 12]), A([16.5, 3.4, 2]), 44, 0.02, 0.0015, 0.004) },
    { f: W.newyork - 6, cut: true, s: cam(W.newyork - 6, A([-30, 2.0, 40]), A([6, 6, 0]), 44, -0.03, 0.002, 0.005) }],
  // 3 twice the speed of sound: low behind the wing, the clouds racing back
  3: [{ f: 236, s: withPlane(3, cam(236, G([-46, -7, 26]), G([14, 0, 0]), 44, 0.06, 0.003, 0.008)) }],
  // 4 the cabin: champagne down the aisle; then the tiny window
  4: [{ f: 279, s: cam(279, C([0.2, 1.7, -5.0]), C([0, 0.6, 2.2]), 52, 0.02) },
    { f: W.tiny - 4, cut: true, s: cam(W.tiny - 4, C([0.45, 1.55, -0.5]), C([-1.2, 1.1, -1.2]), 50, -0.03, 0.003, 0.008) }],
  // 5 over two thousand km/h: a low pass from ahead; cut to the nose 3/4 for "a side effect"
  5: [{ f: 330, s: withPlane(5, crane(330, G([96, -9, 32]), G([62, -4, 20]), G([2, 1, 0]), 40, 64, -0.05)) },
    { f: W.but - 4, cut: true, s: withPlane(5, cam(W.but - 4, G([52, 3, 18]), G([18, 0.5, 0]), 38, 0.03, 0.002, 0.005)) }],
  // 6 the air can't get out of the way: close on the nose, air piling up ahead of it
  6: [{ f: 451, s: withPlane(6, cam(451, G([46, 1.2, 9]), G([31.5, 0.3, 0]), 40, -0.03, 0.003, 0.008)) }],
  // 7 it squashes against the nose and rubs along the skin (the lens slides back along the body); wide as it heats
  7: [{ f: 507, s: withPlane(7, crane(507, G([40, 2.6, 6.5]), G([14, 3.4, 8.5]), G([4, 0.4, 0]), 40, 80, 0.03)) },
    { f: W.whole - 4, cut: true, s: withPlane(7, cam(W.whole - 4, G([55, -8, 40]), G([0, 1, 0]), 40, -0.03, 0.002, 0.006)) }],
  8: [{ f: 630, s: SC(630) }],
  // 9 the paint: two painters on a lift rolling white over the bare metal (on the apron)
  9: [{ f: 688, s: cam(688, A([7, 5.4, 13]), A([-2.5, 5.0, 0.5]), 40, -0.02, 0.0016, 0.004) }],
  // 10 it still grew: from behind and below, the whole plane
  10: [{ f: 820, s: withPlane(10, cam(820, G([-72, -12, 26]), G([8, 0, 0]), 42, -0.04, 0.002, 0.006)) }],
  // 11 the passengers felt nothing (cabin, the aisle)
  11: [{ f: 847, s: cam(847, C([-0.2, 1.5, -4.4]), C([0.1, 1.0, 1.2]), 44, -0.02) }],
  // 12 unluckily, in the cockpit: the engineer at his console; cut square-on to the gap opening beside it
  12: [{ f: 902, s: cam(902, K([-1.1, 1.5, -0.45]), K([1.0, 1.0, 0.6]), 50, 0.02) },
    { f: W.gap - 6, cut: true, s: cam(W.gap - 6, K([-0.7, 1.25, 0.8]), K([1.45, 1.0, 1.1]), 44, -0.03, 0.003, 0.008) }],
  13: [{ f: 1030, s: SC(1030) }],
  14: [{ f: 1079, s: SC(1079) }],
  15: [{ f: 1179, s: SC(1179) }],
  16: [{ f: 1308, s: SC(1308) }],
  // 17 golden: slowing and cooling, it shrinks back (from ahead and below)
  17: [{ f: 1466, s: withPlane(17, crane(1466, G([84, -14, 58]), G([72, -9, 50]), G([0, 1, 0]), 40, 100, 0.03)) }],
  // 18 the gap closes again
  18: [{ f: 1572, s: cam(1572, K([-0.7, 1.25, 0.8]), K([1.45, 1.0, 1.1]), 44, 0.02, 0.003, 0.008) }],
  // 19 the last flights: the engineer at his console, an idea
  19: [{ f: 1610, s: cam(1610, K([-1.1, 1.5, -0.45]), K([0.9, 1.0, 0.5]), 50, -0.02) },
    { f: W.engineers2 - 6, cut: true, s: cam(W.engineers2 - 6, K([-1.0, 1.5, -1.3]), K([0.6, 1.12, 0.4]), 44, 0.03, 0.003, 0.008) }],
  // 20 he tucks his cap into the gap
  20: [{ f: 1732, s: cam(1732, K([-0.75, 1.4, -0.95]), K([1.1, 0.95, 0.8]), 46, -0.02, 0.003, 0.008) }],
  // 21 the plane cools, the gap closes on the cap (square-on); cut wide: he tugs, it's stuck
  21: [{ f: 1776, s: cam(1776, K([0.0, 1.15, 0.95]), K([1.45, 1.0, 1.1]), 40, 0.02, 0.003, 0.008) },
    { f: W.stuck - 4, cut: true, s: cam(W.stuck - 4, K([-0.9, 1.45, -1.2]), K([0.9, 0.95, 0.7]), 44, -0.03, 0.003, 0.008) }],
  // 22 golden, the end: Concorde into the sunset; cut to the cap in the wall
  22: [{ f: 1870, s: withPlane(22, crane(1870, G([75, 4, 30]), G([85, 7, 36]), G([2, 2, 0]), 40, 60, -0.02)) },
  ],
  // 23 the cap in the wall, 3/4 from the front: the brim, the badge and the dark slit
  23: [{ f: W.one - 4, s: cam(W.one - 4, K([0.55, 1.18, 0.45]), K([1.36, 1.02, 1.06]), 44, 0.03, 0.003, 0.008) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.grow), 0.2], [T(W.twice), 0.15], [T(W.squashes), 0.2], [T(W.heats), 0.25], [T(W.grew), 0.3],
  [T(W.gap), 0.2], [T(W.shrank), 0.15], [T(W.closed2), 0.25], [T(W.stuck), 0.3], [T(W.hat), 0.15]];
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
  { f: 0, cInf: 3 }, { f: W.grow - 6, cInf: 4 }, { f: 109, cInf: 4 }, { f: W.newyork - 6, cInf: 3 }, { f: 236, cInf: 4 },
  { f: 279, cInf: 8, focus: () => C([0.05, 1.2, -1.7]) }, { f: W.tiny - 4, cInf: 14 }, { f: 330, cInf: 3 }, { f: W.but - 4, cInf: 6 }, { f: 451, cInf: 8 },
  { f: 507, cInf: 8 }, { f: W.whole - 4, cInf: 3 }, { f: 630, cInf: 10 }, { f: 688, cInf: 5 }, { f: 820, cInf: 3 },
  { f: 847, cInf: 10 }, { f: 902, cInf: 10 }, { f: W.gap - 6, cInf: 14 }, { f: 1030, cInf: 10 }, { f: 1466, cInf: 3 },
  { f: 1572, cInf: 14 }, { f: 1610, cInf: 10 }, { f: W.engineers2 - 6, cInf: 12 }, { f: 1732, cInf: 14 }, { f: 1776, cInf: 16 },
  { f: W.stuck - 4, cInf: 10 }, { f: 1870, cInf: 3 }, { f: W.one - 4, cInf: 16 },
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
  { a: 1610, b: W.engineers2 - 6, kit: "seat", pos: K([-0.55, 0, -0.55]), s: 1.0, yaw: Math.PI },
  { a: 688, b: 824, kit: "cones", pos: A([12, 0, 20]), s: 1.0, yaw: 0.4 },
];
/** per-shot fog (near, far) override: the sky shots see far over the cloud deck */
export const FOG_SHOT: Record<number, [number, number]> = { 1: [300, 2600], 3: [300, 2600], 5: [300, 2600], 6: [300, 2600], 7: [300, 2600], 10: [300, 2600], 17: [300, 2400], 22: [300, 2400], 2: [120, 900], 9: [120, 900] };
