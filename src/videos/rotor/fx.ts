// Effect drawings for "Can a Chimney Sail a Ship?" (flat ink cards, no words or numerals): thought bubbles, a sail
// and an oar struck out in red, a big red cross, a little electric motor with spin arrows, wind streaks, a fat forward
// arrow, and the explainer cards (a spinning tower in the wind shoved sideways; a football kicked with spin curving;
// one side of the ball sweeping the air along, the other pushing against it; the air rushing past one side faster and
// the ball shoved toward it; a football stretching into a striped tower as tall as a house; a small fuel pile beside a
// big one).
import { Pen, INK } from "../../engine/toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
const PAPER = "#f6eedb", RED = "#d6323a", BRASS = "#e8b04a";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const hsh = (i: number, s: number) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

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
const popIn = (p: Pen, pop: number, cx: number, cy: number, draw: () => void) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(cx, cy); g.scale(pop, pop); g.translate(-cx, -cy); draw(); g.restore();
};
// ---------------- small world fx ----------------
/** the "!" in a round bubble, popping in (400 x 400) */
export const fxBang = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.ell(200, 190, 150, 150, "#fff3b0", 10);
  p.poly([[180, 290], [160, 380], [230, 300]], "#fff3b0", 0);
  p.poly([[176, 90], [224, 90], [214, 225], [186, 225]], RED, 7);
  p.ell(200, 270, 24, 24, RED, 7);
});
/** a soft puff (300 x 300), u = age 0..1, tinted */
export const fxPuff = (p: Pen, u: number, col = "255,255,255") => {
  const r = 50 + 80 * u, a = 0.85 * (1 - u);
  for (const [dx, dy, k] of [[-40, 10, 0.8], [30, -10, 1], [0, -40, 0.7]] as const) p.ell(150 + dx * (0.6 + u), 150 + dy * (0.6 + u), r * k, r * k * 0.85, `rgba(${col},${a})`, 0);
};

// ---------------- small world fx ----------------
const BLUE = "#3f6fb5", SEA_C = "#4f93bf", ORANGE = "#e8792e";
/** a little cartoon boat (hull + cabin) centred at x, y, size k */
const boatIcon = (p: Pen, x: number, y: number, k: number, col = "#c8573a") => {
  p.poly([[x - 90 * k, y - 20 * k], [x + 90 * k, y - 20 * k], [x + 60 * k, y + 30 * k], [x - 70 * k, y + 30 * k]], col, 7);
  p.poly([[x - 30 * k, y - 20 * k], [x - 30 * k, y - 60 * k], [x + 30 * k, y - 60 * k], [x + 30 * k, y - 20 * k]], "#f4f1ea", 6);
};
const planeIcon = (p: Pen, x: number, y: number, k: number, col = "#9aa6b4") => {
  p.poly([[x - 100 * k, y], [x + 80 * k, y - 10 * k], [x + 110 * k, y + 5 * k], [x + 80 * k, y + 18 * k], [x - 100 * k, y + 14 * k]], col, 7);
  p.poly([[x - 10 * k, y + 4 * k], [x + 30 * k, y + 4 * k], [x - 20 * k, y + 80 * k], [x - 50 * k, y + 80 * k]], col, 6);
  p.poly([[x - 10 * k, y + 4 * k], [x + 30 * k, y + 4 * k], [x - 20 * k, y - 70 * k], [x - 50 * k, y - 70 * k]], col, 6);
  p.poly([[x - 100 * k, y], [x - 80 * k, y], [x - 110 * k, y - 40 * k], [x - 125 * k, y - 40 * k]], col, 6);
};
const waves = (p: Pen, x0: number, x1: number, y: number, amp: number, lam: number, col = SEA_C, w = 12, ph = 0) => {
  const pts: P2[] = [];
  for (let x = x0; x <= x1; x += 6) pts.push([x, y + amp * Math.sin(((x - x0) / lam + ph) * TAU)]);
  p.line(pts, col, w);
};
/** a thought bubble (500 x 420) popping in, with an icon: "hover" (a boat floating over the waves), "plane", "boat",
 *  "zzz" (a yawn: three z-shaped zigzags, not letters), "coin" (one lonely coin) */
