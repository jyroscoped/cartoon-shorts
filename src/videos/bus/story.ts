// Timeline of "Albert Didn't Brake" (30 December 1952: Albert Gunter drives the number 78 bus onto Tower Bridge, no
// warning bell rings, the north leaf starts to rise under him, he puts his foot down and the bus jumps the gap onto the
// far leaf; the conductor breaks a leg, a dozen people are bruised, the suspension is wrecked, everyone gets across, and
// his reward is a day off): shots timed to the voice words (voice/bus/words.json, frames = s x 30), the bridge leaves,
// the bus, the ship and the cars posed per frame, and the camera grammar of the earlier shorts: smootherstep glides,
// every hold creeps in, big reframes are cuts, impacts are 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 1960;
export const D0 = 0.2; // water level (m); the streets and the bridge road are DECK above it
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/bus/words.json) ----------------
export const W = {
  london: 0, famous: 15, bridge: 27, design: 59, problem: 70, opens: 97, middle: 114,
  tower: 127, splits: 143, two: 156, halves: 186, swing: 192, tall: 209, ships: 216, through: 224,
  before: 237, opens2: 246, watchman: 268, rings: 283, bell: 290, traffic: 305, stops: 317,
  thats: 336, plan: 344,
  december: 362, y1952: 372, albert: 413, gunter: 423, driving: 438, number: 452, n78: 460, bus: 478, twenty: 505, passengers: 514, board: 536,
  rolls: 553, onto: 562, bridge2: 569, no: 585, bell2: 592,
  then: 607, road: 612, front: 623, starts: 638, tilt: 651,
  opening: 679, with: 697, double: 704, bus2: 722,
  gap: 743, ahead: 750, wider: 768, road2: 789, behind: 796, steeper: 818,
  albert2: 836, decides: 843, braking: 857, option: 882, so: 904, foot: 921, down: 928,
  luckily: 943, far: 958, half: 965, rising: 1006, yet: 1017,
  unluckily: 1027, gap2: 1053, open: 1064, air: 1074, thames: 1091, between: 1101,
  you: 1120, moving: 1133, bus3: 1144, keep: 1160, moving2: 1166,
  ride: 1182, bike: 1188, kerb: 1202, drop: 1231, straight: 1238, down2: 1248,
  keep2: 1265, forward: 1277, gravity: 1294, pulls: 1307, land: 1343, further: 1351,
  faster: 1375, go: 1390, further2: 1409, fly: 1424, land2: 1443,
  leaps: 1468, gap3: 1477, slams: 1496, side: 1524,
  conductor: 1541, breaks: 1554, leg: 1563, dozen: 1586, people: 1595, bumps: 1611, bruises: 1624, suspension: 1647, wrecked: 1668,
  but: 1684, everyone: 1688, across: 1727, river: 1739,
  albert3: 1754, hero: 1766, reward: 1791, bosses: 1809,
  day: 1832, off: 1839, presumably: 1849, stay: 1869, away: 1877, bridges: 1889,
};

// ---------------- places ----------------
/** the bridge: the road runs along z (north bank at -z), the Thames along x; the two leaves (bascules) hinge at
 *  z = -HALF (north) and +HALF (south) and meet at z = 0; the road is DECK above the water */
