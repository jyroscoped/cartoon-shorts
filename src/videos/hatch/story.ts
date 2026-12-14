// Timeline of "Saved by Letting the Sea In" (1851: Wilhelm Bauer's iron submarine sinks to the bottom of Kiel harbour
// with Bauer, a carpenter and a blacksmith inside; the sea holds the hatch shut; Bauer opens the valves and lets the
// water in until the squeezed air pushes back as hard as the sea; the hatch swings open and the three shoot up with the
// escaping air; the boat is raised years later and is today the oldest submarine in the world): shots timed to the voice
// words (voice/hatch/words.json, frames = s x 30), the submarine posed per frame, and the camera grammar of the earlier
// shorts: smootherstep glides, every hold creeps in, big reframes are cuts, impacts are 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 2078;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/hatch/words.json) ----------------
export const W = {
  how: 0, escape: 10, sunken: 26, submarine: 38, you: 60, let: 63, sea: 69, in: 77,
  y1851: 92, german: 131, kiel: 153, young: 178, soldier: 185, wilhelm: 208, bauer: 223, built: 234, first: 252, submarines: 263,
  iron: 304, pushed: 334, muscle: 357, power: 367, first2: 389, dive: 407, bauer2: 427, two: 442, helpers: 447, carpenter: 464, blacksmith: 483,
  went: 505, down: 512, and: 526, kept: 530, going: 542, down2: 550, landed: 594, bottom: 612, harbour: 629,
  men: 647, pushed2: 655, hatch: 668, wouldnt: 687, move: 695, pushed3: 714, harder: 722, nothing: 735,
  whole: 757, sea2: 764, sitting: 778, top: 789, then: 808, bauer3: 812, terrifying: 826, idea: 844,
  open: 861, valves: 870, let2: 891, water: 897, in2: 907, his: 916, helpers2: 920, thought: 932, mad: 949,
  luckily: 964, bauer4: 975, understood: 989, something: 1000, didnt: 1014, unluckily: 1028, slow: 1047, waited: 1074, hours: 1083,
  freezing: 1099, water2: 1112, rose: 1120, around: 1130, you2: 1147, see: 1149, water3: 1161, outside: 1171, pressing: 1187, down3: 1199,
  hard: 1207, hatch2: 1224, air: 1246, inside: 1251, only: 1266, pushed4: 1277, back: 1286, little: 1294, like: 1309, open2: 1323, door: 1334,
  crowd: 1352, leaning: 1366, other: 1383, side: 1387, but: 1401, water4: 1410, came: 1419, squeezed: 1445, air2: 1462, smaller: 1474,
  space: 1486, squeezed2: 1511, air3: 1524, pushes: 1531, back2: 1542, harder2: 1550, when: 1566, push: 1571, inside2: 1580, matched: 1593,
  push2: 1604, outside2: 1612, crowd2: 1645, both: 1663, sides: 1670, door2: 1686, hatch3: 1701, swung: 1709, open3: 1717, all: 1741,
  three: 1747, men2: 1755, shot: 1763, surface: 1776, escaping: 1797, air4: 1811, first3: 1830, escape2: 1840, sunken2: 1857,
  submarine2: 1870, ever: 1893, recorded: 1899, and2: 1918, submarine3: 1922, pulled: 1954, up: 1963, years: 1967, later: 1975,
  today: 1990, oldest: 2006, submarine4: 2020, world: 2038,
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
/** open sea (kept, unused) */
export const SEA: V3 = [-700, D0, 1400];
export const CLIFF_Z = -250, BEACH_Z = -232, CITY_Z = 520;
/** the bottom of the harbour: the mud at UW y, the surface UW_H above it */
export const UW: V3 = [-2000, D0, -2000];
export const UW_H = 15;
/** inside the submarine: the hull's axis along x at y = IN_Y above the plank floor, radius IN_R; the hatch overhead at
 *  rel. x = HATCH_X, the valves on the back wall, the treadwheel aft at rel. x = WHEEL_X */
export const IN: V3 = [-1200, D0, 600];
export const IN_Y = 0.85, IN_R = 1.6, IN_L = 8.4, HATCH_X = 1.5, WHEEL_X = -2.6, VALVE_X = -0.3;
/** the museum hall */
export const MU: V3 = [-600, D0, -900];
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];

// ---------------- the submarine ----------------
/** our own iron boat: 8 m long, bow toward local -x, origin on the hull's centre line; RY / RZ the hull's half height /
 *  half width; the hatch turret near the bow at TUR_X */
