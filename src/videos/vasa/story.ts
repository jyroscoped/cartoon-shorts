// Timeline of "The Warship That Stood Up": shots timed to the voice words (voice/words.json, frames = s x 30),
// the ship's state per shot (docked, test rolls, launch, two gusts, sinking, raised) and the camera grammar of the
// bridge short: smootherstep glides 18-40 f, every hold creeps in, big reframes are cuts, impacts are 7-frame kicks.
import * as THREE from "three";
import type { ShipPose } from "./ship";
export const FPS = 30;
export const TOTAL = 1945;
export const D0 = 6.0; // quay top (m); water at y = 0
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

// ---------------- key word frames (voice/words.json) ----------------
export const W = {
  sank: 81, y1628: 130, king: 170, scares: 198, sixtyFour: 266, twoDecks: 297, high: 320, admiral: 379, thirty: 396, run: 417,
  after: 460, rolls: 504, stops: 532, tips: 556, then: 590, fine: 631, launch: 648, crowds: 666, salute: 715, fire: 706, sails: 732, fill: 744,
  gust1: 767, leans: 789, stands: 812, gust2: 850, water: 869, pours: 876, hatches: 914, thirteen: 933, bottom: 1021, harbour: 1037,
  luckily: 1053, unluckily: 1102, approved: 1136, see: 1169, heaviest: 1211, low: 1238, ever: 1253, canoe: 1270, sitting: 1294,
  stand: 1327, wobble: 1366, flips: 1378, standing: 1418, inquiry: 1448, builders: 1460, kingApproved: 1478, only: 1550, god: 1558,
  nobody: 1588, punished: 1603, everyone: 1629, promoted: 1662, three: 1681, pulled: 1738, preserved: 1794, today: 1816, million: 1837,
  people: 1848, see2: 1876, way: 1893, sail: 1926,
};

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "none" | "king" | "build" | "deck" | "launch" | "camp" | "canoe" | "inquiry" | "raise" | "tourists";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; sunAz?: number; sunEl?: number };
const id_ = (t: number) => t;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 125, light: "day", crowd: "none", tau: id_ },
  { id: 2, a: 125, b: 243, light: "day", crowd: "king", tau: id_ },
  { id: 3, a: 243, b: 351, light: "day", crowd: "build", tau: id_ },
  { id: 4, a: 351, b: 459, light: "day", crowd: "deck", tau: id_ },
  { id: 5, a: 459, b: 589, light: "day", crowd: "deck", tau: id_ },
  { id: 6, a: 589, b: 647, light: "day", crowd: "deck", tau: id_ },
  { id: 7, a: 647, b: 756, light: "day", crowd: "launch", tau: id_ },
  { id: 8, a: 756, b: 837, light: "day", crowd: "none", tau: id_ },
  { id: 9, a: 837, b: 932, light: "day", crowd: "none", tau: id_ },
  { id: 10, a: 932, b: 1052, light: "day", crowd: "launch", tau: id_ },
  { id: 11, a: 1052, b: 1101, light: "golden", crowd: "camp", tau: id_ },
  { id: 12, a: 1101, b: 1166, light: "golden", crowd: "camp", tau: id_ },
  { id: 13, a: 1166, b: 1252, light: "golden", crowd: "none", tau: id_ },
  { id: 14, a: 1252, b: 1403, light: "golden", crowd: "canoe", tau: id_ },
  { id: 15, a: 1403, b: 1440, light: "day", crowd: "none", tau: id_ },
  { id: 16, a: 1440, b: 1587, light: "day", crowd: "inquiry", tau: id_ },
  { id: 17, a: 1587, b: 1680, light: "day", crowd: "inquiry", tau: id_ },
  { id: 18, a: 1680, b: 1815, light: "day", crowd: "raise", tau: id_ },
  { id: 19, a: 1815, b: TOTAL, light: "day", crowd: "tourists", tau: id_ },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 11: 8, 13: 8, 14: 6, 15: 6, 16: 8, 18: 10, 19: 8 };
