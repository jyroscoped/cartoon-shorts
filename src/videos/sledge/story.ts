// Timeline of "The Water Boy Was Right" (the man pouring water in front of the statue sledge in the tomb painting of
// Djehutihotep, c. 1900 BC, and the 2014 sand-tray experiments): shots timed to the voice words (voice/sledge/words.json,
// frames = s x 30), the props posed per frame (the sledge creeping forward, the sand heap at its runners, the wet patch,
// the lab's tiny sledges and sandcastles), and the camera grammar of the earlier shorts: smootherstep glides 18-40 f,
// every hold creeps in, big reframes are cuts, impacts are 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 1995;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/sledge/words.json) ----------------
export const W = {
  four: 8, smartest: 50, worker: 63, famous: 76, egyptian: 87, painting: 99, mistaken: 116, priest: 132,
  around: 152, bc: 160, egypt: 210, giant: 231, stone: 243, statue: 252, cross: 268, sand: 279,
  rides: 298, wooden: 311, sledge: 318, long: 341, lines: 350, workers: 362, hauling: 372, ropes: 383,
  drag: 399, heavy: 413, dry: 425, sand2: 434, heaps: 469, front: 481, like: 498, snow: 503, shovel: 523,
  so: 538, pull: 554, harder: 558, heap: 578, grows: 589,
  but: 608, painting2: 614, one: 636, man: 640, stands: 646, front2: 659, sledge2: 669, pouring: 681, water: 698, sand3: 712,
  for2: 730, very: 734, long2: 741, experts: 759, called: 770, ritual: 779, blessing: 802, bit: 825, ceremony: 832,
  then: 851, y2014: 856, physicists: 887, built: 899, tiny: 905, sledges: 914, dragged: 932, trays: 950, sand4: 962,
  dry2: 979, ploughs: 1007, sticks: 1020, damp: 1037, glides: 1055,
  luckily: 1076, right: 1091, amount: 1098, water2: 1110, cut: 1118, pulling: 1125, force: 1132, roughly: 1141, half: 1151,
  unluckily: 1166, too: 1184, much: 1188, worse: 1208, dry3: 1218, so2: 1250, waterman: 1255, trickiest: 1277, job: 1289,
  you: 1309, little: 1321, water3: 1328, bridges: 1352, grains: 1372, cling: 1402, other: 1419,
  sandcastle: 1433, dry4: 1460, pours: 1473, away: 1480, damp2: 1489, holds: 1503, shape: 1513, soaked: 1524, slumps: 1539,
  stiff: 1555, damp3: 1563, doesnt: 1578, heap2: 1584, slides: 1620, over: 1631, top: 1637,
  that: 1650, egyptians: 1664, needed: 1686, only: 1694, half2: 1716, many: 1728, people: 1734, pulling2: 1740,
  so3: 1755, man2: 1761, jug: 1774, wasnt: 1789, blessing2: 1798, statue2: 1808,
  he: 1828, doing: 1833, work: 1841, half3: 1850, crew: 1858, nobody: 1881, noticed: 1891, four2: 1902, years: 1921,
};