export const SUB_L = 8, RY = 1.1, RZ = 0.95, TUR_X = -1.7, TUR_H = 0.5;
export type SubPose = { at: V3; yaw: number; pitch: number; roll: number; hatch: number; prop: number; rust: number; drip: number } | null;
const QUAY_X = STAITHE + 4, QUAY_Z = RIVER_W / 2 - 3.0;
/** where the boat rests on the harbour bottom (rel. UW) */
export const REST: V3 = [0, RY - 0.18, 0];
export const subAt = (id: number, f: number): SubPose => {
  const t = f / FPS, base = { yaw: 0, pitch: 0, roll: 0, hatch: 0, prop: 0, rust: 0, drip: 0 };
  const moored = (): SubPose => ({ ...base, at: [RIVER[0] + QUAY_X, D0 + WATER_Y - RY + 1.0 + 0.03 * Math.sin(t * 1.3), RIVER[2] + QUAY_Z], roll: 0.012 * Math.sin(t * 1.1), pitch: 0.006 * Math.sin(t * 0.9) });
  const rest = (hatch = 0): SubPose => ({ ...base, at: add3(UW, REST), roll: 0.05, pitch: -0.03, hatch });
  switch (id) {
    case 1: case 12: return rest();
    case 3: case 4: case 5: case 7: return moored();
    case 8: {
      // sinking from just under the surface; it keeps on going down (a steeper drop from "And kept")
      const u = (f - 499) / (566 - 499), y = UW_H - 2.4 - 6.2 * u - 1.6 * smooth((f - W.and) / 30);
      return { ...base, at: add3(UW, [-1.2 + 1.8 * u, y, 0]), pitch: 0.12 + 0.03 * Math.sin(t * 2.2), roll: 0.04 * Math.sin(t * 1.4), prop: t * 2 };
    }
    case 9: {
      // the last metres, then thump into the mud at "landed" (a little bounce and settle)
      const k = (f - W.landed) / 4, fall = f < W.landed ? 1 - smooth((f - 562) / (W.landed - 562)) : 0;
      const bump = f >= W.landed ? -0.12 * Math.exp(-k * 0.6) * Math.cos(k * 1.4) : 0;
      return { ...base, at: add3(UW, [0.7 * fall, REST[1] + 5.2 * fall * fall + bump, 0]), pitch: -0.03 + 0.1 * fall, roll: 0.05 * (1 - fall) };
    }
    case 22: return rest(smooth((f - W.hatch3 - 2) / 9));
    case 25: {
      // raised years later: hanging from the crane's chains, rising out of the water, streaming
      const u = smooth((f - 1918) / 70);
      return { ...base, at: [RIVER[0] + STAITHE - 14, D0 + WATER_Y - 0.6 + 2.6 * u, RIVER[2] - 1.2], yaw: 0.25, pitch: 0.06 * Math.sin(t * 1.2), roll: 0.03 * Math.sin(t * 0.8), rust: 1, drip: 1 - u * 0.3 };
    }
    case 26: return { ...base, at: [MU[0], D0 + 0.95 + RY, MU[2]], yaw: 0, rust: 0.7 };
    default: return null;
  }
};
/** a point in the boat's frame (x toward the stern, y up, z to starboard) in world space */
export const subPt = (id: number, f: number, d: V3): V3 => {
  const s = subAt(id, f)!;
  const c = Math.cos(s.yaw), sn = Math.sin(s.yaw), y = d[1] + d[2] * Math.sin(s.roll) - d[0] * Math.sin(s.pitch);
  return [s.at[0] + d[0] * c + d[2] * sn, s.at[1] + y, s.at[2] - d[0] * sn + d[2] * c];
};
/** inside: water level above the floor, the valve wheel's turn, the treadwheel's turn */
export type InPose = { level: number; valve: number; wheel: number; jet: number } | null;
export const inAt = (id: number, f: number): InPose => {
  const t = f / FPS;
  switch (id) {
    case 2: return { level: 0.04 + 0.08 * smooth((f - W.sea) / 30), valve: 2.4 * smooth((f - 56) / 14), wheel: 0, jet: f >= W.sea - 3 ? 1 : 0 };
    case 6: return { level: 0, valve: 0, wheel: t * 1.6, jet: 0 };
    case 10: case 11: case 13: return { level: 0, valve: 0, wheel: 0, jet: 0 };
    case 14: return { level: 0.12 * smooth((f - W.water) / 40), valve: 3.2 * smooth((f - W.open - 4) / 26), wheel: 0, jet: f >= W.water - 3 ? 1 : 0 };
    case 15: return { level: 0.14 + 0.06 * smooth((f - 916) / 48), valve: 3.2, wheel: 0, jet: 1 };
    case 16: return { level: 0.22 + 0.04 * smooth((f - 964) / 64), valve: 3.2, wheel: 0, jet: 1 };
    case 17: return { level: 0.3 + 0.95 * smooth((f - W.waited + 6) / 80), valve: 3.2, wheel: 0, jet: 0.6 };
    default: return null;
  }
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "letin" | "kiel" | "bauer" | "iron" | "muscle" | "helpers" | "down" | "landed" | "push" | "harder" | "whole"
  | "idea" | "valves" | "mad" | "luckily" | "waited" | "presscard" | "doorcard" | "squeezecard" | "bothcard" | "swung" | "surface" | "first"
  | "raised" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 58, light: "night", crowd: "hook" },
  { id: 2, a: 58, b: 87, light: "lamp", crowd: "letin" },
  { id: 3, a: 87, b: 200, light: "day", crowd: "kiel" },
  { id: 4, a: 200, b: 288, light: "day", crowd: "bauer" },
  { id: 5, a: 288, b: 330, light: "day", crowd: "iron" },
  { id: 6, a: 330, b: 383, light: "lamp", crowd: "muscle" },
  { id: 7, a: 383, b: 503, light: "day", crowd: "helpers" },
  { id: 8, a: 503, b: 566, light: "night", crowd: "down" },
  { id: 9, a: 566, b: 645, light: "night", crowd: "landed" },
  { id: 10, a: 645, b: 712, light: "lamp", crowd: "push" },
  { id: 11, a: 712, b: 755, light: "lamp", crowd: "harder" },
  { id: 12, a: 755, b: 808, light: "night", crowd: "whole" },
  { id: 13, a: 808, b: 861, light: "lamp", crowd: "idea" },
  { id: 14, a: 861, b: 916, light: "lamp", crowd: "valves" },
  { id: 15, a: 916, b: 964, light: "lamp", crowd: "mad" },
  { id: 16, a: 964, b: 1028, light: "lamp", crowd: "luckily" },
  { id: 17, a: 1028, b: 1147, light: "lamp", crowd: "waited" },
  { id: 18, a: 1147, b: 1306, light: "day", crowd: "presscard" },
  { id: 19, a: 1306, b: 1401, light: "day", crowd: "doorcard" },
  { id: 20, a: 1401, b: 1566, light: "day", crowd: "squeezecard" },
  { id: 21, a: 1566, b: 1699, light: "day", crowd: "bothcard" },
  { id: 22, a: 1699, b: 1770, light: "night", crowd: "swung" },
  { id: 23, a: 1770, b: 1823, light: "day", crowd: "surface" },
  { id: 24, a: 1823, b: 1918, light: "day", crowd: "first" },
  { id: 25, a: 1918, b: 1990, light: "golden", crowd: "raised" },
  { id: 26, a: 1990, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 10, 8: 10, 12: 10, 18: 10, 19: 8, 20: 8, 21: 8, 22: 10, 24: 10, 25: 12, 26: 12 };
