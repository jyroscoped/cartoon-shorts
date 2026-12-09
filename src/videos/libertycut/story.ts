import type { LightName } from "../../engine/lights";
// Timeline of "Why the Statue of Liberty Turned Green" (New York Harbor, 1886-1906: the copper statue gleams like a new
// penny on opening day, weathers dull, dark brown, then green; in 1906 officials plan to paint her, people protest, the
// plan is dropped, and the green crust turns out to be armour): shots timed to the voice words (voice/liberty/words.json,
// frames = s x 30), the statue posed per frame (her colour: pat 0 new copper .. 1 full green; the French-flag veil over her
// face on opening day), and the camera grammar of the earlier shorts: smootherstep glides, every hold creeps in, big
// reframes are cuts, impacts are 7-frame kicks. The statue stands at the origin on her pedestal and faces +z; the plaza
// is in front of her (+z), the harbour beyond it, the city skyline far behind her (-z).
export const FPS = 30;
export const TOTAL = 1007; // the cut: 33.6 s (voice/libertycut, 31.8 s, + the tail)
/** the full film's timeline (the visuals below are the full short's, in its frames); the cut plays chosen spans of it */
export const LTOTAL = 1975;
/** the cut, span by span: [cut frame, full-film frame] anchors, linear between them; a new span is a hard cut. The
 *  anchors put the cut's words (voice/libertycut/words.json) on the full film's matching words. */
export const WARP: [number, number][][] = [
  [[0, 0], [64, 64]], // hook (same words, same frames)
  [[64, 74], [124, 134]], // "she arrived from France in 1886": the unveiling
  [[124, 226], [158, 260]], // "wrapped in a copper skin": the workshop
  [[158, 298], [196, 336]], // "about as thick as two pennies": the penny card
  [[196, 352], [270, 426]], // "on opening day she gleamed like a brand new coin"
  [[270, 451], [338, 519]], // "salty sea air, rain and city smoke"
  [[338, 529], [352, 543], [369, 563], [392, 599], [412, 633], [432, 651]], // the time-lapse: dull, dark, green
  [[432, 782], [454, 805], [470, 855], [489, 875]], // "copper reacts with oxygen and water"
  [[489, 905], [512, 932], [530, 949], [555, 970], [572, 987]], // "a thin green crust, called a patina"
  [[572, 1211], [603, 1248], [618, 1264], [628, 1300]], // "in 1906 Congress set aside money"
  [[628, 1351], [658, 1381]], // "to paint her"
  [[658, 1430], [686, 1462], [709, 1483]], // "one newspaper called it sacrilege"
  [[709, 1488], [740, 1519]], // "the plan was dropped"
  [[740, 1556], [770, 1586]], // "lucky, because that crust"
  [[770, 1623], [793, 1654], [815, 1678], [841, 1703], [851, 1730], [876, 1754]], // "is armour. It seals the copper ..."
  [[876, 1845], [890, 1858], [909, 1877], [933, 1901], [939, 1907], [1007, 1975]], // the ending
];
/** cut frame -> full-film frame */
export const warp = (f: number) => {
  let seg = WARP[0];
  for (const s of WARP) if (f >= s[0][0]) seg = s;
  for (let k = 0; k + 1 < seg.length; k++) {
    const [c0, l0] = seg[k], [c1, l1] = seg[k + 1];
    if (f < c1) return Math.round(l0 + ((f - c0) * (l1 - l0)) / (c1 - c0));
  }
  const [cz, lz] = seg[seg.length - 1];
  return lz + (f - cz);
};
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/liberty/words.json) ----------------
export const W = {
  lady: 0, liberty: 5, shiny: 30, penny: 39, brown: 46,
  gift: 70, france: 82, unveiled: 104, york: 125, harbor: 132, eighteen: 143, eightysix: 152,
  sculptor: 174, bartholdi: 199, dressed: 220, skin: 236, pure: 247, copper: 254,
  hammered: 271, thin: 282, thick: 301, two: 318, pennies: 323, stacked: 331, together: 337,
  opening: 355, day: 364, gleamed: 382, brand: 398, coin: 410,
  then: 426, weather: 430, moved: 437,
  salty: 458, sea: 466, air: 472, rain: 485, smoke: 496, busy: 510, city: 516,
  shine: 531, dull: 543, then2: 557, dark: 563, brown2: 570,
  streaks: 588, green: 599, creeping: 617, down: 626, robes: 633,
  so: 652, famous: 666, lady2: 679, america: 689, falling: 699, apart: 708,
  not: 722, quite: 727, rusting: 747, copper2: 758, style: 765,
  copper3: 782, reacts: 790, oxygen: 805, air2: 825, water: 855, gases: 868, rain2: 884,
  layer: 897, layer2: 904, builds: 925, thin2: 932, green2: 940, crust: 949, patina: 970,
  same: 993, turns: 1012, old: 1023, penny2: 1030, dull2: 1037, decades: 1068, harbor2: 1081, lot: 1107, more: 1114, penny3: 1118,
  but: 1132, officials: 1139, charge: 1154, green3: 1166, looked: 1181, damage: 1192,
  so2: 1211, nineteen: 1218, congress: 1248, aside: 1264, sixtytwo: 1276, thousand: 1291, dollars: 1310, fix: 1323, up: 1334,
  part: 1341, plan: 1349, paint: 1366, statue: 1374, liberty2: 1388,
  people: 1403, furious: 1412, newspaper: 1441, called: 1454, sacrilege: 1462,
  paint2: 1486, plan2: 1492, dropped: 1502, green4: 1522, stayed: 1529,
  which: 1548, lucky: 1556, because: 1570, crust2: 1581, damage2: 1596, all: 1608,
  armour: 1627, patina2: 1646, seals: 1654, copper4: 1668, underneath: 1678, wind: 1703, rain3: 1718, barely: 1730, reach: 1739,
  colour: 1756, everyone: 1767, cover: 1787, thing: 1808, keeping: 1816, safe: 1827,
  lady3: 1845, liberty3: 1850, never: 1858, lost: 1866, shine2: 1877, grew: 1901, raincoat: 1907,
};

