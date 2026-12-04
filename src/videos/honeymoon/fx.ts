// Effect drawings for "A Thermometer for Two" (flat ink cards, no words or numerals): Joule's thermometer, petals,
// drips and a towel, and the explainer cards (the warmer foot of a waterfall, Niagara, falling water turning into
// jiggling molecules, jiggles as heat, the warm paperclip, the medal, the food label).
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
/** the old writer's tip: a diver pours oil, the surface goes flat and the sea bed shows (clear 0..1) */

// ---------------- small world props and effects ----------------
/** Joule's travelling thermometer (200 x 700), bulb at the bottom: level 0..1 of the red column, wet 0..1 = drops and
 *  a fogged glass */
export const fxThermo = (p: Pen, level: number, wet = 0) => {
  p.poly([[70, 40], [130, 40], [140, 70], [140, 560], [60, 560], [60, 70]], "#f4fbff", 9);
  p.poly([[64, 20], [136, 20], [136, 62], [64, 62]], "#d9a441", 7);
  p.ell(100, 600, 62, 62, "#f4fbff", 9);
  p.ell(100, 600, 42, 42, RED, 0);
  const top = 560 - 470 * Math.max(0, Math.min(1, level));
  p.poly([[90, top], [110, top], [110, 600], [90, 600]], RED, 0);
  for (let k = 0; k < 10; k++) { const y = 110 + k * 45; p.line([[60, y], [k % 2 ? 84 : 96, y]], INK, k % 2 ? 4 : 6, false); }
  p.line([[118, 90], [118, 520]], "rgba(255,255,255,0.9)", 8, false);
  p.dot(78, 584, 10, "rgba(255,255,255,0.75)");
  if (wet > 0.02) {
    const g = p.g; g.save(); g.globalAlpha = 0.55 * wet; p.poly([[62, 72], [138, 72], [138, 556], [62, 556]], "#e8f0f4", 0); g.restore();
    for (let k = 0; k < 7; k++) { const y = 120 + ((k * 137) % 420), x = k % 2 ? 66 : 134; p.ell(x, y, 12, 16, "#bfe6f6", 5); p.dot(x - 3, y - 5, 4, "#ffffff"); }
    p.ell(100, 676, 14, 20, "#bfe6f6", 5);
  }
};
/** a confetti petal (120 x 120) */
export const fxPetal = (p: Pen, col: string) => { p.poly([[60, 14], [96, 52], [60, 106], [24, 52]], col, 6); p.line([[60, 24], [60, 92]], "rgba(255,255,255,0.6)", 5, false); };
/** a towel held out (300 x 260), folded over the arm */
export const fxTowel = (p: Pen) => {
  p.poly([[30, 40], [270, 30], [258, 230], [42, 236]], "#f4f1ea", 9);
  for (const y of [70, 190]) p.line([[40, y], [264, y - 4]], "#6f9fd8", 14, false);
  p.line([[40, 120], [264, 116]], "rgba(36,23,38,0.25)", 6, false);
};
/** water drops flying off (120 x 120) */
export const fxDrip = (p: Pen) => { p.ell(60, 70, 26, 32, "#bfe6f6", 7); p.poly([[42, 50], [60, 12], [78, 50]], "#bfe6f6", 0); p.line([[42, 50], [60, 14]], INK, 6, false); p.line([[78, 50], [60, 14]], INK, 6, false); p.dot(52, 64, 7, "#ffffff"); };

