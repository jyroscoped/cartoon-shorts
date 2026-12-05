// Timeline of "The Wave That Wouldn't Stop" (1834: John Scott Russell watches a canal boat stop, the water it was
// pushing rolls on alone as one smooth hump, and he chases it on horseback): shots timed to the voice words
// (voice/wave/words.json, frames = s x 30), the wave, boat and horse posed per frame, and the camera grammar of the
// earlier shorts: smootherstep glides 18-40 f, every hold creeps in, big reframes are cuts, impacts are 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 2000;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/wave/words.json) ----------------
export const W = {
  y1834: 2, engineer: 52, chased: 64, one: 75, wave: 92, horseback: 104, formile: 126, two: 142,
  hes: 156, john: 160, russell: 181, canal: 206, edinburgh: 218, working: 246, how: 260, boats: 273, faster: 282,
  boat: 301, comes: 308, pulled: 328, horses: 345, then: 365, suddenly: 371, stops: 380,
  water: 403, pushing: 421, keeps: 432, piles: 465, up: 476, front: 483, rolls: 495, alone: 511,
  smooth: 532, hump: 542, thirty: 565, feet: 574, foot: 592, high: 599, sliding: 614,
  normal: 651, spread: 670, fade: 687, thisone: 700, going: 729,
  so: 745, jumps: 758, horse: 773, follows: 785, eight: 821, miles: 826, hour: 840,
  break1: 861, spread2: 873, shrinks: 904, until: 925, loses: 933, bends: 951,
  luckily: 970, hooked: 994, builds: 1016, tank: 1034, home: 1042,
  unluckily: 1057, scientists: 1087, day: 1107, believe: 1125, him: 1136,
  see: 1147, shallow: 1158, taller: 1190, travels: 1208, faster2: 1220, shorter: 1235,
  hump2: 1258, wants: 1274, flat: 1293, pancake: 1316, batter: 1329,
  tall: 1351, middle: 1360, rushing: 1377, forward: 1388, catch: 1400, edges: 1419,
  cancel: 1443, so2: 1467, holds: 1481, shape: 1492, rollson: 1505,
  science: 1525, century: 1547, computers: 1570, catchup: 1594, now: 1621, studied: 1647, sending: 1661, light: 1671, glass: 1688, fibres: 1696,
  and95: 1716, y1995: 1722, named: 1763, bridge: 1784, man: 1805, raced: 1817, wave2: 1828, horse2: 1843,
  today: 1862, carries: 1872, over: 1913, busy: 1919, road: 1928, cars: 1943,
};

// ---------------- places ----------------
/** the canal runs along +x; water surface WY, half width HW; the towpath is on its +z side (z = zc + 3.5 .. 7) */
export const HW = 3.5, WY = D0 - 0.28, PATH_Z = 5.1;
/** the canal bends away toward -z past BEND (where Russell loses the wave) */
export const BEND = 118;
export const zc = (x: number) => (x < BEND ? 0 : -((x - BEND) ** 2) / 45);
/** rooms (interiors) and the 1995 aqueduct */
export const TANK: V3 = [-900, D0, 300], STUDY: V3 = [-900, D0, 340], COMP: V3 = [-900, D0, 380];
export const AQ: V3 = [700, D0, 700];
export const DECK = 5.4; // aqueduct towpath height above the road
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "intro" | "boat" | "bow" | "hump" | "fade" | "jump" | "bends" | "tank" | "doubt"
  | "speedcard" | "pancake" | "catch" | "balance" | "computer" | "fibre" | "naming" | "road";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 152, light: "day", crowd: "hook" },
  { id: 2, a: 152, b: 297, light: "day", crowd: "intro" },
  { id: 3, a: 297, b: 397, light: "day", crowd: "boat" },
  { id: 4, a: 397, b: 526, light: "day", crowd: "bow", pool: 0.12 },
  { id: 5, a: 526, b: 649, light: "day", crowd: "hump" },
  { id: 6, a: 649, b: 743, light: "day", crowd: "fade", pool: 0.12 },
  { id: 7, a: 743, b: 852, light: "day", crowd: "jump" },
  { id: 8, a: 852, b: 968, light: "golden", crowd: "bends" },
  { id: 9, a: 968, b: 1055, light: "day", crowd: "tank", pool: 0.35 },
  { id: 10, a: 1055, b: 1143, light: "day", crowd: "doubt", pool: 0.4 },
  { id: 11, a: 1143, b: 1256, light: "day", crowd: "speedcard" },
  { id: 12, a: 1256, b: 1342, light: "day", crowd: "pancake" },
  { id: 13, a: 1342, b: 1433, light: "day", crowd: "catch" },
  { id: 14, a: 1433, b: 1523, light: "day", crowd: "balance" },
  { id: 15, a: 1523, b: 1621, light: "day", crowd: "computer", pool: 0.35 },
  { id: 16, a: 1621, b: 1714, light: "day", crowd: "fibre" },
  { id: 17, a: 1714, b: 1857, light: "day", crowd: "naming" },
  { id: 18, a: 1857, b: TOTAL, light: "golden", crowd: "road" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 8: 10, 9: 10, 10: 8, 11: 8, 12: 8, 13: 8, 14: 8, 15: 10, 16: 8, 17: 12, 18: 12 };
