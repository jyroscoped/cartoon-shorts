// Timeline of "He Jumped Backwards and Won" (1960s: every high jumper rolls over the bar face down; Dick Fosbury, an
// Oregon teenager, is terrible at it, leans back, then goes over head first on his back; people laugh, a paper calls
// him the world's laziest high jumper; his bar keeps going up; soft foam mats arrive; the centre of mass and the
// towel on a washing line; 1968 Mexico City: over 2.24 m, gold and an Olympic record; four years later 28 of 40 flop;
// today nearly everyone does): shots timed to the voice words (voice/flop/words.json, frames = s x 30), the jumps
// posed per frame, and the camera grammar of the earlier shorts: smootherstep glides, every hold creeps in, big
// reframes are cuts, impacts are 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 1880;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/flop/words.json) ----------------
export const W = {
  what: 0, best: 7, bar: 23, over: 44, backwards: 50,
  y1960s: 76, every: 106, high: 112, jumper: 120, world: 132, same: 147, thing: 154,
  run: 167, bar2: 174, kick: 185, leg: 191, high2: 197, roll: 216, over2: 222, face: 230, down: 237,
  dick: 252, fosbury: 256, teenager: 272, oregon: 286, terrible: 307,
  legs: 335, just: 344, tangled: 354,
  so: 373, started: 379, cheating: 392, little: 400, leaned: 415, back: 422, then: 434, bit: 440, more: 443,
  then2: 458, turned: 463, around: 472, completely: 479, went: 506, over3: 510, bar3: 515, head: 524, first: 529, back2: 548,
  people: 562, laughed: 566, newspaper: 586, called: 599, worlds: 611, laziest: 621, jumper2: 641,
  but: 657, bar4: 664, kept: 672, going: 678, up: 684, and: 695, up2: 699,
  luckily: 714, soft: 725, foam: 736, mats: 743, arrived: 759, landing: 785, back3: 799, longer: 812, hurt: 820,
  unluckily: 832, everyone: 849, flop: 866, not: 878, lazy: 883, clever: 910,
  you: 926, object: 942, balance: 956, point: 967, centre: 986, mass: 994,
  rolling: 1013, face2: 1021, down2: 1030, lift: 1064, whole: 1074, point2: 1081, above: 1089, bar5: 1096,
  but2: 1112, arch: 1115, back4: 1124, bridge: 1136, body: 1163, bends: 1172, around2: 1180, bar6: 1189, piece: 1213, time: 1225,
  like: 1243, towel: 1248, washing: 1267, line: 1276, towel2: 1298, goes: 1307, over4: 1314, most: 1331, hangs: 1342, below: 1352, line2: 1360,
  y1968: 1376, olympics: 1415, mexico: 1430, city: 1442, fosbury2: 1458, flopped: 1474, over5: 1483, two: 1488, metres: 1493, four: 1509,
  gold: 1524, medal: 1531, olympic: 1550, record: 1560,
  four2: 1576, years: 1581, later: 1587, twenty: 1602, eight: 1613, forty: 1622, jumpers: 1632, went2: 1660, backwards2: 1669,
  today: 1690, almost: 1701, top: 1717, flops: 1737,
  worlds2: 1757, laziest2: 1767, made: 1798, sport: 1812, copy: 1820, him: 1828,
};

// ---------------- places ----------------
/** the Oregon school field: the high jump bar at SCHOOL, running along z; jumpers run along +x over it */
export const SCHOOL: V3 = [0, D0, 0];
/** the stadium in Mexico City: the same layout, bar at STADIUM */
export const STADIUM: V3 = [900, D0, -600];
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];
/** the bar: half length along z, standards just outside it; the landing area beyond the bar on +x */
export const BAR_HALF = 2.0, PIT_X0 = 0.5, PIT_X1 = 5.0, PIT_W = 6.0;

