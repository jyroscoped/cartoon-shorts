// Timeline of "The Sheep Who Flew First": shots timed to the voice words (voice/balloon/words.json, frames = s x 30),
// the balloon's state per shot (hanging empty, filling with smoke, launch, landing, the first human flight) and the
// camera grammar of the Vasa short: smootherstep glides 18-40 f, every hold creeps in, big reframes are cuts,
// impacts are 7-frame kicks.
import type { BalloonPose } from "./envelope";
import { BASKET_DROP } from "./envelope";
export const FPS = 30;
export const TOTAL = 2040;
export const D0 = 6.0; // ground (court) level (m); canal water at y = 0
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};
const T = (f: number) => f / FPS;

// ---------------- key word frames (voice/balloon/words.json) ----------------
export const W = {
  sheep: 81, y1783: 102, brothers: 164, paper: 184, balloon: 247, smoke: 273, smokiest: 320, straw: 383, wool: 402, shoes: 423,
  king: 446, palace: 478, suggestion: 512, criminals: 574, politely: 609, sheep2: 630, duck: 652, rooster: 665, launch: 698, crowd: 733,
  king2: 748, queen: 760, balloon2: 778, smoke2: 804, ropes: 823, go: 838, animals: 866, float: 879, palace2: 898, eight: 917, drift: 941,
  down: 957, alive: 976, well: 1006, rooster2: 1036, hurt: 1053, wing: 1060, luckily: 1074, flight: 1100, unluckily: 1132, sheep3: 1156,
  witnesses: 1177, kick: 1198, takeoff: 1214, see: 1237, smoke3: 1246, heat: 1304, hot: 1328, spreads: 1338, lighter: 1400, cool: 1418,
  pushes: 1438, beach: 1475, pool: 1499, push: 1521, under: 1530, water: 1549, shoves: 1557, up: 1587, so: 1597, shoes2: 1618, fire: 1653,
  animals2: 1674, heroes: 1706, live: 1740, zoo: 1777, two: 1789, humans: 1826, fly: 1836, none: 1861, criminals2: 1877, so2: 1899,
  king3: 1905, criminal: 1925, flight2: 1955, retire: 1987, palace3: 2006,
};

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "none" | "basket" | "court" | "brothers" | "fire" | "king" | "lineup" | "launch" | "royals" | "ropes" | "meadow"
  | "kick" | "fountain" | "shoe" | "pen" | "humans" | "end";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 96, light: "day", crowd: "basket" },
  { id: 2, a: 96, b: 264, light: "day", crowd: "brothers" },
  { id: 3, a: 264, b: 443, light: "day", crowd: "fire" },
  { id: 4, a: 443, b: 594, light: "day", crowd: "king" },
  { id: 5, a: 594, b: 696, light: "day", crowd: "lineup" },
  { id: 6, a: 696, b: 820, light: "day", crowd: "launch" },
  { id: 7, a: 820, b: 915, light: "day", crowd: "ropes" },
  { id: 8, a: 915, b: 1004, light: "day", crowd: "meadow" },
  { id: 9, a: 1004, b: 1072, light: "day", crowd: "meadow" },
  { id: 10, a: 1072, b: 1130, light: "day", crowd: "meadow" },
  { id: 11, a: 1130, b: 1233, light: "day", crowd: "kick" },
  { id: 12, a: 1233, b: 1464, light: "golden", crowd: "none" },
  { id: 13, a: 1464, b: 1595, light: "golden", crowd: "fountain" },
  { id: 14, a: 1595, b: 1668, light: "day", crowd: "shoe" },
  { id: 15, a: 1668, b: 1787, light: "day", crowd: "pen" },
  { id: 16, a: 1787, b: 1897, light: "day", crowd: "humans" },
  { id: 17, a: 1897, b: TOTAL, light: "golden", crowd: "end" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 8: 8, 11: 10, 12: 8, 13: 6, 14: 6, 15: 8, 16: 10, 17: 8 };
