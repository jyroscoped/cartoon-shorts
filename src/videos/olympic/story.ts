// Timeline of "Can a Chimney Sail a Ship?" (1924: Anton Flettner takes the sails off the schooner Buckau at Kiel and
// puts up two spinning towers; she crosses the North Sea to Scotland and, renamed the Baden-Baden, the Atlantic to New
// York; the Magnus effect explained with a football; the towers come down when fuel gets cheap; in 2018 a tanker puts up
// two 30 m rotors): shots timed to the voice words (voice/rotor/words.json, frames = s x 30), the ship and the tanker
// posed per frame, and the camera grammar of the earlier shorts: smootherstep glides, every hold creeps in, big
// reframes are cuts, impacts are 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 2080;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/rotor/words.json) ----------------
export const W = {
  y1924: 2, german: 43, engineer: 54, sails: 77, off: 89, ship: 107, put: 121, two: 128, giant: 134, spinning: 145, chimneys: 154, instead: 166,
  his: 183, anton: 200, flettner: 212, ship2: 234, buckau: 255, each: 273, tower: 278, taller: 292, house: 307, little: 331, electric: 338,
  motors: 350, spun: 363, round: 378, no: 405, sails2: 410, no2: 423, oars: 431, just: 443, two2: 449, spinning2: 453, towers: 463,
  harbour: 487, kiel: 500, people: 514, stopped: 522, stared: 537, then: 554, buckau2: 559, sailed: 570, away: 581,
  next: 596, crossed: 606, north: 616, sea: 624, scotland: 634, then2: 655, renamed: 661, baden: 674, crossed2: 710, whole: 721, atlantic: 730, newyork: 747,
  luckily: 768, wind: 783, most: 800, work: 813, unluckily: 828, motors2: 844, only: 856, spin: 863, towers2: 873, they: 897, dont: 900, push: 906, ship3: 916,
  you: 928, anything: 939, spinning3: 949, wind2: 962, shoved: 975, sideways: 983, kick: 1006, football: 1012, spin2: 1025, curves: 1041,
  one: 1061, side: 1065, ball: 1077, sweeps: 1087, air: 1103, along: 1108, other: 1139, pushes: 1156, against: 1165,
  so: 1183, air2: 1192, rushes: 1195, past: 1205, faster: 1230, ball2: 1257, shoved2: 1273, toward: 1282,
  flettners: 1298, towers3: 1306, footballs: 1322, tall: 1343, house2: 1355, wind3: 1372, blew: 1380, across: 1387, shoved3: 1417, forward: 1435,
  on: 1453, atlantic2: 1459, burned: 1494, twelve: 1503, tons: 1512, fuel: 1522, normal: 1548, ship4: 1559, size: 1572, burn: 1588, fortyfive: 1597,
  then3: 1623, fuel2: 1627, cheap: 1643, chimneys2: 1661, came: 1673, down: 1681, sails3: 1716, back: 1725, for: 1738, century: 1753, that: 1772,
  then4: 1795, y2018: 1804, giant2: 1836, oil: 1848, tanker: 1855, put2: 1864, towers4: 1887, thirty: 1917, metres: 1925, tall2: 1935,
  flettner2: 1950, took: 1958, sails4: 1967, off2: 1978, now: 2002, ships: 2008, putting: 2020, chimneys3: 2032, on2: 2044,
};

// ---------------- places ----------------
/** a storybook square (kept from the earlier shorts, unused on screen here) */
export const SQ: V3 = [0, D0, 0];
export const TRIB_Z = -12.5, TRIB_H = 1.7, TRIB_W = 22;
/** two interiors kept from the earlier shorts (unused on screen) */
export const ROOM: V3 = [-900, D0, 300], ROOM2: V3 = [-900, D0, -300];
/** Kiel harbour: water along x at RIVER z (|rel z| < RIVER_W / 2); the quay on the camera side near rel. x = STAITHE */
export const RIVER: V3 = [700, D0, 700];
export const RIVER_W = 16, STAITHE = -60, WATER_Y = 0.05;
/** open sea round SEA; the cliffs of the Scottish coast along rel. z = CLIFF_Z, a beach in front; New York's towers far
 *  off at rel. z = CITY_Z */
