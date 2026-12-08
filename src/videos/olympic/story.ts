// Timeline of "A Liner That Really Sucked" (1911: the Olympic, Titanic's big sister and the biggest ship in the world,
// leaves Southampton under Captain Smith; the cruiser HMS Hawke runs alongside in the Solent, is drawn in and rams her;
// the navy blames the liner's suction; the water-through-a-gap explanation with a thumb on a garden hose; the court makes
// White Star pay; Titanic's shaft goes into the Olympic and her maiden trip slips; in April 1912 Titanic pulls the moored
// New York off her ropes, missing by about a metre): shots timed to the voice words (voice/olympic/words.json, frames =
// s x 30), the ships posed per frame, and the camera grammar of the earlier shorts: smootherstep glides, every hold
// creeps in, big reframes are cuts, impacts are 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 2010;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/olympic/words.json) ----------------
export const W = {
  titanic: 2, big: 20, sister: 27, rude: 56, habit: 63,
  name: 80, olympic: 98, y1911: 127, biggest: 158, ship: 167, world: 178,
  september: 199, morning: 211, captain: 230, smith: 249, steamed: 257, out: 274, southampton: 278,
  beside: 301, navy: 323, warship: 333, hms: 354, hawke: 374, heading: 387, same: 396, way: 406,
  two: 418, ships: 422, side: 434, side2: 447, closer: 465, closer2: 480,
  hawkes: 500, crew: 508, steered: 516, hard: 525, away: 531, didnt: 551, listen: 557,
  slid: 574, sideways: 582, invisible: 622, rope: 638,
  then: 652, swung: 657, nose: 668, straight: 676, olympic2: 689,
  crunch: 704, warship2: 720, punched: 731, two2: 738, huge: 742, holes: 751, liners: 765, side3: 776,
  luckily: 791, both: 802, stayed: 815, afloat: 821,
  unluckily: 837, navy2: 854, blamed: 863, olympic3: 876, so: 904, big2: 909, sucked: 931, in: 944,
  you: 953, water: 970, squeezes: 977, narrow: 998, gap: 1008, speeds: 1027, up: 1038,
  put: 1046, thumb: 1052, hose: 1065, water2: 1087, shoots: 1095, faster: 1104,
  fast: 1125, water3: 1136, pushes: 1144, less: 1153, beside2: 1183,
  between: 1200, ships2: 1210, raced: 1234, through: 1244, sea: 1267, far: 1279, shoved: 1298, hawke2: 1308, in2: 1316,
  bigger: 1327, ship2: 1336, harder: 1350, pull: 1361,
  court: 1378, agreed: 1386, owners: 1423, pay: 1441,
  repairs: 1457, borrowed: 1479, propeller: 1490, shaft: 1501, unfinished: 1525, sister2: 1540, delaying: 1559, titanics: 1573, first: 1590, trip: 1600,
  april: 1614, titanic2: 1631, finally: 1646, left: 1660, port: 1678,
  passed: 1695, parked: 1705, liner: 1715, newyork: 1734, ropes: 1763, snapped: 1773, swung2: 1792, right: 1803, her: 1812,
  missed: 1823, about: 1837, metre: 1844,
  olympic4: 1863, shown: 1876, everyone: 1885, trick: 1898, little: 1920, sister3: 1926, just: 1937, did: 1945, again: 1952,
};

// ---------------- places ----------------
/** a storybook square (kept from the earlier shorts, unused on screen here) */
export const SQ: V3 = [0, D0, 0];
export const TRIB_Z = -12.5, TRIB_H = 1.7, TRIB_W = 22;
/** the courtroom (ROOM) and a spare interior (ROOM2, unused) */
export const ROOM: V3 = [-900, D0, -700], ROOM2: V3 = [-900, D0, -300];
/** Southampton docks: water along x round RIVER, |rel z| < RIVER_W / 2; the quay on the camera side (rel z = +HW),
 *  sheds and cranes behind it; STAITHE is the rel. x of the main berth */
export const RIVER: V3 = [700, D0, 700];
export const RIVER_W = 96, STAITHE = -60, WATER_Y = 0.05;
/** the Solent round SEA: open water, the Isle of Wight's chalk along rel. z = CLIFF_Z */
export const SEA: V3 = [-700, D0, 1400];
export const CLIFF_Z = -330, BEACH_Z = -312, CITY_Z = 520;
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];

