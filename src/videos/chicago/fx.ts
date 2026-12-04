// Effect drawings for "The Water Boy Was Right" (flat ink cards, no words or numerals): the water man's jug and its
// stream, the splash, sweat drops, the "priest" halo, the snow-shovel inset, and the explainer cards (the pulling force
// halved on damp sand; water bridges between sand grains).
import { Pen, INK } from "../../engine/toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
const PAPER = "#f6eedb", RED = "#d6323a", WATER = "#5fb6ea", WATER_L = "#cfeeff";

export const sparkle = (p: Pen, x: number, y: number, r: number, col = "#fff3b0") => {
  const pts: P2[] = [];
  for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.35 : r, b = (k * Math.PI) / 4; pts.push([x + rr * Math.cos(b), y + rr * Math.sin(b)]); }
  p.poly(pts, col, 5);
};
/** portrait explainer card 900 x 1400 */
const card = (p: Pen, bg = PAPER) => {
  p.poly([[30, 30], [870, 24], [876, 1370], [24, 1376]], bg, 12);
  p.poly([[60, 60], [840, 56], [844, 1340], [56, 1344]], null, 3);
};
export const arrow = (p: Pen, x0: number, y0: number, x1: number, y1: number, w: number, col: string, ol = 6) => {
  const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), h = Math.min(L * 0.45, w * 2.6);
  const c = Math.cos(a), s = Math.sin(a), P = (u: number, v: number): P2 => [x0 + c * u - s * v, y0 + s * u + c * v];
  p.poly([P(0, -w / 2), P(L - h, -w / 2), P(L - h, -w * 1.25), P(L, 0), P(L - h, w * 1.25), P(L - h, w / 2), P(0, w / 2)], col, ol);
};

