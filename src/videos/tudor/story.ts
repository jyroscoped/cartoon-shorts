// Timeline of "The Man Who Sold Winter" (1806-1833: Frederic Tudor of Boston ships pond ice to the tropics, loses
// money, lands in debtors' prison, learns to pack the ice in sawdust and becomes the Ice King of Calcutta): shots timed
// to the voice words (voice/tudor/words.json, frames = s x 30), the ship, its ice, the wharf stacks, the fruit crates
// and the sawdust in the hold posed per frame, and the camera grammar of the earlier shorts: smootherstep glides, every
// hold creeps in, big reframes are cuts.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 1975;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/tudor/words.json) ----------------
export const W = {
  who: 0, sell: 13, frozen: 22, pond: 34, water: 44, people: 54, tropics: 68,
  y1806: 91, boston: 116, young: 143, frederic: 149, tudor: 159, plan: 172,
  every: 187, winter: 191, ponds: 204, freeze: 214, solid: 221, every2: 242, summer: 248, caribbean: 259, bakes: 272,
  so: 289, fills: 294, ship: 302, called: 311, favorite: 319, pondice: 334, ice: 343, sends: 364, martinique: 374,
  apaper: 398, bostonp: 400, reports: 419, words: 438, no: 456, joke: 462,
  three: 478, weeks: 483, sea: 491, much: 507, cargo: 514, turns: 526, water2: 540,
  tudor2: 556, loses: 563, four: 574, half: 584, dollars: 601,
  keeps: 620, trying: 626, loses2: 646, somuch: 652, that: 664, lands: 674, debtors: 686, prison: 694,
  in1815: 709, sails: 743, havana: 754, sheriffs: 770, chasing: 782, wharf: 800,
  next: 816, ships: 823, fruit: 830, packed: 837, iceh: 848, hay: 859, nearly: 876, rots: 893,
  luckily: 910, tudor3: 921, never: 932, give: 949, up: 953,
  unluckily: 961, ice3: 985, never2: 992, stay: 1012, frozen2: 1016,
  you: 1031, see: 1033, ice4: 1040, make: 1054, cold: 1059, heat: 1081, creeps: 1086, warm: 1103, air: 1111,
  think: 1124, fluffy: 1131, sweater: 1141, doesnt: 1160, heat2: 1171,
  traps: 1185, still: 1193, air2: 1199, still2: 1220, terrible: 1235, through: 1258,
  so2: 1271, stacks: 1282, blocks: 1293, tight: 1302, bricks: 1318, buries: 1340, sawdust: 1360, sawmills: 1377,
  every3: 1392, crumb: 1396, holds: 1405, pockets: 1420, air3: 1441, sweater2: 1458, ice5: 1474,
  in1833: 1489, tuscany: 1522, sails2: 1533, calcutta: 1544, four2: 1570, months: 1576, sixteen: 1587, miles: 1606,
  she: 1625, leaves: 1628, hundred: 1642, tons: 1663, ice6: 1674, arrives: 1696, about: 1712, hundred2: 1718,
  calcutta2: 1735, best: 1757, market: 1765, fool: 1789, boston2: 1799, becomes: 1812, iceking: 1824, king: 1831,
  remember: 1844, newspaper: 1857,
  turns2: 1879, right: 1895, it2: 1909, no2: 1915, joke2: 1919,
};

