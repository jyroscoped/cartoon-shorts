// Effect drawings for "Fixed by a Bird" (flat ink cards, no words or numerals): the kingfisher and the owl, thought
// bubbles, a paper bag popping, a crossed-out loudspeaker, down arrows, a bullet, a model beak dropping into a tank,
// and the explainer cards (the syringe and the tunnel; the nose squeezing the air; the wave bursting out of the far
// end; faster means a far bigger bang; a blunt block splashes, a beak barely ripples; the beak and the new nose match).
// Older drawings from earlier shorts are kept below for reuse.
import { Pen, INK, fxBurst, fxSplash } from "../../engine/toon";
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
  else if (kind === "bird") kingfisher(p, 300, 200, 0.95, 0, t);
  else if (kind === "owl") owl(p, 260, 195, 0.7, 0, t);
  else if (kind === "train") trainIcon(p, 90, 240, 340, 90, 0);
  else if (kind === "beaktrain") { kingfisher(p, 330, 130, 0.55, 0, t); trainIcon(p, 90, 290, 340, 80, 1); }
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

// ---------------- kingfisher world fx ----------------
const KF_BACK = "#1f8fc8", KF_WING = "#1a6fa8", KF_CHEST = "#ec7a2a", KF_BEAK = "#2a2230", TRAIN_W = "#eef1f4", TRAIN_B = "#2c4f9a", GLASS = "#26324a";
const TUNNEL = "#8a8478", TUNNEL_IN = "#4a4450", AIR = "#7fc4ec";
/** the kingfisher (400 x 400): pose 0 perched (side view, facing left), 1 diving (head down, wings folded), 2 flying */
export const kingfisher = (p: Pen, cx: number, cy: number, k: number, pose: number, t = 0) => {
  const g = p.g; g.save(); g.translate(cx, cy); g.scale(k, k);
  if (pose === 1) g.rotate(-1.35); // nose down
  // tail
  p.poly([[60, 10], [120, 40], [112, 58], [52, 30]], KF_WING, 6);
  // body
  p.ell(0, 0, 78, 52, KF_BACK, 7);
  p.clip([[-90, 6], [90, 6], [90, 60], [-90, 60]], () => p.ell(0, 0, 78, 52, KF_CHEST, 0));
  p.ell(0, 0, 78, 52, null, 7);
  // wing
  if (pose === 2) { const fl = Math.sin(t * 22); p.poly([[-10, -10], [40, -10], [30, -10 - 90 * fl], [-30, -10 - 80 * fl]], KF_WING, 6); }
  else p.ell(18, -6, 46, 24, KF_WING, 6, 0, 360, 0.25);
  // head, cheek patch, eye, the long dagger beak
  p.ell(-62, -38, 42, 38, KF_BACK, 7);
  p.ell(-58, -24, 22, 10, KF_CHEST, 0);
  p.ell(-46, -26, 12, 7, "#ffffff", 0);
  p.ell(-72, -46, 8, 8, INK, 0); p.ell(-74, -48, 3, 3, "#ffffff", 0);
  p.poly([[-96, -48], [-200, -34], [-98, -26]], KF_BEAK, 6);
  if (pose === 0) for (const x of [-12, 12]) p.line([[x, 48], [x - 4, 66]], "#e8504a", 8);
  g.restore();
};
export const fxKingfisher = (p: Pen, pose: number, t: number) => kingfisher(p, 220, 220, 1, pose, t);
/** the owl (400 x 400): a round brown owl with big eyes; pose 2 flying */
export const owl = (p: Pen, cx: number, cy: number, k: number, pose: number, t = 0) => {
  const g = p.g; g.save(); g.translate(cx, cy); g.scale(k, k);
  if (pose === 2) { const fl = Math.sin(t * 16); for (const s of [-1, 1]) p.poly([[s * 40, -10], [s * 150, -20 - 60 * fl], [s * 120, 20], [s * 40, 30]], "#8a5e3a", 6); }
  p.ell(0, 20, 80, 95, "#a8784e", 8);
  p.ell(0, 45, 50, 60, "#e8d2a8", 0);
  for (let i = 0; i < 6; i++) p.arc(-20 + (i % 3) * 20, 30 + Math.floor(i / 3) * 26, 9, 6, 20, 160, 4, "#8a5e3a");
  for (const s of [-1, 1]) { p.poly([[s * 30, -75], [s * 62, -110], [s * 64, -62]], "#8a5e3a", 6); p.ell(s * 30, -40, 30, 30, "#f4ecd8", 6); p.ell(s * 30, -40, 13, 13, INK, 0); p.ell(s * 26, -44, 4, 4, "#ffffff", 0); }
  p.poly([[-9, -24], [9, -24], [0, -6]], "#e8a33a", 5);
  if (pose !== 2) for (const x of [-22, 22]) p.line([[x, 112], [x, 124]], "#e8a33a", 9);
  g.restore();
};
export const fxOwl = (p: Pen, pose: number, t: number) => owl(p, 200, 200, 1.25, pose, t);
/** a little bullet train in side view (nose to the right), kind 0 blunt, 1 beak; length L px, height H */
const trainIcon = (p: Pen, x: number, y: number, L: number, H: number, kind: number) => {
  const n = kind ? H * 2.6 : H * 0.7, body: P2[] = [[x, y - H], [x + L - n, y - H]];
  for (let i = 1; i <= 12; i++) { const u = i / 12; body.push([x + L - n + n * u, y - H + H * (kind ? u ** 2 * 0.62 + 0.0 : (1 - Math.cos(u * Math.PI / 2)) * 0.5)]); }
  body.push([x + L, y - H * (kind ? 0.38 : 0.45)], [x + L - n * 0.12, y], [x, y]);
  p.poly(body, TRAIN_W, 7);
  p.poly([[x + 10, y - H * 0.38], [x + L - n * 0.25, y - H * 0.38], [x + L - n * 0.3, y - H * 0.26], [x + 10, y - H * 0.26]], TRAIN_B, 0);
  for (let wx = x + 24; wx < x + L - n - 20; wx += 34) p.poly([[wx, y - H * 0.78], [wx + 20, y - H * 0.78], [wx + 20, y - H * 0.6], [wx, y - H * 0.6]], GLASS, 0);
  p.ell(x + L - n * (kind ? 0.55 : 0.6), y - H * 0.8, n * (kind ? 0.22 : 0.25), H * 0.1, GLASS, 0);
};
/** a side-view tunnel: a long grey tube from x0 to x1, height h, open at both ends; the hill above */
const tunnelSide = (p: Pen, x0: number, x1: number, y: number, h: number) => {
  p.poly([[x0 - 30, y - h - 60], [x0 + 40, y - h - 150], [x1 - 40, y - h - 160], [x1 + 30, y - h - 60]], "#7fae5a", 7);
  p.poly([[x0, y - h], [x1, y - h], [x1, y], [x0, y]], TUNNEL_IN, 7);
  p.line([[x0, y - h], [x1, y - h]], TUNNEL, 16); p.line([[x0, y], [x1, y]], TUNNEL, 16);
  for (const x of [x0, x1]) p.poly([[x - 10, y - h - 24], [x + 10, y - h - 24], [x + 10, y + 8], [x - 10, y + 8]], "#d4d0c8", 6);
};
/** a paper bag being popped (400 x 400): u 0..1, bursts at .5 */
export const fxBag = (p: Pen, pop: number, u: number) => popIn(p, pop, 200, 200, () => {
  if (u < 0.5) {
    const s = 1 + 0.25 * u;
    p.poly([[200 - 90 * s, 330], [200 + 90 * s, 330], [200 + 100 * s, 120], [200 + 60 * s, 90], [200 - 60 * s, 90], [200 - 100 * s, 120]], "#c9a26a", 8);
    p.line([[200 - 60 * s, 90], [200 - 40 * s, 130], [200 + 40 * s, 130], [200 + 60 * s, 90]], "#a8824a", 6);
  } else {
    fxBurst(p, Math.min(1, (u - 0.5) * 2.4), "#fff3b0", 12, 30, 190);
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, d = 70 + 160 * (u - 0.5); p.poly([[200 + d * Math.cos(a), 200 + d * Math.sin(a)], [230 + d * Math.cos(a), 210 + d * Math.sin(a)], [215 + d * Math.cos(a), 240 + d * Math.sin(a)]], "#c9a26a", 5); }
  }
});
/** a loudspeaker crossed out (400 x 400): "quieter" */
export const fxQuiet = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[90, 160], [150, 160], [230, 90], [230, 310], [150, 240], [90, 240]], "#e8e4dc", 8);
  for (const r of [60, 100]) p.arc(240, 200, r, r, -50, 50, 12, "#3f6fb5");
  cross(p, 200, 200, 0.95);
});
/** a fat green down arrow (400 x 400) */
export const fxDown = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => arrow(p, 200, 50, 200, 350, 110, "#4aa04a", 9));
/** a bullet (400 x 400) flying right with speed streaks */
export const fxBullet = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  for (const y of [170, 200, 230]) p.line([[40, y], [180, y]], "#bfe3f5", 10);
  p.poly([[180, 165], [290, 165], [350, 200], [290, 235], [180, 235]], "#d9a441", 8);
});
/** a model beak dropping into a little tank (400 x 400), u 0..1 */
export const fxDrop = (p: Pen, pop: number, u: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[70, 220], [330, 220], [330, 360], [70, 360]], "#a8d4e8", 8);
  p.poly([[74, 250], [326, 250], [326, 356], [74, 356]], "#4f93bf", 0);
  const y = 40 + 240 * Math.min(1, u * 1.4);
  p.poly([[180, y - 90], [220, y - 90], [200, y + 20]], "#eef1f4", 7);
  if (u > 0.7) p.arc(200, 252, 40, 8, 180, 360, 6, "#ffffff");
});
/** a little bubble over the river: binoculars */
export const fxBinoc = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  for (const x of [140, 260]) { p.ell(x, 210, 62, 62, "#3a3440", 8); p.ell(x, 210, 38, 38, "#7fb4dc", 5); }
  p.poly([[180, 190], [220, 190], [220, 230], [180, 230]], "#3a3440", 6);
});

