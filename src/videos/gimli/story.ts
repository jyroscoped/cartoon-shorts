// Timeline of "The Jet That Finished the Race": shots timed to the voice words (voice/gimli/words.json, frames = s x 30),
// the jet's flight per frame (parked, cruising, both engines out, the high approach with its sideways slip, touchdown,
// the nose wheel folding, the scrape to a stop short of the crowd), the race cars on their oval, and the camera grammar of
// the Vasa short: smootherstep glides 18-40 f, every hold creeps in, big reframes are cuts, impacts are 7-frame kicks.
import type { JetPose } from "./jet";
export const FPS = 30;
export const TOTAL = 1995;
export const D0 = 0.2; // ground level (m)
export const DUNE = D0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/gimli/words.json) ----------------
export const W = {
  in: 0, y1983: 2, a: 37, brandnew: 39, passenger: 50, jet: 64, ran: 70, out: 78, of: 80, fuel: 82, at: 95,
  fortyone: 97, thousand: 112, feet: 122, and: 141, landed: 145, in2: 156, the: 158, middle: 160, of2: 166, a2: 168,
  car: 169, race: 176, canada: 192, is: 201, switching: 203, from: 213, pounds: 217, to: 229, kilograms: 230,
  and2: 259, air: 263, canadas: 268, newest: 281, jet2: 292, has: 301, a3: 305, broken: 307, fuel2: 317, gauge: 326,
  so: 344, the2: 347, crew: 350, measure: 357, the3: 364, fuel3: 366, by: 374, hand: 379, with: 396, a4: 401,
  stick: 402, dipped: 411, into: 418, the4: 423, tanks: 425, then: 444, they: 447, do: 450, the5: 454, maths: 456,
  using: 477, a5: 484, number: 485, in3: 493, pounds2: 495, as: 508, if: 511, it: 514, were: 516, kilograms2: 518,
  everyone: 543, agrees: 551, theres: 562, plenty: 566, of3: 575, fuel4: 577, theres2: 592, less: 596, than: 604,
  half: 608, of4: 616, what: 619, they2: 621, need: 624, halfway: 639, across: 647, canada2: 655, at2: 666,
  fortyone2: 669, thousand2: 682, feet2: 691, one: 700, engine: 709, stops: 718, then2: 733, the6: 747, other: 750,
  sixtynine: 763, people: 776, zero: 792, engines: 802, luckily: 823, the7: 834, captain: 836, flies: 846,
  gliders: 854, for: 865, fun: 868, unluckily: 884, the8: 898, closest: 901, runway: 912, is2: 924, an: 927,
  old: 929, air2: 938, force: 942, base: 951, thats: 960, now: 966, a6: 971, racetrack: 972, with2: 996, a7: 1000,
  race2: 1001, on: 1009, you: 1021, see: 1022, a8: 1029, plane: 1030, with3: 1041, no: 1044, engines2: 1050,
  doesnt: 1060, drop: 1067, like: 1075, a9: 1079, rock: 1080, it2: 1100, glides: 1103, trading: 1125, height: 1132,
  for2: 1138, distance: 1142, its: 1160, like2: 1163, coasting: 1167, on2: 1178, a10: 1180, bike: 1181,
  without: 1189, pedalling: 1196, you2: 1220, can: 1222, go: 1226, a11: 1229, long: 1230, way: 1240, but: 1248,
  only: 1253, downhill: 1259, and3: 1278, only2: 1282, once: 1289, coming: 1306, in4: 1312, too: 1314, high: 1318,
  the9: 1334, captain2: 1336, tips: 1346, the10: 1352, jet3: 1354, sideways: 1361, a12: 1386, glider: 1388,
  trick: 1397, to2: 1404, drop2: 1406, height2: 1412, without2: 1419, speeding: 1425, up: 1435, the11: 1443,
  wheels: 1445, hit: 1455, the12: 1468, nose: 1471, wheel: 1480, collapses: 1488, and4: 1511, the13: 1515,
  jet4: 1517, scrapes: 1524, to3: 1532, a13: 1534, stop: 1535, just: 1545, short: 1551, of5: 1557, the14: 1558,
  crowd: 1560, nobody: 1578, is3: 1588, seriously: 1591, hurt: 1604, and5: 1618, the15: 1621, first: 1623,
  officer: 1632, he: 1656, used: 1659, to4: 1665, be: 1667, stationed: 1670, at3: 1682, that: 1684, exact: 1688,
  base2: 1698, the16: 1714, jet5: 1715, is4: 1722, repaired: 1726, and6: 1748, flies2: 1753, passengers: 1762,
  for3: 1778, another: 1781, twentyfive: 1787, years: 1802, its2: 1818, nickname: 1822, the17: 1834, gimli: 1838,
  glider2: 1847, and7: 1863, the18: 1866, most: 1868, famous: 1873, finish: 1885, that2: 1893, racetrack2: 1896,
  ever: 1910, saw: 1915, wasnt: 1923, a14: 1930, car2: 1931, it3: 1952, was: 1954, a15: 1958, jet6: 1959,};

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "hook" | "apron" | "gauge" | "dip" | "card1" | "cruise" | "card2" | "cockpit" | "base" | "race" | "card3"
  | "card4" | "slip" | "landing" | "safe" | "officer" | "repaired" | "nickname" | "finale";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 188, light: "golden", crowd: "hook" },
  { id: 2, a: 188, b: 304, light: "day", crowd: "apron" },
  { id: 3, a: 304, b: 342, light: "day", crowd: "gauge" },
  { id: 4, a: 342, b: 442, light: "day", crowd: "dip" },
  { id: 5, a: 442, b: 637, light: "day", crowd: "card1" },
  { id: 6, a: 637, b: 761, light: "day", crowd: "cruise" },
  { id: 7, a: 761, b: 821, light: "day", crowd: "card2" },
  { id: 8, a: 821, b: 882, light: "day", crowd: "cockpit" },
  { id: 9, a: 882, b: 969, light: "golden", crowd: "base" },
  { id: 10, a: 969, b: 1019, light: "golden", crowd: "race" },
  { id: 11, a: 1019, b: 1158, light: "day", crowd: "card3" },
  { id: 12, a: 1158, b: 1304, light: "day", crowd: "card4" },
  { id: 13, a: 1304, b: 1441, light: "golden", crowd: "slip" },
  { id: 14, a: 1441, b: 1576, light: "golden", crowd: "landing" },
  { id: 15, a: 1576, b: 1616, light: "golden", crowd: "safe" },
  { id: 16, a: 1616, b: 1712, light: "golden", crowd: "officer" },
  { id: 17, a: 1712, b: 1816, light: "day", crowd: "repaired" },
  { id: 18, a: 1816, b: 1861, light: "golden", crowd: "nickname" },
  { id: 19, a: 1861, b: TOTAL, light: "golden", crowd: "finale" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 4: 8, 5: 8, 6: 8, 7: 8, 8: 8, 9: 10, 11: 8, 12: 8, 13: 8, 16: 8, 17: 10, 18: 10 };
