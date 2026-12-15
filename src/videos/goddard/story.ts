// Timeline of "Why Do Doctors Wear a Tube?" (Paris, 1816: young Dr Rene Laennec, a young woman patient with a sick
// heart, pressing an ear to her chest improper and useless; he remembers the wooden-beam-and-pin trick, rolls paper into a
// tube and hears her heart louder than ever; floppy paper, three years carving wooden ones; the explainer cards (sound as
// a shake spreading out; shouting across a field; the shake trapped in a tube); the name; a doctor today with one round
// the neck): shots timed to the voice words (voice/stethoscope/words.json, frames = s x 30), the props posed per frame.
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

// ---------------- key word frames (voice/stethoscope/words.json) ----------------
export const W = {
  two: 0, years: 15, doctors: 55, worn: 72, simple: 88, invention: 102, started: 136, roll: 154, paper: 167,
  y1816: 188, paris: 224, young: 251, named: 269, laennec: 285, awkward: 308, problem: 320,
  back: 338, hear: 354, heartbeat: 362, pressed: 400, ear: 413, chest: 452, patient: 479, woman: 507, sick: 525, heart: 534,
  laennec2: 548, putting: 573, head: 586, improper: 620, even: 645, hardly: 676, thing: 695, stood: 712, stuck: 727,
  then: 744, remembered: 750, trick: 783, put: 798, ear2: 805, end: 822, long: 834, wooden: 847, beam: 855,
  scratch: 868, other: 883, pin: 900, hear2: 918, scratch2: 924, loud: 938, clear: 954,
  grabbed: 976, paper2: 992, rolled: 1016, tight: 1036, tube: 1045, put2: 1062, chest2: 1083,
  luckily: 1102, heard: 1120, heart2: 1129, louder: 1138, clearer: 1157, ever: 1174, unluckily: 1200, tubes: 1228, floppy: 1244,
  spent: 1277, three: 1286, years2: 1293, carving: 1303, wood: 1337, see: 1354, sound: 1366, shake: 1379, spreads: 1395,
  direction: 1423, open: 1446, air: 1457, thin: 1486, fades: 1499, fast: 1511, shouting: 1544, field: 1569, barely: 1581, works: 1591,
  inside: 1611, tube2: 1623, shake2: 1635, cant: 1645, nowhere: 1680, straight: 1706, ear3: 1726,
  laennec3: 1740, named2: 1752, greek: 1770, chest3: 1792, looking: 1817, stethoscope: 1838, looker: 1864, listen: 1896,
  two2: 1915, later: 1936, doctors2: 1953, hang: 1972, necks: 1998,
};

// ---------------- places ----------------
/** Paris, 1816 (sets.ts buildStreet: fronts face +z at z = 0, a church tower over the arch at x = 0) */
export const HOME: V3 = [0, D0, 0];
/** unused open ground (sets.ts buildRoad keeps its lawn, far from every camera) */
export const GARDEN: V3 = [1400, D0, 0];
/** a doctor's office today (STUDY) and Laennec's consulting room in 1816 (HALL), one room plan each */
export const STUDY: V3 = [-900, D0, -700];
export const HALL: V3 = [-900, D0, 0];
export const ROOM_H = 3.6;
/** in the 1816 room: the patient's chair, Laennec's mark, the desk paper; in the office: the doctor's mark */
export const PT: V3 = [0.35, 0, -0.75], LN: V3 = [1.3, 0, -0.45], PAPER: V3 = [2.2, 0.81, -0.5], DOCM: V3 = [0.9, 0, -0.6];
export const MILL: V3 = [60, 0, -50];
export const CARD_AT: V3 = [0, 150, 1500];
export const CARD_CAM: V3 = [CARD_AT[0], CARD_AT[1], CARD_AT[2] + 7.6];

// ---------------- the posed props ----------------
/** room: the 1816 room or null; roll 0..1 (the sheet curling into a tube on the desk); tube: where the paper tube is
 *  (0 on the desk, 1 held between Laennec and her chest); droop 0..1 (the tube going floppy); wood: show the wooden tube
 *  (held up); carve 0..1 (wooden tubes on the bench) */
