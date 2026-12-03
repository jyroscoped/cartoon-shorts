// Timeline of "Can Oil Stop a Storm?" (Franklin's teaspoon of oil on a pond): shots timed to the voice words
// (voice/franklin/words.json, frames = s x 30), the water posed per frame (waves, the calm oil slick, ship wakes),
// and the camera grammar of the earlier shorts: smootherstep glides 18-40 f, every hold creeps in, big reframes are
// cuts, impacts are 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 2040;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/franklin/words.json) ----------------
export const W = {
  benjamin: 0, franklin: 10, once: 30, flattened: 36, waves: 49, whole: 62, pond: 70, with: 83, teaspoon: 96, oil: 112,
  hes: 126, london: 133, famous: 154, scientist: 166, tests: 185, everything: 195,
  years: 214, sailing: 235, fleet: 250, noticed: 273, water: 284, behind: 292, two: 302, ships: 310, strangely: 323, smooth: 338,
  captains: 359, explanation: 373, cooks: 406, tipped: 424, greasy: 434, dishwater: 446, overboard: 461,
  and: 481, roman: 493, writer: 504, divers: 519, poured: 529, oil2: 539, sea: 553, so: 572, see: 582, bottom: 589,
  so2: 605, windy: 616, clapham: 633, common: 647, franklin2: 668, marches: 680, choppy: 700, pond2: 711, little: 724, oil3: 736,
  he: 746, pours: 748, near: 769, side: 775, wind: 798, blows: 806, straight: 817, back: 826, him: 836,
  he2: 845, walks: 847, way: 865, round: 871, to: 880, comes: 895, from: 904, tries: 921, again: 930,
  one: 944, teaspoon2: 949, it: 973, spreads: 975, spreads2: 990, until: 1004, perhaps: 1013, half: 1023, acre: 1031, lies: 1038, as: 1048, smooth2: 1051, mirror: 1068,
  luckily: 1082, worked: 1096, every: 1106, time: 1124,
  unluckily: 1140, everyone: 1159, nearby: 1170, started: 1195, carrying: 1205, oil4: 1220, inside: 1227, hollow: 1243, walking: 1254, stick: 1265, ready: 1283, pond3: 1300,
  you: 1318, wind2: 1332, makes: 1338, waves2: 1346, grabbing: 1359, skin: 1381, dragging: 1398, along: 1411,
  but: 1425, oil5: 1430, spreads3: 1438, impossibly: 1458, thin: 1477, film: 1485, wind3: 1511, cant: 1519, grip: 1531, on: 1538,
  its: 1550, trying: 1557, crumple: 1565, tablecloth: 1578, buttered: 1599, hand: 1609, you2: 1630, slide: 1639, straight2: 1649, off: 1658,
  more: 1671, hundred: 1679, later: 1698, lord: 1715, rayleigh: 1722, measured: 1730, thin2: 1746, film2: 1755, really: 1773,
  about: 1797, one2: 1803, molecule: 1809, thick: 1825, less: 1845, millionths: 1859, millimetre: 1874,
  so3: 1897, franklin3: 1900, calmed: 1913, half2: 1923, acre2: 1933, pond4: 1942, with2: 1961, layer: 1967, one3: 1976, molecule2: 1985, deep: 2001,
};

