// Effect drawings for "Can Oil Stop a Storm?" (flat ink cards, no words or numerals): the teaspoon and its oil, wind
// lines and leaves, ducks, the cook's bucket, a puddle, and the explainer cards (the diver's trick, the hollow walking
// stick, wind hands grabbing the water, the slippery film, the buttered hand, the one-molecule layer).
import { Pen, INK } from "../../engine/toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
const PAPER = "#f6eedb", RED = "#d6323a";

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
/** a jagged lightning bolt from (x0,y0) to (x1,y1) */
export const bolt = (p: Pen, x0: number, y0: number, x1: number, y1: number, w: number, seed: number, col = "#fff6a0") => {
  const pts: P2[] = [];
  const n = 6, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  for (let k = 0; k <= n; k++) { const u = k / n, j = k && k < n ? (Math.sin(seed * 7.1 + k * 4.3) * 0.5) * L * 0.18 : 0; pts.push([x0 + dx * u + nx * j, y0 + dy * u + ny * j]); }
  p.stroke(pts, w + 8, INK); p.stroke(pts, w, col);
};

// ---------------- small world fx ----------------
/** electric sparks spitting out (u 0..1 over a burst), 500 x 500 */
export const fxSparks = (p: Pen, u: number, seed: number, col = "#bfe8ff") => {
  const k = 1 - u;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + seed * 1.7 + Math.sin(i * 3.1 + seed) * 0.3, r0 = 40 + 160 * u, r1 = r0 + 70 * k + 20;
    p.stroke([[250 + r0 * Math.cos(a), 250 + r0 * Math.sin(a)], [250 + r1 * Math.cos(a), 250 + r1 * Math.sin(a)]], 9 * k + 3, INK);
    p.stroke([[250 + r0 * Math.cos(a), 250 + r0 * Math.sin(a)], [250 + r1 * Math.cos(a), 250 + r1 * Math.sin(a)]], 5 * k + 1.5, col);
  }
  if (u < 0.5) sparkle(p, 250, 250, 70 * (1 - 2 * u) + 20, "#ffffff");
};
/** the idea "!" in a round bubble, popping in */
export const fxBang = (p: Pen, pop: number) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(200, 200); g.scale(pop, pop); g.translate(-200, -200);
  p.ell(200, 190, 150, 150, "#fff3b0", 10);
  p.poly([[180, 290], [160, 380], [230, 300]], "#fff3b0", 0);
  p.poly([[176, 90], [224, 90], [214, 225], [186, 225]], RED, 7);
  p.ell(200, 270, 24, 24, RED, 7);
  g.restore();
};
/** a soft glow (256 x 256) */
export const fxGlow = (p: Pen, col = "#ffd0a0", edge = "rgba(255,160,110,0)") => {
  const g = p.g, grd = g.createRadialGradient(128, 128, 4, 128, 128, 124);
  grd.addColorStop(0, "rgba(255,255,255,1)"); grd.addColorStop(0.25, col); grd.addColorStop(1, edge);
  g.fillStyle = grd; g.beginPath(); g.arc(128, 128, 124, 0, TAU); g.fill();
};
/** a puff (300 x 300), u = age 0..1; white steam or grey smoke */
export const fxPuff = (p: Pen, u: number, col = "255,255,255") => {
  const r = 50 + 80 * u, a = 0.85 * (1 - u);
  for (const [dx, dy, k] of [[-40, 10, 0.8], [30, -10, 1], [0, -40, 0.7]] as const) p.ell(150 + dx * (0.6 + u), 150 + dy * (0.6 + u), r * k, r * k * 0.85, `rgba(${col},${a})`, 0);
};
/** wavy heat lines rising (300 x 400), t seconds */
export const fxHeat = (p: Pen, t: number, col = "#f2702a") => {
  for (let k = 0; k < 3; k++) {
    const u = (t * 0.9 + k / 3) % 1, x0 = 80 + k * 70, a = Math.sin(u * Math.PI);
    const pts: P2[] = [];
    for (let i = 0; i <= 14; i++) { const v = i / 14; pts.push([x0 + 18 * Math.sin(v * 9 + t * 6 + k), 360 - 140 * u - 160 * v]); }
    p.stroke(pts, 13, `rgba(36,23,38,${0.9 * a})`); p.stroke(pts, 7, col.startsWith("#") ? col : col);
  }
};
/** one water molecule: a big red oxygen with two white hydrogens in a V, turned by a */
const molecule = (p: Pen, x: number, y: number, r: number, a: number, hot = 0) => {
  const o = hot > 0 ? `rgb(${214 + 41 * hot},${50 + 80 * hot},${58 - 20 * hot})` : RED;
  for (const s of [-1, 1]) { const b = a + s * 0.92 + Math.PI / 2; p.ell(x + r * 1.05 * Math.cos(b), y + r * 1.05 * Math.sin(b), r * 0.55, r * 0.55, "#f4f1ea", Math.max(3, r * 0.12)); }
  p.ell(x, y, r, r, o, Math.max(4, r * 0.14));
  p.dot(x - r * 0.3, y - r * 0.32, r * 0.18, "rgba(255,255,255,0.7)");
};

