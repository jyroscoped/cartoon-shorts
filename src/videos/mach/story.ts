// Timeline of "The Broom That Broke the Sound Barrier" (1947: pilots fear the sound barrier, planes shake near the speed
// of sound; engineers build a rocket plane shaped like a bullet; Chuck Yeager names it after his wife Glennis; a bomber
// carries it up and drops it; two nights before the flight he falls off a horse and hurts his ribs; too sore to close
// the door, afraid the doctors would ground him, he tells only Jack Ridley, who saws the handle off a broom; Yeager
// levers the door shut with it; he flies faster than sound but it is top secret; the pushes of air can't get out of the
// way and pile into one wave, like a speedboat's bow wave, the boom you hear below; the bullet shape slices through it;
// a hero nobody could know about; the most advanced aircraft in the world flew with a piece of broom inside): shots
// timed to the voice words (voice/mach/words.json, frames = s x 30), the planes posed per frame, and the camera grammar
// of the earlier shorts: smootherstep glides, every hold creeps in, big reframes are cuts, impacts are 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 2022;
export const D0 = 0; // the desert floor; the sky shots fly around the origin, far above the cloud deck
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/mach/words.json) ----------------
export const W = {
  first: 2, fly: 19, faster: 28, sound: 49, needed: 65, broom: 74, it: 94,
  in1947: 103, pilots: 143, scared: 159, barrier: 201,
  near: 218, speed: 225, sound2: 235, planes: 254, shook: 264, hard: 276, lost: 303, control: 311,
  so: 331, engineers: 336, built: 352, rocket: 362, plane: 374, shaped: 383, bullet: 400,
  pilot: 417, chuck: 433, yeager: 442, named: 464, wife: 488, glennis: 497,
  big: 518, bomber: 526, carried: 536, up: 549, dropped: 556,
  but: 575, nights: 583, flight: 609, yeager2: 626, horse: 641, riding: 652, glennis2: 667,
  dark: 691, fell: 707, off: 714, hurt: 724, ribs: 734,
  now: 752, pain: 780, close: 792, door: 816,
  doctors: 835, found: 848, out: 855, someone: 866, fly2: 884,
  so2: 901, told: 907, only: 916, friend: 933, engineer: 958, jack: 971, ridley: 982,
  ridley2: 998, grabbed: 1005, broom2: 1016, sawed: 1031, handle: 1048,
  yeager3: 1065, used: 1073, lever: 1090, door2: 1102, shut: 1109,
  luckily: 1123, plane2: 1136, worked: 1144, perfectly: 1153, yeager4: 1182, flew: 1190, faster2: 1197, sound3: 1214,
  unluckily: 1233, top: 1254, secret: 1262, couldnt: 1288, tell: 1295, anybody: 1303,
  see: 1325, plane3: 1336, pushes: 1348, air: 1360, ahead: 1365, push: 1396, races: 1405, away: 1415, speed2: 1430, sound4: 1440,
  fly3: 1457, fast: 1470, pushes2: 1495, cant: 1507, way: 1525,
  pile: 1540, one: 1558, big2: 1568, wave: 1574, wave2: 1601, speedboat: 1625,
  wave3: 1648, shook2: 1656, old: 1667, planes2: 1673, also: 1700, boom: 1710, hear: 1724, below: 1730,
  bullet2: 1750, shape: 1759, sliced: 1766, through: 1786,
  yeager5: 1803, landed: 1810, hero: 1822, nobody: 1837, know: 1856,
  most: 1880, advanced: 1888, aircraft: 1904, world: 1920, flown: 1939, piece: 1955, broom3: 1965, inside: 1976,
};

