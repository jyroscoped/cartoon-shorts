// Timeline of "The Pendulum That Never Turned" (1851: Leon Foucault hangs a ball on a wire in his cellar, then at the
// Paris Observatory, then from the dome of the Pantheon; a pin scratches the sand ring and each new line lands a little
// to the right; the yo-yo on an office chair; the line goes round in about 32 hours in Paris; in 2010 the original
// ball's wire snaps in the museum and it crashes into the marble floor): shots timed to the voice words
// (voice/pendulum/words.json, frames = s x 30), the pendulums posed per frame, and the camera grammar of the earlier
// shorts: smootherstep glides, every hold creeps in, big reframes are cuts, impacts are 7-frame kicks.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 2040;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/pendulum/words.json) ----------------
export const W = {
  how: 0, prove: 10, floor: 19, feet: 37, spinning: 45,
  y1851: 64, french: 98, physicist: 106, leon: 124, foucault: 134, idea: 158,
  hang: 175, heavy: 180, ball: 188, wire: 211, swing: 237,
  first: 252, tried: 262, cellar: 278, then: 300, paris: 313, observatory: 323,
  then2: 350, went: 355, big: 361, pantheon: 379, giant: 397, domed: 409, building: 418, paris2: 430,
  wire2: 450, sixtyseven: 460, metres: 479, long: 488, twentyeight: 511, kilo: 524, ball2: 535, pin: 548, underneath: 556,
  sent: 578, invitations: 590, invited: 628, see: 643, earth: 652, turn: 658,
  under: 673, ball3: 678, ring: 694, sand: 703, each: 725, swing2: 730, pin2: 742, scratched: 749, line: 763,
  but: 778, new: 789, line2: 793, landed: 810, tiny: 820, bit: 831, right: 842, last: 852,
  nobody: 871, touched: 883, just: 905, kept: 910, turning: 916,
  luckily: 934, pendulum: 950, exactly: 980, pendulums: 1002, do: 1020,
  unluckily: 1032, meant: 1057, everyone: 1063, watching: 1073, one: 1092, turning2: 1108,
  you: 1124, once: 1132, starts: 1147, swinging: 1156, keeps: 1178, swinging2: 1185, same: 1195, way: 1205,
  spin: 1215, slowly: 1220, office: 1238, chair: 1247, holding: 1265, swinging3: 1276, yoyo: 1288,
  yoyo2: 1309, keeps2: 1321, swing3: 1331, its: 1351, you2: 1356, chair2: 1370, going: 1378, round: 1388,
  pantheon2: 1405, chair3: 1424, and2: 1443, chair4: 1448, paris3: 1460,
  paris4: 1481, line3: 1498, round2: 1528, about: 1539, thirtytwo: 1546, hours: 1563,
  people: 1580, told: 1597, earth2: 1606, spins: 1612, now: 1632, watch: 1643, scratch: 1655, scratch2: 1674,
  original: 1696, ball4: 1707, retired: 1723, museum: 1739,
  then3: 1758, y2010: 1767, wire3: 1793, snapped: 1803, crashed: 1828, marble: 1846, floor2: 1856,
  hundred: 1872, fifty: 1887, years: 1896, proving: 1908, floor3: 1921, moving: 1934, end: 1965, floor4: 1978, won: 1988,
};

// ---------------- places ----------------
/** a Paris square (houses round it, the Pantheon's portico and dome on its north side at z = PZ) */
export const SQ: V3 = [0, D0, 0];
export const PZ = -40;
/** the Pantheon inside: a round hall of radius PR, walls to PWH, a hemispherical dome on them; the pendulum hangs from
 *  the crown, the sand ring (radius RING) and its rail (RAIL) in the middle of the floor */
export const PAN: V3 = [400, D0, -800];
export const PR = 26, PWH = 34, RING = 3.0, RAIL = 5.4;
export const PIVOT_Y = PWH + PR - 1.5;
/** interiors (one plan, different dressing): the cellar, the Observatory hall, the office, the museum */
export const ROOM: V3 = [-900, D0, -700], ROOM2: V3 = [-900, D0, -300], ROOM3: V3 = [-900, D0, -1100], ROOM4: V3 = [-900, D0, -1500];
export const ROOM_H = 4, OBS_H = 9, MUS_H = 8;
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];