// ---------------- jumps ----------------
export type JumpStyle = "straddle" | "flop" | "fail";
/** one jump: takeoff frame f0, flight frames dur, run-up from x = xs; bar height h; landing height land */
export type Jump = { f0: number; dur: number; style: JumpStyle; h: number; lean?: number; z?: number; who?: number };
/** a pose for a jumper at frame f: centre of the body (rel. x, y, z), card roll, front (true) or side view, and the phase */
export type Flyer = { c: V3; roll: number; front: boolean; run: boolean; phase: number; lying: boolean };
const landOf = (h: number) => (h >= 2 ? 1.0 : 0.62); // centre height lying on the sand pit / the foam mats
export const flyerAt = (j: Jump, f: number): Flyer => {
  const z = j.z ?? 0, run0 = j.f0 - 26;
  if (f < j.f0) {
    // the run-up: 5 m/s along +x to the takeoff spot 1.6 m before the bar
    const x = -1.6 - Math.max(0, j.f0 - f) * (5 / FPS);
    return { c: [x, 1.05, z], roll: 0, front: false, run: f >= run0, phase: ((f - run0) / 9) % 1, lying: false };
  }
  const u = clamp01((f - j.f0) / j.dur);
  const top = j.h + (j.style === "fail" ? 0.05 : 0.55);
  const x = -1.6 + (PIT_X0 + 1.4 + 1.6) * u, y = 1.05 + (top - 1.05) * 4 * u * (1 - u) * (u < 0.5 ? 1 : 1) + (landOf(j.h) - 1.05) * smooth((u - 0.5) * 2);
  let roll = 0;
  if (j.style === "straddle") roll = -Math.PI / 2 * smooth(u * 1.7);
  else if (j.style === "fail") roll = -Math.PI / 2 * smooth(u * 1.4) - 0.6 * smooth((u - 0.6) * 2.5);
  else roll = -(Math.PI / 2) * (j.lean ?? 1) * smooth(u * 1.8);
  return { c: [x, u >= 1 ? landOf(j.h) : y, z], roll, front: j.style !== "flop", run: false, phase: 0, lying: u >= 1 };
};
/** bar height by shot (m): the bar rises at "kept going up" and "and up" */
export const barAt = (id: number, f: number) => {
  if (id >= 15) return 2.24;
  if (id === 9) return 1.7 + 0.15 * smooth((f - W.kept) / 10) + 0.15 * smooth((f - W.up2) / 10);
  if (id >= 10) return 2.0;
  return 1.6;
};
/** the bar falls in shot 5 (tangled legs) */
export const barFall = (id: number, f: number) => (id === 5 ? smooth((f - W.tangled + 4) / 10) : 0);
/** foam mats from shot 10 on (they slide in at "foam"), sand pit before */
export const matsAt = (id: number, f: number) => (id > 10 ? 1 : id === 10 ? smooth((f - W.foam + 8) / 18) : 0);

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "sixties" | "straddle" | "dick" | "tangled" | "cheat" | "flopfirst" | "laughed" | "barup" | "mats" | "clever"
  | "masscard" | "archcard" | "towelcard" | "mexico" | "gold" | "munich" | "today" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 70, light: "day", crowd: "hook" },
  { id: 2, a: 70, b: 163, light: "day", crowd: "sixties" },
  { id: 3, a: 163, b: 248, light: "day", crowd: "straddle" },
  { id: 4, a: 248, b: 329, light: "day", crowd: "dick" },
  { id: 5, a: 329, b: 371, light: "day", crowd: "tangled" },
  { id: 6, a: 371, b: 456, light: "day", crowd: "cheat" },
  { id: 7, a: 456, b: 558, light: "day", crowd: "flopfirst" },
  { id: 8, a: 558, b: 653, light: "day", crowd: "laughed" },
  { id: 9, a: 653, b: 710, light: "day", crowd: "barup" },
  { id: 10, a: 710, b: 828, light: "day", crowd: "mats" },
  { id: 11, a: 828, b: 922, light: "day", crowd: "clever" },
  { id: 12, a: 922, b: 1108, light: "day", crowd: "masscard" },
  { id: 13, a: 1108, b: 1237, light: "day", crowd: "archcard" },
  { id: 14, a: 1237, b: 1370, light: "day", crowd: "towelcard" },
  { id: 15, a: 1370, b: 1520, light: "golden", crowd: "mexico" },
  { id: 16, a: 1520, b: 1572, light: "golden", crowd: "gold" },
  { id: 17, a: 1572, b: 1686, light: "day", crowd: "munich" },
  { id: 18, a: 1686, b: 1752, light: "day", crowd: "today" },
  { id: 19, a: 1752, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 2: 0, 8: 0, 12: 10, 13: 8, 14: 8, 15: 14, 17: 14, 18: 12, 19: 12 };