export const FLASH_AT = 152;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the posed wave, boat and horse ----------------
/** the freed wave's centre: it gathers at the bow (x 1.4), lets go on "rolls" and reaches its speed in half a second */
const released = (f: number) => { const u = Math.max(0, (f - (W.rolls - 3)) / FPS); return 1.4 + 3.4 * (u < 0.5 ? u * u : u - 0.25); };
export const waveX = (id: number, f: number): number => {
  if (id === 1) return 40 + 3.6 * (f / FPS);
  if (id >= 4 && id <= 6) return released(f);
  if (id === 7) return released(743) + 3.4 * ((f - 743) / FPS);
  if (id === 8) return 112 + 4.2 * ((f - 852) / FPS);
  if (id === 18) return AQ[0] - 8.5 + 3.0 * ((f - 1851) / FPS);
  return -300;
};
export const waveH = (id: number, f: number): number => {
  if (id === 4) return 0.2 * smooth((f - (W.water - 3)) / 30) + 0.5 * smooth((f - (W.piles - 6)) / 22);
  if (id === 8) return 0.7 - 0.34 * smooth((f - (W.shrinks - 3)) / 44);
  if (id === 18) return 0.42;
  if (id === 6 && f < W.thisone - 3) return 0; // the ordinary ripples have the water to themselves
  return 0.7;
};
/** the canal boat's bow: it comes on at 2.4 m/s and stops dead on "stops" */
export const boatX = (id: number, f: number): number => {
  if (id === 18) return AQ[0] + 4;
  if (f >= W.stops - 3) return 0.25 * easeOut((f - (W.stops - 3)) / 10);
  return -2.4 * ((W.stops - 3 - f) / FPS);
};
/** Russell and his horse on the towpath: x, and 0 = on foot beside it .. 1 = in the saddle; gallop 0..1 */
export const rider = (id: number, f: number): { x: number; up: number; gallop: number; show: boolean } => {
  if (id === 1) return { x: waveX(1, f) - 1.6, up: 1, gallop: 1, show: true };
  if (id === 7) {
    const go = Math.max(0, (f - (W.horse + 2)) / FPS), d = go < 1 ? 2.6 * go * go : 2.6 + 5.2 * (go - 1);
    return { x: 31.6 + d, up: smooth((f - (W.jumps - 3)) / 14), gallop: f > W.horse + 2 ? 1 : 0, show: true };
  }
  if (id === 8) {
    const x = Math.min(waveX(8, f) - 2.6, 116.2), stop = f >= W.loses - 4;
    return { x: stop ? Math.min(116.6, x + 0.4) : x, up: 1, gallop: x < 116.1 && !stop ? 1 : 0, show: true };
  }
  return { x: 0, up: 0, gallop: 0, show: false };
};

