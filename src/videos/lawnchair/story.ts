// Timeline of "He Flew a Lawn Chair to 16,000 Feet" (1982: truck driver Larry Walters, a garden chair and forty-two
// weather balloons over Los Angeles): shots timed to the voice words (voice/lawnchair/words.json, frames = s x 30), the
// flying chair posed per frame, and the camera grammar of the earlier shorts: smootherstep glides, every hold creeps
// in, big reframes are cuts.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 2092;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/lawnchair/words.json) ----------------
export const W = {
  thistruck: 0, driver: 8, flew: 15, lawn: 21, chair: 30, three: 41, miles: 47, sky: 63,
  larry: 80, always: 102, fly: 127, but: 146, eyes: 157, good: 173,
  so82: 194, went: 240, army: 250, surplus: 261, store: 275, bought: 290, balloons: 304, each: 331, taller: 343, him: 359,
  tied: 373, fortytwo: 382, garden: 409, chair2: 422, tied2: 447, chair3: 457, jeep: 475,
  theplan: 491, float: 509, threeh: 523, feet: 541, withs: 555, sandwiches: 561,
  thenrope: 586, rope: 592, snapped: 599, shot: 625, up: 633, eight: 640, minute: 662,
  helium: 674, lighter: 694, air: 708, sotheair: 726, shoves: 740, upward: 764,
  itslike: 781, holding: 790, ball: 811, under: 820, letting: 848, go: 856,
  larry2: 869, fortytwo2: 881, beachballs: 898, passed: 925, onet: 934, thenten: 967, tent: 974,
  atsixteen: 1000, freezing: 1036, andair: 1059, pilots: 1077, reporting: 1093, aman: 1107, chair4: 1120,
  therewas: 1135, oneway: 1148, down: 1162, fewer: 1179, balloons2: 1188,
  solarry: 1211, pulled: 1223, pellet: 1238, gun: 1247, carefully: 1269, popping: 1294, them: 1303,
  itworked: 1313, thenhe: 1330, dropped: 1337, gun2: 1348, allhe: 1363, sit: 1388, slowly: 1423, sank: 1435,
  straight: 1451, power: 1472, lines: 1480, neighborhood: 1502, dark: 1525,
  larry3: 1542, climbed: 1549, down2: 1560, scratch: 1574, thepolice: 1596, waiting: 1615,
  oneoff: 1632, knew: 1661, broken: 1675, law: 1688, theyjust: 1709, work: 1724, which: 1738, one: 1744,
  hewas: 1755, fined: 1761, fifteen: 1770, dollars: 1789, andhis: 1813, smithsonian: 1852,
  when: 1876, asked: 1882, why: 1896, he2: 1912, aman2: 1933, cant: 1944, sit2: 1957, around: 1961,
  whichis: 1979, strange: 1986, because: 2004, exactly: 2025, flew2: 2050,
};

