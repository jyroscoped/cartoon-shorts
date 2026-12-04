// Timeline of "A Thermometer for Two" (Joule takes a thermometer on his 1847 honeymoon to measure waterfalls): shots
// timed to the voice words (voice/honeymoon/words.json, frames = s x 30), the props posed per frame (the plunge pool,
// the waterfalls, the paddle-wheel apparatus and its thermometer), and the camera grammar of the earlier shorts:
// smootherstep glides 18-40 f, every hold creeps in, big reframes are cuts, impacts are 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 1950;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/honeymoon/words.json) ----------------
export const W = {
  y1847: 2, scientist: 46, packed: 62, thermometer: 70, honeymoon: 92, temperature: 124, waterfalls: 140,
  james: 165, joule: 171, brewers: 185, manchester: 206, stubborn: 241, idea: 250, movement: 273, heat: 297,
  tested: 314, paddles: 329, churning: 340, spin: 368, long: 377, warms: 405, up: 416,
  very: 424, very2: 431, slightly: 438,
  so: 455, reckons: 467, falls: 499, long2: 510, warmer: 534, bottom: 548, top: 565,
  maths: 584, drop: 605, eight: 616, seventeen: 632, feet: 642, whole: 680, degree: 685,
  even: 699, niagara: 704, falls2: 716, river: 742, fifth: 764, degree2: 774,
  august: 790, marries: 807, amelia: 816, grimes: 825, newlyweds: 850, head: 862, alps: 873,
  snowy: 888, peaks: 895, fresh: 912, mountain: 919, air: 927, and: 933, waterfalls2: 938, lots: 961, lots2: 974, waterfalls3: 984,
  on: 1008, road: 1012, meet: 1024, another: 1030, scientist2: 1041, joule2: 1065, explains: 1072, measuring: 1100, falls3: 1112,
  luckily: 1131, alps2: 1146, plenty: 1154, waterfalls4: 1166,
  unluckily: 1189, no: 1214, record: 1220, reading: 1242,
  you: 1257, falling: 1267, picks: 1285, speed: 1294, when: 1318, crashes: 1323, speed2: 1354, scrambled: 1368, tiny: 1384, jiggles: 1393,
  tiny2: 1412, jiggles2: 1420, exactly: 1435, heat2: 1450,
  like: 1471, bending: 1475, paperclip: 1483, back: 1494, forth: 1502, fast: 1509, warm: 1536,
  joules: 1552, careful: 1563, measurements: 1571, prove: 1589, energy: 1602, never: 1612, disappears: 1618, just: 1647, changes: 1652, form: 1662,
  today: 1676, unit: 1688, energy2: 1698, named: 1710, him: 1722, joule3: 1739,
  so2: 1755, every: 1760, food: 1764, label: 1773, counts: 1783, kilojoules: 1791, quietly: 1816, honouring: 1828, man: 1838, took: 1857, thermometer2: 1862, honeymoon2: 1884,
};

