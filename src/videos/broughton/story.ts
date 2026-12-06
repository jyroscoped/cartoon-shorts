// Timeline of "Left, Right, Splash" (1831: riflemen marching in step set the Broughton chain bridge bouncing until a
// bolt snaps and a corner drops into the shallow River Irwell): shots timed to the voice words
// (voice/broughton/words.json, frames = s x 30), the deck, tower, bolt, swing and soldiers posed per frame, and the
// camera grammar of the earlier shorts: smootherstep glides, every hold creeps in, big reframes are cuts.
import type { LightName } from "../../engine/lights";
export const FPS = 30;
export const TOTAL = 1990;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/broughton/words.json) ----------------
export const W = {
  some: 0, soldiers: 4, england: 21, helped: 34, wreck: 40, bridge: 45, walking: 74, time: 86,
  its: 102, y1831: 106, manchester: 137, broughton: 168, hangs: 186, iron: 204, chains: 209, over: 222, river: 228,
  seventyfour: 242, riflemen: 256, marching: 270, home: 280, training: 291, four: 309, sideby: 316,
  incharge: 349, young: 366, lieutenant: 373, named: 383, fitzgerald: 388, remember: 415, name: 427,
  they: 440, step: 442, onto: 448, left: 474, right: 483, left2: 491, right2: 500,
  and1: 512, deck: 517, starts: 523, bouncing: 529, exactly: 549, intime: 561, boots: 577,
  sensible: 594, might: 609, stop: 614, these: 632, think: 643, wonderful: 651,
  some2: 670, whistle: 675, tune: 694, stamp: 706, along: 714, make: 734, bounce: 741, more: 755,
  higher: 769, higher2: 778, higher3: 791,
  then: 806, bang: 816, ragged: 838, volley: 848, rifles: 858,
  an: 878, post: 890, topples: 896, one: 918, corner: 923, drops: 932, forty: 962, men: 971, thrown: 982, water: 998, against: 1014, thechains: 1024,
  luckily: 1045, onlyw: 1069, two: 1079, feet: 1083, deep: 1089, nobody: 1108, dies: 1118,
  unluckily: 1140, twenty: 1159, hurt: 1169, broken: 1192, bones: 1202,
  see: 1221, abridge: 1234, own: 1263, natural: 1270, bounce2: 1279,
  works: 1299, childs: 1310, swing: 1321, onesmall: 1341, push: 1352, nothing: 1372,
  but: 1387, timeit: 1389, every: 1397, push2: 1401, justright: 1414, swing2: 1434, climbs: 1442, higher4: 1450, higher5: 1463,
  those: 1478, boots2: 1483, pushing: 1498, together: 1506, rightw: 1523, beat: 1536,
  abadly: 1550, bolt: 1568, snapped: 1574, itwas: 1595, weak: 1601, andthe: 1619, marching2: 1624, finished: 1635, off: 1645,
  soon: 1659, british: 1667, army: 1675, order: 1692, crossing: 1700, brk: 1736, step2: 1741,
  andman: 1753, man: 1757, paid: 1770, build: 1777, bridge3: 1787, his: 1806, wasf: 1819, fitz2: 1823, too: 1838,
  thelt: 1851, lt2: 1853, just: 1866, stomped: 1871, own2: 1884, dads: 1892, bridge4: 1901, into: 1914, river2: 1921,
};

