// Timeline of "The Repairman Who Took a Walk" (Glasgow, 1760s: James Watt, the university's instrument maker, is handed
// its broken model steam engine; he sees that the cold spray that makes each stroke also chills the cylinder, so the
// next puff of steam is wasted warming it again; on a Sunday walk on Glasgow Green in 1765 the answer hits him: cool
// the steam somewhere else; the explainer cards (an oven with snow thrown in after every cake; the cake waiting; the
// separate cold box; a big coal pile and a small one); engines in mines and mills; his name on every light bulb):
// shots timed to the voice words (voice/condenser/words.json, frames = s x 30), the model engine posed per frame.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 1925;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/condenser/words.json) ----------------
export const W = {
  steam: 2, engine: 10, built: 27, world: 43, terrible: 72, habit: 82, wasted: 98, coal: 123,
  y1760s: 142, young: 178, instrument: 186, named: 213, james: 218, watt: 224, handed: 237, broken: 246, model: 256,
  belonged: 282, university: 301, glasgow: 319, fixed: 342, ran: 360, strokes: 377, wheezed: 399, stop: 410,
  boiler: 427, simply: 436, fast: 464, enough: 473, watched: 498, closely: 505, every: 522, stroke: 528, cold: 544, water: 554,
  sprayed: 566, cylinder: 582, turn: 605, back: 622, push: 656, but: 668, chilled: 689, next: 723, puff: 728, wasted2: 748,
  warming: 772, again: 787, heat: 801, cool: 805, heat2: 812, cool2: 818, day: 831, long: 834, puzzled: 853, months: 872,
  sunday: 902, y1765: 928, walk: 978, green: 1004, halfway: 1022, park: 1041, answer: 1061, hit: 1067,
  luckily: 1083, simple: 1099, cool3: 1115, somewhere: 1132, else: 1141, unluckily: 1155, real: 1190, engine2: 1201, took2: 1211, ten: 1225, years: 1236,
  see: 1256, baking: 1272, cakes: 1281, oven: 1294, throwing: 1317, snow: 1328, cake: 1357, wait: 1393, oven2: 1416, heats: 1421,
  gave: 1448, cold2: 1474, box: 1484, condenser: 1510, stay: 1554, hot: 1558, time: 1572, quarter: 1635, coal2: 1648,
  pumped: 1671, mines: 1678, spun: 1692, mills: 1701, britain: 1717, broken2: 1750, model2: 1759, sunday2: 1784, walk2: 1794,
  today: 1810, name: 1822, printed: 1834, every2: 1858, light: 1866, bulb: 1872, watts: 1884,
};

// ---------------- places ----------------
/** the old College of Glasgow (sets.ts buildStreet: fronts face +z at z = 0, the tower over the gate at x = 0) */
export const HOME: V3 = [0, D0, 0];
/** Glasgow Green (sets.ts buildRoad: lawns, the path along z = 6, the river beyond, the engine house and mill far off) */
export const GARDEN: V3 = [1400, D0, 0];
/** Watt's workshop in the college (STUDY) and his lodgings at night (HALL), one room plan each */
export const STUDY: V3 = [-900, D0, -700];
export const HALL: V3 = [-900, D0, 0];
export const ROOM_H = 3.6;
/** the model engine on its table (in front of the window), the table top height, Watt's marks by the engine and the bench */
export const ENG: V3 = [2.2, 0, -1.3], TABLE_H = 0.8;
export const WE: V3 = [1.2, 0, -0.75], WB: V3 = [-1.3, 0, -1.7];
/** the far engine house and mill on the Green set (shot 19) */
export const MILL: V3 = [60, 0, -50];
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];

// ---------------- the posed props ----------------
/** place: workshop or null; phase: the beam's stroke phase (radians); spray 0..1; hot 0..1 (cylinder cold blue -> red);
 *  fire 0..1 (firebox glow); puff 0..1 (steam at the cylinder top) */
