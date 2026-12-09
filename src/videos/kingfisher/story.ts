import type { LightName } from "../../engine/lights";
// Timeline of "Fixed by a Bird" (1990s Japan: bullet trains bursting out of tunnels fire a boom heard 400 m away;
// engineer and birdwatcher Eiji Nakatsu borrows the kingfisher's beak, which dives into water with barely a splash;
// the 500 Series of 1997 gets a long pointed nose: 30 % less air resistance, 13 % less power, faster; its roof arm was
// already quieter thanks to an owl's feathers): shots timed to the voice words (voice/kingfisher/words.json, frames =
// s x 30), the train posed per frame, and the camera grammar of the earlier shorts: smootherstep glides, every hold
// creeps in, big reframes are cuts, impacts are 7-frame kicks.
export const FPS = 30;
export const TOTAL = 1900;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/kingfisher/words.json) ----------------
export const W = {
  four: 0, boom: 67, from: 88, train: 93, in: 111, nineteen: 115, japans: 143, bullet: 154, faster: 179, faster2: 194,
  but: 212, burst: 231, tunnel: 244, bang: 270, giant: 295, popping: 307, bag: 323,
  job: 337, engineer: 366, eiji: 392, nakatsu: 399, make: 422, quieter: 428, without: 444, slowing: 452, down: 463,
  nakatsu2: 478, serious: 496, birdwatcher: 507,
  see: 530, train2: 542, racing: 554, tunnel2: 568, plunger: 595, syringe: 609,
  blunt: 634, nose: 640, shoves: 649, air: 659, squeezing: 681, tighter: 694, tighter2: 708,
  squeezed: 725, runs: 742, far: 783, end: 791, boom2: 809, faster3: 827, worse: 853, bang2: 862,
  luckily: 876, knew: 905, creature: 910, solves: 924, every: 946, day: 961,
  kingfisher: 974, dives: 1000, air2: 1013, water: 1024, eight: 1042, denser: 1060, barely: 1075, splash: 1085,
  beak: 1108, punch: 1119, water2: 1126, parts: 1144,
  team: 1168, fired: 1174, bullets: 1184, pipes: 1195, dropped: 1218, model: 1225, beaks: 1233, water3: 1244,
  winning: 1261, shape: 1268, exactly: 1291, kingfishers: 1312, beak2: 1325,
  nineteen2: 1340, ninety: 1348, seven: 1354, new: 1375, train3: 1378, service: 1394, long: 1408, pointed: 1422, bird: 1432, nose2: 1440,
  thirty: 1456, resistance: 1481, thirteen: 1504, power: 1526, and: 1544, faster4: 1548,
  unluckily: 1566, engineers: 1586, wasnt: 1610, first: 1627, bird2: 1633,
  arm: 1651, roof: 1659, quieter2: 1678, thanks: 1698, owls: 1709, feathers: 1719,
  so: 1736, japans2: 1739, fastest: 1751, train4: 1762, part: 1773, kingfisher2: 1779, part2: 1793, owl: 1801, and2: 1820, still: 1825, doesnt: 1831, fly: 1837,
};

// ---------------- places ----------------
/** the tunnel: its portal faces +x at x = 0 in the hillside; the line runs out along +x at z = 0 */
export const TUN: V3 = [0, D0, 0];
export const PORTAL_H = 9.5, PORTAL_W = 13;
/** the train: body bottom BODY_Y, height BODY_H, width BODY_W, cars CAR_L long; the roof arm (pantograph) sits on the
 *  second car, PANTO_BACK metres behind the nose; the contact wire at WIRE_Y */
export const BODY_Y = D0 + 0.66, BODY_H = 3.2, BODY_W = 3.2, CAR_L = 24, CARS = 5, PANTO_BACK = 45, WIRE_Y = BODY_Y + BODY_H + 1.25;
/** the resident's house by the tunnel mouth (door faces the line, -z) */
export const HOUSE: V3 = [30, D0, 18];
/** the river where Nakatsu watches the kingfisher (flows along x; water for |z - 800| < RIV_W / 2) */
export const RIV: V3 = [800, D0, 800];
export const RIV_W = 12;
/** the kingfisher's perch: the tip of a branch over the water; where it hits the water */
export const PERCH: V3 = [RIV[0] - 1.8, D0 + 1.95, RIV[2] + 3.6];
export const DIVE_TO: V3 = [RIV[0] - 2.6, D0 + 0.03, RIV[2] + 1.6];
/** the JR engineering office (one room plan; a test pipe on the bench, a water tank on the desk) */
export const ROOM: V3 = [-900, D0, -700];
export const ROOM_H = 3.4;
/** the ending: a fence on a rise by the line, two posts where the birds sit */
export const END: V3 = [700, D0, 14];
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];

