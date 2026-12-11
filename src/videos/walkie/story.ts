import type { LightName } from "../../engine/lights";
// Timeline of "The London Skyscraper That Melted a Car" (summer 2013: the concave, south-facing glass face of 20
// Fenchurch Street, the "Walkie-Talkie", focused sunlight on Eastcheap, melted a parked Jaguar's wing mirror and badge,
// warped its panels and scorched a barber's doormat; the developers paid the GBP 946 repair bill, the City closed the
// parking bays, the tower got a sunshade of fins and the nickname "Walkie-Scorchie"; the same architect's Vdara hotel in
// Las Vegas had already been scorching sunbathers): shots timed to the voice (voice/walkie/words.json, frames = s x 30),
// the car, beam, fins and cones posed per frame, and the camera grammar of the earlier shorts.
// World layout (metres, +z = south, toward the sun): the tower stands round x 0 with its concave south face at z ~ -22
// (bulging out to z ~ -8 at the top, y 150); Eastcheap runs along x at z 16..26 (pavements 12..16 and 26..30); the Jaguar
// is parked at the north kerb at CAR; shops line the south side (the barber at BARBER). Las Vegas is VX metres east.
export const FPS = 30;
export const TOTAL = 1930;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/walkie/words.json) ----------------
export const W = {
  a: 0, london: 1, skyscraper: 12, melted: 25, parked: 36, jaguar: 45, not: 64, with: 67, fire: 70, sunshine: 86,
  the: 106, tower: 107, is: 117, twenty: 120, fenchurch: 128, street: 139, nicknamed: 153, walkietalkie: 165,
  its: 188, architect: 191, rafael: 208, vinoly: 223, gave: 247, it: 251, curved: 254, face: 263, that: 273,
  bulges: 276, out: 286, toward: 290, top: 300, thousands: 312, of: 322, glass: 324, panes: 332, all: 352,
  facing: 357, south: 366, toward2: 375, sun: 384, in: 398, summer: 400, twenty2: 406, thirteen: 414, was: 434,
  nearly: 438, finished: 443, across: 461, street2: 471, driver: 488, parked2: 499, his: 506, jaguar2: 509,
  when: 528, he: 530, came: 532, back: 537, wing: 553, mirror: 561, had: 569, melted2: 572, badge: 589, too: 598,
  panels: 613, along: 621, one: 628, side: 632, were: 639, warped: 640, nearby: 657, doormat: 673, outside: 682,
  barber: 694, shop: 701, scorched: 711, spot: 733, on: 742, street3: 746, measured: 759, almost: 767, two: 777,
  hundred: 782, degrees: 788, fahrenheit: 797, so: 813, how: 817, does: 821, building: 826, cook: 834, car: 841,
  curve: 860, flat: 879, window: 884, bounces: 892, sunlight: 901, back2: 910, wide: 919, harmless: 929, sheet: 940,
  but: 951, curved2: 955, wall: 964, glass2: 973, acts: 989, like: 996, giant: 1001, concave: 1012, mirror2: 1023,
  gathers: 1039, light: 1049, from: 1055, every: 1060, pane: 1065, and: 1084, squeezes: 1087, into: 1102, hot: 1113,
  patch: 1119, street4: 1130, trick: 1148, burning: 1156, leaf: 1165, magnifying: 1178, glass3: 1195, only: 1216,
  magnifying2: 1223, glass4: 1240, skyscraper2: 1257, sun2: 1294, sat: 1300, at: 1310, just: 1313, right: 1320,
  angle: 1326, developers: 1341, apologized: 1353, paid: 1376, repair: 1382, bill: 1391, nine: 1408, hundred2: 1414,
  fortysix: 1421, pounds: 1436, city: 1457, closed: 1463, parking: 1476, spaces: 1484, beam: 1498, later: 1513,
  tower2: 1522, got: 1532, sunshade: 1537, metal: 1552, fins: 1558, londoners: 1576, new: 1592, nickname: 1596,
  walkiescorchie: 1617, strangest: 1649, part: 1662, wasnt: 1678, first: 1687, time: 1693, las: 1709, vegas: 1715,
  hotel: 1738, by: 1748, same: 1754, architect2: 1760, already: 1777, scorching: 1785, sunbathers: 1797, pool: 1819,
  staff: 1835, called: 1842, vdara: 1852, death: 1863, ray: 1871,
};