export const fxBubble = (p: Pen, pop: number, kind: string, t = 0) => popIn(p, pop, 250, 380, () => {
  p.ell(110, 380, 18, 16, "#ffffff", 6); p.ell(150, 340, 26, 22, "#ffffff", 6);
  p.ell(260, 180, 220, 150, "#ffffff", 9);
  if (kind === "hover") {
    waves(p, 90, 430, 270, 12, 90, SEA_C, 14, t);
    const y = 175 + 10 * Math.sin(t * TAU * 0.8);
    boatIcon(p, 260, y, 1.1);
    for (const x of [200, 260, 320]) arrow(p, x, y + 70, x, y + 40, 12, "#bfe3f5", 4);
  } else if (kind === "plane") planeIcon(p, 260, 175, 1.1);
  else if (kind === "boat") { waves(p, 100, 420, 240, 10, 90); boatIcon(p, 260, 200, 1.1); }
  else if (kind === "coin") { p.ell(260, 190, 46, 46, BRASS, 8); p.ell(260, 190, 28, 28, null, 4); }
  else for (let i = 0; i < 3; i++) { const x = 150 + i * 100, y = 230 - i * 50, k = 0.6 + 0.25 * i; p.line([[x - 30 * k, y - 30 * k], [x + 30 * k, y - 30 * k], [x - 30 * k, y + 30 * k], [x + 30 * k, y + 30 * k]], BLUE, 12 * k); }
});
// ---------------- rotor fx ----------------
const STRIPE = ["#f4f1ea", "#d6323a"];
/** a striped cylinder seen side-on, x centre, y0 base, h tall, r radius, spin phase ph (stripes slide) */
const tower = (p: Pen, x: number, y0: number, h: number, r: number, ph: number) => {
  const n = 6, band = h / n, off = ((ph % 1) + 1) % 1;
  p.poly([[x - r, y0], [x + r, y0], [x + r, y0 - h], [x - r, y0 - h]], STRIPE[0], 8);
  const g = p.g; g.save(); g.beginPath(); g.rect(x - r, y0 - h, 2 * r, h); g.clip();
  for (let i = -1; i < n + 1; i++) { const yb = y0 - (i + off) * band; if (i % 2 === 0) p.poly([[x - r, yb], [x + r, yb - band * 0.35], [x + r, yb - band * 0.85], [x - r, yb - band * 0.5]], STRIPE[1], 0); }
  g.restore();
  p.poly([[x - r, y0], [x + r, y0], [x + r, y0 - h], [x - r, y0 - h]], null, 8);
  p.ell(x, y0 - h, r * 1.5, r * 0.32, "#e8e4da", 7);
};
/** a red cross over whatever (centred cx, cy, size k) */
const cross = (p: Pen, cx: number, cy: number, k: number) => {
  for (const s of [-1, 1]) p.poly([[cx - 120 * k, cy - s * 140 * k + s * 30 * k], [cx - 90 * k, cy - s * 140 * k], [cx + 120 * k, cy + s * 140 * k - s * 30 * k], [cx + 90 * k, cy + s * 140 * k]], RED, 6);
};
/** a sail struck out (400 x 400), popping in */
export const fxNoSail = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.ell(200, 200, 180, 180, "#ffffff", 9);
  p.line([[200, 60], [200, 330]], "#7a5a3a", 14);
  p.poly([[210, 80], [320, 290], [210, 290]], "#f4ecd8", 7);
  p.poly([[190, 110], [100, 280], [190, 280]], "#f4ecd8", 7);
  p.poly([[110, 300], [300, 300], [270, 340], [130, 340]], "#8a5a3a", 7);
  cross(p, 200, 200, 0.95);
});
/** an oar struck out (400 x 400), popping in */
export const fxNoOar = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.ell(200, 200, 180, 180, "#ffffff", 9);
  p.line([[90, 90], [270, 270]], "#9a6a3a", 18);
  p.poly([[250, 230], [330, 290], [310, 330], [230, 270]], "#b8844a", 7);
  p.ell(85, 85, 16, 16, "#7a5a3a", 6);
  cross(p, 200, 200, 0.95);
});
/** a big red cross (400 x 400), popping in */
export const fxCross = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => cross(p, 200, 200, 1.2));
/** a little electric motor (300 x 300) with a spark and curling spin arrows round it; t animates */
export const fxMotor = (p: Pen, t: number) => {
  p.poly([[70, 120], [230, 120], [230, 230], [70, 230]], "#4a6a8a", 8);
  for (let i = 0; i < 4; i++) p.line([[95 + 36 * i, 130], [95 + 36 * i, 220]], "#2e4a66", 6);
  p.ell(150, 120, 50, 18, "#8a9aaa", 6);
  const a = t * 7;
  for (let k = 0; k < 2; k++) {
    const b = a + k * Math.PI, pts: P2[] = [];
    for (let i = 0; i <= 12; i++) { const c = b + i * 0.12; pts.push([150 + 110 * Math.cos(c), 80 + 34 * Math.sin(c)]); }
    p.line(pts, "#ffd23a", 10);
    const e = pts[pts.length - 1], d = pts[pts.length - 2];
    arrow(p, d[0], d[1], e[0] + (e[0] - d[0]) * 2, e[1] + (e[1] - d[1]) * 2, 10, "#ffd23a", 4);
  }
  const fl = (Math.floor(t * 12) % 2) * 0.3 + 0.7;
  p.poly([[150, 150 - 30 * fl], [170, 175], [155, 175], [165, 205 + 10 * fl], [130, 168], [146, 168]], "#fff3b0", 5);
};
/** wind streaks (600 x 300) blowing left to right, t animates, u 0..1 fades in */
export const fxWind = (p: Pen, t: number, u = 1) => {
  for (let i = 0; i < 5; i++) {
    const ph = (t * 0.9 + i * 0.37) % 1, y = 40 + 55 * i, x0 = -120 + 640 * ph, pts: P2[] = [];
    for (let k = 0; k <= 16; k++) { const x = x0 + k * 14; pts.push([x, y + 8 * Math.sin(k * 0.5 + i)]); }
    const g = p.g; g.save(); g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 10;
    g.strokeStyle = `rgba(255,255,255,${(0.9 * u * Math.sin(Math.PI * ph)).toFixed(2)})`;
    g.beginPath(); pts.forEach(([x, yy], k) => (k ? g.lineTo(x, yy) : g.moveTo(x, yy))); g.stroke(); g.restore();
  }
};
/** a fat orange forward arrow (600 x 300), popping in */
export const fxFwd = (p: Pen, pop: number) => popIn(p, pop, 300, 150, () => arrow(p, 60, 150, 560, 150, 110, ORANGE, 9));