// ---------------- the train ----------------
/** nose: the leading tip x (m; < 0 is inside the tunnel), kind 0 = the old blunt nose, 1 = the kingfisher beak;
 *  show: the train is in the shot; panto: the roof arm raised 0..1; speed: speed lines 0..1 */
export type Poses = { nose: number; kind: number; show: boolean; panto: number; speed: number };
const NOP: Poses = { nose: -400, kind: 0, show: false, panto: 1, speed: 0 };
export const posesAt = (id: number, f: number): Poses => {
  switch (id) {
    case 1: return { ...NOP, show: true, nose: (f - 62) * 1.35 };
    case 2: return { ...NOP, show: true, nose: 260 + (f - 108) * 1.35, speed: 1 };
    case 3: return { ...NOP, show: true, nose: (f - 266) * 1.35 };
    case 16: return { ...NOP, show: true, kind: 1, nose: 290 + (f - 1336) * 0.9, speed: 0.6 };
    case 17: return { ...NOP, show: true, kind: 1, nose: (f - 1470) * 1.6, speed: 0.6 };
    case 19: return { ...NOP, show: true, kind: 1, nose: 640 };
    case 20: return { ...NOP, show: true, kind: 1, nose: 600 + (f - 1734) * 0.55 };
    default: return NOP;
  }
};
/** the kingfisher's dive: 0 on the perch, 0..1 down to the water (slow motion), > 1 under */
export const diveAt = (f: number) => clamp01((f - (W.dives - 2)) / (W.splash - 2 - (W.dives - 2)));

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "valley" | "bang" | "office" | "brief" | "birder" | "syringecard" | "squeezecard" | "boomcard" | "speedcard"
  | "luckily" | "dive" | "beakcard" | "lab" | "matchcard" | "newtrain" | "quiet" | "firstbird" | "owl" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 108, light: "day", crowd: "hook" },
  { id: 2, a: 108, b: 210, light: "day", crowd: "valley" },
  { id: 3, a: 210, b: 334, light: "day", crowd: "bang" },
  { id: 4, a: 334, b: 420, light: "day", crowd: "office", pool: 0.3 },
  { id: 5, a: 420, b: 476, light: "day", crowd: "brief", pool: 0.3 },
  { id: 6, a: 476, b: 528, light: "day", crowd: "birder" },
  { id: 7, a: 528, b: 622, light: "day", crowd: "syringecard" },
  { id: 8, a: 622, b: 722, light: "day", crowd: "squeezecard" },
  { id: 9, a: 722, b: 822, light: "day", crowd: "boomcard" },
  { id: 10, a: 822, b: 874, light: "day", crowd: "speedcard" },
  { id: 11, a: 874, b: 970, light: "day", crowd: "luckily" },
  { id: 12, a: 970, b: 1100, light: "day", crowd: "dive" },
  { id: 13, a: 1100, b: 1162, light: "day", crowd: "beakcard" },
  { id: 14, a: 1162, b: 1258, light: "day", crowd: "lab", pool: 0.3 },
  { id: 15, a: 1258, b: 1336, light: "day", crowd: "matchcard" },
  { id: 16, a: 1336, b: 1452, light: "day", crowd: "newtrain" },
  { id: 17, a: 1452, b: 1562, light: "day", crowd: "quiet" },
  { id: 18, a: 1562, b: 1646, light: "day", crowd: "firstbird", pool: 0.3 },
  { id: 19, a: 1646, b: 1732, light: "day", crowd: "owl" },
  { id: 20, a: 1732, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 4: 12, 6: 12, 7: 10, 8: 8, 9: 8, 10: 8, 11: 10, 13: 10, 14: 10, 15: 10, 16: 12, 18: 12, 19: 10, 20: 16 };