export const FLASH_AT = 87;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the posed props ----------------
export type PropPose = { t: number; id: number; f: number; sub: SubPose; inside: InPose };
export const propPose = (id: number, f: number): PropPose => {
  return { t: f / FPS, id, f, sub: subAt(id, f), inside: inAt(id, f) };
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
/** a slow crane between two positions, the target gliding too */
const crane = (f0: number, p0: V3, p1: V3, l0: V3, l1: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur), m = (a: V3, b: V3) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u] as V3;
  return { pos: m(p0, p1), look: m(l0, l1), fov, roll };
};
/** a camera following the boat (offsets in the boat's own frame) */
const follow = (id: number, dp: V3, dl: V3, fov: number, roll = 0) => (f: number) => {
  const s = subAt(id, f)!;
  return { pos: add3(s.at, dp), look: add3(s.at, dl), fov, roll };
};
const HW = RIVER_W / 2, S0 = STAITHE;
const L = (d: V3): V3 => add3(RIVER, d), U = (d: V3): V3 => add3(UW, d), I = (d: V3): V3 => add3(IN, d), M = (d: V3): V3 => add3(MU, d);
const Q = (x: number, y: number, z: number): V3 => L([S0 + x, y, z]);

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: the iron boat lying on the bottom of the harbour, light from far above, a slow push in
  1: [{ f: 0, s: cam(0, U([-6.6, 2.4, 15.5]), U([-0.3, 2.4, 0]), 44, -0.03, 0.003, 0.006) }],
  // 2 inside: Bauer at the valve wheel, the sea spraying in; the two helpers behind
  2: [{ f: 54, s: cam(54, I([VALVE_X + 0.35, 1.45, 2.4]), I([VALVE_X - 0.05, 1.15, -0.9]), 50, 0.02, 0.003, 0.008) }],
  // 3 Kiel harbour in 1851: along the quay, ships and warehouses, the iron boat moored in the foreground
  3: [{ f: 83, s: crane(83, Q(15, 4.6, HW + 10), Q(12.5, 3.6, HW + 8.6), Q(1, 0.9, HW - 4), Q(1, 0.9, HW - 4), 48, 110, -0.02) }],
  // 4 Bauer on the quay beside his boat, proud
  4: [{ f: 196, s: cam(196, Q(4.6, 0.95, HW + 4.4), Q(3.2, 1.65, HW + 1.6), 44, 0.02, 0.0024, 0.006) }],
  // 5 the iron hull close up (rivets, plates); Bauer knocks on it
  5: [{ f: 284, s: cam(284, Q(6.4, 2.0, HW + 5.6), Q(3.4, 0.95, HW - 1.2), 46, -0.03, 0.003, 0.008) }],
  // 6 inside, aft: the treadwheel turning the propeller shaft, the blacksmith walking it
  6: [{ f: 326, s: cam(326, I([WHEEL_X + 1.5, 1.3, 4.4]), I([WHEEL_X + 0.4, 1.05, 0]), 50, 0.02, 0.0024, 0.006) }],
  // 7 the two helpers join Bauer on the quay, the boat behind
  7: [{ f: 379, s: cam(379, Q(4.2, 1.9, HW + 10.8), Q(3.4, 1.25, HW + 1.8), 48, 0.0, 0.0018, 0.004) }],
  // 8 under the water: following the boat down (from the side, a little below)
  8: [{ f: 499, s: follow(8, [2.6, 0.4, 11.5], [0.2, -0.4, 0], 48, 0.03) }],
  // 9 the bottom: the boat comes down into the mud with a puff of silt
  9: [{ f: 562, s: cam(562, U([4.6, 1.3, 11.0]), U([0, 1.5, 0]), 46, -0.03, 0.002, 0.004) }],
  // 10 inside under the hatch: the two helpers push up on the lid
  10: [{ f: 641, s: cam(641, I([HATCH_X - 0.4, 1.05, 3.0]), I([HATCH_X, 1.75, -0.1]), 52, 0.02, 0.0024, 0.006) }],
  // 11 closer, from lower: pushing harder, red-faced; nothing
  11: [{ f: 708, s: cam(708, I([HATCH_X + 0.3, 0.55, 2.15]), I([HATCH_X, 1.95, -0.1]), 54, -0.03, 0.003, 0.008) }],
  // 12 the whole sea sitting on top: crane up from the boat on the bottom toward the far bright surface
  12: [{ f: 751, s: crane(751, U([-1.8, 1.4, 9.5]), U([-1.8, 9.5, 15]), U([-0.4, 2.0, 0]), U([-0.4, 5.0, 0]), 48, 50) }],
  // 13 Bauer in the lantern light: a terrifying idea
  13: [{ f: 804, s: cam(804, I([0.6, 1.45, 2.1]), I([0.25, 1.4, -0.4]), 44, 0.02, 0.003, 0.008) }],
  // 14 the valve wheel: Bauer spins it, the water jets in
  14: [{ f: 857, s: cam(857, I([VALVE_X + 0.45, 1.35, 2.5]), I([VALVE_X + 0.05, 1.1, -1.0]), 48, -0.02, 0.003, 0.008) }],
  // 15 the helpers: he's gone mad
  15: [{ f: 912, s: cam(912, I([HATCH_X - 0.1, 1.4, 2.6]), I([HATCH_X - 0.3, 1.25, -0.4]), 48, 0.03, 0.003, 0.008) }],
  // 16 Bauer calm, he knows something
  16: [{ f: 960, s: cam(960, I([0.15, 1.5, 3.4]), I([-0.05, 1.7, -0.5]), 46, -0.02, 0.003, 0.008) }],
  // 17 hours: the freezing water rising round all three, wide from the cutaway side
  17: [{ f: 1024, s: cam(1024, I([0.65, 1.25, 4.6]), I([0.65, 1.2, -0.4]), 48, 0.0, 0.0014, 0.003) }],
  18: [{ f: 1143, s: SC(1143) }],
  19: [{ f: 1302, s: SC(1302) }],
  20: [{ f: 1397, s: SC(1397) }],
  21: [{ f: 1562, s: SC(1562) }],
  // 22 the hatch swings open: a burst of air, the three shoot up past the lens toward the light
  22: [{ f: 1695, s: cam(1695, U([TUR_X - 3.4, 2.6, 5.4]), U([TUR_X, 3.4, 0]), 52, 0.03, 0.002, 0.004) },
    { f: W.all - 4, cut: true, s: crane(W.all - 4, U([TUR_X - 2.6, 4.0, 5.6]), U([TUR_X - 2.6, 9.0, 5.6]), U([TUR_X, 6.0, 0]), U([TUR_X, 12.5, 0]), 54, 30) }],
  // 23 the surface of the harbour: SPLASH, three heads come up gasping
  23: [{ f: 1766, s: cam(1766, L([S0 - 6, 1.5, 6.5]), L([S0 - 9, 0.7, -1.2]), 48, -0.02, 0.002, 0.005) }],
  // 24 on the quay, dripping: the first escape ever recorded; the people of Kiel cheer
  24: [{ f: 1819, s: cam(1819, Q(-3.0, 1.7, HW + 10.4), Q(-3.6, 1.3, HW + 2.2), 50, 0.02, 0.0018, 0.004) }],
  // 25 golden, years later: the floating crane lifts the boat out of the harbour, streaming
  25: [{ f: 1914, s: crane(1914, Q(2, 2.0, HW + 12), Q(0, 2.6, HW + 10.5), Q(-14, 2.6, -1), Q(-14, 3.8, -1), 46, 70, -0.02) }],
  // 26 golden: the museum hall, the old iron boat on its cradle, visitors; the oldest submarine in the world
  26: [{ f: 1986, s: crane(1986, M([5.6, 1.9, 11.0]), M([4.4, 1.8, 9.6]), M([0.4, 1.7, 0]), M([0.2, 1.7, 0]), 50, 80, 0.02) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.sunken), 0.2], [T(W.sea), 0.3], [T(W.kiel), 0.15], [T(W.iron), 0.3], [T(W.landed), 0.5], [T(W.wouldnt), 0.25],
  [T(W.nothing), 0.3], [T(W.idea), 0.25], [T(W.water), 0.3], [T(W.mad), 0.25], [T(W.pressing), 0.2], [T(W.swung), 0.4], [T(W.surface), 0.35],
  [T(W.recorded), 0.25], [T(W.world), 0.3]];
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
  { f: 0, cInf: 4 }, { f: 54, cInf: 12 }, { f: 83, cInf: 4 }, { f: 196, cInf: 10 }, { f: 284, cInf: 10 }, { f: 326, cInf: 12 }, { f: 379, cInf: 8 },
  { f: 499, cInf: 4 }, { f: 562, cInf: 4 }, { f: 641, cInf: 12 }, { f: 751, cInf: 3 }, { f: 804, cInf: 13 }, { f: 1024, cInf: 8 }, { f: 1143, cInf: 10 },
  { f: 1695, cInf: 4 }, { f: 1766, cInf: 6 }, { f: 1819, cInf: 9 }, { f: 1914, cInf: 4 }, { f: 1986, cInf: 6 },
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
  { a: 83, b: 200, kit: "crates", pos: Q(12.6, 0.47, HW + 5.2), s: 0.9, yaw: 0.4 },
  { a: 379, b: 503, kit: "barrels", pos: Q(6.6, 0.47, HW + 5.8), s: 0.9, yaw: 0.8 },
  { a: 0, b: 58, kit: "weed", pos: U([-4.6, 0, 7.6]), s: 0.55 },
  { a: 562, b: 645, kit: "rocks", pos: U([3.4, 0, 7.4]), s: 0.8 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides; thick water under the harbour */
export const FOG_SHOT: Record<number, [number, number]> = { 1: [4, 46], 8: [4, 40], 9: [4, 46], 12: [5, 48], 22: [4, 44], 3: [60, 420], 23: [60, 420], 24: [60, 420], 25: [60, 420] };
void I; void M;