// ---------------- places ----------------
export const TOWER_H = 150;
/** the tower's south face (concave in plan, leaning out toward the top): z at height y and x (|x| <= half width) */
export const halfW = (y: number) => 17 + 9 * (clamp01(y / TOWER_H)) ** 1.4;
export const faceZ = (y: number, x: number) => { const u = clamp01(y / TOWER_H), w = halfW(y); return -22 + 14 * u ** 1.6 - 4.5 * (1 - (x / w) ** 2); };
export const NORTH_Z = (y: number) => -60 - 6 * clamp01(y / TOWER_H);
export const ROAD: [number, number] = [16, 26];
export const CAR: V3 = [0, 0, 17.4];
export const PATCH: V3 = [0.6, 0.03, 17.2];
export const BARBER: V3 = [16, 0, 30];
export const VX = 900;
export const VEGAS: V3 = [VX, 0, 0];
export const POOL: V3 = [VX, 0, 14];
export const CARD_AT: V3 = [0, 400, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];

// ---------------- the props ----------------
/** carX: the Jaguar's x offset while it parks; melt: wing mirror (0..1); badge (0..1); warp: side panels (0..1); mat: the
 *  doormat scorch (0..1); beam: the focused sunlight (0 none .. 1 full); spot: the hot patch's x shift (the sun moving);
 *  crane: the construction crane on top; fins: the sunshade (0..1, bottom to top); cones: the closed bays (0..1);
 *  vegas: the Vdara's beam on the pool deck (0..1) */