// ---------------- places ----------------
/** the desert: the haul road runs along +z (toward the temple), the Nile and its palms at x < -40, mesas at x > 120 */
export const EG: V3 = [0, D0, 0];
/** the tomb chamber, 1900s: the wall painting on its back wall (z = +2.9), the experts and a lantern */
export const TOMB: V3 = [-900, D0, 300];
/** the 2014 lab: a bench with sand trays and tiny sledges */
export const LAB: V3 = [900, D0, 300];
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];
/** the sledge (local, +z = forward): runners x = +-RUN_X, from z = -3.4 to the curled tips at +3.6; deck top DECK_Y */
export const RUN_X = 1.05;
export const DECK_Y = 0.55;
export const TIP_Z = 3.6;
/** where the water man stands on the deck, and the spot his water lands */
export const POUR_AT: V3 = [0.05, DECK_Y, 2.95];
export const SPLASH_Z = 3.95;
/** the four tow ropes (local x) and the haulers on them */
export const ROPES = [-1.65, -0.6, 0.6, 1.65];
export const HAULERS_PER_ROPE = 6;
export const HAUL0 = 6.2;   // first hauler, local z
export const HAUL_DZ = 1.35; // spacing along a rope
/** the sledge's local origin z in the desert at frame f: a slow steady creep (0.2 m/s) */
export const sledgeZ = (f: number) => -6 + 0.2 * (f / FPS);
export const BENCH_Y = 0.82;
/** the lab trays (lab local): [x centre, z centre]; 0.62 x 0.28 m, the sledges pulled toward -x */
export const TRAYS: [number, number][] = [[-0.38, 0.5], [0.38, 0.5]];
export const TRAY_W = 0.62, TRAY_D = 0.28;
/** the sandcastles on the bench (shot 13): dry, damp, soaked */
export const CASTLES: [number, number][] = [[-0.5, 0.5], [0, 0.5], [0.5, 0.5]];

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "establish" | "haul" | "plough" | "waterman" | "tomb" | "lab" | "trays" | "halfcard" | "soaked"
  | "tricky" | "bridgecard" | "castles" | "slide" | "half" | "finale";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 149, light: "day", crowd: "hook" },
  { id: 2, a: 149, b: 296, light: "day", crowd: "establish" },
  { id: 3, a: 296, b: 397, light: "day", crowd: "haul" },
  { id: 4, a: 397, b: 606, light: "day", crowd: "plough" },
  { id: 5, a: 606, b: 728, light: "day", crowd: "waterman" },
  { id: 6, a: 728, b: 849, light: "lamp", crowd: "tomb" },
  { id: 7, a: 849, b: 977, light: "day", crowd: "lab", pool: 0.3 },
  { id: 8, a: 977, b: 1074, light: "day", crowd: "trays", pool: 0.3 },
  { id: 9, a: 1074, b: 1164, light: "day", crowd: "halfcard" },
  { id: 10, a: 1164, b: 1248, light: "day", crowd: "soaked", pool: 0.3 },
  { id: 11, a: 1248, b: 1307, light: "day", crowd: "tricky" },
  { id: 12, a: 1307, b: 1428, light: "day", crowd: "bridgecard" },
  { id: 13, a: 1428, b: 1553, light: "day", crowd: "castles", pool: 0.3 },
  { id: 14, a: 1553, b: 1648, light: "day", crowd: "slide" },
  { id: 15, a: 1648, b: 1753, light: "day", crowd: "half" },
  { id: 16, a: 1753, b: TOTAL, light: "golden", crowd: "finale" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 6: 10, 7: 10, 9: 8, 10: 8, 11: 8, 12: 8, 13: 8, 14: 8, 16: 12 };