export const BR: V3 = [0, D0, 0];
export const HALF = 13, DECK = 8, ROAD_W = 7, TOWER_D = 8, TOWER_W = 12, TOWER_H = 50, WALK_Y = 40, RW = 34;
/** the southbound (left-hand) lane: the bus and the cars drive on x = LANE toward +z; the bus's cab is on its -x side */
export const LANE = 1.75;
/** the river banks (embankment walls) at |z| = BANK; the streets behind them are at road level */
export const BANK = HALF + TOWER_D + RW;
/** the interiors: the London Transport office (the reward) and Albert's front room (the day off, golden) */
export const ROOM: V3 = [-900, D0, 300], ROOM2: V3 = [-900, D0, -300];
export const ROOMS: V3[] = [ROOM, ROOM2];
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];
/** the watchman's hut on the north footway, just short of the north tower, with the bell on its bracket */
export const HUT: V3 = [-ROAD_W / 2 - 1.3, D0 + DECK, -HALF - TOWER_D - 4];
/** the barrier gate across the road north of the hut */
export const GATE_Z = -HALF - TOWER_D - 9;

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "splits" | "bell" | "plan" | "approach" | "driver" | "rolls" | "nobell" | "tilt" | "opening" | "gap"
  | "decides" | "foot" | "luckily" | "unluckily" | "momentum" | "kerb" | "arc" | "faster" | "jump" | "after" | "across" | "hero" | "dayoff";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 122, light: "day", crowd: "hook" },
  { id: 2, a: 122, b: 236, light: "day", crowd: "splits" },
  { id: 3, a: 236, b: 336, light: "day", crowd: "bell" },
  { id: 4, a: 336, b: 362, light: "day", crowd: "plan" },
  { id: 5, a: 362, b: 413, light: "day", crowd: "approach" },
  { id: 6, a: 413, b: 550, light: "day", crowd: "driver" },
  { id: 7, a: 550, b: 585, light: "day", crowd: "rolls" },
  { id: 8, a: 585, b: 607, light: "day", crowd: "nobell" },
  { id: 9, a: 607, b: 664, light: "day", crowd: "tilt" },
  { id: 10, a: 664, b: 741, light: "day", crowd: "opening" },
  { id: 11, a: 741, b: 836, light: "day", crowd: "gap" },
  { id: 12, a: 836, b: 904, light: "day", crowd: "decides" },
  { id: 13, a: 904, b: 943, light: "day", crowd: "foot" },
  { id: 14, a: 943, b: 1027, light: "day", crowd: "luckily" },
  { id: 15, a: 1027, b: 1120, light: "day", crowd: "unluckily" },
  { id: 16, a: 1120, b: 1182, light: "day", crowd: "momentum" },
  { id: 17, a: 1182, b: 1264, light: "day", crowd: "kerb" },
  { id: 18, a: 1264, b: 1373, light: "day", crowd: "arc" },
  { id: 19, a: 1373, b: 1459, light: "day", crowd: "faster" },
  { id: 20, a: 1459, b: 1539, light: "day", crowd: "jump" },
  { id: 21, a: 1539, b: 1684, light: "day", crowd: "after" },
  { id: 22, a: 1684, b: 1754, light: "day", crowd: "across" },
  { id: 23, a: 1754, b: 1831, light: "day", crowd: "hero", pool: 0.35 },
  { id: 24, a: 1831, b: TOTAL, light: "golden", crowd: "dayoff", pool: 0.4 },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 10, 5: 14, 16: 10, 17: 8, 18: 8, 19: 8, 20: 10, 23: 12, 24: 14 };
export const FLASH_AT = 122;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
/** which room a shot plays in (0..1 = ROOMS index), -1 outside */
export const roomOf = (id: number) => (id === 23 ? 0 : id === 24 ? 1 : -1);

// ---------------- the bridge, the bus, the ship, the cars ----------------
/** leaf angles (rad, 0 = road level): the hook's little lift, the full opening for the ship, then the 1952 north leaf
 *  rising under the bus while the south leaf stays down */
