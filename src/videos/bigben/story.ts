// Timeline of "The Bong Is Broken": shots timed to the voice words (voice/bigben/words.json, frames = s x 30), the
// Great Bell's state per shot (test frame in the yard, foundry, hauled up, the belfry: giant hammer, crack, plaster,
// turned, lighter hammer) and the camera grammar of the Vasa short: smootherstep glides 18-40 f, every hold creeps
// in, big reframes are cuts, impacts are 7-frame kicks.
export const FPS = 30;
export const TOTAL = 2040;
export const D0 = 6.0; // embankment / yard level (m); river water at y = 0
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;

// ---------------- key word frames (voice/bigben/words.json) ----------------
export const W = {
  sound: 32, bell: 60, broken: 82, y1859: 102, y1856: 136, parliament: 180, wants: 195, giant: 202, brandnew: 230, tower: 256,
  first: 274, cracks: 288, testing: 309, before: 333, goes: 351, melt: 375, down: 386, cast: 398, another: 407, thirteen: 427,
  tonnes: 440, shiny: 453, bronze: 464, haul: 488, july: 531, booms: 576, across: 591, city: 604, then: 620, designer: 635,
  fits: 646, hammer: 655, twice: 674, weight: 696, makers: 722, allowed: 734, everyone: 752, agrees: 763, magnificent: 786,
  two: 809, later: 820, bong: 830, crack: 841, second: 859, broken2: 880, luckily: 906, nobody: 920, pay: 940, third: 952,
  unluckily: 976, because: 1005, keep: 1023, broken3: 1030, see: 1056, bronze2: 1063, hard: 1078, hard2: 1101, brittle: 1120,
  ever: 1136, glass: 1151, spoon: 1166, tap: 1192, gently: 1199, sings: 1218, whack: 1233, cracks2: 1251, heavier: 1272,
  hammer2: 1282, bigger: 1307, bong2: 1315, makes: 1338, bigger2: 1345, crack2: 1352, years: 1376, hours: 1404, rung: 1416,
  smaller: 1428, bell4: 1440, big: 1466, hangs: 1476, disgrace: 1495, someone: 1521, bright: 1535, idea: 1544, turn: 1568,
  hammer3: 1597, hits: 1606, different: 1614, spot: 1624, swap: 1640, lighter: 1654, hammer4: 1665, works: 1682, crack3: 1705,
  never: 1718, fixed: 1724, still: 1743, today: 1758, ever2: 1776, bell6: 1801, rung2: 1812, slightly: 1826, tone: 1849,
  made: 1874, so: 1894, bong3: 1899, whole: 1912, world: 1919, london: 1943, sound2: 1969, broken4: 1984, bell7: 1998,
};

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "hook" | "mps" | "test" | "foundry" | "haul" | "booms" | "denison" | "applause" | "crack" | "treasurer"
  | "plaster" | "card1" | "glass" | "card2" | "quarter" | "turn" | "works" | "tourists" | "end";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 130, light: "day", crowd: "hook" },
  { id: 2, a: 130, b: 270, light: "day", crowd: "mps" },
  { id: 3, a: 270, b: 368, light: "day", crowd: "test" },
  { id: 4, a: 368, b: 486, light: "golden", crowd: "foundry" },
  { id: 5, a: 486, b: 572, light: "day", crowd: "haul" },
  { id: 6, a: 572, b: 620, light: "day", crowd: "booms" },
  { id: 7, a: 620, b: 752, light: "day", crowd: "denison" },
  { id: 8, a: 752, b: 808, light: "day", crowd: "applause" },
  { id: 9, a: 808, b: 905, light: "day", crowd: "crack" },
  { id: 10, a: 905, b: 975, light: "day", crowd: "treasurer" },
  { id: 11, a: 975, b: 1052, light: "day", crowd: "plaster" },
  { id: 12, a: 1052, b: 1135, light: "golden", crowd: "card1" },
  { id: 13, a: 1135, b: 1270, light: "golden", crowd: "glass" },
  { id: 14, a: 1270, b: 1368, light: "golden", crowd: "card2" },
  { id: 15, a: 1368, b: 1516, light: "day", crowd: "quarter" },
  { id: 16, a: 1516, b: 1680, light: "day", crowd: "turn" },
  { id: 17, a: 1680, b: 1756, light: "day", crowd: "works" },
  { id: 18, a: 1756, b: 1892, light: "golden", crowd: "tourists" },
  { id: 19, a: 1892, b: TOTAL, light: "golden", crowd: "end" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 4: 8, 5: 8, 7: 6, 9: 8, 10: 6, 11: 6, 12: 8, 13: 6, 14: 6, 15: 8, 18: 10, 19: 8 };