// ---------------- the explainer cards (900 x 1400) ----------------
const ball = (p: Pen, x: number, y: number, r: number, rot: number) => {
  p.ell(x, y, r, r, "#ffffff", 9);
  for (let k = 0; k < 5; k++) {
    const a = rot + (k * TAU) / 5, cx = x + r * 0.62 * Math.cos(a), cy = y + r * 0.62 * Math.sin(a), pts: P2[] = [];
    for (let j = 0; j < 5; j++) { const b = a + (j * TAU) / 5; pts.push([cx + r * 0.2 * Math.cos(b), cy + r * 0.2 * Math.sin(b)]); }
    p.poly(pts, INK, 0);
  }
  const pts: P2[] = [];
  for (let j = 0; j < 5; j++) { const b = rot + Math.PI / 5 + (j * TAU) / 5; pts.push([x + r * 0.26 * Math.cos(b), y + r * 0.26 * Math.sin(b)]); }
  p.poly(pts, INK, 0);
};
/** curling spin arrows round a circle at x, y radius r (clockwise when cw) */
const spinArrows = (p: Pen, x: number, y: number, r: number, t: number, cw = true, col = "#ffd23a") => {
  for (let k = 0; k < 2; k++) {
    const b = (cw ? 1 : -1) * t * 5 + k * Math.PI, pts: P2[] = [];
    for (let i = 0; i <= 14; i++) { const c = b + (cw ? 1 : -1) * i * 0.1; pts.push([x + r * Math.cos(c), y + r * Math.sin(c)]); }
    p.line(pts, col, 12);
    const e = pts[pts.length - 1], d = pts[pts.length - 2];
    arrow(p, d[0], d[1], e[0] + (e[0] - d[0]) * 2.2, e[1] + (e[1] - d[1]) * 2.2, 12, col, 4);
  }
};
/** wind arrows streaming left to right across a band of rows */
const windRows = (p: Pen, ys: number[], t: number, x0 = 90, x1 = 330, col = BLUE) => {
  ys.forEach((y, i) => { const d = 40 * ((t * 1.2 + i * 0.3) % 1); arrow(p, x0 + d, y, x1 + d, y, 22, col, 5); });
};
/** line 12: a spinning striped tower (from above: a circle) in the wind, shoved sideways */
export const fxSpinCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  const y = 620 - 260 * clamp01(u * 1.3 - 0.3);
  windRows(p, [440, 560, 680, 800], t);
  p.ell(560, y, 120, 120, STRIPE[0], 10);
  for (let k = 0; k < 4; k++) { const a = t * 5 + (k * TAU) / 4; p.poly([[560, y], [560 + 118 * Math.cos(a), y + 118 * Math.sin(a)], [560 + 118 * Math.cos(a + 0.6), y + 118 * Math.sin(a + 0.6)]], STRIPE[1], 0); }
  p.ell(560, y, 120, 120, null, 10);
  spinArrows(p, 560, y, 170, t, true);
  if (u > 0.3) arrow(p, 560, y - 190, 560, y - 190 - 200 * clamp01(u * 2 - 0.6), 40, ORANGE, 7);
};
/** line 13: a boot kicks a football with spin; it flies off curving */
export const fxKickCard = (p: Pen, u: number, t: number) => {
  card(p, "#e6f2e0");
  p.poly([[60, 1100], [840, 1100], [844, 1340], [56, 1344]], "#7ab85a", 0);
  p.poly([[700, 260], [840, 250], [840, 520], [700, 520]], null, 8);
  for (let i = 0; i < 4; i++) p.line([[700, 300 + 60 * i], [840, 290 + 60 * i]], "#bbbbbb", 3);
  const k = clamp01(u);
  const path = (s: number): P2 => [200 + 520 * s, 1000 - 650 * s + 260 * Math.sin(Math.PI * s) * s];
  const pts: P2[] = []; for (let i = 0; i <= 30; i++) pts.push(path((i / 30) * k));
  if (k > 0.02) for (let i = 0; i < pts.length - 1; i += 2) p.line([pts[i], pts[i + 1]], "rgba(63,111,181,0.8)", 10);
  const [bx, by] = path(k);
  ball(p, bx, by, 60, t * 6);
  spinArrows(p, bx, by, 90, t, false);
  const kick = clamp01(1 - u * 6);
  p.poly([[60 + 60 * kick, 980], [170 + 40 * kick, 960], [190 + 40 * kick, 1020], [60 + 50 * kick, 1040]], "#2b2730", 7);
  p.poly([[40, 820], [110 + 30 * kick, 820], [150 + 40 * kick, 980], [70 + 40 * kick, 990]], "#3a5a9a", 7);
};
/** line 14: the ball from above, spinning; on one side the air swept along with it, on the other pushing against it */
export const fxSweepCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  const cx = 450, cy = 700;
  ball(p, cx, cy, 140, t * 4);
  spinArrows(p, cx, cy, 190, t, true);
  const k1 = clamp01(u * 2), k2 = clamp01(u * 2 - 1);
  // top: air carried round with the spin (clockwise: the top moves right) - smooth arrows following
  if (k1 > 0.02) for (let i = 0; i < 3; i++) {
    const ph = (t * 0.8 + i / 3) % 1, x0 = 120 + 560 * ph * k1;
    arrow(p, x0, 420 - 30 * i, x0 + 160, 420 - 30 * i, 24, "#3f8fd0", 5);
  }
  // bottom: air bumping into the ball's surface coming the other way - short crumpled arrows that stop
  if (k2 > 0.02) for (let i = 0; i < 4; i++) {
    const x = 160 + 170 * i, y = 990 + 20 * Math.sin(t * 9 + i);
    arrow(p, x, y, x + 90 * k2, y, 22, "#9aa6b4", 5);
    p.line([[x + 120 * k2, y - 30], [x + 108 * k2, y], [x + 124 * k2, y + 30]], RED, 8);
  }
};
/** line 15: wind from the left; the streamlines crowd over the top (fast), the ball gets shoved up toward them */
export const fxFastCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  const k = clamp01(u * 1.4), cx = 450, cy = 760 - 200 * clamp01(u * 1.6 - 0.6);
  for (let i = 0; i < 7; i++) {
    const y0 = 420 + 110 * i, above = y0 < 760, pts: P2[] = [];
    for (let x = 80; x <= 820; x += 20) {
      const d = (x - cx) / 230, bump = Math.exp(-d * d * 2.2);
      const y = y0 + (above ? -1 : 1) * (above ? 120 : 60) * bump * (1 - Math.abs(y0 - 760) / 520);
      pts.push([x, y]);
    }
    p.line(pts, above ? "rgba(63,143,208,0.95)" : "rgba(154,166,180,0.8)", above ? 11 : 7);
    const sp = above ? 1.8 : 0.7, ph = (t * sp + i * 0.21) % 1, idx = Math.min(pts.length - 2, Math.floor(ph * (pts.length - 1)));
    arrow(p, pts[idx][0], pts[idx][1], pts[idx + 1][0] + (pts[idx + 1][0] - pts[idx][0]) * 2, pts[idx + 1][1], above ? 16 : 12, above ? "#3f8fd0" : "#9aa6b4", 4);
  }
  ball(p, cx, cy, 120, t * 4);
  spinArrows(p, cx, cy, 165, t, true);
  if (u > 0.45) arrow(p, cx, cy - 180, cx, cy - 180 - 170 * clamp01(u * 2.5 - 1.1), 36, ORANGE, 7);
  void k;
};
/** line 16: a football stretches up into a striped tower, as tall as the little house beside it */
export const fxTowerCard = (p: Pen, u: number, t: number) => {
  card(p, "#eaf3fb");
  p.poly([[60, 1150], [840, 1150], [844, 1340], [56, 1344]], "#8ab85a", 0);
  // a house on the right
  p.poly([[560, 1150], [800, 1150], [800, 900], [560, 900]], "#e8c49a", 8);
  p.poly([[540, 905], [680, 760], [820, 905]], "#c8573a", 8);
  p.poly([[600, 1150], [660, 1150], [660, 1040], [600, 1040]], "#7a4a2a", 6);
  p.poly([[700, 1000], [760, 1000], [760, 950], [700, 950]], "#bfe3f5", 6);
  const k = clamp01(u * 1.3), h = 120 + 330 * k;
  if (k < 0.15) ball(p, 290, 1150 - 70, 70, t * 4);
  else tower(p, 290, 1150, h + 60, 70, t * 1.2);
  spinArrows(p, 290, 1150 - (k < 0.15 ? 70 : (h + 60) * 0.55), 110, t, true);
  if (u > 0.85) p.line([[200, 1150 - h - 60], [820, 1150 - h - 60]], "rgba(43,39,48,0.5)", 6);
};
/** line 18: the rotor ship and its small fuel pile, then a plain ship and its big one */
const barrel = (p: Pen, x: number, y: number, k = 1) => {
  p.poly([[x - 34 * k, y], [x + 34 * k, y], [x + 30 * k, y - 84 * k], [x - 30 * k, y - 84 * k]], "#3a3a44", 7);
  p.line([[x - 33 * k, y - 28 * k], [x + 33 * k, y - 28 * k]], "#e8b04a", 6); p.line([[x - 31 * k, y - 58 * k], [x + 31 * k, y - 58 * k]], "#e8b04a", 6);
};
const pile = (p: Pen, x: number, y: number, n: number) => {
  let i = 0;
  for (let row = 0; i < n; row++) { const w = Math.max(1, 4 - row); for (let c = 0; c < w && i < n; c++, i++) barrel(p, x + (c - (w - 1) / 2) * 74, y - row * 86); }
};
export const fxFuelCard = (p: Pen, u: number, t: number) => {
  card(p, "#f3efe4");
  waves(p, 80, 820, 560, 8, 110, SEA_C, 12, t * 0.5);
  waves(p, 80, 820, 1220, 8, 110, SEA_C, 12, t * 0.5);
  // top: the rotor ship and its three barrels
  p.poly([[130, 520], [420, 520], [390, 570], [150, 570]], "#2e3440", 7);
  tower(p, 220, 520, 200, 26, t); tower(p, 330, 520, 200, 26, t);
  const k1 = clamp01(u * 3);
  pile(p, 640, 560, Math.round(3 * k1));
  // bottom: a plain ship with a funnel and its big pile
  if (u > 0.4) {
    const k2 = clamp01((u - 0.4) * 2.2);
    p.poly([[130, 1180], [420, 1180], [390, 1230], [150, 1230]], "#2e3440", 7);
    p.poly([[250, 1180], [310, 1180], [300, 1060], [260, 1060]], "#c8573a", 7);
    for (let i = 0; i < 3; i++) { const v = (t * 0.7 + i / 3) % 1; p.ell(285 + 40 * v, 1030 - 120 * v, 26 + 30 * v, 22 + 24 * v, `rgba(90,90,98,${(0.8 * (1 - v)).toFixed(2)})`, 0); }
    pile(p, 640, 1220, Math.round(10 * k2));
  }
};
export const person = (p: Pen, x: number, y: number, col: string, face = 1, arm = 0) => {
  p.poly([[x - 40, y + 30], [x + 40, y + 30], [x + 36, y + 170], [x - 36, y + 170]], col, 8);
  p.ell(x, y, 50, 50, "#ffe2c2", 8);
  p.ell(x + 16 * face, y - 6, 6, 6, INK, 0);
  p.line([[x - 18, y + 170], [x - 22, y + 250]], INK, 10); p.line([[x + 18, y + 170], [x + 22, y + 250]], INK, 10);
  p.line([[x + 30 * face, y + 60], [x + face * (60 + 20 * arm), y + 40 - 50 * arm]], INK, 10);
};