export const FLASH_AT = 96;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- places ----------------
export const STAGE = { x: 0, z: -66 };
export const DECK = D0 + 1.4;                  // stage deck top
export const NECK0 = DECK + BASKET_DROP + 1.0; // neck height with the basket standing on the deck
export const KING_AT: V3 = [-24.6, D0 + 1.0, -72];
export const QUEEN_AT: V3 = [-23.0, D0 + 1.0, -72.3];
export const DAIS = { x: -23.8, z: -72.2 };
export const MEADOW = { x: -150, z: -70 };
export const FOUNT = { x: -28, z: -50, r: 3.0, water: D0 + 0.45 };
export const PEN = { x: 32, z: -56, r: 4.2 };
export const CARD_AT: V3 = [-2, 4.2, -8];
export const BRO_AT: [V3, V3] = [[-0.75, DECK, -61.3], [0.75, DECK, -61.5]];
export const LINE_AT: [V3, V3, V3] = [[0, DECK, -60.5], [1.2, DECK, -60.8], [-1.2, DECK, -60.8]]; // sheep, duck, rooster

// ---------------- the balloon's story ----------------
/** smoke filling: the cloth rounds out over shots 2-6 */
const fillAt = (f: number) => lin([[96, 0.04], [264, 0.08], [300, 0.12], [443, 0.5], [594, 0.62], [696, 0.98], [820, 1]], f);
/** height gained after the ropes go (m) */
export const rise = (f: number) => { const t = Math.max(0, T(f - W.go)); return t < 2 ? 1.5 * t * t : 6 + 8 * (t - 2); };
const LAND = W.down;
/** the balloon at frame f in shot id; null = not in this shot */
export const balloonPose = (id: number, f: number): BalloonPose | null => {
  const t = T(f), sway = 0.015 * Math.sin(t * 0.9), base: BalloonPose = { x: STAGE.x, y: NECK0, z: STAGE.z, fill: 1, roll: sway, yaw: 0.3, basket: true, t };
  switch (id) {
    case 1: return { ...base, x: 6 + 0.5 * t, y: 36 + 0.7 * t, z: -64, roll: 0.03 * Math.sin(t * 1.1) };
    case 2: case 3: return { ...base, fill: fillAt(f), basket: false, roll: 0 };
    case 4: return { ...base, fill: fillAt(f), basket: false, roll: 0 };
    case 5: return { ...base, fill: fillAt(f), basket: true, roll: 0 };
    case 6: return { ...base, fill: fillAt(f), roll: 0.006 * Math.sin(t * 2) };
    case 7: return { ...base, y: NECK0 + rise(f), roll: 0.02 * Math.sin(t * 1.3) * clamp01(T(f - W.go)) };
    case 8: {
      // drifting down over the meadow, touching down on "down", settling
      const u = clamp01((f - 915) / (LAND - 915)), land = D0 + BASKET_DROP + 1.0;
      const y = land + 22 * (1 - smooth(u)) ** 1.3 - (f > LAND ? 0.25 * Math.exp(-T(f - LAND) * 4) * Math.sin(T(f - LAND) * 18) : 0);
      return { ...base, x: MEADOW.x - 8 * (1 - u), y, z: MEADOW.z, roll: 0.04 * Math.sin(t * 1.2) * (1 - u), fill: 0.96 };
    }
    case 9: case 10: return { ...base, x: MEADOW.x, y: D0 + BASKET_DROP + 1.0, z: MEADOW.z, fill: 0.9 - 0.15 * clamp01(T(f - 1004) / 4), roll: 0.02 };
    case 11: return { ...base, fill: 0.7, basket: true, roll: 0 };
    case 14: return null;
    case 16: return { ...base, x: -14 + 1.2 * T(f - 1787), y: 40, z: -96, roll: 0.03 * Math.sin(t), basket: true };
    default: return null;
  }
};
/** basket floor height for a balloon pose */
export const basketFloor = (p: BalloonPose) => p.y - BASKET_DROP - 1.0 + 0.08;