export const FLASH_AT = 149;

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
  t: number;
  z: number;        // the sledge's local origin z (desert)
  heap: number;     // dry-sand heap in front of the runners 0..1.4
  wet: number;      // the dark wet patch ahead of the runners 0..1
  pour: number;     // the water man's stream 0..1
  /** lab: each tray's sledge position along the tray (0 = start at +x end .. 1 = pulled to the -x end) and heap */
  s1: number; h1: number; s2: number; h2: number;
  soak: number;     // tray 2 soaked (shot 10): 0 damp .. 1 puddled; its sledge sinks by `sink`
  sink: number;
  /** sandcastles: dry crumble 0..1, damp sparkle, soaked slump 0..1 */
  crumble: number; slump: number;
  amp: number;      // the Nile's ripple strength
};
const run = (f: number, f0: number, dur: number) => smooth((f - f0) / dur);
export const propPose = (id: number, f: number): PropPose => {
  const base: PropPose = { t: f / FPS, z: sledgeZ(f), heap: 0, wet: 1, pour: 1, s1: 0.15, h1: 0, s2: 0.15, h2: 0, soak: 0, sink: 0, crumble: 0, slump: 0, amp: 1 };
  switch (id) {
    case 2: return { ...base, heap: 0.5, wet: 0, pour: 0 };
    case 3: return { ...base, heap: 0.6 + 0.2 * run(f, 296, 100), wet: 0, pour: 0 };
    case 4: return { ...base, heap: 0.75 + 0.45 * run(f, W.heaps - 6, 60) + 0.35 * run(f, W.heap - 6, 30), wet: 0, pour: 0 };
    case 5: return { ...base, pour: run(f, W.pouring - 8, 10), wet: 0.15 + 0.85 * run(f, W.pouring - 2, 40), heap: 0.9 * (1 - run(f, W.pouring + 6, 30)) };
    case 7: return { ...base, s1: 0.1 + 0.25 * run(f, W.dragged - 4, 50), h1: 0.3 * run(f, W.dragged, 40), s2: 0.12 };
    case 8: {
      // dry: ploughs, a heap grows, it sticks; damp: it glides the whole tray
      const d = f < W.damp - 3;
      return { ...base, s1: 0.2 + 0.32 * easeOut((f - (W.dry2 - 2)) / 45), h1: 0.25 + 0.95 * run(f, W.dry2, 40), s2: d ? 0.12 : 0.12 + 0.78 * run(f, W.glides - 14, 30), h2: 0 };
    }
    case 10: return { ...base, soak: run(f, 1160, 14), s2: 0.12 + 0.14 * easeOut((f - (W.too - 4)) / 40), sink: run(f, W.much, 34), h2: 0 };
    case 13: return { ...base, crumble: run(f, W.pours - 2, 22), slump: run(f, W.slumps - 3, 16) };
    case 14: return { ...base, heap: 0 };
    case 15: return { ...base, heap: 0 };
    case 16: return { ...base, amp: 0.7 };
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
/** a point riding with the sledge (desert): local (x, y, z) at frame f */
export const SL = (f: number, d: V3): V3 => [EG[0] + d[0], EG[1] + d[1], EG[2] + sledgeZ(f) + d[2]];
const TM = (d: V3): V3 => add3(TOMB, d);
const LB = (d: V3): V3 => add3(LAB, d);
const SC = (f0: number) => (f: number) => dolly(CARD_CAM, CARD_AT, pushK(f, f0, 0.0016), { fov: 40 });

// 1: hook: the haul, three-quarter front, the statue looming; cut to the water man pouring
const S1a = (f: number) => dolly(SL(f, [8.5, 2.0, 17.5]), SL(f, [-0.6, 3.4, 1.5]), pushK(f, 0, 0.0024, 0.005), { fov: 52, roll: -0.03 });
const S1b = (f: number) => dolly(SL(f, [3.6, 1.3, 7.4]), SL(f, [0.0, 1.3, 2.9]), pushK(f, W.smartest - 3, 0.0026, 0.006), { fov: 42, roll: 0.04 });
// 2: high over the desert, the Nile, the temple; crane down to the statue looming over the camera
const S2a = (f: number) => dolly(SL(f, [-26, 19, 30]), SL(f, [2, 2.5, 2]), pushK(f, 145, 0.0026, 0.005), { fov: 50, roll: 0.02 });
const S2b = (f: number) => dolly(SL(f, [4.6, 0.9, 7.6]), SL(f, [0.2, 4.6, 0.2]), pushK(f, W.statue - 3, 0.0024, 0.006), { fov: 54, roll: -0.04 });
// 3: the sledge side on, tracking; then along the rope lines
const S3a = (f: number) => dolly(SL(f, [11.5, 2.0, 3.5]), SL(f, [0, 2.6, 0.6]), pushK(f, 292, 0.0022, 0.005), { fov: 50, roll: 0.03 });
const S3b = (f: number) => dolly(SL(f, [6.8, 1.0, 7.6]), SL(f, [0.4, 0.95, 10.5]), pushK(f, W.workers - 3, 0.0024, 0.005), { fov: 50, roll: -0.03 });
// 4: low at the runner tip: the heap; the haulers straining; the heap again, bigger
const S4a = (f: number) => dolly(SL(f, [3.6, 1.05, 5.9]), SL(f, [0.7, 0.4, 3.7]), pushK(f, 393, 0.0024, 0.005), { fov: 44, roll: 0.04 });
const S4b = (f: number) => dolly(SL(f, [-4.4, 1.0, 10.6]), SL(f, [-1.4, 1.0, 8.4]), pushK(f, W.so - 3, 0.0026, 0.006), { fov: 46, roll: -0.04 });
const S4c = (f: number) => dolly(SL(f, [-3.3, 0.9, 5.7]), SL(f, [-0.7, 0.4, 3.8]), pushK(f, W.heap - 3, 0.003, 0.007), { fov: 44, roll: 0.05 });
// 5: the water man from below, the statue behind him; then the jug and the water on the sand
const S5a = (f: number) => dolly(SL(f, [3.0, 0.85, 6.4]), SL(f, [0.05, 2.6, 1.8]), pushK(f, 602, 0.0022, 0.005), { fov: 50, roll: 0.03 });
const S5b = (f: number) => dolly(SL(f, [1.9, 1.7, 6.2]), SL(f, [0.6, 1.0, 3.0]), pushK(f, W.pouring - 3, 0.0026, 0.006), { fov: 44, roll: -0.04 });
// 6: the tomb: the experts before the painting, a lantern; then the lead expert close
const S6a = (f: number) => dolly(TM([1.25, 1.45, -2.7]), TM([0.75, 1.2, 2.0]), pushK(f, 723, 0.0024, 0.005), { fov: 50, roll: 0.03 });
const S6b = (f: number) => dolly(TM([-1.55, 1.62, -1.3]), TM([-0.95, 1.5, 1.2]), pushK(f, W.blessing - 3, 0.0026, 0.006), { fov: 42, roll: -0.04 });
// 7: the lab: two physicists, the trays; then over the tray as the tiny sledge is dragged
const S7a = (f: number) => dolly(LB([0.5, 1.6, -2.6]), LB([0.0, 1.2, 0.9]), pushK(f, 845, 0.0024, 0.005), { fov: 48, roll: -0.03 });
const S7b = (f: number) => dolly(LB([0.25, BENCH_Y + 0.55, -0.55]), LB([-0.4, BENCH_Y + 0.02, 0.5]), pushK(f, W.dragged - 3, 0.0026, 0.006), { fov: 44, roll: 0.04 });
// 8: tray close-ups: dry (ploughs, sticks); damp (glides)
const S8a = (f: number) => dolly(LB([-0.42, BENCH_Y + 0.26, -0.22]), LB([-0.52, BENCH_Y + 0.02, 0.5]), pushK(f, 973, 0.003, 0.006), { fov: 42, roll: -0.04 });
const S8b = (f: number) => dolly(LB([0.42, BENCH_Y + 0.26, -0.22]), LB([0.3, BENCH_Y + 0.02, 0.5]), pushK(f, W.damp - 3, 0.003, 0.006), { fov: 42, roll: 0.04 });
// 10: the soaked tray: the sledge bogs down
const S10a = (f: number) => dolly(LB([0.62, BENCH_Y + 0.3, -0.2]), LB([0.48, BENCH_Y + 0.02, 0.5]), pushK(f, 1160, 0.003, 0.006), { fov: 42, roll: -0.03 });
// 11: back in Egypt: the water man, careful with the jug
const S11a = (f: number) => dolly(SL(f, [2.7, 1.6, 5.1]), SL(f, [0.0, 1.55, 2.6]), pushK(f, 1244, 0.003, 0.006), { fov: 42, roll: 0.04 });
// 13: the three sandcastles on the bench, panning dry -> damp -> soaked
const S13 = (x: number) => (f: number) => dolly(LB([x * 0.85, BENCH_Y + 0.36, -0.42]), LB([x, BENCH_Y + 0.1, 0.5]), pushK(f, 1424, 0.0024, 0), { fov: 42, roll: 0.02 });
const S13w = (f: number) => dolly(LB([0.0, BENCH_Y + 0.5, -0.75]), LB([0.0, BENCH_Y + 0.08, 0.5]), pushK(f, 1424, 0.0022, 0.005), { fov: 46, roll: -0.02 });
// 14: low along the runner over the dark wet sand
const S14a = (f: number) => dolly(SL(f, [4.3, 0.95, 5.0]), SL(f, [0.4, 0.5, 2.6]), pushK(f, 1549, 0.003, 0.006), { fov: 48, roll: -0.04 });
// 15: high and wide over the crew: half of them let go
const S15a = (f: number) => dolly(SL(f, [15, 6.5, 13]), SL(f, [0, 1.6, 6.5]), pushK(f, 1644, 0.0022, 0.005), { fov: 50, roll: 0.03 });
// 16: golden: the water man close; the crew behind him lounging; then the crane back and up over the desert
const S16a = (f: number) => dolly(SL(f, [2.8, 1.5, 5.6]), SL(f, [0.0, 1.7, 2.5]), pushK(f, 1749, 0.0024, 0.005), { fov: 44, roll: -0.03 });
const S16b = (f: number) => dolly(SL(f, [-3.6, 1.35, 6.8]), SL(f, [0.2, 1.8, 3.0]), pushK(f, W.he - 3, 0.0026, 0.006), { fov: 48, roll: 0.03 });
const S16c = (f: number) => dolly(SL(f, [-6.5, 4.0, 13]), SL(f, [0.5, 1.6, 0]), pushK(f, W.nobody - 3, -0.0085), { fov: 52, roll: 0.02 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: W.smartest - 3, cut: true, s: S1b }],
  2: [{ f: 145, s: S2a }, { f: W.statue - 3, cut: true, s: S2b }],
  3: [{ f: 292, s: S3a }, { f: W.workers - 3, cut: true, s: S3b }],
  4: [{ f: 393, s: S4a }, { f: W.so - 3, cut: true, s: S4b }, { f: W.heap - 3, cut: true, s: S4c }],
  5: [{ f: 602, s: S5a }, { f: W.pouring - 3, cut: true, s: S5b }],
  6: [{ f: 723, s: S6a }, { f: W.blessing - 3, cut: true, s: S6b }],
  7: [{ f: 845, s: S7a }, { f: W.dragged - 3, cut: true, s: S7b }],
  8: [{ f: 973, s: S8a }, { f: W.damp - 3, cut: true, s: S8b }],
  9: [{ f: 1070, s: SC(1070) }],
  10: [{ f: 1160, s: S10a }],
  11: [{ f: 1244, s: S11a }],
  12: [{ f: 1303, s: SC(1303) }],
  13: [{ f: 1424, s: S13w }, { f: W.dry4 - 3, cut: true, s: S13(CASTLES[0][0]) }, { f: W.damp2 - 6, dur: 18, s: S13(CASTLES[1][0]) }, { f: W.soaked - 6, dur: 18, s: S13(CASTLES[2][0]) }],
  14: [{ f: 1549, s: S14a }],
  15: [{ f: 1644, s: S15a }],
  16: [{ f: 1748, s: S16a }, { f: W.he - 3, cut: true, s: S16b }, { f: W.nobody - 3, cut: true, s: S16c }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.priest), 0.3], [T(W.heap), 0.3], [T(W.ritual), 0.25], [T(W.sticks), 0.3], [T(W.slumps), 0.3], [T(W.half2), 0.3], [T(W.years), 0.35]];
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
  { f: W.smartest - 3, cInf: 16 },   // the water man close
  { f: 145, cInf: 0 },               // the desert from high up
  { f: W.statue - 3, cInf: 6 },
  { f: 292, cInf: 5 },
  { f: W.workers - 3, cInf: 7 },
  { f: 393, cInf: 18 },              // runner tip, low
  { f: W.so - 3, cInf: 12 },
  { f: W.heap - 3, cInf: 18 },
  { f: 602, cInf: 8 },
  { f: W.pouring - 3, cInf: 16 },
  { f: 723, cInf: 9 },               // tomb
  { f: W.blessing - 3, cInf: 14 },
  { f: 845, cInf: 9 },               // lab
  { f: W.dragged - 3, cInf: 16 },
  { f: 973, cInf: 18 },              // trays
  { f: 1070, cInf: 10 },             // card
  { f: 1160, cInf: 18 },
  { f: 1244, cInf: 16 },
  { f: 1303, cInf: 10 },             // card
  { f: 1424, cInf: 12 },             // castles
  { f: W.dry4 - 3, cInf: 18 },
  { f: 1549, cInf: 16 },
  { f: 1644, cInf: 2 },              // high wide
  { f: 1748, cInf: 15 },
  { f: W.he - 3, cInf: 11 },
  { f: W.nobody - 3, cInf: 3 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};

