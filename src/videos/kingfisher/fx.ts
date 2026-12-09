// Effect drawings for "The Librarian Who Measured the World" (flat ink cards, no words or numerals): thought bubbles (a
// sunlit well, the Earth), a sun, a green tick, a question mark, the Greek letter beta on a badge and a silver medal,
// and the explainer cards (two sticks and two shadows on flat then curved ground; the far sun's rays arriving side by
// side; two pencils standing straight up on a table, then leaning apart in an orange that turns into the Earth; the
// shadow's small angle as one slice of fifty; the slice between Alexandria and Syene on the Earth; fifty steps of the
// surveyors' distance going all the way round).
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
/** a little Earth: blue disc, green blobs drifting with t, an axis */
const earthIcon = (p: Pen, x: number, y: number, k: number, t: number) => {
  p.ell(x, y, 110 * k, 110 * k, "#3f86c8", 8);
  const g = p.g; g.save(); g.beginPath(); g.arc(x, y, 104 * k, 0, TAU); g.clip();
  for (const [dx, dy, r] of [[-40, -30, 40], [30, 20, 34], [70, -50, 24], [-60, 50, 26]] as const) { const xx = x + ((dx + 220 * k * t + 330) % 330 - 165) * k; p.ell(xx, y + dy * k, r * k, r * k * 0.7, "#5aa04a", 0); }
  g.restore();
  p.ell(x, y, 110 * k, 110 * k, null, 8);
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
  else if (kind === "well") { sunIcon(p, 330, 95, 0.45, t); p.poly([[200, 200], [320, 200], [320, 300], [200, 300]], "#d9c49a", 7); p.ell(260, 200, 60, 16, "#2f5f7f", 6); for (const x of [235, 260, 285]) arrow(p, x + 40, 110, x, 190, 9, "#fff3b0", 4); }
  else if (kind === "question") { p.arc(260, 150, 55, 55, 200, 400, 26, RED); p.line([[312, 168], [262, 215], [262, 250]], RED, 26); p.ell(262, 292, 16, 16, RED, 5); }
  else if (kind === "earth") earthIcon(p, 260, 185, 0.9, t);
  else if (kind === "coin") { p.ell(260, 190, 46, 46, BRASS, 8); p.ell(260, 190, 28, 28, null, 4); }
  else for (let i = 0; i < 3; i++) { const x = 150 + i * 100, y = 230 - i * 50, k = 0.6 + 0.25 * i; p.line([[x - 30 * k, y - 30 * k], [x + 30 * k, y - 30 * k], [x - 30 * k, y + 30 * k], [x + 30 * k, y + 30 * k]], BLUE, 12 * k); }
});
/** a red cross over whatever (centred cx, cy, size k) */
const cross = (p: Pen, cx: number, cy: number, k: number) => {
  for (const s of [-1, 1]) p.poly([[cx - 120 * k, cy - s * 140 * k + s * 30 * k], [cx - 90 * k, cy - s * 140 * k], [cx + 120 * k, cy + s * 140 * k - s * 30 * k], [cx + 90 * k, cy + s * 140 * k]], RED, 6);
};
/** a big red cross (400 x 400), popping in */
export const fxCross = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => cross(p, 200, 200, 1.2));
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

