// Timeline of "Get a Whale of a Deal": shots timed to the voice words (voice/whale/words.json, frames = s x 30), the
// state of the beach per shot (the whale, the dynamite cases, the blast, the burial mound, the new car and its roof)
// and the camera grammar of the Vasa short: smootherstep glides 18-40 f, every hold creeps in, big reframes are cuts,
// impacts are 7-frame kicks.
export const FPS = 30;
export const TOTAL = 2070;
export const D0 = 0.6; // beach sand level (m); sea water at y = 0
export const DUNE = D0 + 3.0; // the dune top: parking lot, picnic table, the park
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;

// ---------------- key word frames (voice/whale/words.json) ----------------
export const W = {
  y1970: 2, oregon: 37, dead: 54, whale: 62, beach: 80, plan: 104, half: 129, ton: 138, dynamite: 148,
  whale2: 170, fourteen: 182, long: 201, weighs: 219, eight: 227, tons: 233, starting: 253, smell: 265,
  oregon2: 284, beaches: 306, highway: 334, department: 344, problem: 382,
  engineer: 406, decides: 421, deal: 437, boulder: 456, road: 476, blow: 499, up: 508,
  idea: 523, blast: 543, pieces: 563, small: 574, scavengers: 596, clean: 616,
  man: 638, watching: 646, army: 671, veteran: 681, explosives: 703, warns: 730, far: 747, much: 760,
  thank: 778, pack: 803, twenty: 813, cases: 820, dynamite2: 835, anyway: 851,
  tv: 869, crew: 882, rolls: 892, camera: 904, crowd: 929, backs: 941, away: 950, beach2: 965,
  boom: 981, then: 991, blubber: 998, raining: 1013, blubber2: 1024,
  luckily: 1041, crowd2: 1055, standing: 1067, way: 1078, back: 1084,
  unluckily: 1099, brand: 1122, car: 1137, quarter: 1156, mile: 1169, away2: 1178,
  see: 1194, explosion: 1204, disappear: 1243, throws: 1270, fast: 1285,
  ever: 1304, stomped: 1309, ketchup: 1323, packet: 1335, ketchup2: 1357, vanish: 1376, goes: 1399, everywhere: 1406, mostly: 1420, you: 1441,
  half2: 1451, dynamite3: 1468, eight2: 1490, whale3: 1505, very: 1526, big: 1534, stomp: 1541,
  smoke: 1560, clears: 1569, most: 1582, still: 1604, beach3: 1618, bury: 1640,
  car2: 1664, roof: 1689, flattened: 1700, giant: 1716, chunk: 1728, blubber3: 1738,
  warning: 1760, mans: 1770, car3: 1780, bought: 1805, sale: 1818, get: 1838, whale4: 1845, deal2: 1857,
  fifty: 1873, years: 1881, later: 1889, town: 1908, vote: 1925, name: 1936, park: 1948,
  officially: 1969, called: 1978, exploding: 1993, whale5: 2009, memorial: 2016, park2: 2030,
};

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "hook" | "size" | "highway" | "engineer" | "card1" | "veteran" | "pack" | "crew" | "boom" | "luckily"
  | "car" | "card2" | "ketchup" | "card3" | "clears" | "flatten" | "owner" | "vote" | "park";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 165, light: "day", crowd: "hook" },
  { id: 2, a: 165, b: 280, light: "day", crowd: "size" },
  { id: 3, a: 280, b: 400, light: "day", crowd: "highway" },
  { id: 4, a: 400, b: 518, light: "day", crowd: "engineer" },
  { id: 5, a: 518, b: 630, light: "day", crowd: "card1" },
  { id: 6, a: 630, b: 774, light: "day", crowd: "veteran" },
  { id: 7, a: 774, b: 866, light: "day", crowd: "pack" },
  { id: 8, a: 866, b: 979, light: "day", crowd: "crew" },
  { id: 9, a: 979, b: 1039, light: "day", crowd: "boom" },
  { id: 10, a: 1039, b: 1097, light: "day", crowd: "luckily" },
  { id: 11, a: 1097, b: 1190, light: "day", crowd: "car" },
  { id: 12, a: 1190, b: 1300, light: "golden", crowd: "card2" },
  { id: 13, a: 1300, b: 1449, light: "golden", crowd: "ketchup" },
  { id: 14, a: 1449, b: 1553, light: "golden", crowd: "card3" },
  { id: 15, a: 1553, b: 1655, light: "day", crowd: "clears" },
  { id: 16, a: 1655, b: 1753, light: "day", crowd: "flatten" },
  { id: 17, a: 1753, b: 1871, light: "day", crowd: "owner" },
  { id: 18, a: 1871, b: 1964, light: "golden", crowd: "vote" },
  { id: 19, a: 1964, b: TOTAL, light: "golden", crowd: "park" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 8, 5: 8, 6: 8, 11: 8, 12: 8, 13: 6, 14: 6, 15: 8, 16: 8, 18: 10, 19: 8 };