export const SEA: V3 = [-700, D0, 1400];
export const CLIFF_Z = -250, BEACH_Z = -232, CITY_Z = 520;
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];

// ---------------- the ship and the tanker ----------------
/** the Buckau: 40 m long, bow toward local -x, the deck 2.4 m above the water; two towers (or masts) at ROT_X */
export const SHIP_L = 40, BEAM = 7.6, DECK = 2.4, ROT_X = [-9, 3], ROT_R = 1.4, ROT_H = 15.6, MAST_H = 19;
/** the 2018 tanker: 96 m, deck 7 m up, two 30 m rotors */
export const TANK_L = 96, TANK_B = 16, TDECK = 7, TROT_X = [-30, -8], TROT_R = 2.6, TROT_H = 30;
export type ShipPose = { at: V3; yaw: number; rise: number; sails: number; spin: number; pitch: number; roll: number } | null;
export type TankPose = { at: V3; yaw: number; rise: number; spin: number } | null;
/** moored at the quay (centre rel. RIVER) */
const QUAY_X = STAITHE - 4, QUAY_Z = 2.4;
export const shipAt = (id: number, f: number): ShipPose => {
  const t = f / FPS, spin = t * 5.5, sway = (a: number, w: number) => a * Math.sin(t * w);
  const moored = (rise: number, sails: number, sp = spin): ShipPose => ({ at: [RIVER[0] + QUAY_X, D0 + WATER_Y, RIVER[2] + QUAY_Z], yaw: 0, rise, sails, spin: sp, pitch: sway(0.004, 0.9), roll: sway(0.008, 1.1) });
  const atSea = (x: number, z: number, yaw: number, k = 1): ShipPose => ({ at: [SEA[0] + x, D0 + WATER_Y, SEA[2] + z], yaw, rise: 1, sails: 0, spin, pitch: sway(0.02 * k, 0.8), roll: sway(0.035 * k, 0.6) });
  switch (id) {
    case 1: return moored(0, 1 - smooth((f - W.sails + 2) / 14), 0);
    case 2: return moored(smooth((f - W.spinning) / 26), 0, t * 5.5 * smooth((f - W.chimneys) / 20));
    case 3: case 4: case 5: case 6: return moored(1, 0);
    case 7: { const u = Math.max(0, f - 552); return { ...moored(1, 0)!, at: [RIVER[0] + QUAY_X - 0.0035 * u * u, D0 + WATER_Y, RIVER[2] + QUAY_Z - 1.6 * smooth(u / 40)] }; }
    case 8: return atSea(0, 80 - 0.16 * (f - 594), -Math.PI / 2);
    case 9: return f < W.newyork - 6 ? atSea(0, 0 + 0.16 * (f - 653), Math.PI / 2, 1.8) : atSea(0, 220 + 0.16 * (f - 741), Math.PI / 2, 1.0);
    case 10: case 11: return atSea(0, 40 - 0.12 * (f - 766), -Math.PI / 2);
    case 17: return atSea(0, 60 - 0.12 * (f - 1370) - 0.004 * Math.max(0, f - W.shoved3) ** 2, -Math.PI / 2);
    case 19: return moored(1 - smooth((f - W.came + 4) / 24), smooth((f - W.sails3 + 8) / 18), spin * (1 - smooth((f - W.came) / 20)));
    case 20: return moored(0, 1, 0);
    default: return null;
  }
};
export const tankAt = (id: number, f: number): TankPose => {
  const t = f / FPS, spin = t * 3.2;
  if (id === 21) return { at: [SEA[0] + 70 - 0.12 * (f - 1793), D0 + WATER_Y, SEA[2] - 60], yaw: 0, rise: smooth((f - W.put2 + 6) / 30), spin };
  if (id === 22) return { at: [SEA[0] + 42 - 0.1 * (f - 1948), D0 + WATER_Y, SEA[2] + BEACH_Z + 190], yaw: 0, rise: 1, spin };
  return null;
};
/** a point in the ship's frame (x toward the stern, y up from the waterline, z to starboard) in world space */
export const shipPt = (id: number, f: number, d: V3, steady = false): V3 => {
  const s = shipAt(id, f)!;
  const c = Math.cos(s.yaw), sn = Math.sin(s.yaw), y = d[1] + (steady ? 0 : d[2] * Math.sin(s.roll) - d[0] * Math.sin(s.pitch));
  return [s.at[0] + d[0] * c + d[2] * sn, s.at[1] + y, s.at[2] - d[0] * sn + d[2] * c];
};
export const tankPt = (id: number, f: number, d: V3): V3 => {
  const s = tankAt(id, f)!, c = Math.cos(s.yaw), sn = Math.sin(s.yaw);
  return [s.at[0] + d[0] * c + d[2] * sn, s.at[1] + d[1], s.at[2] - d[0] * sn + d[2] * c];
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "chimneys" | "name" | "tall" | "nosail" | "stare" | "away" | "north" | "atlantic" | "luckily" | "unluckily"
  | "spincard" | "kickcard" | "sweepcard" | "fastcard" | "towercard" | "forward" | "fuelcard" | "down" | "century" | "tanker" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 117, light: "day", crowd: "hook" },
  { id: 2, a: 117, b: 181, light: "day", crowd: "chimneys" },
  { id: 3, a: 181, b: 271, light: "day", crowd: "name" },
  { id: 4, a: 271, b: 403, light: "day", crowd: "tall" },
  { id: 5, a: 403, b: 481, light: "day", crowd: "nosail" },
  { id: 6, a: 481, b: 552, light: "day", crowd: "stare" },
  { id: 7, a: 552, b: 594, light: "day", crowd: "away" },
  { id: 8, a: 594, b: 653, light: "day", crowd: "north" },
  { id: 9, a: 653, b: 766, light: "day", crowd: "atlantic" },
  { id: 10, a: 766, b: 826, light: "day", crowd: "luckily" },
  { id: 11, a: 826, b: 926, light: "day", crowd: "unluckily" },
  { id: 12, a: 926, b: 1004, light: "day", crowd: "spincard" },
  { id: 13, a: 1004, b: 1059, light: "day", crowd: "kickcard" },
  { id: 14, a: 1059, b: 1181, light: "day", crowd: "sweepcard" },
  { id: 15, a: 1181, b: 1296, light: "day", crowd: "fastcard" },
  { id: 16, a: 1296, b: 1370, light: "day", crowd: "towercard" },
  { id: 17, a: 1370, b: 1451, light: "day", crowd: "forward" },
  { id: 18, a: 1451, b: 1621, light: "day", crowd: "fuelcard" },
  { id: 19, a: 1621, b: 1736, light: "day", crowd: "down" },
  { id: 20, a: 1736, b: 1793, light: "golden", crowd: "century" },
  { id: 21, a: 1793, b: 1948, light: "day", crowd: "tanker" },
  { id: 22, a: 1948, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 8: 12, 9: 10, 12: 8, 13: 8, 14: 8, 15: 8, 16: 8, 17: 10, 18: 8, 19: 12, 20: 12, 21: 12, 22: 12 };
