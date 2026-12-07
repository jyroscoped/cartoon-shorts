// Timeline of "Is It a Boat or a Plane?" (1955: Christopher Cockerell, who hires out boats on the Norfolk rivers, puts
// a cat food tin inside a coffee tin, blows air through them onto kitchen scales, builds a balsa model, is passed
// between the Navy, the Air Force and the Army, gets his idea stamped secret, and in July 1959 crosses the Channel on
// the full-size craft): shots timed to the voice words (voice/hovercraft/words.json, frames = s x 30), the craft and
// the boats posed per frame, and the camera grammar of the earlier shorts: smootherstep glides, every hold creeps in,
// big reframes are cuts, impacts are 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 1920;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/hovercraft/words.json) ----------------
export const W = {
  y1955: 2, english: 40, boat: 50, man: 56, decides: 63, boats: 75, are: 83, doing: 86, all: 95, wrong: 101,
  christopher: 115, cockerell: 125, rents: 136, out: 142, boats2: 146, norfolk: 156, barely: 180, pays: 190,
  boats3: 209, are2: 215, slow: 216, because: 234, water: 241, drags: 249, every: 264, hull: 269,
  he: 287, wonders: 289, boat2: 320, floated: 328, above: 343, water2: 350,
  he2: 364, puts: 366, empty: 374, cat: 382, food: 388, tin: 395, inside: 409, coffee: 420, tin2: 430,
  he3: 443, blows: 445, air: 455, through: 460, them: 467, onto: 472, kitchen: 477, scales: 485,
  pan: 506, sinks: 513, under: 520, nothing: 524, but: 535, air2: 540,
  he4: 553, builds: 555, balsa: 564, wood: 574, model: 579, files: 595, patent: 606, shows: 628, armed: 643, forces: 650,
  navy: 671, says: 680, plane: 691, air3: 717, force: 721, says2: 731, boat3: 739, army: 758, isnt: 773, interested: 778,
  government: 805, stamps: 814, secret: 824,
  luckily: 840, his: 851, idea: 856, perfectly: 874, safe: 885,
  unluckily: 902, because2: 926, locked: 936, drawer: 948,
  you: 964, see: 966, air4: 978, blown: 982, open: 1000, box: 1007, escapes: 1022, sides: 1041,
  but2: 1059, blow: 1062, through2: 1070, ring: 1076, around: 1083, edge: 1094, ring2: 1115, becomes: 1122, wall: 1131, air5: 1146,
  air6: 1162, trapped: 1165, inside2: 1173, pushes: 1191, whole: 1205, floor: 1210, once: 1222,
  gentle: 1238, push: 1246, over: 1253, big: 1259, floor2: 1264, lifts: 1274, heavy: 1282, load: 1289, like: 1310, air7: 1317, hockey: 1325, puck: 1334,
  no: 1354, hull2: 1358, water3: 1369, almost: 1386, nothing2: 1395, drags2: 1402,
  y1958: 1425, secret2: 1451, lifted: 1464, full: 1488, size: 1495, craft: 1505, built: 1516,
  carries: 1529, four: 1536, men: 1541, twenty: 1554, eight: 1562, miles: 1564, hour: 1578,
  july: 1594, y1959: 1604, crosses: 1642, channel: 1654, calais: 1667, dover: 1680, cockerell2: 1703, board: 1718,
  fifty: 1733, years: 1739, day: 1752, after: 1764, bleriot: 1769, first: 1780, flew: 1787, across: 1792,
  navys: 1816, plane2: 1824, finally: 1833, crossed: 1842, channel2: 1854, sea: 1878,
};