export type Poses = { carX: number; melt: number; badge: number; warp: number; mat: number; beam: number; spot: number; crane: boolean; fins: number; cones: number; vegas: number };
const P0: Poses = { carX: 0, melt: 0, badge: 0, warp: 0, mat: 0, beam: 0.55, spot: 0, crane: false, fins: 0, cones: 0, vegas: 0 };
const ramp = (f: number, a: number, len: number) => clamp01((f - a) / len);
export const posesAt = (id: number, f: number): Poses => {
  const p: Poses = { ...P0 };
  if (id === 1) { p.melt = 0.55 + 0.45 * smooth((f - W.melted + 4) / 26); p.beam = 0.9; }
  if (id >= 2 && id <= 7) p.beam = 0.35;
  if (id === 7) { p.crane = true; p.beam = 0.4; }
  if (id === 8) { p.carX = 26 * (1 - smooth((f - 461) / 40)); p.beam = 0.6; }
  if (id === 9) { p.melt = smooth((f - W.wing) / (W.melted2 - W.wing + 6)); p.beam = 0.75; }
  if (id === 10) { p.melt = 1; p.badge = smooth((f - W.badge + 2) / 12); p.warp = smooth((f - W.panels) / (W.warped - W.panels + 4)); p.beam = 0.75; }
  if (id >= 11) { p.melt = 1; p.badge = 1; p.warp = 1; }
  if (id === 11) { p.mat = smooth((f - W.doormat + 4) / 40); p.beam = 0.5; }
  if (id >= 12) p.mat = 1;
  if (id === 13 || id === 14) p.beam = 0.5;
  if (id === 17) p.beam = 0.15 + 0.85 * smooth((f - W.gathers) / (W.patch - W.gathers));
  if (id === 19) { p.beam = 1 - smooth((f - W.angle + 4) / 26); p.spot = 9 * smooth((f - W.sun2) / (W.angle - W.sun2 + 10)); }
  if (id === 21) { p.beam = 0; p.cones = ramp(f, W.closed - 4, W.spaces - W.closed + 8); }
  if (id === 22) { p.beam = 0; p.cones = 1; p.fins = smooth((f - W.sunshade + 4) / (W.fins - W.sunshade + 14)); }
  if (id === 23 || id === 24) { p.beam = 0; p.cones = id === 23 ? 1 : 0; p.fins = 1; }
  if (id === 25) p.vegas = 0.3 + 0.7 * smooth((f - W.scorching + 6) / 20);
  if (id === 26) p.vegas = 1;
  return p;
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "fire" | "skyline" | "architect" | "crane" | "panes" | "summer" | "park" | "mirror" | "panels" | "barber"
  | "hotcard" | "how" | "curve" | "flatcard" | "concavecard" | "focus" | "lenscard" | "angle" | "billcard" | "cones" | "fins"
  | "scorchie" | "strange" | "vegas" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; space?: boolean; grey?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 64, light: "day", crowd: "hook", sunAz: 160, sunEl: 40 },
  { id: 2, a: 64, b: 106, light: "day", crowd: "fire", sunAz: 20, sunEl: 40 },
  { id: 3, a: 106, b: 188, light: "day", crowd: "skyline", sunAz: 120, sunEl: 40 },
  { id: 4, a: 188, b: 247, light: "day", crowd: "architect", sunAz: 150, sunEl: 42 },
  { id: 5, a: 247, b: 312, light: "day", crowd: "crane", sunAz: 160, sunEl: 40 },
  { id: 6, a: 312, b: 398, light: "day", crowd: "panes", sunAz: 160, sunEl: 40 },
  { id: 7, a: 398, b: 461, light: "day", crowd: "summer", sunAz: 120, sunEl: 40 },
  { id: 8, a: 461, b: 528, light: "day", crowd: "park", sunAz: 140, sunEl: 40 },
  { id: 9, a: 528, b: 587, light: "day", crowd: "mirror", sunAz: 150, sunEl: 40 },
  { id: 10, a: 587, b: 657, light: "day", crowd: "panels", sunAz: 150, sunEl: 40 },
  { id: 11, a: 657, b: 729, light: "day", crowd: "barber", sunAz: 140, sunEl: 40 },
  { id: 12, a: 729, b: 813, light: "day", crowd: "hotcard" },
  { id: 13, a: 813, b: 856, light: "day", crowd: "how", sunAz: 150, sunEl: 40 },
  { id: 14, a: 856, b: 878, light: "day", crowd: "curve", sunAz: 160, sunEl: 40 },
  { id: 15, a: 878, b: 951, light: "day", crowd: "flatcard" },
  { id: 16, a: 951, b: 1037, light: "day", crowd: "concavecard" },
  { id: 17, a: 1037, b: 1143, light: "day", crowd: "focus", sunAz: 140, sunEl: 40 },
  { id: 18, a: 1143, b: 1281, light: "day", crowd: "lenscard" },
  { id: 19, a: 1281, b: 1340, light: "day", crowd: "angle", sunAz: 120, sunEl: 40 },
  { id: 20, a: 1340, b: 1455, light: "day", crowd: "billcard" },
  { id: 21, a: 1455, b: 1513, light: "day", crowd: "cones", sunAz: 140, sunEl: 40 },
  { id: 22, a: 1513, b: 1576, light: "day", crowd: "fins", sunAz: 160, sunEl: 40 },
  { id: 23, a: 1576, b: 1644, light: "day", crowd: "scorchie", sunAz: 140, sunEl: 40 },
  { id: 24, a: 1644, b: 1707, light: "day", crowd: "strange", sunAz: 150, sunEl: 40 },
  { id: 25, a: 1707, b: 1832, light: "golden", crowd: "vegas", sunAz: 150, sunEl: 18 },
  { id: 26, a: 1832, b: TOTAL, light: "golden", crowd: "ending", sunAz: 140, sunEl: 16 },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 10, 4: 10, 7: 12, 12: 10, 13: 10, 15: 10, 17: 10, 18: 10, 19: 10, 20: 10, 21: 10, 25: 16 };