// ---------------- places ----------------
/** Clapham Common: grass, the choppy pond, trees and houses round it */
export const PARK: V3 = [0, D0, 0];
/** a London street, 1760s */
export const STREET: V3 = [0, D0, -700];
/** Franklin's study: books, a desk, bottles and a glass globe */
export const STUDY: V3 = [-900, D0, 300];
/** the open sea with the fleet */
export const SEA: V3 = [900, D0, -900];
/** the deck of one of the ships */
export const DECK: V3 = [900, D0, 900];
/** Lord Rayleigh's room, 1890: a long trough of water on the bench */
export const LAB: V3 = [-900, D0, -900];
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];
/** the pond (park local): centre and radii (m); near bank z = -5, far bank z = 29 */
export const POND = { x: 0, z: 12, rx: 22, rz: 17, y: 0.1 };
export const NEAR_AT: V3 = [-1.0, 0, -6.0];
export const FAR_AT: V3 = [0.2, 0, 30.4];
export const DESK_Y = 0.78;
export const TROUGH: V3 = [0.1, DESK_Y + 0.07, 0.56];
export const DECK_RAIL_Z = 2.6;
/** the five ships of the fleet (sea local x, z); the first two leave smooth wakes */
export const SHIPS: V3[] = [[-5.5, 0, 7], [6.5, 0, 13], [-13, 0, 34], [3, 0, 46], [17, 0, 36]];
export const shipDrift = (f: number) => (f - 215) * 0.018;
/** where Franklin is while walking round the pond (u 0 near bank .. 1 far bank, by the +x side) */
export const walkAt = (u: number): V3 => {
  const a = -Math.PI / 2 + Math.PI * clamp01(u);
  return [POND.x + (POND.rx + 1.6) * Math.cos(a), 0, POND.z + (POND.rz + 1.5) * Math.sin(a)];
};
export const walkU = (f: number) => (f < W.to - 3 ? 0.08 + 0.3 * ((f - 845) / (W.to - 848)) : 0.8 + 0.2 * smooth((f - (W.to - 3)) / (W.tries - W.to)));

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "london" | "fleet" | "deck" | "roman" | "march" | "pourNear" | "walk" | "spread" | "luckily" | "unluckily"
  | "windcard" | "filmcard" | "clothcard" | "rayleigh" | "molecard" | "finale";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 123, light: "day", crowd: "hook" },
  { id: 2, a: 123, b: 214, light: "day", crowd: "london" },
  { id: 3, a: 214, b: 357, light: "day", crowd: "fleet" },
  { id: 4, a: 357, b: 481, light: "day", crowd: "deck" },
  { id: 5, a: 481, b: 604, light: "day", crowd: "roman" },
  { id: 6, a: 604, b: 746, light: "day", crowd: "march" },
  { id: 7, a: 746, b: 845, light: "day", crowd: "pourNear" },
  { id: 8, a: 845, b: 943, light: "day", crowd: "walk" },
  { id: 9, a: 943, b: 1081, light: "day", crowd: "spread" },
  { id: 10, a: 1081, b: 1139, light: "day", crowd: "luckily" },
  { id: 11, a: 1139, b: 1317, light: "day", crowd: "unluckily" },
  { id: 12, a: 1317, b: 1424, light: "day", crowd: "windcard" },
  { id: 13, a: 1424, b: 1549, light: "day", crowd: "filmcard" },
  { id: 14, a: 1549, b: 1670, light: "day", crowd: "clothcard" },
  { id: 15, a: 1670, b: 1796, light: "lamp", crowd: "rayleigh" },
  { id: 16, a: 1796, b: 1896, light: "day", crowd: "molecard" },
  { id: 17, a: 1896, b: TOTAL, light: "golden", crowd: "finale" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 10, 5: 8, 6: 8, 12: 8, 13: 8, 14: 8, 15: 10, 16: 8, 17: 10 };