// ---------------- the beach ball (shot 13) ----------------
export const ETIENNE_AT: V3 = [FOUNT.x + 0.9, D0, FOUNT.z + 3.3];
export const ballAt = (f: number): V3 => {
  const x = FOUNT.x + 0.3, z = FOUNT.z + 1.7, w = FOUNT.water;
  if (f < W.push - 2) return [x, w + 0.3 + 0.03 * Math.sin(T(f) * 3), z];
  if (f < W.shoves) return [x, w + 0.3 - 0.9 * smooth((f - W.push + 2) / 8), z];
  // shoots up out of the water on "shoves", arcs over and lands on Etienne's head just after "up"
  const hx = ETIENNE_AT[0], hz = ETIENNE_AT[2], hy = D0 + 2.05, f1 = W.up + 1;
  if (f <= f1) {
    const u = (f - W.shoves) / (f1 - W.shoves);
    return [x + (hx - x) * u, w - 0.6 + (hy - w + 0.6) * u + 4.5 * 4 * u * (1 - u), z + (hz - z) * u];
  }
  const v = T(f - f1);
  return [hx + 1.2 * v, hy + 2.6 * v - 6 * v * v, hz + 0.8 * v];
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
const bp = (id: number, f: number) => balloonPose(id, f)!;

// 1: hook. From the court, looking up at the balloon high over the palace; cut to the sheep in the basket on "sheep"
const S1a = (f: number) => { const p = bp(1, f); return dolly([p.x - 26, 12, p.z + 30], [p.x, p.y + 6, p.z], pushK(f, 0, 0.003), { fov: 50, roll: -0.03 }); };
const S1b = (f: number) => { const p = bp(1, f), y = basketFloor(p); return dolly([p.x - 2.4, y + 1.6, p.z + 3.4], [p.x, y + 1.15, p.z], pushK(f, W.sheep - 2, 0.003), { fov: 42, roll: 0.05 }); };
// 2: aerial of the palace court with the empty balloon hanging between its masts; the two brothers (MS); tilt up the cloth
const S2a = (f: number) => dolly([-46, 30, -20], [0, 12, -72], pushK(f, 92, 0.0018), { fov: 48 });
const S2b = (f: number) => dolly([1.6, DECK + 1.75, -53.6], [0, DECK + 1.35, -61.4], pushK(f, W.brothers - 2, 0.0025), { fov: 40, roll: 0.02 });
const S2c = (f: number) => dolly([3.5, DECK + 1.2, -50], [0, DECK + 10, -66], pushK(f, W.balloon - 16, 0.002), { fov: 52, roll: -0.03 });
// 3: smoke pours up through the deck into the balloon; closer on the brothers feeding the fire
const S3a = (f: number) => dolly([-16, 10, -46], [0, 13, -66], pushK(f, 264, 0.0018), { fov: 50 });
const S3b = (f: number) => dolly([2.6, DECK + 2.2, -56.6], [0, DECK + 1.0, -65.0], pushK(f, W.smokiest - 2, 0.002), { fov: 50, roll: 0.03 });
// 4: the king on his dais (palace behind); the convicts bubble on "criminals"
const S4a = (f: number) => dolly([KING_AT[0] + 2.4, D0 + 2.6, KING_AT[2] + 5.6], [KING_AT[0] - 0.1, D0 + 2.4, KING_AT[2]], pushK(f, 443, 0.0022), { fov: 40 });
const S4b = (f: number) => dolly([KING_AT[0] + 3.4, D0 + 2.9, KING_AT[2] + 6.8], [KING_AT[0] + 0.4, D0 + 2.8, KING_AT[2]], pushK(f, W.criminals - 2, 0.002, 0.006, 30), { fov: 42, roll: -0.03 });
// 5: the brothers, polite; then the three animals in a row on the deck
const S5a = (f: number) => dolly([0.9, DECK + 1.6, -55.8], [0, DECK + 1.45, -61.4], pushK(f, 594, 0.003), { fov: 40, roll: -0.02 });
const S5b = (f: number) => dolly([0.3, DECK + 1.25, -54.2], [0, DECK + 0.65, -60.6], pushK(f, W.sheep2 - 2, 0.0022), { fov: 46 });
// 6: launch day: over the crowd to the full balloon; the king and queen; the neck, leaking smoke
const S6a = (f: number) => dolly([-7, 9.6, -35], [0, 17, -66], pushK(f, 696, 0.0018), { fov: 52 });
const S6b = (f: number) => dolly([DAIS.x + 2.0, D0 + 2.6, DAIS.z + 6.4], [DAIS.x, D0 + 2.3, DAIS.z], pushK(f, W.king2 - 2, 0.0025), { fov: 42, roll: 0.02 });
const S6c = (f: number) => dolly([6.5, DECK + 0.4, -53.5], [0, NECK0 + 3, -66], pushK(f, W.balloon2 - 2, 0.0025), { fov: 52, roll: 0.04 });
// 7: the ropes go; the camera follows it up, then cranes out over the palace
const S7a = (f: number) => { const p = bp(7, f); return dolly([9, DECK + 0.6, -49], [0, p.y + 2.5, -66], pushK(f, 820, 0.002), { fov: 54 }); };
const S7b = (f: number) => { const p = bp(7, f); return dolly([-34, 16 + 0.5 * rise(f), -14], [0, p.y + 2, -70], 1, { fov: 50 }); };
// 8-10: the meadow: it comes down; the basket (CU); the rooster and the sheep
const S8a = (f: number) => dolly([MEADOW.x + 22, D0 + 2.4, MEADOW.z + 22], [MEADOW.x, D0 + 10, MEADOW.z], pushK(f, 911, 0.0018), { fov: 52 });
const S9a = (f: number) => dolly([MEADOW.x + 2.4, D0 + 1.55, MEADOW.z + 2.9], [MEADOW.x, D0 + 1.2, MEADOW.z], pushK(f, 1004, 0.0025), { fov: 42 });
const S9b = (f: number) => dolly([MEADOW.x + 1.2, D0 + 1.5, MEADOW.z + 3.0], [MEADOW.x - 0.6, D0 + 1.35, MEADOW.z], pushK(f, W.rooster2 - 4, 0.003), { fov: 38, roll: 0.03 });
const S10a = (f: number) => dolly([MEADOW.x - 0.4, D0 + 1.5, MEADOW.z + 3.4], [MEADOW.x + 0.05, D0 + 1.2, MEADOW.z], pushK(f, 1072, 0.0025), { fov: 40, roll: -0.03 });
// 11: before takeoff (flashback): the sheep kicks the rooster; witnesses gasp
const S11a = (f: number) => dolly([0.2, DECK + 1.1, -55.2], [-0.15, DECK + 0.75, -60.6], pushK(f, 1126, 0.0022), { fov: 48 });
const S11b = (f: number) => dolly([0.6, DECK + 1.2, -54.4], [-0.35, DECK + 0.85, -60.6], pushK(f, W.kick - 4, 0.002, 0.006, 28), { fov: 52, roll: 0.05 });
// 12: the diagram over the golden canal
const S12a = (f: number) => dolly([-9.5, 3.6, -9.5], CARD_AT, pushK(f, 1229, 0.0016), { fov: 40 });
const S12b = (f: number) => dolly([-8.4, 4.0, -9.0], CARD_AT, pushK(f, W.hot - 2, 0.0016), { fov: 40 });
// 13: the fountain: push the ball under, it shoots up
const S13a = (f: number) => dolly([FOUNT.x + 5.0, D0 + 1.9, FOUNT.z + 8.2], [FOUNT.x + 0.4, D0 + 1.2, FOUNT.z + 2.0], pushK(f, 1460, 0.002), { fov: 42 });
const S13b = (f: number) => dolly([FOUNT.x + 6.4, D0 + 2.2, FOUNT.z + 9.6], [FOUNT.x + 0.6, D0 + 2.4, FOUNT.z + 2.4], pushK(f, W.shoves - 4, 0.002), { fov: 48, roll: -0.04 });
// 14: a shoe burning in the fire pit (down through the hole)
const S14a = (f: number) => dolly([2.2, DECK + 2.4, -62.2], [0, D0 + 0.7, -66], pushK(f, 1591, 0.004, 0.007, 30), { fov: 40, roll: 0.04 });
// 15: heroes in the royal zoo
const S15a = (f: number) => dolly([PEN.x - 2.5, D0 + 2.1, PEN.z + 8.8], [PEN.x, D0 + 0.9, PEN.z], pushK(f, 1664, 0.002), { fov: 44 });
// 16: two months later, two men in the basket over the palace
const S16a = (f: number) => { const p = bp(16, f); return dolly([p.x - 22, 34, p.z + 22], [p.x, p.y - 1, p.z], pushK(f, 1783, 0.002), { fov: 46 }); };
const S16b = (f: number) => { const p = bp(16, f), y = basketFloor(p); return dolly([p.x - 3.4, y + 1.6, p.z + 3.4], [p.x, y + 1.4, p.z], pushK(f, W.humans - 2, 0.0025), { fov: 44, roll: -0.03 }); };
// 17: the king realises (golden); the sheep retired on a cushion; pull back over the zoo and the palace
const S17a = (f: number) => dolly([KING_AT[0] + 1.8, D0 + 3.0, KING_AT[2] + 4.4], [KING_AT[0] + 0.2, D0 + 2.9, KING_AT[2]], pushK(f, 1893, 0.0025, 0.004, 30), { fov: 46 });
const S17b = (f: number) => dolly([PEN.x - 1.0, D0 + 1.15, PEN.z + 3.9], [PEN.x + 0.2, D0 + 0.6, PEN.z], pushK(f, W.retire - 2, 0.003), { fov: 40 });
const S17c = (f: number): Shot => dolly([PEN.x - 5, D0 + 4.5, PEN.z + 14], [PEN.x, D0 + 1.0, PEN.z], 1.0 / pushK(f, W.palace3 - 4, 0.006), { fov: 46 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: W.sheep - 2, cut: true, s: S1b }],
  2: [{ f: 92, s: S2a }, { f: W.brothers - 2, cut: true, s: S2b }, { f: W.balloon - 16, dur: 30, s: S2c }],
  3: [{ f: 260, s: S3a }, { f: W.smokiest - 2, cut: true, s: S3b }],
  4: [{ f: 439, s: S4a }, { f: W.criminals - 2, cut: true, s: S4b }],
  5: [{ f: 590, s: S5a }, { f: W.sheep2 - 2, cut: true, s: S5b }],
  6: [{ f: 692, s: S6a }, { f: W.king2 - 2, cut: true, s: S6b }, { f: W.balloon2 - 2, cut: true, s: S6c }],
  7: [{ f: 816, s: S7a }, { f: W.float, dur: 34, s: S7b }],
  8: [{ f: 911, s: S8a }],
  9: [{ f: 1000, s: S9a }, { f: W.rooster2 - 4, dur: 20, s: S9b }],
  10: [{ f: 1068, s: S10a }],
  11: [{ f: 1126, s: S11a }, { f: W.kick - 4, cut: true, s: S11b }],
  12: [{ f: 1229, s: S12a }, { f: W.hot - 2, dur: 30, s: S12b }],
  13: [{ f: 1460, s: S13a }, { f: W.shoves - 4, dur: 20, s: S13b }],
  14: [{ f: 1591, s: S14a }],
  15: [{ f: 1664, s: S15a }],
  16: [{ f: 1783, s: S16a }, { f: W.humans - 2, cut: true, s: S16b }],
  17: [{ f: 1893, s: S17a }, { f: W.retire - 2, cut: true, s: S17b }, { f: W.palace3 - 4, dur: 30, s: S17c }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.sheep), 0.6], [T(W.criminals), 0.5], [T(W.go), 0.6], [T(W.down), 0.8], [T(W.kick), 1.0], [T(W.up), 0.8], [T(W.criminal), 0.6]];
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
  { f: W.sheep - 2, cInf: 10 }, // sheep CU
  { f: 92, cInf: 0 }, // court aerial
  { f: W.brothers - 2, cInf: 12 }, // brothers MS
  { f: W.balloon - 16, cInf: 0 },
  { f: W.smokiest - 2, cInf: 10 }, // fire MS
  { f: 439, cInf: 13 }, // king MS
  { f: 590, cInf: 12 }, // brothers + lineup
  { f: 692, cInf: 0 }, // launch wides
  { f: W.king2 - 2, cInf: 12 }, // royals
  { f: W.balloon2 - 2, cInf: 0 },
  { f: 911, cInf: 0 }, // meadow wide
  { f: 1000, cInf: 11 }, // basket CU
  { f: 1126, cInf: 11 }, // kick
  { f: 1229, cInf: 10 }, // card
  { f: 1460, cInf: 8 }, // fountain
  { f: 1591, cInf: 10 }, // shoe
  { f: 1664, cInf: 9 }, // zoo
  { f: 1783, cInf: 0 }, // humans
  { f: W.humans - 2, cInf: 10 },
  { f: 1893, cInf: 13 }, // king CU
  { f: W.retire - 2, cInf: 10 }, // sheep on its cushion
  { f: W.palace3 - 4, dur: 30, cInf: 2 },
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
  { a: 439, b: 594, kit: "plant_bushDetailed", pos: [KING_AT[0] + 1.6, D0, KING_AT[2] + 3.0], s: 1.1, yaw: 0.4 },
  { a: 1460, b: 1595, kit: "flower_redA", pos: [FOUNT.x + 3.4, D0, FOUNT.z + 6.0], s: 0.7 },
  { a: 1664, b: 1787, kit: "plant_bushLarge", pos: [PEN.x + 3.2, D0, PEN.z + 6.2], s: 1.3 },
];
