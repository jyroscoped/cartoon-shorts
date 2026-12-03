// Timeline of "The Tower That Can't Stand Up Straight": shots timed to the voice words (voice/pisa/words.json, frames =
// s x 30), the state of the bell tower per shot (floors built, lean, banana curve, scaffold, the 1990 barrier, the
// drilling rig and its soil pile, the mattress) and the camera grammar of the Vasa short: smootherstep glides 18-40 f,
// every hold creeps in, big reframes are cuts, impacts are 7-frame kicks. Leans are cartoon-exaggerated.
export const FPS = 30;
export const TOTAL = 2070;
export const D0 = 0.2; // lawn level (m)
export const DUNE = D0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;

// ---------------- key word frames (voice/pisa/words.json) ----------------
export const W = {
  italys: 0, most: 9, famous: 17, tower: 29, started: 39, falling: 50, over: 61, before: 70, was: 80, finished: 85,
  war: 111, saved: 121, y1173: 144, city: 194, pisa: 203, starts: 212, building: 222, gleaming: 236, marble: 249,
  bell: 262, tower2: 268, few: 286, floors: 292, up: 304, starts2: 312, lean: 323, ground: 340, underneath: 351,
  soft: 370, clay: 382, sand: 394, foundation: 422, only: 445, three: 454, metres: 462, deep: 472, then: 483,
  pisa2: 487, goes: 496, war2: 507, builders: 534, down: 546, tools: 554, for: 567, almost: 572, hundred: 584,
  years: 598, while: 615, theyre: 617, gone: 622, soft2: 642, ground2: 652, squeezes: 662, down2: 676, firms: 687,
  up2: 698, when: 706, come: 712, back: 720, towers: 736, still: 747, standing: 753, carry: 775, fix: 799,
  lean2: 809, build: 832, new: 842, floors2: 847, taller: 857, short: 874, side: 883, now: 902, not: 913, just: 919,
  leaning: 925, curved: 948, like: 962, banana: 968, luckily: 988, never: 1004, falls: 1010, down3: 1021,
  unluckily: 1036, never2: 1058, stops: 1064, leaning2: 1076, either: 1085, y1990: 1110, tipping: 1136, far: 1151,
  close: 1160, see: 1180, tower3: 1194, stays: 1204, up3: 1214, long: 1222, weight: 1234, sits: 1243, over2: 1251,
  base: 1259, ever: 1277, stood: 1282, one: 1295, leg: 1301, mattress: 1312, your: 1337, foot: 1340, sinks: 1348,
  tip: 1365, more: 1385, your2: 1393, weight2: 1396, lands: 1404, side2: 1422, more2: 1439, leans: 1447, more3: 1466,
  sinks2: 1475, more4: 1492, leans2: 1501, engineers: 1524, drill: 1540, under: 1549, high: 1556, side3: 1562,
  pull: 1577, soil: 1585, out: 1596, little: 1612, time: 1624, high2: 1640, side4: 1648, settles: 1659, tower4: 1686,
  comes: 1696, back2: 1704, about: 1717, forty: 1723, centimetres: 1732, thats: 1757, how: 1762, leaned: 1769,
  two: 1779, hundred2: 1786, years2: 1795, earlier: 1803, since: 1821, then2: 1827, been: 1837, straightening: 1841,
  itself: 1855, very: 1874, very2: 1884, slowly: 1893, speed: 1920, leaning3: 1942, tower5: 1952, pisa3: 1964,
  will: 1973, stand: 1978, up4: 1988, straight: 1992, about2: 2005, four: 2011, thousand: 2019, years3: 2032,
};

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "hook" | "build" | "card1" | "war" | "card2" | "return" | "taller" | "banana" | "luckily" | "y1990"
  | "card3" | "mattress" | "card4" | "drill" | "settle" | "card5" | "slowly" | "finale";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 138, light: "day", crowd: "hook" },
  { id: 2, a: 138, b: 335, light: "day", crowd: "build" },
  { id: 3, a: 335, b: 480, light: "day", crowd: "card1" },
  { id: 4, a: 480, b: 612, light: "golden", crowd: "war", sunAz: 140, sunEl: 14 },
  { id: 5, a: 612, b: 703, light: "golden", crowd: "card2" },
  { id: 6, a: 703, b: 793, light: "day", crowd: "return" },
  { id: 7, a: 793, b: 895, light: "day", crowd: "taller" },
  { id: 8, a: 895, b: 985, light: "day", crowd: "banana" },
  { id: 9, a: 985, b: 1033, light: "golden", crowd: "luckily", sunAz: 140, sunEl: 14 },
  { id: 10, a: 1033, b: 1176, light: "day", crowd: "y1990" },
  { id: 11, a: 1176, b: 1274, light: "day", crowd: "card3" },
  { id: 12, a: 1274, b: 1434, light: "golden", crowd: "mattress" },
  { id: 13, a: 1434, b: 1516, light: "golden", crowd: "card4" },
  { id: 14, a: 1516, b: 1636, light: "day", crowd: "drill" },
  { id: 15, a: 1636, b: 1754, light: "day", crowd: "settle" },
  { id: 16, a: 1754, b: 1815, light: "day", crowd: "card5" },
  { id: 17, a: 1815, b: 1910, light: "golden", crowd: "slowly", sunAz: 140, sunEl: 14 },
  { id: 18, a: 1910, b: TOTAL, light: "golden", crowd: "finale", sunAz: 140, sunEl: 14 },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 8, 4: 8, 5: 8, 6: 8, 8: 8, 9: 8, 10: 8, 11: 8, 12: 8, 13: 8, 14: 8, 16: 8, 17: 8, 18: 10 };