export const FLASH_AT = 165;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- places ----------------
export const WH: V3 = [0, D0, 12];                          // the whale's middle (body along x, head at -x)
export const WH_LEN = 14, WH_R = 1.65;
export const CRATES = { x: -4.6, z: 15.4 };                  // the dynamite cases, stacked on the land side of the head
export const TRUCK: V3 = [12.6, D0, 41.0];                   // the highway department's yellow truck
export const SIGN_AT: V3 = [19.6, D0, 43.4];                 // "STATE HIGHWAY DIVISION" board
export const CARD_AT: V3 = [-30, D0 + 5.5, -6];              // the diagrams, over the sea
export const CAR: V3 = [-60, DUNE, 150];                      // the brand-new car in the dune parking lot (faces +x)
export const CAR_YAW = 0.35;
export const KID_AT: V3 = [-34, DUNE, 132];                  // the ketchup kid on the boardwalk
export const PACKET: V3 = [KID_AT[0] + 0.1, DUNE + 0.135, KID_AT[2] + 0.2];
export const PARK: V3 = [40, DUNE, 128];                      // Exploding Whale Memorial Park, on the dune edge
/** the cases in the stack: 20 of them, 5 x 2 x 2 */
export const crateSlot = (i: number): V3 => [CRATES.x + (i % 5) * 0.62 - 1.24, D0 + 0.21 + Math.floor(i / 10) * 0.42, CRATES.z + (Math.floor(i / 5) % 2) * 0.48];

// ---------------- the beach's story ----------------
export type BeachPose = { crates: number; whale: boolean; scorch: number; mound: number; roof: number; carShine: number };
/** the stack fills case by case while "pack in twenty cases" is said (shot 7) */
const packed = (f: number) => Math.round(20 * smooth((f - (W.pack - 4)) / (W.anyway - W.pack - 4)));
export const beachPose = (id: number, f: number): BeachPose => {
  const p: BeachPose = { crates: 0, whale: true, scorch: 0, mound: 0, roof: 0, carShine: 0 };
  if (id <= 2) p.crates = 20;
  else if (id === 7) p.crates = packed(f);
  else if (id === 8) p.crates = 20;
  if (id >= 9 && id !== 11) p.scorch = 1;
  if (id === 15) p.mound = smooth((f - W.bury + 6) / 26);
  if (id >= 16) p.mound = 1;
  if (id === 16) p.roof = f < W.flattened - 1 ? 0 : 1;
  if (id === 17) p.roof = 1;
  if (id === 11) p.carShine = 1;
  return p;
};
/** the giant chunk of blubber: falls onto the roof in shot 16 (y above the roof line) */
export const chunkY = (f: number) => Math.max(0, 26 * (1 - clamp01((f - (W.flattened - 14)) / 13)) ** 2);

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
const [WX, , WZ] = WH;
// the car -> whale line (for "a quarter of a mile away")
const toWh = (() => { const dx = WX - CAR[0], dz = WZ - CAR[2], n = Math.hypot(dx, dz); return [dx / n, dz / n]; })();