// ---------------- places ----------------
/** the garden in Los Angeles (the chair stands at its origin, the house behind at -z, the Jeep to the right) */
export const YARD: V3 = [0, D0, 0], JEEP: V3 = [4.3, 0, -1.6], POOL: V3 = [-9.5, 0, 2.5], SCALE: V3 = [-5.4, 0, 3.4];
/** high over the city: the ground lies at y = 0 of this place */
export const SKY: V3 = [0, 0, 5200];
export const STREET: V3 = [1400, D0, 0], SHOP: V3 = [-1400, D0, -900], EYE: V3 = [-1400, D0, 900], LIVING: V3 = [1400, D0, 900];
export const OFFICE: V3 = [1400, D0, -900], MUSEUM: V3 = [-1400, D0, 0], COCKPIT: V3 = [0, D0, -1800];
export const WIRE_Y = 7.4; // height of the power lines over the street

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "dream" | "eyes" | "shop" | "taller" | "tying" | "plan" | "rope" | "launch" | "why" | "pool" | "beach" | "climb" | "cold"
  | "pilots" | "jet" | "fewer" | "gun" | "drop" | "sink" | "wires" | "living" | "police" | "law" | "fine" | "museum" | "press" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 76, light: "day", crowd: "hook" },
  { id: 2, a: 76, b: 143, light: "day", crowd: "dream" },
  { id: 3, a: 143, b: 191, light: "day", crowd: "eyes", pool: 0.4 },
  { id: 4, a: 191, b: 328, light: "day", crowd: "shop", pool: 0.4 },
  { id: 5, a: 328, b: 368, light: "golden", crowd: "taller" },
  { id: 6, a: 368, b: 488, light: "golden", crowd: "tying" },
  { id: 7, a: 488, b: 583, light: "day", crowd: "plan" },
  { id: 8, a: 583, b: 615, light: "day", crowd: "rope" },
  { id: 9, a: 615, b: 671, light: "day", crowd: "launch" },
  { id: 10, a: 671, b: 779, light: "day", crowd: "why" },
  { id: 11, a: 779, b: 867, light: "day", crowd: "pool" },
  { id: 12, a: 867, b: 919, light: "day", crowd: "beach" },
  { id: 13, a: 919, b: 998, light: "day", crowd: "climb" },
  { id: 14, a: 998, b: 1056, light: "day", crowd: "cold" },
  { id: 15, a: 1056, b: 1104, light: "day", crowd: "pilots", pool: 0.3 },
  { id: 16, a: 1104, b: 1133, light: "day", crowd: "jet" },
  { id: 17, a: 1133, b: 1209, light: "day", crowd: "fewer" },
  { id: 18, a: 1209, b: 1311, light: "day", crowd: "gun" },
  { id: 19, a: 1311, b: 1361, light: "day", crowd: "drop" },
  { id: 20, a: 1361, b: 1449, light: "golden", crowd: "sink" },
  { id: 21, a: 1449, b: 1499, light: "golden", crowd: "wires" },
  { id: 22, a: 1499, b: 1540, light: "lamp", crowd: "living", pool: 0.35 },
  { id: 23, a: 1540, b: 1630, light: "golden", crowd: "police" },
  { id: 24, a: 1630, b: 1753, light: "day", crowd: "law", pool: 0.4 },
  { id: 25, a: 1753, b: 1811, light: "day", crowd: "fine", pool: 0.4 },
  { id: 26, a: 1811, b: 1874, light: "day", crowd: "museum", pool: 0.2 },
  { id: 27, a: 1874, b: 1977, light: "day", crowd: "press" },
  { id: 28, a: 1977, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 8, 4: 8, 5: 8, 7: 8, 10: 8, 13: 8, 20: 10, 24: 10, 26: 8, 27: 8, 28: 10 };