export const FLASH_AT = 130;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- places ----------------
export const TW = { x: 0, z: -50, half: 5.5 };            // the clock tower (square shaft)
export const BF = D0 + 60;                                   // belfry floor
export const BELL_AT: V3 = [TW.x, BF + 3.9, TW.z];           // the Great Bell's crown, hanging in the belfry
export const TEST = { x: -22, z: -60 };                      // test frame in New Palace Yard (shot 3)
export const FOUNDRY = { x: -300, z: -60 };                  // Whitechapel, far off-set (shot 4)
export const CARD_AT: V3 = [-8, D0 + 5.5, 18];               // the diagrams, over the river (golden)
export const TABLE: V3 = [-14, D0, 33.4];                    // glass and spoon on the south embankment
export const GLASS_AT: V3 = [TABLE[0], D0 + 0.93 + 0.2, TABLE[2]];
/** the hammer swings in the vertical plane at this angle from +x toward +z (toward the river-side lens) */
export const HAMMER_ANG = 0.45;
export const TURN = -0.7;                                    // 1863: the bell turned so the hammer hits a new spot
export const QUARTER: V3[] = [[-3.4, BF + 3.0, -47.2], [-3.4, BF + 3.1, -52.9], [3.3, BF + 3.1, -53.0]];

// ---------------- the bell's story ----------------
export type BellPose = {
  x: number; y: number; z: number; yaw: number; crack: number; plaster: number; frame: boolean; hammer: number; strike: number;
  shake: number; rope: boolean;
};
/** hammer swing: 0 = resting on the lip .. 1 = raised; falls in 3 frames onto each strike frame, rebounds */
const swing = (f: number, hits: number[]) => {
  let a = 0.25;
  for (const h of hits) {
    const d = f - h;
    if (d >= -14 && d < -3) a = Math.max(a, 0.25 + 0.75 * smooth((d + 14) / 8));
    else if (d >= -3 && d < 0) a = (-d / 3) * 1.0;
    else if (d >= 0 && d < 10) a = Math.min(a, 0.25 * smooth(d / 10) + 0.12 * Math.sin((d / 10) * Math.PI));
  }
  return a;
};
/** bell shiver after each strike (decays in ~1 s) */
const shiver = (f: number, hits: number[]) => {
  let s = 0;
  for (const h of hits) { const d = f - h; if (d >= 0 && d < 36) s += Math.exp(-d / 10) * Math.sin(d * 2.2); }
  return s;
};
export const HITS: Record<number, number[]> = {
  1: [W.sound, W.bell], 3: [W.cracks], 7: [], 9: [W.bong], 15: [], 16: [W.hits, W.hammer4 + 4], 17: [W.works], 19: [W.bong3, W.bell7 - 2],
};
const hammerSize = (id: number, f: number) => {
  if (id <= 6) return 1;
  if (id === 7) return f < W.hammer - 2 ? 1 : 1 + 0.65 * easeOut((f - W.hammer + 2) / 8);
  if (id < 16) return 1.65;
  if (id === 16) return f < W.swap - 2 ? 1.65 : f < W.lighter - 2 ? 1.65 - 1.0 * easeOut((f - W.swap + 2) / 6) : 0.65 + 0.15 * easeOut((f - W.lighter + 2) / 6);
  return 0.8;
};
const yawAt = (id: number, f: number) => (id < 16 ? 0 : id === 16 ? TURN * smooth((f - W.turn + 2) / 24) : TURN);
/** the bell at frame f in shot id; null = not in this shot */
export const bellPose = (id: number, f: number): BellPose | null => {
  const hits = HITS[id] ?? [];
  const base: BellPose = { x: BELL_AT[0], y: BELL_AT[1], z: BELL_AT[2], yaw: yawAt(id, f), crack: 0, plaster: 0, frame: true,
    hammer: hammerSize(id, f), strike: swing(f, hits), shake: shiver(f, hits), rope: false };
  switch (id) {
    case 1: case 19: return { ...base, crack: 1, plaster: 1, yaw: TURN, hammer: 0.8 };
    case 2: return null;
    case 3: return { ...base, x: TEST.x, y: D0 + 3.6, z: TEST.z, crack: f >= W.cracks ? 1 : 0, hammer: 1, yaw: f >= W.before - 2 ? -0.9 : 0 };
    case 4: return f < W.shiny - 2 ? null : { ...base, x: FOUNDRY.x, y: D0 + 2.35 + 0.6 * (1 - easeOut((f - W.shiny + 2) / 10)), z: FOUNDRY.z, frame: false, hammer: 0, yaw: 0.6 };
    case 5: return { ...base, x: TW.x - TW.half - 1.7, y: haulY(f), z: TW.z + 1.5, frame: false, hammer: 0, rope: true, yaw: 0.6, shake: 0.4 * Math.sin(f * 0.21) };
    case 6: case 8: case 10: case 12: case 13: case 14: case 18: return { ...base, crack: id >= 10 ? 1 : 0, plaster: id >= 12 ? 1 : 0, yaw: id === 18 ? TURN : 0, hammer: id === 18 ? 0.8 : id >= 8 ? 1.65 : 1 };
    case 7: return base;
    case 9: return { ...base, crack: f >= W.crack - 1 ? 1 : 0, yaw: f >= W.broken2 - 4 ? -0.6 : 0 };
    case 11: return { ...base, crack: 1, plaster: f >= W.keep - 1 ? 1 : 0, yaw: -0.6 };
    default: return { ...base, crack: 1, plaster: 1 };
  }
};
/** haul: the crown rises from the yard up the west face to the belfry (shot 5) */
export const haulY = (f: number) => D0 + 3.4 + (BF + 2 - D0 - 3.4) * smooth((f - 470) / 120);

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
const [BX, , BZ] = BELL_AT;
/** a point on the bell's lip zone at world angle a (from +x toward +z), r metres out */
const around = (a: number, r: number, y: number): V3 => [BX + r * Math.cos(a), y, BZ + r * Math.sin(a)];
const CRACK_NOW = HAMMER_ANG - TURN; // where the crack faces after the turn
/** the crack's middle on the lip zone, before (CR0) and after (CR1) the turn */
const CR0 = around(HAMMER_ANG, 1.3, 0), CR1 = around(CRACK_NOW, 1.3, 0);
const BY = BELL_AT[1];