// ---------------- places ----------------
/** the river runs along +x between z = -HW and +HW, water surface WY (about two feet deep over a flat bed) */
export const HW = 11, WY = D0 - 1.45;
/** the chain bridge spans z at x = 0: deck half length L, half width BW, deck level DY, tower top TOPY */
export const L = HW + 0.6, BW = 2.3, DY = D0 + 0.16, TOPY = D0 + 5.2, ANCH = L + 6;
/** feet of someone standing knee deep in the river */
export const WADE = WY - 0.55;
export const SB = -52; // x of the old stone bridge where they "break step"
export const SWING: V3 = [-600, D0, 600], STUDY: V3 = [-900, D0, 340];
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "town" | "road" | "officer" | "stepon" | "bouncing" | "sensible" | "whistle" | "higher" | "bang"
  | "collapse" | "shallow" | "hurt" | "natural" | "swing" | "boots" | "bolt" | "breakstep" | "owner" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 96, light: "day", crowd: "hook" },
  { id: 2, a: 96, b: 238, light: "day", crowd: "town" },
  { id: 3, a: 238, b: 346, light: "day", crowd: "road" },
  { id: 4, a: 346, b: 440, light: "day", crowd: "officer", pool: 0.12 },
  { id: 5, a: 440, b: 512, light: "day", crowd: "stepon" },
  { id: 6, a: 512, b: 594, light: "day", crowd: "bouncing" },
  { id: 7, a: 594, b: 670, light: "day", crowd: "sensible" },
  { id: 8, a: 670, b: 769, light: "day", crowd: "whistle", pool: 0.1 },
  { id: 9, a: 769, b: 806, light: "day", crowd: "higher" },
  { id: 10, a: 806, b: 878, light: "day", crowd: "bang", pool: 0.12 },
  { id: 11, a: 878, b: 1043, light: "day", crowd: "collapse" },
  { id: 12, a: 1043, b: 1138, light: "day", crowd: "shallow" },
  { id: 13, a: 1138, b: 1219, light: "golden", crowd: "hurt" },
  { id: 14, a: 1219, b: 1294, light: "day", crowd: "natural" },
  { id: 15, a: 1294, b: 1476, light: "golden", crowd: "swing" },
  { id: 16, a: 1476, b: 1548, light: "day", crowd: "boots" },
  { id: 17, a: 1548, b: 1655, light: "day", crowd: "bolt", pool: 0.2 },
  { id: 18, a: 1655, b: 1749, light: "golden", crowd: "breakstep" },
  { id: 19, a: 1749, b: 1848, light: "day", crowd: "owner", pool: 0.4 },
  { id: 20, a: 1848, b: TOTAL, light: "golden", crowd: "ending" },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 13: 10, 14: 8, 15: 10, 16: 8, 17: 8, 18: 10, 19: 10, 20: 10 };
export const FLASH_AT = 96;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the posed bridge ----------------
/** frames per bounce = frames per footfall (a full stride is two footfalls) */
export const BEAT = 18;
export const bounceAmp = (id: number, f: number): number => {
  switch (id) {
    case 1: return 0.26 + 0.1 * smooth((f - W.wreck) / 20);
    case 5: return 0.05 * smooth((f - W.left) / 30);
    case 6: return 0.04 + 0.18 * smooth((f - (W.starts - 3)) / 40);
    case 7: return 0.22;
    case 8: return 0.22 + 0.1 * smooth((f - (W.make - 3)) / 24);
    case 9: return 0.32 + 0.16 * smooth((f - 769) / 30);
    case 10: return 0.48 * (1 - 0.7 * smooth((f - (W.bang - 2)) / 20));
    case 11: return 0.14 * (1 - smooth((f - (W.one - 8)) / 14));
    case 17: return f >= W.andthe - 3 ? 0.4 : 0;
    default: return 0;
  }
};
export const bounceAt = (id: number, f: number) => -bounceAmp(id, f) * Math.sin((Math.PI * 2 * f) / BEAT);
/** the iron post at the (+x, +z) corner: 0 upright .. 1 toppled; the deck corner: 0 level .. 1 in the river */
export const topple = (id: number, f: number): number => {
  if (id === 10) return 0.06 * smooth((f - (W.bang - 2)) / 6);
  if (id === 11) return 0.06 + 0.94 * Math.pow(clamp01((f - (W.topples - 6)) / 26), 2);
  return id === 12 || id === 13 || id === 20 ? 1 : 0;
};
export const dropK = (id: number, f: number): number => {
  if (id === 10) return 0.07 * smooth((f - (W.bang - 1)) / 5);
  if (id === 11) return 0.07 + 0.93 * Math.pow(clamp01((f - (W.one - 4)) / 18), 2);
  return id === 12 || id === 13 || id === 20 ? 1 : 0;
};
export const DROP = DY - (WY - 0.3);
export const deckY = (x: number, z: number, id: number, f: number): number => {
  const end = Math.max(0, Math.cos((Math.PI * z) / (2 * L)));
  const wz = Math.pow(clamp01((z + L * 0.45) / (1.45 * L)), 1.5), wx = 0.3 + 0.7 * clamp01((x + BW) / (2 * BW));
  return DY + bounceAt(id, f) * end - DROP * dropK(id, f) * wz * wx;
};
/** the bolt that holds the chain at its ground anchor: 0 whole .. 1 snapped */
export const boltK = (id: number, f: number): number => {
  if (id === 10) return easeOut((f - (W.bang - 2)) / 6);
  if (id === 17) return easeOut((f - (W.snapped - 2)) / 6);
  return id === 11 || id === 12 || id === 13 || id === 20 ? 1 : 0;
};
/** the child's swing: angle (radians) */
export const swingA = (f: number): number => {
  const amp = 0.012 + 0.075 * smooth((f - (W.push - 3)) / 10) * (1 - 0.5 * smooth((f - W.push - 12) / 20))
    + 0.2 * smooth((f - (W.push2 - 3)) / 12) + 0.3 * smooth((f - (W.justright + 2)) / 16) + 0.32 * smooth((f - (W.climbs + 2)) / 18);
  return amp * Math.sin((Math.PI * 2 * (f - (W.push - 3))) / 34);
};