export type Poses = { place: V3 | null; roll: number; tube: number; droop: number; wood: number; carve: number };
const NOP: Poses = { place: null, roll: 0, tube: 0, droop: 0, wood: 0, carve: 0 };
const ramp = (f: number, f0: number, d = 8) => smooth((f - f0) / d);
export const posesAt = (id: number, f: number): Poses => {
  const H = HALL;
  switch (id) {
    case 4: case 5: case 6: case 7: case 8: return { ...NOP, place: H };
    case 10: return { ...NOP, place: H, roll: ramp(f, W.rolled - 4, 32), tube: ramp(f, W.put2 - 6, 14) };
    case 11: return { ...NOP, place: H, roll: 1, tube: 1 };
    case 12: return { ...NOP, place: H, roll: 1, tube: 1, droop: ramp(f, W.floppy - 6, 14) };
    case 13: return { ...NOP, place: H, carve: ramp(f, 1270, 60) };
    case 17: return { ...NOP, place: H, wood: 1 };
    default: return NOP;
  }
};

// ---------------- shots ----------------
export type Light = LightName;
export type Crowd = "hook" | "paris" | "earcard" | "patient" | "improper" | "hardly" | "stuck" | "remember" | "beamcard" | "roll"
  | "luckily" | "floppy" | "carving" | "ringcard" | "fieldcard" | "tubecard" | "named" | "lookercard" | "ending";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; sunAz?: number; sunEl?: number; pool?: number; snow?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 180, light: "day", crowd: "hook", pool: 1 },
  { id: 2, a: 180, b: 335, light: "day", crowd: "paris", sunAz: 150 },
  { id: 3, a: 335, b: 470, light: "day", crowd: "earcard" },
  { id: 4, a: 470, b: 545, light: "golden", crowd: "patient", pool: 1 },
  { id: 5, a: 545, b: 640, light: "golden", crowd: "improper", pool: 1 },
  { id: 6, a: 640, b: 705, light: "golden", crowd: "hardly", pool: 1 },
  { id: 7, a: 705, b: 740, light: "golden", crowd: "stuck", pool: 1 },
  { id: 8, a: 740, b: 795, light: "golden", crowd: "remember", pool: 1 },
  { id: 9, a: 795, b: 965, light: "day", crowd: "beamcard" },
  { id: 10, a: 965, b: 1098, light: "golden", crowd: "roll", pool: 1 },
  { id: 11, a: 1098, b: 1197, light: "golden", crowd: "luckily", pool: 1 },
  { id: 12, a: 1197, b: 1265, light: "golden", crowd: "floppy", pool: 1 },
  { id: 13, a: 1265, b: 1347, light: "golden", crowd: "carving", pool: 1 },
  { id: 14, a: 1347, b: 1440, light: "day", crowd: "ringcard" },
  { id: 15, a: 1440, b: 1605, light: "day", crowd: "fieldcard" },
  { id: 16, a: 1605, b: 1735, light: "day", crowd: "tubecard" },
  { id: 17, a: 1735, b: 1862, light: "golden", crowd: "named", pool: 1 },
  { id: 18, a: 1862, b: 1912, light: "day", crowd: "lookercard" },
  { id: 19, a: 1912, b: TOTAL, light: "day", crowd: "ending", pool: 1 },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 8, 4: 10, 9: 8, 10: 8, 13: 12, 14: 10, 15: 8, 16: 8, 17: 10, 18: 8, 19: 12 };