/** near framing objects (our own procedural props, sets.ts fgProp, or a Kenney GLB name), visible while a <= f < b
 *  within one shot. `ride`: the position moves with the sledge (desert shots) */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number; ride?: boolean };
export const FOREGROUND: Fg[] = [
  { a: 0, b: W.smartest - 3, kit: "jars", pos: [5.6, 0, 13.6], s: 1, yaw: 0.4, ride: true },
  { a: 0, b: W.smartest - 3, kit: "rock", pos: [9.6, 0, 14.4], s: 1.1, ride: true },
  { a: 145, b: W.statue - 3, kit: "palm", pos: [-21.5, 0, 25.5], s: 7.5, yaw: 1.2, ride: true },
  { a: 145, b: W.statue - 3, kit: "rock", pos: [-15.5, 0, 17.5], s: 2.2, yaw: 0.6, ride: true },
  { a: 145, b: W.statue - 3, kit: "jars", pos: [-13.8, 0, 16.2], s: 1.6, yaw: 1.4, ride: true },
  { a: W.workers - 3, b: 397, kit: "coil", pos: [5.4, 0, 8.2], s: 1, ride: true },
  { a: W.so - 3, b: W.heap - 3, kit: "jars", pos: [-3.6, 0, 9.0], s: 0.9, yaw: 2.2, ride: true },
  { a: 723, b: W.blessing - 3, kit: "pot", pos: add3(TOMB, [1.55, 0, -1.4]), s: 1 },
  { a: 845, b: W.dragged - 3, kit: "flask", pos: add3(LAB, [0.78, BENCH_Y, 0.25]), s: 1 },
  { a: 1644, b: 1753, kit: "jars", pos: [11.2, 0, 11.5], s: 1.2, yaw: 0.9, ride: true },
  { a: W.nobody - 3, b: TOTAL, kit: "palm", pos: [-13.5, 0, 7.5], s: 6.5, yaw: 0.3, ride: true },
];
/** per-shot fog (near, far) override: the desert shots see the far mesas through a warm haze */
export const FOG_SHOT: Record<number, [number, number]> = { 1: [40, 520], 2: [60, 650], 3: [40, 520], 4: [40, 520], 5: [40, 520], 11: [40, 520], 14: [40, 520], 15: [50, 600], 16: [60, 650] };