// 1: hook. Across the river to the tower; cut into the belfry on "bell": the cracked, patched bell
const S1a = (f: number) => dolly([-34, D0 + 14, 70], [0, BF - 4, -50], pushK(f, 0, 0.0022), { fov: 42 });
const S1b = (f: number) => dolly([CR1[0] * 0.6, BF + 2.25, -41.6], [CR1[0], BY - 1.45, CR1[2]], pushK(f, W.bell - 3, 0.003, 0.008, 30), { fov: 32, roll: 0.03 });
// 2: aerial of New Palace Yard and the tower; the Members (MS); tilt up the brand-new tower
const S2a = (f: number) => dolly([-62, D0 + 34, 4], [-8, D0 + 22, -58], pushK(f, 126, 0.0018), { fov: 48 });
const S2b = (f: number) => dolly([-14.6, D0 + 1.75, -39.4], [-15.6, D0 + 1.5, -45.2], pushK(f, W.parliament - 2, 0.0025), { fov: 40, roll: 0.02 });
const S2c = (f: number) => dolly([-15, D0 + 1.4, -35.5], [-1, D0 + 44, -50], pushK(f, W.tower - 16, 0.002), { fov: 52, roll: -0.03 });
// 3: the test frame in the yard: the first bell cracks; the Members stare at it, the tower beyond
const S3a = (f: number) => dolly([TEST.x + 2.4, D0 + 2.2, TEST.z + 9.6], [TEST.x + 0.3, D0 + 1.8, TEST.z + 0.8], pushK(f, 266, 0.0025, 0.007, 30), { fov: 50 });
const S3b = (f: number) => dolly([TEST.x - 2.0, D0 + 1.9, TEST.z + 9.0], [TEST.x + 0.2, D0 + 2.3, TEST.z], pushK(f, W.before - 2, 0.002), { fov: 50, roll: -0.03 });
// 4: the foundry (golden): bronze pours into the mould; the new bell rises out of the pit, shining
const S4a = (f: number) => dolly([FOUNDRY.x + 6.5, D0 + 3.4, FOUNDRY.z + 10.5], [FOUNDRY.x - 1.8, D0 + 1.3, FOUNDRY.z - 1.6], pushK(f, 364, 0.0018), { fov: 50 });
const S4b = (f: number) => dolly([FOUNDRY.x + 2.2, D0 + 2.0, FOUNDRY.z + 8.6], [FOUNDRY.x, D0 + 1.4, FOUNDRY.z], pushK(f, W.shiny - 2, 0.003), { fov: 46, roll: 0.03 });
// 5: hauled up the tower's west face, the camera tilting up with it
const S5a = (f: number) => dolly([-24, D0 + 1.8 + 0.35 * (haulY(f) - D0), -36], [TW.x - TW.half - 1.7, haulY(f) - 0.5, TW.z + 1.5], 1, { fov: 50, roll: 0.03 });
// 6: across the river: the first BONG rolls over the city
const S6a = (f: number) => dolly([-28, D0 + 4, 50], [-4, D0 + 40, -50], pushK(f, 568, 0.0015), { fov: 54 });
// 7: the belfry: the designer arrives; the giant hammer pops in; the bell makers' faces
const S7a = (f: number) => dolly([0.4, BF + 2.0, -40.8], [0.2, BF + 1.7, -49.5], pushK(f, 616, 0.0022), { fov: 52 });
const S7b = (f: number) => dolly([0.6, BF + 2.1, -41.2], [1.4, BF + 1.85, -49.2], pushK(f, W.twice - 2, 0.0025), { fov: 40, roll: 0.03 });
// 8: the yard: everyone applauds, the clock above them
const S8a = (f: number) => dolly([-13.5, D0 + 1.7, -36.8], [-12, D0 + 3.2, -45], pushK(f, 748, 0.0025), { fov: 50, roll: -0.02 });
// 9: two months later: BONG, CRACK (CU), then the three of them
const S9a = (f: number) => dolly([3.0, BF + 2.2, -42.0], [CR0[0], BY - 1.6, CR0[2]], pushK(f, 804, 0.002, 0.008, 30), { fov: 32 });
const S9b = (f: number) => dolly([0.3, BF + 2.0, -40.8], [0.2, BF + 1.6, -49.5], pushK(f, W.broken2 - 4, 0.0025), { fov: 52, roll: -0.04 });
// 10: the treasurer hugs the money bag
const S10a = (f: number) => dolly([-15.1, D0 + 1.75, -40.0], [-15.9, D0 + 1.45, -44.0], pushK(f, 901, 0.0025), { fov: 40, roll: 0.02 });
// 11: the plaster goes on
const S11a = (f: number) => dolly([0.6, BF + 2.0, -41.0], [1.0, BF + 1.9, -49.3], pushK(f, 971, 0.0025, 0.006, 26), { fov: 44 });
// 12, 14: the diagrams over the golden river
const S12a = (f: number) => dolly([-5.6, D0 + 5.0, 25.2], CARD_AT, pushK(f, 1048, 0.0016), { fov: 40 });
const S14a = (f: number) => dolly([-10.4, D0 + 5.2, 25.0], CARD_AT, pushK(f, 1266, 0.0016), { fov: 40 });
// 13: a glass and a spoon on the embankment table, the tower across the river
const S13a = (f: number) => dolly([TABLE[0] - 0.5, D0 + 1.32, TABLE[2] + 2.2], [GLASS_AT[0] + 0.05, GLASS_AT[1] + 0.02, GLASS_AT[2]], pushK(f, 1131, 0.0022, 0.0, 30), { fov: 40 });
// 15: the little quarter bell rings the hours; the big one sulks under its cloud
const Q0 = QUARTER[0];
const S15a = (f: number) => dolly([Q0[0] + 0.4, BF + 2.0, -41.4], [Q0[0], Q0[1] - 0.8, Q0[2]], pushK(f, 1364, 0.0025), { fov: 40 });
const S15b = (f: number) => dolly([0.3, BF + 2.2, -40.8], [0, BF + 3.2, -49.8], pushK(f, W.big, 0.002), { fov: 52 });
// 16: the bright idea; the bell is turned; CU: the hammer hits a new spot; the giant hammer swapped for a light one
const S16a = (f: number) => dolly([0.2, BF + 2.0, -40.8], [0.0, BF + 1.8, -49.5], pushK(f, 1512, 0.0022), { fov: 52 });
const S16b = (f: number) => dolly([0.6, BF + 2.1, -41.2], [1.4, BF + 1.85, -49.2], pushK(f, W.hammer3 - 4, 0.002), { fov: 40, roll: 0.03 });
// 17: it works (bong, cheers); CU of the crack, still there
const S17a = (f: number) => dolly([0.3, BF + 2.0, -40.8], [0.1, BF + 1.8, -49.5], pushK(f, 1676, 0.0025), { fov: 52 });
const S17b = (f: number) => dolly([CR1[0] * 0.6, BF + 2.2, -41.8], [CR1[0], BY - 1.45, CR1[2]], pushK(f, W.crack3 - 2, 0.003), { fov: 30 });
// 18: today (golden): tourists on the embankment; turn round to their puzzled faces
const S18a = (f: number) => dolly([-20, D0 + 1.7, 36.0], [0, D0 + 24, -50], pushK(f, 1752, 0.002), { fov: 60 });
const S18b = (f: number) => dolly([-24.4, D0 + 1.7, 27.2], [-25.6, D0 + 1.55, 32.4], pushK(f, W.slightly - 2, 0.0025), { fov: 42, roll: 0.02 });
// 19: the BONG spreads over London at sunset; pull back; the cracked bell, last
const S19a = (f: number) => dolly([-58, D0 + 46, 50], [0, BF - 6, -50], 1 / pushK(f, 1888, 0.0018), { fov: 46 });
const S19b = (f: number) => dolly([0.5, BF + 2.2, -40.0], [0.3, BF + 2.0, -49.4], pushK(f, W.broken4 - 6, 0.0028), { fov: 40, roll: -0.03 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: W.bell - 3, cut: true, s: S1b }],
  2: [{ f: 126, s: S2a }, { f: W.parliament - 2, cut: true, s: S2b }, { f: W.tower - 16, dur: 30, s: S2c }],
  3: [{ f: 266, s: S3a }, { f: W.before - 2, cut: true, s: S3b }],
  4: [{ f: 364, s: S4a }, { f: W.shiny - 2, cut: true, s: S4b }],
  5: [{ f: 482, s: S5a }],
  6: [{ f: 568, s: S6a }],
  7: [{ f: 616, s: S7a }, { f: W.twice - 2, cut: true, s: S7b }],
  8: [{ f: 748, s: S8a }],
  9: [{ f: 804, s: S9a }, { f: W.broken2 - 4, cut: true, s: S9b }],
  10: [{ f: 901, s: S10a }],
  11: [{ f: 971, s: S11a }],
  12: [{ f: 1048, s: S12a }],
  13: [{ f: 1131, s: S13a }],
  14: [{ f: 1266, s: S14a }],
  15: [{ f: 1364, s: S15a }, { f: W.big - 4, dur: 30, s: S15b }],
  16: [{ f: 1512, s: S16a }, { f: W.hammer3 - 4, cut: true, s: S16b }],
  17: [{ f: 1676, s: S17a }, { f: W.crack3 - 2, cut: true, s: S17b }],
  18: [{ f: 1752, s: S18a }, { f: W.slightly - 2, cut: true, s: S18b }],
  19: [{ f: 1888, s: S19a }, { f: W.broken4 - 6, cut: true, s: S19b }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.broken), 0.5], [T(W.cracks), 0.8], [T(W.booms), 0.6], [T(W.bong), 0.7], [T(W.crack), 1.0], [T(W.cracks2), 0.7], [T(W.works), 0.4], [T(W.bong3), 0.6]];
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
  { f: W.bell - 3, cInf: 10 }, // bell CU
  { f: 130, cInf: 0 }, // yard aerial
  { f: W.parliament - 2, cInf: 12 }, // Members MS
  { f: W.tower - 16, cInf: 0 },
  { f: 270, cInf: 10 }, // test frame
  { f: 364, cInf: 9 }, // foundry
  { f: 482, cInf: 0 }, // haul
  { f: 616, cInf: 11 }, // belfry
  { f: 752, cInf: 6 }, // applause
  { f: 804, cInf: 10 }, // crack CU
  { f: 901, cInf: 12 }, // treasurer
  { f: 971, cInf: 10 }, // plaster
  { f: 1048, cInf: 10 }, // card
  { f: 1131, cInf: 12 }, // glass
  { f: 1266, cInf: 10 }, // card 2
  { f: 1364, cInf: 10 }, // quarter bell
  { f: 1512, cInf: 10 }, // turn
  { f: 1676, cInf: 10 },
  { f: 1752, cInf: 0 }, // tourists wide
  { f: W.slightly - 2, cInf: 11 },
  { f: 1888, cInf: 0 }, // sunset aerial
  { f: W.broken4 - 6, cInf: 11 }, // bell, last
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
  { a: 901, b: 975, kit: "lantern", pos: [-13.6, D0, -41.6], s: 3.2 },
  { a: 1131, b: 1270, kit: "flower_redA", pos: [TABLE[0] + 0.55, D0 + 0.93, TABLE[2] + 0.25], s: 0.32 },
  { a: 1820, b: 1892, kit: "lantern", pos: [-23.2, D0, 30.8], s: 3.2 },
];
