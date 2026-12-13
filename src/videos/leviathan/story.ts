// Timeline of "The Ship That Refused to Launch" (1857-58: Brunel's Great Eastern, the biggest ship in the world, built
// beside the Thames to slide in sideways; on launch day she moves a few feet and sticks; winches fail, hydraulic rams
// burst; weeks pass; stronger rams from Birmingham; every stop makes the next start harder (static friction: the fridge
// on the kitchen floor); on the last day of January a high tide floats her; years later she lays the Atlantic telegraph
// cable): shots timed to the voice words (voice/leviathan/words.json, frames = s x 30), the ship posed per frame, and
// the camera grammar of the earlier shorts: smootherstep glides, every hold creeps in, big reframes are cuts, impacts
// are 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 1890;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/leviathan/words.json) ----------------
export const W = {
  biggest: 2, ship: 9, world: 17, once: 34, refused: 39, wet: 55, three: 69, whole: 76, months: 82,
  y1857: 101, isambard: 138, brunel: 161, built: 170, great: 178, eastern: 187, beside: 199, river: 209, thames: 215, london: 229,
  she: 244, long: 262, two: 271, football: 276, fields: 284, heavier: 311, anything: 324, floated0: 349,
  river2: 367, narrow: 382, slide: 392, nose: 410, first: 417,
  so: 433, brunel2: 435, sideways: 451, slide2: 480, giant: 500, rolling: 513, sofa: 526,
  launch: 542, day: 550, crowds: 555, packed: 568, riverbank: 578,
  chains: 598, go: 616, ship2: 634, moved: 640, few: 648, feet: 654,
  then: 666, stopped: 673, would: 693, not: 696, move: 701, again: 706,
  brunel3: 721, winches: 736, didnt: 758, budge: 764,
  he: 780, hydraulic: 791, rams: 806, giant2: 818, pushing: 829, pistons: 836, they: 856, burst: 859,
  week: 877, after: 881, week2: 885, sat: 901, going: 911, nowhere: 917,
  luckily: 934, young: 948, birmingham: 955, firm: 964, stronger: 976, rams2: 987,
  unluckily: 1006, every: 1022, stopped2: 1043, harder: 1069, start: 1079, again2: 1086,
  you: 1100, resting: 1115, object: 1126, grips: 1137, ground: 1146, harder2: 1154, moving: 1168,
  try: 1186, shoving: 1191, heavy: 1200, fridge: 1207, across: 1216, kitchen: 1227,
  first2: 1242, push: 1248, hardest: 1260, once2: 1281, slides: 1290, keeps: 1307, sliding: 1313, easily: 1327,
  every2: 1347, stop: 1352, winning: 1366, push2: 1382, again3: 1400,
  last: 1415, january: 1443, high: 1469, tide: 1476, lifting: 1486, floated: 1508,
  almost: 1525, three2: 1534, months2: 1539, late: 1546,
  years: 1558, only: 1585, big: 1599, special: 1618, job: 1628,
  carried: 1647, telegraph: 1656, cable: 1669, across2: 1683, atlantic: 1694, laid: 1720, seabed: 1732,
  ship3: 1755, wouldnt: 1763, leave: 1772, riverbank2: 1781, ended: 1794, tying: 1807, two2: 1815, continents: 1819, together: 1832,
};

// ---------------- places ----------------
/** the Thames at Millwall round RIVER: water along x, |rel z| < RIVER_W / 2; the shipyard on the far bank (rel z < -HW),
 *  the public quay on the near bank (rel z > +HW) */
export const RIVER: V3 = [700, D0, 700];
export const RIVER_W = 96, WATER_Y = 0.05;
export const HW = RIVER_W / 2;
/** open sea round SEA (the Atlantic: the camera always looks toward +z, away from the old cliffs at CLIFF_Z) */
export const SEA: V3 = [-700, D0, 1400];
export const CLIFF_Z = -330, BEACH_Z = -312;
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];
/** unused interiors kept for the engine's shared sets helpers */
export const ROOM: V3 = [-900, D0, -700];