// ---------------- places ----------------
/** the sky: the plane flies at the origin (nose +x), the cloud deck far below; the clouds scroll past */
export const SKYP: V3 = [0, 0, 0];
export const DECK_Y = -90;
/** the desert: a dry lake bed, the hangar behind; the rocket plane parked nose +x on its short legs */
export const AP: V3 = [8000, 0, 0];
export const PARK_Y = 1.25;
/** the night ride: out on the desert, away from the hangar */
export const NT: V3 = [8300, 0, 320];
/** inside the hangar: the plane parked at its middle (nose +x), the workbench along the back wall (-z) */
export const HG: V3 = [-9000, 0, 300];
export const HG_X = 13, HG_Z = 10, HG_H = 9;
export const BENCH: V3 = [-6, 0, -8.6];
export const CARD_AT: V3 = [-9000, 600, 9000];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];
/** the rocket plane: length, fuselage radius; the door on its right side (+z) around x = DOOR_X */
export const LEN = 9.4, FR = 0.72, DOOR_X = 2.2;

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "broomhook" | "scared" | "shakecard" | "built" | "yeager" | "drop" | "ride" | "fall" | "pain" | "doctorcard"
  | "ridley" | "saw" | "lever" | "faster" | "secret" | "wavecard" | "boatcard" | "boom" | "slice" | "landed" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 70, light: "day", crowd: "hook" },
  { id: 2, a: 70, b: 100, light: "lamp", crowd: "broomhook" },
  { id: 3, a: 100, b: 217, light: "day", crowd: "scared" },
  { id: 4, a: 217, b: 331, light: "day", crowd: "shakecard" },
  { id: 5, a: 331, b: 412, light: "lamp", crowd: "built" },
  { id: 6, a: 412, b: 515, light: "day", crowd: "yeager" },
  { id: 7, a: 515, b: 574, light: "day", crowd: "drop" },
  { id: 8, a: 574, b: 686, light: "night", crowd: "ride" },
  { id: 9, a: 686, b: 750, light: "night", crowd: "fall" },
  { id: 10, a: 750, b: 829, light: "lamp", crowd: "pain" },
  { id: 11, a: 829, b: 900, light: "day", crowd: "doctorcard" },
  { id: 12, a: 900, b: 997, light: "lamp", crowd: "ridley" },
  { id: 13, a: 997, b: 1063, light: "lamp", crowd: "saw" },
  { id: 14, a: 1063, b: 1121, light: "lamp", crowd: "lever" },
  { id: 15, a: 1121, b: 1231, light: "day", crowd: "faster" },
  { id: 16, a: 1231, b: 1321, light: "day", crowd: "secret" },
  { id: 17, a: 1321, b: 1536, light: "day", crowd: "wavecard" },
  { id: 18, a: 1536, b: 1643, light: "day", crowd: "boatcard" },
  { id: 19, a: 1643, b: 1747, light: "day", crowd: "boom" },
  { id: 20, a: 1747, b: 1800, light: "day", crowd: "slice" },
  { id: 21, a: 1800, b: 1874, light: "golden", crowd: "landed" },
  { id: 22, a: 1874, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 0, 4: 10, 5: 10, 6: 10, 7: 10, 8: 14, 10: 12, 11: 10, 12: 10, 15: 10, 16: 10, 17: 10, 18: 8, 19: 10, 20: 8, 21: 14 };
export const FLASH_AT = 100;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
export const SKY_SHOTS = [1, 7, 15, 20];
/** shots inside the hangar */
export const HANGAR_SHOTS = [2, 5, 10, 12, 13, 14];

// ---------------- the planes ----------------
/** the rocket plane: where it is, its legs (parked), the rocket flame 0..1, the shock cone 0..1, the door 0 open .. 1
 *  shut, the broom handle wedged in the door; the bomber (shot 7) and the clouds scrolling past */
