import type { LightName } from "../../engine/lights";
// Timeline of "A Wagon Gone With the Wind" (the Dutch coast, about 1600: Simon Stevin, mathematician and engineer and
// tutor to Prince Maurice of Orange, puts a ship's sail on a wagon; the prince and twenty-six guests race up the beach
// from Scheveningen to Petten faster than the horses; the wagon itself was later lost): shots timed to the voice words
// (voice/chariot/words.json, frames = s x 30), the wagon posed per frame (where it is on the beach, how full its sails
// are), and the camera grammar of the earlier shorts: smootherstep glides, every hold creeps in, big reframes are cuts,
// impacts are 7-frame kicks. The beach runs along x; the sea lies toward -z, the dunes toward +z; the wagon sails +x.
export const FPS = 30;
export const TOTAL = 1945;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/chariot/words.json) ----------------
export const W = {
  sixteen: 5, wagon: 34, raced: 44, dutch: 61, beach: 68, faster: 77, horse: 97, pushed: 119, nothing: 130, wind: 142,
  built: 165, simon: 174, stevin: 182, mathematician: 204, engineer: 229,
  boss: 251, prince: 264, maurice: 271, orange: 283, stevin2: 310, tutored: 328, maths: 340,
  idea: 360, simple: 373, take: 390, ships: 396, sail: 404, wheels: 425,
  after: 442, coast: 461, two: 474, endless: 488, supply: 495, flat: 520, sand: 527, wind2: 544,
  so: 558, prince2: 574, climbed: 581, aboard: 589, along: 610, twentysix: 621, guests: 635,
  wind3: 653, filled: 661, sail2: 670, wheels2: 688, creaked: 698, really: 724, going: 737,
  horses: 754, galloping: 765, alongside: 775, left: 800, behind: 805,
  luckily: 824, wind4: 834, never: 840, tired: 850,
  unluckily: 868, sail3: 886, tell: 899, stop: 911,
  see: 928, wind5: 937, air: 956, move: 967, moving: 989, shoves: 1003, way: 1031,
  open: 1044, umbrella: 1052, gale: 1072, feel: 1097, drag: 1105, street: 1125,
  sail4: 1140, large: 1159, umbrella2: 1168, turned: 1188, side: 1202,
  bigger: 1218, sail5: 1226, more: 1244, catches: 1258, harder: 1279, pushes: 1289,
  hard: 1311, wet: 1324, sand2: 1328, little: 1359, holding: 1365, back: 1384,
  raced2: 1401, scheveningen: 1412, coast2: 1434, petten: 1448,
  eighty: 1470, kilometres: 1478, two2: 1507, hours: 1512,
  soon: 1530, prints: 1535, sold: 1572, prince3: 1598, ride: 1608, famous: 1627,
  what: 1651, happened: 1654, famous2: 1672, wagon2: 1683, europe: 1695,
  somebody: 1708, lost: 1718, it: 1727,
  model: 1736, kept: 1749, scheveningen2: 1756, two3: 1777, hundred: 1782, years: 1789,
  real: 1807, thing: 1813, quietly: 1827, rolled: 1839, history: 1853, probably: 1871, downwind: 1882,
};

// ---------------- places ----------------
/** the shoreline (the sea beyond it, toward -z) and the foot of the dunes (toward +z) */
export const SHORE_Z = -14, DUNE_Z = 26;
/** where the wagon stands parked (shots 3, 7, 19, 20): its tracks run off toward +x from here */
export const PARK: V3 = [600, D0, 0];
/** Stevin's study at the prince's court (one room plan, sets.ts buildRoom) */
export const STUDY: V3 = [-900, D0, -700];
export const ROOM_H = 3.6;
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];
/** the wagon: deck height above the sand, length (x) and beam (z) */
export const DECK_Y = 1.3, WAG_L = 6.4, WAG_B = 2.3, WHEEL_R = 0.75;

// ---------------- the wagon ----------------
/** where the wagon is on the beach (x of its centre) and how fast it goes (m/frame), per shot: from x0 at f0, speed v0
 *  rising to v1 over `ramp` frames */