export const FLASH_AT = 117;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the posed props ----------------
export type PropPose = { t: number; id: number; f: number; ship: ShipPose; tank: TankPose };
export const propPose = (id: number, f: number): PropPose => ({ t: f / FPS, id, f, ship: shipAt(id, f), tank: tankAt(id, f) });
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
const L = (d: V3): V3 => add3(RIVER, d), Se = (d: V3): V3 => add3(SEA, d);
/** a camera riding with the ship in shot id: offsets in the ship's own frame (x toward the stern, z to starboard) */
const ride = (id: number, dp: V3, dl: V3, fov: number, roll = 0) => (f: number) => ({ pos: shipPt(id, f, dp, true), look: shipPt(id, f, dl, true), fov, roll });
/** a camera riding with the tanker */
const rideT = (id: number, dp: V3, dl: V3, fov: number, roll = 0) => (f: number) => ({ pos: tankPt(id, f, dp), look: tankPt(id, f, dl), fov, roll });
/** a slow crane between two positions */
const crane = (f0: number, p0: V3, p1: V3, look: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur);
  return { pos: [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u] as V3, look, fov, roll };
};
const S0 = STAITHE, HW = RIVER_W / 2;
const Sp = (id: number, d: V3) => (f: number) => shipPt(id, f, d, true);
void Sp;

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: from along the quay, Flettner in the foreground, the schooner beyond with her sails up; the sails come down
  1: [{ f: 0, s: cam(0, L([S0 + 21, 1.7, HW + 8]), L([S0 + 2, 5.5, 4]), 50, -0.02, 0.0016, 0.003) }],
  // 2 the two towers rise out of the deck and start to spin: low from the far end of the quay
  2: [{ f: 113, s: crane(113, L([S0 + 40, 2, HW + 30]), L([S0 + 34, 4, HW + 34]), L([S0 - 4, 9, 2]), 46, 60, 0.02) }],
  // 3 Flettner on the quay, proud; cut to the stern three-quarter with both towers spinning
  3: [{ f: 177, s: cam(177, L([S0 - 1.8, 2.2, HW + 7.6]), L([S0 - 2.7, 2.4, HW + 3.6]), 42, 0.03, 0.003, 0.008) },
    { f: W.ship2 - 4, cut: true, s: cam(W.ship2 - 4, L([S0 + 34, 4.0, HW + 16]), L([S0 - 4, 7.5, 2]), 44, -0.02) }],
  // 4 up at a tower beside the boathouse (taller than a house); cut to the deck at the tower's foot, the little motor
  4: [{ f: 267, s: cam(267, L([S0 - 34, 1.6, 72]), L([S0 - 10, 9.5, 4]), 44, 0.03, 0.0008, 0.002) },
    { f: W.little - 4, cut: true, s: ride(4, [-0.5, DECK + 2.4, 7.0], [-8.4, DECK + 1.6, 0.6], 46, -0.02) }],
  // 5 no sails, no oars: side-on, the bare deck and the two towers
  5: [{ f: 399, s: cam(399, L([S0 + 20, 3, HW + 46]), L([S0 - 4, 9, 2]), 46, 0.02) }],
  // 6 the people of Kiel on the quay, staring up (from the deck)
  6: [{ f: 477, s: cam(477, L([S0 + 18, 1.9, HW + 9]), L([S0 + 4, 2.6, HW + 3]), 44, -0.02, 0.0016, 0.003) }],
  // 7 she sails away down the harbour: from the quay end, the crowd waving
  7: [{ f: 548, s: cam(548, L([S0 + 22, 1.8, HW + 6]), L([S0 - 30, 5, 2]), 46, 0.02, 0.0015, 0.003) }],
  // 8 the North Sea: riding off her quarter, the Scottish cliffs ahead
  8: [{ f: 590, s: ride(8, [60, 12, 40], [-20, 7, 0], 46, 0.02) }],
  // 9 the Atlantic: big seas, side-on; cut behind her as New York's towers come up ahead
  9: [{ f: 649, s: ride(9, [8, 3.5, 36], [-4, 6, 0], 46, -0.03) }, { f: W.newyork - 6, cut: true, s: ride(9, [44, 9, 10], [-60, 9, 0], 44, 0.02) }],
  // 10 luckily: the captain at ease on deck, the wind doing the work
  10: [{ f: 762, s: ride(10, [14, DECK + 1.8, 4.6], [8, DECK + 1.6, 2.2], 40, 0.02) }],
  // 11 unluckily: the motor at the foot of the tower; the captain scratches his head
  11: [{ f: 822, s: ride(11, [-0.5, DECK + 2.4, 7.0], [-8.4, DECK + 1.6, 0.6], 46, -0.02) }],
  12: [{ f: 922, s: SC(922) }],
  13: [{ f: 1000, s: SC(1000) }],
  14: [{ f: 1055, s: SC(1055) }],
  15: [{ f: 1177, s: SC(1177) }],
  16: [{ f: 1292, s: SC(1292) }],
  // 17 the wind blows across the towers and shoves her forward: wide from abeam
  17: [{ f: 1366, s: ride(17, [6, 5, 46], [-4, 7, 0], 46, 0.02) }],
  18: [{ f: 1447, s: SC(1447) }],
  // 19 back in harbour: the towers come down, the masts and sails go back up
  19: [{ f: 1617, s: cam(1617, L([S0 + 26, 2.6, HW + 24]), L([S0 - 4, 8.0, 2]), 46, 0.02, 0.0012, 0.002) }],
  // 20 golden: a schooner again at the quay, nearly a century goes by
  20: [{ f: 1732, s: crane(1732, L([S0 + 20, 2.0, HW + 16]), L([S0 + 14, 4.5, HW + 22]), L([S0 - 4, 8, 2]), 46, 60, -0.02) }],
  // 21 2018: a big tanker at sea; the rotors rise; cut low at the foot of a rotor, a sailor tiny beside it
  21: [{ f: 1789, s: cam(1789, Se([-20, 14, 50]), Se([50, 16, -60]), 50, -0.02, 0.0006, 0.001) },
    { f: W.thirty - 4, cut: true, s: rideT(21, [-6, TDECK + 1.8, 12], [-28, TDECK + 11, 0], 62, 0.03) }],
  // 22 golden: Flettner on the beach, the tanker sailing past behind him
  22: [{ f: 1944, s: cam(1944, Se([-1.0, 1.7, BEACH_Z + 0.8]), Se([16, 7, BEACH_Z + 100]), 50, 0.02, 0.0002, 0.0005) },
    { f: W.now - 4, cut: true, s: cam(W.now - 4, Se([-0.2, 2.1, BEACH_Z + 2.4]), Se([0.7, 2.4, BEACH_Z + 7]), 44, -0.03, 0.003, 0.008) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.off), 0.25], [T(W.chimneys), 0.25], [T(W.stared), 0.3], [T(W.newyork), 0.2], [T(W.dont), 0.3],
  [T(W.sideways), 0.25], [T(W.curves), 0.2], [T(W.shoved2), 0.25], [T(W.forward), 0.3], [T(W.fortyfive), 0.25], [T(W.down), 0.3],
  [T(W.tall2), 0.25], [T(W.on2), 0.3]];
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
  { f: 0, cInf: 5, focus: () => L([S0 + 15, 1.5, HW + 3.6]) }, { f: 113, cInf: 3 }, { f: 177, cInf: 13 }, { f: W.ship2 - 4, cInf: 3 },
  { f: 267, cInf: 4 }, { f: W.little - 4, cInf: 12 }, { f: 399, cInf: 3 }, { f: 477, cInf: 5 }, { f: 548, cInf: 4 }, { f: 590, cInf: 3 },
  { f: 762, cInf: 10 }, { f: 822, cInf: 12 }, { f: 922, cInf: 10 }, { f: 1366, cInf: 3 }, { f: 1447, cInf: 10 }, { f: 1617, cInf: 3 },
  { f: 1732, cInf: 3 }, { f: 1789, cInf: 3 }, { f: W.thirty - 4, cInf: 6 }, { f: 1944, cInf: 6, focus: () => Se([0.6, 1.8, BEACH_Z + 7]) }, { f: W.now - 4, cInf: 13 },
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
  { a: 0, b: 117, kit: "crates", pos: L([S0 + 17.5, 0.47, HW + 2.6]), s: 0.9, yaw: 0.4 },
  { a: 548, b: 594, kit: "post", pos: L([S0 + 18.5, 0.47, HW + 3.6]), s: 1.0 },
  { a: 0, b: 117, kit: "barrels", pos: L([S0 + 12.5, 0.47, HW + 2.6]), s: 0.9, yaw: 0.8 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 1: [60, 420], 2: [60, 420], 3: [60, 420], 5: [60, 420], 7: [60, 420], 8: [80, 700], 9: [60, 620], 10: [80, 700], 11: [80, 700], 17: [80, 700], 19: [60, 420], 20: [60, 420], 21: [80, 800], 22: [80, 800] };