// ---------------- the ship ----------------
/** the Great Eastern: bow toward local -x, waterline y 0 when afloat, keel at -GD, deck at +GF */
export const GL = 190, GB = 25, GD = 9, GF = 10, FUN_X = [-56, -34, -6, 16, 38], FUN_H = 14, PADDLE_X = -20, PADDLE_R = 8.5;
export type ShipPose = { at: V3; yaw: number; pitch: number; roll: number; sea?: boolean } | null;
/** ram state: ext = how far the pistons reach (m), broken = the first ram split, strong = the Birmingham rams */
export type Poses = { ship: ShipPose; slide: number; drum: number; chainSlack: number; capstan: number; rams: { on: boolean; broken: number; strong: boolean; push: number }; barge: boolean; cable: number };

/** the ship on the ways: centre rel z Z0 (10 m back from the bank), sliding sideways toward +z by `s` metres */
export const Z0 = -HW - GB / 2 - 10, SLIDE_END = 43;
/** the ram line: their thrust blocks stand at rel z RAM_Z, the pistons reach to the hull's landward side */
export const RAM_Z = Z0 - GB / 2 - 5, RAM_X = [-60, -40, 20, 50];
export const DRUM: V3 = [12, 0, Z0 - GB / 2 - 15];
export const BARGE: V3 = [0, 0, -18];
/** slide by frame: a few feet at "moved", an inch more at "stopped" (shot 13), a little at night, then all the way */
export const slideAt = (f: number) => {
  let s = 1.2 * smooth((f - W.moved) / 26);
  s += 0.7 * smooth((f - W.every) / 20);
  s += 0.5 * smooth((f - W.winning) / 14);
  s += (SLIDE_END - 2.4) * smooth((f - 1420) / 88);
  return s;
};
/** the ship on the ways or afloat in the river */
export const yardShip = (f: number): NonNullable<ShipPose> => {
  const s = slideAt(f), t = f / FPS;
  const onWays = D0 + 0.6 + GD - 0.1 * s, afloat = D0 + WATER_Y;
  const k = smooth((f - W.lifting + 6) / 30);
  const y = onWays + (afloat - onWays) * k;
  const bob = k * 0.15 * Math.sin(t * 1.1);
  return { at: [RIVER[0], y + bob, RIVER[2] + Z0 + s], yaw: 0, pitch: 0, roll: (f >= W.floated - 4 ? 0.012 * Math.sin((f - W.floated) * 0.25) * Math.exp(-(f - W.floated) / 40) : 0) + k * 0.003 * Math.sin(t * 0.8) };
};
/** at sea (shots 18-21): steaming along -x */
export const seaShip = (f: number): NonNullable<ShipPose> => {
  const t = f / FPS;
  return { at: [SEA[0] + 120 - 0.25 * (f - 1554), D0 + WATER_Y, SEA[2]], yaw: 0, pitch: 0.003 * Math.sin(t * 0.7), roll: 0.006 * Math.sin(t * 0.9), sea: true };
};
const NOP: Poses = { ship: null, slide: 0, drum: 0, chainSlack: 0, capstan: 0, rams: { on: false, broken: 0, strong: false, push: 0 }, barge: false, cable: 0 };
export const posesAt = (id: number, f: number): Poses => {
  const t = f / FPS;
  if (id >= 18) return { ...NOP, ship: seaShip(f), cable: 1 };
  const yard = { ...NOP, ship: yardShip(f), slide: slideAt(f) };
  const strong = id >= 12;
  const rams = { on: id >= 10 && id <= 16, broken: id === 10 && f >= W.burst - 1 ? 1 : 0, strong, push: 0 };
  // pistons press in: a slow press in shot 10 up to the burst, a shove in 13, pumping at night in 16
  if (id === 10) rams.push = smooth((f - W.hydraulic) / 50);
  if (id === 13) rams.push = 1;
  if (id === 16) rams.push = 1;
  return { ...yard, rams, drum: id === 7 && f >= W.go ? (f - W.go) * 0.25 : 0, chainSlack: f >= W.go ? 1 : 0, capstan: id === 9 ? Math.min(t - T(716), T(W.didnt) - T(716)) * 0.55 : 0, barge: id === 9 };
};
/** a point in a ship's frame (x toward the stern, y up from the waterline, z to starboard = toward the river) */
export const shipPt = (s: NonNullable<ShipPose>, d: V3): V3 => {
  const c = Math.cos(s.yaw), sn = Math.sin(s.yaw);
  return [s.at[0] + d[0] * c + d[2] * sn, s.at[1] + d[1], s.at[2] - d[0] * sn + d[2] * c];
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "built" | "fieldscard" | "narrow" | "sidecard" | "crowds" | "chains" | "stopped" | "winch" | "rams" | "weeks"
  | "luckily" | "unluckily" | "gripcard" | "fridgecard" | "night" | "launch" | "sea" | "stern" | "mapcard" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 96, light: "day", crowd: "hook" },
  { id: 2, a: 96, b: 240, light: "day", crowd: "built" },
  { id: 3, a: 240, b: 362, light: "day", crowd: "fieldscard" },
  { id: 4, a: 362, b: 430, light: "day", crowd: "narrow" },
  { id: 5, a: 430, b: 538, light: "day", crowd: "sidecard" },
  { id: 6, a: 538, b: 592, light: "day", crowd: "crowds" },
  { id: 7, a: 592, b: 662, light: "day", crowd: "chains" },
  { id: 8, a: 662, b: 716, light: "day", crowd: "stopped" },
  { id: 9, a: 716, b: 776, light: "day", crowd: "winch" },
  { id: 10, a: 776, b: 872, light: "day", crowd: "rams" },
  { id: 11, a: 872, b: 930, light: "golden", crowd: "weeks" },
  { id: 12, a: 930, b: 1002, light: "day", crowd: "luckily" },
  { id: 13, a: 1002, b: 1096, light: "day", crowd: "unluckily" },
  { id: 14, a: 1096, b: 1182, light: "day", crowd: "gripcard" },
  { id: 15, a: 1182, b: 1343, light: "day", crowd: "fridgecard" },
  { id: 16, a: 1343, b: 1409, light: "night", crowd: "night" },
  { id: 17, a: 1409, b: 1554, light: "day", crowd: "launch" },
  { id: 18, a: 1554, b: 1640, light: "day", crowd: "sea" },
  { id: 19, a: 1640, b: 1696, light: "day", crowd: "stern" },
  { id: 20, a: 1696, b: 1746, light: "day", crowd: "mapcard" },
  { id: 21, a: 1746, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 8, 4: 8, 5: 8, 6: 10, 11: 12, 12: 12, 14: 8, 15: 8, 16: 10, 17: 10, 18: 14, 20: 8, 21: 12 };