// 1: hook. The beach with its dead whale; cut on "plan" to the stack of dynamite cases
const S1a = (f: number) => dolly([22, D0 + 7, 48], [0, D0 + 1.2, 12], pushK(f, 0, 0.0022), { fov: 46 });
const S1b = (f: number) => dolly([-1.6, D0 + 1.5, 20.6], [-4.4, D0 + 0.7, 15.6], pushK(f, W.plan - 2, 0.003, 0.008, 30), { fov: 40, roll: 0.03 });
// 2: along the whale with the tape measure; onlookers holding their noses on "smell"
const S2a = (f: number) => dolly([16, D0 + 2.6, 30], [0, D0 + 1.2, 12], pushK(f, 161, 0.002), { fov: 50 });
const S2b = (f: number) => dolly([10.2, D0 + 1.7, 27.8], [6.2, D0 + 1.4, 21.6], pushK(f, W.starting - 4, 0.0025), { fov: 46, roll: -0.03 });
// 3: the highway department arrives: yellow truck, the sign, three hard hats
const S3a = (f: number) => dolly([9.0, D0 + 2.0, 56.5], [17.2, D0 + 1.6, 44.0], pushK(f, 276, 0.0016), { fov: 50 });
// 4: the engineer (MS) and his thought bubble: boulder on the road -> BOOM
const S4a = (f: number) => dolly([14.0, D0 + 1.75, 50.2], [15.3, D0 + 1.7, 45.3], pushK(f, 396, 0.0022, 0.006, 26), { fov: 42 });
// 5, 12, 14: the diagrams over the sea
const CARD_CAM: V3 = [CARD_AT[0] + 2.4, CARD_AT[1] - 0.5, CARD_AT[2] + 7.2];
const S5a = (f: number) => dolly(CARD_CAM, CARD_AT, pushK(f, 514, 0.0016), { fov: 40 });
const S12a = (f: number) => dolly(CARD_CAM, CARD_AT, pushK(f, 1186, 0.0016), { fov: 40 });
const S14a = (f: number) => dolly([CARD_AT[0] - 2.2, CARD_AT[1] - 0.3, CARD_AT[2] + 7.4], CARD_AT, pushK(f, 1445, 0.0016), { fov: 40 });
// 6: the veteran warns the engineer, the whale behind them
const S6a = (f: number) => dolly([3.0, D0 + 1.9, 33.6], [4.3, D0 + 1.5, 25.2], pushK(f, 626, 0.0018), { fov: 50 });
const S6b = (f: number) => dolly([4.6, D0 + 1.7, 29.6], [5.3, D0 + 1.65, 25.6], pushK(f, W.far - 3, 0.003, 0.008, 26), { fov: 40, roll: 0.03 });
// 7: case after case stacked by the whale's head; the engineer's thumbs-up on "anyway"
const S7a = (f: number) => dolly([0.2, D0 + 2.0, 24.4], [-2.8, D0 + 1.0, 15.8], pushK(f, 770, 0.0022), { fov: 48 });
// 8: behind the TV crew: the camera rolls, the crowd backs away down the beach
const S8a = (f: number) => dolly([-11.4, D0 + 1.75, 44.0], [-3.0, D0 + 1.5, 28.0], pushK(f, 862, 0.0008), { fov: 50 });
// 9: BOOM, wide; blubber rains down
const S9a = (f: number) => dolly([-24, D0 + 3.5, 52], [0, D0 + 8, 12], pushK(f, 975, 0.0015), { fov: 52 });
// 10: the crowd way back down the beach, blubber thudding short of them
const S10a = (f: number) => dolly([49.0, D0 + 1.7, 32.4], [62.0, D0 + 1.4, 29.6], pushK(f, 1035, 0.0025), { fov: 50, roll: -0.02 });
// 11: the brand-new car up in the dune parking lot; the whale a quarter of a mile beyond
const S11a = (f: number) => dolly([CAR[0] - 6.4 * toWh[0] - 1.2, DUNE + 1.6, CAR[2] - 6.4 * toWh[1]], [CAR[0] + 1.0 * toWh[0], DUNE + 0.9, CAR[2] + 1.0 * toWh[1]], pushK(f, 1093, 0.0025), { fov: 40 });
const S11b = (f: number) => dolly([CAR[0] - 5.5 * toWh[0] + 0.8, DUNE + 2.3, CAR[2] - 5.5 * toWh[1]], [WX, D0 + 2.0, WZ], pushK(f, W.quarter - 4, 0.0025), { fov: 40 });
// 13: the ketchup kid on the boardwalk (golden)
const S13a = (f: number) => dolly([KID_AT[0] - 0.7, DUNE + 1.05, KID_AT[2] + 4.6], [KID_AT[0], DUNE + 0.85, KID_AT[2]], pushK(f, 1296, 0.0022), { fov: 42 });
const S13b = (f: number) => dolly([KID_AT[0] - 0.4, DUNE + 1.2, KID_AT[2] + 3.4], [KID_AT[0], DUNE + 1.0, KID_AT[2]], pushK(f, W.mostly - 3, 0.003), { fov: 40, roll: 0.03 });
// 15: the smoke clears: the whale is mostly still there; the burial mound rises on "bury"
const S15a = (f: number) => dolly([24, D0 + 6.5, 50], [0, D0 + 1.3, 12], pushK(f, 1549, 0.002), { fov: 48 });
// 16: the car: the chunk falls, the roof flattens
const S16a = (f: number) => dolly([CAR[0] + 3.4, DUNE + 2.0, CAR[2] + 6.2], [CAR[0], DUNE + 1.1, CAR[2]], pushK(f, 1651, 0.0025, 0.0, 30), { fov: 46 });
// 17: the warning man beside his flattened car; the dealership's banner pops up on "Get a Whale of a Deal"
const S17a = (f: number) => dolly([CAR[0] + 2.4, DUNE + 1.65, CAR[2] + 7.0], [CAR[0] + 0.4, DUNE + 1.4, CAR[2] + 1.4], pushK(f, 1749, 0.0022), { fov: 46 });
const S17b = (f: number) => dolly([CAR[0] + 1.6, DUNE + 2.1, CAR[2] + 6.4], [CAR[0] + 0.2, DUNE + 2.2, CAR[2] + 0.6], pushK(f, W.get - 3, 0.003), { fov: 44, roll: -0.03 });
// 18: fifty years later (golden): the townsfolk vote in the new park
const S18a = (f: number) => dolly([PARK[0] + 5.4, DUNE + 2.2, PARK[2] + 16.6], [PARK[0] + 1.0, DUNE + 1.4, PARK[2] + 7.6], pushK(f, 1867, 0.002), { fov: 48 });
// 19: the sign; pull back over the park, the beach and the sea at sunset
const S19a = (f: number) => dolly([PARK[0] + 1.2, DUNE + 1.6, PARK[2] + 9.4], [PARK[0], DUNE + 1.3, PARK[2]], pushK(f, 1960, 0.0024), { fov: 40 });
const S19b = (f: number) => dolly([PARK[0] + 0.3, DUNE + 3.4, PARK[2] + 9.5], [PARK[0] + 0.6, DUNE + 0.4, PARK[2] - 30], 1 / pushK(f, W.whale5 - 3, 0.0015), { fov: 46 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: W.plan - 2, cut: true, s: S1b }],
  2: [{ f: 161, s: S2a }, { f: W.starting - 4, cut: true, s: S2b }],
  3: [{ f: 276, s: S3a }],
  4: [{ f: 396, s: S4a }],
  5: [{ f: 514, s: S5a }],
  6: [{ f: 626, s: S6a }, { f: W.far - 3, cut: true, s: S6b }],
  7: [{ f: 770, s: S7a }],
  8: [{ f: 862, s: S8a }],
  9: [{ f: 975, s: S9a }],
  10: [{ f: 1035, s: S10a }],
  11: [{ f: 1093, s: S11a }, { f: W.quarter - 4, cut: true, s: S11b }],
  12: [{ f: 1186, s: S12a }],
  13: [{ f: 1296, s: S13a }, { f: W.mostly - 3, cut: true, s: S13b }],
  14: [{ f: 1445, s: S14a }],
  15: [{ f: 1549, s: S15a }],
  16: [{ f: 1651, s: S16a }],
  17: [{ f: 1749, s: S17a }, { f: W.get - 3, cut: true, s: S17b }],
  18: [{ f: 1867, s: S18a }],
  19: [{ f: 1960, s: S19a }, { f: W.whale5 - 3, cut: true, s: S19b }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.blow), 0.4], [T(W.boom), 1.2], [T(W.blubber), 0.4], [T(W.stomped), 0.5], [T(W.stomp), 0.4], [T(W.flattened), 0.9]];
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
  { f: 0, cInf: 0 }, // hook wide
  { f: W.plan - 2, cInf: 10 }, // dynamite CU
  { f: 161, cInf: 0 }, // whale along
  { f: W.starting - 4, cInf: 9 }, // noses
  { f: 276, cInf: 8 }, // truck
  { f: 396, cInf: 12 }, // engineer
  { f: 514, cInf: 10 }, // card
  { f: 626, cInf: 10 }, // veteran
  { f: 770, cInf: 8 }, // packing
  { f: 862, cInf: 6, focus: (f) => { const k = smooth((f - 923) / 16), a: V3 = [-8.4, D0 + 1.2, 38.2], b: V3 = [-3, D0 + 1.5, 28]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; } }, // crew
  { f: 975, cInf: 0 }, // boom
  { f: 1035, cInf: 9 }, // crowd back
  { f: 1093, cInf: 8 }, // car
  { f: W.quarter - 4, cInf: 0 },
  { f: 1186, cInf: 10 }, // card 2
  { f: 1296, cInf: 12 }, // ketchup
  { f: 1445, cInf: 10 }, // card 3
  { f: 1549, cInf: 0 }, // smoke clears
  { f: 1651, cInf: 9 }, // car flattened
  { f: 1749, cInf: 10 }, // owner
  { f: 1867, cInf: 6 }, // vote
  { f: 1960, cInf: 11 }, // sign
  { f: W.whale5 - 3, cInf: 0 },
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
  { a: 276, b: 400, kit: "grass_large", pos: [11.4, D0, 52.2], s: 0.9 },
  { a: 862, b: 979, kit: "canoe", pos: [-13.2, D0, 40.6], s: 0.5, yaw: 0.6 },
  { a: 1296, b: 1449, kit: "flower_yellowA", pos: [KID_AT[0] - 1.1, DUNE, KID_AT[2] + 2.2], s: 0.45 },
  { a: 1867, b: 1964, kit: "plant_bushLarge", pos: [PARK[0] + 3.0, DUNE, PARK[2] + 13.4], s: 1.3 },
];