// ---------------- places ----------------
/** harbour water level (a deep harbour: the quay wall runs down past it) */
export const WY = D0 - 1.3;
/** the three wharves share one layout: quay land z > 0, a plank pier x in [-PW, PW] out to z = -PL, ship to its right */
export const BOS: V3 = [0, 0, 0], TROP: V3 = [400, 0, 0], CAL: V3 = [800, 0, 0];
export const PW = 2.5, PL = 18;
/** the moored ship: hull centre (relative to its wharf) and its scale; bow toward -z */
export const MOOR: V3 = [5.2, WY, -9], SHIP_K = 1.4, DECKY = WY + 1.5 * SHIP_K;
export const SEA: V3 = [0, 0, -420];
export const POND: V3 = [-600, 0, 600];
export const HOLD: V3 = [-1300, D0, 340], PRISON: V3 = [-900, D0, 0];
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];
/** where the ice stack and the lone block stand on the pier (relative to the wharf) */
export const STACK: V3 = [-1.0, D0, -9.5], LONE: V3 = [-1.3, D0, -4.2], CRATES: V3 = [0.9, D0, -6.5];

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "boston" | "pond" | "tropic" | "loading" | "paper" | "laugh" | "voyage" | "loss" | "prison" | "chase"
  | "fruit" | "luckily" | "melt" | "heat" | "sweater" | "hold" | "crumbs" | "tuscany" | "map" | "tons" | "calcutta" | "paper2" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 86, light: "day", crowd: "hook" },
  { id: 2, a: 86, b: 185, light: "day", crowd: "boston" },
  { id: 3, a: 185, b: 240, light: "day", crowd: "pond" },
  { id: 4, a: 240, b: 289, light: "day", crowd: "tropic" },
  { id: 5, a: 289, b: 398, light: "day", crowd: "loading" },
  { id: 6, a: 398, b: 452, light: "day", crowd: "paper" },
  { id: 7, a: 452, b: 478, light: "day", crowd: "laugh" },
  { id: 8, a: 478, b: 556, light: "day", crowd: "voyage" },
  { id: 9, a: 556, b: 662, light: "day", crowd: "loss" },
  { id: 10, a: 662, b: 709, light: "lamp", crowd: "prison" },
  { id: 11, a: 709, b: 814, light: "golden", crowd: "chase" },
  { id: 12, a: 814, b: 908, light: "golden", crowd: "fruit" },
  { id: 13, a: 908, b: 959, light: "day", crowd: "luckily" },
  { id: 14, a: 959, b: 1029, light: "day", crowd: "melt" },
  { id: 15, a: 1029, b: 1122, light: "day", crowd: "heat" },
  { id: 16, a: 1122, b: 1269, light: "day", crowd: "sweater" },
  { id: 17, a: 1269, b: 1390, light: "lamp", crowd: "hold" },
  { id: 18, a: 1390, b: 1487, light: "day", crowd: "crumbs" },
  { id: 19, a: 1487, b: 1568, light: "golden", crowd: "tuscany" },
  { id: 20, a: 1568, b: 1623, light: "day", crowd: "map" },
  { id: 21, a: 1623, b: 1692, light: "day", crowd: "tons" },
  { id: 22, a: 1692, b: 1842, light: "golden", crowd: "calcutta" },
  { id: 23, a: 1842, b: 1877, light: "day", crowd: "paper2" },
  { id: 24, a: 1877, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 10, 4: 8, 8: 8, 10: 8, 11: 10, 12: 10, 13: 8, 15: 8, 17: 10, 18: 8, 19: 10, 20: 8, 21: 8, 22: 10, 24: 8 };
export const FLASH_AT = 86;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the posed props ----------------
/** which wharf a shot plays on */
export const wharfOf = (id: number): V3 | null =>
  [1, 4, 9, 12].includes(id) ? TROP : [2, 5, 7, 11, 13, 14, 21].includes(id) ? BOS : [22, 24].includes(id) ? CAL : null;