// ---------------- places ----------------
/** a storybook square (kept from the earlier shorts, unused on screen here) */
export const SQ: V3 = [0, D0, 0];
export const TRIB_Z = -12.5, TRIB_H = 1.7, TRIB_W = 22;
/** Cockerell's kitchen (day) and the ministry office: interiors, one plan */
export const ROOM: V3 = [-900, D0, 300], ROOM2: V3 = [-900, D0, -300];
/** the Norfolk river: water along x at RIVER z (|rel z| < RIVER_W / 2); the staithe (quay) on the camera side near rel. x = STAITHE */
export const RIVER: V3 = [700, D0, 700];
export const RIVER_W = 16, STAITHE = -60, WATER_Y = 0.05;
/** the Channel: open sea round SEA; the white cliffs of Dover along rel. z = CLIFF_Z, a shingle beach in front */
export const SEA: V3 = [-700, D0, 1400];
export const CLIFF_Z = -250, BEACH_Z = -232;
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];
/** kitchen props (rel. ROOM): the scales and tins on the bench; office props (rel. ROOM2) */
export const SCALES: V3 = [-0.9, 0.95, -2.75], TINS: V3 = [-1.45, 0.95, -2.7], MODEL_K: V3 = [-2.4, 0.95, -2.75];
export const CABINET: V3 = [-2.9, 0, -3.0], STAND: V3 = [-0.3, 0, 0.6];

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "hire" | "slow" | "wonder" | "tins" | "blow" | "sinks" | "model" | "forces" | "stamp" | "luckily"
  | "unluckily" | "boxcard" | "ringcard" | "trapcard" | "puckcard" | "dragcard" | "built" | "carries" | "channel" | "bleriot" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 112, light: "day", crowd: "hook" },
  { id: 2, a: 112, b: 202, light: "day", crowd: "hire" },
  { id: 3, a: 202, b: 282, light: "day", crowd: "slow" },
  { id: 4, a: 282, b: 360, light: "day", crowd: "wonder" },
  { id: 5, a: 360, b: 440, light: "day", crowd: "tins", pool: 0.35 },
  { id: 6, a: 440, b: 500, light: "day", crowd: "blow", pool: 0.35 },
  { id: 7, a: 500, b: 550, light: "day", crowd: "sinks", pool: 0.35 },
  { id: 8, a: 550, b: 664, light: "day", crowd: "model", pool: 0.35 },
  { id: 9, a: 664, b: 800, light: "day", crowd: "forces", pool: 0.35 },
  { id: 10, a: 800, b: 838, light: "day", crowd: "stamp", pool: 0.35 },
  { id: 11, a: 838, b: 898, light: "day", crowd: "luckily", pool: 0.35 },
  { id: 12, a: 898, b: 960, light: "day", crowd: "unluckily", pool: 0.35 },
  { id: 13, a: 960, b: 1056, light: "day", crowd: "boxcard" },
  { id: 14, a: 1056, b: 1158, light: "day", crowd: "ringcard" },
  { id: 15, a: 1158, b: 1234, light: "day", crowd: "trapcard" },
  { id: 16, a: 1234, b: 1348, light: "day", crowd: "puckcard" },
  { id: 17, a: 1348, b: 1418, light: "day", crowd: "dragcard" },
  { id: 18, a: 1418, b: 1520, light: "day", crowd: "built" },
  { id: 19, a: 1520, b: 1590, light: "day", crowd: "carries" },
  { id: 20, a: 1590, b: 1728, light: "day", crowd: "channel" },
  { id: 21, a: 1728, b: 1806, light: "day", crowd: "bleriot" },
  { id: 22, a: 1806, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 5: 12, 8: 0, 13: 8, 14: 8, 15: 8, 16: 8, 17: 8, 18: 10, 20: 12, 21: 8, 22: 12 };
export const FLASH_AT = 112;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the craft and the boats ----------------
/** the full-size craft: [x, z] rel. to its place (RIVER for 18-19, SEA for 20 and 22), its hover lift (m) and heading
 *  (0 = bow toward -x on the river, toward -z at sea); null when not in the shot */