// ---------------- small world props and effects ----------------
/** a silver teaspoon holding golden oil (600 x 300), handle to the left; tip = 0 level .. 1 poured out */
export const fxSpoon = (p: Pen, tip: number) => {
  const g = p.g; g.save(); g.translate(60, 150); g.rotate(0.42 * tip);
  p.line([[0, 0], [300, 4]], "#c9ced6", 28);
  p.ell(400, 6, 110, 74, "#dfe4ec", 9);
  if (tip < 0.85) p.ell(402, 4, 82 * (1 - tip * 0.8), 50 * (1 - tip * 0.8), "#f2c230", 5);
  p.arc(380, -12, 50, 28, 200, 300, 8, "#ffffff");
  g.restore();
  if (tip > 0.2) sparkle(p, 520, 150, 30 * tip, "#ffffff");
};
/** a stream of golden oil falling (200 x 600), u 0..1 how far it has run, t for the wobble */
export const fxStream = (p: Pen, u: number, t: number, col = "#f2c230") => {
  if (u < 0.02) return;
  const pts: P2[] = [], n = 16;
  for (let i = 0; i <= n; i++) { const v = (i / n) * Math.min(1, u * 1.4); pts.push([100 + 12 * Math.sin(v * 11 - t * 16) * v, 20 + 540 * v]); }
  p.stroke(pts, 30, INK); p.stroke(pts, 18, col);
  for (let k = 0; k < 3; k++) { const v = (t * 2.2 + k / 3) % 1; if (v < u) p.ell(100 + (k - 1) * 40, 80 + 470 * v, 13, 18, col, 5); }
};
/** one flying drop of oil (120 x 120) */
export const fxDrop = (p: Pen, col = "#f2c230") => { p.ell(60, 66, 34, 40, col, 8); p.poly([[40, 40], [60, 6], [80, 40]], col, 0); p.line([[40, 40], [60, 8]], INK, 7, false); p.line([[80, 40], [60, 8]], INK, 7, false); p.dot(48, 58, 8, "#fff7d0"); };
/** an oily splat (400 x 300) */
export const fxSplat = (p: Pen, u: number) => {
  const r = 40 + 70 * Math.min(1, u * 2);
  for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU; p.ell(200 + Math.cos(a) * r * 1.35, 150 + Math.sin(a) * r * 0.9, 18, 14, "#f2c230", 5); }
  p.ell(200, 150, r, r * 0.68, "#f2c230", 8); p.ell(180, 130, r * 0.3, r * 0.16, "#fff3b0", 0);
};
/** white wind lines with curls (600 x 300), ph 0..1 */
export const fxWindLines = (p: Pen, ph: number) => {
  for (let k = 0; k < 3; k++) {
    const u = (ph + k / 3) % 1, a = Math.sin(u * Math.PI), x0 = 20 + 260 * u, y = 60 + k * 90;
    const pts: P2[] = [];
    for (let i = 0; i <= 20; i++) { const v = i / 20; pts.push([x0 + 220 * v, y + 12 * Math.sin(v * 6 + k)]); }
    const [ex, ey] = pts[pts.length - 1];
    for (let i = 1; i <= 14; i++) { const th = Math.PI / 2 - (i / 14) * 4.4, r = 28 * (1 - i / 22); pts.push([ex + r * Math.cos(th), ey - 28 + r * Math.sin(th)]); }
    p.stroke(pts, 11, `rgba(36,23,38,${0.45 * a})`); p.stroke(pts, 6, `rgba(255,255,255,${a})`);
  }
};
/** a leaf tumbling (120 x 120) */
export const fxLeaf = (p: Pen, a: number, col: string) => { const g = p.g; g.save(); g.translate(60, 60); g.rotate(a); p.poly([[-44, 0], [-14, -24], [30, -14], [48, 0], [28, 16], [-14, 22]], col, 6); p.line([[-52, 2], [36, 0]], INK, 4, false); g.restore(); };
/** a mallard duck sitting on the water (400 x 300), facing right; cross = annoyed brow */
export const fxDuck = (p: Pen, cross = false) => {
  p.poly([[60, 170], [30, 120], [110, 140], [240, 140], [320, 180], [270, 240], [120, 246]], "#b08a62", 9);
  p.ell(195, 190, 78, 36, "#8a6a4a", 6);
  p.poly([[220, 150], [235, 90], [290, 90], [300, 175]], "#2f7a52", 8);
  p.ell(265, 82, 52, 44, "#2f7a52", 8);
  p.poly([[308, 76], [372, 90], [366, 108], [306, 104]], "#f2a02c", 7);
  p.dot(278, 70, 9);
  if (cross) p.line([[250, 46], [296, 62]], INK, 9, false);
  p.line([[232, 134], [288, 136]], "#f4f1ea", 9, false);
  p.line([[40, 252], [340, 252]], "rgba(255,255,255,0.8)", 8, false);
};
/** a wooden slop bucket tipping (400 x 400), a 0..1 */
export const fxBucket = (p: Pen, a: number) => {
  const g = p.g; g.save(); g.translate(200, 200); g.rotate(1.7 * a);
  p.poly([[-95, -90], [95, -90], [72, 110], [-72, 110]], "#9a6236", 10);
  for (const y of [-55, 70]) p.line([[-92 + (y + 90) * 0.1, y], [92 - (y + 90) * 0.1, y]], "#3a3f4a", 16, false);
  p.ell(0, -90, 95, 24, "#c8a050", 8);
  p.arc(0, -90, 95, 90, 180, 360, 9, "#5a5f6a");
  g.restore();
};
/** greasy dishwater sheeting down, with fish bones and a cabbage leaf (300 x 700) */
export const fxSlop = (p: Pen, u: number, t: number) => {
  if (u < 0.02) return;
  const L = 640 * Math.min(1, u);
  const left: P2[] = [], right: P2[] = [];
  for (let i = 0; i <= 14; i++) { const v = i / 14, y = 20 + L * v, w = 26 + 70 * v + 10 * Math.sin(v * 12 - t * 18); left.push([90 + 60 * v - w / 2, y]); right.unshift([90 + 60 * v + w / 2, y]); }
  p.poly([...left, ...right], "#c9b45a", 8);
  for (let k = 0; k < 5; k++) { const v = (t * 1.8 + k / 5) % 1; if (v < u) p.ell(90 + 60 * v + (k % 2 ? 24 : -22), 30 + L * v, 16, 11, k % 2 ? "#7aa84a" : "#f4e0a0", 4); }
  const v = (t * 1.3) % 1; if (v < u) { const x = 90 + 60 * v, y = 40 + L * v; p.ell(x, y, 40, 17, "#9fb6c4", 6); p.poly([[x + 30, y], [x + 62, y - 22], [x + 62, y + 22]], "#9fb6c4", 6); p.dot(x - 18, y - 3, 6); }
};
/** a flat puddle seen on the ground (400 x 300); calm 0..1 flattens its ripples */
export const fxPuddle = (p: Pen, calm: number, t: number) => {
  p.poly([[40, 150], [90, 70], [200, 52], [320, 80], [372, 160], [300, 236], [180, 250], [80, 224]], calm > 0.5 ? "#a9d6ee" : "#4f93a8", 8);
  if (calm < 0.95) for (let k = 0; k < 6; k++) { const x = 100 + (k % 3) * 90 + 10 * Math.sin(t * 7 + k), y = 110 + Math.floor(k / 3) * 70; p.arc(x, y, 34, 14, 200, 340, 7 * (1 - calm) + 1, "#e6f6f8"); }
  if (calm > 0.3) { p.line([[110, 130], [230, 112]], "#ffffff", 12, false); p.line([[190, 196], [290, 182]], "#f6e0a0", 9, false); }
};