// ---------------- the ships ----------------
/** the liner (Olympic, and her twin Titanic): bow toward local -x, waterline y 0, black hull to LDECK, white decks
 *  above, four buff funnels */
export const LL = 120, LB = 14, LDECK = 9, LSUP = 15, FUN_X = [-30, -12, 6, 24], FUN_H = 13;
/** HMS Hawke: a grey cruiser with a ram bow */
export const HL = 52, HB = 9, HDECK = 4;
/** the New York: a smaller liner, two funnels */
export const NL = 70, NB = 10, NDECK = 7;
export type ShipPose = { at: V3; yaw: number; pitch: number; roll: number; holes?: number; crumple?: number; funnels?: number; titanic?: boolean } | null;
export type Poses = { liner: ShipPose; twin: ShipPose; hawke: ShipPose; ny: ShipPose; row: ShipPose; ropes: number; shaft: number };

const HW = RIVER_W / 2;
/** the berth: liner centreline at rel. z = BERTH_Z, alongside the quay */
export const BERTH_Z = HW - LB / 2 - 1.2, CHAN_Z = 8;
/** the New York's berth and the Titanic's track past her (1 m apart at the closest) */
export const NY_X = -40, NY_Z = HW - NB / 2 - 1.2, TT_Z = NY_Z - NB / 2 - LB / 2 - 9;

/** the Solent run (shots 4-11): the liner along -x at z = 0, the Hawke to starboard (+z) closing in, drawn aft along
 *  her side, swinging her ram into the starboard quarter at W.crunch, then backing off with her bow crumpled */
