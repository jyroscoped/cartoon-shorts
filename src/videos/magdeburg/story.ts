// Timeline of "The Guests Never Noticed" (Chicago, 1860: the streets raised over the new sewers, a row of shops on Lake
// Street and then a five-storey hotel lifted on screw jacks while they stayed open): shots timed to the voice words
// (voice/chicago/words.json, frames = s x 30), the props posed per frame (the shop row and the hotel riding up on their
// jacks, the jack bars turning on the signal, the sewer pipes and the dirt fill, the hotel's front steps), and the camera
// grammar of the earlier shorts: smootherstep glides 18-40 f, every hold creeps in, big reframes are cuts, impacts are
// 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 2055;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/chicago/words.json) ----------------
export const W = {
  six: 0, thousand: 7, jacks: 19, six2: 33, hundred: 40, men: 48, row: 71, shops: 80, rising: 92, air: 116, with: 127, still: 145, open: 154,
  chicago: 176, y1860: 196, city: 232, built: 244, swamp: 256,
  ground: 273, barely: 290, lake: 309, streets: 331, turn: 343, mud: 354,
  so: 370, lays: 381, sewer: 388, pipes: 398, streets2: 414, buries: 440, under: 454, several: 459, feet: 471, dirt: 480,
  now: 492, streets3: 499, higher: 512, front: 529, doors: 537, so2: 557, lifts: 573, buildings: 585,
  lakest: 607, street: 612, six3: 626, hundred2: 634, men2: 642, crawl: 650, under2: 661, block: 666, shops2: 677, ten: 698, jacks2: 705, each: 716,
  signal: 734, everyone: 747, gives: 759, screws: 768, little: 779, turn2: 785, then: 806, another: 809, then2: 828, another2: 834,
  block2: 852, rises: 862, nearly: 874, five: 882, feet2: 893, shopkeepers: 916, never: 933, stop: 940, selling: 949,
  luckily: 965, works: 979, well: 991, giant: 1004, hotel: 1016, signs: 1028, next: 1044,
  unluckily: 1059, crew: 1078, hotel2: 1090, stays: 1102, open2: 1112, so3: 1130, five2: 1134, hundred3: 1144, men3: 1151, lift: 1158,
  six4: 1168, feet3: 1176, guests: 1191, all: 1206,
  see: 1221, screw: 1231, just: 1242, ramp: 1249, wrapped: 1260, around: 1268, pole: 1277,
  gentle: 1293, ramp2: 1304, easier: 1318, wall: 1334, even: 1357, end: 1372, high: 1395,
  each2: 1411, turn3: 1416, lifts2: 1424, only: 1432, tiny: 1440, bit: 1450, but: 1465, lets: 1472, one: 1478, man: 1485, push: 1495,
  like: 1502, dozen: 1508,
  guests2: 1525, barely2: 1535, notice: 1545,
  one2: 1564, man2: 1569, only2: 1577, spotted: 1587, front2: 1601, steps: 1608, getting: 1618, steeper: 1626, every: 1639, morning: 1646,
  when: 1671, checked: 1677, out: 1687, windows: 1702, above: 1718, head: 1730,
  one3: 1744, men4: 1752, running: 1761, job: 1771, was: 1788, george: 1792, pullman: 1803,
  lifting: 1822, hotel3: 1832, without: 1851, waking: 1859, anyone: 1877, turned: 1887, good: 1906, practice: 1913,
  he: 1940, got: 1942, rich: 1948, selling2: 1955, trains: 1965, sleep: 1978, in: 1987,
};

