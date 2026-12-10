import type { LightName } from "../../engine/lights";
// Timeline of "How Duct Tape Saved Apollo 13" (April 1970: an oxygen tank explodes on the way to the Moon, the crew of
// three take refuge in the lunar lander, its round carbon dioxide filters fill up, the main ship's spares are square;
// in Houston Ed Smylie's team tapes an adapter together from bags, hoses, a flight plan cover and duct tape, the crew
// builds the "mailbox", and they splash down safely in the Pacific): shots timed to the voice words
// (voice/apollo/words.json, frames = s x 30), the props posed per frame (the explosion, the canisters, the table, the
// adapter, the capsule and its parachutes), and the camera grammar of the earlier shorts: smootherstep glides, every
// hold creeps in, big reframes are cuts, impacts are 7-frame kicks. The spacecraft flies along its own x axis at SPACE
// (the sky is black with stars there); the lander's cabin (CAB) and Mission Control (MC) are rooms; the Pacific is OCEAN.
export const FPS = 30;
export const TOTAL = 1935;
export const D0 = 0.2; // ground level (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const T = (f: number) => f / FPS;
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- key word frames (voice/apollo/words.json) ----------------
export const W = {
  apollo: 0, crew: 16, poisoning: 34, breathing: 61, april: 79, seventy: 97, oxygen: 122, tank: 135,
  exploded: 141, moon: 172, survive: 189, three: 213, crawled: 236, tiny: 255, lander: 268, lifeboat: 305,
  problem: 323, built: 351, two: 359, people: 364, two2: 385, days: 389, breath: 412, puffs: 424, carbon: 431,
  cabin: 465, filters: 481, lithium: 502, soak: 527, sponge: 555, soaking: 569, spill: 582, full: 602,
  sponge2: 609, stops: 619, filters2: 662, filling: 675, fast: 686, back: 705, main: 713, ship: 719, plenty: 739,
  spare: 751, filters3: 758, square: 782, holes: 813, round: 824, literal: 843, square2: 850, peg: 858,
  round2: 874, hole: 881, houston: 897, engineer: 918, smylie: 935, team: 954, gathered: 967, things: 981,
  board: 1007, plastic: 1021, bags: 1031, hoses: 1050, cardboard: 1076, cover: 1089, plan: 1104, roll: 1122,
  grey: 1134, duct: 1142, tape: 1148, taped: 1162, together: 1168, box: 1177, wrapped: 1191, square3: 1208,
  filter: 1216, fed: 1238, round3: 1252, hose: 1261, tested: 1285, ground: 1303, worked: 1325, mission: 1343,
  control: 1349, read: 1361, steps: 1369, crew2: 1385, piece: 1410, tape2: 1417, time: 1430, astronauts2: 1449,
  built2: 1462, nicknamed: 1479, mailbox: 1495, switched: 1514, on: 1523, air: 1540, cleaning: 1554, again: 1571,
  days2: 1584, three2: 1605, splashed: 1612, safely: 1628, pacific: 1644, three3: 1660, lives: 1665, saved: 1680,
  cover2: 1707, bags2: 1738, lot: 1752, tape3: 1760, lander3: 1778, built3: 1798, two3: 1807, people2: 1812,
  two4: 1822, days3: 1827, carried: 1844, three4: 1851, people3: 1857, four: 1874,
};

// ---------------- places ----------------
/** the spacecraft (its centre), the lander's cabin floor centre, Mission Control's floor centre, the splashdown */
export const SPACE: V3 = [0, 2000, 0];
export const CAB: V3 = [-900, D0, -700];
export const MC: V3 = [900, D0, -700];
export const OCEAN: V3 = [0, D0, 2600];
export const ROOM_H = 3.6;
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];
/** the build table in Houston (its top centre) */
export const TABLE: V3 = [MC[0], MC[1] + 0.86, MC[2] + 2.4];

// ---------------- the props ----------------
/** boom: the explosion (0 before, 1 after the panel blew); shake: shudder; drift, spin: the ship's slow motion;
 *  lmSolo: the lander alone (jettisoned); warn: the cabin's warning lamp; square: the square canister shown (pop 0..1);
 *  items: things on the table (0..4, each pops in on its word); build: the adapter taking shape (0..1); adapter: the
 *  mailbox on the cabin wall (0..1); fan: its fan running; chute: the capsule's descent (0 high .. 1 on the water);
 *  splash: the splash (0..1); slack: the chutes falling away after splashdown */