export const FLASH_AT = 188;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- places ----------------
export const RWY_X0 = -1100, RWY_X1 = 200, RWY_W = 46;          // the old runway along x (landing toward +x)
export const OVAL = { cx: -420, cz: 80, rx: 110, rz: 14 };        // the race circuit on the parallel taxiway
export const BARRIER_X = -90;                                    // red-and-white guardrail across the runway
export const CROWD_AT: V3 = [-72, D0, 4];                         // campers and families just past the guardrail
export const GEAR_H = 5.15;                                      // jet origin above the ground on its wheels
export const JET_STOP_X = -127;                                  // where the jet stops (nose tip ~24.5 m ahead)
export const APRON: V3 = [-2600, D0, 0];                          // the departure apron, far west
export const JET_PARK: V3 = [APRON[0], D0 + GEAR_H, APRON[2]];
export const STICK_AT: V3 = [APRON[0] - 5.08, D0 + GEAR_H - 1.15, APRON[2] - 13.0]; // the dipstick under the left wing, in the mechanic's raised hand // the dipstick under the left wing
export const STAND_AT: V3 = [APRON[0] - 5, D0, APRON[2] - 12.6];  // the mechanic's step stand (1.5 m)
export const SK: V3 = [0, 0, -8000];                              // the sea of cloud at cruise height
export const CLOUD_Y = 380, CRUISE_Y = 900;
export const CK: V3 = [2500, 900, -8000];                         // the cockpit room
export const CARD_AT: V3 = [-1500, 150, 1200];                   // the diagrams
export const CARD_CAM: V3 = [CARD_AT[0] + 1.6, CARD_AT[1] - 0.5, CARD_AT[2] + 7.6];
export const FLAG_AT: V3 = [-96, D0, 9];                          // the flagman at the finish (in front of the stopped nose)
export const N_CARS = 6;