// ---------------- places ----------------
/** the top of the pedestal (the statue's feet), the island plaza in front of it, the harbour edge */
export const PED_Y = D0 + 15;
export const PLAZA_Z = 26, SHORE_Z = 44;
/** the statue's face and torch, world space */
export const FACE: V3 = [0, PED_Y + 14.15, 0.6];
export const TORCH: V3 = [-1.95, PED_Y + 21.0, 0.45];
/** Bartholdi's workshop in Paris, the committee room in Washington (one room plan each, sets.ts buildRoom) */
export const SHOP: V3 = [-900, D0, -700];
export const HALL: V3 = [900, D0, -700];
export const ROOM_H = 3.8;
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];
/** the excursion steamboat of shots 5 and 20 (its deck centre) */
export const BOAT: V3 = [9, D0, 66];

// ---------------- the statue's colour ----------------
/** pat: 0 = new copper, .2 dull, .35 dark brown, .5 first green streaks, .75 streaked, 1 all green.
 *  veil: the French-flag cloth over her face, 1 = on, 0 = fallen away. gleam: sparkle strength. */
export type Poses = { pat: number; veil: number; gleam: number; rain: number };
export const posesAt = (id: number, f: number): Poses => {
  switch (id) {
    case 1: return { pat: 0, veil: 0, gleam: 1, rain: 0 };
    case 2: return { pat: 0, veil: 1 - smooth((f - W.unveiled + 2) / 16), gleam: 1, rain: 0 };
    case 5: return { pat: 0, veil: 0, gleam: 1, rain: 0 };
    case 6: return { pat: 0.08 * smooth((f - W.salty) / 60), veil: 0, gleam: 0, rain: 0 };
    case 7: {
      // the time-lapse: dull on "dull", dark brown on "brown", green streaks creeping down from "streaks" to "robes"
      const a = 0.08 + 0.14 * smooth((f - W.dull + 10) / 14), b = 0.15 * smooth((f - W.dark + 4) / 14), c = 0.4 * smooth((f - W.streaks + 2) / 50);
      return { pat: a + b + c, veil: 0, gleam: 0, rain: 0 };
    }
    case 8: return { pat: 0.75, veil: 0, gleam: 0, rain: 0 };
    case 13: case 15: case 16: case 17: return { pat: 0.85, veil: 0, gleam: 0, rain: 0 };
    case 18: return { pat: 1, veil: 0, gleam: 0, rain: 1 };
    case 20: case 21: return { pat: 1, veil: 0, gleam: 0, rain: 0 };
    default: return { pat: 0, veil: 0, gleam: 0, rain: 0 };
  }
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "unveil" | "shop" | "pennycard" | "opening" | "weather" | "timelapse" | "worried" | "rustcard"
  | "reactcard" | "layercard" | "agecard" | "officials" | "congress" | "painters" | "furious" | "dropped" | "storm" | "armourcard"
  | "safe" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; grey?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 64, light: "day", crowd: "hook", sunAz: 140, sunEl: 42 },
  { id: 2, a: 64, b: 172, light: "day", crowd: "unveil", sunAz: 130 },
  { id: 3, a: 172, b: 271, light: "day", crowd: "shop", pool: 0.3 },
  { id: 4, a: 271, b: 352, light: "day", crowd: "pennycard" },
  { id: 5, a: 352, b: 426, light: "day", crowd: "opening", sunAz: 140 },
  { id: 6, a: 426, b: 529, light: "day", crowd: "weather", grey: true },
  { id: 7, a: 529, b: 652, light: "day", crowd: "timelapse", sunAz: 165, sunEl: 35 },
  { id: 8, a: 652, b: 722, light: "day", crowd: "worried", sunAz: 140 },
  { id: 9, a: 722, b: 782, light: "day", crowd: "rustcard" },
  { id: 10, a: 782, b: 897, light: "day", crowd: "reactcard" },
  { id: 11, a: 897, b: 988, light: "day", crowd: "layercard" },
  { id: 12, a: 988, b: 1132, light: "day", crowd: "agecard" },
  { id: 13, a: 1132, b: 1211, light: "day", crowd: "officials", sunAz: 150 },
  { id: 14, a: 1211, b: 1341, light: "day", crowd: "congress", pool: 0.3 },
  { id: 15, a: 1341, b: 1403, light: "day", crowd: "painters", sunAz: 140 },
  { id: 16, a: 1403, b: 1484, light: "day", crowd: "furious", sunAz: 150 },
  { id: 17, a: 1484, b: 1548, light: "day", crowd: "dropped", sunAz: 140 },
  { id: 18, a: 1548, b: 1622, light: "day", crowd: "storm", grey: true },
  { id: 19, a: 1622, b: 1755, light: "day", crowd: "armourcard" },
  { id: 20, a: 1755, b: 1845, light: "golden", crowd: "safe" },
  { id: 21, a: 1845, b: 1975, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 12, 4: 10, 5: 12, 6: 14, 7: 10, 9: 10, 10: 8, 11: 8, 12: 8, 13: 12, 14: 12, 15: 12, 18: 12, 19: 10, 20: 16 };