export const FLASH_AT = 76;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the flying chair ----------------
/** balloon pops while he shoots: frame -> one balloon fewer */
export const POPS = [W.carefully + 8, W.popping - 1, W.them - 1];
export const HANG = 9; // the chair swings about a point this far above it
export type Rig = { base: V3; n: number; sway: number; beach?: boolean };
/** where the chair's feet are, how many balloons it has, its swing (rad); null when it is not in the shot */
export const rigAt = (id: number, f: number): Rig | null => {
  const s = SHOTS[id - 1], t = (f - s.a) / FPS, sky = (y: number, v: number, n = 42, k = 0.05): Rig => ({ base: [SKY[0], y + v * t, SKY[2]], n, sway: k * Math.sin(f * 0.055 + id) });
  switch (s.crowd) {
    case "hook": return sky(170, 4, 42, 0.07);
    case "tying": return { base: YARD, n: Math.round(1 + 41 * smooth((f - W.tied + 2) / (W.chair2 - W.tied))), sway: 0 };
    case "plan": { const y = 2.5 * smooth((f - W.float + 4) / 40); return { base: [0, D0 + y, 0], n: 42, sway: 0.03 * Math.sin(f * 0.07) * smooth((f - W.float) / 30) }; }
    case "rope": return { base: [0, D0 + 2.5 + (f >= W.snapped ? 0.012 * (f - W.snapped) ** 2 : 0), 0], n: 42, sway: 0 };
    case "launch": { const u = t + 0.5; return { base: [0, D0 + 2.6 + 4.5 * u * u + 5 * u, 0], n: 42, sway: 0.05 * Math.sin(f * 0.2) }; }
    case "beach": return { ...sky(130, 4), beach: f >= W.fortytwo2 - 2 };
    case "climb": return f < W.thenten - 3 ? sky(95, 6) : sky(330, 5);
    case "cold": return sky(430, 1.5, 42, 0.03);
    case "jet": return sky(440, 1, 42, 0.05);
    case "fewer": return sky(440, 0.6);
    case "gun": return { ...sky(440, 0.2, 42, 0.03), n: 42 - POPS.filter((p) => f >= p).length };
    case "drop": return { ...sky(430, -3, 37, 0.03) };
    case "sink": return sky(190, -4, 34, 0.06);
    case "wires": { const u = smooth((f - s.a + 8) / (W.power - s.a + 8)); return { base: [STREET[0] - 3.2 * (1 - u), D0 + 2.3 + 4.6 * (1 - u), STREET[2]], n: 34, sway: u < 1 ? 0.08 * (1 - u) : 0.05 * Math.sin((f - W.power) * 0.5) * Math.exp(-(f - W.power) / 18) }; }
    case "police": return { base: [STREET[0], D0 + 2.3, STREET[2]], n: 34, sway: 0.015 * Math.sin(f * 0.07) };
    case "ending": return sky(210, 1.2, 42, 0.06);
    default: return null;
  }
};
/** the chair's feet after the swing */
export const chairPos = (r: Rig): V3 => [r.base[0] + HANG * Math.sin(r.sway), r.base[1] + HANG * (1 - Math.cos(r.sway)), r.base[2]];