// ---------------- the column ----------------
export const ROWS = 11, LANES = [-1.5, -0.5, 0.5, 1.5], GAP = 1.45;
/** z of the front rank (they march toward -z); NaN = no column in this shot */
export const headZ = (id: number, f: number): number => {
  const s = SHOTS[id - 1], t = (f - s.a) / FPS;
  switch (id) {
    case 1: return -7.0 - 1.1 * t;
    case 3: return 20.5 - 1.35 * t;
    case 4: return 15.6;
    case 5: return L + 0.6 - 1.25 * t;
    case 6: return 1.5 - 1.1 * t;
    case 7: return -3.0 - 1.0 * t;
    case 8: return -4.6 - 1.0 * t;
    case 9: return -7.0 - 1.0 * t;
    case 10: return -8.0 - 1.0 * (Math.min(f, W.bang) - s.a) / FPS;
    case 11: case 12: case 13: case 20: return -8.4;
    case 17: return f >= W.andthe - 3 ? -6.0 - 1.0 * t : NaN;
    default: return NaN;
  }
};
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
export type Man = { i: number; x: number; y: number; z: number; state: "march" | "stand" | "air" | "water"; u: number; land: number };
/** every rifleman of the column posed at (shot, frame): marching in step, or thrown from the dropping corner */
export const column = (id: number, f: number): Man[] => {
  const hz = headZ(id, f), out: Man[] = [];
  if (!isFinite(hz)) return out;
  const after = id === 11 || id === 12 || id === 13 || id === 20;
  for (let r = 0; r < ROWS; r++) for (let l = 0; l < 4; l++) {
    const i = r * 4 + l, x = LANES[l], z = hz + r * GAP + (after ? 0.3 * (hh(i, 1) - 0.5) : 0);
    if (!after) {
      out.push({ i, x, y: Math.abs(z) < L ? deckY(x, z, id, f) : D0 + 0.02, z, state: id === 4 || (id === 10 && f >= W.bang) ? "stand" : "march", u: 0, land: 0 });
      continue;
    }
    const falls = z > -7.0 + 1.5 * (l < 2 ? 1 : 0);
    if (!falls) { if (id !== 11 && z > -L - 3) continue; out.push({ i, x, y: Math.abs(z) < L ? deckY(x, z, id, f) : D0 + 0.02, z, state: "stand", u: 0, land: 0 }); continue; }
    const t0 = W.forty - 12 + 30 * hh(i, 2) + 0.6 * (L - Math.min(L, z)), dur = 20, land = t0 + dur;
    const wx = x + 1.0 + 3.6 * hh(i, 3), wz = Math.max(-1.5, Math.min(HW - 1.2, z + 2.4 * (hh(i, 4) - 0.5)));
    const u = id === 11 ? (f - t0) / dur : 1;
    if (u <= 0) out.push({ i, x, y: deckY(x, z, id, f), z, state: "stand", u: 0, land });
    else if (u < 1) {
      const y0 = deckY(x, z, id, t0);
      out.push({ i, x: x + (wx - x) * u, y: y0 + (WADE - y0) * u * u + 1.3 * Math.sin(Math.PI * u), z: z + (wz - z) * u, state: "air", u, land });
    } else out.push({ i, x: wx, y: WADE, z: wz, state: "water", u: 1, land });
  }
  return out;
};

