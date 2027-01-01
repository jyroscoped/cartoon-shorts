// Timeline of "They Pulled the Plug on a Lake" (Lake Peigneur, 1980): shots timed to the voice words (voice/peigneur/words.json,
// frames = s x 30), the camera grammar of the earlier shorts: smootherstep glides, every hold creeps in, big reframes are cuts.
// Places (metres): the lake with its rig (LAKE, people stand on the near shore at z = 62..66), a cut-open tank (DEEP), the salt mine
// (MINE), the mine's cage (CAGE), a parking lot on the edge (PARK), a bathtub (BATH), a slice through the ground (SALT), a salt wall
// with a hole (HOLE), the canal (CANAL), the emptied crater with its waterfall (CRATER).
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 1914;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/peigneur/words.json) ----------------
export const W = {
  oil: 5, pulled: 26, plug: 33, entire: 47, lake1: 58, accident: 78, peigneur: 103, louisiana: 120, eleven: 153, deep: 168, morning: 185, seven: 224, drilling: 240, oil2: 257, drill: 278, stuck: 290,
  rig: 312, lean: 327, ran: 344, tower: 380, sank: 389, feet2: 413, water: 421, which: 437, nothow: 443, feet3: 466, works: 471, below: 494, salt: 510, electrician: 537, junius: 559, gaddison: 569, heard: 580, banging: 587,
  fuel: 608, drums: 616, floating: 634, towards: 662, raised: 685, alarm: 695, everyone: 711, raced: 720, elevator: 742, held: 766, eight: 775, up: 790, spin: 819, swallowed: 838, second: 850, elevenb: 873, barges: 881, parking: 899, lot: 910,
  luckily: 923, person: 950, out: 963, unluckily: 975, lake2: 1000, bathtub: 1033, plug2: 1059, salt2: 1074, drill2: 1091, hole: 1114, pizza: 1148, fresh: 1166, dissolves: 1182, more: 1220, bigger: 1256, got: 1272, bigger2: 1290, got2: 1306, ran2: 1334,
  three: 1358, gone: 1386, hard: 1415, canal: 1427, backwards: 1444, sea: 1471, camein: 1478, days: 1503, waterfall: 1547, fifteen: 1561, high: 1579, filled: 1599, now: 1630, salty: 1643, then: 1665, nine: 1702, barges2: 1713, popped: 1725, back: 1731,
  investigators: 1747, never: 1774, fault: 1797, evidence: 1829, gone2: 1841, down: 1850, drain: 1857,
};