// ---------------- small world fx ----------------
/** sparks spitting out (u 0..1 over a burst), 500 x 500 */
export const fxSparks = (p: Pen, u: number, seed: number, col = "#fff3b0") => {
  const k = 1 - u;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + seed * 1.7 + Math.sin(i * 3.1 + seed) * 0.3, r0 = 40 + 160 * u, r1 = r0 + 70 * k + 20;
    p.stroke([[250 + r0 * Math.cos(a), 250 + r0 * Math.sin(a)], [250 + r1 * Math.cos(a), 250 + r1 * Math.sin(a)]], 9 * k + 3, INK);
    p.stroke([[250 + r0 * Math.cos(a), 250 + r0 * Math.sin(a)], [250 + r1 * Math.cos(a), 250 + r1 * Math.sin(a)]], 5 * k + 1.5, col);
  }
  if (u < 0.5) sparkle(p, 250, 250, 70 * (1 - 2 * u) + 20, "#ffffff");
};
/** the idea "!" in a round bubble, popping in (400 x 400) */
export const fxBang = (p: Pen, pop: number) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(200, 200); g.scale(pop, pop); g.translate(-200, -200);
  p.ell(200, 190, 150, 150, "#fff3b0", 10);
  p.poly([[180, 290], [160, 380], [230, 300]], "#fff3b0", 0);
  p.poly([[176, 90], [224, 90], [214, 225], [186, 225]], RED, 7);
  p.ell(200, 270, 24, 24, RED, 7);
  g.restore();
};
/** a "?" bubble (400 x 400) */
export const fxWhat = (p: Pen, pop: number) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(200, 200); g.scale(pop, pop); g.translate(-200, -200);
  p.ell(200, 190, 150, 150, "#ffffff", 10);
  p.poly([[180, 290], [160, 380], [230, 300]], "#ffffff", 0);
  p.arc(200, 150, 52, 50, 180, 400, 26, RED);
  p.stroke([[226, 190], [204, 214], [202, 238]], 26, RED);
  p.ell(202, 280, 18, 18, RED, 6);
  g.restore();
};
/** a soft puff (300 x 300), u = age 0..1, tinted */
export const fxPuff = (p: Pen, u: number, col = "255,255,255") => {
  const r = 50 + 80 * u, a = 0.85 * (1 - u);
  for (const [dx, dy, k] of [[-40, 10, 0.8], [30, -10, 1], [0, -40, 0.7]] as const) p.ell(150 + dx * (0.6 + u), 150 + dy * (0.6 + u), r * k, r * k * 0.85, `rgba(${col},${a})`, 0);
};
/** a water / sweat drop (120 x 120) */
export const fxDrip = (p: Pen) => { p.ell(60, 70, 26, 32, "#bfe6f6", 7); p.poly([[42, 50], [60, 12], [78, 50]], "#bfe6f6", 0); p.line([[42, 50], [60, 14]], INK, 6, false); p.line([[78, 50], [60, 14]], INK, 6, false); p.dot(52, 64, 7, "#ffffff"); };
/** the water man's jug (300 x 300), mouth toward canvas +x, tipped by `tilt` (rad) about its middle */
export const fxJug = (p: Pen, tilt: number) => {
  const g = p.g; g.save(); g.translate(150, 150); g.rotate(tilt); g.translate(-150, -150);
  p.poly([[110, 90], [190, 90], [184, 112], [220, 130], [232, 172], [214, 222], [174, 248], [126, 248], [86, 222], [68, 172], [80, 130], [116, 112]], "#c8643a", 9);
  p.poly([[96, 160], [204, 160], [210, 182], [90, 182]], "#f4ead2", 0);
  for (let k = 0; k < 6; k++) p.dot(104 + k * 19, 171, 5, "#2f5fa8");
  p.poly([[184, 96], [236, 82], [240, 100], [192, 112]], "#c8643a", 8); // the spout lip
  p.arc(150, 200, 64, 40, 200, 300, 9, "rgba(255,230,200,0.6)");
  p.stroke([[74, 150], [40, 160], [52, 206], [84, 200]], 13, "#a84e2a"); // handle
  g.restore();
};
/** the poured stream (120 x 600): a ribbon of water with moving highlights, ph = time (s) */
export const fxStream = (p: Pen, ph: number, k = 1) => {
  const L: P2[] = [], R: P2[] = [];
  for (let i = 0; i <= 20; i++) {
    const v = i / 20, y = 6 + 580 * v, w = (10 + 14 * v) * k, x = 60 + 6 * Math.sin(v * 9 - ph * 14) * v;
    L.push([x - w, y]); R.push([x + w, y]);
  }
  p.poly([...L, ...R.reverse()], WATER, 6);
  for (let j = 0; j < 4; j++) { const v0 = ((ph * 2.2 + j / 4) % 1) * 0.85; p.line([[56, 20 + 580 * v0], [60, 20 + 580 * (v0 + 0.12)]], WATER_L, 6 * k, false); }
};
/** splash at the foot of the stream (400 x 200), ph = time (s): a low crown of drops */
export const fxSplashLow = (p: Pen, ph: number) => {
  p.ell(200, 160, 150, 30, "rgba(95,182,234,0.55)", 0);
  for (let i = 0; i < 9; i++) {
    const u = (ph * 2.4 + i / 9) % 1, a = Math.PI + (i / 8) * Math.PI, d = 40 + 100 * u;
    p.ell(200 + d * Math.cos(a), 160 + d * 0.9 * Math.sin(a) + 120 * u * u, 13 * (1 - u) + 3, 16 * (1 - u) + 3, WATER_L, 5);
  }
};
/** a gold halo ring with sparkles (400 x 200), pop 0..1 */
export const fxHalo = (p: Pen, pop: number, ph: number) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(200, 100); g.scale(pop, pop); g.translate(-200, -100);
  p.ell(200, 100, 150, 46, null, 0);
  p.arc(200, 100, 150, 46, 0, 360, 30, "#f6c84a");
  p.arc(200, 100, 150, 46, 200, 300, 10, "#fff6c8");
  for (let k = 0; k < 3; k++) sparkle(p, 70 + k * 130, 40 + 50 * Math.sin(ph * 4 + k * 2), 20 + 6 * Math.sin(ph * 6 + k), "#fff3b0");
  g.restore();
};
/** "like snow before a shovel": a round inset (600 x 600), a snow shovel pushing a heap that grows with u */
export const fxShovel = (p: Pen, pop: number, u: number) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(300, 300); g.scale(pop, pop); g.translate(-300, -300);
  p.ell(300, 300, 270, 270, "#cfe6f8", 12);
  p.clip(Array.from({ length: 48 }, (_, i) => [300 + 262 * Math.cos((i / 48) * TAU), 300 + 262 * Math.sin((i / 48) * TAU)] as P2), () => {
    p.poly([[20, 380], [580, 380], [580, 600], [20, 600]], "#ffffff", 0);
    p.line([[20, 380], [580, 380]], "#a8c8e8", 6, false);
    const x = 360 - 120 * u;
    // the heap of snow in front of the blade (left), growing
    p.ell(x - 70, 380, 60 + 70 * u, 40 + 80 * u, "#ffffff", 8, 180, 360);
    for (let k = 0; k < 5; k++) p.dot(x - 60 - k * 20, 360 - 40 * u + (k % 2) * 14, 6, "#dbeaf6");
    // the blade and the handle
    p.poly([[x - 6, 390], [x + 24, 390], [x + 30, 250], [x, 250]], "#e2453c", 8);
    p.stroke([[x + 18, 270], [x + 190, 70]], 18, "#8a5a34");
    p.stroke([[x + 172, 60], [x + 220, 96]], 16, "#3a2a20");
    for (let k = 0; k < 3; k++) p.arc(x + 70 + k * 30, 330, 20, 20, 120, 240, 7, "#7aa8d8");
  });
  g.restore();
};