export type Poses = { boom: number; shake: number; drift: number; spin: number; lmSolo: boolean; warn: number; square: number; items: number; build: number;
  adapter: number; fan: number; chute: number; splash: number; slack: number };
const P0: Poses = { boom: 0, shake: 0, drift: 0, spin: 0, lmSolo: false, warn: 0, square: 0, items: 0, build: 0, adapter: 0, fan: 0, chute: 0, splash: 0, slack: 0 };
const ramp = (f: number, a: number, len: number) => clamp01((f - a) / len);
export const posesAt = (id: number, f: number): Poses => {
  const p: Poses = { ...P0, drift: (f - 74) * 0.004 };
  if (f >= W.exploded - 1) p.boom = 1;
  if (id === 2) p.shake = Math.max(0, 1 - Math.abs(f - W.exploded - 8) / 22) * (f >= W.exploded - 1 ? 1 : 0);
  if (id === 2 && f >= W.exploded) p.spin = 0.25 * smooth((f - W.exploded) / 40);
  if (id === 3 || id === 9) p.spin = 0.25;
  if (id === 1 || id === 6) p.warn = 1;
  if (id === 10) p.square = ramp(f, W.square - 4, 8);
  if (id === 13) p.items = ramp(f, W.bags - 3, 7) + ramp(f, W.hoses - 3, 7) + ramp(f, W.cover - 3, 7) + ramp(f, W.tape - 3, 7);
  if (id === 13) p.items = Math.min(4, p.items);
  if (id === 14) p.build = 0.2 * (ramp(f, W.taped - 3, 7) + ramp(f, W.box - 3, 7) + ramp(f, W.wrapped - 3, 7) + ramp(f, W.hose - 6, 7) + ramp(f, W.round3 - 10, 7));
  if (id === 15 || id === 16) p.build = 1;
  if (id === 17) p.adapter = Math.min(1, (1 / 6) * (ramp(f, W.tape2 - 3, 6) + ramp(f, W.time - 3, 6) + ramp(f, W.built2 - 3, 6) + ramp(f, W.nicknamed - 3, 6) + ramp(f, W.mailbox - 8, 6) + ramp(f, W.mailbox, 6)) + 0.001);
  if (id === 17) p.fan = f >= W.switched + 4 ? 1 : 0;
  if (id === 18) { p.adapter = 1; p.fan = 1; }
  if (id === 19) { p.chute = smooth((f - 1582) / (W.splashed - 1582)) ; p.splash = f >= W.splashed ? clamp01((f - W.splashed) / 26) : 0; }
  if (id === 19 && f >= W.splashed) p.chute = 1;
  if (id === 19) p.slack = f >= W.splashed ? clamp01((f - W.splashed - 6) / 40) : 0;
  if (id === 20) { p.chute = 1; p.slack = 1; }
  if (id === 21) { p.lmSolo = true; p.drift = 0; p.slack = clamp01((f - 1771) / (TOTAL - 1771)); }
  return p;
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "flight" | "lmclose" | "crawl" | "problemcard" | "breathe" | "spongecard" | "fullcard" | "mainship" | "square"
  | "pegcard" | "houston" | "table" | "build" | "test" | "capcom" | "mailbox" | "clean" | "splash" | "raft" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; grey?: boolean; space?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 74, light: "day", crowd: "hook", pool: 0.3 },
  { id: 2, a: 74, b: 187, light: "day", crowd: "flight", space: true, sunAz: 120, sunEl: 25 },
  { id: 3, a: 187, b: 236, light: "day", crowd: "lmclose", space: true, sunAz: 115, sunEl: 30 },
  { id: 4, a: 236, b: 321, light: "day", crowd: "crawl", pool: 0.3 },
  { id: 5, a: 321, b: 405, light: "day", crowd: "problemcard" },
  { id: 6, a: 405, b: 479, light: "day", crowd: "breathe", pool: 0.3 },
  { id: 7, a: 479, b: 596, light: "day", crowd: "spongecard" },
  { id: 8, a: 596, b: 703, light: "day", crowd: "fullcard" },
  { id: 9, a: 703, b: 775, light: "day", crowd: "mainship", space: true, sunAz: 125, sunEl: 25 },
  { id: 10, a: 775, b: 840, light: "day", crowd: "square", pool: 0.3 },
  { id: 11, a: 840, b: 893, light: "day", crowd: "pegcard" },
  { id: 12, a: 893, b: 1019, light: "day", crowd: "houston", pool: 0.3 },
  { id: 13, a: 1019, b: 1158, light: "day", crowd: "table", pool: 0.3 },
  { id: 14, a: 1158, b: 1278, light: "day", crowd: "build", pool: 0.3 },
  { id: 15, a: 1278, b: 1341, light: "day", crowd: "test", pool: 0.3 },
  { id: 16, a: 1341, b: 1401, light: "day", crowd: "capcom", pool: 0.3 },
  { id: 17, a: 1401, b: 1534, light: "day", crowd: "mailbox", pool: 0.3 },
  { id: 18, a: 1534, b: 1582, light: "day", crowd: "clean", pool: 0.3 },
  { id: 19, a: 1582, b: 1658, light: "day", crowd: "splash", sunAz: 140, sunEl: 40 },
  { id: 20, a: 1658, b: 1771, light: "day", crowd: "raft", sunAz: 150, sunEl: 35 },
  { id: 21, a: 1771, b: TOTAL, light: "day", crowd: "ending", space: true, sunAz: 110, sunEl: 30 },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 0, 5: 10, 6: 10, 7: 10, 9: 12, 10: 12, 11: 10, 12: 14, 17: 12, 19: 16, 21: 16 };