// ---------------- the jet's flight ----------------
const bump = (f: number, a: number, b: number, e = 10) => smooth((f - a) / e) * (1 - smooth((f - (b - e)) / e));
/** approach + landing on one clock fa (frames of shots 13-14): high glide in, slip, flare, touchdown at W.hit, rollout,
 *  the nose leg folds on "collapses", stop on "stop" */
const TD = W.hit, STOP = W.stop, NC = W.collapses - 4;
const landing = (fa: number): JetPose => {
  const p: JetPose = { show: true, pos: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, gear: 1, noseCol: 0, fanL: 0, fanR: 0, rat: 1 };
  if (fa < TD) {
    const u = clamp01((fa - 1304) / (TD - 1304));
    const h = 120 * (1 - u) ** 1.6;
    p.pos = [-700 + 3.0 * (fa - 1304), D0 + GEAR_H + h, 0];
    p.pitch = -0.06 * (1 - smooth((fa - (TD - 26)) / 20)) + 0.07 * bump(fa, TD - 22, TD + 10, 10);
    p.roll = -0.55 * bump(fa, W.tips - 4, W.up - 4, 14);
    p.yaw = 0.16 * bump(fa, W.tips - 4, W.up - 4, 14);
  } else {
    const s = Math.min(fa, STOP) - TD, L = STOP - TD;
    const nc = smooth((fa - NC) / 8);
    p.pos = [-247 + 3.0 * s - (3.0 * s * s) / (2 * L), D0 + GEAR_H - 0.2 * nc, 0];
    p.pitch = -0.137 * nc + 0.05 * bump(fa, TD, TD + 14, 6);
    p.noseCol = nc;
  }
  return p;
};
/** where the jet is in shot id at frame f */
export const jetPose = (id: number, f: number): JetPose => {
  const off: JetPose = { show: false, pos: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, gear: 1, noseCol: 0, fanL: 0, fanR: 0, rat: 0 };
  switch (id) {
    case 1: return landing(1304 + f * 0.8);
    case 2: case 4: return { ...off, show: true, pos: JET_PARK };
    case 6: return { ...off, show: true, pos: [SK[0] - 400 + 1.5 * (f - 637), CRUISE_Y, SK[2]], gear: 0, fanL: f < W.stops - 3 ? 1 : 0, fanR: f < W.other - 2 ? 1 : 0, rat: smooth((f - W.other - 6) / 8), pitch: 0.02 };
    case 13: case 14: return landing(f);
    case 15: case 16: case 18: case 19: return landing(STOP + 10);
    case 17: return { ...off, show: true, pos: [SK[0] - 400 + 1.6 * (f - 1712), CRUISE_Y - 60, SK[2] + 300], gear: 0, fanL: 1, fanR: 1, pitch: 0.03, roll: -0.05 };
    default: return off;
  }
};
/** world position of a point given in the jet's local frame (yaw, pitch, roll applied like Jet.update) */
export const jetLocal = (p: JetPose, l: V3): V3 => {
  let [x, y, z] = l;
  // roll about x
  let c = Math.cos(p.roll), s = Math.sin(p.roll); [y, z] = [y * c - z * s, y * s + z * c];
  // pitch about z
  c = Math.cos(p.pitch); s = Math.sin(p.pitch); [x, y] = [x * c - y * s, x * s + y * c];
  // yaw about y
  c = Math.cos(p.yaw); s = Math.sin(p.yaw); [x, z] = [x * c + z * s, -x * s + z * c];
  return [p.pos[0] + x, p.pos[1] + y, p.pos[2] + z];
};
const jetAt = (id: number, f: number, l: V3 = [0, 0, 0]) => jetLocal(jetPose(id, f), l);