export const FLASH_AT = 70;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
/** the place of a shot: the school field or the stadium */
export const placeOf = (id: number): V3 => (id >= 15 ? STADIUM : SCHOOL);
/** the jumps of each shot (Fosbury is who 0; others are rivals 1..) */
export const JUMPS: Record<number, Jump[]> = {
  1: [{ f0: 22, dur: 34, style: "flop", h: 1.6 }],
  2: [{ f0: W.same - 10, dur: 30, style: "straddle", h: 1.6, who: 1 }],
  3: [{ f0: W.kick - 4, dur: 48, style: "straddle", h: 1.6, who: 2 }],
  5: [{ f0: W.legs - 6, dur: 26, style: "fail", h: 1.6 }],
  6: [{ f0: W.leaned - 8, dur: 26, style: "flop", h: 1.6, lean: 0.25 }, { f0: W.bit - 6, dur: 24, style: "flop", h: 1.6, lean: 0.5 }],
  7: [{ f0: W.went - 8, dur: 40, style: "flop", h: 1.6 }],
  10: [{ f0: W.landing - 14, dur: 30, style: "flop", h: 2.0 }],
  15: [{ f0: W.flopped - 10, dur: 34, style: "flop", h: 2.24 }],
  17: [0, 1, 2, 3, 4].map((k) => ({ f0: W.went2 - 30 + k * 7, dur: 30, style: "flop" as JumpStyle, h: 2.1, z: -9 + 4.5 * k, who: 3 + k })),
  18: [0, 1, 2].map((k) => ({ f0: W.flops - 28 + k * 6, dur: 30, style: "flop" as JumpStyle, h: 2.2, z: -4.5 + 4.5 * k, who: 8 + k })),
};