export type PropPose = { t: number; id: number; f: number; cam: V3 };
/** [near, far] haze of the wide open shots */
const HIGH: [number, number] = [260, 3400];
export const FOG_SHOT: Record<number, [number, number]> = { 1: HIGH, 12: HIGH, 13: HIGH, 14: HIGH, 16: HIGH, 17: HIGH, 18: HIGH, 19: HIGH, 20: HIGH, 28: HIGH, 9: [60, 420] };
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
const at = (o: V3) => (d: V3): V3 => add3(o, d);
const YA = at(YARD), PO = at(add3(YARD, POOL)), SC = at(add3(YARD, SCALE)), ST = at(STREET), SH = at(SHOP), EY = at(EYE), LI = at(LIVING), OF = at(OFFICE), MU = at(MUSEUM), CO = at(COCKPIT), JE = at(add3(YARD, JEEP));
/** a camera that flies along with the chair (lag: how much of its climb shows inside the frame) while creeping in */
const fly = (id: number, f0: number, pos: V3, look: V3, fov: number, roll = 0, rate = 0.0022, punch = 0.004) => (f: number): Shot => {
  const b = rigAt(id, Math.max(f, SHOTS[id - 1].a - 8))?.base ?? SKY;
  return dolly(add3(b, pos), add3(b, look), pushK(f, f0, rate, punch), { fov, roll });
};

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: Larry in his chair high over the city, then back to all forty-two balloons
  1: [{ f: 0, s: (f) => { const c = fly(1, 0, [1.3, 2.1, 3.9], [-0.1, 1.3, 0], 50, -0.05)(f), r = rigAt(1, f)!, d = 0.8 * (chairPos(r)[0] - r.base[0]); return { ...c, pos: add3(c.pos, [d, 0, 0]), look: add3(c.look, [d, 0, 0]) }; } }, { f: 59, dur: 19, s: fly(1, 59, [5.5, 9.5, 21], [0.3, 6.2, 0], 56, 0.03) }],
  // 2 he always wanted to fly
  2: [{ f: 71, s: cam(71, YA([-1.6, 1.15, 5.4]), YA([0.25, 2.05, 0]), 50, 0.04) }],
  // 3 the eye test
  3: [{ f: 139, s: cam(139, EY([0.7, 1.6, 5.0]), EY([-0.3, 1.5, -1.2]), 51, -0.04, 0.003, 0.007) }],
  // 4 the army surplus store; the counter
  4: [{ f: 187, s: cam(187, SH([1.9, 1.8, 4.8]), SH([-0.1, 1.6, -1.6]), 50, 0.02, 0.0028, 0.004) }, { f: W.bought - 3, cut: true, s: cam(W.bought - 3, SH([-0.1, 1.65, 4.6]), SH([0.4, 1.45, -0.7]), 50, -0.05, 0.003, 0.007) }],
  // 5 one balloon, taller than him
  5: [{ f: 324, s: cam(324, YA([1.2, 1.1, 7.2]), YA([0.5, 1.6, 0]), 49, 0.03, 0.003, 0.006) }],
  // 6 forty-two of them on one garden chair; the rope to the Jeep
  6: [{ f: 368, s: cam(368, YA([-3.8, 1.6, 17.5]), YA([0.4, 6.9, 0]), 56, -0.02, 0.0022, 0.004) }, { f: W.tied2 - 4, cut: true, s: cam(W.tied2 - 4, YA([0.6, 1.05, 6.3]), YA([2.0, 1.15, -0.6]), 50, 0.05, 0.003, 0.006) }],
  // 7 the plan; the sandwiches
  7: [{ f: 484, s: cam(484, YA([-4.6, 1.5, 13.0]), YA([0.3, 4.6, 0]), 56, 0.03, 0.0024, 0.004) }, { f: W.withs - 3, cut: true, s: fly(7, W.withs - 3, [-0.9, 1.5, 3.5], [0.05, 1.22, 0], 46, -0.05, 0.003, 0.007) }],
  // 8 the rope at the Jeep's bumper
  8: [{ f: 583, s: cam(583, JE([-3.3, 1.35, 3.3]), JE([-1.95, 1.2, 0.5]), 46, 0.07, 0.004, 0.008) }],
  // 9 up past the roofs
  9: [{ f: 615, s: cam(615, YA([-2.6, 0.9, 9.4]), YA([0.5, 8.0, 0]), 64, -0.04, 0.0022, 0.004) }, { f: W.up + 3, cut: true, s: fly(9, W.up + 3, [2.6, 4.4, 5.4], [-0.1, 0.6, -0.4], 60, 0.07, 0.0022, 0.004) }],
  // 10 helium against air; the air shoves
  10: [{ f: 667, s: cam(667, SC([0.5, 1.7, 8.0]), SC([0, 1.75, 0]), 53, 0.02, 0.0028, 0.006) }, { f: W.sotheair - 3, cut: true, s: cam(W.sotheair - 3, YA([-4.6, 2.2, 9.2]), YA([-5.4, 2.85, 2.4]), 48, -0.04, 0.0028, 0.006) }],
  // 11 the beach ball
  11: [{ f: 779, s: cam(779, PO([-0.7, 1.75, 6.9]), PO([0.05, 1.55, 0]), 49, 0.03, 0.0026, 0.005) }],
  // 12 forty-two beach balls
  12: [{ f: 867, s: fly(12, 867, [-5.5, 3.0, 19.5], [0, 7.3, 0], 56, -0.05, 0.0028, 0.006) }],
  // 13 one thousand feet; ten thousand
  13: [{ f: 915, s: fly(13, 915, [-2.0, 2.9, 6.6], [0.4, 1.5, 0], 52, 0.05) }, { f: W.thenten - 3, cut: true, s: fly(13, W.thenten - 3, [7.5, 13, 24], [0.2, 5.6, 0], 58, -0.05, 0.0026, 0.005) }],
  // 14 freezing
  14: [{ f: 998, s: fly(14, 998, [0.7, 1.7, 3.3], [0.02, 1.35, 0], 44, 0.04, 0.003, 0.006) }],
  // 15 the airline pilots
  15: [{ f: 1056, s: cam(1056, CO([0.2, 1.6, 4.5]), CO([0, 1.62, 0]), 50, -0.03, 0.003, 0.006) }],
  // 16 the jet goes by
  16: [{ f: 1104, s: fly(16, 1104, [-1.9, 2.5, 6.4], [0.9, 2.0, -2], 56, -0.06, 0.0026, 0.004) }],
  // 17 only one way down; fewer balloons
  17: [{ f: 1133, s: fly(17, 1133, [2.0, 4.1, 4.4], [-0.15, 0.95, -0.2], 54, 0.05, 0.0028, 0.005) }, { f: W.fewer - 4, cut: true, s: fly(17, W.fewer - 4, [-1.2, 0.5, 6.2], [0.15, 3.8, 0], 62, -0.04, 0.003, 0.006) }],
  // 18 the pellet gun; pop, pop
  18: [{ f: 1209, s: fly(18, 1209, [-0.8, 1.65, 3.6], [0.12, 1.4, 0], 46, -0.03, 0.003, 0.006) }, { f: W.carefully - 5, cut: true, s: fly(18, W.carefully - 5, [1.5, 0.7, 5.2], [0.25, 3.0, 0], 66, 0.05, 0.0028, 0.005) }],
  // 19 it worked; then he dropped the gun
  19: [{ f: 1311, s: fly(19, 1311, [1.1, 2.1, 4.2], [0.1, 1.3, 0], 48, 0.03) }, { f: W.dropped - 4, dur: 20, s: fly(19, W.dropped - 4, [0.9, 3.5, 4.3], [0.15, 0.55, 0], 54, 0.06) }],
  // 20 sinking through the evening
  20: [{ f: 1356, s: fly(20, 1356, [-3.6, 2.2, 10.5], [0.2, 3.9, 0], 56, -0.04, 0.0024, 0.004) }, { f: W.slowly - 6, cut: true, s: fly(20, W.slowly - 6, [0.8, 1.8, 3.9], [0, 1.25, 0], 46, 0.04, 0.003, 0.005) }],
  // 21 the power lines
  21: [{ f: 1449, s: cam(1449, ST([-3.4, 2.0, 13.5]), ST([-0.2, 5.9, 0]), 58, 0.05, 0.003, 0.006) }],
  // 22 the neighbours' living room
  22: [{ f: 1499, s: cam(1499, LI([0.6, 1.65, 4.5]), LI([0, 1.45, -1.4]), 50, -0.03, 0.003, 0.006) }],
  // 23 down without a scratch; the police
  23: [{ f: 1540, s: cam(1540, ST([2.0, 1.7, 7.6]), ST([0.15, 2.05, 0]), 52, -0.03) }, { f: W.thepolice - 4, cut: true, s: cam(W.thepolice - 4, ST([-0.9, 1.35, 6.2]), ST([0.2, 2.0, 0.6]), 52, 0.05, 0.003, 0.007) }],
  // 24 which law?
  24: [{ f: 1625, s: cam(1625, OF([0.9, 1.75, 4.4]), OF([-0.05, 1.55, -1.1]), 48, 0.02) }, { f: W.theyjust - 4, cut: true, s: cam(W.theyjust - 4, OF([-0.9, 1.75, 3.5]), OF([0.05, 1.6, -1.1]), 48, -0.05, 0.003, 0.007) }],
  // 25 the fine
  25: [{ f: 1753, cut: true, s: cam(1753, OF([0.35, 1.65, 4.7]), OF([0.28, 1.45, -0.7]), 50, 0.04, 0.003, 0.006) }],
  // 26 the museum
  26: [{ f: 1807, s: cam(1807, MU([2.2, 1.3, 8.2]), MU([0, 2.35, 0]), 52, -0.03, 0.003, 0.005) }],
  // 27 the reporters; his answer
  27: [{ f: 1870, s: cam(1870, YA([1.4, 1.75, 6.2]), YA([0, 1.55, 0]), 48, 0.03) }, { f: W.he2 - 4, cut: true, s: cam(W.he2 - 4, YA([-0.6, 1.65, 3.6]), YA([0.05, 1.5, 0]), 45, -0.04, 0.0028, 0.007) }],
  // 28 sitting around, three miles up
  28: [{ f: 1972, s: fly(28, 1972, [-1.5, 2.1, 4.9], [0.1, 1.35, 0], 48, 0.04) }, { f: W.exactly - 4, dur: 44, s: fly(28, W.exactly - 4, [-4.5, 5.0, 20], [0.2, 6.4, 0], 56, -0.02) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.good), 0.3], [T(W.taller), 0.3], [T(W.jeep), 0.35], [T(W.snapped), 0.8], [T(W.up), 0.4], [T(W.shoves), 0.4], [T(W.go), 0.5], [T(W.fortytwo2), 0.35], [T(W.chair4), 0.35], [T(W.popping), 0.4], [T(W.them), 0.35], [T(W.dropped), 0.45], [T(W.power), 0.7], [T(W.dark), 0.45], [T(W.waiting), 0.3], [T(W.fined), 0.35]];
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
  { f: 0, cInf: 7 }, { f: 59, dur: 14, cInf: 0 }, { f: 76, cInf: 9 }, { f: 143, cInf: 9 }, { f: 191, cInf: 7 }, { f: W.bought - 3, cInf: 12 },
  { f: 328, cInf: 10 }, { f: 368, cInf: 0 }, { f: W.tied2 - 4, cInf: 10 }, { f: 488, cInf: 2 }, { f: W.withs - 3, cInf: 13 }, { f: 583, cInf: 14 },
  { f: 615, cInf: 0 }, { f: 671, cInf: 9 }, { f: 779, cInf: 9 }, { f: 867, cInf: 0 }, { f: 919, cInf: 5 }, { f: W.thenten - 3, cInf: 0 },
  { f: 998, cInf: 12 }, { f: 1056, cInf: 9 }, { f: 1104, cInf: 0 }, { f: 1133, cInf: 5 }, { f: W.fewer - 4, cInf: 2 }, { f: 1209, cInf: 11 }, { f: W.carefully - 5, cInf: 0 },
  { f: 1311, cInf: 7 }, { f: 1361, cInf: 2 }, { f: W.slowly - 6, cInf: 11 }, { f: 1449, cInf: 2 }, { f: 1499, cInf: 7 }, { f: 1540, cInf: 8 }, { f: W.thepolice - 4, cInf: 11 },
  { f: 1630, cInf: 9 }, { f: W.theyjust - 4, cInf: 11 }, { f: 1753, cInf: 10 }, { f: 1811, cInf: 5 }, { f: 1874, cInf: 10 }, { f: W.he2 - 4, cInf: 13 }, { f: 1977, cInf: 8 }, { f: W.exactly - 4, dur: 30, cInf: 0 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i < DOF.length - 1 && f >= DOF[i + 1].f) i++;
  const d = DOF[i], k = d.dur && i ? smooth((f - d.f) / d.dur) : 1;
  return { focus: d.focus, cInf: i ? DOF[i - 1].cInf + (d.cInf - DOF[i - 1].cInf) * k : d.cInf };
};