export const leavesAt = (id: number, f: number): [number, number] => {
  if (id === 1) { const a = 0.32 * smooth((f - W.opens + 4) / 22); return [a, a]; }
  if (id === 2) { const a = 0.32 + (1.22 - 0.32) * smooth((f - W.splits) / 70); return [a, a]; }
  if (id >= 9 && id <= 22) {
    const a = 0.04 * smooth((f - (W.starts - 6)) / 30) + 0.1 * smooth((f - W.starts) / 120) + 0.08 * smooth((f - 790) / 200) + 0.08 * smooth((f - 1100) / 360);
    return [Math.min(0.3, a), 0];
  }
  return [0, 0];
};
/** the bus on the road: z of its centre, height, pitch (+ = nose up), the sag after the landing, wheel turn (rad) */
export type BusPose = { show: boolean; z: number; y: number; pitch: number; sag: number; roll: number; wheel: number; speed: number };
export const BUS_HALF = 4.2;
/** the bus centre's distance along the road from the north hinge (m; negative = north of it) at frame f */
const roadS = (f: number) => {
  // approach at ~5 m/s, onto the north leaf by 607, creeping as the leaf rises, foot down at 921, the tip at 1468
  // (the cards 1120-1459 hold the story's clock almost still)
  const k: [number, number][] = [[362, -66], [550, -27], [607, -2], [651, 3.6], [700, 4.4], [904, 5.0], [940, 5.7], [1027, 6.6], [1120, 7.4], [1459, 8.0], [1468, 8.8]];
  if (f <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (f <= k[i][0]) { const u = (f - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * u; }
  return k[k.length - 1][1];
};
export const busAt = (id: number, f: number): BusPose => {
  const off: BusPose = { show: false, z: 0, y: DECK, pitch: 0, sag: 0, roll: 0, wheel: 0, speed: 0 };
  if (id < 5 || id > 22 || (id >= 16 && id <= 19)) return off;
  const [na] = leavesAt(id, f);
  if (id <= 15) {
    // s = road distance of the centre measured from the north pivot (negative = still north of it)
    const s = roadS(f), piv = -HALF;
    const along = (d: number): [number, number] => (d <= 0 ? [piv + d, DECK] : [piv + d * Math.cos(na), DECK + d * Math.sin(na)]);
    const [zf, yf] = along(s + BUS_HALF), [zr, yr] = along(s - BUS_HALF);
    const pitch = Math.atan2(yf - yr, zf - zr);
    return { show: true, z: (zf + zr) / 2, y: (yf + yr) / 2, pitch, sag: 0, roll: 0, wheel: roadS(f) / 0.55, speed: roadS(f + 1) - roadS(f) };
  }
  // 20: the jump. From the tip of the raised north leaf (front wheels at the tip at 1468) through the air onto the
  // flat south leaf (slam at 1496), then rolling to a stop on the south approach
  const a = leavesAt(20, 1468)[0], tipZ = -HALF + HALF * Math.cos(a), tipY = DECK + HALF * Math.sin(a);
  const z0 = tipZ - BUS_HALF * Math.cos(a), y0 = tipY - BUS_HALF * Math.sin(a);
  const z1 = 6.5, y1 = DECK, f0 = W.leaps, f1 = W.slams;
  if (f < f0) {
    const u = (f - 1459) / (f0 - 1459), s = -1.6 * (1 - u);
    return { show: true, z: z0 + s * Math.cos(a), y: y0 + s * Math.sin(a), pitch: a, sag: 0, roll: 0, wheel: f / 2.5, speed: 0.18 };
  }
  if (f < f1) {
    const u = (f - f0) / (f1 - f0);
    return { show: true, z: z0 + (z1 - z0) * u, y: y0 + (y1 - y0) * u + 1.1 * 4 * u * (1 - u), pitch: a + (-0.07 - a) * smooth(u), sag: 0, roll: 0.02 * u, wheel: f / 2.5, speed: 0.3 };
  }
  const k = f - f1, z = z1 + 3 * easeOut(k / 30);
  // the slam: the body drops on broken springs, bounces once and stays low, leaning
  const bounce = k < 14 ? -0.32 * Math.exp(-k / 5) * Math.cos(k * 0.7) : 0;
  const sag = 0.16 * smooth(k / 8);
  return { show: true, z, y: DECK + bounce, pitch: -0.07 * Math.exp(-k / 6) + 0.025 * smooth(k / 10), sag, roll: 0.035 * smooth(k / 10), wheel: (f1 + 30 * easeOut(k / 30)) / 2.5, speed: 0 };
};
/** the tall ship through the open bridge (shot 2): x of its bow */
export const shipX = (id: number, f: number) => (id === 2 ? -70 + 140 * smooth((f - W.halves) / 110) : id === 1 ? -150 : -400);
/** the two cars and the barrier (shot 3): car z, the gate's swing 0 up .. 1 down */
export const carsAt = (id: number, f: number) => {
  if (id !== 3 && id !== 4) return { show: id === 1 || id === 2, z: [-60, -70], gate: id === 2 ? 1 : 0 };
  const stop = W.traffic + 6, g = smooth((f - (W.traffic - 8)) / 12);
  const zc = (z0: number, z1: number) => (f < stop ? z0 + (z1 - z0) * ((f - 236) / (stop - 236)) : z1);
  return { show: true, z: [zc(-110, GATE_Z - 4.5), zc(-122, GATE_Z - 10.5)], gate: g };
};
/** the warning bell: swing angle (rad) */
export const bellAt = (id: number, f: number) => (id === 3 && f >= W.rings - 3 ? 0.55 * Math.sin((f - W.rings + 3) * 0.55) * Math.exp(-Math.max(0, f - W.stops) / 14) : 0);

// ---------------- the posed props ----------------
export type PropPose = { t: number; id: number; f: number; room: number; leaves: [number, number]; bus: BusPose; ship: number; cars: { show: boolean; z: number[]; gate: number }; bell: number };
export const propPose = (id: number, f: number): PropPose =>
  ({ t: f / FPS, id, f, room: roomOf(id), leaves: leavesAt(id, f), bus: busAt(id, f), ship: shipX(id, f), cars: carsAt(id, f), bell: bellAt(id, f) });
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
const A = Rm(ROOM), B = Rm(ROOM2), G = Rm(BR);
/** a slow crane between two positions */
const crane = (f0: number, p0: V3, p1: V3, look: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur);
  return { pos: [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u] as V3, look, fov, roll };
};
/** a camera that rides with the bus: offsets in the bus's own frame (x right, y up, z forward) */
const onBus = (id: number, d: V3, l: V3, fov: number, roll = 0) => (f: number): Shot => {
  const b = busAt(id, f), c = Math.cos(b.pitch), s = Math.sin(b.pitch);
  const P = (v: V3): V3 => [LANE + v[0], D0 + b.y + v[1] * c + v[2] * s, b.z - v[1] * s + v[2] * c];
  return { pos: P(d), look: P(l), fov, roll };
};
const Y = D0 + DECK;

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: Tower Bridge from the south-west bank, then the middle opening a crack
  1: [{ f: 0, s: crane(0, G([-66, 4, 46]), G([-58, 7, 40]), G([0, DECK + 12, 0]), 46, 110, -0.02) },
    { f: W.opens - 8, cut: true, s: cam(W.opens - 8, G([-14, DECK + 2, 6]), G([0, DECK + 1.5, 0]), 40, 0.03, 0.002, 0.006) }],
  // 2 both leaves swing up, a tall ship sails through (low from the water)
  2: [{ f: 118, s: cam(118, G([-30, 2.5, 46]), G([0, DECK + 8, 0]), 48, 0.02, 0.0015, 0.003) }],
  // 3 the watchman rings the bell; the traffic stops at the barrier
  3: [{ f: 232, s: cam(232, add3(HUT, [4.6, 1.7, 3.6]), add3(HUT, [1.0, 1.65, 0.3]), 40, -0.03) },
    { f: W.traffic - 6, cut: true, s: cam(W.traffic - 6, G([6, DECK + 1.6, GATE_Z + 7]), G([-0.5, DECK + 1.0, GATE_Z - 6]), 40, 0.03, 0.002, 0.006) }],
  // 4 that's the plan: the watchman, pleased
  4: [{ f: 332, s: cam(332, add3(HUT, [3.9, 1.65, 2.9]), add3(HUT, [1.3, 1.6, 0.5]), 34, 0.02, 0.003, 0.008) }],
  // 5 December 1952: the number 78 coming down the approach toward the lens
  5: [{ f: 356, s: (f) => { const b = busAt(5, f); return { pos: [LANE + 2.6, Y + 1.2, b.z + 16], look: [LANE - 0.4, Y + 2.0, b.z], fov: 40, roll: -0.02 }; } }],
  // 6 Albert at the wheel (through the open cab window), then the full bus with its passengers
  6: [{ f: 409, s: onBus(6, [-3.9, 1.55, 3.3], [-0.6, 1.25, 3.2], 30, 0.02) },
    { f: W.twenty - 6, cut: true, s: onBus(6, [12.5, 2.6, 1.0], [0, 2.3, 0], 40, -0.02) }],
  // 7 he rolls onto the bridge (wide from the east bank)
  7: [{ f: 546, s: cam(546, G([34, DECK + 5, -30]), G([0, DECK + 3, -22]), 40, -0.02) }],
  // 8 no bell: the hut, the bell hanging still
  8: [{ f: 581, s: cam(581, add3(HUT, [4.6, 1.9, 4.4]), add3(HUT, [0.5, 2.2, 0.5]), 38, 0.03, 0.003, 0.008) }],
  // 9 then the road in front of him starts to tilt (from behind and above the bus)
  9: [{ f: 603, s: cam(603, G([1.2, DECK + 6.5, -40]), G([0, DECK + 2.5, -2]), 38, -0.02, 0.0015, 0.003) }],
  // 10 the bridge is opening with a double decker on it (wide side)
  10: [{ f: 660, s: cam(660, G([-38, DECK + 2, -8]), G([0, DECK + 3.5, -8]), 44, 0.03, 0.0015, 0.003) }],
  // 11 the gap ahead getting wider (low over the middle), the road behind getting steeper (from the north tower)
  11: [{ f: 737, s: cam(737, G([-6, DECK + 3, 9]), G([0, DECK + 1.5, -4]), 44, 0.03) },
    { f: W.road2 - 6, cut: true, s: cam(W.road2 - 6, G([-5, DECK + 1.5, 10]), G([0, DECK + 4, -6]), 44, -0.04, 0.002, 0.006) }],
  // 12 Albert decides (close through the cab window)
  12: [{ f: 832, s: onBus(12, [-4.4, 1.9, 3.4], [-0.6, 1.8, 3.2], 32, -0.03) }],
  // 13 so he puts his foot down: low behind the bus as it surges
  13: [{ f: 900, s: onBus(13, [-3.5, 2.4, -9], [0, 1.8, 3], 42, 0.03) }],
  // 14 luckily the far half is still down (wide from the west bank, both leaves)
  14: [{ f: 939, s: cam(939, G([-42, DECK + 1, 6]), G([0, DECK + 2, -2]), 44, -0.02, 0.0015, 0.003) }],
  // 15 unluckily: open air above the Thames between them (high, looking down into the gap)
  15: [{ f: 1023, s: crane(1023, G([-5, DECK + 9, 9]), G([-3, DECK + 7, 6]), G([0, D0 + 1, -0.5]), 44, 90, 0.02) }],
  16: [{ f: 1116, s: SC(1116) }],
  17: [{ f: 1178, s: SC(1178) }],
  18: [{ f: 1260, s: SC(1260) }],
  19: [{ f: 1369, s: SC(1369) }],
  // 20 the jump: wide side from the west, the bus flies the gap and slams down; then close on the landing
  20: [{ f: 1455, s: (f) => { const b = busAt(20, f); return { pos: [-30, Y - 2.5, 0.6 * b.z] as V3, look: [0, Y + 3, b.z] as V3, fov: 42, roll: 0.05 }; } },
    { f: W.slams - 2, cut: true, s: cam(W.slams - 2, G([-12, DECK + 1.4, 3]), G([LANE, DECK + 1.6, 8]), 40, -0.04, 0.003, 0.01) }],
  // 21 the aftermath on the south leaf: the conductor, the passengers, then the bus sagging on its wheels
  21: [{ f: 1535, s: cam(1535, G([-8, DECK + 1.8, 1]), G([0.5, DECK + 1.0, 8.5]), 40, 0.02) },
    { f: W.suspension - 4, cut: true, s: cam(W.suspension - 4, G([-6, DECK + 0.8, 4.5]), G([LANE, DECK + 0.8, 9.5]), 36, -0.03, 0.002, 0.006) }],
  // 22 everyone across the river (from the south approach, the raised north leaf behind)
  22: [{ f: 1680, s: cam(1680, G([1.2, DECK + 2.0, 31]), G([0, DECK + 3.0, 8]), 44, -0.02, 0.0015, 0.003) }],
  // 23 the office: Albert the hero, the bosses
  23: [{ f: 1750, s: cam(1750, A([2.6, 1.7, 4.6]), A([-0.2, 1.3, -0.4]), 44, 0.02) },
    { f: W.reward - 4, cut: true, s: cam(W.reward - 4, A([3.0, 1.6, 4.6]), A([-0.35, 1.3, -0.9]), 38, -0.03, 0.003, 0.008) }],
  // 24 golden: a day off at home; the thought of bridges
  24: [{ f: 1827, s: cam(1827, B([2.3, 1.6, 3.8]), B([-0.3, 1.3, 0.3]), 44, -0.02, 0.0015, 0.003) },
    { f: W.stay - 6, cut: true, s: cam(W.stay - 6, B([1.6, 1.2, 3.2]), B([-0.35, 0.85, 0.35]), 34, 0.03, 0.002, 0.006) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.bell), 0.15], [T(W.stops), 0.2], [T(W.tilt), 0.2], [T(W.foot), 0.3], [T(W.leaps), 0.25], [T(W.slams), 0.5],
  [T(W.wrecked), 0.2], [T(W.off), 0.15]];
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
  { f: 0, cInf: 3 }, { f: W.opens - 8, cInf: 8 }, { f: 118, cInf: 3 }, { f: 232, cInf: 12 }, { f: W.traffic - 6, cInf: 8 }, { f: 332, cInf: 14 },
  { f: 356, cInf: 6 }, { f: 409, cInf: 14 }, { f: W.twenty - 6, cInf: 6 }, { f: 546, cInf: 4 }, { f: 581, cInf: 14 }, { f: 603, cInf: 5 },
  { f: 660, cInf: 4 }, { f: 737, cInf: 8 }, { f: W.road2 - 6, cInf: 6 }, { f: 832, cInf: 16 }, { f: 900, cInf: 6 }, { f: 939, cInf: 4 },
  { f: 1023, cInf: 5 }, { f: 1116, cInf: 10 }, { f: 1455, cInf: 4 }, { f: W.slams - 2, cInf: 8 }, { f: 1535, cInf: 3 }, { f: W.suspension - 4, cInf: 12 },
  { f: 1680, cInf: 5 }, { f: 1750, cInf: 8 }, { f: W.reward - 4, cInf: 8, focus: () => A([0.7, 1.5, 0.7]) }, { f: 1827, cInf: 8 }, { f: W.stay - 6, cInf: 10, focus: () => B([-0.35, 1.0, 0.45]) },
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
  { a: 1750, b: W.reward - 4, kit: "books", pos: A([1.3, 0.0, 2.4]), s: 1.0, yaw: 0.3 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 1: [60, 520], 2: [60, 520], 7: [60, 520], 10: [60, 520], 14: [60, 520], 22: [60, 520] };
void TOWER_W;