export type PlanePose = { show: boolean; pos: V3; yaw: number; pitch: number; roll: number; gear: boolean; flame: number; cone: number; door: number; handle: boolean; clouds: number };
export type BomberPose = { show: boolean; pos: V3 };
const NOPL: PlanePose = { show: false, pos: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, gear: false, flame: 0, cone: 0, door: 1, handle: false, clouds: 0 };
export const planeAt = (id: number, f: number): PlanePose => {
  const t = f / FPS;
  const fly: PlanePose = { ...NOPL, show: true, pos: [0, 0.2 * Math.sin(t * 1.1), 0], pitch: 0.015 * Math.sin(t * 0.8), roll: 0.02 * Math.sin(t * 0.6), flame: 1, clouds: t * 40 };
  const hang: PlanePose = { ...NOPL, show: true, pos: add3(HG, [0, PARK_Y, 0]), gear: true, door: 0 };
  const park: PlanePose = { ...hang, pos: add3(AP, [0, PARK_Y, 0]) };
  switch (id) {
    case 1: return { ...fly, cone: 1, clouds: t * 70 };
    case 2: return { ...hang, door: 1, handle: true };
    case 3: return { ...park, door: 1 };
    case 5: case 12: case 13: return hang;
    case 6: return park;
    case 7: {
      // hanging under the bomber's belly, then released at "dropped": it falls away and back
      const u = Math.max(0, f - (W.dropped - 2)) / FPS;
      return { ...fly, pos: [0.6 - 3.0 * u * u, -3.1 - 5.5 * u * u, 0], pitch: -0.06 * Math.min(1, u * 2), flame: 0, roll: 0, clouds: t * 30 };
    }
    case 10: return { ...hang, door: 0.12 + 0.08 * Math.sin(t * 6) * smooth((f - W.close + 4) / 8) };
    case 14: return { ...hang, door: 0.15 + 0.85 * smooth((f - W.lever + 2) / 16), handle: true };
    case 15: return { ...fly, cone: smooth((f - W.faster2 + 2) / 18), clouds: t * 90 };
    case 19: {
      // high over the desert, crossing the sky left to right
      const u = (f - 1643) / 104;
      return { ...fly, pos: add3(AP, [-60 + 100 * u, 120, -240]), cone: 1, roll: 0 };
    }
    case 20: return { ...fly, cone: 1, clouds: t * 90 };
    case 21: return { ...park, door: 0 };
    case 22: return { ...park, door: 1, handle: true };
    default: return NOPL;
  }
};
export const bomberAt = (id: number, f: number): BomberPose => {
  const t = f / FPS;
  if (id === 7) return { show: true, pos: [0, 0.2 * Math.sin(t * 0.9), 0] };
  return { show: false, pos: [0, 0, 0] };
};