// ---------------- explainer cards (portrait 900 x 1400, no words or numerals) ----------------
/** a little thermometer drawn on a card: (x, y) = bulb centre, h = tube length, level 0..1 */
const cardThermo = (p: Pen, x: number, y: number, h: number, level: number, s = 1) => {
  p.poly([[x - 22 * s, y - h], [x + 22 * s, y - h], [x + 22 * s, y], [x - 22 * s, y]], "#f4fbff", 8);
  p.ell(x, y + 10 * s, 38 * s, 38 * s, "#f4fbff", 8); p.ell(x, y + 10 * s, 26 * s, 26 * s, RED, 0);
  p.poly([[x - 8 * s, y - h * level], [x + 8 * s, y - h * level], [x + 8 * s, y + 10], [x - 8 * s, y + 10]], RED, 0);
  for (let k = 1; k < 8; k++) p.line([[x - 22 * s, y - (h * k) / 8], [x - 8 * s, y - (h * k) / 8]], INK, 4, false);
};
const fallSheet = (p: Pen, x0: number, x1: number, y0: number, y1: number, t: number, deep = "#3f9fc8") => {
  p.poly([[x0, y0], [x1, y0], [x1 + 20, y1], [x0 - 20, y1]], deep, 9);
  for (let k = 0; k < 7; k++) {
    const x = x0 + ((k + 0.5) / 7) * (x1 - x0), ph = (t * 1.3 + k * 0.37) % 1;
    const a = y0 + (y1 - y0) * ph * 0.7, b = Math.min(y1 - 10, a + (y1 - y0) * 0.3);
    p.line([[x, a], [x + (k % 2 ? 4 : -4), b]], "#dff6fa", 9 * Math.sin(Math.PI * ph) + 0.5, false);
  }
};
const foam = (p: Pen, x: number, y: number, w: number, t: number) => {
  for (let k = 0; k < 6; k++) { const r = 34 + 14 * Math.sin(t * 5 + k * 1.9); p.ell(x - w / 2 + (k + 0.5) * (w / 6), y - 8 * Math.sin(k * 2.1 + t * 3), r, r * 0.75, "#ffffff", 7); }
};
/** line 5-6: a waterfall with a thermometer at its top and one at its foot (the foot one creeps warmer), then the cliff
 *  towers up much taller and the foot thermometer climbs one clear step */