export const FLASH_AT = 125;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** layers to draw at frame f: base shot, plus the next shot fading in during a crossfade */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- the ship's story ----------------
export const DOCK = { x: 0, z: -24.2 };
/** test roll (shots 4-6): 30 sailors cross the deck every 1.2 s, each crossing pushes the roll a little further */
const ROLL_T = 2.4;
const testHeel = (f: number) => {
  const a = lin([[W.run, 0], [W.after, 0.06], [W.rolls, 0.16], [W.stops, 0.27], [W.tips, 0.33], [W.then, 0.12], [647, 0.04]], f);
  return -a * Math.sin((2 * Math.PI * (T(f) - T(W.run))) / ROLL_T);
};
/** gusts (shots 8-9): lean, recover, then the big one */
const gustHeel = (f: number) => {
  if (f < W.gust2) return -0.32 * smooth((f - W.gust1) / 20) * (1 - smooth((f - W.stands + 4) / 22));
  return -0.78 * easeOut((f - W.gust2) / 32) - 0.12 * smooth((f - W.water) / 50);
};
export const SINK0 = W.thirteen, SINK1 = W.bottom + 6;
export const SUNK: ShipPose = { x: 46, z: 1.5, yaw: 0.05, heel: -0.14, pitch: 0.02, sink: 28.5, sails: 0, guns: 0, lids: 1, flagT: 0 };
/** the ship at frame f in shot id; null = not in this shot */
export const shipPose = (id: number, f: number): ShipPose | null => {
  const t = T(f), bob = 0.025 * Math.sin(t * 1.3), base: ShipPose = { x: DOCK.x, z: DOCK.z, yaw: 0, heel: bob, pitch: 0.01 * Math.sin(t * 0.9), sink: 0, sails: 0, guns: 1, lids: 1, flagT: t };
  switch (id) {
    case 1: {
      if (f < W.sank) return { ...base, x: 8 + 2.2 * t, z: 1.5, heel: -0.04 + bob, sails: 1 };
      const u = T(f - W.sank);
      return { ...base, x: 8 + 2.2 * T(W.sank) + 0.6 * u, z: 1.5, heel: -0.95 - 0.12 * u, sink: 2.0 + 2.2 * u, sails: 1 };
    }
    case 2: return { ...base, guns: 0, lids: 0 };
    case 3: return { ...base, lids: smooth((f - 250) / 12), guns: lin([[W.sixtyFour - 4, 0], [W.twoDecks + 10, 1]], f) };
    case 4: case 5: case 6: return { ...base, heel: bob + testHeel(f) };
    case 7: {
      const u = smooth((f - 650) / 100);
      return { ...base, x: DOCK.x + 14 * u, z: DOCK.z + 20 * u, yaw: -0.18 * Math.sin(Math.PI * u), sails: lin([[700, 0], [728, 0.3], [W.fill + 6, 1]], f) };
    }
    case 8: case 9: return { ...base, x: 18 + 2.0 * (t - T(756)), z: 1.5, heel: bob + gustHeel(f), sails: 1 };
    case 10: {
      const u = smooth((f - SINK0) / (SINK1 - SINK0)), x = 18 + 2.0 * (T(932) - T(756)) + 0.8 * u;
      return { ...base, x, z: 1.5, heel: -0.9 + 0.76 * smooth((f - 965) / 60), pitch: 0.06 * u, sink: SUNK.sink * u ** 1.2, sails: 1 - 0.4 * u };
    }
    case 15: return { ...base, guns: 1, lids: 1 };
    case 16: case 17: return { ...SUNK, x: 60, flagT: t };
    case 18: {
      const u = smooth((f - W.pulled) / 62);
      return { ...SUNK, x: 0, z: 1.5, flagT: t, sink: SUNK.sink * (1 - u) + 0.0 * u, heel: SUNK.heel * (1 - u) + bob * u, guns: 0, lids: 0 };
    }
    case 19: return { ...base, guns: 0, lids: 0, sails: 0 };
    default: return null;
  }
};
/** world point on the ship's main deck (lx along the ship, lz across) */
const _m = new THREE.Matrix4();
export const onShip = (p: ShipPose, lx: number, lz: number, ly = 5.4): V3 => {
  _m.compose(new THREE.Vector3(p.x, -p.sink, p.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(p.heel, p.yaw, p.pitch, "YXZ")), new THREE.Vector3(1, 1, 1));
  const v = new THREE.Vector3(lx, ly, lz).applyMatrix4(_m);
  return [v.x, v.y, v.z];
};

// ---------------- the canoe (shot 14) ----------------
export const CANOE = { x: -14, z: -19.5 };
export const canoeRoll = (f: number) => {
  if (f < W.stand) return 0.02 * Math.sin(T(f) * 1.7);
  if (f < W.wobble) return 0.05 * Math.sin(T(f) * 6);
  if (f < W.flips) return 0.22 * Math.sin((T(f) - T(W.wobble)) * 14) * smooth((f - W.wobble) / 4);
  return -Math.PI * easeOut((f - W.flips) / 12);
};