// ---------------- the pendulums ----------------
/** a pendulum: pivot, wire length, swing angle (rad), plane direction angle (rad, about y), ball radius */
export type Pend = { pivot: V3; len: number; phi: number; theta: number; r: number; fall?: number } | null;
export type Poses = { big: Pend; small: Pend; lines: number; chair: number; yoyo: number; spin: number; crack: number };
const NOP: Poses = { big: null, small: null, lines: 0, chair: 0, yoyo: 0, spin: 0, crack: 0 };
/** the Pantheon pendulum: a cartoon 4 s swing (the real one took 16 s), amplitude ~2.6 m at the floor; the plane turns
 *  clockwise seen from above (theta falls) one notch per half-swing from W.ring */
export const BIG_T = 4.0, BIG_LEN = PIVOT_Y - 1.0, BIG_A = 2.6 / BIG_LEN, NOTCH = 0.06;
export const THETA0 = 0.25;
const SWING0 = W.ring - 30;
export const bigTheta = (f: number) => THETA0 - NOTCH * Math.max(0, Math.floor((f - SWING0) / (BIG_T * FPS / 2)));
/** scratch lines in the sand: one per half-swing since SWING0 (the ring is swept clean before) */
export const linesAt = (f: number) => (f < SWING0 ? 0 : 1 + Math.floor((f - SWING0) / (BIG_T * FPS / 2)));
const bigAt = (f: number, amp = 1): Pend => ({ pivot: [PAN[0], D0 + PIVOT_Y, PAN[2]], len: BIG_LEN, phi: amp * BIG_A * Math.sin((2 * Math.PI * f) / (BIG_T * FPS)), theta: bigTheta(f), r: 0.42 });
/** the room pendulums: cellar (2.6 m), observatory (8 m), museum (5 m) */
const smallAt = (o: V3, h: number, len: number, f: number, f0: number, amp: number, per: number, r = 0.22): Pend => {
  const a = amp * smooth((f - f0) / 20);
  return { pivot: [o[0], D0 + h - 0.05, o[2] - 0.6], len, phi: a * Math.sin((2 * Math.PI * Math.max(0, f - f0)) / (per * FPS)), theta: 0.5, r };
};
export const posesAt = (id: number, f: number): Poses => {
  switch (id) {
    case 1: return { ...NOP, big: bigAt(f, 0), lines: 0 };
    case 2: return NOP;
    case 3: return { ...NOP, small: smallAt(ROOM, ROOM_H, 2.6, f, W.swing - 6, 0.5, 2.4) };
    case 4: return { ...NOP, small: smallAt(ROOM, ROOM_H, 2.6, f, 150, 0.5, 2.4) };
    case 5: return { ...NOP, small: smallAt(ROOM2, OBS_H, 7.6, f, 200, 0.28, 3.4, 0.3) };
    case 6: return NOP;
    case 7: case 8: return { ...NOP, big: bigAt(f), lines: 0 };
    case 9: case 10: case 11: case 12: case 13: case 19: return { ...NOP, big: bigAt(f), lines: linesAt(f), spin: id === 13 ? smooth((f - 1030) / 90) : 0 };
    case 15: return { ...NOP, chair: (f - 1212) * 0.012, yoyo: 1 };
    case 20: return { ...NOP, small: smallAt(ROOM3, MUS_H, 5.2, f, 0, 0.06, 3.0, 0.42) };
    case 21: {
      const p = smallAt(ROOM3, MUS_H, 5.2, f, 0, 0.06, 3.0, 0.42)!;
      return { ...NOP, small: { ...p, fall: Math.max(0, f - W.snapped) }, crack: f >= W.crashed - 2 ? 1 : 0 };
    }
    case 22: return { ...NOP, small: { ...smallAt(ROOM3, MUS_H, 5.2, f, 0, 0, 3.0, 0.42)!, fall: 999 }, crack: f >= W.won - 2 ? 2 : 1 };
    default: return NOP;
  }
};
/** the ball's centre (and the pin's tip below it) */
export const ballOf = (p: NonNullable<Pend>): V3 => {
  const s = Math.sin(p.phi), c = Math.cos(p.phi);
  return [p.pivot[0] + p.len * s * Math.cos(p.theta), p.pivot[1] - p.len * c, p.pivot[2] - p.len * s * Math.sin(p.theta)];
};
/** where a falling museum ball is (fall = frames since the snap): drops to the floor by W.crashed, a small bounce */
export const fallOf = (p: NonNullable<Pend>, n: number): V3 => {
  const b = ballOf({ ...p, phi: 0 }), h0 = b[1] - (D0 + p.r), tHit = W.crashed - W.snapped;
  if (n <= tHit) return [b[0], b[1] - h0 * (n / tHit) ** 2, b[2]];
  const k = n - tHit, bounce = k < 12 ? 0.35 * Math.sin((Math.PI * k) / 12) : 0, roll = 0.6 * smooth(k / 40);
  return [b[0] + roll, D0 + p.r + bounce, b[2] + 0.2 * roll];
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "idea" | "hang" | "cellar" | "obs" | "outside" | "wire" | "invite" | "ring" | "right" | "nobody" | "luckily"
  | "unluckily" | "keepcard" | "chair" | "chaircard" | "pariscard" | "hourscard" | "watch" | "museum" | "snap" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 62, light: "day", crowd: "hook", pool: 0.3 },
  { id: 2, a: 62, b: 170, light: "day", crowd: "idea", pool: 0.3 },
  { id: 3, a: 170, b: 250, light: "day", crowd: "hang", pool: 0.3 },
  { id: 4, a: 250, b: 298, light: "day", crowd: "cellar", pool: 0.3 },
  { id: 5, a: 298, b: 345, light: "day", crowd: "obs", pool: 0.3 },
  { id: 6, a: 345, b: 445, light: "day", crowd: "outside" },
  { id: 7, a: 445, b: 575, light: "day", crowd: "wire", pool: 0.3 },
  { id: 8, a: 575, b: 670, light: "day", crowd: "invite" },
  { id: 9, a: 670, b: 775, light: "day", crowd: "ring", pool: 0.3 },
  { id: 10, a: 775, b: 865, light: "day", crowd: "right", pool: 0.3 },
  { id: 11, a: 865, b: 930, light: "day", crowd: "nobody", pool: 0.3 },
  { id: 12, a: 930, b: 1028, light: "day", crowd: "luckily", pool: 0.3 },
  { id: 13, a: 1028, b: 1120, light: "day", crowd: "unluckily", pool: 0.3 },
  { id: 14, a: 1120, b: 1212, light: "day", crowd: "keepcard" },
  { id: 15, a: 1212, b: 1300, light: "day", crowd: "chair", pool: 0.3 },
  { id: 16, a: 1300, b: 1400, light: "day", crowd: "chaircard" },
  { id: 17, a: 1400, b: 1477, light: "day", crowd: "pariscard" },
  { id: 18, a: 1477, b: 1578, light: "day", crowd: "hourscard" },
  { id: 19, a: 1578, b: 1690, light: "day", crowd: "watch", pool: 0.3 },
  { id: 20, a: 1690, b: 1755, light: "day", crowd: "museum", pool: 0.3 },
  { id: 21, a: 1755, b: 1866, light: "day", crowd: "snap", pool: 0.3 },
  { id: 22, a: 1866, b: TOTAL, light: "golden", crowd: "ending", pool: 0.3 },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 8, 5: 10, 6: 12, 7: 12, 8: 10, 9: 10, 14: 10, 15: 10, 16: 8, 17: 8, 18: 8, 19: 10, 20: 14, 22: 16 };