export const fxFallCard = (p: Pen, warm: number, tall: number, step: number, t: number) => {
  card(p, "#bfe2f2");
  const top = 380 - 250 * tall, lip = top + 30;
  // the cliff and the falling water
  p.poly([[60, 1340], [60, top], [380, top - 10], [420, lip], [420, 1340]], "#8f8a94", 10);
  for (let k = 0; k < 6; k++) { const y = top + 80 + k * ((1180 - top) / 6); p.line([[80, y], [390, y + 14]], "rgba(36,23,38,0.35)", 6, false); }
  p.poly([[60, top - 30], [380, top - 40], [380, top], [60, top]], "#62ae4c", 9);
  fallSheet(p, 420, 520, lip, 1180, t);
  // the pool
  p.poly([[60, 1170], [840, 1170], [840, 1340], [60, 1340]], "#3f8fc0", 0); p.line([[60, 1170], [840, 1170]], INK, 10); p.line([[60, 1174], [840, 1174]], "#bfeaf6", 5, false);
  foam(p, 480, 1180, 240, t);
  // thermometers: the cold one at the lip, the one in the pool getting warmer
  cardThermo(p, 650, top + 230, 170, 0.35);
  p.ell(650, top + 40, 70, 22, "#9fd0f0", 0);
  cardThermo(p, 690, 1100, 250, 0.35 + 0.12 * warm + 0.22 * step);
  if (warm > 0.05) for (let k = 0; k < 3; k++) { const u = (t * 0.8 + k / 3) % 1; p.stroke([[740 + k * 26, 900 - 120 * u], [752 + k * 26, 860 - 120 * u], [740 + k * 26, 820 - 120 * u]], 7 * Math.sin(Math.PI * u) * warm + 0.01, "#f2702a"); }
  arrow(p, 590, top + 330, 590, 950, 26, "#fff3b0", 7);
  if (step > 0.02) { sparkle(p, 770, 1100 - 250 * (0.35 + 0.12 * warm + 0.22 * step), 50 * step, "#fff3b0"); }
};
/** line 7: the wide horseshoe falls, mist, and the river below it nudging one thermometer up a sliver */
export const fxNiagaraCard = (p: Pen, nudge: number, t: number) => {
  card(p, "#a8d4f0");
  p.poly([[60, 60], [840, 56], [840, 420], [60, 424]], "#cfe8f8", 0);
  p.ell(700, 170, 60, 60, "#f6c84a", 7);
  // far bank, the river above, the curved brink and the falls
  p.poly([[60, 420], [840, 400], [840, 520], [60, 540]], "#5aa04a", 9);
  p.poly([[60, 520], [840, 500], [840, 590], [60, 610]], "#3f9fc8", 8);
  const brink: P2[] = []; for (let i = 0; i <= 24; i++) { const u = i / 24; brink.push([60 + 780 * u, 600 + 90 * Math.sin(Math.PI * u)]); }
  const foot: P2[] = brink.map(([x, y]) => [x, y + 380]);
  p.poly([...brink, ...foot.slice().reverse()], "#5fb2d8", 10);
  for (let k = 0; k < 22; k++) { const [x, y] = brink[k + 1], ph = (t * 1.2 + k * 0.29) % 1; p.line([[x, y + 20 + 260 * ph * 0.6], [x, y + 20 + 260 * ph * 0.6 + 110]], "#e6f8fc", 8 * Math.sin(Math.PI * ph) + 0.5, false); }
  // mist and the river below
  p.poly([[60, 1000], [840, 1000], [840, 1340], [60, 1340]], "#2f7fb0", 0); p.line([[60, 1000], [840, 1000]], INK, 10);
  for (let k = 0; k < 9; k++) { const r = 60 + 16 * Math.sin(t * 2 + k); p.ell(100 + k * 90, 990 - 20 * Math.sin(k * 1.7 + t), r, r * 0.6, "rgba(255,255,255,0.9)", 0); }
  cardThermo(p, 720, 1250, 190, 0.4 + 0.07 * nudge);
  if (nudge > 0.05) arrow(p, 790, 1150, 790, 1090, 18 * nudge + 0.1, "#fff3b0", 6);
};
/** lines 13-14: drops fall faster (speed lines), crash, and the water below turns into jiggling molecules */
export const fxJiggleCard = (p: Pen, fall: number, crash: number, jig: number, t: number) => {
  card(p, "#1d2b55");
  p.poly([[60, 860], [840, 856], [844, 1340], [56, 1344]], "#1f6f9a", 0);
  p.line([[60, 860], [840, 857]], "#7fd0dc", 14);
  // three drops falling with growing speed lines
  for (let k = 0; k < 3; k++) {
    const x = 260 + k * 190, y = 180 + 640 * Math.min(1, fall * (1 + k * 0.08)) ** 2;
    if (crash > 0.5 && y > 760) continue;
    const L = 40 + 260 * fall;
    for (const dx of [-26, 0, 26]) p.line([[x + dx, y - 60 - L], [x + dx, y - 60]], "rgba(223,246,250,0.8)", 7, false);
    p.ell(x, y, 40, 50, "#bfe6f6", 8); p.poly([[x - 30, y - 24], [x, y - 80], [x + 30, y - 24]], "#bfe6f6", 0); p.line([[x - 30, y - 24], [x, y - 80], [x + 30, y - 24]], INK, 8, false);
  }
  // the crash: a splash crown
  if (crash > 0.02 && crash < 1) for (let k = 0; k < 9; k++) { const a = Math.PI + (k / 8) * Math.PI, r = 60 + 220 * crash; p.ell(450 + r * Math.cos(a), 860 + r * 0.6 * Math.sin(a), 22 * (1 - crash) + 4, 30 * (1 - crash) + 4, "#bfe6f6", 6); }
  // molecules: calm rows, then jiggling harder with motion marks
  for (let k = 0; k < 15; k++) {
    const j = 4 + 22 * jig, x = 130 + (k % 5) * 160 + (Math.floor(k / 5) % 2) * 60 + j * Math.sin(t * 23 + k * 2.3), y = 970 + Math.floor(k / 5) * 125 + j * Math.cos(t * 19 + k * 1.7);
    molecule(p, x, y, 32, Math.sin(t * 9 * (0.3 + jig) + k) * (0.4 + jig));
    if (jig > 0.2) for (const s of [-1, 1]) p.arc(x + s * 52, y, 18, 26, s > 0 ? -50 : 130, s > 0 ? 50 : 230, 6 * jig, "#fff3b0");
  }
};
/** line 14: jiggles ARE heat: the molecules glow warm, heat rises off the water and a thermometer climbs */
export const fxHeatCard = (p: Pen, hot: number, t: number) => {
  card(p, "#2a2148");
  for (let k = 0; k < 15; k++) {
    const j = 22, x = 150 + (k % 4) * 150 + (Math.floor(k / 4) % 2) * 50 + j * Math.sin(t * 23 + k * 2.3), y = 600 + Math.floor(k / 4) * 150 + j * Math.cos(t * 19 + k * 1.7);
    if (hot > 0.1) p.ell(x, y, 70, 70, `rgba(255,${Math.round(150 - 40 * hot)},80,${0.35 * hot})`, 0);
    molecule(p, x, y, 36, Math.sin(t * 12 + k) * 1.1, hot);
  }
  for (let k = 0; k < 4; k++) { const u = (t * 0.7 + k / 4) % 1, x = 170 + k * 150, pts: P2[] = []; for (let i = 0; i <= 10; i++) { const v = i / 10; pts.push([x + 16 * Math.sin(v * 9 + t * 5 + k), 470 - 260 * u - 120 * v]); } p.stroke(pts, 14, `rgba(36,23,38,${0.9 * Math.sin(Math.PI * u) * hot})`); p.stroke(pts, 8, `rgba(242,112,42,${Math.sin(Math.PI * u) * hot})`); }
  cardThermo(p, 760, 1260, 420, 0.25 + 0.55 * hot, 1.2);
};
/** line 15: a hand bending a paperclip back and forth; the bend glows warm */
export const fxClipCard = (p: Pen, bend: number, hot: number, t: number) => {
  card(p, "#f2dfb0");
  const ang = 0.55 * Math.sin(t * 9) * bend, cx = 450, cy = 700;
  if (hot > 0.05) { p.ell(cx, cy, 140 * hot + 20, 140 * hot + 20, `rgba(255,140,60,${0.45 * hot})`, 0); p.ell(cx, cy, 70 * hot + 10, 70 * hot + 10, `rgba(255,220,120,${0.6 * hot})`, 0); }
  // the fixed half of the clip, held in the left hand
  const clip = (pts: P2[]) => { p.stroke(pts, 30, INK); p.stroke(pts, 18, "#c9ced6"); p.stroke(pts, 6, "#ffffff"); };
  const loop = (x0: number, y0: number, dir: number, a: number): P2[] => {
    const out: P2[] = []; const c = Math.cos(a), s = Math.sin(a);
    const raw: P2[] = [[0, 0], [260, 0], [300, -40], [300, -90], [260, -130], [60, -130], [20, -95], [20, -60], [60, -30], [220, -30]];
    for (const [x, y] of raw) { const X = dir * x, Y = y; out.push([x0 + X * c - Y * s * dir, y0 + X * s * dir + Y * c]); }
    return out;
  };
  clip(loop(cx, cy, -1, 0));
  clip(loop(cx, cy, 1, ang));
  const hx = cx + 270 * Math.cos(ang), hy = cy + 270 * Math.sin(ang);
  p.line([[cx - 300, cy + 20], [cx - 340, 1330]], "#5f8a3a", 80); p.line([[hx + 30, hy + 20], [cx + 340, 1330]], "#5f8a3a", 80);
  // mitten hands
  p.ell(cx - 260, cy - 40, 90, 70, "#ffe2c2", 9); p.ell(cx - 200, cy - 80, 34, 24, "#ffe2c2", 7);
  p.ell(hx, hy - 40, 90, 70, "#ffe2c2", 9); p.ell(hx - 60, hy - 80, 34, 24, "#ffe2c2", 7);
  if (hot > 0.3) for (let k = 0; k < 3; k++) { const u = (t * 0.9 + k / 3) % 1, pts: P2[] = []; for (let i = 0; i <= 8; i++) { const v = i / 8; pts.push([cx - 50 + k * 50 + 12 * Math.sin(v * 9 + t * 6 + k), cy - 80 - 200 * u - 90 * v]); } p.stroke(pts, 13, `rgba(36,23,38,${0.9 * Math.sin(Math.PI * u)})`); p.stroke(pts, 7, "#f2702a"); }
  if (bend > 0.1) for (const s of [-1, 1]) p.arc(cx + 300 * s, cy + 40, 60, 60, s > 0 ? 20 : 160, s > 0 ? 80 : 220, 10, "#fff3b0");
};
/** line 17: a bronze medal with our own Joule (top hat, beard) in a laurel wreath, sparkling */
export const fxMedalCard = (p: Pen, shine: number, t: number) => {
  card(p, "#2f4a6a");
  for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU + t * 0.2; p.line([[450 + 260 * Math.cos(a), 640 + 260 * Math.sin(a)], [450 + 420 * Math.cos(a), 640 + 420 * Math.sin(a)]], "rgba(255,243,176,0.25)", 30, false); }
  // laurel
  for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const a = Math.PI / 2 + s * (0.35 + k * 0.27), x = 450 + 300 * Math.cos(a), y = 660 + 300 * Math.sin(a); p.ell(x, y, 22, 44, "#6fa84a", 6, 0, 360, (a * 180) / Math.PI + 90 * s); }
  p.ell(450, 640, 250, 250, "#d9a441", 12); p.ell(450, 640, 205, 205, "#c48a34", 6);
  // the profile: head, beard, top hat
  p.ell(450, 690, 100, 112, "#e8c07a", 8);
  p.ell(470, 760, 74, 58, "#a8742e", 7);
  p.poly([[370, 590], [540, 590], [528, 450], [382, 450]], "#8a5a26", 8); p.poly([[330, 600], [575, 600], [575, 630], [330, 630]], "#8a5a26", 8);
  p.dot(500, 680, 11, INK); p.arc(505, 720, 20, 10, 20, 160, 6);
  p.arc(450, 640, 228, 228, 200, 250, 16, "rgba(255,255,255,0.7)");
  sparkle(p, 640, 470, 40 + 30 * shine, "#ffffff"); sparkle(p, 270, 820, 26 + 20 * shine, "#fff3b0");
  // the ribbon
  p.poly([[380, 900], [450, 880], [430, 1150], [390, 1110], [340, 1160]], RED, 9); p.poly([[450, 880], [520, 900], [560, 1160], [510, 1110], [470, 1150]], "#2a5aa8", 9);
};
/** finale inset: a food label (lines and bars, no words or numbers) with a tiny thermometer stamped on it, 600 x 600 */
export const fxLabel = (p: Pen, pop: number, t: number) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(300, 300); g.scale(pop, pop); g.rotate(-0.06 + 0.02 * Math.sin(t * 2)); g.translate(-300, -300);
  p.poly([[120, 60], [480, 50], [490, 550], [110, 556]], "#fbf7ee", 12);
  p.poly([[140, 80], [460, 74], [462, 130], [140, 136]], INK, 0);
  for (let k = 0; k < 7; k++) { const y = 175 + k * 50; p.line([[150, y], [150 + (k % 3 ? 190 : 260), y]], "rgba(36,23,38,0.7)", k ? 9 : 14, false); p.line([[390, y], [450, y]], "rgba(36,23,38,0.7)", 9, false); if (k < 6) p.line([[140, y + 25], [462, y + 25]], "rgba(36,23,38,0.35)", 3, false); }
  // the stamp: a little red thermometer in a circle
  p.ell(400, 470, 62, 62, "#fff3b0", 8);
  p.poly([[390, 425], [410, 425], [410, 480], [390, 480]], "#f4fbff", 5); p.ell(400, 492, 16, 16, RED, 5); p.poly([[395, 448], [405, 448], [405, 490], [395, 490]], RED, 0);
  g.restore();
};