export type PropPose = {
  t: number;
  wave: { x: number; h: number; z: number; len: number; yaw: number };
  boat: { x: number; show: boolean; bob: number };
  tow: number;      // tow rope: 0 slack .. 1 taut
  measure: number;  // the yellow measuring arrow along the hump (30 ft) 0..1
  measureH: number; // and the one up it (a foot or so) 0..1
  tank: number;     // the little wave in his home tank: x offset (m)
  reel: number;     // computer tape reels' angle
  ribbon: number;   // the naming ribbon: 0 whole .. 1 cut and fallen
  cars: number;     // road traffic time (s)
};
export const propPose = (id: number, f: number): PropPose => {
  const wx = waveX(id, f), onAq = id === 18;
  const z = onAq ? AQ[2] : zc(wx);
  const yaw = onAq ? 0 : -Math.atan((zc(wx + 1) - zc(wx - 1)) / 2);
  return {
    t: f / FPS,
    wave: { x: wx, h: waveH(id, f), z, len: onAq ? 1.3 : 2.0, yaw },
    boat: { x: boatX(id, f), show: id === 3 || id === 4 || id === 5 || id === 18, bob: f > W.stops ? 0.02 : 0.008 },
    tow: id === 3 && f < W.stops - 3 ? 1 : 0.2,
    measure: id === 5 && f < W.sliding - 3 ? smooth((f - (W.thirty - 6)) / 12) : 0,
    measureH: id === 5 && f < W.sliding - 3 ? smooth((f - (W.foot - 6)) / 8) : 0,
    tank: -0.95 + 1.9 * smooth((f - (W.builds - 14)) / 62),
    reel: id === 15 ? (f / FPS) * (f > W.computers - 4 ? 7 : 1.2) : 0,
    ribbon: id === 18 ? 1 : smooth((f - (W.named - 3)) / 12),
    cars: f / FPS,
  };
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
const IN = (o: V3, d: V3): V3 => add3(o, d);
const SC = (f0: number) => (f: number) => dolly(CARD_CAM, CARD_AT, pushK(f, f0, 0.0016), { fov: 40 });
const A = (d: V3): V3 => add3(AQ, d);

// 1: hook: from the far bank, Russell galloping level with one hump of water; the hump close; Russell close; then high
// behind them as the pair run away down the canal
const S1a = (f: number) => { const x = waveX(1, f); return dolly([x + 4.5, 2.9, -10.5], [x - 0.8, 1.15, 1.8], pushK(f, 0, 0.0018, 0.004), { fov: 54, roll: -0.04 }); };
const S1b = (f: number) => { const x = waveX(1, f); return dolly([x + 6.4, 2.7, -8.2], [x - 0.2, 1.15, 1.4], pushK(f, W.wave - 3, 0.003, 0.007), { fov: 44, roll: 0.05 }); };
const S1c = (f: number) => { const x = rider(1, f).x; return dolly([x + 6.4, 2.1, 0.2], [x + 0.2, 2.0, PATH_Z], pushK(f, W.horseback - 3, 0.003, 0.006), { fov: 44, roll: -0.04 }); };
const S1d = (f: number) => { const x = waveX(1, f); return dolly([x - 12, 6.6, -3.4], [x + 4, 0.2, 1.8], pushK(f, W.formile - 3, 0.0026, 0.005), { fov: 50, roll: 0.03 }); };
// 2: Russell on the towpath; the canal and Edinburgh from high up; Russell thinking about boats
const S2a = (f: number) => dolly([-28.4, 1.75, 10.4], [-30.1, 1.4, PATH_Z], pushK(f, 148, 0.0028, 0.007), { fov: 44, roll: 0.03 });
const S2b = (f: number) => dolly([-46, 15, 30], [6, 2.5, -14], pushK(f, W.canal - 3, 0.0024, 0.005), { fov: 52, roll: -0.02 });
const S2c = (f: number) => dolly([-32.8, 1.9, 10.2], [-29.9, 1.85, PATH_Z], pushK(f, W.working - 3, 0.0028, 0.006), { fov: 46, roll: -0.04 });
// 3: the boat coming on behind its two horses, down the canal; the horses side on; the boat from the far bank, stopping
const S3a = (f: number) => dolly([17, 3.3, -2.6], [0.5, 1.0, 2.6], pushK(f, 293, 0.0026, 0.006), { fov: 48, roll: 0.03 });
const S3b = (f: number) => { const x = boatX(3, f); return dolly([x + 13.5, 1.9, -5.6], [x + 9.6, 1.45, PATH_Z], pushK(f, W.pulled - 3, 0.0028, 0.006), { fov: 48, roll: -0.04 }); };
const S3c = (f: number) => dolly([4.8, 2.7, -8.8], [-1.8, 0.9, 1.0], pushK(f, W.then - 3, 0.0026, 0.007), { fov: 50, roll: 0.03 });
// 4: close on the bow as the water runs on; side on as it piles up; from over the boat as it rolls away alone
const S4a = (f: number) => dolly([7.6, 3.3, -6.6], [0.2, 0.3, 0.9], pushK(f, 393, 0.003, 0.006), { fov: 44, roll: -0.03 });
const S4b = (f: number) => dolly([2.6, 1.35, -7.4], [1.3, 0.35, 0.6], pushK(f, W.piles - 3, 0.003, 0.007), { fov: 44, roll: 0.04 });
const S4c = (f: number) => { const x = 1.4 + 0.55 * (waveX(4, f) - 1.4); return dolly([-6.5, 4.4, -5.8], [x + 1.2, 0.1, 0.4], pushK(f, W.rolls - 3, 0.0022, 0.005), { fov: 48, roll: -0.03 }); };
// 5: the hump measured, seen on the quarter; then from high behind as it slides down the canal
const S5a = (f: number) => { const x = waveX(5, f); return dolly([x + 8.6, 3.5, -9.2], [x, 0.35, 0], pushK(f, 522, 0.0018, 0.004), { fov: 48, roll: 0.03 }); };
const S5b = (f: number) => { const x = waveX(5, f); return dolly([x - 10.5, 5.6, -1.6], [x + 4, 0, 0.2], pushK(f, W.sliding - 3, 0.0026, 0.005), { fov: 46, roll: -0.03 }); };
// 6: ordinary ripples spreading and fading, from above; the hump coming straight on, low
const S6a = (f: number) => dolly([28.5, 4.6, -6.2], [24, -0.1, 0.2], pushK(f, 645, 0.0028, 0.006), { fov: 46, roll: -0.03 });
const S6b = (f: number) => { const x = waveX(6, f); return dolly([x + 10.5, 3.0, -5.6], [x - 0.4, 0.4, 0.8], pushK(f, W.thisone - 3, 0.003, 0.007), { fov: 44, roll: 0.04 }); };
// 7: he swings up onto the horse; the chase from the far bank; close on the pair at speed
const S7a = (f: number) => dolly([28.6, 1.9, 11.8], [31.4, 1.65, PATH_Z], pushK(f, 739, 0.0026, 0.006), { fov: 46, roll: -0.03 });
const S7b = (f: number) => { const x = rider(7, f).x; return dolly([x + 5.5, 3.0, -10.4], [x + 0.2, 1.2, 1.9], pushK(f, W.follows - 3, 0.0022, 0.005), { fov: 54, roll: 0.04 }); };
const S7c = (f: number) => { const x = rider(7, f).x; return dolly([x + 6.8, 1.9, 0.4], [x + 0.3, 2.0, PATH_Z], pushK(f, W.eight - 3, 0.003, 0.006), { fov: 44, roll: -0.04 }); };
// 8: golden: the hump still whole, side on; lower as it shrinks; from behind Russell as it goes round the bend
const S8a = (f: number) => { const x = waveX(8, f); return dolly([x + 5.6, 2.8, -7.8], [x - 0.5, 0.65, 0.9], pushK(f, 848, 0.0024, 0.005), { fov: 46, roll: 0.03 }); };
const S8b = (f: number) => { const x = waveX(8, f); return dolly([x + 8.0, 3.4, -8.4], [x - 1.4, 0.9, 1.9], pushK(f, W.shrinks - 9, 0.003, 0.006), { fov: 42, roll: -0.04 }); };
const S8c = (f: number) => dolly([106.0, 5.0, 4.4], [123, 0.8, 4.0], pushK(f, W.until - 3, 0.0028, 0.006), { fov: 48, roll: 0.02 });
// 9: his own wave tank at home; close on the little hump
const S9a = (f: number) => dolly(IN(TANK, [0.9, 2.1, 3.8]), IN(TANK, [0, 1.25, -0.8]), pushK(f, 963, 0.0028, 0.006), { fov: 46, roll: -0.03 });
const S9b = (f: number) => dolly(IN(TANK, [1.7, 1.75, 1.5]), IN(TANK, [0.2, 1.05, -0.45]), pushK(f, W.builds - 3, 0.003, 0.006), { fov: 44, roll: 0.04 });
// 10: the learned gentlemen; close as they shake their heads
const S10a = (f: number) => dolly(IN(STUDY, [0.1, 1.95, 5.9]), IN(STUDY, [-0.2, 1.3, -0.7]), pushK(f, 1051, 0.0028, 0.006), { fov: 46, roll: 0.03 });
const S10b = (f: number) => dolly(IN(STUDY, [0.1, 1.8, 3.4]), IN(STUDY, [-0.72, 1.5, -0.9]), pushK(f, W.day - 3, 0.003, 0.006), { fov: 44, roll: -0.04 });
// 15: a century on: the computer room; close on the spinning reels
const S15a = (f: number) => dolly(IN(COMP, [0.9, 2.0, 4.3]), IN(COMP, [0, 1.4, -0.8]), pushK(f, 1518, 0.0028, 0.006), { fov: 46, roll: -0.03 });
const S15b = (f: number) => dolly(IN(COMP, [0.9, 2.0, 3.9]), IN(COMP, [0.08, 1.6, -1.2]), pushK(f, W.computers - 3, 0.003, 0.006), { fov: 44, roll: 0.04 });
// 17: 1995: the ribbon on the new aqueduct; its side from the road with the plaque; close on the plaque
const S17a = (f: number) => dolly(A([2.4, DECK + 2.2, 11.6]), A([0, DECK + 1.25, 4.6]), pushK(f, 1708, 0.0026, 0.006), { fov: 46, roll: 0.03 });
const S17b = (f: number) => dolly(A([6.5, 2.6, 22]), A([0, 4.6, 5]), pushK(f, W.named - 3, 0.0026, 0.006), { fov: 50, roll: -0.03 });
const S17c = (f: number) => dolly(A([1.1, 4.7, 12.6]), A([0, DECK - 0.65, 6.1]), pushK(f, W.man - 3, 0.003, 0.007), { fov: 36, roll: 0.04 });
// 18: golden: the canal carried high over the road, from above; then from the road as the cars pass under, craning up
const S18a = (f: number) => { const x = waveX(18, f) - AQ[0]; return dolly(A([x - 4.6, 10.4, 15.5]), A([x + 1.3, 4.9, 2.4]), pushK(f, 1851, 0.0024, 0.005), { fov: 48, roll: -0.03 }); };
const S18b = (f: number) => { const u = glide((f - W.busy - 20) / 60); return dolly(A([3.5, 2.0 + 5.5 * u, 25]), A([0, 3.8 + 0.6 * u, 3]), pushK(f, W.over - 3, 0.0026, 0.005), { fov: 52, roll: 0.02 }); };

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: W.wave - 3, cut: true, s: S1b }, { f: W.horseback - 3, cut: true, s: S1c }, { f: W.formile - 3, cut: true, s: S1d }],
  2: [{ f: 148, s: S2a }, { f: W.canal - 3, cut: true, s: S2b }, { f: W.working - 3, cut: true, s: S2c }],
  3: [{ f: 293, s: S3a }, { f: W.pulled - 3, cut: true, s: S3b }, { f: W.then - 3, cut: true, s: S3c }],
  4: [{ f: 393, s: S4a }, { f: W.piles - 3, cut: true, s: S4b }, { f: W.rolls - 3, cut: true, s: S4c }],
  5: [{ f: 522, s: S5a }, { f: W.sliding - 3, cut: true, s: S5b }],
  6: [{ f: 645, s: S6a }, { f: W.thisone - 3, cut: true, s: S6b }],
  7: [{ f: 739, s: S7a }, { f: W.follows - 3, cut: true, s: S7b }, { f: W.eight - 3, cut: true, s: S7c }],
  8: [{ f: 847, s: S8a }, { f: W.shrinks - 9, cut: true, s: S8b }, { f: W.until - 3, cut: true, s: S8c }],
  9: [{ f: 963, s: S9a }, { f: W.builds - 3, cut: true, s: S9b }],
  10: [{ f: 1051, s: S10a }, { f: W.day - 3, cut: true, s: S10b }],
  11: [{ f: 1139, s: SC(1139) }],
  12: [{ f: 1252, s: SC(1252) }],
  13: [{ f: 1338, s: SC(1338) }],
  14: [{ f: 1429, s: SC(1429) }],
  15: [{ f: 1518, s: S15a }, { f: W.computers - 3, cut: true, s: S15b }],
  16: [{ f: 1617, s: SC(1617) }],
  17: [{ f: 1708, s: S17a }, { f: W.named - 3, cut: true, s: S17b }, { f: W.man - 3, cut: true, s: S17c }],
  18: [{ f: 1851, s: S18a }, { f: W.over - 3, cut: true, s: S18b }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.wave), 0.3], [T(W.stops), 0.45], [T(W.rolls), 0.25], [T(W.jumps), 0.3], [T(W.loses), 0.25], [T(W.believe), 0.3], [T(W.flat), 0.25], [T(W.cancel), 0.25], [T(W.named), 0.3], [T(W.cars), 0.35]];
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
  { f: 0, cInf: 6 },
  { f: W.wave - 3, cInf: 12 },
  { f: W.horseback - 3, cInf: 12 },
  { f: W.formile - 3, cInf: 3 },
  { f: 148, cInf: 13 },
  { f: W.canal - 3, cInf: 0 },
  { f: W.working - 3, cInf: 12 },
  { f: 293, cInf: 5 },
  { f: W.pulled - 3, cInf: 10 },
  { f: W.then - 3, cInf: 5 },
  { f: 393, cInf: 12 },
  { f: W.piles - 3, cInf: 11 },
  { f: W.rolls - 3, cInf: 4 },
  { f: 522, cInf: 4 },
  { f: W.sliding - 3, cInf: 3 },
  { f: 645, cInf: 10 },
  { f: W.thisone - 3, cInf: 12 },
  { f: 739, cInf: 12 },
  { f: W.follows - 3, cInf: 5 },
  { f: W.eight - 3, cInf: 12 },
  { f: 847, cInf: 8 },
  { f: W.shrinks - 9, cInf: 12 },
  { f: W.until - 3, cInf: 3 },
  { f: 963, cInf: 12 },
  { f: W.builds - 3, cInf: 15 },
  { f: 1051, cInf: 10 },
  { f: W.day - 3, cInf: 13 },
  { f: 1139, cInf: 10 },             // cards
  { f: 1518, cInf: 11 },
  { f: W.computers - 3, cInf: 14 },
  { f: 1617, cInf: 10 },             // card
  { f: 1708, cInf: 11 },
  { f: W.named - 3, cInf: 3 },
  { f: W.man - 3, cInf: 12 },
  { f: 1851, cInf: 0 },
  { f: W.over - 3, cInf: 4 },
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
  { a: 152, b: W.canal - 3, kit: "post", pos: [-27.9, D0, 7.6], s: 0.9 },
  { a: 293, b: W.pulled - 3, kit: "reeds", pos: [11.8, D0 - 0.2, -4.2], s: 1 },
  { a: 393, b: W.piles - 3, kit: "reeds", pos: [3.4, D0 - 0.2, -4.1], s: 0.7 },
  { a: 739, b: W.follows - 3, kit: "barrels", pos: [29.5, D0, 8.3], s: 0.55, yaw: 0.4 },
  { a: 963, b: W.builds - 3, kit: "crates", pos: [-901.9, D0, 301.4], s: 0.8, yaw: 0.4 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = {
  1: [24, 260], 2: [50, 430], 3: [24, 260], 4: [24, 240], 5: [26, 280], 6: [24, 240], 7: [24, 260], 8: [28, 300],
  17: [40, 380], 18: [45, 400],
};