// ---------------- pendulum world fx ----------------
/** a clockwise curved arrow (400 x 400), popping in */
export const fxTurn = (p: Pen, pop: number, col = ORANGE) => popIn(p, pop, 200, 200, () => {
  const pts: P2[] = [];
  for (let i = 0; i <= 20; i++) { const a = -2.4 + i * 0.12; pts.push([200 + 140 * Math.cos(a), 200 + 140 * Math.sin(a)]); }
  p.line(pts, INK, 40); p.line(pts, col, 28);
  const e = pts[pts.length - 1], d = pts[pts.length - 3];
  arrow(p, d[0], d[1], e[0] + (e[0] - d[0]) * 1.6, e[1] + (e[1] - d[1]) * 1.6, 30, col, 7);
});
/** an invitation card (400 x 300) with a little Earth and a curved arrow round it, popping in, a wax seal */
export const fxInvite = (p: Pen, pop: number, t: number) => popIn(p, pop, 200, 150, () => {
  p.poly([[20, 30], [380, 22], [384, 280], [16, 286]], PAPER, 9);
  p.poly([[40, 50], [360, 46], [362, 262], [38, 266]], null, 3);
  earthIcon(p, 170, 155, 0.75, t);
  const pts: P2[] = []; for (let i = 0; i <= 14; i++) { const a = -2.6 + i * 0.16; pts.push([170 + 108 * Math.cos(a), 155 + 108 * Math.sin(a)]); }
  p.line(pts, ORANGE, 12);
  p.ell(310, 220, 34, 34, RED, 6); p.ell(310, 220, 18, 18, null, 3);
});
/** dizzy stars circling (300 x 200), t turns them */
export const fxDizzy = (p: Pen, t: number) => {
  for (let k = 0; k < 3; k++) { const a = t * 5 + (k * TAU) / 3; sparkle(p, 150 + 110 * Math.cos(a), 100 + 40 * Math.sin(a), 30, "#fff3b0"); }
};
/** a hand with a red cross over it (400 x 400): "nobody touched it" */
export const fxNoHand = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[140, 330], [140, 180], [160, 170], [175, 185], [175, 110], [195, 100], [212, 112], [212, 95], [232, 88], [250, 100], [250, 115], [268, 110], [285, 122], [285, 250], [260, 330]], "#f5c9a0", 8);
  cross(p, 210, 210, 0.85);
});
/** a crack burst (400 x 400): jagged lines out from the middle and chips flying, u = age */
export const fxCrash = (p: Pen, u: number) => {
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * TAU + 0.3, r0 = 30, r1 = 60 + 140 * Math.min(1, u * 3);
    p.line([[200 + r0 * Math.cos(a), 200 + r0 * Math.sin(a)], [200 + (r0 + r1) * 0.5 * Math.cos(a + 0.12), 200 + (r0 + r1) * 0.5 * Math.sin(a + 0.12)], [200 + r1 * Math.cos(a), 200 + r1 * Math.sin(a)]], "#fff3b0", 12);
    const c = 80 + 220 * u; p.poly([[200 + c * Math.cos(a + 0.2), 200 + c * Math.sin(a + 0.2) + 160 * u * u], [212 + c * Math.cos(a + 0.2), 196 + c * Math.sin(a + 0.2) + 160 * u * u], [206 + c * Math.cos(a + 0.2), 214 + c * Math.sin(a + 0.2) + 160 * u * u]], "#e8e2d8", 4);
  }
};

// ---------------- shadow world fx ----------------
const SAND = "#e8cf98", WOOD = "#a8743e", SHADE = "#5a5070", SILVER = "#c9ccd6", GREEN = "#4aa04a";
/** a cartoon sun: disc and turning rays */
export const sunIcon = (p: Pen, x: number, y: number, k: number, t = 0) => {
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + t * 0.5; p.line([[x + 120 * k * Math.cos(a), y + 120 * k * Math.sin(a)], [x + 175 * k * Math.cos(a), y + 175 * k * Math.sin(a)]], "#ffc23a", 18 * k); }
  p.ell(x, y, 95 * k, 95 * k, "#ffd54a", 9 * k);
};
/** the sun popping in (400 x 400) */
export const fxSun = (p: Pen, pop: number, t: number) => popIn(p, pop, 200, 200, () => sunIcon(p, 200, 200, 0.95, t));
/** a green tick (400 x 400) */
export const fxCheck = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => p.line([[90, 210], [170, 290], [320, 110]], GREEN, 46));
/** the letter beta on a round blue badge (400 x 400) */
export const fxBeta = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.ell(200, 200, 170, 170, "#3f6fb5", 10); p.ell(200, 200, 140, 140, null, 5);
  p.line([[160, 330], [160, 130]], "#ffffff", 30, false);
  const g = p.g; g.save(); g.lineWidth = 30; g.strokeStyle = "#ffffff"; g.lineCap = "round"; g.beginPath();
  g.moveTo(160, 130); g.bezierCurveTo(160, 70, 255, 70, 255, 130); g.bezierCurveTo(255, 175, 200, 190, 175, 192);
  g.bezierCurveTo(270, 190, 275, 265, 245, 285); g.bezierCurveTo(215, 305, 170, 295, 160, 275); g.stroke(); g.restore();
});
/** a silver medal on a striped ribbon (400 x 400) */
export const fxMedal = (p: Pen, pop: number) => popIn(p, pop, 200, 230, () => {
  p.poly([[130, 30], [190, 30], [215, 190], [165, 200]], "#3f6fb5", 7); p.poly([[270, 30], [210, 30], [185, 190], [235, 200]], RED, 7);
  p.ell(200, 270, 95, 95, SILVER, 9); p.ell(200, 270, 65, 65, "#e4e6ee", 5);
  sparkle(p, 170, 240, 22, "#ffffff");
});