// ---------------- explainer cards (900 x 1400) ----------------
const wavePts = (y0: number, amp: number, ph: number, x0 = 60, x1 = 840, n = 60): P2[] => {
  const pts: P2[] = [];
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, s = Math.sin(x * 0.022 - ph * TAU); pts.push([x, y0 - amp * (s + 0.35 * s * s)]); }
  return pts;
};
const sea = (p: Pen, surf: P2[], col: string, bottom = 1340) => { p.poly([...surf, [840, bottom], [60, bottom]], col, 0); p.stroke(surf, 14, INK); p.stroke(surf, 6, "#dff6fa"); };
/** the old writer's tip: a diver pours oil, the surface goes flat and the sea bed shows (clear 0..1) */
export const fxRomanCard = (p: Pen, clear: number, t: number) => {
  card(p, "#f2dfb0");
  p.poly([[60, 60], [840, 56], [840, 420], [60, 424]], "#bfe0f2", 0);
  p.ell(690, 190, 70, 70, "#f6c84a", 7);
  const surf = wavePts(420, 34 * (1 - clear) + 2, t * 0.9);
  sea(p, surf, `rgb(${Math.round(50 - 14 * clear)},${Math.round(104 + 44 * clear)},${Math.round(130 + 52 * clear)})`);
  // the sea bed: sand, an amphora, shells, a starfish; hidden in murk until clear
  const g = p.g; g.save(); g.globalAlpha = 0.18 + 0.82 * clear;
  p.poly([[60, 1130], [250, 1090], [470, 1150], [650, 1100], [840, 1140], [840, 1340], [60, 1340]], "#e8cf92", 8);
  p.poly([[560, 940], [640, 940], [632, 980], [690, 1040], [660, 1140], [600, 1185], [540, 1140], [510, 1040], [568, 980]], "#c8643f", 9);
  for (const s of [-1, 1]) p.arc(600 + s * 62, 1010, 40, 56, s > 0 ? 270 : 90, s > 0 ? 450 : 270, 12, "#c8643f");
  sparkle(p, 250, 1200, 66, "#f2804a");
  for (const [x, y] of [[380, 1230], [720, 1220], [160, 1260]] as const) { p.ell(x, y, 36, 28, "#f6e6d0", 6, 180, 360); for (let k = -1; k <= 1; k++) p.line([[x, y], [x + k * 22, y - 22]], INK, 4, false); }
  g.restore();
  // light beams through the calm surface
  if (clear > 0.05) { g.save(); g.globalAlpha = 0.28 * clear; for (const x of [170, 420, 650]) p.poly([[x, 430], [x + 90, 430], [x + 190, 1130], [x - 20, 1130]], "#fff7d0", 0); g.restore(); }
  // the oil film on top
  if (clear > 0.02) { p.line([[450 - 380 * clear, 416], [450 + 380 * clear, 416]], "#f2c230", 18); }
  // the diver, swimming down with a little jar
  const by = 640 + 20 * Math.sin(t * 3);
  p.line([[230, by - 40], [150, by - 140]], "#e8b088", 30); p.line([[230, by - 40], [120, by - 60]], "#e8b088", 30);
  p.line([[250, by - 20], [370, by + 80]], "#e8b088", 76); p.line([[276, by + 4], [330, by + 48]], "#f4f1ea", 80);
  p.line([[360, by + 90], [420, by + 170]], "#e8b088", 30);
  p.ell(430, by + 120, 62, 58, "#ffe2c2", 9); p.ell(425, by + 78, 60, 30, "#5a3b2a", 7, 180, 360);
  p.dot(448, by + 118, 9); p.dot(412, by + 114, 9); p.arc(430, by + 136, 20, 12, 20, 160, 7);
  p.poly([[160, by - 190], [214, by - 178], [196, by - 100], [140, by - 114]], "#c8743a", 8);
  for (let k = 0; k < 4; k++) { const v = (t * 0.8 + k / 4) % 1; p.ell(190 + 14 * Math.sin(k * 3 + t * 4), by - 190 - v * (by - 620), 13 + 5 * k, 11 + 4 * k, "#f2c230", 4); }
  for (let k = 0; k < 4; k++) { const v = (t * 0.7 + k / 4) % 1; p.ell(470 + 10 * Math.sin(t * 5 + k), by + 60 - 190 * v, 10 + 6 * v, 10 + 6 * v, null, 4); }
};
/** the walking stick with its secret: a bamboo cane, the top joint cut away to show the oil (fill 0..1) */
export const fxCaneCard = (p: Pen, fill: number, t: number) => {
  card(p, "#3f6a5a");
  const g = p.g; g.save(); g.translate(430, 690); g.rotate(0.17);
  const joint = (y0: number, y1: number, w: number) => { p.poly([[-w, y0], [w, y0], [w - 4, y1], [4 - w, y1]], "#d9b25a", 11); p.poly([[-w - 11, y1 - 13], [w + 11, y1 - 13], [w + 11, y1 + 13], [-w - 11, y1 + 13]], "#a8823a", 9); p.line([[-w * 0.45, y0 + 30], [-w * 0.4, y1 - 36]], "#f2d890", 11, false); };
  joint(70, 235, 48); joint(235, 400, 44); joint(400, 520, 40);
  p.poly([[-40, 533], [40, 533], [18, 580], [-18, 580]], "#8d95a4", 9);
  // the open top joint
  p.poly([[-60, -440], [60, -440], [55, 70], [-55, 70]], "#d9b25a", 11);
  p.poly([[-36, -414], [36, -414], [33, 44], [-33, 44]], "#4a3420", 8);
  const top = 44 - 400 * fill, surf: P2[] = [];
  for (let i = 0; i <= 10; i++) surf.push([-33 + i * 6.6, top + 7 * Math.sin(i * 1.1 + t * 9)]);
  p.poly([...surf, [33, 44], [-33, 44]], "#f2c230", 5);
  p.line([[-14, top + 34], [-14, 16]], "#fff3b0", 9, false);
  p.poly([[-66, 56], [66, 56], [66, 82], [-66, 82]], "#a8823a", 9);
  // the brass knob handle, unscrewed and lifted off, with its red wrist cord
  g.save(); g.translate(110, -540); g.rotate(0.65);
  p.stroke([[-50, 10], [-130, 70], [-120, 170], [-60, 140], [-66, 60], [-50, 20]], 22, INK); p.stroke([[-50, 10], [-130, 70], [-120, 170], [-60, 140], [-66, 60], [-50, 20]], 12, "#d6323a");
  p.poly([[-52, -14], [52, -14], [46, 44], [-46, 44]], "#a8823a", 9);
  p.ell(0, -62, 74, 62, "#e8c45a", 10); p.ell(-24, -86, 20, 14, "#fff3b0", 0);
  g.restore();
  g.restore();
  // a golden drop lifting out of the open end
  p.ell(500, 190 + 10 * Math.sin(t * 7), 18, 24, "#f2c230", 7);
  for (let k = 0; k < 4; k++) sparkle(p, [190, 700, 170, 740][k], [330, 760, 900, 1130][k], 26 + 16 * Math.abs(Math.sin(t * 5 + k * 1.7)), "#fff3b0");
};
/** a little cartoon wind hand: white glove, trailing wind lines; grip 0 open .. 1 pinching */
const windHand = (p: Pen, x: number, y: number, a: number, grip: number) => {
  const g = p.g; g.save(); g.translate(x, y); g.rotate(a);
  for (let k = -1; k <= 1; k++) p.line([[-250, k * 40 - 20], [-110, k * 30 - 12]], "#ffffff", 14);
  p.ell(-60, -10, 66, 54, "#ffffff", 9);
  for (let k = 0; k < 3; k++) p.line([[-20, -40 + k * 30], [46 - 14 * grip, -42 + k * 30 + 22 * grip]], "#ffffff", 26);
  p.line([[-50, 30], [0 + 10 * grip, 66 - 10 * grip]], "#ffffff", 26);
  g.restore();
};
/** wind makes waves: hands grab the water's skin and drag it up into waves (grab 0..1) */
export const fxWindCard = (p: Pen, grab: number, t: number) => {
  card(p, "#a6d0f0");
  const amp = 14 + 100 * grab, ph = t * 0.55;
  const surf = wavePts(860, amp, ph);
  sea(p, surf, "#1f7fa8");
  p.stroke(surf.map(([x, y]) => [x, y + 24] as P2), 10, "#7fd0dc");
  for (let k = 0; k < 2; k++) {
    // each hand rides a crest
    const cx = ((Math.PI / 2 + TAU * (k + 0.5 + ph)) / 0.022) % 780;
    const x = 60 + ((cx + 780) % 780), y = 860 - amp * 1.35;
    windHand(p, x - 26, y - 30 - 60 * (1 - grab), 0.45, grab);
  }
  for (let k = 0; k < 4; k++) { const u = (t * 0.6 + k / 4) % 1; arrow(p, 90 + 480 * u, 190 + k * 110, 260 + 480 * u, 190 + k * 110, 26, "#ffffff", 8); }
  for (let k = 0; k < 7; k++) p.ell(130 + k * 108, 1100 + (k % 2) * 110, 26, 18, "rgba(255,255,255,0.18)", 0);
};
/** one oil molecule standing on the water: a gold head in the water, a zig-zag tail in the air */
const oilMol = (p: Pen, x: number, y: number, s: number, sway: number) => {
  const pts: P2[] = [[x, y]];
  for (let i = 1; i <= 5; i++) pts.push([x + (i % 2 ? 0.28 : -0.28) * s + sway * i * 0.05 * s, y - i * 0.62 * s]);
  p.stroke(pts, s * 0.34 + 8, INK); p.stroke(pts, s * 0.34, "#e8a82c");
  p.ell(x, y, s * 0.5, s * 0.5, "#d6323a", Math.max(4, s * 0.12));
};
/** the oil spreads into a thin film and the wind cannot get a grip (spread 0..1, slip 0..1) */
export const fxFilmCard = (p: Pen, spread: number, slip: number, t: number) => {
  card(p, "#a6d0f0");
  const amp = 100 * (1 - spread) + 4;
  const surf = wavePts(860, amp, t * 0.55);
  sea(p, surf, "#1f7fa8");
  // the film grows from a drop in the middle
  const half = 40 + 360 * spread, film = surf.filter(([x]) => Math.abs(x - 450) <= half);
  if (film.length > 1) { p.stroke(film, 34, INK); p.stroke(film, 22, "#f2c230"); p.stroke(film.map(([x, y]) => [x, y - 5] as P2), 5, "#fff3b0"); }
  if (spread < 0.35) { const v = Math.min(1, spread / 0.35); p.ell(450, 420 + 390 * v, 40, 52, "#f2c230", 9); }
  // the hands skid along the top and tumble off
  for (let k = 0; k < 2; k++) {
    const u = (t * (0.5 + 0.7 * slip) + k / 2) % 1;
    windHand(p, 160 + 640 * u, 740 - 150 * k - 130 * slip * u, -0.35 * slip - 0.9 * slip * u * u, 1 - slip);
    if (slip > 0.5) for (let j = 0; j < 3; j++) p.line([[100 + 640 * u - j * 20, 806 - 150 * k + j * 12], [190 + 640 * u - j * 20, 800 - 150 * k + j * 12]], "#ffffff", 9);
  }
  for (let k = 0; k < 4; k++) { const u = (t * 0.6 + k / 4) % 1; arrow(p, 90 + 480 * u, 150 + k * 90, 260 + 480 * u, 150 + k * 90 - 40 * slip, 22, "#ffffff", 7); }
  if (spread > 0.7) for (let k = 0; k < 4; k++) sparkle(p, 150 + k * 200, 920 + 20 * Math.sin(t * 4 + k), 20 + 12 * Math.abs(Math.sin(t * 5 + k)), "#ffffff");
};
/** a buttered hand tries to crumple a tablecloth and slides straight off (u 0 reaching .. 1 gone, slip phase) */
export const fxClothCard = (p: Pen, reach: number, slip: number, t: number) => {
  card(p, "#c25a4a");
  p.poly([[90, 760], [810, 760], [870, 960], [30 + 30, 960]], "#f6f1e4", 10);
  p.poly([[60, 960], [870, 960], [850, 1110], [80, 1110]], "#e2dccb", 10);
  for (let k = 0; k < 7; k++) p.line([[140 + k * 110, 968], [150 + k * 108, 1100]], "rgba(90,80,70,0.35)", 12, false);
  for (const x of [140, 740]) p.poly([[x, 1110], [x + 56, 1110], [x + 48, 1330], [x + 8, 1330]], "#8a5a36", 9);
  // a teacup that never moves
  p.poly([[640, 700], [750, 700], [730, 810], [660, 810]], "#7fb2e0", 9); p.arc(752, 745, 30, 30, 270, 450, 12, "#7fb2e0"); p.ell(695, 816, 90, 18, "#7fb2e0", 8);
  // butter streak left behind
  if (slip > 0.02) { const x1 = 300 + 520 * Math.min(1, slip * 1.4); p.line([[300, 828], [x1, 836]], "#f6d84a", 46); p.line([[320, 818], [x1 - 40, 822]], "#fff3b0", 12, false); }
  // the hand
  const hx = 120 + 190 * reach + 700 * slip * slip, hy = 560 + 190 * reach - 190 * slip * slip, a = -0.15 + 1.1 * slip;
  const g = p.g; g.save(); g.translate(hx, hy); g.rotate(a);
  p.poly([[-300, -90], [-120, -62], [-120, 66], [-300, 100]], "#3f6fb5", 10);
  p.poly([[-130, -70], [60, -76], [96, -20], [90, 66], [-130, 70]], "#ffe2c2", 10);
  for (let k = 0; k < 4; k++) { const y = -58 + k * 40; p.line([[60, y], [170 + (k % 2) * 16, y + 24 - 6 * Math.sin(t * 18 + k) * (1 - slip)]], "#ffe2c2", 32); }
  p.line([[-60, 56], [30, 120]], "#ffe2c2", 36);
  p.poly([[-70, -76], [40, -84], [80, -40], [40, -10], [0, -40], [-30, -6], [-80, -36]], "#f6d84a", 8);
  p.dot(10, 8, 18, "#f6d84a"); p.dot(110, 40, 14, "#f6d84a");
  g.restore();
  if (slip > 0.1) { for (let k = 0; k < 4; k++) p.line([[hx - 330 - k * 22, hy - 60 + k * 46], [hx - 200 - k * 22, hy - 66 + k * 46]], "#ffffff", 12); sparkle(p, hx - 140, hy - 150, 34, "#fff3b0"); }
  // butter dish
  p.poly([[110, 300], [330, 300], [310, 380], [130, 380]], "#dfe4ec", 9); p.poly([[150, 230], [290, 230], [290, 300], [150, 300]], "#f6d84a", 9);
};
/** the layer one molecule deep: oil molecules in a single row on the water (on 0..1 they stand up, mark = bracket) */
export const fxMoleculeCard = (p: Pen, on: number, mark: number, t: number) => {
  card(p, "#1d2b55");
  p.poly([[60, 900], [840, 896], [844, 1340], [56, 1344]], "#1f6f9a", 0);
  p.line([[60, 900], [840, 897]], "#7fd0dc", 14);
  for (let k = 0; k < 15; k++) molecule(p, 130 + (k % 5) * 160 + (Math.floor(k / 5) % 2) * 60, 1000 + Math.floor(k / 5) * 130 + 6 * Math.sin(t * 6 + k), 34, Math.sin(t * 2 + k) * 0.8);
  for (let k = 0; k < 8; k++) {
    const u = Math.min(1, Math.max(0, on * 1.6 - k * 0.08)), x = 105 + k * 88;
    if (u <= 0) continue;
    oilMol(p, x, 884 - 500 * (1 - u) * (1 - u), 66, Math.sin(t * 3 + k) * (1.4 - u));
  }
  // nothing above it: a bracket over exactly one molecule's height, and a dashed ceiling
  if (mark > 0.02) {
    const y0 = 884, y1 = 650;
    for (let k = 0; k < 13; k++) p.line([[80 + k * 60, y1], [80 + k * 60 + 32 * mark, y1]], "#ffffff", 9, false);
    arrow(p, 790, (y0 + y1) / 2, 790, y0 + 4, 16 * mark, "#fff3b0", 6); arrow(p, 790, (y0 + y1) / 2, 790, y1, 16 * mark, "#fff3b0", 6);
    sparkle(p, 450, 420, 60 * mark, "#fff3b0"); sparkle(p, 250, 300, 34 * mark, "#ffffff"); sparkle(p, 660, 270, 26 * mark, "#ffffff");
  }
};
/** the finale inset: a round magnifier showing the single layer (600 x 600) */
export const fxInset = (p: Pen, pop: number, t: number) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(300, 300); g.scale(pop, pop); g.translate(-300, -300);
  p.line([[170, 480], [90, 580]], "#8a5a36", 44);
  p.ell(310, 290, 262, 262, "#1d2b55", 0);
  const ring: P2[] = []; for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; ring.push([310 + 256 * Math.cos(a), 290 + 256 * Math.sin(a)]); }
  p.clip(ring, () => {
    p.poly([[40, 380], [580, 380], [580, 560], [40, 560]], "#1f6f9a", 0); p.line([[40, 380], [580, 380]], "#7fd0dc", 10);
    for (let k = 0; k < 8; k++) molecule(p, 90 + (k % 4) * 140 + Math.floor(k / 4) * 60, 430 + Math.floor(k / 4) * 70, 22, Math.sin(t * 3 + k));
    for (let k = 0; k < 7; k++) oilMol(p, 100 + k * 72, 368, 46, Math.sin(t * 3 + k) * 0.6);
  });
  p.ell(310, 290, 262, 262, null, 34); p.ell(310, 290, 262, 262, null, 16);
  p.stroke(ring.concat([ring[0]]), 18, "#e8c45a");
  p.arc(310, 290, 212, 212, 200, 255, 22, "rgba(255,255,255,0.85)"); p.arc(310, 290, 212, 212, 264, 278, 22, "rgba(255,255,255,0.85)");
  g.restore();
};