export const FLASH_AT = 96;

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
export const Rv = (d: V3): V3 => add3(RIVER, d);
/** a camera riding with the ship at sea: offsets in the ship's frame, creeping in from f0 */
const ride = (id: number, dp: V3, dl: V3, fov: number, roll = 0, f0 = 0, rate = 0.0018) => (f: number) => {
  const s = posesAt(id, f).ship!, k = pushK(f, f0, rate);
  const p = shipPt(s, dp), l = shipPt(s, dl);
  return { pos: [l[0] + (p[0] - l[0]) * k, l[1] + (p[1] - l[1]) * k, l[2] + (p[2] - l[2]) * k] as V3, look: l, fov, roll };
};
/** a slow crane between two positions */
const crane = (f0: number, p0: V3, p1: V3, look: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur);
  return { pos: [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u] as V3, look, fov, roll };
};
const HULL_L = Z0 - GB / 2; // the hull's landward side (rel z) before she moves
/** Brunel's marks in the yard */
export const BR1: V3 = [-6, 0, HULL_L - 1.2], BR2: V3 = [-21, 0, HULL_L - 6], BR3: V3 = [-21, 0, -HW - 6];

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: low in the yard, a tiny Brunel shoulder to the gigantic hull
  1: [{ f: 0, s: cam(0, Rv([BR1[0] - 3.5, 1.1, BR1[2] - 8]), Rv([BR1[0] + 0.3, 3.6, BR1[2] + 1]), 60, -0.04, 0.0016, 0.004) }],
  // 2 the yard from the air over the river; cut at "Brunel" to Brunel, the hull behind him
  2: [{ f: 92, s: crane(92, Rv([150, 46, 70]), Rv([110, 34, 40]), Rv([0, 8, Z0]), 50, 70, 0.02) },
    { f: W.brunel - 4, cut: true, s: cam(W.brunel - 4, Rv([BR2[0] - 1.6, 1.65, BR2[2] - 4.6]), Rv([BR2[0], 1.45, BR2[2]]), 40, 0.03, 0.0022, 0.005) }],
  3: [{ f: 236, s: SC(236) }],
  // 4 straight down on the narrow river: the ship is nearly as long as the river is wide
  4: [{ f: 358, s: cam(358, Rv([0, 150, 105]), Rv([0, 0, -62]), 50, 0, 0.0014, 0.003) }],
  5: [{ f: 426, s: SC(426) }],
  // 6 launch day: low in the packed yard, the hull over the crowd
  6: [{ f: 534, s: cam(534, Rv([30, 2.4, HULL_L - 27]), Rv([16, 7, HULL_L]), 54, 0.03, 0.0018, 0.004) }],
  // 7 the checking drum: a hammer knocks the brake off; cut at "the ship" to the cradle along the hull
  7: [{ f: 588, s: cam(588, Rv([DRUM[0] + 6.4, 2.4, DRUM[2] - 9.5]), Rv([DRUM[0], 1.3, DRUM[2] + 1]), 46, -0.03, 0.002, 0.004) },
    { f: W.ship2 - 6, cut: true, s: cam(W.ship2 - 6, Rv([-GL / 2 - 18, 3.0, HULL_L - 8]), Rv([-GL / 2 + 6, 3.0, HULL_L + 6]), 50, 0.03, 0.0012, 0.003) }],
  // 8 she stops: Brunel, dazed, the hull behind
  8: [{ f: 658, s: cam(658, Rv([BR2[0] + 1.8, 1.7, BR2[2] - 4.4]), Rv([BR2[0], 1.5, BR2[2]]), 42, -0.03, 0.002, 0.005) }],
  // 9 the winches: on a barge in the river, the capstan gang walking round, the hull beyond
  9: [{ f: 712, s: cam(712, Rv([BARGE[0] + 1.5, 4.8, BARGE[2] + 8.5]), Rv([BARGE[0] - 1, 1.8, BARGE[2] - 7]), 52, 0.03, 0.0016, 0.004) }],
  // 10 the hydraulic ram pressing on the hull; it bursts
  10: [{ f: 772, s: cam(772, Rv([RAM_X[1] + 7.5, 2.2, RAM_Z - 3.2]), Rv([RAM_X[1] - 0.5, 1.8, RAM_Z + 2.2]), 50, -0.03, 0.002, 0.005) }],
  // 11 week after week, golden: Brunel on a crate, the hull still there
  11: [{ f: 868, s: cam(868, Rv([BR2[0] + 3.6, 1.3, BR2[2] - 4.8]), Rv([BR2[0] + 0.2, 1.3, BR2[2] + 1.2]), 44, 0.03, 0.0018, 0.004) }],
  // 12 the Birmingham rams: red and gold, gleaming
  12: [{ f: 926, s: cam(926, Rv([RAM_X[1] + 6, 2.0, RAM_Z - 6.4]), Rv([RAM_X[1], 1.6, RAM_Z + 2.4]), 46, 0.03, 0.002, 0.004) }],
  // 13 the rams shove, the hull creeps, stops: wide and low along the ram line
  13: [{ f: 998, s: cam(998, Rv([RAM_X[1] - 22, 2.4, RAM_Z - 14]), Rv([RAM_X[1], 4, HULL_L]), 48, -0.03, 0.0016, 0.004) }],
  14: [{ f: 1092, s: SC(1092) }],
  15: [{ f: 1178, s: SC(1178) }],
  // 16 night: lanterns along the ram line, the gang pumping
  16: [{ f: 1339, s: cam(1339, Rv([RAM_X[1] + 7.5, 2.4, RAM_Z - 3.6]), Rv([RAM_X[1] - 1, 2.2, RAM_Z + 2.2]), 50, 0.03, 0.002, 0.005) }],
  // 17 at last: from the public quay, the ship slides all the way in and floats; cut at "almost" to Brunel on the bank
  17: [{ f: 1405, s: cam(1405, Rv([-40, 3.4, HW + 16]), Rv([-10, 4.5, -40]), 54, 0.02, 0.0008, 0.002) },
    { f: W.almost - 4, cut: true, s: cam(W.almost - 4, Rv([BR3[0] - 1.6, 1.65, BR3[2] - 4.6]), Rv([BR3[0], 1.45, BR3[2]]), 42, -0.03, 0.002, 0.005) }],
  // 18 years later: the ship at sea, from high off her port side
  18: [{ f: 1550, s: ride(18, [40, 48, -130], [-10, 4, 0], 48, 0.02, 1550, 0.0014) }],
  // 19 the stern: the cable running out over the sheave into the sea
  19: [{ f: 1636, s: ride(19, [GL / 2 + 15, GF + 6, -17], [GL / 2 + 1, GF - 2, 0], 46, -0.03, 1636, 0.002) }],
  20: [{ f: 1692, s: SC(1692) }],
  // 21 golden: off her stern quarter as she steams away, a sailor at the rail with the cable
  21: [{ f: 1742, s: ride(21, [GL / 2 - 12, GF + 1.9, -2.6], [GL / 2 + 20, GF + 1.2, -3.6], 44, 0.03, 1742, 0.0004) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.refused), 0.3], [T(W.wet), 0.2], [T(W.brunel), 0.2], [T(W.narrow), 0.2], [T(W.go), 0.3], [T(W.moved), 0.25],
  [T(W.stopped), 0.4], [T(W.budge), 0.3], [T(W.burst), 0.6], [T(W.stopped2), 0.3], [T(W.push2), 0.25], [T(W.floated), 0.45], [T(W.late), 0.2],
  [T(W.atlantic), 0.2], [T(W.tying), 0.3], [T(W.together), 0.3]];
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
  { f: 0, cInf: 5, focus: () => Rv([BR1[0], 1.2, BR1[2]]) }, { f: 92, cInf: 2 }, { f: W.brunel - 4, cInf: 12 }, { f: 236, cInf: 10 }, { f: 358, cInf: 0.6 },
  { f: 426, cInf: 10 }, { f: 534, cInf: 6, focus: () => Rv([18, 1.4, HULL_L - 14]) }, { f: 588, cInf: 10 }, { f: W.ship2 - 6, cInf: 4 }, { f: 658, cInf: 12 }, { f: 712, cInf: 6 },
  { f: 772, cInf: 8, focus: () => Rv([RAM_X[1], 1.4, RAM_Z + 1.6]) }, { f: 868, cInf: 12 }, { f: 926, cInf: 10 }, { f: 998, cInf: 4 }, { f: 1092, cInf: 10 }, { f: 1339, cInf: 9 },
  { f: 1405, cInf: 3 }, { f: W.almost - 4, cInf: 12 }, { f: 1550, cInf: 2 }, { f: 1636, cInf: 6 }, { f: 1692, cInf: 10 }, { f: 1742, cInf: 4, focus: (f) => shipPt(posesAt(21, f).ship!, [GL / 2 - 3, GF + 1.2, -3.9]) },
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
  { a: 0, b: 96, kit: "timber", pos: Rv([-11.5, 0, HULL_L - 12]), s: 1.0, yaw: 0.3 },
  { a: 534, b: 592, kit: "barrels", pos: Rv([28, 0, HULL_L - 40]), s: 1.0, yaw: 0.8 },
  { a: 868, b: 930, kit: "crates", pos: Rv([BR2[0] + 1.0, 0, BR2[2] - 3.6]), s: 0.9, yaw: 0.4 },
  { a: 1405, b: W.almost - 4, kit: "post", pos: Rv([-36.5, 0.47, HW + 9]), s: 1.4 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 1: [60, 500], 2: [120, 900], 4: [200, 1100], 6: [60, 500], 7: [60, 500], 9: [60, 500], 13: [60, 500], 17: [80, 600], 18: [150, 1000], 19: [120, 900], 21: [90, 700] };