// ---------------- places ----------------
export const KING_AT: V3 = [5.2, D0, -33.4];
export const CAMP = { x: 70, z: -76 }; // the king at war (park area of the town)
export const TENT_AT: V3 = [73.5, D0, -80];
export const BENCH_AT: V3 = [-22, D0, -36.2]; // inquiry table on the quay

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
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });
const sp = (id: number, f: number) => shipPose(id, f)!;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// shot 1: hook. Low over the water, the ship sails toward the lens; on "sank" a cut to the same ship going over
const S1a = (f: number) => { const p = sp(1, f); return dolly([p.x + 50, 3.0, p.z - 54], [p.x, 12, p.z], pushK(f, 0, 0.0025), { fov: 46 }); };
const S1b = (f: number) => { const p = sp(1, Math.min(f, W.sank - 1)); return dolly([p.x + 38, 2.0, p.z - 42], [p.x + 2, 7, p.z], pushK(f, W.sank, 0.004), { fov: 46, roll: 0.07 }); };
// shot 2: aerial of the harbour town with the ship at the quay ("1628"), then the king on the quay
const S2a = (f: number) => zoom([-44, 24, 14], [4, 7, -24], 48, pushK(f, 125, 0.0018));
const S2b = (f: number) => dolly([KING_AT[0] - 2.6, D0 + 1.65, KING_AT[2] - 4.2], [KING_AT[0], D0 + 1.7, KING_AT[2]], pushK(f, W.king, 0.0022, 0.006, 32), { fov: 40, roll: -0.02 });
// shot 3: from the water, the hull side as the guns run out, then a crane up the tall stern ("high above the water")
const S3a = (f: number) => dolly([6, 2.6, -8.5], [-2, 3.6, -19.6], pushK(f, 243, 0.002), { fov: 46 });
const S3b = (f: number) => dolly([-4, 5, -6], [-12, 9.5, -20], pushK(f, W.high, 0.002), { fov: 48, roll: 0.03 });
// shot 4: the admiral on deck (MS), then high over the waist as 30 sailors run across
const S4a = (f: number) => { const e = onShip(sp(4, 360), 2, 0); return dolly(add(e, [6.5, 0.9, -1.8]), add(e, [0, 1.55, 0]), pushK(f, 351, 0.0025), { fov: 38 }); };
const S4b = (f: number) => { const e = onShip(sp(4, 400), 0, 0); return dolly(add(e, [-3, 13, 15]), add(e, [1, 0.4, 0]), pushK(f, W.thirty, 0.0018), { fov: 46 }); };
// shot 5: from the water, the whole ship rolling harder; closer on "tips over"
const S5a = (f: number) => dolly([4, 3.2, 14], [0, 9, -24], pushK(f, 459, 0.0016), { fov: 50 });
const S5b = (f: number) => dolly([2, 4.5, 4], [0, 8.5, -24], pushK(f, W.stops - 10, 0.0025, 0.006, 30), { fov: 50, roll: 0.05 });
// shot 6: admiral + builders MS on deck ("probably fine")
const S6a = (f: number) => { const e = onShip(sp(6, 600), -4, -0.6); return dolly(add(e, [2.2, 2.0, -7.0]), add(e, [0, 1.5, 0]), pushK(f, 589, 0.003), { fov: 42, roll: 0.03 }); };
// shot 7: behind the cheering crowd on the quay, the ship pulls out; the salute; the sails fill
const S7a = (f: number) => dolly([-10, D0 + 3.4, -46], [6, D0 + 6, -14], pushK(f, 647, 0.0018), { fov: 46 });
const S7b = (f: number) => dolly([-4, D0 + 2.4, -40], [12, D0 + 9, -4], pushK(f, W.salute - 12, 0.0025, 0.005, 26), { fov: 46, roll: -0.03 });
// shot 8: water-level side view out in the harbour: lean and recover
const S8a = (f: number) => { const p = sp(8, f); return dolly([p.x + 10, 2.2, p.z + 26], [p.x, 11, p.z], pushK(f, 756, 0.0018), { fov: 56 }); };
// shot 9: close on the lower gunports as the water reaches them
const S9a = (f: number) => { const p = sp(9, 840); return dolly([p.x + 26, 3.0, p.z - 14], [p.x + 4, 2.5, p.z - 4], pushK(f, 837, 0.0022), { fov: 44, roll: -0.05 }); };
const S9b = (f: number) => { const p = sp(9, 870); return dolly([p.x - 40, 2.6, p.z - 24], [p.x + 2, 2.2, p.z - 4.5], pushK(f, W.water - 2, 0.0025, 0.006, 30), { fov: 50, roll: 0.06 }); };
// shot 10: from the quay above the crowd: the ship goes down; push on the mast tops ("bottom of the harbour")
const S10a = (f: number) => dolly([2, D0 + 6.0, -31.5], [34, 8, 0], pushK(f, 932, 0.0016), { fov: 56 });
const S10b = (f: number) => dolly([30, D0 + 1.6, -31.2], [46, 3, 1.5], pushK(f, W.bottom - 8, 0.002, 0.005, 30), { fov: 42, roll: -0.04 });
// shots 11-12: the king at war (golden), MS then closer as he realises
const S11a = (f: number) => dolly([CAMP.x - 3.4, D0 + 1.7, CAMP.z - 6], [CAMP.x, D0 + 1.55, CAMP.z], pushK(f, 1048, 0.002), { fov: 40 });
const S12a = (f: number) => dolly([CAMP.x - 1.6, D0 + 1.75, CAMP.z - 3.9], [CAMP.x + 0.2, D0 + 1.6, CAMP.z], pushK(f, W.unluckily, 0.0022, 0.006, 30), { fov: 38, roll: 0.03 });
// shot 13: the explanation card over the golden harbour
export const CARD_AT: V3 = [-2, 4.2, -8];
const S13a = (f: number) => dolly([-2, 4.2, -14.5], CARD_AT, pushK(f, 1162, 0.0018), { fov: 40 });
// shot 14: the canoe (golden): 3/4 at the sitter, wider for the flip
const S14a = (f: number) => dolly([CANOE.x + 4.2, 1.8, CANOE.z - 5.5], [CANOE.x, 0.9, CANOE.z], pushK(f, 1248, 0.002), { fov: 40 });
const S14b = (f: number) => dolly([CANOE.x + 5.5, 2.2, CANOE.z - 7.5], [CANOE.x, 1.0, CANOE.z], pushK(f, W.wobble - 6, 0.0025), { fov: 44, roll: -0.04 });
// shot 15: low from the water up at the docked ship: tall as a house standing on its toes
const S15a = (f: number) => dolly([10, 0.9, -11], [-1, 12, -24], pushK(f, 1399, 0.004, 0.006, 30), { fov: 50, roll: 0.06 });
// shots 16-17: the inquiry at a table on the quay; up to the sky on "Only God knows"; back for the promotions
const S16a = (f: number) => dolly([BENCH_AT[0] + 3.5, D0 + 2.0, BENCH_AT[2] + 5.5], [BENCH_AT[0], D0 + 1.4, BENCH_AT[2] + 0.5], pushK(f, 1436, 0.0018), { fov: 44 });
const S16b = (f: number) => dolly([BENCH_AT[0] + 1.2, D0 + 1.7, BENCH_AT[2] + 6.2], [BENCH_AT[0] + 0.2, D0 + 1.6, BENCH_AT[2] + 2.6], pushK(f, W.kingApproved - 8, 0.002), { fov: 40, roll: 0.03 });
const S16c = (f: number) => dolly([BENCH_AT[0] + 1.0, D0 + 0.9, BENCH_AT[2] + 7.2], [BENCH_AT[0] - 0.5, D0 + 9, BENCH_AT[2] - 4], pushK(f, W.only - 6, 0.0025), { fov: 46, roll: -0.04 });
const S17a = (f: number) => dolly([BENCH_AT[0] + 2.6, D0 + 1.9, BENCH_AT[2] + 6.8], [BENCH_AT[0], D0 + 1.4, BENCH_AT[2] + 1.6], pushK(f, 1583, 0.002, 0.005, 30), { fov: 42 });
// shot 18: 1961 — the ship comes back up in the harbour (from the quay)
const S18a = (f: number) => dolly([-24, D0 + 3.2, -40], [0, 5, 1.5], pushK(f, 1676, 0.0018), { fov: 46 });
const S18b = (f: number) => dolly([-14, D0 + 1.8, -34], [0, 7, 1.5], pushK(f, W.pulled - 10, 0.0022, 0.005, 30), { fov: 48, roll: 0.03 });
// shot 19: tourists on the quay at the docked ship; crane out to end on "sail"
const S19a = (f: number) => dolly([14, D0 + 2.0, -42], [0, D0 + 3, -28], pushK(f, 1811, 0.002), { fov: 44 });
const CRANE: V3[] = [[16, 64, -26], [18, 20, 10], [-2, 6, -26]];
const S19c = (f: number): Shot => {
  const a = S19a(1856), s = glide((f - 1856) / 80), r = 1 - s, [C, B, L] = CRANE;
  return { pos: [0, 1, 2].map((i) => r * r * a.pos[i] + 2 * s * r * C[i] + s * s * B[i]) as V3,
    look: [0, 1, 2].map((i) => a.look[i] + (L[i] - a.look[i]) * s) as V3, fov: 44 + 4 * s, roll: 0 };
};

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: W.sank, cut: true, s: S1b }],
  2: [{ f: 121, s: S2a }, { f: W.king - 2, cut: true, s: S2b }],
  3: [{ f: 243, s: S3a }, { f: W.high - 14, dur: 34, s: S3b }],
  4: [{ f: 351, s: S4a }, { f: W.thirty - 2, cut: true, s: S4b }],
  5: [{ f: 459, s: S5a }, { f: W.stops - 10, dur: 30, s: S5b }, { f: W.tips - 2, dur: 18, s: rolled(S5b, -0.05) }],
  6: [{ f: 589, s: S6a }],
  7: [{ f: 647, s: S7a }, { f: W.salute - 12, dur: 30, s: S7b }],
  8: [{ f: 756, s: S8a }],
  9: [{ f: 837, s: S9a }, { f: W.water - 2, cut: true, s: S9b }],
  10: [{ f: 932, s: S10a }, { f: W.bottom - 8, dur: 30, s: S10b }],
  11: [{ f: 1048, s: S11a }],
  12: [{ f: 1101, s: S12a }],
  13: [{ f: 1162, s: S13a }],
  14: [{ f: 1249, s: S14a }, { f: W.wobble - 6, dur: 22, s: S14b }],
  15: [{ f: 1399, s: S15a }],
  16: [{ f: 1436, s: S16a }, { f: W.kingApproved - 8, cut: true, s: S16b }, { f: W.only - 6, cut: true, s: S16c }],
  17: [{ f: 1583, s: S17a }],
  18: [{ f: 1675, s: S18a }, { f: W.pulled - 10, dur: 30, s: S18b }],
  19: [{ f: 1811, s: S19a }, { f: 1856, cut: true, s: S19c }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f
const KICKS: [number, number][] = [[T(W.sank), 1.2], [T(W.tips), 0.8], [T(W.fire), 0.6], [T(W.gust2 + 4), 0.6], [T(W.water), 0.9], [T(W.flips + 8), 0.7], [T(W.promoted), 0.4]];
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
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 }, // hook wide
  { f: W.king - 2, cInf: 13, focus: () => [KING_AT[0], D0 + 1.85, KING_AT[2]] }, // king MS
  { f: 243, cInf: 0 }, // hull side, guns
  { f: 351, cInf: 12 }, // admiral MS, focus = look
  { f: W.thirty - 2, cInf: 0 }, // deck wide, rolling ship wides
  { f: 589, cInf: 12 }, // admiral + builders MS
  { f: 647, cInf: 6 }, // behind the crowd: crowd soft, ship sharp (focus = look)
  { f: 756, cInf: 0 }, // gusts wide
  { f: W.water - 2, cInf: 10 }, // gunport close-up
  { f: 932, cInf: 0 }, // sinking wide
  { f: 1052, cInf: 13 }, // the king (golden)
  { f: 1166, cInf: 10 }, // card over the harbour
  { f: 1252, cInf: 7 }, // canoe
  { f: 1403, cInf: 0 }, // tall ship
  { f: 1440, cInf: 10 }, // inquiry
  { f: W.only - 6, cInf: 0 }, // sky
  { f: 1587, cInf: 10 }, // promotions
  { f: 1680, cInf: 0 }, // raising, tourists, crane
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

/** near framing objects (Kenney GLB name, base pos, height, yaw), visible while a <= f < b within one shot */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { a: W.king - 2, b: 243, kit: "plant_bushDetailed", pos: [KING_AT[0] - 1.9, D0, KING_AT[2] - 2.4], s: 0.9, yaw: 0.4 },
  { a: 1052, b: 1166, kit: "plant_bushLarge", pos: [CAMP.x - 1.9, D0, CAMP.z - 3.0], s: 1.0, yaw: 1.1 },
];