export type Craft = { at: V3; lift: number; yaw: number; fan: number } | null;
export const craftAt = (id: number, f: number): Craft => {
  const t = f / FPS;
  switch (id) {
    case 18: return { at: [RIVER[0] + STAITHE + 12, D0 + 0.02, RIVER[2] + 12.5], lift: 0, yaw: 0, fan: 0 };
    case 19: return { at: [RIVER[0] + 40 - 0.42 * (f - 1520), D0 + WATER_Y, RIVER[2]], lift: 0.55 + 0.05 * Math.sin(t * 3), yaw: 0, fan: t * 40 };
    case 20: return { at: [SEA[0], D0 + WATER_Y, SEA[2] + 40 - 0.42 * (f - 1590)], lift: 0.55 + 0.08 * Math.sin(t * 2.2), yaw: -Math.PI / 2, fan: t * 40 };
    case 22: return { at: [SEA[0] + 6, D0 + WATER_Y, SEA[2] + BEACH_Z + 70 - 0.3 * (f - 1806)], lift: 0.55 + 0.06 * Math.sin(t * 2.2), yaw: -Math.PI / 2, fan: t * 40 };
    default: return null;
  }
};
/** the hire boats on the river (shots 1-4): x rel. to RIVER for boat k (they drift slowly toward -x) */
export const boatX = (k: number, f: number) => STAITHE + [6, -14, 22, -30, 38][k] - 0.035 * f;
export const BOAT_Z = [-2.5, 2.8, -3.6, 1.6, -1.2];