// ---------------- the posed props ----------------
export type GimliPose = { jet: JetPose; race: number; stick: number; stickAt: V3; slides: number };
export const gimliPose = (id: number, f: number): GimliPose => ({
  jet: jetPose(id, f),
  race: id >= 14 ? 0 : 1,
  stick: id === 4 ? 0.05 + 0.95 * smooth((f - (W.stick - 2)) / 22) : 0,
  stickAt: STICK_AT,
  slides: id === 15 || id === 16 ? smooth((f - 1572) / 10) : 0,
});
/** race car k on the oval (counter-clockwise from above), parked in a row along the oval when the race stops */
export const carOnOval = (k: number, f: number, race: number): { show: boolean; pos: V3; yaw: number } => {
  const C = W.collapses, fe = race >= 1 || f < C ? f : C + 20 * (1 - Math.exp(-(f - C) / 20));
  const a0 = -1.0 - k * 0.16, a = a0 + (fe / FPS) * 0.55;
  const { cx, cz, rx, rz } = OVAL;
  const x = cx + rx * Math.cos(a), z = cz + rz * Math.sin(a), tx = -rx * Math.sin(a), tz = rz * Math.cos(a);
  return { show: true, pos: [x, D0, z], yaw: Math.atan2(-tz, tx) };
};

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
const run = (keys: Key[], f: number) => {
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
const A = (d: V3): V3 => add3(APRON, d);
const C = (d: V3): V3 => add3(CK, d);
const lowY = (p: V3, y: number): V3 => [p[0], Math.max(y, p[1]), p[2]];

// 1: hook. From the race's grandstand: the airliner sliding down out of the evening sky over the race cars
const S1a = (f: number) => dolly([-300, D0 + 4, 128], lerp3(jetAt(1, f), [-420, D0 + 1, 80], 0.2), pushK(f, 0, 0.0012), { fov: 52 });
// 2: the departure apron: the brand-new jet at the gate
const S2a = (f: number) => dolly(A([48, 4.2, -46]), A([-2, 5.0, 0]), pushK(f, 184, 0.0016), { fov: 50 });
// 3: the cockpit panel, the fuel gauges dark
const S3a = (f: number) => dolly(C([-0.1, 1.15, 0.25]), C([0.99, 0.38, 0.0]), pushK(f, 300, 0.003), { fov: 44 });
// 4: under the left wing: the mechanic on his stand pulls the dipstick down
const S4a = (f: number) => dolly(add3(STAND_AT, [6.2, 1.7, -6.6]), add3(STAND_AT, [0, 2.8, 0.4]), pushK(f, 338, 0.0022), { fov: 46 });
// 5, 7, 11, 12: the diagrams
const SC = (f0: number) => (f: number) => dolly(CARD_CAM, CARD_AT, pushK(f, f0, 0.0016), { fov: 40 });
// 6: cruising over the sea of cloud; cut on "one engine" to below the nose (both engines in view)
const S6a = (f: number) => { const j = jetAt(6, f); return dolly(add3(j, [120, 34, -150]), add3(j, [-8, -18, 0]), pushK(f, 633, 0.0014), { fov: 40 }); };
const S6b = (f: number) => { const j = jetAt(6, f); return dolly(add3(j, [46, -20, -12]), add3(j, [0, -2.6, 0]), pushK(f, W.one - 3, 0.002), { fov: 58, roll: 0.04 }); };
// 8: the cockpit from the panel: captain (screen right) and first officer, the glider daydream
const S8a = (f: number) => dolly(C([1.2, 1.4, -0.5]), C([-0.95, 1.15, -0.85]), pushK(f, 817, 0.0012), { fov: 62 });
// 9: the pilots' view of their only option: the old base - runway, hangars, a race on the taxiway oval
const S9a = (f: number) => dolly([-470, D0 + 90, -150], [-420, D0, 66], pushK(f, 878, 0.0026), { fov: 44 });
// 10: race cars howl past the camera, the flag at the line
const S10a = (f: number) => dolly([-431, D0 + 2.6, 54], [-445, D0 + 1.2, 68], pushK(f, 965, 0.0016), { fov: 50 });
// 13: the approach, far too high; cut on "tips" to a tracking 3/4 front view of the slip
const S13a = (f: number) => dolly([-330, D0 + 3, -70], lerp3(jetAt(13, f), [-420, D0, 0], 0.25), pushK(f, 1300, 0.001), { fov: 50 });
const S13b = (f: number) => { const j = jetAt(13, f); return { pos: lowY(add3(j, [115, -6, -22]), D0 + 2.4), look: add3(j, [0, -1, 0]), fov: 44 }; };
// 14: low along the runway as the wheels hit and the nose folds; cut to the crowd's side as it scrapes to a stop
const S14a = (f: number) => { const j = jetAt(14, f); return { pos: [j[0] + 40, D0 + 1.2, -70] as V3, look: add3(j, [4, 1.0, 0]), fov: 50 }; };
const S14b = (f: number) => dolly([-62, D0 + 1.7, 11], [-132, D0 + 3.2, 0], pushK(f, W.and4 - 2, 0.0018), { fov: 46 });
// 15: down the slides, everybody fine
const S15a = (f: number) => dolly([-84, D0 + 3.4, -44], [-112, D0 + 2.6, -4], pushK(f, 1572, 0.0022), { fov: 50 });
// 16: the first officer by the nose, his old photo
const S16a = (f: number) => dolly([-93.5, D0 + 1.6, -16.4], [-99.5, D0 + 1.9, -9.6], pushK(f, 1612, 0.0022), { fov: 46 });
// 17: flying again, years later
const S17a = (f: number) => { const j = jetAt(17, f); return dolly(add3(j, [-60, 22, 120]), add3(j, [4, -4, 0]), pushK(f, 1708, 0.0014), { fov: 42 }); };
// 18: the stopped jet on the old runway, the nickname
const S18a = (f: number) => dolly([-58, D0 + 6, -74], [-124, D0 + 9, 0], pushK(f, 1812, 0.0018), { fov: 52 });
// 19: the flagman at the finish, the crowd behind; cut on "It was a jet" to the wide: the flag in front of the jet's nose
const S19a = (f: number) => dolly([-109, D0 + 1.7, 17], [-94, D0 + 2.2, 8], pushK(f, 1857, 0.0022), { fov: 44 });
const S19b = (f: number) => dolly([-90, D0 + 3.2, 20], [-101, D0 + 2.4, 4], 1 / pushK(f, W.it3 - 3, 0.0016), { fov: 52 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 184, s: S2a }],
  3: [{ f: 300, s: S3a }],
  4: [{ f: 338, s: S4a }],
  5: [{ f: 438, s: SC(438) }],
  6: [{ f: 633, s: S6a }, { f: W.one - 3, cut: true, s: S6b }],
  7: [{ f: 757, s: SC(757) }],
  8: [{ f: 817, s: S8a }],
  9: [{ f: 878, s: S9a }],
  10: [{ f: 965, s: S10a }],
  11: [{ f: 1015, s: SC(1015) }],
  12: [{ f: 1154, s: SC(1154) }],
  13: [{ f: 1300, s: S13a }, { f: W.tips - 4, cut: true, s: S13b }],
  14: [{ f: 1437, s: S14a }, { f: W.and4 - 2, cut: true, s: S14b }],
  15: [{ f: 1572, s: S15a }],
  16: [{ f: 1612, s: S16a }],
  17: [{ f: 1708, s: S17a }],
  18: [{ f: 1812, s: S18a }],
  19: [{ f: 1857, s: S19a }, { f: W.it3 - 3, cut: true, s: S19b }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.stops), 0.3], [T(W.other), 0.3], [T(W.hit), 0.6], [T(W.collapses), 0.9], [T(W.stop), 0.4]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },     // hook wide
  { f: 184, cInf: 4 },   // apron
  { f: 300, cInf: 12 },  // gauge CU
  { f: 338, cInf: 9 },   // dipstick
  { f: 438, cInf: 10 },  // card
  { f: 633, cInf: 0 },   // cruise
  { f: 757, cInf: 10 },  // card
  { f: 817, cInf: 10 },  // cockpit
  { f: 878, cInf: 0 },   // the base from the air
  { f: 965, cInf: 3, focus: () => [-422, D0 + 0.6, 67] },   // race: the near straight sharp
  { f: 1015, cInf: 10 }, // cards
  { f: 1300, cInf: 0 },  // approach
  { f: W.and4 - 2, cInf: 6 }, // scrape to a stop
  { f: 1572, cInf: 5 },  // slides
  { f: 1612, cInf: 10 }, // first officer
  { f: 1708, cInf: 0 },  // flying again
  { f: 1812, cInf: 3 },  // nickname
  { f: 1857, cInf: 10 }, // flagman
  { f: W.it3 - 3, cInf: 0 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};

/** near framing objects (Kenney GLB name, base pos, height, yaw), visible while a <= f < b within one shot */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { a: 965, b: 1019, kit: "grass_large", pos: [-396.5, D0, 59.6], s: 0.8 },
  { a: 1857, b: W.it3 - 3, kit: "plant_bush", pos: [-107.6, D0, 15.2], s: 0.6 },
];
/** per-shot fog (near, far) override: the long aerial and approach shots see much further */
export const FOG_SHOT: Record<number, [number, number]> = { 1: [220, 1500], 6: [600, 5000], 9: [600, 3200], 13: [220, 1600], 14: [200, 1200], 17: [600, 5000] };