// ---------------- near framing objects (world positions) ----------------
export type Fg = { kit: string; pos: V3; a: number; b: number; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { kit: "plant_bushLarge", pos: YA([-2.45, 0, 3.0]), a: 71, b: 143, s: 1.0 },
  { kit: "crates", pos: SH([1.75, 0, 2.0]), a: 187, b: W.bought - 3, s: 1.0, yaw: 0.3 },
  { kit: "plant_bushDetailed", pos: YA([2.15, 0, 3.4]), a: 324, b: 368, s: 0.9 },
  { kit: "cooler", pos: YA([-3.9, 0, 8.6]), a: 484, b: W.withs - 3, s: 1.4, yaw: 0.4 },
  { kit: "plant_bushLarge", pos: YA([-0.3, 0, 5.2]), a: 615, b: W.up + 3, s: 0.8 },
  { kit: "hydrant", pos: ST([-3.9, 0, 7.6]), a: 1449, b: 1499, s: 1.3 },
  { kit: "hydrant", pos: ST([2.45, 0, 4.4]), a: 1540, b: W.thepolice - 4, s: 1.1 },
  { kit: "books", pos: OF([1.55, 0, 1.5]), a: 1625, b: W.theyjust - 4, s: 1.0, yaw: 0.2 },
  { kit: "stanchion", pos: MU([2.5, 0, 4.6]), a: 1807, b: 1874, s: 1.0 },
];
