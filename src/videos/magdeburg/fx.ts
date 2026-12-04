// Effect drawings for "The Guests Never Noticed" (flat ink cards, no words or numerals): the foreman's whistle notes,
// a pig in a puddle, mud splats, a hat handed over, the hotel contract with its seal, a teacup with steam, a newspaper,
// a carpetbag, rolled plans, sleeping faces at the berth windows, coins, and the explainer cards (a screw is a ramp
// wrapped round a pole; a gentle ramp against a wall; one man at a jack pushes like a dozen).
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
const popIn = (p: Pen, pop: number, cx: number, cy: number, draw: () => void) => {
  if (pop < 0.02) return;
  const g = p.g; g.save(); g.translate(cx, cy); g.scale(pop, pop); g.translate(-cx, -cy); draw(); g.restore();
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
/** the "!" in a round bubble, popping in (400 x 400) */
export const fxBang = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.ell(200, 190, 150, 150, "#fff3b0", 10);
  p.poly([[180, 290], [160, 380], [230, 300]], "#fff3b0", 0);
  p.poly([[176, 90], [224, 90], [214, 225], [186, 225]], RED, 7);
  p.ell(200, 270, 24, 24, RED, 7);
});
/** a "?" bubble (400 x 400) */
export const fxWhat = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.ell(200, 190, 150, 150, "#ffffff", 10);
  p.poly([[180, 290], [160, 380], [230, 300]], "#ffffff", 0);
  p.arc(200, 150, 52, 50, 180, 400, 26, RED);
  p.stroke([[226, 190], [204, 214], [202, 238]], 26, RED);
  p.ell(202, 280, 18, 18, RED, 6);
});
/** a soft puff (300 x 300), u = age 0..1, tinted */
export const fxPuff = (p: Pen, u: number, col = "255,255,255") => {
  const r = 50 + 80 * u, a = 0.85 * (1 - u);
  for (const [dx, dy, k] of [[-40, 10, 0.8], [30, -10, 1], [0, -40, 0.7]] as const) p.ell(150 + dx * (0.6 + u), 150 + dy * (0.6 + u), r * k, r * k * 0.85, `rgba(${col},${a})`, 0);
};
/** whistle blasts: three curved strokes and a note, fanning out (400 x 300), u 0..1 */
export const fxBlast = (p: Pen, u: number) => {
  const k = 1 - 0.6 * u;
  for (let i = 0; i < 3; i++) {
    const r = 60 + 70 * i + 60 * u;
    p.arc(60, 150, r, r, -35, 35, 14 * k, INK);
    p.arc(60, 150, r, r, -35, 35, 7 * k, "#fff3b0");
  }
  p.ell(310 + 30 * u, 100 - 40 * u, 22, 17, INK, 0); p.stroke([[330 + 30 * u, 100 - 40 * u], [330 + 30 * u, 30 - 40 * u]], 8, INK);
};
/** a pig wallowing in a puddle (500 x 360), ph = time (s) */
export const fxPig = (p: Pen, ph: number) => {
  p.ell(250, 300, 230, 46, "rgba(96,74,60,0.9)", 0);
  p.ell(250, 296, 200, 34, "#7e94b0", 6);
  const bob = 6 * Math.sin(ph * 5);
  p.ell(240, 250 + bob, 120, 70, "#f2a6b0", 9);
  p.ell(350, 220 + bob, 62, 56, "#f2a6b0", 9);
  p.poly([[330, 170 + bob], [342, 132 + bob], [362, 168 + bob]], "#e88a98", 7);
  p.poly([[372, 172 + bob], [392, 138 + bob], [398, 178 + bob]], "#e88a98", 7);
  p.ell(400, 232 + bob, 26, 20, "#e88a98", 7); p.dot(392, 230 + bob, 5); p.dot(408, 230 + bob, 5);
  p.arc(346, 206 + bob, 9, 6, 200, 340, 5, INK); p.arc(374, 206 + bob, 9, 6, 200, 340, 5, INK);
  p.arc(370, 250 + bob, 18, 10, 20, 160, 5, INK);
  p.arc(126, 230 + bob, 14, 14, 90, 400, 6, INK);
  for (let k = 0; k < 5; k++) p.ell(150 + k * 50, 280 + bob, 18, 9, "rgba(110,80,60,0.85)", 0);
  for (let k = 0; k < 3; k++) { const u = (ph * 1.3 + k / 3) % 1; p.ell(120 + k * 130, 300 - 40 * u, 7 * (1 - u) + 2, 7 * (1 - u) + 2, "rgba(220,235,255,0.8)", 3); }
};
/** a mud splat thrown up (400 x 300), u = age */
export const fxSplat = (p: Pen, u: number) => {
  const k = 1 - u;
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI, d = 40 + 140 * u;
    p.ell(200 + d * Math.cos(a), 260 + d * 0.8 * Math.sin(a) + 160 * u * u, 18 * k + 4, 14 * k + 4, "#6a4a36", 5);
  }
};
/** a bowler hat held up (300 x 240) */
export const fxHat = (p: Pen) => {
  p.ell(150, 170, 120, 26, "#2b2730", 9);
  p.ell(150, 120, 70, 66, "#2b2730", 9, 180, 360);
  p.poly([[80, 122], [220, 122], [220, 150], [80, 150]], "#2b2730", 0);
  p.poly([[82, 140], [218, 140], [218, 152], [82, 152]], "#c0453a", 0);
  p.arc(130, 90, 30, 24, 200, 260, 6, "rgba(255,255,255,0.4)");
};
/** the hotel contract with a red seal and a quill (360 x 420), sign = 0..1 the signature drawn */
export const fxContract = (p: Pen, sign: number) => {
  p.poly([[40, 40], [320, 30], [330, 390], [44, 400]], "#fbf6e6", 9);
  for (let k = 0; k < 7; k++) p.line([[80, 90 + k * 30], [290 - (k % 3) * 30, 88 + k * 30]], "rgba(60,50,70,0.55)", 6, false);
  if (sign > 0.02) { const pts: P2[] = []; for (let i = 0; i <= 20 * sign; i++) { const x = 90 + i * 9; pts.push([x, 330 + 16 * Math.sin(i * 1.3)]); } if (pts.length > 1) p.line(pts, "#1d2a5a", 6, false); }
  p.ell(270, 350, 34, 34, RED, 7); sparkle(p, 270, 350, 16, "#ffd2c0");
  const qx = 90 + 180 * sign;
  p.poly([[qx, 330], [qx + 70, 200], [qx + 110, 150], [qx + 90, 210]], "#f4f1ea", 6);
};
/** a teacup and saucer with curling steam (240 x 260), ph = time */
export const fxCup = (p: Pen, ph: number) => {
  for (let k = 0; k < 2; k++) { const pts: P2[] = []; for (let i = 0; i <= 10; i++) { const v = i / 10; pts.push([100 + k * 40 + 14 * Math.sin(v * 6 + ph * 4 + k), 140 - v * 110]); } p.line(pts, "rgba(255,255,255,0.8)", 7, false); }
  p.ell(120, 220, 96, 18, "#ffffff", 7);
  p.poly([[60, 150], [180, 150], [166, 210], [74, 210]], "#ffffff", 7);
  p.poly([[66, 162], [174, 162], [170, 176], [70, 176]], "#5f8fd0", 0);
  p.arc(196, 176, 22, 20, -80, 100, 9, INK);
};
/** an open newspaper (no words: ruled columns and a picture block), 420 x 300 */
export const fxPaper = (p: Pen) => {
  p.poly([[20, 40], [210, 20], [210, 280], [24, 290]], "#f2ecdc", 7);
  p.poly([[210, 20], [400, 40], [396, 290], [210, 280]], "#fbf6ea", 7);
  for (const x0 of [40, 230]) for (let k = 0; k < 7; k++) p.line([[x0 + 10, 90 + k * 26], [x0 + 150, 88 + k * 26]], "rgba(60,50,60,0.5)", 5, false);
  p.poly([[250, 60], [370, 62], [368, 110], [250, 108]], "#b8b0a0", 4);
  p.line([[40, 60], [190, 46]], "rgba(36,23,38,0.8)", 10, false);
};
/** a carpetbag (300 x 260) */
export const fxBag = (p: Pen) => {
  p.arc(150, 90, 50, 50, 180, 360, 12, "#5a3220");
  p.poly([[50, 100], [250, 100], [270, 230], [30, 230]], "#8c3b4a", 9);
  for (let k = 0; k < 4; k++) p.line([[60 + k * 50, 120], [50 + k * 55, 220]], "rgba(240,200,120,0.6)", 8, false);
  p.poly([[44, 96], [256, 96], [258, 120], [42, 120]], "#5a3220", 6);
  p.dot(150, 108, 9, "#e8c45a");
};
/** a roll of plans, half unrolled with a drawing of a building on jacks (420 x 300) */
export const fxPlans = (p: Pen) => {
  p.poly([[40, 60], [380, 40], [386, 250], [44, 266]], "#3f6fb5", 8);
  p.poly([[110, 200], [300, 192], [300, 100], [110, 108]], null, 5);
  for (let k = 0; k < 6; k++) p.line([[124 + k * 34, 204], [124 + k * 34, 236]], "#cfe6f8", 5, false);
  p.line([[100, 238], [320, 232]], "#cfe6f8", 5, false);
  arrow(p, 340, 210, 340, 110, 14, "#cfe6f8", 0);
  p.ell(46, 160, 24, 108, "#6a8fd0", 7);
};
/** a sleeper's face in a berth window (300 x 300): nightcap, shut eyes, a slow breathing bubble; ph = time, s = seed */
export const fxSleeper = (p: Pen, ph: number, s: number) => {
  const skin = ["#ffe2c2", "#f5c9a0", "#ecd0b6", "#c99067"][s % 4], cap = ["#c0453a", "#2f6aa0", "#3f8a5a", "#e8dcc2"][s % 4];
  p.ell(150, 230, 130, 60, "#f6f2e8", 7); // pillow
  const tilt = 0.15 * Math.sin(s * 1.7);
  const g = p.g; g.save(); g.translate(150, 180); g.rotate(tilt); g.translate(-150, -180);
  p.ell(150, 180, 74, 66, skin, 8);
  p.poly([[80, 160], [120, 90], [200, 92], [236, 60], [230, 96], [222, 160]], cap, 8);
  p.ell(240, 60, 16, 16, "#f6f2e8", 6);
  p.arc(122, 186, 14, 8, 20, 160, 6, INK); p.arc(178, 186, 14, 8, 20, 160, 6, INK);
  if (s % 3 === 0) p.arc(150, 212, 16, 8, 200, 340, 5, INK); else p.ell(150, 214, 6, 5, "#5a1e28", 3);
  if (s % 2) p.stroke([[118, 204], [104, 214]], 5, INK);
  g.restore();
  const u = (ph * 0.5 + s * 0.37) % 1, br = 10 + 26 * Math.sin(Math.PI * u);
  p.ell(200 + 30 * u, 150 - 70 * u, br, br, "rgba(220,240,255,0.55)", 4);
};
/** a crescent moon with two stars, drifting up (200 x 200): sleep */
export const fxMoon = (p: Pen) => {
  p.ell(90, 100, 60, 60, "#fff3b0", 7);
  p.ell(118, 84, 52, 52, "rgba(0,0,0,0)", 0);
  const g = p.g; g.save(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(122, 84, 50, 0, TAU); g.fill(); g.restore();
  sparkle(p, 160, 50, 18, "#fff3b0"); sparkle(p, 150, 150, 12, "#fff3b0");
};
/** gold coins tumbling (400 x 400), u = age */
export const fxCoins = (p: Pen, u: number) => {
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + 0.4, d = 40 + 150 * u, x = 200 + d * Math.cos(a), y = 200 + d * Math.sin(a) + 120 * u * u;
    const sq = Math.abs(Math.cos(u * 9 + i));
    p.ell(x, y, 30 * (0.3 + 0.7 * sq), 30, "#f2c230", 6);
    p.ell(x, y, 16 * (0.3 + 0.7 * sq), 16, "#d9a020", 0);
  }
  if (u < 0.5) sparkle(p, 200, 200, 80 * (1 - 2 * u) + 20, "#ffffff");
};