export const FLASH_AT = 64;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the posed props ----------------
export type PropPose = { t: number; id: number; f: number } & Poses;
export const propPose = (id: number, f: number): PropPose => ({ t: f / FPS, id, f, ...posesAt(id, f) });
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
/** a slow crane between two positions */
const crane = (f0: number, p0: V3, p1: V3, look0: V3, look1: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur), L = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  return { pos: L(p0, p1), look: L(look0, look1), fov, roll };
};
/** a crane that is already moving at frame 0 of its shot (the hook: never a static first frame) */
const lift = (f0: number, f1: number, p0: V3, p1: V3, look0: V3, look1: V3, fov: number, roll = 0) => (f: number) => {
  const u = clamp01((f - f0) / (f1 - f0)), k = u * (2 - u) * 0.85 + 0.15 * u;
  const L = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  return { pos: L(p0, p1), look: L(look0, look1), fov, roll };
};
const Ca = (d: V3) => add3(CAR, d), Ve = (d: V3) => add3(VEGAS, d);
const CAMS: Record<number, Key[]> = {
  // 1 the hook: low by the Jaguar, the driver aghast at his drooping mirror, the glass tower blazing behind; already moving
  1: [{ f: 0, s: lift(0, 70, Ca([1.9, 0.75, 4.4]), Ca([1.7, 0.8, 3.8]), Ca([0.2, 2.6, -3]), Ca([0.2, 3.0, -3]), 56, 0.03) }],
  // 2 straight up the curved glass into the glare
  2: [{ f: 60, cut: true, s: cam(60, [6, 2, 6], [-2, 70, -18], 56, 0.04, 0.0022, 0.005) }],
  // 3 the City skyline, the tower bulging above the rest
  3: [{ f: 100, s: cam(100, [70, 40, 230], [0, 70, -30], 44, 0.02, 0.0016, 0.004) }],
  // 4 the architect at the tower's foot, pointing up at his building
  4: [{ f: 182, s: cam(182, [5.5, 1.5, 3.5], [1.5, 2.6, -6], 50, 0.03, 0.003, 0.006) }],
  // 5 a crane up the face: the curve, bulging out toward the top
  5: [{ f: 243, cut: true, s: crane(243, [85, 30, 45], [75, 105, 50], [0, 25, -18], [0, 115, -12], 50, 66, -0.02) }],
  // 6 close on the panes, glinting
  6: [{ f: 306, cut: true, s: cam(306, [9, 46, 6], [0, 50, -16], 46, -0.03, 0.0026, 0.005) }],
  // 7 summer 2013: the nearly finished tower, a crane on top
  7: [{ f: 392, s: cam(392, [-60, 30, 160], [0, 80, -30], 44, -0.02, 0.0016, 0.004) }],
  // 8 across the street: the Jaguar glides into its bay, the driver gets out and walks off
  8: [{ f: 455, s: cam(455, Ca([-7, 1.6, 10]), Ca([3, 1.0, 0]), 48, 0.02, 0.0022, 0.004) }],
  // 9 the driver comes back: close on the wing mirror drooping
  9: [{ f: 522, cut: true, s: cam(522, Ca([3.8, 1.3, -3.4]), Ca([1.2, 0.9, -1.0]), 46, -0.03, 0.003, 0.006) }],
  // 10 along the car's side: the badge, the warped panels
  10: [{ f: 581, cut: true, s: cam(581, Ca([5.2, 0.8, -1.8]), Ca([0, 0.6, -0.9]), 46, 0.03, 0.003, 0.006) }],
  // 11 the barber's doormat, smoking
  11: [{ f: 651, s: cam(651, add3(BARBER, [-3.4, 1.3, -5.0]), add3(BARBER, [0, 0.8, 0.2]), 48, 0.03, 0.0026, 0.005) }],
  12: [{ f: 723, s: SC(723) }],
  // 13 the driver looks up at the tower: how?
  13: [{ f: 807, s: cam(807, Ca([3.6, 1.1, 5.8]), Ca([2.4, 2.2, -2]), 48, 0.03, 0.0026, 0.005) }],
  // 14 that curve: a fast push on the concave face
  14: [{ f: 856, cut: true, s: cam(856, [30, 20, 175], [0, 75, -15], 50, 0, 0.004, 0.03) }],
  15: [{ f: 872, s: SC(872) }],
  16: [{ f: 945, s: SC(945) }],
  // 17 the payoff: every pane's light squeezed into one hot patch on the street, the car sitting in it
  17: [{ f: 1031, s: crane(1031, [30, 18, 29], [14, 6, 28.5], [0, 30, -10], [0, 2, 16], 52, 100, 0.02) }],
  18: [{ f: 1137, s: SC(1137) }],
  // 19 the sun slides on: the hot patch slips off the street and fades
  19: [{ f: 1275, s: cam(1275, [-10, 20, 29], [2, 1, 16], 50, -0.02, 0.0018, 0.004) }],
  20: [{ f: 1334, s: SC(1334) }],
  // 21 the City closes the parking bays in the beam: cones and barriers
  21: [{ f: 1449, s: cam(1449, Ca([3, 1.7, 6.5]), Ca([-1.5, 1.0, 1.4]), 46, 0.03, 0.0022, 0.005) }],
  // 22 the sunshade: metal fins along the face
  22: [{ f: 1507, s: crane(1507, [70, 40, 115], [55, 85, 125], [0, 55, -16], [0, 95, -12], 48, 70, -0.02) }],
  // 23 Londoners on the pavement, pointing and laughing: the Walkie-Scorchie
  23: [{ f: 1570, s: cam(1570, [2, 1.6, 27.5], [0, 6, 0], 50, 0.03, 0.0024, 0.005) }],
  // 24 the strangest part: close on the driver
  24: [{ f: 1638, s: cam(1638, Ca([4.2, 1.5, 5.6]), Ca([2.5, 1.5, 1.0]), 44, 0.03, 0.003, 0.006) }],
  // 25 Las Vegas: the curved hotel over its pool, a blazing patch on the deck
  25: [{ f: 1701, s: crane(1701, Ve([34, 30, 70]), Ve([26, 10, 50]), Ve([0, 30, -20]), Ve([0, 4, 10]), 50, 90, 0.02) }],
  // 26 the death ray: sunbathers leaping off their loungers
  26: [{ f: 1832, cut: true, s: cam(1832, Ve([5.5, 1.6, 22]), Ve([0.5, 1.4, 12]), 50, 0.03, 0.0022, 0.005) }],
};
const KICKS: [number, number][] = [[T(W.melted), 0.3], [T(W.curve), 0.35], [T(W.melted2), 0.3], [T(W.warped), 0.25], [T(W.scorched), 0.25],
  [T(W.hot), 0.35], [T(W.closed), 0.2], [T(W.walkiescorchie), 0.3], [T(W.first), 0.25], [T(W.death), 0.4]];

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
/** where the driver stands by his car (chest height) */
export const DRIVER: V3 = [CAR[0] + 2.6, 0, CAR[2] + 1.9];
const FOCUS_LEAD: V3 = [DRIVER[0], 1.2, DRIVER[2]];
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 3, focus: () => [CAR[0] + 0.85, 1.0, CAR[2] + 1.1] }, { f: 60, cInf: 0.6 }, { f: 100, cInf: 0.5 }, { f: 182, cInf: 4 }, { f: 243, cInf: 0.8 }, { f: 306, cInf: 1.5 },
  { f: 392, cInf: 0.5 }, { f: 455, cInf: 3 }, { f: 522, cInf: 6 }, { f: 581, cInf: 6 }, { f: 651, cInf: 5 }, { f: 723, cInf: 10 },
  { f: 807, cInf: 5, focus: () => FOCUS_LEAD }, { f: 856, cInf: 0.6 }, { f: 872, cInf: 10 }, { f: 1031, cInf: 1.5 }, { f: 1137, cInf: 10 },
  { f: 1275, cInf: 1.5 }, { f: 1334, cInf: 10 }, { f: 1449, cInf: 4 }, { f: 1507, cInf: 0.8 }, { f: 1570, cInf: 3, focus: () => [0, 1.3, 14] },
  { f: 1638, cInf: 6, focus: () => FOCUS_LEAD }, { f: 1701, cInf: 1 }, { f: 1832, cInf: 4 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};

/** near framing objects: none */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
/** per-shot fog (near, far) override: the wides see far */
export const FOG_SHOT: Record<number, [number, number]> = { 2: [200, 1400], 3: [200, 1400], 5: [200, 1400], 7: [200, 1400], 14: [200, 1400], 17: [120, 1100], 22: [200, 1400], 25: [150, 1200] };
void easeOut;