type Run = { x0: number; f0: number; v0: number; v1: number; ramp: number };
const RUNS: Record<number, Run> = {
  1: { x0: -400, f0: 0, v0: 0.3, v1: 0.3, ramp: 1 },
  2: { x0: -300, f0: 119, v0: 0.3, v1: 0.3, ramp: 1 },
  8: { x0: 0, f0: 650, v0: 0, v1: 0.3, ramp: 90 },
  9: { x0: 200, f0: 750, v0: 0.3, v1: 0.3, ramp: 1 },
  10: { x0: 300, f0: 822, v0: 0.3, v1: 0.3, ramp: 1 },
  11: { x0: 360, f0: 866, v0: 0.3, v1: 0.3, ramp: 1 },
  16: { x0: -200, f0: 1304, v0: 0.3, v1: 0.3, ramp: 1 },
  22: { x0: PARK[0] + 6, f0: 1803, v0: 0, v1: 0.08, ramp: 60 },
};
/** x of the wagon centre at frame f of shot id (parked when the shot has no run) */
export const wagonX = (id: number, f: number) => {
  const r = RUNS[id];
  if (!r) return PARK[0];
  const x = Math.max(0, f - r.f0), k = Math.min(x, r.ramp);
  // speed ramps v0 -> v1 over `ramp` frames (smoothly), then holds
  const ramped = r.v0 * k + ((r.v1 - r.v0) * (k * k * k / (r.ramp * r.ramp) - k ** 4 / (2 * r.ramp ** 3)));
  return r.x0 + ramped + r.v1 * Math.max(0, x - r.ramp);
};
/** show: the wagon in the shot; x: its centre; spin: wheel angle (rad); fill: the sails full of wind 0..1 */
export type Poses = { show: boolean; x: number; spin: number; fill: number; tracks: boolean };
export const posesAt = (id: number, f: number): Poses => {
  const x = wagonX(id, f), spin = (x - PARK[0]) / WHEEL_R;
  switch (id) {
    case 1: case 2: case 9: case 10: case 11: case 16: return { show: true, x, spin, fill: 1, tracks: false };
    case 3: return { show: true, x, spin: 0, fill: 0.15, tracks: true };
    case 7: return { show: true, x, spin: 0, fill: 0.15 + 0.15 * smooth((f - W.guests) / 10), tracks: true };
    case 8: return { show: true, x, spin, fill: 0.15 + 0.85 * smooth((f - W.filled + 6) / 14), tracks: false };
    case 19: return { show: true, x, spin: 0, fill: 0.1, tracks: true };
    case 20: return { show: false, x, spin: 0, fill: 0, tracks: true };
    case 22: return { show: true, x, spin, fill: 0.7 + 0.3 * smooth((f - W.rolled) / 20), tracks: true };
    default: return { show: false, x, spin: 0, fill: 0, tracks: false };
  }
};
/** the galloping horses of shots 1 and 9: [x at the shot's start relative to the wagon, z, speed m/frame] */
export const HORSES: Record<number, [number, number, number][]> = {
  1: [[3.4, 4.5, 0.265]],
  9: [[1, 5.6, 0.3], [-2.5, 7.2, 0.3], [3.5, 8.6, 0.3]],
};
/** where horse k is at frame f of shot id (in shot 9 they tire after "left" and drop back) */
export const horseX = (id: number, k: number, f: number) => {
  const r = RUNS[id], h = HORSES[id][k], x0 = wagonX(id, r.f0) + h[0];
  if (id === 9) { const tire = Math.max(0, f - W.left + 6); return x0 + h[2] * (f - r.f0) - 0.0022 * tire * tire; }
  return x0 + h[2] * (f - r.f0);
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "race" | "sail" | "stevin" | "study" | "ideacard" | "coast" | "board" | "setoff" | "horses" | "luckily"
  | "unluckily" | "aircard" | "umbrellacard" | "sidecard" | "sizecard" | "wetsand" | "routecard" | "printcard" | "question"
  | "lost" | "modelcard" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 119, light: "day", crowd: "race", sunAz: 150 },
  { id: 2, a: 119, b: 160, light: "day", crowd: "sail", sunAz: 150 },
  { id: 3, a: 160, b: 246, light: "day", crowd: "stevin", sunAz: 150 },
  { id: 4, a: 246, b: 388, light: "day", crowd: "study", pool: 0.3 },
  { id: 5, a: 388, b: 440, light: "day", crowd: "ideacard" },
  { id: 6, a: 440, b: 556, light: "day", crowd: "coast", sunAz: 150 },
  { id: 7, a: 556, b: 650, light: "day", crowd: "board", sunAz: 150 },
  { id: 8, a: 650, b: 750, light: "day", crowd: "setoff", sunAz: 150 },
  { id: 9, a: 750, b: 822, light: "day", crowd: "horses", sunAz: 150 },
  { id: 10, a: 822, b: 866, light: "day", crowd: "luckily", sunAz: 150 },
  { id: 11, a: 866, b: 924, light: "day", crowd: "unluckily", sunAz: 150 },
  { id: 12, a: 924, b: 1042, light: "day", crowd: "aircard" },
  { id: 13, a: 1042, b: 1137, light: "day", crowd: "umbrellacard" },
  { id: 14, a: 1137, b: 1214, light: "day", crowd: "sidecard" },
  { id: 15, a: 1214, b: 1304, light: "day", crowd: "sizecard" },
  { id: 16, a: 1304, b: 1397, light: "day", crowd: "wetsand", sunAz: 150 },
  { id: 17, a: 1397, b: 1528, light: "day", crowd: "routecard" },
  { id: 18, a: 1528, b: 1645, light: "day", crowd: "printcard" },
  { id: 19, a: 1645, b: 1706, light: "day", crowd: "question", sunAz: 150 },
  { id: 20, a: 1706, b: 1734, light: "day", crowd: "lost", sunAz: 150 },
  { id: 21, a: 1734, b: 1803, light: "day", crowd: "modelcard" },
  { id: 22, a: 1803, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 4: 12, 5: 10, 6: 12, 7: 10, 12: 10, 13: 8, 14: 8, 15: 8, 16: 10, 17: 10, 18: 8, 19: 10, 21: 10, 22: 16 };