export const FLASH_AT = 62;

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
const R = (o: V3) => (d: V3): V3 => add3(o, d);
const Rm = R(ROOM), Ro = R(ROOM2), Ru = R(ROOM3), Rf = R(ROOM4), Pn = R(PAN), Sq = R(SQ);
/** a slow crane between two positions */
const crane = (f0: number, p0: V3, p1: V3, look0: V3, look1: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur), L = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  return { pos: L(p0, p1), look: L(look0, look1), fov, roll };
};
/** straight down on the sand ring, turning slowly about the view axis (roll) */
const topDown = (f0: number, h: number, fov: number, roll0: number, droll: number) => (f: number) =>
  ({ pos: Pn([0.001, h * pushK(f, f0, 0.0012) + 1, 0.01]) as V3, look: Pn([0, 0, 0]), fov, roll: roll0 + droll * (f - f0) });

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: straight down on Foucault standing on the Pantheon floor, the picture slowly turning about him
  1: [{ f: 0, s: (f) => ({ pos: Pn([5.4, 1.5, 7.4 - 0.012 * f]), look: Pn([3.2, 1.5, 2.4]), fov: 50, roll: -0.08 + 0.003 * f }) }],
  // 2 the cellar: Foucault at his bench by candlelight; the idea
  2: [{ f: 58, s: cam(58, Rm([-1.2, 1.5, 2.6]), Rm([-1.6, 1.2, -1.6]), 46, 0.03, 0.002, 0.005) }],
  // 3 he hangs a ball from the beam and lets it go
  3: [{ f: 166, s: cam(166, Rm([1.4, 1.6, 2.8]), Rm([0.45, 1.4, -0.5]), 50, -0.03, 0.002, 0.004) }],
  // 4 wide in the cellar, the ball swinging past him
  4: [{ f: 246, s: cam(246, Rm([-2.6, 1.2, 3.2]), Rm([0.4, 1.4, -0.8]), 50, 0.02, 0.0018, 0.004) }],
  // 5 the Observatory hall: a taller wire
  5: [{ f: 294, s: cam(294, Ro([2.4, 1.4, 3.7]), Ro([-0.1, 3.0, -0.9]), 62, -0.03, 0.0018, 0.004) }],
  // 6 the Pantheon from the square: a crane up from the crowd to the dome
  6: [{ f: 341, s: crane(341, Sq([6, 1.6, 30]), Sq([2, 8, 48]), Sq([0, 6, PZ]), Sq([0, 24, PZ - 20]), 54, 96, 0.02) }],
  // 7 inside: down the wire from the crown to the ball; cut at "pin" to the ball and its pin over the sand
  7: [{ f: 441, s: crane(441, Pn([11, 27, 19]), Pn([6, 5, 12]), Pn([0, 1, 0]), Pn([0, 1.5, 0]), 50, 90, 0.03) },
    { f: W.pin - 4, cut: true, s: (f) => { const b = ballOf(posesAt(7, f).big!); return { pos: [b[0] * 0.5 + PAN[0] * 0.5 + 0.6, D0 + 0.8, PAN[2] + 3.4] as V3, look: [b[0], b[1] - 0.25, b[2]] as V3, fov: 44, roll: -0.03 }; } }],
  // 8 the square: Foucault hands out invitations to gentlemen in top hats
  8: [{ f: 571, s: cam(571, Sq([-3.5, 1.5, -18]), Sq([1.2, 1.4, -27]), 46, 0.03, 0.002, 0.005) }],
  // 9 the ring from above: the pin scratches a line on each swing
  9: [{ f: 666, s: topDown(666, 9, 46, 0.0, 0.0) }],
  // 10 closer from above: the lines fan clockwise
  10: [{ f: 771, s: cam(771, Pn([1.4, 6.0, 5.2]), Pn([0, 0.2, -0.6]), 52, 0.02, 0.0016, 0.004) }],
  // 11 the crowd at the rail, nobody touching
  11: [{ f: 861, s: cam(861, Pn([0.5, 1.6, 9.0]), Pn([0, 1.2, -4.0]), 50, 0.02, 0.002, 0.004) }],
  // 12 Foucault beaming beside the rail, the ball sweeping past
  12: [{ f: 926, s: cam(926, Pn([3.4, 1.0, 9.6]), Pn([1.8, 1.7, 5.6]), 44, -0.03, 0.0018, 0.004) }],
  // 13 unluckily: high over the floor, the whole hall with its crowd turning under the swing
  13: [{ f: 1024, s: (f) => { const a = 0.9 * smooth((f - 1030) / 90), d = 17 - 0.02 * (f - 1024); return { pos: Pn([d * Math.sin(a), 12, d * Math.cos(a)]), look: Pn([0, 1.0, 0]), fov: 50, roll: 0.04 }; } }],
  14: [{ f: 1116, s: SC(1116) }],
  // 15 the office: a boy on a spinning office chair with a swinging yo-yo
  15: [{ f: 1208, s: cam(1208, Rf([0.6, 1.3, 3.4]), Rf([0, 1.0, 0]), 46, 0.02, 0.0018, 0.004) }],
  16: [{ f: 1296, s: SC(1296) }],
  17: [{ f: 1396, s: SC(1396) }],
  18: [{ f: 1473, s: SC(1473) }],
  // 19 people watching at the rail; cut at "scratch" to the pin on the sand
  19: [{ f: 1574, s: cam(1574, Pn([-1.2, 1.5, 8.6]), Pn([0.3, 1.2, -4.0]), 48, 0.03, 0.002, 0.004) },
    { f: W.scratch - 4, cut: true, s: cam(W.scratch - 4, Pn([2.2, 0.55, 2.2]), Pn([0, 0.15, 0]), 44, 0.03, 0.002, 0.004) }],
  // 20 the museum: the ball hangs over the marble; the curator dusts
  20: [{ f: 1686, s: cam(1686, Ru([2.6, 1.4, 3.4]), Ru([0, 2.0, -0.6]), 50, -0.02, 0.0018, 0.004) }],
  // 21 the wire snaps: low by the floor as it drops
  21: [{ f: 1751, s: cam(1751, Ru([-2.0, 0.9, 3.2]), Ru([0, 1.6, -0.6]), 52, 0.03, 0.0016, 0.004) }],
  // 22 golden: the ball in its dent, the curator kneeling; the crack runs on "won"
  22: [{ f: 1862, s: cam(1862, Ru([2.4, 1.5, 3.8]), Ru([0.4, 0.7, -0.3]), 52, -0.03, 0.0012, 0.003) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.spinning), 0.2], [T(W.idea), 0.25], [T(W.big), 0.35], [T(W.pin), 0.2], [T(W.invited), 0.2],
  [T(W.right), 0.3], [T(W.touched), 0.2], [T(W.unluckily), 0.25], [T(W.chair4), 0.2], [T(W.hours), 0.2], [T(W.spins), 0.2],
  [T(W.snapped), 0.35], [T(W.crashed), 0.7], [T(W.won), 0.35]];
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
  { f: 0, cInf: 3 }, { f: 58, cInf: 8 }, { f: 166, cInf: 8 }, { f: 246, cInf: 5 }, { f: 294, cInf: 5 }, { f: 341, cInf: 2 },
  { f: 441, cInf: 3 }, { f: W.pin - 4, cInf: 12 }, { f: 571, cInf: 7 }, { f: 666, cInf: 2 }, { f: 771, cInf: 2 }, { f: 861, cInf: 6 },
  { f: 926, cInf: 8 }, { f: 1024, cInf: 2 }, { f: 1116, cInf: 10 }, { f: 1208, cInf: 8 }, { f: 1296, cInf: 10 }, { f: 1574, cInf: 6 },
  { f: W.scratch - 4, cInf: 10 }, { f: 1686, cInf: 6 }, { f: 1751, cInf: 6 }, { f: 1862, cInf: 8 },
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
  { a: 58, b: 170, kit: "books", pos: Rm([-0.6, 0.95, 1.5]), s: 0.8, yaw: 0.4 },
  { a: 571, b: 670, kit: "barrels", pos: Sq([-2.2, 0, -20]), s: 1.0, yaw: 0.8 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 6: [80, 600], 8: [80, 600], 1: [200, 2000], 7: [200, 2000], 9: [200, 2000], 10: [200, 2000], 11: [200, 2000], 12: [200, 2000], 13: [200, 2000], 19: [200, 2000] };