// ---------------- the posed props ----------------
export type PropPose = { t: number; id: number; f: number; plane: PlanePose; bomber: BomberPose; golden: boolean };
export const propPose = (id: number, f: number): PropPose =>
  ({ t: f / FPS, id, f, plane: planeAt(id, f), bomber: bomberAt(id, f), golden: SHOTS[id - 1].light === "golden" });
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
const Rm = (o: V3) => (d: V3): V3 => add3(o, d);
const H = Rm(HG), A = Rm(AP), N = Rm(NT), G = Rm(SKYP);
/** a slow crane between two positions and two targets */
const crane = (f0: number, p0: V3, p1: V3, l0: V3, l1: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur);
  return { pos: [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u] as V3, look: [l0[0] + (l1[0] - l0[0]) * u, l0[1] + (l1[1] - l0[1]) * u, l0[2] + (l1[2] - l0[2]) * u] as V3, fov, roll };
};
/** a camera that flies with the plane (it bobs; the lens rides along so the plane holds steady in frame) */
const withPlane = (id: number, s: (f: number) => Shot) => (f: number): Shot => {
  const p = planeAt(id, f).pos, c = s(f);
  return { ...c, pos: add3(c.pos, [0, p[1] * 0.85, 0]), look: add3(c.look, [0, p[1], 0]) };
};
/** the door on the plane's right side, parked (relative to the plane's place) */
export const DOOR: V3 = [DOOR_X, PARK_Y + 0.12, FR];

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: the orange rocket plane above the clouds, the shock cone off its nose; a crane in from ahead and below
  1: [{ f: 0, s: withPlane(1, crane(0, G([15, -3.2, 12]), G([10.5, -1.4, 8.5]), G([0.5, 0.2, 0]), G([0, 0.3, 0]), 40, 80, -0.04)) }],
  // 2 the broom: close on the shut door, the sawn-off handle wedged in it (hangar lamp)
  2: [{ f: 66, s: cam(66, H([DOOR[0] + 0.1, DOOR[1] + 0.3, 2.9]), H([DOOR[0] - 0.15, DOOR[1] - 0.05, 0.7]), 42, 0.04, 0.003, 0.008) }],
  // 3 1947, the desert airfield: pilots outside the hangar look up at the sky, worried
  3: [{ f: 100, s: crane(100, A([-5, 1.4, 21]), A([-6, 1.5, 18.5]), A([-9, 2.4, 9]), A([-9, 2.0, 9.5]), 46, 110, 0.02) }],
  4: [{ f: 213, s: SC(213) }],
  // 5 the engineers round the new plane in the hangar
  5: [{ f: 327, s: cam(327, H([5.8, 2.3, 7.6]), H([0.4, 1.2, 0]), 46, -0.03, 0.002, 0.005) }],
  // 6 Yeager and Glennis by its nose in the sun
  6: [{ f: 408, s: cam(408, A([8.6, 1.6, 8.4]), A([4.8, 1.25, 1.2]), 44, 0.03, 0.002, 0.005) }],
  // 7 the bomber carries it up and drops it (from below and to the side); the lens drops with it
  7: [{ f: 511, s: crane(511, G([-30, -20, 46]), G([-32, -24, 42]), G([0, -3.2, 0]), G([-2, -8, 0]), 42, 63, 0.03) }],
  // 8 night: two riders on the desert under the moon
  8: [{ f: 570, s: crane(570, N([-1, 1.5, 11]), N([1.5, 1.45, 9.5]), N([-1.6, 1.6, 0]), N([1.2, 1.5, 0]), 46, 116, -0.02) }],
  // 9 he falls off in the dark
  9: [{ f: 682, s: cam(682, N([4.6, 1.3, 7.4]), N([3.6, 1.0, 0.3]), 46, 0.04, 0.003, 0.008) }],
  // 10 too sore to close the door: Yeager at the plane's door, a hand on his ribs
  10: [{ f: 746, s: cam(746, H([4.4, 1.7, 5.4]), H([2.4, 1.3, 1.1]), 44, -0.03, 0.0024, 0.006) }],
  11: [{ f: 825, s: SC(825) }],
  // 12 he tells only Jack Ridley (by the tail, out of everyone's way)
  12: [{ f: 896, s: cam(896, H([-1.6, 1.6, 7.6]), H([-2.6, 1.3, 3.3]), 44, 0.03, 0.002, 0.005) }],
  // 13 Ridley at the workbench saws the handle off a broom
  13: [{ f: 993, s: cam(993, H([BENCH[0] + 0.9, 1.6, BENCH[2] + 5.8]), H([BENCH[0], 1.2, BENCH[2] + 1.2]), 44, -0.03, 0.003, 0.008) }],
  // 14 the handle levers the door shut (close, square-on)
  14: [{ f: 1059, s: cam(1059, H([DOOR[0] - 0.1, DOOR[1] + 0.25, 3.1]), H([DOOR[0] - 0.15, DOOR[1] - 0.05, 0.75]), 42, -0.03, 0.003, 0.008) }],
  // 15 faster than sound: from ahead and beside, the cone snapping on at "sound"
  15: [{ f: 1117, s: withPlane(15, crane(1117, G([30, -4, 22]), G([20, -1, 16]), G([0, 0, 0]), G([1, 0.3, 0]), 42, 100, 0.05)) }],
  // 16 top secret: Yeager among the curious pilots, lips zipped
  16: [{ f: 1227, s: cam(1227, A([-3.2, 1.6, 11.6]), A([-4.6, 1.3, 5.2]), 44, -0.02, 0.002, 0.005) }],
  17: [{ f: 1317, s: SC(1317) }],
  18: [{ f: 1532, s: SC(1532) }],
  // 19 the boom: people on the lake bed below, the tiny plane crossing high above
  19: [{ f: 1639, s: crane(1639, A([-4, 1.1, 22]), A([-5, 1.0, 19]), A([-8, 4, 4]), A([-7, 6, 4]), 52, 100, 0.03) }],
  // 20 the bullet shape slices through: close along the nose and the cone
  20: [{ f: 1743, s: withPlane(20, cam(1743, G([9.5, 1.6, 7.5]), G([2.6, 0.2, 0]), 40, -0.05, 0.003, 0.008)) }],
  // 21 golden: landed on the lake bed, Yeager beside it, the others far off
  21: [{ f: 1796, s: cam(1796, A([9.6, 1.5, 11.5]), A([1.6, 1.3, 0.6]), 44, 0.03, 0.002, 0.005) }],
  // 22 golden, the end: in on the door, the handle still in it
  22: [{ f: 1870, s: crane(1870, A([6.4, 1.6, 6.8]), A([DOOR[0] + 0.2, DOOR[1] + 0.3, 3.3]), A([3.0, 1.3, 0.8]), A([DOOR[0] - 0.15, DOOR[1] - 0.05, 0.72]), 44, 120, 0.03) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.broom), 0.3], [T(W.shook), 0.25], [T(W.dropped), 0.2], [T(W.fell), 0.35], [T(W.sawed), 0.2],
  [T(W.shut), 0.3], [T(W.sound3), 0.35], [T(W.boom), 0.4], [T(W.broom3), 0.25]];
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
  { f: 0, cInf: 3 }, { f: 66, cInf: 14 }, { f: 100, cInf: 4 }, { f: 213, cInf: 10 }, { f: 327, cInf: 7 }, { f: 408, cInf: 8 },
  { f: 511, cInf: 3 }, { f: 570, cInf: 6 }, { f: 682, cInf: 9 }, { f: 746, cInf: 9 }, { f: 825, cInf: 10 }, { f: 896, cInf: 9 },
  { f: 993, cInf: 10 }, { f: 1059, cInf: 14 }, { f: 1117, cInf: 3 }, { f: 1227, cInf: 8 }, { f: 1317, cInf: 10 },
  { f: 1639, cInf: 3 }, { f: 1743, cInf: 6 }, { f: 1796, cInf: 7 }, { f: 1870, cInf: 8 },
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
  { a: 100, b: 217, kit: "barrels", pos: A([-1.6, 0, 18.5]), s: 1.0, yaw: 0.3 },
  { a: 412, b: 515, kit: "chocks", pos: A([7.4, 0, 5.6]), s: 1.0, yaw: 0.2 },
  { a: 896, b: 997, kit: "toolbox", pos: H([-0.6, 0, 6.2]), s: 1.0, yaw: -0.3 },
  { a: 1643, b: 1747, kit: "barrels", pos: A([-2.4, 0, 17.6]), s: 1.0, yaw: -0.2 },
  { a: 574, b: 686, kit: "cactus", pos: N([3.4, 0, 6.6]), s: 1.0 },
];
/** per-shot fog (near, far) override: the sky shots see far over the cloud deck; the desert sees the far hills */
export const FOG_SHOT: Record<number, [number, number]> = { 1: [300, 2600], 7: [300, 2600], 15: [300, 2600], 20: [300, 2600],
  3: [200, 2400], 6: [200, 2400], 16: [200, 2400], 19: [200, 2400], 21: [200, 2200], 22: [200, 2200], 8: [60, 900], 9: [60, 900] };