export const FLASH_AT = 64;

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
/** a slow crane between two positions */
const crane = (f0: number, p0: V3, p1: V3, look0: V3, look1: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur), L = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  return { pos: L(p0, p1), look: L(look0, look1), fov, roll };
};
/** a crane that is already moving at frame 0 of its shot (the hook: never a static first frame) */
const lift = (f0: number, f1: number, p0: V3, p1: V3, look0: V3, look1: V3, fov: number, roll = 0) => (f: number) => {
  const u = clamp01((f - f0) / (f1 - f0)), k = u * (2 - u) * 0.85 + 0.15 * u; // starts at speed, eases out
  const L = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  return { pos: L(p0, p1), look: L(look0, look1), fov, roll };
};
const R = (o: V3) => (d: V3): V3 => add3(o, d);
const Sh = R(SHOP), Hl = R(HALL);
const CAMS: Record<number, Key[]> = {
  // 1 the hook: low among the dazzled crowd on the plaza, already rising toward her gleaming copper face
  1: [{ f: 0, s: lift(0, 80, [3.2, 1.5, 37], [2.6, 3.4, 33], [0.2, 13, 0], [0, 25, 0], 50, 0.04) }],
  // 2 opening day from the water: the veiled face, the flag drops on "unveiled", the harbour full of boats
  2: [{ f: 60, cut: true, s: crane(60, [-24, 6, 84], [-18, 8, 72], [0, 21, 0], [0, 25, 0], 44, 110, -0.02) }],
  // 3 Bartholdi's workshop in Paris: hammering a copper sheet, a giant copper hand behind him
  3: [{ f: 166, s: cam(166, Sh([0.7, 1.5, 2.6]), Sh([-0.6, 1.1, -1.6]), 48, 0.03, 0.002, 0.005) },
    { f: W.skin - 4, cut: true, s: cam(W.skin - 4, Sh([-1.9, 1.35, 0.9]), Sh([-0.6, 1.15, -1.7]), 44, -0.03, 0.002, 0.004) }],
  4: [{ f: 266, s: SC(266) }],
  // 5 opening day: from the excursion boat, cheering passengers in front, the statue gleaming beyond
  5: [{ f: 346, s: cam(346, [BOAT[0] + 3, D0 + 3.4, BOAT[2] + 9], [1, 14, 0], 44, -0.03, 0.00016, 0.0006) }],
  // 6 the weather moves in: a grey wide from the water, smoke over the city behind her, then rain
  6: [{ f: 420, s: crane(420, [42, 5, 92], [36, 9, 84], [0, 16, 0], [0, 19, 0], 46, 100, 0.03) }],
  // 7 the time-lapse: close on her face and shoulder while the colour turns
  7: [{ f: 525, s: cam(525, [7.5, PED_Y + 12.6, 13.5], [0.2, PED_Y + 12.2, 0], 44, 0.04, 0.0016, 0.004) },
    { f: W.streaks - 4, cut: true, s: cam(W.streaks - 4, [6.8, PED_Y + 8.0, 12], [0.6, PED_Y + 9.5, 0], 44, -0.04, 0.002, 0.004) }],
  // 8 two worried New Yorkers on the plaza, the streaked statue towering behind
  8: [{ f: 648, cut: true, s: cam(648, [2.4, 0.7, 37.5], [0, 17, 0], 52, 0.03, 0.0003, 0.0008) }],
  9: [{ f: 717, s: SC(717) }], 10: [{ f: 778, s: SC(778) }], 11: [{ f: 893, s: SC(893) }], 12: [{ f: 984, s: SC(984) }],
  // 13 the officials glare up at her
  13: [{ f: 1126, s: cam(1126, [-3.2, 0.7, 37], [0, 17, 0], 52, -0.03, 0.0003, 0.0008) }],
  // 14 the committee room: a bag of money on the desk
  14: [{ f: 1205, s: cam(1205, Hl([0.5, 2.1, 2.9]), Hl([0.5, 1.15, -1.3]), 48, 0.03, 0.002, 0.005) },
    { f: W.dollars - 6, cut: true, s: cam(W.dollars - 6, Hl([0.9, 1.5, 1.6]), Hl([0.5, 1.15, -0.6]), 44, -0.03, 0.002, 0.004) }],
  // 15 the painters with their buckets and brushes at the foot of the pedestal
  15: [{ f: 1335, s: cam(1335, [5.4, 0.7, 33], [0.6, 17, 0], 50, 0.03, 0.0003, 0.0008) }],
  // 16 the furious crowd, a newspaper waved in front
  16: [{ f: 1397, s: cam(1397, [0.4, 0.7, 41.5], [0, 17, 0], 48, -0.03, 0.0003, 0.0008) }],
  // 17 the painter drops his bucket and walks away; she stays green
  17: [{ f: 1478, s: cam(1478, [4.2, 0.7, 32.5], [0.4, 17, 0], 50, 0.03, 0.0003, 0.0008) }],
  // 18 a storm on her face: rain running off the green
  18: [{ f: 1542, s: cam(1542, [5.4, FACE[1] + 0.8, 9.5], [0.2, FACE[1] - 0.4, 0], 42, 0.04, 0.0016, 0.004) }],
  19: [{ f: 1617, s: SC(1617) }],
  // 20 golden: the steamboat passes in front of her; the official and the painter look up, sheepish
  20: [{ f: 1747, s: cam(1747, [BOAT[0] + 2.5, D0 + 3.2, BOAT[2] + 9.5], [0, 14, 0], 46, -0.03, 0.00016, 0.0006) }],
  // 21 golden close-up of her face, easing back; a little rain catches the light
  21: [{ f: 1839, cut: true, s: cam(1839, [4.4, FACE[1] + 0.2, 11.5], [0.4, FACE[1] - 0.6, 0], 40, 0.03, 0.0014, 0.003) },
    { f: W.grew - 2, dur: 50, s: crane(W.grew - 2, [4.4, FACE[1] + 0.2, 11.0], [7, FACE[1] - 2, 20], [0.4, FACE[1] - 0.6, 0], [0.4, FACE[1] - 2.5, 0], 40, 60, -0.02) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.brown), 0.25], [T(W.unveiled), 0.3], [T(W.copper), 0.25], [T(W.together), 0.25], [T(W.coin), 0.25],
  [T(W.rain), 0.25], [T(W.dull), 0.2], [T(W.robes), 0.2], [T(W.apart), 0.3], [T(W.style), 0.25], [T(W.patina), 0.3], [T(W.penny3), 0.25],
  [T(W.damage), 0.3], [T(W.dollars), 0.3], [T(W.paint), 0.35], [T(W.sacrilege), 0.35], [T(W.dropped), 0.35], [T(W.armour), 0.35],
  [T(W.safe), 0.2], [T(W.raincoat), 0.3]];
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
  { f: 0, cInf: 3, focus: () => [2.7, 1.6, 30.2] }, { f: 60, cInf: 1 }, { f: 166, cInf: 8 }, { f: W.skin - 4, cInf: 10 },
  { f: 266, cInf: 10 }, { f: 346, cInf: 3, focus: () => [BOAT[0] + 2, 2.4, BOAT[2] + 3] }, { f: 420, cInf: 1 }, { f: 525, cInf: 4 },
  { f: 648, cInf: 3, focus: () => [2.1, 1.6, 33] }, { f: 717, cInf: 10 }, { f: 1126, cInf: 3, focus: () => [-2.8, 1.6, 32.5] },
  { f: 1205, cInf: 8 }, { f: W.dollars - 6, cInf: 10 }, { f: 1335, cInf: 3, focus: () => [4.6, 1.6, 28] }, { f: 1397, cInf: 3, focus: () => [0.4, 1.6, 36] }, { f: 1478, cInf: 3, focus: () => [3.6, 1.6, 28] },
  { f: 1542, cInf: 5 }, { f: 1617, cInf: 10 }, { f: 1747, cInf: 3, focus: () => [BOAT[0] + 1, 2.4, BOAT[2] + 3] }, { f: 1839, cInf: 5 },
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
  { a: 0, b: 64, kit: "lamp", pos: [5.6, D0, 31.5], s: 1 },
  { a: 652, b: 722, kit: "bench", pos: [-2.6, D0, 32.5], s: 1, yaw: 0.3 },
  { a: 1132, b: 1211, kit: "lamp", pos: [-5.2, D0, 31], s: 1 },
  { a: 1341, b: 1403, kit: "buckets", pos: [3.2, D0, 26.5], s: 1 },
  { a: 1403, b: 1484, kit: "flags", pos: [-3.8, D0, 36.5], s: 1 },
  { a: 1484, b: 1548, kit: "ladder", pos: [-1.6, D0, 18.6], s: 1, yaw: 0.2 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 2: [80, 900], 5: [80, 900], 6: [40, 520], 18: [20, 300], 20: [80, 900] };
void add3; void smooth; void easeOut; void TORCH;