// ---------------- places ----------------
/** the Alpine valley: a meadow, a road, a plunge pool under a rock wall with three waterfalls, snowy peaks behind */
export const VALLEY: V3 = [0, D0, 0];
/** a Manchester street, 1840s: brick houses, a brewery chimney, a church at the end */
export const STREET: V3 = [0, D0, -700];
/** Joule's workshop: the paddle-wheel apparatus on the bench */
export const SHOP: V3 = [-900, D0, 300];
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];
/** the plunge pool (valley local): centre and radii (m); near bank z = -1.5, far bank z = 17.5 against the rock wall */
export const POND = { x: 0, z: 8, rx: 13, rz: 9.5, y: 0.1 };
/** the rock wall's face (valley local z) and the three falls: [x, top y, width] */
export const CLIFF_Z = 18.2;
export const FALLS: [number, number, number][] = [[0, 22, 5.2], [-15.5, 15, 2.6], [17, 18.5, 3.0]];
/** where the couple stand on the near bank, and on the road */
export const NEAR_AT: V3 = [-0.6, 0, -2.6];
export const AMELIA_AT: V3 = [-1.85, 0, -2.9];
export const ROAD_Z = -6.5;
export const BENCH_Y = 0.82;
/** the apparatus on the bench (shop local): the copper vessel, its thermometer, the two pulleys */
export const VESSEL: V3 = [0, BENCH_Y, 0.55];
export const THERMO_TOP = BENCH_Y + 0.62;

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "street" | "shop" | "fallcard" | "niagara" | "wedding" | "alps" | "road" | "luckily" | "unluckily"
  | "jigglecard" | "heatcard" | "clipcard" | "lamp" | "medal" | "finale";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 163, light: "day", crowd: "hook" },
  { id: 2, a: 163, b: 238, light: "day", crowd: "street" },
  { id: 3, a: 238, b: 453, light: "day", crowd: "shop", pool: 0.3 },
  { id: 4, a: 453, b: 697, light: "day", crowd: "fallcard" },
  { id: 5, a: 697, b: 786, light: "day", crowd: "niagara" },
  { id: 6, a: 786, b: 886, light: "day", crowd: "wedding" },
  { id: 7, a: 886, b: 1006, light: "day", crowd: "alps" },
  { id: 8, a: 1006, b: 1129, light: "day", crowd: "road" },
  { id: 9, a: 1129, b: 1187, light: "day", crowd: "luckily" },
  { id: 10, a: 1187, b: 1255, light: "day", crowd: "unluckily" },
  { id: 11, a: 1255, b: 1407, light: "day", crowd: "jigglecard" },
  { id: 12, a: 1407, b: 1466, light: "day", crowd: "heatcard" },
  { id: 13, a: 1466, b: 1550, light: "day", crowd: "clipcard" },
  { id: 14, a: 1550, b: 1674, light: "lamp", crowd: "lamp" },
  { id: 15, a: 1674, b: 1753, light: "day", crowd: "medal" },
  { id: 16, a: 1753, b: TOTAL, light: "golden", crowd: "finale" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 8, 4: 8, 5: 8, 6: 8, 7: 10, 11: 8, 12: 8, 13: 8, 14: 10, 15: 8, 16: 10 };