const linerX = (f: number) => {
  if (f < W.crunch) return 200 - 0.22 * (f - 300);
  const u = f - W.crunch, base = 200 - 0.22 * (W.crunch - 300);
  return base - (u <= 108 ? 0.22 * (u - (u * u) / 240) : 0.22 * (108 - 108 * 108 / 240) + 0.022 * (u - 108));
};
export const solent = (f: number) => {
  const lx = SEA[0] + linerX(f), y = D0 + WATER_Y, t = f / FPS;
  const liner: ShipPose = { at: [lx, y, SEA[2]], yaw: 0, pitch: 0.003 * Math.sin(t * 0.7), roll: 0.004 * Math.sin(t * 0.9), holes: f >= W.crunch ? 1 : 0 };
  // Hawke: rel x (toward the liner's stern), z, yaw
  const rx = f < W.crunch ? -6 + 68.5 * smooth((f - 300) / 404) * 0.35 + 68.5 * 0.65 * clamp01((f - 300) / 404) : 62.5 + 0.12 * Math.max(0, f - W.crunch);
  let hz = 34 - 6 * smooth((f - 416) / 156) - 6 * smooth((f - 572) / 80) - 2 * smooth((f - 652) / 48);
  let yaw = -0.45 * smooth((f - 652) / 50);
  if (f >= W.crunch + 48) { const u = smooth((f - W.crunch - 48) / 70); hz += 14 * u; yaw += 0.2 * u; }
  const hawke: ShipPose = { at: [lx + rx, y, SEA[2] + hz], yaw, pitch: 0.006 * Math.sin(t * 1.1), roll: 0.01 * Math.sin(t * 0.8) + (f >= W.crunch && f < W.crunch + 20 ? 0.03 * Math.sin((f - W.crunch) * 1.3) * (1 - (f - W.crunch) / 20) : 0),
    crumple: f >= W.crunch ? 1 : 0 };
  return { liner, hawke };
};
/** the liner at the Southampton berth, or steaming out (u = 0 at the berth .. 1 out in the channel) */
const dockLiner = (x: number, u: number, f: number, more: Partial<NonNullable<ShipPose>> = {}): ShipPose => {
  const t = f / FPS;
  return { at: [RIVER[0] + x, D0 + WATER_Y, RIVER[2] + BERTH_Z + (CHAN_Z - BERTH_Z) * smooth(u)], yaw: -0.08 * Math.sin(Math.PI * clamp01(u)), pitch: 0, roll: 0.002 * Math.sin(t * 0.8), ...more };
};
const NOP: Poses = { liner: null, twin: null, hawke: null, ny: null, row: null, ropes: 1, shaft: 0 };
/** the rowing boat of the hook and the ending: drawn toward the passing liner's side at W.rude */
const rowAt = (f: number, f0: number, x: number): ShipPose => {
  const u = smooth((f - f0) / 26), t = f / FPS;
  return { at: [RIVER[0] + x - 3 * u, D0 + WATER_Y, RIVER[2] + CHAN_Z + LB / 2 + 7 - 4.6 * u], yaw: -0.3 * u + 0.05 * Math.sin(t * 1.3), pitch: 0.02 * Math.sin(t * 2.1), roll: 0.05 * Math.sin(t * 1.7) + 0.1 * Math.sin(Math.PI * u) };
};
export const posesAt = (id: number, f: number): Poses => {
  const t = f / FPS;
  switch (id) {
    case 1: return { ...NOP, liner: dockLiner(60 - 0.16 * f, 1, f), row: rowAt(f, W.rude - 4, 30) };
    case 2: case 3: {
      const go = Math.max(0, f - W.steamed + 4);
      return { ...NOP, liner: dockLiner(STAITHE - 0.002 * go * go, clamp01(go / 70) * 0.6, f) };
    }
    case 4: case 5: case 6: case 7: case 8: case 9: case 10: case 11: return { ...NOP, ...solent(f) };
    case 17: return NOP;
    case 18: {
      // Belfast: the holed Olympic at the berth, her unfinished sister alongside; a shaft swung across on a crane
      return { ...NOP, liner: dockLiner(STAITHE, 0, f, { holes: 1 }), twin: { at: [RIVER[0] + STAITHE - 6, D0 + WATER_Y, RIVER[2] + BERTH_Z - LB - 14], yaw: 0, pitch: 0, roll: 0, titanic: true, funnels: 0.5 }, shaft: smooth((f - W.borrowed) / 60) };
    }
    case 20: return { ...NOP, liner: dockLiner(150 - 0.3 * (f - 1611), 1, f, { titanic: true }) };
    case 21: case 22: {
      const snap = W.snapped, sw = 0.13 * smooth((f - snap - 6) / 50);
      const nyAt: ShipPose = { at: [RIVER[0] + NY_X, D0 + WATER_Y, RIVER[2] + NY_Z], yaw: sw, pitch: 0, roll: 0.003 * Math.sin(t * 0.9) };
      // the Titanic slides along -x past her; stern of the New York at rel x NY_X + NL/2 swings out to 1 m off her side
      const tx = RIVER[0] + 18 - 0.15 * (f - 1692);
      return { ...NOP, liner: { at: [tx, D0 + WATER_Y, RIVER[2] + TT_Z], yaw: 0, pitch: 0, roll: 0, titanic: true }, ny: nyAt, ropes: f < snap ? 1 : 0 };
    }
    case 23: return { ...NOP, liner: dockLiner(80 - 0.18 * (f - 1860), 1, f), row: rowAt(f, W.again - 22, 6) };
    default: return NOP;
  }
};
/** a point in a ship's frame (x toward the stern, y up from the waterline, z to starboard) in world space */
export const shipPt = (s: NonNullable<ShipPose>, d: V3): V3 => {
  const c = Math.cos(s.yaw), sn = Math.sin(s.yaw);
  return [s.at[0] + d[0] * c + d[2] * sn, s.at[1] + d[1], s.at[2] - d[0] * sn + d[2] * c];
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "biggest" | "smith" | "hawke" | "closer" | "wheel" | "slid" | "swung" | "crunch" | "afloat" | "blamed"
  | "gapcard" | "hosecard" | "lesscard" | "shipscard" | "biggercard" | "court" | "shaft" | "calcard" | "april" | "ropes" | "missed" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 76, light: "day", crowd: "hook" },
  { id: 2, a: 76, b: 192, light: "day", crowd: "biggest" },
  { id: 3, a: 192, b: 299, light: "day", crowd: "smith" },
  { id: 4, a: 299, b: 414, light: "day", crowd: "hawke" },
  { id: 5, a: 414, b: 496, light: "day", crowd: "closer" },
  { id: 6, a: 496, b: 570, light: "day", crowd: "wheel" },
  { id: 7, a: 570, b: 650, light: "day", crowd: "slid" },
  { id: 8, a: 650, b: 702, light: "day", crowd: "swung" },
  { id: 9, a: 702, b: 789, light: "day", crowd: "crunch" },
  { id: 10, a: 789, b: 835, light: "day", crowd: "afloat" },
  { id: 11, a: 835, b: 951, light: "day", crowd: "blamed" },
  { id: 12, a: 951, b: 1044, light: "day", crowd: "gapcard" },
  { id: 13, a: 1044, b: 1121, light: "day", crowd: "hosecard" },
  { id: 14, a: 1121, b: 1198, light: "day", crowd: "lesscard" },
  { id: 15, a: 1198, b: 1323, light: "day", crowd: "shipscard" },
  { id: 16, a: 1323, b: 1375, light: "day", crowd: "biggercard" },
  { id: 17, a: 1375, b: 1453, light: "day", crowd: "court", pool: 0.3 },
  { id: 18, a: 1453, b: 1557, light: "day", crowd: "shaft" },
  { id: 19, a: 1557, b: 1609, light: "day", crowd: "calcard" },
  { id: 20, a: 1609, b: 1690, light: "day", crowd: "april" },
  { id: 21, a: 1690, b: 1819, light: "day", crowd: "ropes" },
  { id: 22, a: 1819, b: 1858, light: "day", crowd: "missed" },
  { id: 23, a: 1858, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 0, 4: 12, 12: 8, 13: 8, 14: 8, 15: 8, 16: 8, 17: 10, 18: 12, 19: 8, 20: 12, 23: 14 };