export const FLASH_AT = 123;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the water and props ----------------
/** a calm patch: a capsule from (ax, az) to (bx, bz) of radius r, in world metres */
export type Calm = [number, number, number, number, number];
export type PropPose = {
  amp: number;          // wave strength 0..1.5
  calm: Calm[];         // up to 3 calm patches
  oil: number;          // how visible the slick's coloured rim is 0..1
  trough: number;       // the slick spreading in Rayleigh's trough 0..1
  wind: number;         // tree sway 0..1
  shipZ: number;        // fleet drift (m)
  t: number;
};
const pk = (x: number, z: number, r: number): Calm => [PARK[0] + x, PARK[2] + z, PARK[0] + x, PARK[2] + z, r];
export const propPose = (id: number, f: number): PropPose => {
  const base: PropPose = { amp: 1, calm: [], oil: 0, trough: 0, wind: 0.4, shipZ: 0, t: f / FPS };
  switch (id) {
    case 1: { const u = smooth((f - (W.flattened - 3)) / 72); return { ...base, calm: u > 0 ? [pk(0, 2 + 8 * u, 0.2 + 25 * u)] : [], oil: u > 0 ? 1 : 0, wind: 0.6 }; }
    case 3: {
      const dz = shipDrift(f);
      const wake = (i: number): Calm => [SEA[0] + SHIPS[i][0], SEA[2] + SHIPS[i][2] + dz - 4.5, SEA[0] + SHIPS[i][0], SEA[2] + SHIPS[i][2] + dz - 38, 2.6 * smooth((f - 225) / 55) + 0.6];
      return { ...base, amp: 1.2, calm: [wake(0), wake(1)], shipZ: dz };
    }
    case 4: { const u = smooth((f - (W.overboard - 4)) / 20); return { ...base, amp: 1.2, calm: u > 0 ? [[DECK[0] + 0.9, DECK[2] + 6, DECK[0] + 2.5, DECK[2] + 8, 4 * u]] : [], oil: u }; }
    case 6: return { ...base, amp: 1.5, wind: 1 };
    case 7: {
      const u = smooth((f - (W.near - 6)) / 14), back = smooth((f - (W.wind - 3)) / 30);
      return { ...base, amp: 1.4, wind: 1, oil: u, calm: u > 0 ? [pk(0.2, -2.9 - 2.0 * back, 1.25 * u * (1 - 0.35 * back))] : [] };
    }
    case 8: return { ...base, amp: 1.4, wind: 1 };
    case 9: { const u = smooth((f - (W.it - 5)) / (W.mirror - W.it)); return { ...base, amp: 1.3, wind: 0.7, oil: u > 0 ? 1 : 0, calm: u > 0 ? [pk(0.2 - 0.2 * u, 28 - 18 * u, 0.5 + 21 * u)] : [] }; }
    case 10: return { ...base, calm: [pk(0, 10, 25)], oil: 0.5, wind: 0.2 };
    case 11: return { ...base, calm: [pk(0, 10, 25)], oil: 0.5, wind: 0.3 };
    case 15: return { ...base, trough: smooth((f - (W.measured - 5)) / 50) };
    case 17: { const u = smooth((f - (W.calmed - 5)) / 40); return { ...base, amp: 0.9, wind: 0.3, oil: 1, calm: [pk(0, 9, 6 + 19 * u)] }; }
    default: return base;
  }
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
const P = (d: V3): V3 => add3(PARK, d);
const ST = (d: V3): V3 => add3(STREET, d);
const SY = (d: V3): V3 => add3(STUDY, d);
const SE = (d: V3): V3 => add3(SEA, d);
const DK = (d: V3): V3 => add3(DECK, d);
const LB = (d: V3): V3 => add3(LAB, d);
const SC = (f0: number) => (f: number) => dolly(CARD_CAM, CARD_AT, pushK(f, f0, 0.0016), { fov: 40 });

// 1: hook: Franklin on the bank, the pond going flat; cut to the teaspoon
const S1a = (f: number) => dolly(P([0.8, 2.8, -13.0]), P([-1.05, 0.8, -2.0]), pushK(f, 0, 0.0022, 0.005), { fov: 52, roll: -0.03 });
const S1b = (f: number) => dolly(P([-0.1, 1.75, -10.2]), P([-1.42, 1.35, -6.0]), pushK(f, W.with - 3, 0.0026, 0.006), { fov: 42, roll: 0.04 });
// 2: London street, cut to the study
const S2a = (f: number) => dolly(ST([0.6, 1.9, -11]), ST([-0.3, 2.6, 6]), pushK(f, 119, 0.0026, 0.005), { fov: 54, roll: 0.02 });
const S2b = (f: number) => dolly(SY([0.7, 1.5, -2.3]), SY([0.0, 1.2, 1.1]), pushK(f, W.famous - 2, 0.0024, 0.005), { fov: 46, roll: -0.03 });
// 3: the fleet from high up, cut closer to the two smooth wakes
const S3a = (f: number) => dolly(SE([2, 19, -40]), SE([0, 0, 12]), pushK(f, 210, 0.0016), { fov: 50, roll: 0.02 });
const S3b = (f: number) => dolly(SE([5, 13, -25]), SE([0, 0, -1]), pushK(f, W.water - 3, 0.0022, 0.005), { fov: 48, roll: -0.04 });
// 4: on deck with the captain, cut to the cook at the rail
const S4a = (f: number) => dolly(DK([0.3, 1.75, -4.6]), DK([0.0, 1.4, 1.2]), pushK(f, 353, 0.0022, 0.005), { fov: 46, roll: 0.02 });
const S4b = (f: number) => dolly(DK([-2.6, 2.7, -2.3]), DK([0.8, 1.0, 2.4]), pushK(f, W.cooks - 3, 0.0022, 0.005), { fov: 48, roll: -0.04 });
// 6: Clapham Common, windy: Franklin marches up to the pond
const S6a = (f: number) => dolly(P([2.2, 2.6, -17]), P([0.0, 1.2, -4]), pushK(f, 600, 0.0018, 0.004), { fov: 52, roll: -0.04 });
const S6b = (f: number) => dolly(P([2.0, 1.9, -11.2]), P([-0.7, 1.25, -5.8]), pushK(f, W.choppy - 3, 0.0024, 0.005), { fov: 46, roll: 0.03 });
// 7: pours on the near side; it comes back
const S7a = (f: number) => dolly(P([4.2, 3, -10.5]), P([-1.3, 0.9, -5.3]), pushK(f, 742, 0.0022, 0.006), { fov: 46, roll: -0.03 });
// 8: the long march round, cut to the windward bank
const S8a = (f: number) => dolly(P([2, 27, -30]), P([15, 0, 6]), pushK(f, 841, 0.0018, 0.004), { fov: 50, roll: 0.03 });
const S8b = (f: number) => dolly(P([-1.6, 2.3, 21.5]), P([-0.15, 1.2, 30.4]), pushK(f, W.to - 3, 0.0024, 0.005), { fov: 48, roll: -0.03 });
// 9: one teaspoon; the slick spreading, then the mirror
const S9a = (f: number) => dolly(P([0.7, 2.5, 24.9]), P([-0.35, 0.95, 30.2]), pushK(f, 939, 0.003, 0.008), { fov: 42, roll: 0.04 });
const S9b = (f: number) => dolly(P([0, 35, -26]), P([0, 0, 12]), pushK(f, W.it - 3, 0.002), { fov: 50 });
const S9c = (f: number) => dolly(P([-3.0, 3.2, -15]), P([0.0, 1.0, 8]), pushK(f, W.as - 3, 0.0022, 0.005), { fov: 52, roll: -0.02 });
// 10: luckily
const S10a = (f: number) => dolly(P([0.9, 1.8, -11]), P([-1.4, 1.35, -6]), pushK(f, 1077, 0.003, 0.006), { fov: 44, roll: -0.04 });
// 11: everyone nearby; the hollow stick (card); ready for any pond: the puddle
const S11a = (f: number) => dolly(P([13, 2.2, -18.5]), P([12.45, 1.2, -9.5]), pushK(f, 1135, 0.002, 0.004), { fov: 50, roll: 0.03 });
const S11c = (f: number) => dolly(P([-10.2, 2.4, -17.5]), P([-11.6, 0.8, -11.0]), pushK(f, W.ready - 3, 0.003, 0.006), { fov: 48, roll: -0.04 });
// 15: Rayleigh's room, cut to the trough
const S15a = (f: number) => dolly(LB([-0.5, 1.7, -2.7]), LB([0.0, 1.25, 1.0]), pushK(f, 1665, 0.0024, 0.005), { fov: 48, roll: 0.02 });
const S15b = (f: number) => dolly(LB([0.55, 2.45, -1.4]), LB([0.05, 1.18, 0.75]), pushK(f, W.measured - 3, 0.0022, 0.005), { fov: 46, roll: -0.03 });
// 17: golden evening on the common: the half acre calm, then one molecule deep
const S17a = (f: number) => dolly(P([5.6, 4.6, -17.2]), P([-1.9, 1.0, -1]), pushK(f, 1891, 0.0018, 0.004), { fov: 52, roll: -0.03 });
const S17b = (f: number) => dolly(P([0.5, 2.1, -11.8]), P([-0.4, 1.5, -5.4]), pushK(f, W.with2 - 3, 0.0024, 0.005), { fov: 48, roll: 0.03 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: W.with - 3, cut: true, s: S1b }],
  2: [{ f: 119, s: S2a }, { f: W.famous - 2, cut: true, s: S2b }],
  3: [{ f: 210, s: S3a }, { f: W.water - 3, cut: true, s: S3b }],
  4: [{ f: 353, s: S4a }, { f: W.cooks - 3, cut: true, s: S4b }],
  5: [{ f: 477, s: SC(477) }],
  6: [{ f: 600, s: S6a }, { f: W.choppy - 3, cut: true, s: S6b }],
  7: [{ f: 742, s: S7a }],
  8: [{ f: 841, s: S8a }, { f: W.to - 3, cut: true, s: S8b }],
  9: [{ f: 939, s: S9a }, { f: W.it - 3, cut: true, s: S9b }, { f: W.as - 3, cut: true, s: S9c }],
  10: [{ f: 1077, s: S10a }],
  11: [{ f: 1135, s: S11a }, { f: W.oil4 - 3, cut: true, s: SC(W.oil4 - 3) }, { f: W.ready - 3, cut: true, s: S11c }],
  12: [{ f: 1313, s: SC(1313) }],
  13: [{ f: 1420, s: SC(1420) }],
  14: [{ f: 1545, s: SC(1545) }],
  15: [{ f: 1665, s: S15a }, { f: W.measured - 3, cut: true, s: S15b }],
  16: [{ f: 1792, s: SC(1792) }],
  17: [{ f: 1891, s: S17a }, { f: W.with2 - 3, cut: true, s: S17b }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.teaspoon), 0.3], [T(W.back), 0.45], [T(W.teaspoon2), 0.35], [T(W.off), 0.3], [T(W.deep), 0.35]];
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
  { f: 0, cInf: 4 },
  { f: W.with - 3, cInf: 13 },
  { f: 119, cInf: 2 },          // street
  { f: W.famous - 2, cInf: 10 },// study
  { f: 210, cInf: 0 },          // fleet aerial
  { f: 353, cInf: 8 },          // deck
  { f: 477, cInf: 10 },         // roman card
  { f: 600, cInf: 2 },
  { f: W.choppy - 3, cInf: 9 },
  { f: 742, cInf: 8 },
  { f: 841, cInf: 0 },
  { f: W.to - 3, cInf: 8 },
  { f: 939, cInf: 14 },         // teaspoon CU
  { f: W.it - 3, cInf: 0 },     // aerial
  { f: W.as - 3, cInf: 0 },
  { f: 1077, cInf: 13 },
  { f: 1135, cInf: 8 },
  { f: W.oil4 - 3, cInf: 10 },
  { f: W.ready - 3, cInf: 9 },
  { f: 1313, cInf: 10 },        // cards
  { f: 1665, cInf: 8 },
  { f: W.measured - 3, cInf: 11 },
  { f: 1792, cInf: 10 },
  { f: 1891, cInf: 2 },
  { f: W.with2 - 3, cInf: 9 },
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
  { a: 0, b: W.with - 3, kit: "plant_bushLarge", pos: add3(PARK, [2.9, 0, -9.2]), s: 1.2 },
  { a: 0, b: W.with - 3, kit: "grass_large", pos: add3(PARK, [-2.6, 0, -8.6]), s: 0.7 },
  { a: 600, b: W.choppy - 3, kit: "plant_bush", pos: add3(PARK, [-3.3, 0, -9.5]), s: 1.0 },
  { a: 1895, b: W.with2 - 3, kit: "plant_bush", pos: add3(PARK, [2.4, 0, -11.6]), s: 0.75 },
];
/** per-shot fog (near, far) override */
export const FOG_SHOT: Record<number, [number, number]> = { 3: [60, 420], 8: [60, 400], 9: [60, 400] };