// ---------------- places ----------------
export const LAKE: V3 = [0, 0, 0], MINE: V3 = [1000, 0, 0], CAGE: V3 = [1060, 0, 0], PARK: V3 = [600, 0, 0], CANAL: V3 = [-800, 0, 0], CRATER: V3 = [0, 0, 1500];
export const BATH: V3 = [0, 0, 3000], SALT: V3 = [100, 0, 3000], HOLE: V3 = [200, 0, 3000], DEEP: V3 = [300, 0, 3000];
/** rig deck height, the lake's level, where people stand on the near shore */
export const DK = 3.2, LV = -0.7, SH = 64;

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "oops" | "calm" | "drill" | "lean" | "run" | "puzzled" | "mine" | "drums" | "alarm" | "spin" | "swallow" | "cheer" | "mud" | "bath" | "hole" | "dissolve" | "loop" | "gone" | "canal" | "fall" | "full" | "pop" | "probe" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 74, light: "day", crowd: "hook" },
  { id: 2, a: 74, b: 98, light: "day", crowd: "oops" },
  { id: 3, a: 98, b: 180, light: "day", crowd: "calm" },
  { id: 4, a: 180, b: 305, light: "day", crowd: "drill" },
  { id: 5, a: 305, b: 340, light: "day", crowd: "lean" },
  { id: 6, a: 340, b: 434, light: "day", crowd: "run" },
  { id: 7, a: 434, b: 486, light: "day", crowd: "puzzled" },
  { id: 8, a: 486, b: 600, light: "lamp", crowd: "mine", pool: 0.3 },
  { id: 9, a: 600, b: 680, light: "lamp", crowd: "drums", pool: 0.3 },
  { id: 10, a: 680, b: 787, light: "lamp", crowd: "alarm", pool: 0.3 },
  { id: 11, a: 787, b: 833, light: "day", crowd: "spin" },
  { id: 12, a: 833, b: 920, light: "day", crowd: "swallow" },
  { id: 13, a: 920, b: 971, light: "day", crowd: "cheer" },
  { id: 14, a: 971, b: 1014, light: "day", crowd: "mud" },
  { id: 15, a: 1014, b: 1087, light: "day", crowd: "bath" },
  { id: 16, a: 1087, b: 1162, light: "day", crowd: "hole" },
  { id: 17, a: 1162, b: 1283, light: "day", crowd: "dissolve" },
  { id: 18, a: 1283, b: 1354, light: "day", crowd: "loop" },
  { id: 19, a: 1354, b: 1400, light: "golden", crowd: "gone" },
  { id: 20, a: 1400, b: 1492, light: "golden", crowd: "canal" },
  { id: 21, a: 1492, b: 1590, light: "day", crowd: "fall" },
  { id: 22, a: 1590, b: 1660, light: "golden", crowd: "full" },
  { id: 23, a: 1660, b: 1745, light: "day", crowd: "pop" },
  { id: 24, a: 1745, b: 1820, light: "day", crowd: "probe" },
  { id: 25, a: 1820, b: TOTAL, light: "day", crowd: "ending" },
];
/** the shots inside the mine */
export const ROOMS = [8, 9, 10];
export const XFADE: Record<number, number> = { 4: 8, 8: 10, 11: 8, 15: 8, 19: 8, 21: 8, 22: 10, 23: 8 };
export const FLASH_AT = 98;
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- what moves ----------------
export type PropPose = { t: number; id: number; f: number; cam: V3 };
export const CUT1 = 46, CUT3 = 142, CUT4 = 271, CUT6 = 366, CUT8 = 552, CUT9 = 642, CUT10 = 709, CUT10B = 740, CUT12 = 871, CUT12B = 894, CUT15 = 1053, CUT16 = 1122, CUT20 = 1463, CUT22 = 1622, CUT25 = 1848;
/** the whirlpool: depth D (m), width w (m), turning speed (rad/s) */
export const vortAt = (id: number, f: number): { D: number; w: number; om: number } => {
  switch (SHOTS[id - 1].crowd) {
    case "hook": return f < CUT1 ? { D: 0, w: 16, om: 0 } : { D: 17, w: 17, om: 1.3 };
    case "spin": { const u = smooth((f - 792) / 34); return { D: 15 * u, w: 10 + 7 * u, om: 0.5 + 0.9 * u }; }
    case "swallow": return { D: 19, w: 19, om: 1.5 };
    default: return { D: 0, w: 16, om: 0 };
  }
};
/** height of the turning water at r metres from its middle */
export const vortY = (r: number, D: number, w: number) => LV - D / (1 + (r / w) ** 2.2);
/** the rig: lean (rad) and sink (m) */
export const rigAt = (id: number, f: number): { on: boolean; lean: number; sink: number } => {
  switch (SHOTS[id - 1].crowd) {
    case "hook": return f < CUT1 ? { on: true, lean: 0, sink: 0 } : { on: true, lean: 0.3 + 0.004 * (f - CUT1), sink: 13 + 0.12 * (f - CUT1) };
    case "oops": case "calm": return { on: true, lean: 0, sink: 0 };
    case "drill": return { on: true, lean: f >= W.stuck ? 0.006 * Math.sin(f * 2.1) : 0, sink: 0 };
    case "lean": return { on: true, lean: 0.17 * smooth((f - 309) / 28), sink: 0.4 * smooth((f - 309) / 28) };
    case "run": return f < CUT6 ? { on: true, lean: 0.17 + 0.002 * (f - 340), sink: 0.5 } : { on: true, lean: 0.24 + 0.34 * smooth((f - 374) / 46), sink: 0.5 + 33 * smooth((f - 378) / 48) ** 1.2 };
    default: return { on: false, lean: 0, sink: 40 };
  }
};
/** the hole through the salt: half width (m) in the slice */
export const holeAt = (f: number) => f < 1162 ? 0.08 : 0.1 + 0.5 * smooth((f - W.dissolves) / 90) + 1.5 * smooth((f - W.bigger2) / 60) ** 1.4;
/** how full the mine is, 0..1 */
export const fillAt = (f: number) => clamp01(0.06 + 0.3 * smooth((f - W.more) / 70) + 0.62 * smooth((f - 1288) / 64));
/** [near, far] haze per shot */
const FARV: [number, number] = [90, 700], DIAG: [number, number] = [60, 500];
export const FOG_SHOT: Record<number, [number, number]> = { ...Object.fromEntries(SHOTS.map((s) => [s.id, FARV])), ...Object.fromEntries([8, 9, 10].map((k) => [k, [14, 90] as [number, number]])), ...Object.fromEntries([15, 16, 17, 18].map((k) => [k, DIAG])) };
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
const at = (o: V3) => (d: V3): V3 => add3(o, d);
const L = at(LAKE), M = at(MINE), G = at(CAGE), PK = at(PARK), C = at(CANAL), R = at(CRATER), B = at(BATH), S = at(SALT), H = at(HOLE), D = at(DEEP);

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: a giant plug comes out of the water; the lake goes round
  1: [{ f: 0, s: cam(0, L([0.7, 4.7, 12.2]), L([0.42, 4.55, 5]), 47, -0.03, 0.003, 0.007) }, { f: CUT1, cut: true, s: cam(CUT1, L([24, 44, 64]), L([0, -3, 2]), 50, 0.07, 0.0042, 0.008) }],
  // 2 oops
  2: [{ f: 74, cut: true, s: cam(74, L([0.1, 4.75, 9.7]), L([0.32, 4.6, 4.6]), 46, 0.05, 0.004, 0.008) }],
  // 3 the calm lake; two men deep
  3: [{ f: 98, cut: true, s: cam(98, L([30, 13, 84]), L([0, 7, 0]), 50, -0.02, 0.0034, 0.005) }, { f: CUT3, cut: true, s: cam(CUT3, D([0.5, 2.3, 7.4]), D([0.05, 2.0, 0]), 48, 0.03, 0.003, 0.006) }],
  // 4 the rig at work; the drill sticks
  4: [{ f: 176, s: cam(176, L([2.6, 5.3, 10.2]), L([0.1, 5.0, 0.5]), 50, -0.03, 0.0026, 0.005) }, { f: CUT4, cut: true, s: cam(CUT4, L([-0.5, 4.8, 6.0]), L([-0.15, 4.65, 0.9]), 47, 0.05, 0.0036, 0.008) }],
  // 5 it leans
  5: [{ f: 305, cut: true, s: cam(305, L([17, 2.4, 42]), L([0, 11, 0]), 54, -0.05, 0.0034, 0.006) }],
  // 6 run; down it goes
  6: [{ f: 340, cut: true, s: cam(340, L([0.6, 1.7, SH + 7.4]), L([0, 2.1, SH]), 52, 0.05, 0.003, 0.006) }, { f: CUT6, cut: true, s: cam(CUT6, L([-11, 4, 50]), L([0, 8.5, 0]), 54, -0.04, 0.003, 0.006) }],
  // 7 not how it works
  7: [{ f: 434, cut: true, s: cam(434, L([0.3, 1.65, SH + 4.6]), L([0.05, 1.45, SH]), 46, 0.03, 0.003, 0.006) }],
  // 8 the salt mine; Gaddison
  8: [{ f: 481, s: cam(481, M([1.3, 1.9, 8.6]), M([-0.5, 1.95, -3]), 52, -0.03, 0.003, 0.005) }, { f: CUT8, cut: true, s: cam(CUT8, M([-0.5, 1.6, 4.9]), M([-0.9, 1.45, 1]), 45, 0.04, 0.0032, 0.007) }],
  // 9 the drums
  9: [{ f: 600, cut: true, s: cam(600, M([0.9, 1.1, 5.6]), M([-0.1, 1.5, -6]), 52, 0.05, 0.0034, 0.006) }, { f: CUT9, cut: true, s: cam(CUT9, M([0.5, 1.6, 6.3]), M([-0.1, 1.4, 1]), 47, -0.04, 0.0034, 0.008) }],
  // 10 alarm; run; the cage
  10: [{ f: 680, cut: true, s: cam(680, M([-0.3, 1.7, 5.2]), M([-1.0, 1.65, 1]), 47, 0.05, 0.0034, 0.008) }, { f: CUT10, cut: true, s: cam(CUT10, M([0.8, 1.2, 7.4]), M([0, 1.6, -4]), 52, -0.05, 0.003, 0.006) }, { f: CUT10B, cut: true, s: cam(CUT10B, G([0.3, 1.8, 6.9]), G([0, 1.65, 0]), 48, 0.03, 0.003, 0.006) }],
  // 11 the lake turns
  11: [{ f: 783, s: cam(783, L([-22, 30, 62]), L([0, -2, 2]), 52, -0.05, 0.004, 0.007) }],
  // 12 second rig, barges, the parking lot
  12: [{ f: 833, cut: true, s: cam(833, L([13, 17, 46]), L([1, -4, 4]), 52, 0.06, 0.0036, 0.007) }, { f: CUT12, cut: true, s: cam(CUT12, L([-19, 21, 41]), L([-1, -7, 4]), 54, -0.07, 0.0036, 0.007) }, { f: CUT12B, cut: true, s: cam(CUT12B, PK([-9, 5.4, 17]), PK([-0.5, 0.4, 0]), 52, 0.06, 0.003, 0.007) }],
  // 13 everyone is safe
  13: [{ f: 920, cut: true, s: cam(920, L([0.5, 2.3, SH + 8.8]), L([0, 1.95, SH]), 50, -0.03, 0.003, 0.006) }],
  // 14 the lake got out too
  14: [{ f: 971, cut: true, s: cam(971, R([-2.2, 0.3, 80.5]), R([0.3, -2.2, 70]), 54, 0.04, 0.003, 0.006) }],
  // 15 a bathtub; its plug of salt
  15: [{ f: 1010, s: cam(1010, B([1.2, 3.6, 12]), B([0, 2.4, 0]), 50, -0.03, 0.003, 0.006) }, { f: CUT15, cut: true, s: cam(CUT15, B([-0.5, 2.0, 5.2]), B([0, 1.1, 0.6]), 46, 0.05, 0.0034, 0.008) }],
  // 16 the drill goes through; a large pizza
  16: [{ f: 1087, cut: true, s: cam(1087, S([1, 2.2, 17]), S([0, 1.4, 0]), 52, -0.04, 0.003, 0.006) }, { f: CUT16, cut: true, s: cam(CUT16, H([-0.2, 1.65, 4.3]), H([0.05, 1.5, 0]), 46, 0.04, 0.0032, 0.007) }],
  // 17 fresh water eats the salt
  17: [{ f: 1162, cut: true, s: cam(1162, S([-0.9, 2.0, 10.6]), S([0, 1.3, 0]), 50, 0.04, 0.0022, 0.004) }, { f: W.more, dur: 26, s: cam(W.more, S([0.6, 1.4, 14.6]), S([0, 0.7, 0]), 52, -0.03, 0.0024, 0.005) }],
  // 18 round and round
  18: [{ f: 1283, cut: true, s: cam(1283, S([1.6, 2.3, 16.2]), S([0, 1.0, 0]), 52, 0.05, 0.0038, 0.008) }],
  // 19 gone
  19: [{ f: 1350, s: cam(1350, R([-24, 24, 104]), R([0, -16, 0]), 56, -0.03, 0.0034, 0.006) }],
  // 20 the canal backwards; the sea comes in
  20: [{ f: 1400, cut: true, s: cam(1400, C([15, 8.5, 25]), C([-1, 0.5, 0]), 52, 0.05, 0.003, 0.006) }, { f: CUT20, cut: true, s: cam(CUT20, C([-34, 2.6, 7.5]), C([0, 1.5, -1]), 52, -0.05, 0.004, 0.008) }],
  // 21 the waterfall, fifteen floors
  21: [{ f: 1488, s: cam(1488, R([-16, -4, 40]), R([5, -18, -50]), 56, 0.03, 0.003, 0.005) }],
  // 22 full again; salty
  22: [{ f: 1585, s: cam(1585, L([-12, 9, 88]), L([0, 2.5, 20]), 52, -0.03, 0.0032, 0.005) }, { f: CUT22, cut: true, s: cam(CUT22, L([-0.3, 1.6, SH + 4.3]), L([0.05, 1.45, SH]), 45, 0.04, 0.0034, 0.007) }],
  // 23 nine barges come back
  23: [{ f: 1656, s: cam(1656, L([4, 10, 76]), L([0, 1.0, 26]), 54, 0.02, 0.0026, 0.005) }],
  // 24 whose fault
  24: [{ f: 1745, cut: true, s: cam(1745, L([0.5, 1.7, SH + 5.6]), L([0.05, 1.5, SH]), 47, -0.03, 0.003, 0.006) }],
  // 25 down the drain
  25: [{ f: 1820, cut: true, s: cam(1820, L([-0.5, 1.9, SH + 4.9]), L([0.1, 1.25, SH]), 47, 0.04, 0.003, 0.006) }, { f: CUT25, cut: true, s: cam(CUT25, L([0.9, 4.0, 63.2]), L([0.3, -0.9, 57.2]), 46, -0.05, 0.0034, 0.008) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.plug), 0.5], [T(W.entire), 0.35], [T(W.accident), 0.35], [T(W.stuck), 0.55], [T(W.lean), 0.35], [T(W.ran), 0.3], [T(W.sank), 0.5], [T(W.works), 0.3], [T(W.gaddison), 0.3], [T(W.banging), 0.4], [T(W.drums), 0.45], [T(W.alarm), 0.5], [T(W.elevator), 0.35], [T(W.eight), 0.3], [T(W.spin), 0.4], [T(W.second), 0.5], [T(W.barges), 0.4], [T(W.lot), 0.45], [T(W.out), 0.3], [T(W.lake2), 0.4], [T(W.bathtub), 0.35], [T(W.salt2), 0.35], [T(W.hole), 0.5], [T(W.pizza), 0.35], [T(W.dissolves), 0.3], [T(W.bigger), 0.35], [T(W.got2), 0.4], [T(W.gone), 0.4], [T(W.backwards), 0.4], [T(W.camein), 0.35], [T(W.waterfall), 0.35], [T(W.fifteen), 0.45], [T(W.salty), 0.4], [T(W.nine), 0.35], [T(W.popped), 0.5], [T(W.never), 0.3], [T(W.drain), 0.45]];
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
  { f: 0, cInf: 7 }, { f: CUT1, cInf: 0 }, { f: 74, cInf: 10 }, { f: 98, cInf: 0 }, { f: CUT3, cInf: 5 }, { f: 180, cInf: 4 }, { f: CUT4, cInf: 9 }, { f: 305, cInf: 0 }, { f: 340, cInf: 5 }, { f: CUT6, cInf: 0 }, { f: 434, cInf: 11 },
  { f: 486, cInf: 4 }, { f: CUT8, cInf: 11 }, { f: 600, cInf: 3 }, { f: CUT9, cInf: 9 }, { f: 680, cInf: 9 }, { f: CUT10, cInf: 4 }, { f: CUT10B, cInf: 6 }, { f: 787, cInf: 0 }, { f: 920, cInf: 6 }, { f: 971, cInf: 4 },
  { f: 1014, cInf: 4 }, { f: CUT15, cInf: 7 }, { f: 1087, cInf: 2 }, { f: CUT16, cInf: 9 }, { f: 1162, cInf: 3 }, { f: 1354, cInf: 0 }, { f: CUT22, cInf: 11 }, { f: 1660, cInf: 0 }, { f: 1745, cInf: 9 }, { f: CUT25, cInf: 5 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i < DOF.length - 1 && f >= DOF[i + 1].f) i++;
  return { focus: DOF[i].focus, cInf: DOF[i].cInf };
};

// ---------------- near framing objects (world positions) ----------------
export type Fg = { kit: string; pos: V3; a: number; b: number; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { kit: "reeds", pos: L([22.5, 0, 72]), a: 98, b: CUT3, s: 2.2 },
  { kit: "post", pos: L([-1.35, 0, SH + 1.6]), a: 434, b: 486, s: 1 },
  { kit: "reeds", pos: L([-2.3, 0, SH + 2.4]), a: 340, b: CUT6, s: 1 },
  { kit: "reeds", pos: L([2.6, 0, SH + 2.6]), a: 920, b: 971, s: 1 },
  { kit: "reeds", pos: L([-9.6, 0, 74]), a: 1585, b: CUT22, s: 1.6 },
  { kit: "reeds", pos: L([5.9, 0, 66]), a: 1656, b: 1745, s: 1.5 },
];