// ---------------- the explainer cards (900 x 1400) ----------------
/** a stick standing on the ground at (x, y) tilted by a (rad, from vertical) with its shadow of length s along the ground */
const stickAt = (p: Pen, x: number, y: number, a: number, h: number, s: number, gAng = 0) => {
  if (s > 2) p.line([[x, y], [x - s * Math.cos(gAng), y + s * Math.sin(gAng)]], SHADE, 22, false);
  p.line([[x, y], [x + h * Math.sin(a), y - h * Math.cos(a)]], WOOD, 16);
  p.ell(x + h * Math.sin(a), y - h * Math.cos(a), 12, 12, "#6a4a2a", 4);
};
/** 11: one sun, two sticks. Flat ground: two different shadows is impossible (cross); curved ground: it works (tick) */
export const fxTwoCard = (p: Pen, u: number, t: number) => {
  card(p);
  sunIcon(p, 450, 230, 0.7, t);
  for (let i = 0; i < 5; i++) arrow(p, 250 + i * 100, 360, 250 + i * 100, 520, 12, "#ffc23a", 4);
  if (u < 0.5) {
    p.poly([[100, 900], [800, 900], [800, 1000], [100, 1000]], SAND, 8);
    stickAt(p, 300, 900, 0, 240, 30); stickAt(p, 600, 900, 0, 240, 150);
    if (u > 0.25) cross(p, 450, 760, 0.9);
  } else {
    const cx = 450, cy = 1500, R = 700, k = clamp01((u - 0.5) * 4);
    p.ell(cx, cy, R, R, SAND, 8);
    for (const [a, sl] of [[-0.18, 30], [0.18, 150]] as const) {
      const x = cx + R * Math.sin(a), y = cy - R * Math.cos(a);
      stickAt(p, x, y, a, 240, 30 + (sl - 30) * k * (a > 0 ? 1 : 0), -a);
    }
    if (u > 0.75) p.line([[360, 700], [420, 760], [540, 620]], GREEN, 30);
  }
};
/** 12: a far sun, its rays arriving side by side on the ground */
export const fxRaysCard = (p: Pen, u: number, t: number) => {
  card(p, "#eaf1f8");
  sunIcon(p, 450, 170, 0.45 + 0.1 * (1 - u), t);
  p.poly([[100, 1150], [800, 1150], [800, 1250], [100, 1250]], SAND, 8);
  const k = clamp01(u * 1.6);
  for (let i = 0; i < 6; i++) { const x = 170 + i * 112, y1 = 330 + (1120 - 330) * clamp01(k * 1.2 - i * 0.04); arrow(p, x, 330, x, Math.max(360, y1), 18, "#ffc23a", 5); }
};
/** 13: a table seen from the front-above with two pencils standing straight up */
const pencil = (p: Pen, x: number, y: number, a: number, L = 300) => {
  const dx = Math.sin(a), dy = -Math.cos(a), nx = -dy * 18, ny = dx * 18;
  p.poly([[x - nx, y - ny], [x + nx, y + ny], [x + nx + dx * L, y + ny + dy * L], [x - nx + dx * L, y - ny + dy * L]], "#f2c230", 6);
  p.poly([[x + dx * L - nx, y + dy * L - ny], [x + dx * L + nx, y + dy * L + ny], [x + dx * (L + 40), y + dy * (L + 40)]], "#e8b48a", 5);
  p.poly([[x - nx, y - ny], [x + nx, y + ny], [x + nx - dx * 24, y + ny - dy * 24], [x - nx - dx * 24, y - ny - dy * 24]], "#e2453c", 5);
};
export const fxPencilCard = (p: Pen, u: number) => {
  card(p);
  p.poly([[110, 860], [790, 860], [840, 1010], [60, 1010]], "#b8864a", 8);
  p.poly([[60, 1010], [840, 1010], [840, 1060], [60, 1060]], "#8a5a34", 7);
  const k = clamp01(u * 2.5);
  if (k > 0) { pencil(p, 320, 930, 0, 320 * k); pencil(p, 580, 930, 0, 320 * k); }
  if (u > 0.6) for (const x of [320, 580]) { p.line([[x - 60, 520], [x - 60, 600]], GREEN, 10); }
};
/** 14: the same two pencils pushed into an orange lean apart; the orange turns into the Earth */
export const fxOrangeCard = (p: Pen, u: number, t: number) => {
  card(p);
  const cx = 450, cy = 880, R = 260, e = clamp01((u - 0.62) * 4);
  if (e < 1) { p.ell(cx, cy, R, R, "#f39a2c", 9); p.ell(cx, cy - R + 20, 20, 12, "#5a8a3a", 4); for (let k = 0; k < 18; k++) p.dot(cx + 0.8 * R * Math.cos(k * 2.4), cy + 0.8 * R * Math.sin(k * 3.1), 4, "#e0822a"); }
  if (e > 0) { const g = p.g; g.save(); g.globalAlpha = e; earthIcon(p, cx, cy, R / 110, t * 0.2); g.restore(); }
  const k = clamp01(u * 3);
  for (const a of [-0.38, 0.38]) pencil(p, cx + R * Math.sin(a), cy - R * Math.cos(a), a * k, 300);
};
/** 15: the stick and the sun's ray with the small angle between them, then that angle as one slice of fifty */
export const fxAngleCard = (p: Pen, u: number, t: number) => {
  card(p);
  if (u < 0.5) {
    p.poly([[100, 1100], [800, 1100], [800, 1180], [100, 1180]], SAND, 8);
    const x = 450, y = 1100, a = 0.2;
    p.poly([[x, y - 640], [x, y], [x - 640 * Math.tan(a) * 0 - 130, y]], "rgba(255,194,58,0.35)", 0);
    p.line([[x + 640 * Math.sin(a), y - 640 * Math.cos(a)], [x - 130, y]], "#ffc23a", 14);
    stickAt(p, x, y, 0, 560, 130);
    p.arc(x, y - 560, 120, 120, 90, 90 + 11.5, 12, RED);
    sunIcon(p, x + 700 * Math.sin(a), y - 700 * Math.cos(a) - 40, 0.4, t);
  } else {
    const cx = 450, cy = 760, R = 300, n = 50, k = clamp01((u - 0.5) * 3);
    for (let i = 0; i < n; i++) {
      const a0 = -Math.PI / 2 + (i / n) * TAU, a1 = a0 + TAU / n;
      p.poly([[cx, cy], [cx + R * Math.cos(a0), cy + R * Math.sin(a0)], [cx + R * Math.cos(a1), cy + R * Math.sin(a1)]], i === 0 ? RED : i / n < k ? "#f6d98a" : "#fbf3e0", 2);
    }
    p.ell(cx, cy, R, R, null, 8);
  }
};
/** 16: the Earth with Alexandria and Syene, parallel rays, the slice between them from the centre, a walking path */
export const fxTripCard = (p: Pen, u: number, t: number) => {
  card(p, "#eaf1f8");
  const cx = 450, cy = 820, R = 300;
  earthIcon(p, cx, cy, R / 110, t * 0.1);
  const aA = -0.2, aS = 0.0, P = (a: number, r = R): P2 => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  const k = clamp01(u * 2);
  if (k > 0) p.poly([[cx, cy], P(aA, R * k + 1), P(aS, R * k + 1)], "rgba(214,50,58,0.55)", 5);
  for (let i = 0; i < 4; i++) arrow(p, 330 + i * 80, 180, 330 + i * 80, 420, 12, "#ffc23a", 4);
  for (const a of [aA, aS]) { const [x, y] = P(a); const [x2, y2] = P(a, R + 120); p.line([[x, y], [x2, y2]], WOOD, 14); }
  if (u > 0.5) { const n = Math.floor((u - 0.5) * 2 * 12); for (let i = 0; i < n; i++) { const a = aA + ((aS - aA) * (i + 0.5)) / 12; const [x, y] = P(a, R + 30); p.ell(x, y, 9, 6, INK, 0); } }
};
/** 18: fifty copies of the surveyors' distance laid round the whole circle, filling one by one */
export const fxFiftyCard = (p: Pen, u: number, t: number) => {
  card(p);
  const cx = 450, cy = 760, R = 320, n = 50, k = clamp01(u * 1.15);
  earthIcon(p, cx, cy, 2.2, t * 0.1);
  for (let i = 0; i < n; i++) {
    const a0 = -Math.PI / 2 + (i / n) * TAU, a1 = a0 + TAU / n - 0.02, on = i / n < k;
    const pts: P2[] = [[cx + R * Math.cos(a0), cy + R * Math.sin(a0)], [cx + (R + 60) * Math.cos(a0), cy + (R + 60) * Math.sin(a0)], [cx + (R + 60) * Math.cos(a1), cy + (R + 60) * Math.sin(a1)], [cx + R * Math.cos(a1), cy + R * Math.sin(a1)]];
    p.poly(pts, on ? (i === 0 ? RED : "#f6d98a") : "#fbf3e0", 3);
  }
  if (u > 0.95) sparkle(p, cx, cy - R - 120, 60);
};