// ---------------- explainer cards (portrait 900 x 1400, no words or numerals) ----------------
/** a little sledge on a strip of sand with a pulling arrow; heap 0..1, sand colour */
const panel = (p: Pen, y: number, sand: string, heap: number, arrowL: number, col: string, wet: boolean, t: number) => {
  p.poly([[80, y], [820, y], [820, y + 470], [80, y + 470]], "#fbf3df", 6);
  p.poly([[80, y + 330], [820, y + 330], [820, y + 470], [80, y + 470]], sand, 6);
  for (let k = 0; k < 9; k++) p.dot(110 + k * 80 + (k % 2) * 20, y + 380 + (k % 3) * 22, 6, wet ? "#8a5a30" : "#c9a060");
  if (wet) for (let k = 0; k < 4; k++) p.ell(150 + k * 180, y + 345, 40, 6, "rgba(207,238,255,0.8)", 0);
  // the sledge + its load
  const sx = 260 + 8 * Math.sin(t * 3);
  p.poly([[sx - 140, y + 330], [sx + 110, y + 330], [sx + 150, y + 296], [sx + 130, y + 290], [sx + 100, y + 312], [sx - 140, y + 312]], "#a8744a", 7);
  p.poly([[sx - 110, y + 312], [sx + 70, y + 312], [sx + 60, y + 170], [sx - 100, y + 170]], "#e8dcc0", 8);
  p.ell(sx - 20, y + 140, 50, 46, "#e8dcc0", 8);
  p.poly([[sx - 70, y + 120], [sx + 30, y + 110], [sx + 22, y + 175], [sx - 62, y + 175]], "#2f5fa8", 7);
  if (heap > 0.02) p.ell(sx + 170, y + 330, 40 + 50 * heap, 20 + 60 * heap, sand, 7, 180, 360);
  // the rope and the force arrow
  p.line([[sx + 140, y + 300], [sx + 250, y + 250]], "#7a5a3a", 8, false);
  if (arrowL > 0.02) arrow(p, sx + 250, y + 250, sx + 250 + 330 * arrowL, y + 250, 46, col, 8);
};
/** lines 10: the dry-sand pull (a long red arrow) and the damp-sand pull shrinking to half */
export const fxHalfCard = (p: Pen, shrink: number, star: number, t: number) => {
  card(p, "#f2dfb0");
  panel(p, 110, "#ecd09c", 1, 1, RED, false, t);
  panel(p, 720, "#b48654", 0, 1 - 0.5 * shrink, "#3fae5a", true, t + 1);
  if (shrink > 0.05) {
    // a dashed line from the long arrow's tip and a bracket marking the half
    for (let k = 0; k < 8; k++) p.line([[840, 360 + k * 50 + 20], [840, 360 + k * 50 + 44]], "rgba(36,23,38,0.6)", 6, false);
  }
  if (star > 0.02) sparkle(p, 760, 950, 60 * star, "#fff3b0");
};
/** a sand grain (irregular round) */
const grain = (p: Pen, x: number, y: number, r: number, col: string, seed: number) => {
  const pts: P2[] = [];
  for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, rr = r * (0.9 + 0.12 * Math.sin(seed * 3.1 + i * 2.3)); pts.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); }
  p.poly(pts, col, 8);
  p.dot(x - r * 0.35, y - r * 0.35, r * 0.18, "rgba(255,255,255,0.6)");
};
/** lines 12: grains of sand; water drops arrive, tiny bridges form between the grains, then they pull together */
export const fxBridgeCard = (p: Pen, wet: number, bridge: number, cling: number, t: number) => {
  card(p, "#2b3f63");
  const G: [number, number][] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) G.push([210 + c * 160 + (r % 2) * 80, 420 + r * 150]);
  const pull = 1 - 0.12 * cling;
  const cx = 470, cy = 645;
  const pos = G.map(([x, y], i) => [cx + (x - cx) * pull + 4 * Math.sin(t * 3 + i) * (1 - cling), cy + (y - cy) * pull] as P2);
  // bridges first (behind the grains): a blue waist between every close pair
  if (bridge > 0.02) for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) {
    const [ax, ay] = pos[i], [bx, by] = pos[j], d = Math.hypot(bx - ax, by - ay);
    if (d > 175 * pull + 6) continue;
    const mx = (ax + bx) / 2, my = (ay + by) / 2, nx = -(by - ay) / d, ny = (bx - ax) / d, w = 34 * bridge;
    p.poly([[ax + nx * w * 1.4, ay + ny * w * 1.4], [mx + nx * w * 0.55, my + ny * w * 0.55], [bx + nx * w * 1.4, by + ny * w * 1.4], [bx - nx * w * 1.4, by - ny * w * 1.4], [mx - nx * w * 0.55, my - ny * w * 0.55], [ax - nx * w * 1.4, ay - ny * w * 1.4]], WATER, 6);
  }
  const cols = ["#f0cf8e", "#e6bd7a", "#f4dba6", "#dcae6a"];
  pos.forEach(([x, y], i) => grain(p, x, y, 66, cols[i % 4], i));
  // drops falling in
  if (wet > 0.02 && wet < 1) for (let k = 0; k < 5; k++) { const y = 140 + 380 * wet + k * 18, x = 260 + k * 110; p.ell(x, y, 22, 28, WATER_L, 6); p.poly([[x - 16, y - 14], [x, y - 46], [x + 16, y - 14]], WATER_L, 0); }
  // cling: little inward arrows round the cluster
  if (cling > 0.05) for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU + 0.3, r0 = 420, r1 = 330;
    arrow(p, cx + r0 * Math.cos(a), cy + r0 * Math.sin(a) * 0.9, cx + (r0 - (r0 - r1) * cling) * Math.cos(a), cy + (r0 - (r0 - r1) * cling) * Math.sin(a) * 0.9, 22, "#fff3b0", 5);
  }
};