export const FLASH_AT = 180;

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
/** a slow crane between two positions and two targets */
const crane = (f0: number, p0: V3, p1: V3, l0: V3, l1: V3, fov: number, dur: number, roll = 0) => (f: number) => {
  const u = glide((f - f0) / dur);
  return { pos: [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u] as V3, look: [l0[0] + (l1[0] - l0[0]) * u, l0[1] + (l1[1] - l0[1]) * u, l0[2] + (l1[2] - l0[2]) * u] as V3, fov, roll };
};
const R = (o: V3) => (d: V3): V3 => add3(o, d);
export const Lb = R(STUDY), Of = R(HALL), Hm = R(HOME), Gd = R(GARDEN);
const K = (d: V3): V3 => d;
/** cut keys: [frame, camera] (xfade shots key at a - x/2, cut shots at a) */
const CAMS: Record<number, Key[]> = {
  // 1 hook: a doctor today in a bright office, a stethoscope round the neck
  1: [{ f: 0, s: cam(0, Lb([0.9, 1.45, 2.4]), Lb([0.9, 1.25, -0.6]), 44, -0.03, 0.0018, 0.005) }],
  // 2 Paris, 1816: a crane down the church tower to Laennec walking along the fronts
  2: [{ f: 180, cut: true, s: crane(180, Hm([4, 3.5, 19]), Hm([3.0, 1.6, 8]), Hm([0, 12, 0]), Hm([-10, 2.2, 2.5]), 50, 120, 0.02) }],
  3: [{ f: 331, s: SC(331) }],
  // 4 the consulting room: the patient on her chair, Laennec beside the desk
  4: [{ f: 465, s: cam(465, Of([0.7, 1.35, 3.1]), Of([0.75, 1.0, -0.6]), 48, 0.03, 0.0018, 0.004) }],
  // 5 close on Laennec, embarrassed
  5: [{ f: 545, cut: true, s: cam(545, Of([1.45, 1.5, 0.85]), Of([1.3, 1.45, -0.45]), 40, -0.03, 0.0026, 0.007) }],
  // 6 over the patient: he'd hardly hear a thing
  6: [{ f: 640, cut: true, s: cam(640, Of([0.75, 1.3, 3.0]), Of([0.8, 1.05, -0.5]), 46, 0.03, 0.0026, 0.006) }],
  // 7 wide: stuck
  7: [{ f: 705, cut: true, s: cam(705, Of([-0.6, 1.7, 3.2]), Of([1.0, 1.0, -0.6]), 50, 0.0, 0.0, 0.0) }],
  // 8 remembering: push in on Laennec
  8: [{ f: 740, cut: true, s: cam(740, Of([1.6, 1.45, 1.4]), Of([1.3, 1.45, -0.45]), 42, 0.03, 0.003, 0.008) }],
  9: [{ f: 791, s: SC(791) }],
  // 10 the paper rolled into a tube on the desk, then held to her chest
  10: [{ f: 961, s: cam(961, Of([1.55, 1.5, 1.6]), Of([1.85, 0.95, -0.5]), 46, -0.03, 0.0018, 0.004) }],
  // 11 luckily: close two-shot along the tube
  11: [{ f: 1098, cut: true, s: cam(1098, Of([0.8, 1.25, 3.0]), Of([0.8, 1.1, -0.5]), 46, 0.03, 0.0026, 0.007) }],
  // 12 unluckily: the floppy tube
  12: [{ f: 1197, cut: true, s: cam(1197, Of([0.8, 1.05, 1.7]), Of([0.8, 0.95, -0.4]), 44, -0.03, 0.002, 0.005) }],
  // 13 three years carving wooden tubes at the bench
  13: [{ f: 1259, s: cam(1259, Of([-0.4, 1.55, 1.0]), Of([-1.3, 1.1, -2.6]), 46, 0.03, 0.0018, 0.004) }],
  14: [{ f: 1342, s: SC(1342) }],
  15: [{ f: 1436, s: SC(1436) }],
  16: [{ f: 1601, s: SC(1601) }],
  // 17 the name: Laennec holds up the wooden stethoscope
  17: [{ f: 1730, s: cam(1730, Of([1.15, 1.35, 2.0]), Of([1.2, 1.25, -0.45]), 44, 0.03, 0.002, 0.005) }],
  18: [{ f: 1858, s: SC(1858) }],
  // 19 today: the doctor with one round the neck
  19: [{ f: 1906, s: cam(1906, Lb([0.9, 1.4, 2.2]), Lb([0.9, 1.3, -0.6]), 42, -0.03, 0.0018, 0.006) }],
};
void K;

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.sick), 0.2], [T(W.stuck), 0.3], [T(W.loud), 0.25], [T(W.louder), 0.3], [T(W.floppy), 0.2],
  [T(W.stethoscope), 0.25], [T(W.necks), 0.25]];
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
  { f: 0, cInf: 9 }, { f: 180, cInf: 3 }, { f: 331, cInf: 10 }, { f: 465, cInf: 9 }, { f: 545, cInf: 11 }, { f: 640, cInf: 10 },
  { f: 705, cInf: 8 }, { f: 740, cInf: 11 }, { f: 791, cInf: 10 }, { f: 961, cInf: 9 }, { f: 1098, cInf: 11 }, { f: 1197, cInf: 11 },
  { f: 1259, cInf: 9 }, { f: 1342, cInf: 10 }, { f: 1730, cInf: 11 }, { f: 1858, cInf: 10 }, { f: 1906, cInf: 10 },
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
/** per-shot fog (near, far) override: haze layers for depth in the wides */
export const FOG_SHOT: Record<number, [number, number]> = { 2: [40, 400] };