export const FLASH_AT = 108;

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
const R = (o: V3) => (d: V3): V3 => add3(o, d);
const Rm = R(ROOM), Tn = R(TUN), Rv = R(RIV), En = R(END);
/** the train's nose at frame f of shot id, as a world point at height y */
const noseAt = (id: number, f: number, y = BODY_Y + 1.6, back = 0): V3 => [posesAt(id, f).nose - back, y, 0];
/** a slow crane between two positions */
const crane = (f0: number, p0: V3, p1: V3, look0: V3, look1: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur), L = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  return { pos: L(p0, p1), look: L(look0, look1), fov, roll };
};
/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: the tunnel mouth in the hillside over the village roofs, the resident at her door; the train bursts out
  1: [{ f: 0, s: cam(0, Tn([40, 2.2, 30]), Tn([6, 4.6, 0]), 50, -0.04, 0.0024, 0.006) },
    { f: W.boom - 4, dur: 14, s: cam(W.boom - 4, Tn([36, 2.0, 26]), Tn([8, 4.2, 0]), 46, -0.06, 0.002, 0.004) }],
  // 2 the valley: the old blunt-nosed train racing along the embankment between the rice fields, the camera pacing it
  2: [{ f: 104, cut: true, s: (f) => { const n = posesAt(2, f).nose; return { pos: [n - 34 + 0.08 * (f - 104), 4.2, 36], look: [n - 22, 4.6, 0], fov: 50, roll: 0.03 }; } }],
  // 3 the tunnel mouth from the line side: BANG as the nose clears the portal; the villagers cover their ears
  3: [{ f: 206, cut: true, s: cam(206, Tn([30, 1.7, 21]), Tn([4, 4.0, 0]), 48, 0.04, 0.002, 0.005) },
    { f: W.giant - 4, dur: 18, s: cam(W.giant - 4, Tn([33, 1.6, 23]), Tn([24, 2.0, 15]), 44, 0.03, 0.002, 0.004) }],
  // 4 the engineering office: the boss hands Nakatsu the job
  4: [{ f: 330, s: cam(330, Rm([1.5, 1.55, 3.9]), Rm([-0.2, 1.35, -1.2]), 50, -0.03, 0.002, 0.005) }],
  // 5 closer on Nakatsu: make it quieter, without slowing it down
  5: [{ f: 420, cut: true, s: cam(420, Rm([0.1, 1.5, 1.4]), Rm([-0.75, 1.5, -1.2]), 36, 0.04, 0.0022, 0.005) }],
  // 6 on the river bank at weekends: Nakatsu the birdwatcher
  6: [{ f: 472, s: cam(472, Rv([5.0, 1.5, 14.2]), Rv([1.0, 1.3, 7.6]), 48, 0.03, 0.002, 0.005) }],
  7: [{ f: 524, s: SC(524) }],
  8: [{ f: 618, s: SC(618) }],
  9: [{ f: 718, s: SC(718) }],
  10: [{ f: 818, s: SC(818) }],
  // 11 the bank again: Nakatsu grins at the kingfisher on its branch
  11: [{ f: 870, s: cam(870, Rv([4.2, 1.5, 13.4]), Rv([0.0, 1.5, 6.0]), 48, -0.03, 0.002, 0.005) },
    { f: W.kingfisher - 30, dur: 26, s: cam(W.kingfisher - 30, Rv([3.0, 1.9, 10.4]), Rv([-1.7, 1.85, 3.9]), 36, -0.03, 0.0016, 0.003) }],
  // 12 low by the water: the dive, in slow motion, and barely a ripple
  12: [{ f: 970, cut: true, s: cam(970, Rv([1.4, 1.0, 9.2]), Rv([-2.0, 1.1, 3.0]), 46, 0.04, 0.0018, 0.004) },
    { f: W.water - 8, dur: 22, s: cam(W.water - 8, Rv([0.4, 0.7, 6.6]), Rv([-2.4, 0.3, 1.9]), 40, 0.04, 0.0016, 0.004) }],
  13: [{ f: 1096, s: SC(1096) }],
  // 14 the lab: the team at the test pipe and the water tank
  14: [{ f: 1158, s: cam(1158, Rm([0.9, 1.6, 3.2]), Rm([-1.2, 1.15, -2.3]), 50, 0.03, 0.002, 0.005) },
    { f: W.dropped - 4, dur: 20, s: cam(W.dropped - 4, Rm([1.0, 1.55, 2.2]), Rm([2.2, 1.0, -0.5]), 46, 0.03, 0.002, 0.004) }],
  15: [{ f: 1254, s: SC(1254) }],
  // 16 the new train: a low camera by the line as the long beak glides past the waving village
  16: [{ f: 1332, s: (f) => { const n = posesAt(16, f).nose; return { pos: [n + 18 - 0.35 * (f - 1332), 1.3, 11.5], look: [n - 6, 2.6, 0], fov: 46, roll: -0.04 }; } },
    { f: W.long - 6, dur: 20, s: (f) => { const n = posesAt(16, f).nose; return { pos: [n + 4, 1.5, 8.5], look: [n - 6, 2.8, 0], fov: 44, roll: -0.03 }; } }],
  // 17 the tunnel mouth again: the new nose slides out quietly; the resident sips her tea
  17: [{ f: 1452, cut: true, s: cam(1452, Tn([48, 1.7, 26]), Tn([14, 3.4, 2]), 50, -0.03, 0.002, 0.005) },
    { f: W.and - 4, dur: 18, s: cam(W.and - 4, Tn([36, 1.5, 24]), Tn([27, 1.6, 16]), 44, -0.03, 0.002, 0.004) }],
  // 18 the office: the boss learns it was not his first bird
  18: [{ f: 1558, s: cam(1558, Rm([2.0, 1.5, 3.4]), Rm([-0.4, 1.35, -0.8]), 48, -0.03, 0.002, 0.005) }],
  // 19 up on the roof of the stopped train: the arm that touches the wire, and an owl
  19: [{ f: 1642, s: crane(1642, [640 - PANTO_BACK + 9, 5.2, 9], [640 - PANTO_BACK + 6.5, 6.4, 6.5], [640 - PANTO_BACK, 4.6, 0], [640 - PANTO_BACK, 5.0, 0], 46, 80, 0.04) }],
  // 20 golden: Nakatsu by the fence, the two birds on the posts, the new train gliding past below
  20: [{ f: 1728, s: cam(1728, En([-1.0, 1.6, 7.4]), En([-1.9, 1.7, -2.6]), 50, -0.03, 0.0016, 0.004) },
    { f: W.still - 6, dur: 18, s: cam(W.still - 6, En([0.6, 1.75, 3.6]), En([-1.5, 1.75, -1.6]), 46, -0.03, 0.0014, 0.003) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.boom), 0.45], [T(W.faster2), 0.2], [T(W.bang), 0.45], [T(W.bag), 0.3], [T(W.nakatsu), 0.2],
  [T(W.down), 0.25], [T(W.birdwatcher), 0.2], [T(W.syringe), 0.2], [T(W.tighter2), 0.2], [T(W.boom2), 0.4], [T(W.bang2), 0.35],
  [T(W.kingfisher), 0.2], [T(W.parts), 0.2], [T(W.water3), 0.2], [T(W.beak2), 0.25], [T(W.nose2), 0.25], [T(W.faster4), 0.3],
  [T(W.bird2), 0.3], [T(W.feathers), 0.2], [T(W.owl), 0.2], [T(W.fly), 0.35]];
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
  { f: 0, cInf: 3 }, { f: 104, cInf: 3 }, { f: 206, cInf: 4 }, { f: W.giant - 4, dur: 14, cInf: 8 }, { f: 330, cInf: 8 }, { f: 420, cInf: 11 },
  { f: 472, cInf: 7 }, { f: 524, cInf: 10 }, { f: 870, cInf: 7 }, { f: W.kingfisher - 30, dur: 20, cInf: 12 }, { f: 970, cInf: 12 },
  { f: 1096, cInf: 10 }, { f: 1158, cInf: 8 }, { f: 1254, cInf: 10 }, { f: 1332, cInf: 2 }, { f: 1452, cInf: 4 }, { f: W.and - 4, dur: 14, cInf: 8 },
  { f: 1558, cInf: 8 }, { f: 1642, cInf: 6 }, { f: 1728, cInf: 9, focus: () => En([-0.6, 1.6, 0.6]) },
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
  { a: 0, b: 108, kit: "pots", pos: Tn([35.6, 0, 26.2]), s: 1.0, yaw: 0.4 },
  { a: 472, b: 528, kit: "reeds", pos: Rv([5.4, 0, 12.6]), s: 1.0 },
  { a: 1158, b: 1258, kit: "binders", pos: Rm([1.9, 0.8, 0.6]), s: 1.0, yaw: 0.3 },
  { a: 1452, b: 1562, kit: "pots", pos: Tn([44.0, 0, 21.5]), s: 1.0, yaw: 1.2 },
  { a: 1728, b: TOTAL, kit: "reeds", pos: En([-1.8, 0, 5.0]), s: 0.9 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 1: [60, 520], 2: [50, 600], 16: [50, 520], 20: [60, 600] };
void noseAt; void add3; void smooth;