export const FLASH_AT = 160;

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
/** a camera riding along with the wagon of shot id (offsets from the wagon centre on the sand), creeping in */
const ride = (id: number, f0: number, pos: V3, look: V3, fov: number, roll = 0, rate = 0.0016, punch = 0.004) =>
  (f: number) => { const x = wagonX(id, f); return dolly([x + pos[0], D0 + pos[1], pos[2]], [x + look[0], D0 + look[1], look[2]], pushK(f, f0, rate, punch), { fov, roll }); };
const SC = (f0: number) => (f: number) => dolly(CARD_CAM, CARD_AT, pushK(f, f0, 0.0016), { fov: 40 });
/** a slow crane between two positions */
const crane = (f0: number, p0: V3, p1: V3, look0: V3, look1: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur), L = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  return { pos: L(p0, p1), look: L(look0, look1), fov, roll };
};
const R = (o: V3) => (d: V3): V3 => add3(o, d);
const Pk = R(PARK), Sm = R(STUDY);
const CAMS: Record<number, Key[]> = {
  // 1 riding alongside: a horse gallops ahead, the wagon overtakes it on "faster than any horse"
  1: [{ f: 0, s: ride(1, 0, [-10, 2.6, 13], [1.0, 3.4, 0], 46, 0.03) }],
  // 2 low under the sail, full of wind
  2: [{ f: 115, cut: true, s: ride(2, 115, [-3.6, 1.1, 6.2], [0.2, 4.6, 0], 52, -0.05, 0.002, 0.005) }],
  // 3 Stevin beside his parked wagon
  3: [{ f: 156, cut: true, s: cam(156, Pk([-0.6, 1.6, 9.5]), Pk([-1.2, 2.2, 0.6]), 46, 0.03, 0.002, 0.005) },
    { f: W.mathematician - 4, cut: true, s: cam(W.mathematician - 4, Pk([-2.4, 1.55, 6.0]), Pk([-2.0, 1.5, 2.6]), 40, -0.03, 0.002, 0.004) }],
  // 4 the study: Stevin tutoring the young prince
  4: [{ f: 242, s: cam(242, Sm([0.3, 1.5, 3.4]), Sm([-0.4, 1.35, -1.3]), 48, 0.03, 0.002, 0.005) },
    { f: W.tutored - 4, cut: true, s: cam(W.tutored - 4, Sm([-0.33, 1.5, 2.6]), Sm([-0.33, 1.45, -1.0]), 46, -0.03, 0.002, 0.004) }],
  5: [{ f: 384, s: SC(384) }],
  // 6 the coast: a wide of flat sand and sea; Stevin in the wind
  6: [{ f: 436, s: crane(436, Pk([-60, 9, 30]), Pk([-46.6, 1.6, 8.0]), Pk([-20, 1, -30]), Pk([-48.6, 1.9, 0]), 46, 50, 0.02) },
    { f: 486, s: cam(486, Pk([-46.6, 1.6, 8.0]), Pk([-48.6, 1.9, 0]), 46, 0.02, 0.002, 0.004) }],
  // 7 boarding: the prince climbs aboard, the guests pile on
  7: [{ f: 552, s: cam(552, Pk([1.0, 2.6, 12.5]), Pk([0.2, 2.6, 0]), 46, -0.03, 0.002, 0.004) }],
  // 8 setting off: riding alongside as the sails fill
  8: [{ f: 646, s: ride(8, 646, [-9, 2.2, 12], [1.0, 3.4, 0], 46, 0.03) }],
  // 9 the horses alongside, then left behind
  9: [{ f: 746, cut: true, s: ride(9, 746, [-9, 2.0, 16], [2.0, 2.4, 3], 48, -0.03) }],
  // 10 Stevin at the tiller, grinning
  10: [{ f: 818, cut: true, s: ride(10, 818, [-6.2, 2.8, 4.6], [-2.6, 2.6, 0.2], 40, 0.03, 0.002, 0.005) }],
  // 11 the prince and guests: how do you stop it?
  11: [{ f: 862, cut: true, s: ride(11, 862, [1.6, 2.8, 6.8], [0.4, 2.7, 0], 44, -0.03, 0.002, 0.005) }],
  12: [{ f: 920, s: SC(920) }], 13: [{ f: 1038, s: SC(1038) }], 14: [{ f: 1133, s: SC(1133) }], 15: [{ f: 1210, s: SC(1210) }],
  // 16 low on the wheels rolling over the wet sand
  16: [{ f: 1300, s: ride(16, 1300, [-3.4, 0.45, 3.4], [-1.6, 0.8, 1.0], 46, 0.04) }],
  17: [{ f: 1393, s: SC(1393) }], 18: [{ f: 1524, s: SC(1524) }],
  // 19-20 the parked wagon, the prince beside it ... and then not
  19: [{ f: 1641, s: cam(1641, Pk([2.0, 1.8, 11]), Pk([-0.4, 2.0, 0.4]), 46, 0.02, 0.002, 0.004) }],
  20: [{ f: 1706, cut: true, s: cam(1706, Pk([2.0, 1.8, 11]), Pk([-0.4, 2.0, 0.4]), 46, 0.02, 0.0016, 0.004) }],
  21: [{ f: 1730, s: SC(1730) }],
  // 22 golden: the empty wagon rolls off down the beach on its own; Stevin and the prince watch it go
  22: [{ f: 1799, s: cam(1799, Pk([-5, 1.5, 8.2]), Pk([4, 2.6, -1]), 44, -0.03, 0.0014, 0.003) },
    { f: W.history, dur: 50, s: crane(W.history, Pk([-5, 1.5, 8.2]), Pk([-4, 2.6, 10]), Pk([4, 2.6, -1]), Pk([18, 3.6, -2]), 44, 60, -0.02) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.horse), 0.3], [T(W.wind), 0.2], [T(W.orange), 0.2], [T(W.maths), 0.2], [T(W.wheels), 0.25],
  [T(W.wind2), 0.25], [T(W.guests), 0.3], [T(W.going), 0.35], [T(W.left), 0.3], [T(W.stop), 0.3], [T(W.shoves), 0.25], [T(W.drag), 0.3],
  [T(W.side), 0.2], [T(W.pushes), 0.3], [T(W.petten), 0.25], [T(W.hours), 0.25], [T(W.famous), 0.25], [T(W.lost), 0.35],
  [T(W.years), 0.2], [T(W.downwind), 0.3]];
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
  { f: 0, cInf: 3 }, { f: 115, cInf: 4 }, { f: 156, cInf: 5 }, { f: W.mathematician - 4, cInf: 9 }, { f: 242, cInf: 8 }, { f: W.tutored - 4, cInf: 10 },
  { f: 384, cInf: 10 }, { f: 436, cInf: 1 }, { f: 486, dur: 20, cInf: 4 }, { f: 552, cInf: 4 }, { f: 646, cInf: 3 }, { f: 746, cInf: 3 },
  { f: 818, cInf: 8 }, { f: 862, cInf: 8 }, { f: 920, cInf: 10 }, { f: 1300, cInf: 8 }, { f: 1393, cInf: 10 }, { f: 1641, cInf: 4 },
  { f: 1730, cInf: 10 }, { f: 1799, cInf: 5, focus: () => Pk([-2.7, 1.5, 5.1]) },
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
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 1: [60, 700], 6: [60, 800], 8: [60, 700], 9: [60, 700], 19: [60, 700], 20: [60, 700], 22: [60, 800] };
void add3; void smooth;