export const FLASH_AT = 138;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- places ----------------
export const TW: V3 = [0, D0, 0];                             // the bell tower's base centre (it leans toward +x)
export const FLOOR_H = [10.5, 6.4, 6.4, 6.4, 6.4, 6.4, 6.4, 6.0];
export const FLOOR_R = [7.6, 7.6, 7.6, 7.6, 7.6, 7.6, 7.6, 5.0];
export const DUOMO: V3 = [-62, D0, -10];                      // the cathedral (long axis along x)
export const BAPT: V3 = [-150, D0, -8];                       // the baptistery
export const CARD_AT: V3 = [60, D0 + 40, -40];                // the diagrams, up in the sky
export const CARD_CAM: V3 = [CARD_AT[0] + 1.6, CARD_AT[1] - 0.5, CARD_AT[2] + 7.6];
export const MAT_AT: V3 = [18, D0, 26];                       // the mattress on the lawn
export const RIG_AT: V3 = [-15, D0, 3];                       // the drilling rig on the high (-x) side
export const SNAIL_AT: V3 = [11.75, D0, 70.8];                // 3.2 m in front of the shot-17 lens, the tower behind

// ---------------- the tower's story ----------------
export type TowerPose = { floors: number; lean: number; curve: number; scaffold: boolean; barrier: boolean; rig: boolean; pile: number; mattress: boolean };
/** extra tilt back (deg) of each floor built after the war: the "banana" */
const CURVE = [0, 0, 0, 0.8, 1.6, 2.4, 3.2, 4.4];
export const floorTilt = (p: TowerPose, k: number) => ((p.lean - p.curve * CURVE[k]) * Math.PI) / 180;
const LEAN_EARLY = 1.8, LEAN_1990 = 6.6, LEAN_NOW = 5.2;
export const towerPose = (id: number, f: number): TowerPose => {
  const p: TowerPose = { floors: 8, lean: LEAN_NOW, curve: 1, scaffold: false, barrier: false, rig: false, pile: 0, mattress: false };
  switch (id) {
    case 2: Object.assign(p, { floors: 0.35 + 2.65 * smooth((f - 142) / 136), lean: LEAN_EARLY * smooth((f - W.lean + 4) / 20), curve: 0, scaffold: true }); break;
    case 4: case 6: Object.assign(p, { floors: 3, lean: LEAN_EARLY, curve: 0, scaffold: true }); break;
    case 7: Object.assign(p, { floors: 3 + 4 * smooth((f - W.build + 4) / 52), lean: LEAN_EARLY + 1.2 * smooth((f - W.build) / 60), curve: 1, scaffold: true }); break;
    case 8: Object.assign(p, { floors: 7 + smooth((f - 895) / 20), lean: 4.0 }); break;
    case 9: p.lean = 4.0; break;
    case 10: Object.assign(p, { lean: 4.0 + (LEAN_1990 - 4.0) * smooth((f - W.never2) / 70), barrier: f >= W.close - 3 }); break;
    case 14: Object.assign(p, { lean: LEAN_1990, barrier: true, rig: true, pile: 0.25 + 0.75 * smooth((f - W.pull + 4) / 50) }); break;
    case 15: Object.assign(p, { lean: LEAN_1990 + (LEAN_NOW - LEAN_1990) * smooth((f - W.settles + 4) / 50), barrier: true, rig: true, pile: 1 }); break;
    case 12: p.mattress = true; break;
    case 18: if (f >= W.four - 3) p.lean = 0; break;
  }
  return p;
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
const [MX, , MZ] = MAT_AT;
const toMat = (() => { const n = Math.hypot(MX, MZ); return [MX / n, MZ / n]; })();

// 1: hook. Today's tower from the lawn, a tourist "holding it up" in the foreground
const S1a = (f: number) => dolly([16, D0 + 0.7, 72], [4, D0 + 17, 0], pushK(f, 0, 0.0001), { fov: 58 });
// 2: 1173, building; cut on "a few floors up" to a wider frame where it starts to lean
const S2a = (f: number) => dolly([10, D0 + 3.0, 36], [0, D0 + 6, 0], pushK(f, 134, 0.0012), { fov: 48 });
const S2b = (f: number) => dolly([18, D0 + 2.4, 52], [2, D0 + 12, 0], pushK(f, W.few - 2, 0.0018, 0.005, 26), { fov: 46 });
// cards
const SC = (f0: number) => (f: number) => dolly(CARD_CAM, CARD_AT, pushK(f, f0, 0.0016), { fov: 40 });
// 4: war, golden: tools down, soldiers marching off along the path
const S4a = (f: number) => dolly([-6, D0 + 1.3, 46], [2, D0 + 6, 12], pushK(f, 476, 0.0006), { fov: 50 });
// 6: they come back
const S6a = (f: number) => dolly([9, D0 + 1.8, 34], [0, D0 + 8, 0], pushK(f, 699, 0.0018), { fov: 50 });
// 7: taller floors on the short side: the whole tower
const S7a = (f: number) => dolly([20, D0 + 3, 72], [2, D0 + 24, 0], pushK(f, 789, 0.001), { fov: 50 });
// 8: side-on, so the banana reads
const S8a = (f: number) => dolly([0, D0 + 20, 92], [3, D0 + 27, 0], pushK(f, 891, 0.0016), { fov: 44 });
// 9: golden, low corner with the townsfolk
const S9a = (f: number) => dolly([-26, D0 + 1.6, 50], [4, D0 + 26, 0], pushK(f, 981, 0.0016), { fov: 54 });
// 10: it keeps leaning; cut on "1990" to the barrier and the CLOSED board
const S10a = (f: number) => dolly([22, D0 + 2, 62], [3, D0 + 23, 0], pushK(f, 1029, 0.0012), { fov: 50 });
const S10b = (f: number) => dolly([5.4, D0 + 1.7, 25.5], [2.8, D0 + 1.5, 14.2], pushK(f, W.y1990 - 2, 0.0022), { fov: 44 });
// 12: the mattress, the tower behind the kid
const S12a = (f: number) => dolly([MX + 5.4 * toMat[0] + 0.6, D0 + 1.15, MZ + 5.4 * toMat[1]], [MX, D0 + 1.1, MZ], pushK(f, 1270, 0.0022), { fov: 42 });
// 14: the drill on the high side
const S14a = (f: number) => dolly([-31, D0 + 3.0, 29], [-11, D0 + 3.2, 2], pushK(f, 1512, 0.0014), { fov: 52 });
// 15: side-on again: it comes back
const S15a = (f: number) => dolly([-4, D0 + 20, 96], [-2, D0 + 27, 0], pushK(f, 1632, 0.0010), { fov: 46 });
// 17: very, very slowly: a snail at the foot of the tower
const S17a = (f: number) => dolly([12, D0 + 0.35, 74], [4, D0 + 17, 0], pushK(f, 1811, 0.0001), { fov: 58 });
// 18: the hook frame again at sunset; cut on "four thousand years" to the future tower
const S18a = (f: number) => dolly([16, D0 + 0.7, 72], [4, D0 + 17, 0], pushK(f, 1906, 0.0001), { fov: 58 });
const S18b = (f: number): Shot => { const k = 1 / pushK(f, W.four - 3, 0.0012); return { pos: [2 + 14 * k, D0 + 0.7 + 2.5 * (k - 1), 72 * k], look: [2, D0 + 19, 0], fov: 58 }; };

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
  2: [{ f: 134, s: S2a }, { f: W.few - 2, cut: true, s: S2b }],
  3: [{ f: 331, s: SC(331) }],
  4: [{ f: 476, s: S4a }],
  5: [{ f: 608, s: SC(608) }],
  6: [{ f: 699, s: S6a }],
  7: [{ f: 789, s: S7a }],
  8: [{ f: 891, s: S8a }],
  9: [{ f: 981, s: S9a }],
  10: [{ f: 1029, s: S10a }, { f: W.y1990 - 2, cut: true, s: S10b }],
  11: [{ f: 1172, s: SC(1172) }],
  12: [{ f: 1270, s: S12a }],
  13: [{ f: 1430, s: SC(1430) }],
  14: [{ f: 1512, s: S14a }],
  15: [{ f: 1632, s: S15a }],
  16: [{ f: 1750, s: SC(1750) }],
  17: [{ f: 1811, s: S17a }],
  18: [{ f: 1906, s: S18a }, { f: W.four - 3, cut: true, s: S18b }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.war), 0.5], [T(W.down), 0.4], [T(W.banana), 0.4], [T(W.close), 0.5], [T(W.sinks), 0.4], [T(W.four - 3), 0.6]];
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
  { f: 0, cInf: 3, focus: () => [15.0, D0 + 1.2, 66.0] }, // hook: the photo pair sharp, tower soft-ish
  { f: 138, cInf: 4 }, // building
  { f: 335, cInf: 10 }, // card
  { f: 480, cInf: 4, focus: () => [-4, D0 + 1.2, 38] }, // war: the marching column
  { f: 612, cInf: 10 }, // card
  { f: 703, cInf: 5 }, // return
  { f: 793, cInf: 0 }, // taller
  { f: 985, cInf: 4 }, // luckily
  { f: 1033, cInf: 0 }, // 1990 wide
  { f: W.y1990 - 2, cInf: 6, focus: () => [2.8, D0 + 1.5, 14.6] }, // barrier: the CLOSED sign
  { f: 1176, cInf: 10 }, // card
  { f: 1274, cInf: 11 }, // mattress
  { f: 1434, cInf: 10 }, // card
  { f: 1516, cInf: 6 }, // drill
  { f: 1636, cInf: 0 }, // settle
  { f: 1754, cInf: 10 }, // card
  { f: 1815, cInf: 6, focus: () => [SNAIL_AT[0] + 0.5, D0 + 0.3, SNAIL_AT[2]] }, // snail
  { f: 1910, cInf: 3, focus: () => [15.0, D0 + 1.2, 66.0] }, // finale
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
  { a: 699, b: 793, kit: "flower_yellowA", pos: [6.2, D0, 29.5], s: 0.6 },
  { a: 1270, b: 1434, kit: "flower_redA", pos: [MX + 4.4 * toMat[0] - 0.9, D0, MZ + 4.4 * toMat[1]], s: 0.45 },
  { a: 1811, b: 1910, kit: "grass_large", pos: [12.9, D0, 71.2], s: 0.3 },
];