/** the ship: world position of its waterline centre, heading (0 = bow toward -z), visible */
export const shipAt = (id: number, f: number): { pos: V3; yaw: number; on: boolean; sail: number } => {
  const s = SHOTS[id - 1], t = (f - s.a) / FPS, wh = wharfOf(id);
  if (id === 5) { const u = smooth((f - (W.sends - 6)) / 70); return { pos: add3(BOS, [MOOR[0] + 3 * u, WY, MOOR[2] - 26 * u * u]), yaw: -0.15 * u, on: true, sail: u }; }
  if (id === 8) return { pos: add3(SEA, [0, WY, -2.6 * t]), yaw: 0, on: true, sail: 1 };
  if (id === 19) return { pos: add3(SEA, [40, WY, -40 - 3.2 * t]), yaw: 0, on: true, sail: 1 };
  if (id === 11) return { pos: add3(BOS, MOOR), yaw: 0, on: true, sail: 0.4 };
  if (wh && id !== 13) return { pos: add3(wh, MOOR), yaw: 0, on: true, sail: 0 };
  return { pos: [0, -200, 0], yaw: 0, on: false, sail: 0 };
};
/** the ice on deck melting away on the voyage: 0 whole .. 1 mostly water */
export const deckMelt = (id: number, f: number): number => {
  if (id === 8) return 0.15 + 0.75 * smooth((f - (W.cargo - 4)) / 34);
  if (id === 5 || id === 21) return 0;
  if (id === 19) return 0.12;
  if (id === 22 || id === 24) return 0.4;
  return id === 1 || id === 9 ? 0.9 : 0.5;
};
/** blocks in the pier stack (rows of 4); the stack's melt */
export const stackAt = (id: number, f: number): { n: number; melt: number } => {
  if (id === 5) return { n: Math.round(4 + 8 * smooth((f - W.fills) / 50)), melt: 0 };
  if (id === 21) return { n: Math.round(12 + 24 * smooth((f - (W.hundred - 6)) / 30)), melt: 0 };
  if (id === 22) return { n: f >= W.arrives - 3 && f < W.calcutta2 - 3 ? 20 : 12, melt: 0.05 };
  if (id === 24) return { n: 12, melt: 0.05 };
  if (id === 2 || id === 7) return { n: 8, melt: 0 };
  return { n: 0, melt: 0 };
};
/** the lone block on the crate: its melt (0 whole .. 1 a puddle) */
export const loneMelt = (id: number, f: number): number => {
  if (id === 1) return 0.05 + 0.5 * smooth((f - (W.water - 4)) / 36);
  if (id === 9) return 0.97;
  if (id === 14) return 0.05 + 0.93 * smooth((f - (W.never2 - 6)) / 34);
  return -1; // hidden
};
/** the fruit going bad: 0 fresh .. 1 rotten */
export const rotAt = (id: number, f: number) => (id === 12 ? smooth((f - (W.nearly - 3)) / 20) : -1);
/** the hold: blocks stacked (0..1 of the stack built), sawdust (0 none .. 1 buried) */
export const holdAt = (id: number, f: number) => id === 17
  ? { built: 0.55 + 0.45 * smooth((f - (W.stacks - 3)) / 40), dust: 0.12 + 0.88 * smooth((f - (W.buries - 3)) / 44) }
  : { built: 0, dust: 0 };
/** the pond: blocks sawn and lifted out (0..1) */
export const pondAt = (id: number, f: number) => (id === 3 ? smooth((f - (W.freeze - 6)) / 28) : 0);