export type PropPose = { t: number; id: number; f: number; bridge: boolean; swing: number };
export const propPose = (id: number, f: number): PropPose => ({ t: f / FPS, id, f, bridge: id !== 15, swing: id === 15 ? swingA(f) : 0 });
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
const SW = (d: V3): V3 => add3(SWING, d);
const ST = (d: V3): V3 => add3(STUDY, d);
const BOLT: V3 = [2.45, D0 + 0.55, ANCH];
export const BOLT_AT = BOLT;

/** cut keys: [frame, camera] */
const CAMS: Record<number, Key[]> = {
  // 1 hook: the column bouncing the bridge, seen down its length; the boots close
  1: [{ f: 0, s: cam(0, [1.5, 2.45, -17.4], [0, 1.45, -5.5], 44, -0.04, 0.0026, 0.006) }, { f: W.walking - 3, cut: true, s: cam(W.walking - 3, [6.2, 0.95, 5.4], [1.0, 1.05, 0.6], 44, 0.06, 0.003, 0.007) }],
  // 2 1831 Manchester: high over the river and the mills; low under the deck; the chain at the post
  2: [{ f: 90, s: cam(90, [31, 15, 33], [-3, 0.8, -7], 52, -0.02, 0.0024, 0.004) }, { f: W.broughton - 3, cut: true, s: cam(W.broughton - 3, [9.5, 4.2, 25], [0, 1.5, 3], 52, 0.03) }, { f: W.iron - 3, cut: true, s: cam(W.iron - 3, [9.5, 3.2, 20.5], [1.6, 3.0, 9.6], 46, -0.05) }],
  // 3 the column coming down the road: head on; then high on the quarter, four side by side
  3: [{ f: 234, s: cam(234, [1.5, 2.1, 9.2], [0, 1.35, 20], 46, 0.03) }, { f: W.four - 3, cut: true, s: (f) => { const z = headZ(3, f) + 3; return dolly([6.4, 5.8, z - 9.4], [0, 0.8, z], pushK(f, W.four - 3, 0.002, 0.004), { fov: 46, roll: -0.04 }); } }],
  // 4 Lieutenant Fitzgerald
  4: [{ f: 342, s: cam(342, [-1.3, 1.9, 9.6], [0, 1.4, 14.2], 42, -0.03) }, { f: W.remember - 3, cut: true, s: cam(W.remember - 3, [0.75, 1.85, 10.9], [0.02, 1.72, 14.2], 38, 0.05, 0.0026, 0.007) }],
  // 5 onto the bridge; the boots left, right
  5: [{ f: 436, s: cam(436, [7.4, 2.0, 15.6], [0, 1.15, 10.2], 48, 0.03) }, { f: W.left - 3, cut: true, s: cam(W.left - 3, [5.0, 2.15, 6.4], [0.7, 0.75, 10.2], 42, -0.05, 0.003, 0.008) }],
  // 6 the deck bouncing: along it from the bank; low from the water
  6: [{ f: 508, s: cam(508, [8.6, 2.5, 18.5], [0, 0.85, 0], 48, -0.03) }, { f: W.exactly - 3, cut: true, s: cam(W.exactly - 3, [8.2, 0.1, 7.2], [0.4, 0.95, 2.4], 44, 0.04) }],
  // 7 the sensible ones on the bank; the men who think it is wonderful
  7: [{ f: 590, s: cam(590, [10.6, 2.3, 19.2], [4.4, 1.3, 12.6], 44, 0.04) }, { f: W.these - 3, cut: true, s: cam(W.these - 3, [8.0, 2.0, 3.8], [0.4, 1.35, -0.6], 40, -0.04, 0.003, 0.007) }],
  // 8 whistling close; stamping; the bridge answering
  8: [{ f: 666, s: cam(666, [6.1, 1.95, -2.2], [1.1, 1.55, 0.2], 36, 0.04, 0.0028, 0.006) }, { f: W.stamp - 3, cut: true, s: cam(W.stamp - 3, [6.9, 2.7, 6.6], [1.0, 0.95, 1.2], 43, -0.06, 0.003, 0.008) }, { f: W.bounce - 3, cut: true, s: cam(W.bounce - 3, [13, 3.0, 15.5], [0, 0.8, 0], 48, 0.03) }],
  // 9 higher and higher
  9: [{ f: 765, s: cam(765, [8.8, 0.35, 7.4], [0.2, 1.4, -0.6], 48, -0.05, 0.004, 0.011) }],
  // 10 bang: the bolt at the anchor; the faces
  10: [{ f: 802, s: cam(802, [6.4, 2.0, ANCH + 3.6], [2.45, 0.95, ANCH - 0.35], 42, 0.05, 0.003, 0.007) }, { f: W.ragged - 3, cut: true, s: cam(W.ragged - 3, [7.2, 2.0, 5.6], [0.6, 1.3, 1.6], 40, -0.05) }],
  // 11 the post topples; the corner drops; men into the river; the wreck from above
  11: [{ f: 874, s: cam(874, [13.5, 3.2, 23], [1.4, 2.0, 8.5], 48, -0.03, 0.0022, 0.004) }, { f: W.one - 3, cut: true, s: cam(W.one - 3, [12.0, 2.5, 10.2], [0.8, 0.7, 5.6], 46, 0.05) }, { f: W.thrown - 3, cut: true, s: cam(W.thrown - 3, [9.4, -0.1, 8.9], [2.8, 0.05, 4.7], 42, -0.05) }, { f: W.against - 3, cut: true, s: cam(W.against - 3, [13.5, 6.6, 17.5], [1.4, -0.7, 4.6], 46, 0.03) }],
  // 12 knee deep
  12: [{ f: 1039, s: cam(1039, [12.0, 0.9, 11.4], [3.6, -0.55, 5.6], 44, 0.03) }, { f: W.onlyw - 3, cut: true, s: cam(W.onlyw - 3, [9.4, -0.1, 9.6], [4.5, -0.42, 6.4], 38, -0.04, 0.0028, 0.006) }],
  // 13 the hurt, looked after on the bank
  13: [{ f: 1133, s: cam(1133, [9.4, 2.15, L + 8.0], [5.1, 0.82, L + 2.2], 42, -0.02, 0.0024, 0.004) }],
  14: [{ f: 1215, s: SC(1215) }],
  // 15 the swing: a small push; timed pushes; climbing
  15: [{ f: 1289, s: cam(1289, SW([0.4, 2.2, 9.6]), SW([-0.2, 1.9, 0]), 44, 0.02) }, { f: W.but - 3, cut: true, s: cam(W.but - 3, SW([-2.6, 1.7, 9.6]), SW([-0.2, 1.9, 0]), 46, -0.04) }, { f: W.climbs - 3, cut: true, s: cam(W.climbs - 3, SW([1.8, 0.65, 9.4]), SW([0, 2.25, 0]), 48, 0.06) }],
  16: [{ f: 1472, s: SC(1472) }],
  // 17 the bolt; then the boots that finished it
  17: [{ f: 1544, s: cam(1544, [5.2, 1.55, ANCH + 2.9], [2.35, 0.7, ANCH], 38, -0.04, 0.003, 0.006) }, { f: W.itwas - 3, cut: true, s: cam(W.itwas - 3, [4.2, 2.1, ANCH + 1.6], [2.45, 0.62, ANCH - 0.05], 38, 0.06) }, { f: W.andthe - 3, cut: true, s: cam(W.andthe - 3, [7.4, 2.8, 7.8], [0.7, 1.05, 2.2], 43, -0.06, 0.003, 0.008) }],
  // 18 break step on the old stone bridge
  18: [{ f: 1650, s: cam(1650, [SB + 3.4, 4.3, -9.6], [SB - 0.1, 0.9, 3.6], 46, 0.03) }, { f: W.brk - 3, cut: true, s: cam(W.brk - 3, [SB + 5.6, 2.1, -6.4], [SB + 0.3, 1.5, -1.6], 40, -0.06, 0.003, 0.008) }],
  // 19 the man who paid for it
  19: [{ f: 1744, s: cam(1744, ST([2.5, 1.55, 4.2]), ST([0.1, 1.72, -1.3]), 46, -0.03) }, { f: W.his - 3, cut: true, s: cam(W.his - 3, ST([1.55, 1.5, 3.2]), ST([-0.08, 1.65, -1.6]), 47, 0.04, 0.003, 0.007) }],
  // 20 the lieutenant in the river; his father on the bank; the wreck
  20: [{ f: 1843, s: cam(1843, [7.9, 0.3, 4.4], [4.7, 0.0, 7.4], 37, 0.04) }, { f: W.dads - 5, cut: true, s: cam(W.dads - 5, [8.6, 0.55, -0.6], [4.9, 0.8, 9.6], 40, -0.04) }, { f: W.river2 - 3, cut: true, s: (f) => { const u = glide((f - W.river2 + 3) / 60); return dolly([15 + 2 * u, 3.2 + 4.2 * u, -4.5 - 3 * u], [3.7, 1.25, 8.8], pushK(f, W.river2 - 3, 0.0012, 0.003), { fov: 48, roll: 0.03 }); } }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.wreck), 0.35], [T(W.left), 0.2], [T(W.right), 0.2], [T(W.left2), 0.2], [T(W.right2), 0.2], [T(W.stamp), 0.35], [T(W.bang), 0.8], [T(W.corner), 0.7], [T(W.thrown), 0.4], [T(W.snapped), 0.55], [T(W.brk), 0.3], [T(W.fitz2), 0.2], [T(W.river2), 0.35]];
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
  { f: 0, cInf: 4 }, { f: W.walking - 3, cInf: 11 },
  { f: 96, cInf: 0 }, { f: W.broughton - 3, cInf: 4 }, { f: W.iron - 3, cInf: 10 },
  { f: 234, cInf: 10 }, { f: W.four - 3, cInf: 5 },
  { f: 342, cInf: 13 }, { f: W.remember - 3, cInf: 15 },
  { f: 436, cInf: 8 }, { f: W.left - 3, cInf: 12 },
  { f: 508, cInf: 4 }, { f: W.exactly - 3, cInf: 5 },
  { f: 590, cInf: 11 }, { f: W.these - 3, cInf: 12 },
  { f: 666, cInf: 14 }, { f: W.stamp - 3, cInf: 11 }, { f: W.bounce - 3, cInf: 4 },
  { f: 765, cInf: 4 },
  { f: 802, cInf: 13 }, { f: W.ragged - 3, cInf: 11 },
  { f: 874, cInf: 4 }, { f: W.one - 3, cInf: 4 }, { f: W.thrown - 3, cInf: 6 }, { f: W.against - 3, cInf: 3 },
  { f: 1039, cInf: 7 }, { f: W.onlyw - 3, cInf: 13 },
  { f: 1133, cInf: 9 },
  { f: 1215, cInf: 10 },
  { f: 1289, cInf: 9 }, { f: W.but - 3, cInf: 9 }, { f: W.climbs - 3, cInf: 9 },
  { f: 1472, cInf: 10 },
  { f: 1544, cInf: 13 }, { f: W.itwas - 3, cInf: 14 }, { f: W.andthe - 3, cInf: 11 },
  { f: 1650, cInf: 5 }, { f: W.brk - 3, cInf: 12 },
  { f: 1744, cInf: 10 }, { f: W.his - 3, cInf: 12 },
  { f: 1843, cInf: 13 }, { f: W.dads - 5, cInf: 8 }, { f: W.river2 - 3, cInf: 3 },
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
  { a: 96, b: W.broughton - 3, kit: "barrels", pos: [24.5, D0, 28.5], s: 0.9, yaw: 0.4 },
  { a: W.broughton - 3, b: W.iron - 3, kit: "reeds", pos: [12.8, WY, 8.6], s: 1.0 },
  { a: 342, b: W.remember - 3, kit: "post", pos: [-2.5, D0, 12.6], s: 1 },
  { a: 508, b: W.exactly - 3, kit: "crates", pos: [7.4, D0, 15.4], s: 0.75, yaw: 0.5 },
  { a: 590, b: W.these - 3, kit: "post", pos: [8.9, D0, 15.6], s: 0.9 },
  { a: 874, b: W.one - 3, kit: "barrels", pos: [10.4, D0, 18.4], s: 0.8, yaw: 1.1 },
  { a: 1133, b: 1219, kit: "crates", pos: [8.9, D0, L + 5.8], s: 0.7, yaw: 0.3 },
];
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = {
  1: [24, 220], 2: [40, 330], 3: [26, 240], 6: [24, 230], 9: [24, 230], 11: [26, 250], 20: [32, 300],
};