export type Poses = { place: V3 | null; phase: number; spray: number; hot: number; fire: number; puff: number };
const NOP: Poses = { place: null, phase: 0, spray: 0, hot: 0.5, fire: 0, puff: 0 };
const ramp = (f: number, f0: number, d = 8) => smooth((f - f0) / d);
/** integrated stroke phase between frames a and b at `hz`, easing to a stop over the last `ease` frames */
const run = (f: number, a: number, b: number, hz: number, ease = 0) => {
  const t = Math.min(f, b) - a;
  if (t <= 0) return 0;
  if (!ease) return (t / FPS) * hz * Math.PI * 2;
  const full = Math.max(0, Math.min(t, b - a - ease)), e = Math.max(0, t - (b - a - ease));
  return ((full + e - (e * e) / (2 * ease)) / FPS) * hz * Math.PI * 2;
};
const spr = (ph: number) => smooth((Math.sin(ph) - 0.6) / 0.3);
export const posesAt = (id: number, f: number): Poses => {
  const S = STUDY;
  switch (id) {
    case 1: { const ph = run(f, -40, 9999, 0.9); return { place: S, phase: ph, spray: spr(ph), hot: 0.6, fire: 1, puff: 0.5 + 0.5 * Math.cos(ph) }; }
    case 2: return { ...NOP, place: S, phase: 0.4 };
    case 4: { const ph = 0.4 + run(f, W.ran - 4, W.stop + 4, 1.1, 40); return { place: S, phase: ph, spray: f < W.stop ? spr(ph) : 0, hot: 0.5, fire: 1 - 0.5 * ramp(f, W.wheezed, 12), puff: f < W.stop ? 0.5 + 0.5 * Math.cos(ph) : 0.2 }; }
    case 5: return { ...NOP, place: S, phase: 0.4 + 0.05 * Math.sin(f * 0.3), fire: 0.6, puff: 0.25 + 0.15 * Math.sin(f * 0.2) };
    case 6: { const ph = 0.4 + run(f, 480, 9999, 0.5); return { place: S, phase: ph, spray: spr(ph), hot: 0.4, fire: 0.8, puff: 0.3 + 0.3 * Math.cos(ph) }; }
    case 9: {
      const hot = f < W.cool - 1 ? 1 : f < W.heat2 - 1 ? 0 : f < W.cool2 - 1 ? 1 : 0.5 + 0.5 * Math.sin((f - W.cool2) * 0.25);
      const ph = 0.4 + run(f, 796, 9999, 1.2);
      return { place: S, phase: ph, spray: 1 - hot > 0.5 ? 1 : 0, hot, fire: 1, puff: hot };
    }
    case 14: return { ...NOP, place: S, phase: 0.4, fire: 0.3 };
    default: return NOP;
  }
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "handed" | "college" | "fixed" | "boiler" | "watch" | "spraycard" | "warmcard" | "heatcool" | "puzzled"
  | "walk" | "answer" | "luckily" | "years" | "cakecard" | "waitcard" | "boxcard" | "coalcard" | "mills" | "callback" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 137, light: "lamp", crowd: "hook" },
  { id: 2, a: 137, b: 280, light: "day", crowd: "handed", pool: 1 },
  { id: 3, a: 280, b: 340, light: "day", crowd: "college", sunAz: 150 },
  { id: 4, a: 340, b: 425, light: "day", crowd: "fixed", pool: 1 },
  { id: 5, a: 425, b: 488, light: "day", crowd: "boiler", pool: 1 },
  { id: 6, a: 488, b: 522, light: "day", crowd: "watch", pool: 1 },
  { id: 7, a: 522, b: 718, light: "day", crowd: "spraycard" },
  { id: 8, a: 718, b: 801, light: "day", crowd: "warmcard" },
  { id: 9, a: 801, b: 848, light: "day", crowd: "heatcool", pool: 1 },
  { id: 10, a: 848, b: 889, light: "lamp", crowd: "puzzled" },
  { id: 11, a: 889, b: 1019, light: "day", crowd: "walk", sunAz: 150, sunEl: 40 },
  { id: 12, a: 1019, b: 1083, light: "day", crowd: "answer", sunAz: 150, sunEl: 40 },
  { id: 13, a: 1083, b: 1155, light: "day", crowd: "luckily", sunAz: 150, sunEl: 40 },
  { id: 14, a: 1155, b: 1254, light: "lamp", crowd: "years" },
  { id: 15, a: 1254, b: 1371, light: "day", crowd: "cakecard" },
  { id: 16, a: 1371, b: 1444, light: "day", crowd: "waitcard" },
  { id: 17, a: 1444, b: 1587, light: "day", crowd: "boxcard" },
  { id: 18, a: 1587, b: 1664, light: "day", crowd: "coalcard" },
  { id: 19, a: 1664, b: 1731, light: "day", crowd: "mills", sunAz: 140, sunEl: 35 },
  { id: 20, a: 1731, b: 1810, light: "day", crowd: "callback", sunAz: 150, sunEl: 28 },
  { id: 21, a: 1810, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 10, 4: 10, 7: 8, 8: 8, 9: 8, 10: 12, 11: 12, 14: 12, 15: 10, 16: 8, 17: 8, 18: 8, 19: 12, 20: 12, 21: 10 };