export const FLASH_AT = 163;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the posed props ----------------
export type PropPose = {
  amp: number;      // pool ripple strength 0..1.5
  t: number;
  spin: number;     // paddle axle angle (rad)
  drop: number;     // the weights' fall 0 (raised) .. 1 (down)
  mercury: number;  // the vessel thermometer's red column 0..1
  spray: number;    // the main fall's spray cloud 0..1.5
};
/** the weights fall over 4.5 s; the paddles turn 9 times per metre of fall */
const run = (f: number, f0: number, dur: number) => smooth((f - f0) / dur);
export const propPose = (id: number, f: number): PropPose => {
  const base: PropPose = { amp: 1, t: f / FPS, spin: 0, drop: 0, mercury: 0.42, spray: 1 };
  switch (id) {
    case 3: {
      const d = run(f, W.tested - 6, W.very - W.tested + 4);
      return { ...base, drop: d, spin: d * 52, mercury: 0.42 + 0.018 * smooth((f - (W.slightly - 2)) / 14) };
    }
    case 10: return { ...base, spray: 1.5 };
    case 14: { const d = run(f, W.careful, 110); return { ...base, drop: 0.15 + 0.6 * d, spin: (0.15 + 0.6 * d) * 52 }; }
    case 16: return { ...base, amp: 0.8 };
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
const P = (d: V3): V3 => add3(VALLEY, d);
const ST = (d: V3): V3 => add3(STREET, d);
const SH = (d: V3): V3 => add3(SHOP, d);
const SC = (f0: number) => (f: number) => dolly(CARD_CAM, CARD_AT, pushK(f, f0, 0.0016), { fov: 40 });

// 1: hook: the couple on the bank under the big fall; cut to Joule with the thermometer; he points at the falls
const S1a = (f: number) => dolly(P([2.6, 2.0, -15.5]), P([-0.9, 4.4, 4]), pushK(f, 0, 0.0022, 0.005), { fov: 52, roll: -0.03 });
const S1b = (f: number) => dolly(P([-0.05, 1.72, -9.1]), P([-1.22, 1.38, -2.75]), pushK(f, W.thermometer - 3, 0.0026, 0.006), { fov: 46, roll: 0.04 });
// 2: a Manchester street, the brewery chimney
const S2a = (f: number) => dolly(ST([0.8, 1.8, -11]), ST([-0.6, 3.4, 6]), pushK(f, 159, 0.0026, 0.005), { fov: 54, roll: 0.02 });
// 3: the workshop: Joule's idea; the apparatus; the thermometer close up
const S3a = (f: number) => dolly(SH([0.75, 1.55, -2.5]), SH([0.25, 1.3, 1.1]), pushK(f, 234, 0.0024, 0.005), { fov: 46, roll: -0.03 });
const S3b = (f: number) => dolly(SH([0.9, 1.75, -1.55]), SH([0.0, 1.05, 0.6]), pushK(f, W.tested - 3, 0.0022, 0.005), { fov: 48, roll: 0.03 });
const S3c = (f: number) => dolly(SH([0.21, BENCH_Y + 0.44, 0.1]), SH([0.1, BENCH_Y + 0.43, 0.55]), pushK(f, W.very - 3, 0.003, 0.008), { fov: 40, roll: -0.05 });
// 6: the church door, petals; cut to the road into the Alps
const S6a = (f: number) => dolly(ST([1.0, 1.9, 46.2]), ST([0.0, 1.7, 56.6]), pushK(f, 782, 0.0024, 0.005), { fov: 50, roll: 0.03 });
const S6b = (f: number) => dolly(P([-18, 3.6, -16]), P([-6, 2.6, 4]), pushK(f, W.newlyweds - 3, 0.002, 0.004), { fov: 52, roll: -0.03 });
// 7: snowy peaks from high up; the couple breathing it in; the falls, lots of them
const S7a = (f: number) => dolly(P([4, 34, -60]), P([0, 40, 80]), pushK(f, 882, 0.0016), { fov: 50, roll: 0.02 });
const S7b = (f: number) => dolly(P([-0.7, 1.7, -7.4]), P([-1.3, 1.45, -2.8]), pushK(f, W.fresh - 3, 0.0024, 0.005), { fov: 44, roll: -0.04 });
const S7c = (f: number) => dolly(P([-0.4, 2.5, -12.6]), P([-1.7, 5.6, 10]), pushK(f, W.waterfalls2 - 3, 0.002, 0.005), { fov: 58, roll: 0.03 });
// 8: on the road they meet Thomson; Joule explains, pointing at the falls
const S8a = (f: number) => dolly(P([2.9, 1.75, -14.6]), P([2.75, 1.3, -6.5]), pushK(f, 1002, 0.0022, 0.005), { fov: 48, roll: 0.03 });
const S8b = (f: number) => dolly(P([3.4, 1.65, -11.9]), P([3.05, 1.4, -6.4]), pushK(f, W.measuring - 3, 0.0026, 0.006), { fov: 44, roll: -0.04 });
// 9: luckily: the wide valley, the falls, the couple small on the bank
const S9a = (f: number) => dolly(P([-6, 4.2, -15]), P([0.5, 4.5, 8]), pushK(f, 1125, 0.002, 0.005), { fov: 56, roll: -0.02 });
// 10: unluckily: at the foot of the fall in the spray
const S10a = (f: number) => dolly(P([-1.55, 1.78, 9.2]), P([-2.85, 1.4, 14.6]), pushK(f, 1183, 0.0024, 0.004), { fov: 44, roll: 0.03 });
// 14: the workshop at night, the lamp
const S14a = (f: number) => dolly(SH([-0.75, 1.55, -2.5]), SH([-0.2, 1.2, 0.9]), pushK(f, 1546, 0.0024, 0.005), { fov: 46, roll: 0.03 });
const S14b = (f: number) => dolly(SH([0.3, 1.5, -1.5]), SH([-0.25, 1.3, 0.9]), pushK(f, W.just - 3, 0.0026, 0.005), { fov: 44, roll: -0.03 });
// 16: golden evening at the pool; then Joule and Amelia, thermometer raised
const S16a = (f: number) => dolly(P([-5.4, 3.0, -15.5]), P([0.2, 4.2, 6]), pushK(f, 1749, 0.0018, 0.004), { fov: 54, roll: 0.03 });
const S16b = (f: number) => dolly(P([-0.75, 1.75, -9.0]), P([-1.22, 1.42, -2.75]), pushK(f, W.man - 3, 0.0026, 0.006), { fov: 46, roll: -0.03 });
// the closing shot: a slow crane back and up from the couple to the golden falls
const S16c = (f: number) => dolly(P([-0.9, 3.6, -8.5]), P([-1.1, 3.0, 4.0]), pushK(f, W.honeymoon2 + 16, -0.011), { fov: 50, roll: 0.02 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: W.thermometer - 3, cut: true, s: S1b }],
  2: [{ f: 159, s: S2a }],
  3: [{ f: 234, s: S3a }, { f: W.tested - 3, cut: true, s: S3b }, { f: W.very - 3, cut: true, s: S3c }],
  4: [{ f: 449, s: SC(449) }],
  5: [{ f: 693, s: SC(693) }],
  6: [{ f: 782, s: S6a }, { f: W.newlyweds - 3, cut: true, s: S6b }],
  7: [{ f: 881, s: S7a }, { f: W.fresh - 3, cut: true, s: S7b }, { f: W.waterfalls2 - 3, cut: true, s: S7c }],
  8: [{ f: 1002, s: S8a }, { f: W.measuring - 3, cut: true, s: S8b }],
  9: [{ f: 1125, s: S9a }],
  10: [{ f: 1183, s: S10a }],
  11: [{ f: 1251, s: SC(1251) }],
  12: [{ f: 1403, s: SC(1403) }],
  13: [{ f: 1462, s: SC(1462) }],
  14: [{ f: 1545, s: S14a }, { f: W.just - 3, cut: true, s: S14b }],
  15: [{ f: 1670, s: SC(1670) }],
  16: [{ f: 1748, s: S16a }, { f: W.man - 3, cut: true, s: S16b }, { f: W.honeymoon2 + 16, cut: true, s: S16c }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.idea), 0.3], [T(W.whole), 0.3], [T(W.lots2), 0.3], [T(W.crashes), 0.35], [T(W.joule3), 0.3], [T(W.honeymoon2), 0.35]];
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
  { f: 0, cInf: 3 },
  { f: W.thermometer - 3, cInf: 16 },
  { f: 159, cInf: 2 },             // street
  { f: 234, cInf: 10 },            // workshop
  { f: W.tested - 3, cInf: 9 },
  { f: W.very - 3, cInf: 16 },     // thermometer ECU
  { f: 449, cInf: 10 },            // cards
  { f: 782, cInf: 9 },             // church door
  { f: W.newlyweds - 3, cInf: 0 }, // the road, wide
  { f: 881, cInf: 0 },             // peaks
  { f: W.fresh - 3, cInf: 12 },
  { f: W.waterfalls2 - 3, cInf: 0 },
  { f: 1002, cInf: 7 },
  { f: W.measuring - 3, cInf: 11 },
  { f: 1125, cInf: 0 },
  { f: 1183, cInf: 14 },
  { f: 1251, cInf: 10 },           // cards
  { f: 1545, cInf: 9 },            // lamp
  { f: W.just - 3, cInf: 11 },
  { f: 1670, cInf: 10 },
  { f: 1748, cInf: 2 },
  { f: W.man - 3, cInf: 16 },
  { f: W.honeymoon2 + 16, cInf: 5 },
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
  { a: 0, b: W.thermometer - 3, kit: "plant_bushLarge", pos: add3(VALLEY, [4.4, 0, -9.0]), s: 1.3 },
  { a: 0, b: W.thermometer - 3, kit: "grass_large", pos: add3(VALLEY, [-2.2, 0, -9.4]), s: 0.7 },
  { a: 1002, b: W.measuring - 3, kit: "plant_bush", pos: add3(VALLEY, [0.6, 0, -10.6]), s: 0.9 },
  { a: 1125, b: 1187, kit: "tree_cone", pos: add3(VALLEY, [-9.5, 0, -10]), s: 6.5 },
  { a: 1748, b: W.man - 3, kit: "plant_bush", pos: add3(VALLEY, [-3.6, 0, -11.2]), s: 0.9 },
];
/** per-shot fog (near, far) override: the valley shots see the peaks through a long haze */
export const FOG_SHOT: Record<number, [number, number]> = { 1: [60, 900], 6: [60, 900], 7: [80, 1000], 8: [60, 900], 9: [60, 900], 10: [60, 900], 16: [80, 900] };