// ---------------- places ----------------
/** Lake Street runs along x (mud between z = -6 and 6, plank walks to the house fronts at z = +-8); the lake from x = 140 */
export const TOWN: V3 = [0, D0, 0];
export const SHORE_X = 140;
/** the lifted row of shops: x -22..22, front face at z = -8, 14 m deep, 11.5 m tall */
export const ROW_X0 = -22, ROW_X1 = 22, ROW_Z = -8, ROW_D = 14, ROW_H = 11.5;
/** the front row of jacks: needle beams through the wall carry the row; each needle end sits on a jack at z = JACK_Z */
export const JACK_Z = -6.9;
/** the six shop doors (each 1.2 m in from its shop's left edge); the jacks keep clear of the plank stairs up to them */
export const DOORS_X = Array.from({ length: 6 }, (_, i) => ROW_X0 + (i * (ROW_X1 - ROW_X0)) / 6 + 1.2);
export const JACKS_X = Array.from({ length: 25 }, (_, k) => -21.1 + 1.75 * k).filter((x) => DOORS_X.every((d) => Math.abs(x - d) > 1.05) && x < 21.4);
/** the sewer stretch of Lake Street (x -120..-58): pipes along the middle, then the dirt fill over them */
export const SEWER_X0 = -120, SEWER_X1 = -58, FILL_H = 1.8;
/** the hotel (five storeys, 44 m front facing +z at local z = 0), its own street in front */
export const HOTEL: V3 = [0, D0, -400];
export const HOTEL_W = 44, HOTEL_D = 22, HOTEL_H = 19.5;
export const HJACKS_X = Array.from({ length: 20 }, (_, k) => -20.9 + 2.2 * k).filter((x) => Math.abs(x) > 4.8);
export const HJACK_Z = 1.1;
/** the hotel dining room (interior set) */
export const ROOM: V3 = [-900, D0, 300];
/** the railway by the lake (golden finale): rails along x at z = 0, the platform at z 2..5, the lake beyond z < -9 */
export const RAIL: V3 = [700, D0, 300];
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];
/** the shop door the customers climb to (local x of the row), the cart stuck in the mud, the house below the fill */
export const DOOR_X = DOORS_X[3];
export const CART: V3 = [76, D0, 1.6];
export const SUNK_HOUSE_X = -95;

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "swamp" | "mud" | "sewer" | "doors" | "lakest" | "signal" | "rises" | "hotel" | "hotellift"
  | "screwcard" | "rampcard" | "oneman" | "lobby" | "steps" | "pullman" | "train";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 166, light: "day", crowd: "hook", pool: 0.12 },
  { id: 2, a: 166, b: 270, light: "day", crowd: "swamp" },
  { id: 3, a: 270, b: 367, light: "day", crowd: "mud", pool: 0.12 },
  { id: 4, a: 367, b: 490, light: "day", crowd: "sewer", pool: 0.12 },
  { id: 5, a: 490, b: 602, light: "day", crowd: "doors", pool: 0.12 },
  { id: 6, a: 602, b: 728, light: "day", crowd: "lakest", pool: 0.15 },
  { id: 7, a: 728, b: 848, light: "day", crowd: "signal", pool: 0.12 },
  { id: 8, a: 848, b: 963, light: "day", crowd: "rises", pool: 0.12 },
  { id: 9, a: 963, b: 1057, light: "day", crowd: "hotel", pool: 0.1 },
  { id: 10, a: 1057, b: 1218, light: "day", crowd: "hotellift", pool: 0.12 },
  { id: 11, a: 1218, b: 1290, light: "day", crowd: "screwcard" },
  { id: 12, a: 1290, b: 1409, light: "day", crowd: "rampcard" },
  { id: 13, a: 1409, b: 1522, light: "day", crowd: "oneman", pool: 0.15 },
  { id: 14, a: 1522, b: 1562, light: "day", crowd: "lobby", pool: 0.35 },
  { id: 15, a: 1562, b: 1745, light: "day", crowd: "steps", pool: 0.12 },
  { id: 16, a: 1745, b: 1818, light: "day", crowd: "pullman", pool: 0.12 },
  { id: 17, a: 1818, b: TOTAL, light: "golden", crowd: "train" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 8, 4: 8, 5: 8, 9: 10, 11: 8, 12: 8, 13: 8, 14: 8, 15: 8, 17: 12 };