export const FLASH_AT = 76;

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
const L = (d: V3): V3 => add3(RIVER, d), Rm = (d: V3): V3 => add3(ROOM, d);
/** a camera riding with a ship (by key) in shot id: offsets in the ship's frame, creeping in from f0 */
const ride = (id: number, who: "liner" | "hawke" | "ny" | "twin", dp: V3, dl: V3, fov: number, roll = 0, f0 = 0, rate = 0.0018) => (f: number) => {
  const s = posesAt(id, f)[who]!, k = pushK(f, f0, rate);
  const p = shipPt(s, dp), l = shipPt(s, dl);
  return { pos: [l[0] + (p[0] - l[0]) * k, l[1] + (p[1] - l[1]) * k, l[2] + (p[2] - l[2]) * k] as V3, look: l, fov, roll };
};
/** a camera riding with the liner but looking at a world point */
const rideAt = (id: number, dp: V3, look: (f: number) => V3, fov: number, roll = 0) => (f: number) => ({ pos: shipPt(posesAt(id, f).liner!, dp), look: look(f), fov, roll });
/** a slow crane between two positions */
const crane = (f0: number, p0: V3, p1: V3, look: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur);
  return { pos: [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u] as V3, look, fov, roll };
};
const S0 = STAITHE, QZ = HW;
const hk = (id: number, f: number, d: V3) => shipPt(posesAt(id, f).hawke!, d);

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: low on the water by a rowing boat, the liner gliding past; the boat is drawn toward her side
  1: [{ f: 0, s: cam(0, L([22, 1.4, CHAN_Z + 28]), L([34, 7, CHAN_Z]), 52, -0.03, 0.0016, 0.004) }],
  // 2 the Olympic at her berth: a crane up from the quay crowd; cut at "biggest" to the foot of the hull looking up
  2: [{ f: 72, s: crane(72, L([S0 + 64, 2.2, QZ + 30]), L([S0 + 58, 9, QZ + 40]), L([S0 + 6, 14, BERTH_Z]), 50, 90, 0.02) },
    { f: W.biggest - 4, cut: true, s: cam(W.biggest - 4, L([S0 + 14, 1.5, QZ + 4.5]), L([S0 - 2, 22, BERTH_Z + 4]), 64, -0.04, 0.0012, 0.003) }],
  // 3 Captain Smith on the bridge wing; cut at "steamed" to the liner pulling out from the quay
  3: [{ f: 188, s: (f: number) => ({ ...ride(3, "liner", [-36.4, LSUP + 5.3, LB / 2 + 5.6], [-40, LSUP + 4.4, LB / 2 + 0.8], 40, 0.03, 188, 0.003)(f) }) },
    { f: W.steamed - 4, cut: true, s: cam(W.steamed - 4, L([S0 + 80, 6, QZ + 50]), L([S0 - 10, 12, (BERTH_Z + CHAN_Z) / 2]), 52, -0.02, 0.0012, 0.002) }],
  // 4 the Solent: the Hawke steams up on the liner's starboard side; cut at "Hawke" to her commander on her bridge
  4: [{ f: 295, s: (f: number) => { const s = solent(f).liner!; return { pos: [s.at[0] + 10, 16, s.at[2] + 110], look: [s.at[0] + 2, 9, s.at[2] + 12], fov: 50, roll: 0.02 }; } },
    { f: W.hawke - 4, cut: true, s: ride(4, "hawke", [-8.5, HDECK + 5.6, 7.8], [-12.4, HDECK + 5.0, 2.4], 40, -0.03, W.hawke - 4, 0.003) }],
  // 5 side by side, closer and closer: high and wide off the Hawke's starboard quarter
  5: [{ f: 410, s: (f: number) => { const s = solent(f).liner!; return { pos: [s.at[0] + 95, 44, s.at[2] + 90], look: [s.at[0] + 20, 4, s.at[2] + 12], fov: 46, roll: -0.03 }; } }],
  // 6 the Hawke's wheel: the helmsman hauls it over; the commander beside him
  6: [{ f: 492, s: ride(6, "hawke", [-8.2, HDECK + 5.6, -5.4], [-12.4, HDECK + 4.8, 1.6], 44, 0.03, 492, 0.0025) }],
  // 7 she slides sideways: from behind and above, both ships, the gap closing
  7: [{ f: 566, s: (f: number) => { const s = solent(f).liner!; return { pos: [s.at[0] + 150, 30, s.at[2] + 40], look: [s.at[0] + 40, 6, s.at[2] + 12], fov: 44, roll: 0.02 }; } }],
  // 8 from the liner's after deck: the Hawke's bow turning in toward the lens
  8: [{ f: 646, s: rideAt(8, [56, LDECK + 5, 2], (f) => hk(8, f, [-HL / 2 + 2, HDECK + 1, 0]), 52, -0.04) }],
  // 9 crunch: wide on the impact, then at "two" close on the holes in her side with the ram in them
  9: [{ f: 698, s: (f: number) => { const s = solent(f).liner!; return { pos: [s.at[0] + 54, 3.2, s.at[2] + 44], look: [s.at[0] + 38, 7, s.at[2] + 8], fov: 40, roll: -0.03 }; } },
    { f: W.two2 - 4, cut: true, s: (f: number) => { const s = solent(f).liner!; return { pos: [s.at[0] + 52, 5, s.at[2] + 30], look: [s.at[0] + 38, 4.5, s.at[2] + 7], fov: 44, roll: 0.03 }; } }],
  // 10 luckily: both afloat, wide and low
  10: [{ f: 785, s: (f: number) => { const s = solent(f).liner!; return { pos: [s.at[0] - 20, 4, s.at[2] + 120], look: [s.at[0] + 30, 9, s.at[2] + 10], fov: 46, roll: 0.02 }; } }],
  // 11 unluckily: on the Hawke's bridge, the commander points up at the liner
  11: [{ f: 831, s: ride(11, "hawke", [-5, HDECK + 5.2, 6], [-30, HDECK + 8, -6], 46, -0.03, 831, 0.0016) }],
  12: [{ f: 947, s: SC(947) }],
  13: [{ f: 1040, s: SC(1040) }],
  14: [{ f: 1117, s: SC(1117) }],
  15: [{ f: 1194, s: SC(1194) }],
  16: [{ f: 1319, s: SC(1319) }],
  // 17 the court: the judge's bench under the window; the owner pays
  17: [{ f: 1371, s: cam(1371, Rm([-2.8, 1.6, 1.8]), Rm([2.3, 1.4, -1.2]), 52, 0.03, 0.002, 0.005) }],
  // 18 the shipyard: the holed Olympic at the berth, a crane swinging the shaft across from her sister
  18: [{ f: 1449, s: cam(1449, L([S0 + 70, 9, QZ + 46]), L([S0 + 10, 12, BERTH_Z - 10]), 50, -0.02, 0.0012, 0.002) }],
  19: [{ f: 1553, s: SC(1553) }],
  // 20 April 1912: the Titanic steams down the channel past the quay crowd
  20: [{ f: 1605, s: cam(1605, L([92, 3.2, QZ + 14]), L([118, 4, QZ - 10]), 50, 0.02, 0.0014, 0.003) }],
  // 21 the New York at her berth as the Titanic passes; cut at "ropes" to the ropes snapping on the quay; then wide
  21: [{ f: 1686, s: cam(1686, L([NY_X + 70, 22, QZ + 40]), L([NY_X + 10, 6, (NY_Z + TT_Z) / 2]), 50, -0.02, 0.001, 0.002) },
    { f: W.ropes - 4, cut: true, s: cam(W.ropes - 4, L([NY_X + 40, 2.2, QZ + 7]), L([NY_X + 30, 4, NY_Z + NB / 2]), 44, 0.03, 0.002, 0.004) },
    { f: W.swung2 - 6, cut: true, s: cam(W.swung2 - 6, L([NY_X + 100, 34, QZ + 30]), L([NY_X + 25, 3, (NY_Z + TT_Z) / 2]), 46, -0.03, 0.0012, 0.003) }],
  // 22 missed by a metre: straight down the narrow gap between the two hulls
  22: [{ f: 1815, s: cam(1815, L([NY_X + 52, 7, TT_Z + LB / 2 + 0.9]), L([NY_X + 20, 4, TT_Z + LB / 2 + 2.6]), 50, 0.05, 0.0014, 0.004) }],
  // 23 golden: the Olympic steams by, the rowing boat drawn in again; the rower shrugs
  23: [{ f: 1854, s: cam(1854, L([-0.8, 1.3, CHAN_Z + 19]), L([3.0, 2.6, CHAN_Z + 10.5]), 44, -0.03, 0.0012, 0.003) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.rude), 0.25], [T(W.biggest), 0.25], [T(W.hawke), 0.2], [T(W.didnt), 0.3], [T(W.crunch), 0.6],
  [T(W.holes), 0.3], [T(W.sucked), 0.25], [T(W.shoots), 0.2], [T(W.shoved), 0.3], [T(W.pull), 0.25], [T(W.pay), 0.3], [T(W.snapped), 0.35],
  [T(W.metre), 0.2], [T(W.again), 0.3]];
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
  { f: 0, cInf: 6 }, { f: 72, cInf: 3 }, { f: W.biggest - 4, cInf: 4 }, { f: 188, cInf: 13 }, { f: W.steamed - 4, cInf: 3 }, { f: 295, cInf: 3 },
  { f: W.hawke - 4, cInf: 12 }, { f: 410, cInf: 2 }, { f: 492, cInf: 12 }, { f: 566, cInf: 2 }, { f: 646, cInf: 5 }, { f: 698, cInf: 3 },
  { f: 785, cInf: 3 }, { f: 831, cInf: 6, focus: (f) => hk(11, f, [-12.2, HDECK + 4.5, 3]) }, { f: 947, cInf: 10 }, { f: 1371, cInf: 9 }, { f: 1449, cInf: 3 }, { f: 1553, cInf: 10 }, { f: 1605, cInf: 4, focus: () => L([101, 1.4, QZ + 1.5]) },
  { f: 1686, cInf: 2 }, { f: W.ropes - 4, cInf: 8 }, { f: W.swung2 - 6, cInf: 2 }, { f: 1815, cInf: 4 }, { f: 1854, cInf: 4, focus: (f) => shipPt(posesAt(23, f).row!, [0.6, 1.0, 0]) },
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
  { a: W.biggest - 4, b: 192, kit: "crates", pos: L([S0 + 16.5, 0.47, QZ + 2.4]), s: 1.0, yaw: 0.4 },
  { a: 1605, b: 1690, kit: "barrels", pos: L([99, 0.47, QZ + 2.2]), s: 1.0, yaw: 0.8 },
  { a: W.ropes - 4, b: W.swung2 - 6, kit: "post", pos: L([NY_X + 36, 0.47, QZ + 3.2]), s: 1.4 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 1: [80, 600], 2: [80, 600], 3: [80, 600], 4: [120, 900], 5: [120, 900], 7: [120, 900], 9: [120, 900], 10: [120, 900], 11: [120, 900], 18: [80, 600], 20: [80, 600], 21: [80, 600], 22: [80, 600], 23: [90, 700] };