// ---------------- the posed props ----------------
export type PropPose = { t: number; id: number; f: number; craft: Craft; pan: number; drawer: number; stamp: number; model: number };
const panAt = (id: number, f: number) => (id < 6 ? 0 : id === 6 ? 0 : id === 7 ? smooth((f - W.sinks + 6) / 10) : 1);
const drawerAt = (id: number, f: number) => (id === 11 ? 1 : id === 12 ? 1 - smooth((f - W.locked + 8) / 10) : id === 18 ? smooth((f - W.lifted + 6) / 12) : 0);
export const propPose = (id: number, f: number): PropPose => {
  const t = f / FPS;
  return { t, id, f, craft: craftAt(id, f), pan: panAt(id, f), drawer: drawerAt(id, f), stamp: id === 10 ? smooth((f - W.secret + 6) / 5) : id > 10 ? 1 : 0,
    model: id === 8 ? 0.06 + 0.04 * Math.sin(t * 4) : 0 };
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
/** a camera that creeps in from f0: position, target, field of view, roll */
const cam = (f0: number, pos: V3, look: V3, fov: number, roll = 0, rate = 0.0026, punch = 0.006) =>
  (f: number) => dolly(pos, look, pushK(f, f0, rate, punch), { fov, roll });
const SC = (f0: number) => (f: number) => dolly(CARD_CAM, CARD_AT, pushK(f, f0, 0.0016), { fov: 40 });
const Lb = (d: V3): V3 => add3(ROOM, d), St = (d: V3): V3 => add3(ROOM2, d), L = (d: V3): V3 => add3(RIVER, d), Se = (d: V3): V3 => add3(SEA, d);
/** a camera riding with the craft in shot id: offsets from its centre */
const ride = (id: number, dp: V3, dl: V3, fov: number, roll = 0) => (f: number) => {
  const c = craftAt(id, f)!;
  return { pos: [c.at[0] + dp[0], dp[1] + D0, c.at[2] + dp[2]] as V3, look: [c.at[0] + dl[0], dl[1] + D0, c.at[2] + dl[2]] as V3, fov, roll };
};
/** a slow crane between two positions */
const crane = (f0: number, p0: V3, p1: V3, look: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur);
  return { pos: [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u] as V3, look, fov, roll };
};
const S0 = STAITHE;

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: low over the river as the hire boats crawl past; Cockerell on the staithe, arms folded; closer on "wrong"
  1: [{ f: 0, s: cam(0, L([S0 + 5, 1.4, 11]), L([S0 + 2, 0.7, -2.5]), 44, -0.03, 0.002, 0.004) },
    { f: W.all - 4, cut: true, s: cam(W.all - 4, L([S0 + 1.2, 1.75, 13.6]), L([S0 - 0.4, 1.55, 9.6]), 36, 0.03, 0.003, 0.008) }],
  // 2 his boatyard: the hire boats tied up; Cockerell and his near-empty cash tin
  2: [{ f: 108, s: cam(108, L([S0 - 7, 2.2, 17]), L([S0 - 12, 1.4, 9]), 42, 0.02) }, { f: W.barely - 4, cut: true, s: cam(W.barely - 4, L([S0 - 11.2, 1.6, 13.2]), L([S0 - 12.4, 1.45, 10.2]), 36, -0.03, 0.003, 0.008) }],
  // 3 low on the water beside a rowing boat: the drag lines on its hull
  3: [{ f: 198, s: cam(198, L([S0 + 1, 0.9, 4]), L([S0 - 3, 0.5, -2.5]), 40, -0.03, 0.0008, 0.0015) }],
  // 4 Cockerell on the end of the staithe, the bubble of a boat above the water
  4: [{ f: 278, s: cam(278, L([S0 + 3.2, 1.7, 15.2]), L([S0 + 0.6, 1.9, 9.8]), 40, 0.03) }],
  // 5 the kitchen: the tins on the bench
  5: [{ f: 356, s: cam(356, Lb([-2.6, 1.75, 0.3]), Lb([-1.3, 1.3, -2.6]), 46, -0.03) }],
  // 6 the air goes in: close on the tins and the scales
  6: [{ f: 436, s: cam(436, Lb([-0.6, 1.55, -0.9]), Lb([-0.9, 1.35, -2.75]), 42, 0.03, 0.002, 0.004) }],
  // 7 the pan sinks: close on the scales, then Cockerell's face
  7: [{ f: 496, s: cam(496, Lb([-0.7, 1.25, -1.7]), Lb([-0.9, 1.0, -2.75]), 34, -0.03, 0.003, 0.008) }, { f: W.but - 4, cut: true, s: cam(W.but - 4, Lb([-1.7, 1.5, -0.3]), Lb([-1.9, 1.3, -1.85]), 36, 0.03, 0.003, 0.008) }],
  // 8 the balsa model hovers on the bench; then the office: three officers round it
  8: [{ f: 546, s: cam(546, Lb([-1.6, 1.7, -0.2]), Lb([-2.4, 1.3, -2.7]), 44, 0.03) }, { f: W.shows - 4, cut: true, s: cam(W.shows - 4, St([0.2, 1.8, 4.2]), St([-0.4, 1.4, -0.6]), 44, -0.02) }],
  // 9 the Navy, the Air Force, the Army, each in close-up
  9: [{ f: 660, s: cam(660, St([-1.4, 1.35, 1.4]), St([-1.6, 1.15, -1.4]), 34, 0.03, 0.003, 0.006) },
    { f: W.air3 - 4, cut: true, s: cam(W.air3 - 4, St([-0.3, 1.35, 1.4]), St([-0.4, 1.15, -1.4]), 34, -0.03, 0.003, 0.006) },
    { f: W.army - 4, cut: true, s: cam(W.army - 4, St([0.9, 1.35, 1.4]), St([0.8, 1.15, -1.4]), 34, 0.03, 0.003, 0.006) }],
  // 10 the clerk at his desk, the stamp coming down
  10: [{ f: 796, s: cam(796, St([1.9, 1.45, 2.0]), St([2.3, 1.0, -0.8]), 40, -0.03, 0.003, 0.008) }],
  // 11 the folder in the cabinet drawer, a padlock on it
  11: [{ f: 834, s: cam(834, St([-1.9, 1.5, -0.6]), St([-2.9, 0.9, -2.6]), 38, 0.03) }],
  // 12 the drawer slams; Cockerell's face falls
  12: [{ f: 894, s: cam(894, St([-1.2, 1.55, 1.5]), St([-2.6, 1.2, -2.4]), 42, -0.03, 0.003, 0.006) }],
  13: [{ f: 956, s: SC(956) }],
  14: [{ f: 1052, s: SC(1052) }],
  15: [{ f: 1154, s: SC(1154) }],
  16: [{ f: 1230, s: SC(1230) }],
  17: [{ f: 1344, s: SC(1344) }],
  // 18 1958: the drawer opens; then the full-size craft on the slipway by the staithe, Cockerell beside it
  18: [{ f: 1414, s: cam(1414, St([-1.9, 1.5, -0.6]), St([-2.9, 0.9, -2.6]), 38, 0.03) },
    { f: W.full - 4, cut: true, s: crane(W.full - 4, L([S0 + 4, 1.4, 25]), L([S0 + 2, 4.0, 28]), L([S0 + 12, 1.6, 12.5]), 46, 40, -0.02) }],
  // 19 the craft skims the river past us with four men aboard
  19: [{ f: 1516, s: ride(19, [-12, 2.0, 7.5], [2, 1.4, 0], 46, -0.02) }],
  // 20 the Channel: the craft out at sea, the white cliffs ahead; ride aboard with Cockerell
  20: [{ f: 1586, s: ride(20, [14, 3.2, 12], [0, 1.6, -6], 46, 0.02) }, { f: W.cockerell2 - 4, cut: true, s: ride(20, [6, 3.4, 7], [0, 2.2, 0], 40, -0.03) }],
  21: [{ f: 1724, s: SC(1724) }],
  // 22 golden: the Navy officer on the beach under the cliffs as the craft comes in from the sea
  22: [{ f: 1802, s: cam(1802, Se([-3.2, 1.6, BEACH_Z - 1.5]), Se([3, 1.4, BEACH_Z + 40]), 44, 0.02, 0.0003, 0.0005) },
    { f: W.sea - 4, cut: true, s: cam(W.sea - 4, Se([-1.7, 1.55, BEACH_Z - 1.2]), Se([-2.4, 1.4, BEACH_Z + 2.2]), 40, -0.03, 0.002, 0.004) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.wrong), 0.25], [T(W.barely), 0.15], [T(W.drags), 0.2], [T(W.sinks), 0.35], [T(W.patent), 0.15],
  [T(W.plane), 0.2], [T(W.boat3), 0.2], [T(W.interested), 0.2], [T(W.secret), 0.45], [T(W.locked), 0.35], [T(W.wall), 0.2], [T(W.lifts), 0.25],
  [T(W.lifted), 0.25], [T(W.dover), 0.2], [T(W.sea), 0.3]];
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
  { f: 0, cInf: 3 }, { f: W.all - 4, cInf: 12 }, { f: 108, cInf: 4 }, { f: W.barely - 4, cInf: 12 }, { f: 198, cInf: 6 }, { f: 278, cInf: 11 },
  { f: 356, cInf: 10 }, { f: 436, cInf: 14 }, { f: 496, cInf: 16 }, { f: W.but - 4, cInf: 13 }, { f: 546, cInf: 13 }, { f: W.shows - 4, cInf: 8 },
  { f: 660, cInf: 14 }, { f: 796, cInf: 13 }, { f: 834, cInf: 12 }, { f: 894, cInf: 11 },
  { f: 956, cInf: 10 }, { f: 1414, cInf: 12 }, { f: W.full - 4, cInf: 4 }, { f: 1516, cInf: 3 }, { f: 1586, cInf: 3 }, { f: W.cockerell2 - 4, cInf: 10 },
  { f: 1724, cInf: 10 }, { f: 1802, cInf: 4 }, { f: W.sea - 4, cInf: 12 },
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
  { a: 108, b: W.barely - 4, kit: "crates", pos: L([S0 - 5.2, 0, 15.0]), s: 0.7, yaw: 0.4 },
  { a: 278, b: 360, kit: "post", pos: L([S0 + 2.0, 0, 13.0]), s: 1.0 },
  { a: 356, b: 436, kit: "books", pos: Lb([-0.25, 0.95, -2.6]), s: 0.8, yaw: 0.3 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 1: [60, 420], 2: [60, 420], 19: [50, 420], 20: [80, 700], 22: [80, 700] };