export const FLASH_AT = 74;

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
const Cb = R(CAB), Mc = R(MC), Sp = R(SPACE), Oc = R(OCEAN);
const CAMS: Record<number, Key[]> = {
  // 1 the hook: inside the cramped lander, the three of them breathing out clouds, the warning lamp blinking; already moving
  1: [{ f: 0, s: lift(0, 80, Cb([0.9, 1.5, 4.4]), Cb([0.35, 1.7, 3.7]), Cb([0.1, 1.0, -0.3]), Cb([0.05, 1.1, -0.4]), 56, 0.04) }],
  // 2 the spacecraft on the way to the Moon, the Earth behind; the tank explodes on "exploded"
  2: [{ f: 70, cut: true, s: cam(70, Sp([5, 6, 50]), Sp([1.2, 1.2, 0]), 44, -0.03, 0.0012, 0.003) }],
  // 3 close on the lander at the nose, the dead ship behind it
  3: [{ f: 183, cut: true, s: cam(183, Sp([14, 5, 10]), Sp([6.2, 0.5, 0]), 42, 0.03, 0.002, 0.004) }],
  // 4 inside the lander: the three crawl in through the hatch overhead
  4: [{ f: 232, cut: true, s: cam(232, Cb([0.2, 1.7, 4.3]), Cb([0, 1.15, -0.4]), 56, -0.03, 0.0025, 0.005) }],
  5: [{ f: 316, s: SC(316) }],
  // 6 close on one of them breathing out
  6: [{ f: 400, s: cam(400, Cb([-0.3, 1.7, 2.9]), Cb([-0.45, 1.55, 0.0]), 52, 0.03, 0.003, 0.006) }],
  7: [{ f: 474, s: SC(474) }], 8: [{ f: 591, s: SC(591) }],
  // 9 the main ship, its dark broken side: plenty of spare filters inside
  9: [{ f: 697, s: cam(697, Sp([-4, 5, 24]), Sp([-1, 0, 0]), 44, -0.03, 0.002, 0.004) }],
  // 10 a square canister held up beside the round port
  10: [{ f: 769, s: cam(769, Cb([0.75, 1.5, 1.5]), Cb([0.75, 1.3, -1.4]), 50, 0.03, 0.003, 0.006) }],
  11: [{ f: 835, s: SC(835) }],
  // 12 Mission Control: rows of consoles and the big screen, then Ed Smylie and his team
  12: [{ f: 887, s: cam(887, Mc([3.0, 2.3, 5.0]), Mc([0, 1.4, -2.6]), 48, 0.03, 0.0025, 0.005) },
    { f: W.engineer - 4, cut: true, s: cam(W.engineer - 4, Mc([-0.4, 1.65, 5.3]), Mc([0.1, 1.35, 1.9]), 46, -0.03, 0.002, 0.004) }],
  // 13 the table: each thing set down on its word
  13: [{ f: 1013, cut: true, s: cam(1013, Mc([0.2, 2.75, 4.4]), Mc([0, 0.95, 2.1]), 54, 0.02, 0.002, 0.004) }],
  // 14 taping it together
  14: [{ f: 1152, cut: true, s: cam(1152, Mc([-0.8, 2.5, 4.0]), Mc([0.05, 0.95, 2.1]), 52, -0.03, 0.0025, 0.005) }],
  // 15 the test: the team around the table
  15: [{ f: 1272, cut: true, s: cam(1272, Mc([0.4, 1.65, 5.6]), Mc([0, 1.25, 2.1]), 56, 0.03, 0.002, 0.004) }],
  // 16 the capsule communicator at his console, reading the steps up
  16: [{ f: 1335, cut: true, s: cam(1335, Mc([-1.6, 1.65, 3.9]), Mc([-1.15, 1.35, 1.4]), 42, 0.03, 0.003, 0.006) }],
  // 17 back in the lander: taping, the mailbox on the wall, switched on
  17: [{ f: 1395, s: cam(1395, Cb([0.2, 1.7, 4.3]), Cb([0.0, 1.05, -0.8]), 56, -0.03, 0.002, 0.005) }],
  // 18 the air clears
  18: [{ f: 1528, cut: true, s: cam(1528, Cb([-0.3, 1.7, 4.0]), Cb([0, 1.1, -0.3]), 56, 0.03, 0.003, 0.006) }],
  // 19 splashdown: the capsule under three parachutes over the Pacific
  19: [{ f: 1576, s: crane(1576, Oc([14, 7, 26]), Oc([11, 3.5, 22]), Oc([0, 14, 0]), Oc([0, 2, 0]), 46, 60, -0.02) }],
  // 20 the three of them on the raft by the capsule, waving
  20: [{ f: 1652, cut: true, s: cam(1652, Oc([8.0, 2.6, 9.0]), Oc([2.6, 0.9, 1.3]), 46, 0.03, 0.0016, 0.004) }],
  // 21 golden: the empty lander drifting away against the Earth
  21: [{ f: 1765, s: cam(1765, Sp([13, 3, 24]), Sp([7, 5, -3]), 44, -0.03, 0.0016, 0.004) }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.breathing), 0.25], [T(W.exploded), 0.5], [T(W.lifeboat), 0.25], [T(W.problem), 0.3], [T(W.days), 0.25],
  [T(W.spill), 0.25], [T(W.fast), 0.3], [T(W.square), 0.25], [T(W.round), 0.25], [T(W.hole), 0.3], [T(W.tape), 0.3], [T(W.hose), 0.3],
  [T(W.worked), 0.35], [T(W.mailbox), 0.25], [T(W.on), 0.3], [T(W.splashed), 0.35], [T(W.tape3), 0.25], [T(W.four), 0.3]];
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
  { f: 0, cInf: 5 }, { f: 70, cInf: 1 }, { f: 183, cInf: 2 }, { f: 232, cInf: 6 }, { f: 316, cInf: 10 }, { f: 400, cInf: 8 }, { f: 474, cInf: 10 },
  { f: 697, cInf: 2 }, { f: 769, cInf: 8 }, { f: 835, cInf: 10 }, { f: 887, cInf: 5 }, { f: W.engineer - 4, cInf: 6 }, { f: 1013, cInf: 8 },
  { f: 1272, cInf: 6 }, { f: 1335, cInf: 7 }, { f: 1395, cInf: 6 }, { f: 1576, cInf: 1 }, { f: 1652, cInf: 3 }, { f: 1765, cInf: 0.3 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};

/** near framing objects (our own procedural props, sets.ts fgProp), visible while a <= f < b within one shot */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
/** per-shot fog (near, far) override */
export const FOG_SHOT: Record<number, [number, number]> = { 19: [80, 900], 20: [80, 900] };
void add3; void smooth; void easeOut;