export const FLASH_AT = 166;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the posed props ----------------
const run = (f: number, f0: number, dur: number) => smooth((f - f0) / dur);
/** one stroke of the jack bars: 0 at rest .. 1 done, started at f0, `dur` frames */
const strokeAt = (f: number, starts: number[], dur = 22) => {
  for (const s of starts) if (f >= s && f < s + dur) return (f - s) / dur;
  return 0;
};
const every = (a: number, b: number, n: number) => { const out: number[] = []; for (let f = a; f < b; f += n) out.push(f); return out; };
/** the signal's three turns (shot 7) and their lift steps */
export const TURNS = [W.little - 8, W.then - 3, W.then2 - 3];
export type PropPose = {
  t: number;
  row: number;      // shop row lift above the ground (m)
  hotel: number;    // hotel lift (m)
  stroke: number;   // jack bar stroke 0..1 (everyone turns together)
  pipes: number;    // sewer pipes laid along the street 0..1
  fill: number;     // dirt fill height (m) over the pipes
  steps: number;    // the hotel's front steps (count)
  amp: number;      // the lake's ripple strength
  view: number;     // the dining-room window view slide (m the street has dropped)
};
const STEP_LIFT = 0.12;
/** the gap under the row / hotel before the lift starts (the jacks need ~1.2 m: base block, body, collar) */
export const ROW0 = 1.3, HOTEL0 = 1.3;
/** jack: base block, iron body, the turning collar with the bar at BAR_Y above the ground */
export const BAR_Y = 0.8, BAR_LEN = 1.05;
const stepped = (f: number, base: number, starts: number[], k = STEP_LIFT) => starts.reduce((a, s) => a + k * run(f, s + 4, 12), base);
export const propPose = (id: number, f: number): PropPose => {
  const base: PropPose = { t: f / FPS, row: ROW0, hotel: HOTEL0, stroke: 0, pipes: 1, fill: 0, steps: 5, amp: 1, view: 0 };
  switch (id) {
    case 1: { const st = every(6, 166, 34); return { ...base, row: stepped(f, 1.9, st, 0.05), stroke: strokeAt(f, st) }; }
    case 4: return { ...base, pipes: 0.55 + 0.45 * run(f, W.pipes - 20, 40), fill: FILL_H * run(f, W.buries - 6, 44) };
    case 5: return { ...base, fill: f < W.lifts - 3 ? FILL_H : 0 };
    case 6: return { ...base, row: ROW0 };
    case 7: return { ...base, row: stepped(f, ROW0, TURNS), stroke: strokeAt(f, TURNS) };
    case 8: { const st = every(850, 963, 28); return { ...base, row: ROW0 + 3 * STEP_LIFT + 1.09 * run(f, W.block2 - 4, 92), stroke: strokeAt(f, st) }; }
    case 9: return { ...base, hotel: HOTEL0 };
    case 10: { const st = every(1060, 1218, 26); return { ...base, hotel: HOTEL0 + 1.83 * run(f, W.unluckily + 10, 150), stroke: strokeAt(f, st) }; }
    case 13: { const st = [W.turn3 - 6, W.but - 8, W.push - 8]; return { ...base, row: stepped(f, 2.2, st, 0.02), stroke: strokeAt(f, st, 26) }; }
    case 14: return { ...base, view: 0.35 + 0.25 * (f - 1522) / 40 };
    case 15: {
      // every morning the steps grow: the hotel a little higher at each cut, then the checkout on the street
      const k = f < W.getting - 3 ? 0 : f < W.morning - 3 ? 1 : 2;
      const h = f < W.checked - 3 ? [1.45, 2.15, 2.85][k] : HOTEL0 + 1.83;
      return { ...base, hotel: h, steps: Math.round((h + 0.25) / 0.2) };
    }
    case 16: return { ...base, hotel: 2.1, stroke: strokeAt(f, every(1750, 1818, 30)) };
    case 17: return { ...base, amp: 0.6 };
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
const HT = (d: V3): V3 => add3(HOTEL, d);
const RM = (d: V3): V3 => add3(ROOM, d);
const RL = (d: V3): V3 => add3(RAIL, d);
const SC = (f0: number) => (f: number) => dolly(CARD_CAM, CARD_AT, pushK(f, f0, 0.0016), { fov: 40 });
/** lift-following y: a point on the row / hotel that rides up with it */
const rowY = (id: number, f: number, y: number) => propPose(id, f).row + y;
export const hotY = (id: number, f: number, y: number) => propPose(id, f).hotel + y;

// 1: hook: the row of shops on its jacks, three-quarter low; cut to the shop door, a customer climbing in
const S1a = (f: number) => dolly([9.0, 1.45, 3.4], [-4.5, 4.4, -8], pushK(f, 0, 0.0022, 0.005), { fov: 52, roll: -0.03 });
const S1b = (f: number) => dolly([DOOR_X + 3.4, 2.0, -1.6], [DOOR_X - 0.2, rowY(1, W.with, 1.3), -7.6], pushK(f, W.with - 3, 0.0026, 0.006), { fov: 42, roll: 0.04 });
// 2: high over the flat town to the lake, craning down a little
const S2a = (f: number) => dolly([-88, 62, 112], [52, 2, -14], pushK(f, 162, 0.0024, 0.005), { fov: 50, roll: 0.02 });
// 3: low at the lake shore (the water nearly at street level); then the cart stuck in the mud
const S3a = (f: number) => dolly([SHORE_X + 13, 0.95, 7.0], [SHORE_X - 40, 1.2, -2], pushK(f, 266, 0.0026, 0.005), { fov: 48, roll: -0.03 });
const S3b = (f: number) => dolly([CART[0] + 5.2, 1.25, CART[2] + 5.4], [CART[0] - 0.2, 0.8, CART[2] - 0.6], pushK(f, W.streets - 3, 0.003, 0.006), { fov: 44, roll: 0.04 });
// 4: the sewer pipes laid along the street, diggers; then low as the dirt buries them
const S4a = (f: number) => dolly([-74, 3.0, 9.5], [-92, 0.7, -0.5], pushK(f, 363, 0.0024, 0.005), { fov: 48, roll: 0.03 });
const S4b = (f: number) => dolly([-79.5, 5.4, 12.5], [-91, 1.6, 0], pushK(f, W.buries - 3, 0.003, 0.006), { fov: 46, roll: -0.04 });
// 5: on top of the new street, down at a front door now below it; cut to the shop row on its jacks
const S5a = (f: number) => dolly([SUNK_HOUSE_X + 3.0, D0 + FILL_H + 3.0, -3.4], [SUNK_HOUSE_X + 0.2, 0.8, -7.9], pushK(f, 486, 0.0024, 0.005), { fov: 46, roll: -0.04 });
const S5b = (f: number) => dolly([-15, 2.6, 11.5], [4, 3.6, -8], pushK(f, W.lifts - 3, 0.003, 0.006), { fov: 50, roll: 0.03 });
// 6: tracking along the row of jack men; then low under the building edge, the rows of jacks behind one man
const S6a = (f: number) => { const x = -17 + 0.055 * (f - 598); return dolly([x, 1.65, -2.4], [x + 6.5, 1.25, -7.4], pushK(f, 598, 0.0015, 0.004), { fov: 48, roll: -0.03 }); };
const S6b = (f: number) => dolly([JACKS_X[9] + 3.0, 1.0, -3.3], [JACKS_X[9] - 0.6, 1.05, -10.5], pushK(f, W.ten - 3, 0.003, 0.006), { fov: 46, roll: 0.04 });
// 7: the foreman's whistle; then along the row as everyone turns at once
const S7a = (f: number) => dolly([-2.4, 1.75, -0.6], [-4.2, 1.75, -4.4], pushK(f, 724, 0.003, 0.006), { fov: 42, roll: 0.03 });
const S7b = (f: number) => dolly([13, 1.45, -2.2], [2.5, 1.5, -7.6], pushK(f, W.everyone - 3, 0.0018, 0.005), { fov: 50, roll: -0.03 });
// 8: low and wide as the block rises; then the shopkeeper still selling at his door
const S8a = (f: number) => dolly([10.5, 0.95, 14.5], [-1, 6.5, -8], pushK(f, 844, 0.0024, 0.005), { fov: 54, roll: 0.03 });
const S8b = (f: number) => dolly([DOOR_X + 3.6, 2.3, -2.4], [DOOR_X - 0.1, rowY(8, W.shopkeepers, 1.0), -7.6], pushK(f, W.shopkeepers - 3, 0.0026, 0.006), { fov: 42, roll: -0.04 });
// 9: the giant hotel, craning up its front; then the manager signing
const S9a = (f: number) => dolly(HT([12, 2.0, 21]), HT([0, 7.5 + 0.03 * (f - 959), 0]), pushK(f, 959, 0.0022, 0.005), { fov: 56, roll: -0.02 });
const S9b = (f: number) => dolly(HT([3.6, 1.75, 9.4]), HT([1.2, 1.65, 5.6]), pushK(f, W.signs - 3, 0.003, 0.006), { fov: 42, roll: 0.04 });
// 10: the hotel front with guests on the balcony; the jack men under it; the guests' tea rising with them
const S10a = (f: number) => dolly(HT([-14, 2.2, 19]), HT([1, 6.5, 0]), pushK(f, 1053, 0.0022, 0.005), { fov: 52, roll: 0.03 });
const S10b = (f: number) => dolly(HT([10.6, 1.5, 6.4]), HT([5.0, 1.35, 1.8]), pushK(f, W.so3 - 3, 0.0026, 0.006), { fov: 46, roll: -0.04 });
const S10c = (f: number) => dolly(HT([3.6, 9.0, 8.4]), HT([0.9, 8.3, 1.2]), pushK(f, W.guests - 3, 0.003, 0.006), { fov: 42, roll: 0.03 });
// 13: one man at his jack, close
const S13a = (f: number) => dolly([JACKS_X[8] - 2.9, 1.35, -2.9], [JACKS_X[8] + 0.6, 1.15, -6.6], pushK(f, 1405, 0.0012, 0.004), { fov: 44, roll: 0.03 });
// 14: the dining room: guests at breakfast, the window behind
const S14a = (f: number) => dolly(RM([1.3, 1.55, -2.9]), RM([0.3, 1.1, 1.1]), pushK(f, 1518, 0.003, 0.006), { fov: 46, roll: -0.03 });
// 15: the front steps, three mornings (each a cut); then the checkout below the windows
const S15 = (k: number) => (f: number) => dolly(HT([4.6 - k * 0.4, 1.7, 10.5 + k * 0.6]), HT([0, 1.2 + 0.55 * k, 1.6]), pushK(f, [1558, W.getting - 3, W.morning - 3][k], 0.003, 0.006), { fov: 46, roll: [0.03, -0.03, 0.04][k] });
const S15d = (f: number) => dolly(HT([-8.6, 0.95, 7.2]), HT([-12.4, 2.75, 0.4]), pushK(f, W.checked - 3, 0.0026, 0.006), { fov: 50, roll: -0.03 });
// 16: George Pullman with the plans, the hotel behind
const S16a = (f: number) => dolly(HT([8.6, 1.75, 10.6]), HT([6.2, 1.8, 6.3]), pushK(f, 1741, 0.0026, 0.006), { fov: 44, roll: 0.03 });
// 17: golden: the sleeping car, faces asleep at the windows; Pullman on the platform; crane back over the lake
const S17a = (f: number) => dolly(RL([4.5, 2.5, 8.2]), RL([0.2, 2.35, 1.4]), pushK(f, 1814, 0.0024, 0.005), { fov: 46, roll: -0.03 });
const S17b = (f: number) => dolly(RL([-8.6, 1.7, 8.4]), RL([-11.4, 1.75, 3.6]), pushK(f, W.he - 3, 0.003, 0.006), { fov: 44, roll: 0.03 });
const S17c = (f: number) => dolly(RL([-4, 3.6, 14]), RL([-2, 2.0, -2]), pushK(f, W.sleep - 3, -0.005), { fov: 52, roll: 0.02 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: W.with - 3, cut: true, s: S1b }],
  2: [{ f: 162, s: S2a }],
  3: [{ f: 266, s: S3a }, { f: W.streets - 3, cut: true, s: S3b }],
  4: [{ f: 363, s: S4a }, { f: W.buries - 3, cut: true, s: S4b }],
  5: [{ f: 486, s: S5a }, { f: W.lifts - 3, cut: true, s: S5b }],
  6: [{ f: 598, s: S6a }, { f: W.ten - 3, cut: true, s: S6b }],
  7: [{ f: 724, s: S7a }, { f: W.everyone - 3, cut: true, s: S7b }],
  8: [{ f: 844, s: S8a }, { f: W.shopkeepers - 3, cut: true, s: S8b }],
  9: [{ f: 959, s: S9a }, { f: W.signs - 3, cut: true, s: S9b }],
  10: [{ f: 1053, s: S10a }, { f: W.so3 - 3, cut: true, s: S10b }, { f: W.guests - 3, cut: true, s: S10c }],
  11: [{ f: 1214, s: SC(1214) }],
  12: [{ f: 1286, s: SC(1286) }],
  13: [{ f: 1405, s: S13a }],
  14: [{ f: 1518, s: S14a }],
  15: [{ f: 1558, s: S15(0) }, { f: W.getting - 3, cut: true, s: S15(1) }, { f: W.morning - 3, cut: true, s: S15(2) }, { f: W.checked - 3, cut: true, s: S15d }],
  16: [{ f: 1741, s: S16a }],
  17: [{ f: 1814, s: S17a }, { f: W.he - 3, cut: true, s: S17b }, { f: W.sleep - 3, cut: true, s: S17c }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.mud), 0.3], [T(W.dirt), 0.3], [T(W.turn2), 0.25], [T(W.another), 0.25], [T(W.another2), 0.3], [T(W.all), 0.3], [T(W.dozen), 0.3], [T(W.head), 0.3], [T(W.in), 0.35]];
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
  { f: 0, cInf: 4 },
  { f: W.with - 3, cInf: 14 },        // the shop door, close
  { f: 162, cInf: 0 },                // the town from high up
  { f: 266, cInf: 6 },
  { f: W.streets - 3, cInf: 14 },
  { f: 363, cInf: 6 },
  { f: W.buries - 3, cInf: 12 },
  { f: 486, cInf: 9 },
  { f: W.lifts - 3, cInf: 4 },
  { f: 598, cInf: 10 },
  { f: W.ten - 3, cInf: 14 },
  { f: 724, cInf: 16 },               // the whistle, close
  { f: W.everyone - 3, cInf: 9 },
  { f: 844, cInf: 4 },
  { f: W.shopkeepers - 3, cInf: 14 },
  { f: 959, cInf: 3 },
  { f: W.signs - 3, cInf: 15 },
  { f: 1053, cInf: 4 },
  { f: W.so3 - 3, cInf: 12 },
  { f: W.guests - 3, cInf: 14 },
  { f: 1214, cInf: 10 },              // cards
  { f: 1405, cInf: 15 },
  { f: 1518, cInf: 13 },              // dining room
  { f: 1558, cInf: 10 },
  { f: W.checked - 3, cInf: 3 },
  { f: 1741, cInf: 14 },
  { f: 1814, cInf: 12 },
  { f: W.he - 3, cInf: 13 },
  { f: W.sleep - 3, cInf: 3 },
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
  { a: 0, b: W.with - 3, kit: "barrels", pos: [11.2, D0, 10.2], s: 1, yaw: 0.5 },
  { a: 0, b: W.with - 3, kit: "post", pos: [8.6, D0, 7.4], s: 1 },
  { a: 266, b: W.streets - 3, kit: "pier", pos: [SHORE_X + 4.5, D0, 3.6], s: 1, yaw: 0 },
  { a: 363, b: W.buries - 3, kit: "pipe", pos: [-77.2, D0, 6.2], s: 1, yaw: 0.35 },
  { a: 363, b: W.buries - 3, kit: "shovel", pos: [-76.6, D0, 4.6], s: 1, yaw: 0.9 },
  { a: W.lifts - 3, b: 602, kit: "crates", pos: [-11.2, D0, 7.6], s: 1, yaw: 0.4 },
  { a: 724, b: W.everyone - 3, kit: "barrels", pos: [-1.6, D0, -2.2], s: 0.9, yaw: 0.2 },
  { a: 844, b: W.shopkeepers - 3, kit: "post", pos: [8.2, D0, 10.2], s: 1 },
  { a: 959, b: W.signs - 3, kit: "lamp", pos: [9.6, D0, -381.4], s: 1 },
  { a: 1053, b: W.so3 - 3, kit: "crates", pos: [-11.5, D0, -386.4], s: 1.1, yaw: 0.8 },
  { a: W.he - 3, b: W.sleep - 3, kit: "trunks", pos: [RAIL[0] - 8.0, RAIL[1], RAIL[2] + 5.6], s: 1, yaw: 0.6 },
];
/** per-shot fog (near, far) override: haze layers for depth in the town wides */
export const FOG_SHOT: Record<number, [number, number]> = {
  1: [28, 260], 2: [70, 520], 3: [20, 240], 4: [24, 220], 5: [24, 220], 6: [20, 200], 7: [20, 200], 8: [24, 240],
  9: [30, 260], 10: [26, 240], 13: [18, 180], 15: [24, 220], 16: [24, 220], 17: [40, 520],
};