// ---------------- explainer cards (portrait 900 x 1400, no words or numerals) ----------------
/** line 11: a paper ramp (right triangle) rolls round a pole, its slope turning into the screw thread. wrap 0..1 */
export const fxScrewCard = (p: Pen, wrap: number, t: number) => {
  card(p, "#f2dfb0");
  const cx = 600, top = 260, bot = 1150, pw = 110;
  // the pole with the thread wound so far (from the bottom up)
  p.poly([[cx - pw, top], [cx + pw, top], [cx + pw, bot], [cx - pw, bot]], "#c9c2b6", 9);
  p.poly([[cx - pw + 18, top + 10], [cx - pw + 46, top + 10], [cx - pw + 46, bot - 10], [cx - pw + 18, bot - 10]], "rgba(255,255,255,0.45)", 0);
  const turns = 5, pitch = (bot - top) / turns, done = wrap * turns;
  for (let k = 0; k < turns; k++) {
    const f = Math.min(1, Math.max(0, done - k));
    if (f <= 0) continue;
    const y0 = bot - k * pitch, y1 = y0 - pitch * 0.5 * f * 2;
    p.line([[cx - pw, y0], [cx - pw + 2 * pw * Math.min(1, f * 2), y0 - (y0 - y1) * Math.min(1, f * 2)]], "#d6323a", 22, false);
    if (f > 0.5) p.line([[cx + pw, y0 - pitch * 0.5], [cx - pw + 2 * pw * (1 - Math.min(1, (f - 0.5) * 2)), y0 - pitch * 0.5 - pitch * 0.5 * Math.min(1, (f - 0.5) * 2)]], "rgba(150,30,40,0.6)", 16, false);
  }
  // the paper ramp: a right triangle shrinking as it winds on (its sloped edge red)
  const rest = 1 - wrap;
  if (rest > 0.02) {
    const L = 470 * rest, H = (bot - top) * rest;
    const x1 = cx - pw, x0 = x1 - L;
    p.poly([[x0, bot], [x1, bot], [x1, bot - H]], "#fbf3df", 8);
    p.line([[x0, bot], [x1, bot - H]], "#d6323a", 22, false);
    // a tiny traveller walking up the slope
    const v = (t * 0.35) % 1, wx = x0 + L * v, wy = bot - H * v;
    p.ell(wx, wy - 44, 18, 18, "#ffe2c2", 6); p.poly([[wx - 14, wy - 28], [wx + 14, wy - 28], [wx + 10, wy - 2], [wx - 10, wy - 2]], "#2f5fa8", 6);
  }
  arrow(p, 300, 230, 470, 300, 30, "#3fae5a", 7);
  // the pole's head: a jack collar with its bar
  p.poly([[cx - 160, top - 70], [cx + 160, top - 70], [cx + 160, top], [cx - 160, top]], "#4a4e5a", 9);
  p.line([[cx - 300, top - 36], [cx + 300, top - 36]], "#6a707e", 18, false);
};
/** line 12: two climbers: a sheer wall (stuck, sweating) and a gentle ramp (strolling up); both tops level. prog 0..1 */
export const fxRampCard = (p: Pen, prog: number, level: number, t: number) => {
  card(p, "#cfe3f2");
  const base = 1180, topY = 420;
  p.poly([[60, base], [840, base], [840, 1330], [60, 1330]], "#a8865e", 0);
  // the wall (left)
  p.poly([[150, base], [300, base], [300, topY], [150, topY]], "#c4623f", 9);
  for (let y = topY + 40; y < base; y += 60) p.line([[150, y], [300, y]], "rgba(60,30,20,0.4)", 5, false);
  // the stuck climber at its foot, arms up
  const bob = 8 * Math.sin(t * 9);
  p.ell(110, base - 150 + bob, 30, 30, "#ffe2c2", 7); p.poly([[85, base - 120 + bob], [135, base - 120 + bob], [128, base - 40], [92, base - 40]], "#c0453a", 7);
  p.line([[92, base - 110 + bob], [140, base - 210 + bob]], INK, 10, false); p.line([[128, base - 110 + bob], [150, base - 190 + bob]], INK, 10, false);
  for (let k = 0; k < 3; k++) { const u = (t * 1.6 + k / 3) % 1; p.ell(70 + k * 18, base - 190 - 40 * u, 7, 10, "#bfe6f6", 3); }
  // the ramp (right): long gentle slope from x 360 to 820
  p.poly([[360, base], [820, base], [820, topY]], "#e8d2a4", 9);
  const v = prog, wx = 360 + 460 * v, wy = base - (base - topY) * v;
  p.ell(wx, wy - 120, 30, 30, "#ffe2c2", 7);
  p.poly([[wx - 25, wy - 90], [wx + 25, wy - 90], [wx + 18, wy - 10], [wx - 18, wy - 10]], "#2f5fa8", 7);
  const st = Math.sin(t * 10) * 14;
  p.line([[wx - 8, wy - 12], [wx - 20 - st, wy + 6]], INK, 10, false); p.line([[wx + 8, wy - 12], [wx + 20 + st, wy - 4]], INK, 10, false);
  // both tops level: a dashed line and a star at each top when `level`
  if (level > 0.02) {
    for (let x = 140; x < 830; x += 50) p.line([[x, topY - 10], [x + 26, topY - 10]], "rgba(36,23,38,0.7)", 7, false);
    sparkle(p, 225, topY - 60, 40 * level, "#fff3b0"); sparkle(p, 800, topY - 60, 40 * level, "#fff3b0");
  }
};
/** the dozen inset (600 x 600): one man at a jack (left), an equals bar, twelve little men pushing (right). pop 0..1 */
export const fxDozen = (p: Pen, pop: number, n: number, t: number) => popIn(p, pop, 300, 300, () => {
  p.ell(300, 300, 270, 270, "#fbf3df", 12);
  const man = (x: number, y: number, s: number, col: string, ph: number) => {
    const lean = 0.25 + 0.05 * Math.sin(t * 6 + ph);
    p.ell(x + 22 * s, y - 92 * s, 18 * s, 18 * s, "#ffe2c2", 5 * s + 1);
    p.poly([[x - 14 * s, y - 72 * s], [x + 18 * s, y - 78 * s], [x + 28 * s, y - 24 * s], [x - 2 * s, y - 18 * s]], col, 5 * s + 1);
    p.line([[x + 14 * s, y - 64 * s], [x + 50 * s, y - 50 * s * (1 + lean)]], INK, 7 * s, false);
    p.line([[x, y - 20 * s], [x - 16 * s, y]], INK, 7 * s, false); p.line([[x + 14 * s, y - 20 * s], [x + 30 * s, y]], INK, 7 * s, false);
  };
  // left: the one man and his jack bar
  p.line([[150, 330], [150, 230]], "#4a4e5a", 26, false);
  p.line([[90, 300], [210, 300]], "#6a707e", 12, false);
  man(64, 380, 1.1, "#c0453a", 0);
  // equals bar
  p.line([[262, 290], [318, 290]], INK, 14, false); p.line([[262, 326], [318, 326]], INK, 14, false);
  // right: up to twelve little men in three rows
  const cols = ["#3f6fb5", "#d9a441", "#3f8a5a", "#7a4a8a", "#e8792e", "#2fa59a"];
  for (let k = 0; k < Math.min(12, n); k++) man(352 + (k % 4) * 46, 220 + Math.floor(k / 4) * 110, 0.5, cols[k % 6], k);
});