// ---------------- the kingfisher explainer cards (900 x 1400) ----------------
/** 7: the syringe and the tunnel side by side in time: the plunger pushes in, the train pushes into the tunnel */
export const fxSyringeCard = (p: Pen, u: number, t: number) => {
  card(p);
  // the syringe: barrel, water, needle; the plunger slides in with u
  const bx0 = 180, bx1 = 640, by = 380, bh = 120, push = 300 * u;
  p.poly([[bx0, by - bh / 2], [bx1, by - bh / 2], [bx1, by + bh / 2], [bx0, by + bh / 2]], "#e4f2fa", 8);
  p.poly([[bx0 + 60 + push, by - bh / 2 + 8], [bx1 - 4, by - bh / 2 + 8], [bx1 - 4, by + bh / 2 - 8], [bx0 + 60 + push, by + bh / 2 - 8]], AIR, 0);
  for (let i = 0; i < 18; i++) { const x = bx0 + 70 + push + ((bx1 - bx0 - 80 - push) * (i + 0.5)) / 18, yy = by - 30 + 60 * hsh(i, 3); p.ell(x, yy, 7, 7, "#ffffff", 0); }
  p.poly([[bx1, by - 12], [bx1 + 160, by - 4], [bx1 + 160, by + 4], [bx1, by + 12]], "#c9ccd6", 5);
  p.poly([[bx0 + 40 + push, by - bh / 2 + 6], [bx0 + 60 + push, by - bh / 2 + 6], [bx0 + 60 + push, by + bh / 2 - 6], [bx0 + 40 + push, by + bh / 2 - 6]], "#3a3440", 5);
  p.poly([[bx0 - 160 + push, by - 14], [bx0 + 40 + push, by - 14], [bx0 + 40 + push, by + 14], [bx0 - 160 + push, by + 14]], "#e8e4dc", 6);
  p.poly([[bx0 - 190 + push, by - 70], [bx0 - 160 + push, by - 70], [bx0 - 160 + push, by + 70], [bx0 - 190 + push, by + 70]], "#e8e4dc", 6);
  if (u > 0.15) arrow(p, bx1 + 170, by, bx1 + 220 + 30 * Math.sin(t * 8), by, 26, "#ffffff", 5);
  // the tunnel with the train entering it, in step with the plunger
  const ty = 1040;
  tunnelSide(p, 300, 800, ty, 170);
  trainIcon(p, -200 + 360 * u + 140, ty - 18, 360, 130, 0);
  for (let i = 0; i < 14; i++) { const x = 320 + 260 * u + ((800 - 340 - 260 * u) * (i + 0.5)) / 14, yy = ty - 140 + 110 * hsh(i, 5); p.ell(x, yy, 8, 8, AIR, 0); }
  // a big double-headed link between plunger and train
  p.line([[450, 560], [450, 760]], "#c9ccd6", 14);
  arrow(p, 450, 700, 450, 800, 30, "#c9ccd6", 5); arrow(p, 450, 620, 450, 520, 30, "#c9ccd6", 5);
};
/** 8: the blunt nose shoves the air ahead of it: the dots bunch up tighter and tighter */
export const fxSqueezeCard = (p: Pen, u: number, t: number) => {
  card(p);
  const ty = 860, x0 = 90, x1 = 810, nose = x0 + 110 + 300 * u;
  tunnelSide(p, x0, x1, ty, 300);
  trainIcon(p, nose - 520, ty - 30, 520, 230, 0);
  // air ahead of the nose: density rises toward it with u
  const g = p.g; g.save(); g.beginPath(); g.rect(x0, ty - 300, x1 - x0, 300); g.clip();
  for (let i = 0; i < 90; i++) {
    const v = hsh(i, 1), w = Math.pow(v, 1 + 3 * u), x = nose + 12 + w * (x1 - nose), y = ty - 280 + 250 * hsh(i, 2), wob = 3 * Math.sin(t * 9 + i);
    const near = 1 - w;
    p.ell(x + wob, y, 7 + 6 * near * u, 7 + 6 * near * u, near * u > 0.5 ? "#4f93d8" : AIR, 0);
  }
  g.restore();
  for (let k = 0; k < 3; k++) arrow(p, nose + 30, ty - 230 + 80 * k, nose + 110 + 20 * Math.sin(t * 6 + k), ty - 230 + 80 * k, 22, "#ffffff", 5);
};
/** 9: the squeezed air runs down the tunnel as a wave and bursts out of the far end at the houses */
export const fxBoomCard = (p: Pen, u: number, t: number) => {
  card(p);
  const ty = 760, x0 = 80, x1 = 640;
  tunnelSide(p, x0, x1, ty, 220);
  trainIcon(p, x0 - 190, ty - 22, 330, 170, 0);
  const wx = x0 + 160 + (x1 - x0 - 160) * Math.min(1, u / 0.62);
  if (u < 0.66) for (let i = 0; i < 26; i++) p.ell(wx - 30 * hsh(i, 3), ty - 205 + 190 * hsh(i, 4), 10, 10, "#4f93d8", 0);
  // the houses outside the far end
  for (let k = 0; k < 2; k++) {
    const hx = 690 + k * 90, hy = 1080, sh = u > 0.66 ? 8 * Math.sin(t * 50 + k) : 0;
    p.poly([[hx - 40 + sh, hy], [hx + 40 + sh, hy], [hx + 40 + sh, hy - 70], [hx + sh, hy - 110], [hx - 40 + sh, hy - 70]], "#f6f2e8", 6);
    p.poly([[hx - 50 + sh, hy - 64], [hx + sh, hy - 116], [hx + 50 + sh, hy - 64]], "#4a5468", 6);
  }
  if (u >= 0.66) { const b = Math.min(1, (u - 0.66) * 3); const g = p.g; g.save(); g.translate(x1 + 60, ty - 110); g.scale(1.3, 1.3); g.translate(-250, -250); fxBurst(p, b, "#ffd84a", 12, 40, 240); g.restore(); }
};
/** 10: faster train, much bigger bang: a slow train with a small burst over a fast train with a huge one */
export const fxSpeedCard = (p: Pen, u: number, t: number) => {
  card(p);
  for (const [y, fast] of [[480, 0], [1080, 1]] as const) {
    const L = fast ? 420 : 300;
    for (let k = 0; k < (fast ? 5 : 2); k++) p.line([[110, y - 150 + 30 * k], [110 + (fast ? 160 : 60), y - 150 + 30 * k]], "#bfe3f5", 10);
    trainIcon(p, 140, y, L, 130, 0);
    const show = fast ? Math.min(1, Math.max(0, (u - 0.45) * 3)) : Math.min(1, u * 3);
    if (show > 0) { const g = p.g, s = fast ? 1.5 : 0.55; g.save(); g.translate(fast ? 690 : 560, y - 120); g.scale(s, s); g.translate(-250, -250); fxBurst(p, show, fast ? "#ffd84a" : "#fff3b0", 12, 40, 210 + 10 * Math.sin(t * 20)); g.restore(); }
  }
};
/** 13: into the water: a blunt block makes a huge splash; the kingfisher's beak barely a ripple */
export const fxBeakCard = (p: Pen, u: number, t: number) => {
  card(p);
  for (const [cx, beak] of [[250, 0], [650, 1]] as const) {
    p.poly([[cx - 180, 900], [cx + 180, 900], [cx + 180, 1260], [cx - 180, 1260]], "#4f93bf", 7);
    const d = Math.min(1, u * 1.6), y = 300 + 620 * d;
    if (beak) { const g = p.g; g.save(); g.beginPath(); g.rect(cx - 200, 0, 400, 902); g.clip(); kingfisher(p, cx, y - 150, 1.4, 1, t); g.restore(); if (d > 0.97) p.arc(cx, 902, 50, 10, 180, 360, 7, "#ffffff"); }
    else {
      const g = p.g; g.save(); g.beginPath(); g.rect(cx - 200, 0, 400, 902); g.clip();
      p.poly([[cx - 110, y - 260], [cx + 110, y - 260], [cx + 110, y], [cx - 110, y]], "#d4d0c8", 8); g.restore();
      if (d > 0.95) { g.save(); g.translate(cx, 870); g.scale(0.7, 0.9); g.translate(-400, -700); fxSplash(p, Math.min(1, (u - 0.6) * 1.8)); g.restore(); }
    }
  }
  if (u > 0.75) { cross(p, 250, 560, 0.5); p.line([[590, 560], [640, 610], [730, 500]], GREEN, 30); }
};
/** 15: the winning nose: the kingfisher's head, then the new train's nose sliding under it, the same shape */
export const fxMatchCard = (p: Pen, u: number, t: number) => {
  card(p);
  kingfisher(p, 640, 470, 3.0, 0, t);
  const sx = -300 + 560 * Math.min(1, u * 1.3);
  trainIcon(p, sx, 1060, 640, 160, 1);
  if (u > 0.8) { const a = Math.min(1, (u - 0.8) * 5); p.g.globalAlpha = a; p.line([[260, 820], [330, 890], [470, 740]], GREEN, 34); p.g.globalAlpha = 1; }
};