// ---------------- the posed props ----------------
export type Poses = { at: V3; bar: number; fall: number; mats: number; rows: number };
export const posesAt = (id: number, f: number): Poses => ({ at: placeOf(id), bar: barAt(id, f), fall: barFall(id, f), mats: matsAt(id, f), rows: id === 17 ? 5 : id === 18 ? 3 : 1 });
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
export const Sc = (d: V3): V3 => add3(SCHOOL, d), St = (d: V3): V3 => add3(STADIUM, d);
/** a camera tracking a point that moves (pan with the jumper) */
const track = (f0: number, pos: V3, look: (f: number) => V3, fov: number, roll = 0) => (f: number) => ({ pos, look: look(f), fov, roll, ...{} });
/** the 3/4 jump view: from the run-up side, the bar running diagonally across the frame */
const JV = (P: (d: V3) => V3, dist = 1) => ({ pos: P([-5.5 * dist, 1.7, 7.6 * dist]), look: P([0.6, 1.5, 0]) });
/** Fosbury's mark by the bar, the bleachers' front row */
export const DICK: V3 = [-3.4, 0, 3.4], BLEACH: V3 = [-4, 0, 21];

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: low and close on the bar as Fosbury goes over it backwards
  1: [{ f: 0, s: cam(0, Sc([-2.6, 0.9, 5.0]), Sc([0.6, 1.8, 0]), 52, -0.04, 0.0016, 0.004) }],
  // 2 the 1960s: a wide of the school field, a rival straddling the bar
  2: [{ f: 66, s: cam(66, Sc([-14, 4.5, 16]), Sc([0, 1.4, 0]), 50, 0.02, 0.0016, 0.003) }],
  // 3 the straddle: the 3/4 jump view, tracking the run, kick and roll
  3: [{ f: 159, s: track(159, JV(Sc).pos, (f) => Sc([Math.max(-5, Math.min(1.5, -1.6 - (W.kick - 4 - f) * (5 / FPS))) * 0.6, 1.5, 0]), 48, 0.03) }],
  // 4 Dick Fosbury, gangly, by the bar
  4: [{ f: 244, s: cam(244, Sc([DICK[0] - 1.4, 1.5, DICK[2] + 4.8]), Sc([DICK[0], 1.15, DICK[2]]), 42, 0.03, 0.0022, 0.005) }],
  // 5 his legs get tangled: the bar comes down with him
  5: [{ f: 325, s: cam(325, JV(Sc, 0.8).pos, JV(Sc).look, 48, -0.03, 0.002, 0.004) }],
  // 6 leaning back a little, then more: the side of the bar
  6: [{ f: 367, s: cam(367, Sc([-1.2, 1.4, 9.5]), Sc([0.4, 1.5, 0]), 46, 0.03, 0.0016, 0.004) }],
  // 7 he turns around completely: low and close, head first on his back
  7: [{ f: 452, s: cam(452, Sc([1.8, 0.7, 6.0]), Sc([0.4, 1.8, 0]), 52, -0.04, 0.0018, 0.004) }],
  // 8 people laughed: the bleachers; the newspaper pops in
  8: [{ f: 554, s: cam(554, Sc([BLEACH[0] + 2, 2.4, BLEACH[2] - 7]), Sc([BLEACH[0], 1.9, BLEACH[2] + 1]), 50, 0.03, 0.002, 0.004) }],
  // 9 the bar keeps going up: close on the standard and the bar's end
  9: [{ f: 649, s: cam(649, Sc([-3.4, 1.6, BAR_HALF + 3.6]), Sc([-0.4, 1.6, BAR_HALF - 0.2]), 48, 0.03, 0.002, 0.005) }],
  // 10 soft foam mats: the mats slide in, Fosbury lands on them
  10: [{ f: 706, s: cam(706, Sc([4.5, 2.6, 8.5]), Sc([2.0, 0.9, 0]), 50, -0.03, 0.0016, 0.004) }],
  // 11 unluckily for everyone else: the rivals watch, dismayed
  11: [{ f: 824, s: cam(824, Sc([-7.0, 1.6, 6.4]), Sc([-6.0, 1.45, 2.4]), 42, 0.03, 0.002, 0.005) }],
  12: [{ f: 918, s: SC(918) }],
  13: [{ f: 1104, s: SC(1104) }],
  14: [{ f: 1233, s: SC(1233) }],
  // 15 Mexico City: the stadium wide, then the jump view for the flop
  15: [{ f: 1366, s: cam(1366, St([-13, 4.5, 12]), St([-6.5, 1.6, 1.0]), 50, 0.02, 0.0012, 0.003) },
    { f: W.fosbury2 - 4, cut: true, s: cam(W.fosbury2 - 4, JV(St).pos, JV(St).look, 48, 0.03, 0.0016, 0.004) }],
  // 16 gold medal: Fosbury with the medal, the stands behind
  16: [{ f: 1516, s: cam(1516, St([DICK[0] - 1.2, 1.5, DICK[2] + 4.6]), St([DICK[0], 1.2, DICK[2]]), 42, -0.03, 0.0022, 0.005) }],
  // 17 four years later: a row of bars, everyone flopping
  17: [{ f: 1568, s: cam(1568, St([-14, 3.2, 18]), St([0, 1.5, 0]), 52, 0.02, 0.0014, 0.003) }],
  // 18 today
  18: [{ f: 1682, s: cam(1682, St([-9, 2.0, 11]), St([0.4, 1.5, 0]), 50, -0.03, 0.0016, 0.004) }],
  // 19 golden: Fosbury lying on the mat, the copycats lying beside him
  19: [{ f: 1748, s: cam(1748, St([2.4, 4.2, 8.4]), St([2.2, 0.9, 0.3]), 48, 0.03, 0.0014, 0.003) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.backwards), 0.25], [T(W.same), 0.2], [T(W.down), 0.25], [T(W.terrible), 0.2], [T(W.tangled), 0.45],
  [T(W.back2), 0.3], [T(W.laughed), 0.2], [T(W.up), 0.2], [T(W.up2), 0.25], [T(W.hurt), 0.25], [T(W.clever), 0.2],
  [T(W.flopped + 14), 0.35], [T(W.gold), 0.3], [T(W.backwards2), 0.25], [T(W.him), 0.3]];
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
  { f: 0, cInf: 6 }, { f: 66, cInf: 2 }, { f: 159, cInf: 5 }, { f: 244, cInf: 12 }, { f: 325, cInf: 5 }, { f: 367, cInf: 5 }, { f: 452, cInf: 7 },
  { f: 554, cInf: 8 }, { f: 649, cInf: 10 }, { f: 706, cInf: 5 }, { f: 824, cInf: 10 }, { f: 918, cInf: 10 },
  { f: 1366, cInf: 2 }, { f: W.fosbury2 - 4, cInf: 5 }, { f: 1516, cInf: 12 }, { f: 1568, cInf: 3 }, { f: 1682, cInf: 4 }, { f: 1748, cInf: 6 },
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
  { a: 244, b: 329, kit: "hurdle", pos: Sc([DICK[0] - 2.6, 0, DICK[2] + 2.6]), s: 1.0, yaw: 0.6 },
  { a: 824, b: 922, kit: "bag", pos: Sc([-8.0, 0, 5.2]), s: 1.0, yaw: 0.3 },
  { a: 1516, b: 1572, kit: "hurdle", pos: St([DICK[0] - 2.4, 0, DICK[2] + 2.4]), s: 1.0, yaw: -0.4 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 2: [60, 500], 15: [80, 600], 17: [60, 500] };
void track;