export type PropPose = { t: number; id: number; f: number };
export const propPose = (id: number, f: number): PropPose => ({ t: f / FPS, id, f });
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
const Bo = (d: V3): V3 => add3(BOS, d), Tr = (d: V3): V3 => add3(TROP, d), Ca = (d: V3): V3 => add3(CAL, d);
const Po = (d: V3): V3 => add3(POND, d), Ho = (d: V3): V3 => add3(HOLD, d), Pr = (d: V3): V3 => add3(PRISON, d);
/** a camera riding with the sailing ship (offset from its waterline centre) */
const onShip = (id: number, f0: number, d: V3, l: V3, fov: number, roll = 0) => (f: number) => {
  const p = shipAt(id, f).pos;
  return dolly(add3(p, d), add3(p, l), pushK(f, f0, 0.0024, 0.004), { fov, roll });
};

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: Tudor holds a block of ice up to the puzzled tropics; the block dripping in the sun
  1: [{ f: 0, s: cam(0, Tr([-3.6, 1.55, -0.6]), Tr([0.4, 1.55, -5.4]), 42, 0.04) }, { f: W.water - 3, cut: true, s: cam(W.water - 3, Tr([-3.2, 1.25, -2.0]), Tr([-1.25, 0.95, -4.25]), 38, -0.05, 0.003, 0.007) }],
  // 2 1806 Boston: the harbour wide; Tudor on the pier with his plan
  2: [{ f: 80, s: cam(80, Bo([-14, 7.5, 9]), Bo([2, 1.2, -9]), 50, -0.03, 0.0022, 0.004) }, { f: W.young - 3, cut: true, s: cam(W.young - 3, Bo([-2.8, 1.75, -1.6]), Bo([0.6, 1.6, -6.3]), 40, 0.04, 0.0028, 0.006) }],
  // 3 every winter: the frozen pond, men sawing it into blocks
  3: [{ f: 180, s: cam(180, Po([-12, 5.5, 14]), Po([0, 0.6, 0]), 48, 0.03, 0.0024, 0.004) }, { f: W.freeze - 3, cut: true, s: cam(W.freeze - 3, Po([-5.2, 1.6, 5.4]), Po([-1.2, 0.7, 1.0]), 42, -0.05) }],
  // 4 every summer: the tropic wharf baking
  4: [{ f: 236, s: cam(236, Tr([-9, 3.4, 9]), Tr([0.5, 1.6, -3]), 48, -0.03) }, { f: W.bakes - 3, cut: true, s: cam(W.bakes - 3, Tr([-2.6, 1.5, 3.0]), Tr([0.6, 1.5, -0.6]), 40, 0.05, 0.003, 0.007) }],
  // 5 loading the Favorite; its name; it sails
  5: [{ f: 284, s: cam(284, Bo([-4.6, 2.2, -2.5]), Bo([1.4, 1.2, -9.5]), 44, 0.03) }, { f: W.favorite - 3, cut: true, s: cam(W.favorite - 3, Bo([0.5, 1.35, -2.4]), Bo([3.4, 0.85, -5.9]), 40, -0.05, 0.003, 0.006) }, { f: W.sends - 3, cut: true, s: cam(W.sends - 3, Bo([-8, 4.2, 6]), Bo([5, 2.2, -18]), 46, 0.03, 0.002, 0.004) }],
  6: [{ f: 394, s: SC(394) }],
  // 7 Boston laughs
  7: [{ f: 448, s: cam(448, Bo([-2.4, 1.7, 5.4]), Bo([0.5, 1.45, 9.4]), 40, -0.04, 0.003, 0.007) }],
  // 8 three weeks at sea; then on deck, the ice running to water
  8: [{ f: 474, s: onShip(8, 474, [-15, 5.5, -10], [0, 3.6, -1], 46, 0.04) }, { f: W.much - 3, cut: true, s: onShip(8, W.much - 3, [-3.4, 3.4, 0.8], [0.2, 1.9, -1.2], 42, -0.05) }],
  // 9 Tudor and a puddle; four and a half thousand dollars; he keeps trying
  9: [{ f: 552, s: cam(552, Tr([-3.1, 1.5, -1.3]), Tr([-0.6, 1.2, -4.8]), 40, 0.04) }, { f: W.keeps - 3, cut: true, s: cam(W.keeps - 3, Tr([-6.4, 2.4, 2.2]), Tr([0.6, 1.3, -6.0]), 44, -0.03) }],
  // 10 debtors' prison
  10: [{ f: 658, s: cam(658, Pr([1.9, 1.6, 3.6]), Pr([-0.4, 1.25, -1.4]), 44, -0.04, 0.003, 0.006) }],
  // 11 1815: sailing for Havana, sheriffs on his heels down the wharf
  11: [{ f: 705, s: cam(705, Bo([-6.5, 2.4, 1.0]), Bo([1.5, 1.4, -10]), 46, 0.03) }, { f: W.sheriffs - 3, cut: true, s: (f) => { const z = chaseZ(f); return dolly(Bo([-5.8, 1.7, z + 0.8]), Bo([0.5, 1.3, z + 0.4]), pushK(f, W.sheriffs - 3, 0.002, 0.004), { fov: 48, roll: -0.11 }); } }],
  // 12 fruit in ice and hay; it rots
  12: [{ f: 810, s: cam(810, Tr([-2.6, 1.9, -3.4]), Tr([0.8, 0.9, -6.6]), 42, 0.04) }, { f: W.nearly - 3, cut: true, s: cam(W.nearly - 3, Tr([-0.4, 1.35, -4.6]), Tr([0.9, 0.55, -6.5]), 40, -0.05, 0.003, 0.007) }],
  // 13 luckily, he never gives up
  13: [{ f: 904, s: cam(904, Bo([-2.0, 1.55, -2.6]), Bo([0.3, 1.65, -6.0]), 38, 0.04, 0.003, 0.007) }],
  // 14 unluckily, the ice never learns: the block slumps into a puddle
  14: [{ f: 955, s: cam(955, Bo([-3.6, 1.4, -2.0]), Bo([-1.0, 0.95, -4.4]), 40, -0.04) }, { f: W.stay - 3, cut: true, s: cam(W.stay - 3, Bo([-2.6, 0.85, -3.0]), Bo([-1.3, 0.6, -4.2]), 38, 0.05, 0.003, 0.007) }],
  15: [{ f: 1025, s: SC(1025) }],
  16: [{ f: 1118, s: SC(1118) }],
  // 17 the hold: blocks stacked tight like bricks, buried in sawdust
  17: [{ f: 1265, s: cam(1265, Ho([2.6, 2.0, 4.0]), Ho([0.0, 1.0, -1.0]), 50, -0.03) }, { f: W.buries - 3, cut: true, s: cam(W.buries - 3, Ho([2.4, 1.7, 3.4]), Ho([0.2, 0.9, -0.8]), 48, 0.05, 0.003, 0.007) }],
  18: [{ f: 1386, s: SC(1386) }],
  // 19 1833: the Tuscany under full sail for Calcutta
  19: [{ f: 1483, s: onShip(19, 1483, [-17, 3.2, -14], [0, 4.2, 0], 44, -0.03) }, { f: W.calcutta - 3, cut: true, s: onShip(19, W.calcutta - 3, [16, 6.5, 12], [0, 3.6, -3], 48, 0.04) }],
  20: [{ f: 1564, s: SC(1564) }],
  // 21 loading a hundred and eighty tons in Boston
  21: [{ f: 1619, s: cam(1619, Bo([-6.4, 3.4, -1.0]), Bo([0.6, 1.0, -9.6]), 46, 0.03) }],
  // 22 Calcutta: about a hundred tons arrive; the market; the fool of Boston becomes the Ice King
  22: [{ f: 1688, s: cam(1688, Ca([-8.5, 3.8, 3.0]), Ca([1.0, 1.0, -8.0]), 48, -0.03) }, { f: W.calcutta2 - 3, cut: true, s: cam(W.calcutta2 - 3, Ca([-5.6, 2.2, 6.6]), Ca([0.4, 1.4, 1.2]), 44, 0.04) },
    { f: W.fool - 3, cut: true, s: cam(W.fool - 3, Ca([-2.0, 1.65, -0.4]), Ca([0.4, 1.7, -4.0]), 38, -0.05, 0.003, 0.007) }],
  23: [{ f: 1838, s: SC(1838) }],
  // 24 it was no joke: the Ice King with his ice, the wharf pulling back
  24: [{ f: 1873, s: cam(1873, Ca([-2.2, 1.7, -0.6]), Ca([0.4, 1.7, -4.0]), 40, 0.04, 0.0028, 0.006) }, { f: W.it2 - 3, cut: true, s: (f) => { const u = glide((f - W.it2 + 3) / 60); return dolly(Ca([4 + 1.5 * u, 2.6 + 0.6 * u, 4.5 + 2.5 * u]), Ca([1.6, 1.6, -5]), pushK(f, W.it2 - 3, 0.0012, 0.003), { fov: 46, roll: -0.03 }); } }],
};
/** Tudor running down the pier in shot 11, sheriffs behind (z of Tudor) */
export const chaseZ = (f: number) => -1.0 - 11 * clamp01((f - 709) / 105);

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.water), 0.25], [T(W.plan), 0.2], [T(W.solid), 0.3], [T(W.bakes), 0.25], [T(W.joke), 0.3], [T(W.water2), 0.3], [T(W.dollars), 0.35],
  [T(W.prison), 0.5], [T(W.wharf), 0.35], [T(W.rots), 0.4], [T(W.up), 0.3], [T(W.frozen2), 0.3], [T(W.bricks), 0.25], [T(W.king), 0.45], [T(W.joke2), 0.4]];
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
  { f: 0, cInf: 11 }, { f: W.water - 3, cInf: 14 },
  { f: 80, cInf: 3 }, { f: W.young - 3, cInf: 12 },
  { f: 180, cInf: 4 }, { f: W.freeze - 3, cInf: 10 },
  { f: 236, cInf: 5 }, { f: W.bakes - 3, cInf: 12 },
  { f: 284, cInf: 8 }, { f: W.favorite - 3, cInf: 9 }, { f: W.sends - 3, cInf: 3 },
  { f: 394, cInf: 10 },
  { f: 448, cInf: 12 },
  { f: 474, cInf: 3 }, { f: W.much - 3, cInf: 10 },
  { f: 552, cInf: 12 }, { f: W.keeps - 3, cInf: 6 },
  { f: 658, cInf: 11 },
  { f: 705, cInf: 6 }, { f: W.sheriffs - 3, cInf: 9 },
  { f: 810, cInf: 11 }, { f: W.nearly - 3, cInf: 14 },
  { f: 904, cInf: 14 },
  { f: 955, cInf: 12 }, { f: W.stay - 3, cInf: 15 },
  { f: 1025, cInf: 10 }, { f: 1118, cInf: 10 },
  { f: 1265, cInf: 9 }, { f: W.buries - 3, cInf: 13 },
  { f: 1386, cInf: 10 },
  { f: 1483, cInf: 3 }, { f: W.calcutta - 3, cInf: 3 },
  { f: 1564, cInf: 10 },
  { f: 1619, cInf: 5 },
  { f: 1688, cInf: 4 }, { f: W.calcutta2 - 3, cInf: 8 }, { f: W.fool - 3, cInf: 14 },
  { f: 1838, cInf: 10 },
  { f: 1873, cInf: 14 }, { f: W.it2 - 3, cInf: 4 },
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
  { a: 80, b: W.young - 3, kit: "barrels", pos: Bo([-9.5, D0, 5.6]), s: 0.9, yaw: 0.4 },
  { a: 180, b: W.freeze - 3, kit: "snowpost", pos: Po([-8.4, D0, 9.6]), s: 1.0 },
  { a: 284, b: W.favorite - 3, kit: "crates", pos: Bo([-3.2, D0, -3.8]), s: 0.75, yaw: 0.5 },
  { a: 705, b: W.sheriffs - 3, kit: "barrels", pos: Bo([-4.4, D0, -0.6]), s: 0.8, yaw: 1.1 },
  { a: 1619, b: 1692, kit: "crates", pos: Bo([-4.4, D0, -2.6]), s: 0.75, yaw: 0.3 },
  { a: W.calcutta2 - 3, b: W.fool - 3, kit: "palmpot", pos: Ca([-2.8, D0, 2.0]), s: 0.6 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = {
  2: [30, 260], 3: [30, 240], 4: [30, 260], 5: [30, 260], 8: [40, 380], 19: [40, 380], 21: [30, 260], 22: [60, 520], 24: [60, 520],
};