export const FLASH_AT = 137;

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
/** a slow crane between two positions and two targets */
const crane = (f0: number, p0: V3, p1: V3, l0: V3, l1: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur);
  return { pos: [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u] as V3, look: [l0[0] + (l1[0] - l0[0]) * u, l0[1] + (l1[1] - l0[1]) * u, l0[2] + (l1[2] - l0[2]) * u] as V3, fov, roll };
};
const R = (o: V3) => (d: V3): V3 => add3(o, d);
export const Lb = R(STUDY), Of = R(HALL), Hm = R(HOME), Gd = R(GARDEN);
const K = (d: V3): V3 => d;
/** cut keys: [frame, camera] (xfade shots key at a - x/2, cut shots at a) */
const CAMS: Record<number, Key[]> = {
  // 1 hook: the lamplit workshop at night, the model engine rocking and puffing, the coal scuttle
  1: [{ f: 0, s: cam(0, Lb([1.0, 1.35, 1.2]), Lb([2.2, 1.05, -1.3]), 44, -0.03, 0.0018, 0.005) }],
  // 2 the workshop by day: the professor hands Watt the broken model
  2: [{ f: 137, cut: true, s: cam(137, Lb([0.2, 1.5, 2.6]), Lb([1.6, 1.1, -1.0]), 46, 0.03, 0.0018, 0.004) }],
  // 3 the old college: a crane up to the tower over the gate
  3: [{ f: 275, s: crane(275, Hm([4.5, 1.5, 19.5]), Hm([2.5, 3.2, 18.5]), Hm([0, 4.0, 0]), Hm([0, 9.0, 0]), 46, 70, 0.02) }],
  // 4 fixed: the engine runs a few strokes and wheezes to a stop
  4: [{ f: 335, s: cam(335, Lb([0.9, 1.4, 1.6]), Lb([2.0, 1.1, -1.2]), 44, -0.03, 0.0018, 0.005) }],
  // 5 close on the boiler, a feeble puff
  5: [{ f: 425, cut: true, s: cam(425, Lb([1.15, 1.35, 0.2]), Lb([1.95, 1.1, -1.3]), 40, 0.03, 0.003, 0.007) }],
  // 6 Watt watching closely
  6: [{ f: 488, cut: true, s: cam(488, Lb([1.55, 1.45, 0.9]), Lb([1.25, 1.42, -0.75]), 40, -0.03, 0.0026, 0.007) }],
  7: [{ f: 518, s: SC(518) }],
  8: [{ f: 714, s: SC(714) }],
  // 9 heat, cool, heat, cool: close on the cylinder flashing red and blue
  9: [{ f: 797, s: cam(797, Lb([1.35, 1.38, -0.35]), Lb([1.9, 1.28, -1.3]), 40, 0.03, 0.0026, 0.006) }],
  // 10 his lodgings at night: puzzling by the candle
  10: [{ f: 842, s: cam(842, Of([0.1, 1.45, 2.4]), Of([1.5, 1.15, -0.5]), 44, -0.03, 0.0024, 0.006) }],
  // 11 Glasgow Green: Watt walking along the path, a slow side track
  11: [{ f: 883, s: crane(883, Gd([-3.5, 1.5, 12.5]), Gd([1.0, 1.5, 12.0]), Gd([-3.2, 1.3, 6]), Gd([1.4, 1.3, 6]), 46, 136, 0.0) }],
  // 12 the answer hits him: a push in
  12: [{ f: 1019, cut: true, s: cam(1019, Gd([2.6, 1.45, 9.2]), Gd([1.6, 1.4, 6.0]), 42, -0.03, 0.003, 0.008) }],
  // 13 luckily: low angle, sky behind
  13: [{ f: 1083, cut: true, s: cam(1083, Gd([1.0, 0.9, 8.9]), Gd([1.7, 1.6, 6.0]), 44, 0.03, 0.0018, 0.004) }],
  // 14 unluckily: the workshop at night, parts everywhere
  14: [{ f: 1149, s: cam(1149, Lb([-0.4, 1.6, 2.8]), Lb([-1.2, 1.2, -1.8]), 46, -0.03, 0.0018, 0.004) }],
  15: [{ f: 1249, s: SC(1249) }],
  16: [{ f: 1367, s: SC(1367) }],
  17: [{ f: 1440, s: SC(1440) }],
  18: [{ f: 1583, s: SC(1583) }],
  // 19 engines in mines and mills: a high wide over the engine house and the mill
  19: [{ f: 1658, s: crane(1658, Gd([MILL[0] + 26, 9, MILL[2] + 34]), Gd([MILL[0] + 20, 7, MILL[2] + 28]), Gd([MILL[0], 4, MILL[2]]), Gd([MILL[0] - 2, 5, MILL[2]]), 46, 80, 0.02) }],
  // 20 the callback: Watt on the Green at golden hour
  20: [{ f: 1725, s: cam(1725, Gd([3.6, 1.5, 11]), Gd([1.4, 1.4, 6.0]), 44, 0.03, 0.0018, 0.004) }],
  // 21 the ending: Watt and the giant light bulb
  21: [{ f: 1805, s: cam(1805, Gd([2.4, 1.6, 10.8]), Gd([1.9, 1.7, 6.0]), 44, -0.03, 0.0016, 0.004) }],
};
void K;

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.coal), 0.25], [T(W.stop), 0.25], [T(W.chilled), 0.2], [T(W.hit), 0.35], [T(W.ten), 0.2],
  [T(W.condenser), 0.25], [T(W.watts), 0.3]];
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
  { f: 0, cInf: 9 }, { f: 137, cInf: 9 }, { f: 275, cInf: 3 }, { f: 335, cInf: 9 }, { f: 425, cInf: 11 }, { f: 488, cInf: 11 }, { f: 518, cInf: 10 },
  { f: 797, cInf: 11 }, { f: 842, cInf: 9 }, { f: 883, cInf: 5 }, { f: 1019, cInf: 7 }, { f: 1083, cInf: 6 }, { f: 1149, cInf: 9 }, { f: 1249, cInf: 10 },
  { f: 1658, cInf: 3 }, { f: 1725, cInf: 6 }, { f: 1805, cInf: 7 },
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
  { a: 275, b: 340, kit: "crate", pos: Hm([4.0, 0, 9.0]), s: 0.7, yaw: 0.4 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 3: [40, 400], 11: [40, 500], 19: [30, 400], 20: [50, 500], 21: [50, 500] };
