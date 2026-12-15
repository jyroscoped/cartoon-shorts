// Effect drawings for "Why Do Doctors Wear a Tube?" (flat ink cards, no words or numerals): the modern stethoscope worn
// round a doctor's neck, thought-bubble icons (an ear on a chest crossed out, a faint heart, the beam, a chest and an
// eye), lens pops (a roll of paper, a sick heart, a loud heart), and the explainer cards (an ear pressed on a chest; the
// beam with an ear at one end and a pin at the other; sound as a shake spreading out in rings; shouting across a field;
// the rings trapped in a tube; a chest that looks). Older drawings from earlier shorts are kept below.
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
  else if (kind === "frogbolt") { frog(p, 230, 215, 0.62, 0, t); bolt(p, 360, 150, 0.6); }
  else if (kind === "frogbattery") batteryFrog(p, 260, 190, 0.8, t);
  else if (kind === "pile") { pileIcon(p, 260, 290, 0.9); sparkle(p, 340, 110, 30); }
  else if (kind === "frogleg") frogLeg(p, 260, 60, 0.75, 0.5 + 0.5 * Math.sin(t * 14), 0);
  else if (kind === "earthscale") scaleIcon(p, 260, 200, 0.62, 0.32, (x, y) => earthIcon(p, x, y - 52, 0.42, t), () => {});
  else if (kind === "weak") { arrow(p, 120, 150, 410, 150, 54, RED, 7); arrow(p, 240, 260, 282, 260, 14, RED, 4); }
  else if (kind === "twomen") { ball(p, 160, 210, 70); p.poly([[240, 196], [262, 196], [262, 224], [240, 224]], INK, 0); manIcon(p, 320, 250, 0.55, "#5a7a9a"); manIcon(p, 400, 250, 0.55, "#9a6a4a"); }
  else if (kind === "note") noteIcon(p, 260, 200, 0.9);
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

// ---------------- frogs ----------------
const FROG = "#6fbf4a", FROG_D = "#4e9a38", FROG_B = "#d8eca0", HOOK = "#e0a83a";
export const bolt = (p: Pen, x: number, y: number, k: number, col = "#ffd23a") =>
  p.poly([[x - 20 * k, y - 110 * k], [x + 50 * k, y - 110 * k], [x + 10 * k, y - 20 * k], [x + 55 * k, y - 20 * k], [x - 40 * k, y + 120 * k], [x - 5 * k, y + 10 * k], [x - 50 * k, y + 10 * k]], col, 7);
/** a pair of frog legs hanging from a brass hook whose top is at (cx, cy): kick 0 hanging straight .. 1 kicked out
 *  (knees up, feet flung sideways); swing rad turns the whole thing about the hook top */
export const frogLeg = (p: Pen, cx: number, cy: number, k: number, kick: number, swing: number) => {
  const g = p.g; g.save(); g.translate(cx, cy); g.rotate(swing); g.scale(k, k);
  // the hook: a brass S
  p.arc(0, 18, 16, 16, 180, 450, 9, HOOK);
  p.line([[0, 34], [0, 70]], HOOK, 9);
  p.arc(-10, 78, 10, 10, 0, 180, 9, HOOK);
  // the hips: a small rounded piece hung on the hook
  p.ell(0, 100, 30, 22, FROG_B, 6);
  for (const s of [-1, 1]) {
    const kk = kick, a = s * (0.12 + 0.9 * kk), b = s * (-0.1 - 1.4 * kk);
    const hip: P2 = [s * 16, 108], knee: P2 = [hip[0] + Math.sin(a) * 70, hip[1] + Math.cos(a) * 70];
    const ankle: P2 = [knee[0] + Math.sin(b) * 70, knee[1] + Math.cos(b) * 70];
    p.band([hip, knee], FROG, 24, 6, "round");
    p.band([knee, ankle], FROG, 18, 6, "round");
    // the webbed foot: a fan of three toes
    const fa = b + s * 0.2, toes: P2[] = [];
    for (let i = -1; i <= 1; i++) { const ta = fa + i * 0.35; toes.push([ankle[0] + Math.sin(ta) * 44, ankle[1] + Math.cos(ta) * 44]); }
    p.poly([ankle, toes[0], toes[1], toes[2]], FROG_D, 5);
    for (const tp of toes) p.ell(tp[0], tp[1], 6, 6, FROG_D, 4);
  }
  g.restore();
};
/** 400 x 400: the legs on their hook, hook top at (200, 40) */
export const fxFrogLeg = (p: Pen, kick: number, swing: number) => frogLeg(p, 200, 40, 1.05, kick, swing);
/** a live frog sitting, facing us (centre cx, cy): pose 0 calm, 1 surprised (eyes wide, little hop), 2 smug (eyes half shut) */
export const frog = (p: Pen, cx: number, cy: number, k: number, pose: number, t = 0) => {
  const g = p.g; g.save(); g.translate(cx, cy + (pose === 1 ? -12 : 0)); g.scale(k, k);
  for (const s of [-1, 1]) { p.ell(s * 92, 70, 46, 28, FROG_D, 7); p.ell(s * 130, 96, 26, 10, FROG_D, 5); }
  p.ell(0, 30, 120, 88, FROG, 8);
  p.ell(0, 58, 74, 50, FROG_B, 0);
  p.ell(0, 30, 120, 88, null, 8);
  for (const s of [-1, 1]) {
    p.ell(s * 26, 104, 14, 22, FROG_D, 5); p.ell(s * 34, 124, 22, 8, FROG_D, 4); // front feet
    p.ell(s * 56, -40, 40, 40, FROG, 8);
    const er = pose === 1 ? 30 : 26; p.ell(s * 56, -44, er, er, "#ffffff", 5);
    if (pose === 2) { p.ell(s * 56, -40, 12, 6, INK, 0); p.arc(s * 56, -46, 24, 14, 200, 340, 6, FROG_D); }
    else { const bl = Math.floor(t * 30) % 70 < 3; if (bl) p.line([[s * 56 - 18, -44], [s * 56 + 18, -44]], INK, 6); else { p.ell(s * 56 + s * 4, -42, pose === 1 ? 9 : 12, pose === 1 ? 9 : 12, INK, 0); p.ell(s * 56 + s * 1, -47, 4, 4, "#ffffff", 0); } }
  }
  if (pose === 1) p.ell(0, 30, 16, 14, "#3a2230", 5);
  else p.arc(0, 18, 50, 26, 20, 160, 7);
  p.ell(-44, 16, 12, 7, "#f2a0a0", 0); p.ell(44, 16, 12, 7, "#f2a0a0", 0);
  g.restore();
};
export const fxFrog = (p: Pen, pose: number, t: number) => frog(p, 200, 230, 1.0, pose, t);
/** a light bulb (400 x 400), lit 0 dark grey .. 1 glowing with rays */
export const fxBulb = (p: Pen, pop: number, lit: number) => popIn(p, pop, 200, 200, () => {
  if (lit > 0.05) for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; p.line([[200 + Math.cos(a) * 120, 170 + Math.sin(a) * 120], [200 + Math.cos(a) * (120 + 50 * lit), 170 + Math.sin(a) * (120 + 50 * lit)]], "#ffe27a", 14); }
  const c = lit > 0.05 ? "#fff3b0" : "#c9ccd6";
  p.ell(200, 160, 90, 95, c, 9);
  p.poly([[160, 240], [240, 240], [232, 300], [168, 300]], "#9aa0a8", 7);
  for (const y of [262, 282]) p.line([[164, y], [236, y]], "#6a707a", 6);
  p.line([[180, 230], [190, 170], [210, 170], [220, 230]], lit > 0.05 ? "#e8792e" : "#6a707a", 6);
});
/** the pile as an icon: a stack of orange / grey discs on a wooden base, wires out (centre-bottom at x, y) */
export const pileIcon = (p: Pen, x: number, y: number, k: number) => {
  const g = p.g; g.save(); g.translate(x, y); g.scale(k, k);
  p.poly([[-90, 0], [90, 0], [80, -26], [-80, -26]], "#8a5a36", 6);
  for (let i = 0; i < 9; i++) { const yy = -30 - i * 24; p.poly([[-58, yy], [58, yy], [58, yy - 10], [-58, yy - 10]], "#d8783e", 4); p.poly([[-58, yy - 10], [58, yy - 10], [58, yy - 20], [-58, yy - 20]], "#b9c0c8", 4); }
  p.poly([[-70, -250], [70, -250], [70, -266], [-70, -266]], "#8a5a36", 6);
  p.line([[64, -258], [130, -258], [130, -150]], "#c8662e", 7); p.line([[80, -12], [130, -12], [130, -110]], "#c8662e", 7);
  sparkle(p, 130, -130, 26);
  g.restore();
};
/** "a living battery with legs": a battery body (green, with a frog face) on frog legs */
const batteryFrog = (p: Pen, x: number, y: number, k: number, t: number) => {
  const g = p.g; g.save(); g.translate(x, y); g.scale(k, k);
  const step = Math.sin(t * 10) * 0.4;
  for (const s of [-1, 1]) { const a = s * 0.3 + step * s; p.band([[s * 40, 70], [s * 40 + Math.sin(a) * 60, 130]], FROG, 22, 6, "round"); p.ell(s * 40 + Math.sin(a) * 60 + s * 14, 140, 26, 10, FROG_D, 5); }
  p.poly([[-70, -90], [70, -90], [70, 80], [-70, 80]], FROG, 8);
  p.poly([[-25, -110], [25, -110], [25, -90], [-25, -90]], "#c9ccd6", 6);
  p.poly([[-70, 30], [70, 30], [70, 80], [-70, 80]], FROG_B, 6);
  for (const s of [-1, 1]) { p.ell(s * 30, -40, 20, 20, "#ffffff", 5); p.ell(s * 32, -38, 8, 8, INK, 0); }
  p.arc(0, -8, 28, 14, 20, 160, 6);
  bolt(p, 0, 55, 0.18);
  g.restore();
};

// ---------------- the explainer cards ----------------
/** 4: hung on wood, still; hung on glass, still: two red crosses */
export const fxWoodCard = (p: Pen, u: number, t: number) => {
  card(p);
  const sway = 0.05 * Math.sin(t * 2.2);
  // a wooden post with an arm
  const a = Math.min(1, u * 4);
  if (a > 0) {
    p.g.globalAlpha = a;
    p.poly([[110, 160], [150, 160], [150, 640], [110, 640]], "#a8743e", 7);
    p.poly([[110, 160], [420, 160], [420, 196], [110, 196]], "#a8743e", 7);
    for (let i = 0; i < 4; i++) p.line([[120, 240 + i * 100], [140, 270 + i * 100]], "#8a5a30", 5);
    frogLeg(p, 340, 196, 1.1, 0, sway);
    p.g.globalAlpha = 1;
  }
  // a glass rod across two glass posts
  const b = Math.min(1, Math.max(0, (u - 0.2) * 4));
  if (b > 0) {
    p.g.globalAlpha = b;
    p.poly([[120, 820], [480, 820], [480, 850], [120, 850]], "#cfe6ee", 7);
    p.poly([[130, 850], [156, 850], [156, 1300], [130, 1300]], "#cfe6ee", 6);
    p.line([[150, 828], [460, 828]], "#ffffff", 6, false);
    frogLeg(p, 350, 850, 1.1, 0, -sway);
    p.g.globalAlpha = 1;
  }
  if (u > 0.6) { const k = Math.min(1, (u - 0.6) * 6); cross(p, 690, 400, 0.55 * k); }
  if (u > 0.68) { const k = Math.min(1, (u - 0.68) * 6); cross(p, 690, 1060, 0.55 * k); }
};
/** 9: two different metals (a brass strip, an iron strip) standing in a wet pad: a current runs round the loop */
export const fxMetalCard = (p: Pen, u: number, t: number) => {
  card(p);
  const s = Math.min(1, u / 0.3), drop = Math.min(1, Math.max(0, (u - 0.25) / 0.25));
  // the wet pad: a blue-soaked block, drips falling onto it first
  p.poly([[180, 1080], [720, 1080], [720, 1180], [180, 1180]], drop > 0.9 ? "#7fb6d8" : "#c8b48a", 8);
  if (drop > 0 && drop < 1) for (const x of [330, 450, 570]) p.ell(x, 700 + 360 * drop, 16, 22, "#4f93bf", 5);
  if (drop >= 1) for (const x of [260, 450, 640]) p.ell(x, 1130, 26, 10, "#bfe3f5", 0);
  // the two strips slide down into the pad
  const y = -300 * (1 - s);
  p.poly([[250, 440 + y], [340, 440 + y], [340, 1110 + y], [250, 1110 + y]], "#e0a83a", 8);
  p.poly([[560, 440 + y], [650, 440 + y], [650, 1110 + y], [560, 1110 + y]], "#7a808c", 8);
  p.line([[268, 470 + y], [268, 1080 + y]], "#f6d88a", 8, false); p.line([[578, 470 + y], [578, 1080 + y]], "#a8aeb8", 8, false);
  // the wire over the top and the current running round it
  if (u > 0.5) {
    const k = Math.min(1, (u - 0.5) * 5);
    p.line([[295, 440], [295, 300], [605, 300], [605, 440]], "#c8662e", 14 * k + 1);
    if (u > 0.62) {
      const path: P2[] = [[295, 440], [295, 300], [605, 300], [605, 440]], lens = [140, 310, 140], tot = 590;
      for (let i = 0; i < 8; i++) {
        let d = ((t * 260 + i * (tot / 8)) % tot), j = 0;
        while (j < 2 && d > lens[j]) { d -= lens[j]; j++; }
        const a = path[j], b = path[j + 1], L = lens[j], q = d / L;
        p.ell(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, 13, 13, "#ffd23a", 4);
      }
      arrow(p, 400, 240, 500, 240, 26, "#ffd23a", 5);
      sparkle(p, 450, 1060, 40);
    }
  }
};
/** two tanks (high at left, low at right) joined by a pipe; water runs from left to right; in the pipe, a little wheel
 *  (kind 0) or a frog leg on its hook (kind 1) that wiggles in the flow. kind 1 paints the tanks brass and iron */
const tanks = (p: Pen, u: number, t: number, kind: number) => {
  card(p);
  const flow = Math.min(1, Math.max(0, (u - 0.35) / 0.6)), run = u > 0.35;
  const lw = 420 - 160 * flow, rw = 120 + 160 * flow; // water heights (px)
  const L = { x0: 100, x1: 380, top: 220, bot: 760 }, R = { x0: 520, x1: 800, top: 700, bot: 1240 };
  const fillL = kind ? "#e0a83a" : "#c9ccd6", fillR = kind ? "#7a808c" : "#c9ccd6";
  // stands
  p.poly([[L.x0 + 40, L.bot], [L.x0 + 70, L.bot], [L.x0 + 70, 1280], [L.x0 + 40, 1280]], "#8a6a48", 6);
  p.poly([[L.x1 - 70, L.bot], [L.x1 - 40, L.bot], [L.x1 - 40, 1280], [L.x1 - 70, 1280]], "#8a6a48", 6);
  for (const T of [L, R]) p.poly([[T.x0, T.top], [T.x1, T.top], [T.x1, T.bot], [T.x0, T.bot]], T === L ? fillL : fillR, 9);
  p.poly([[L.x0 + 14, L.bot - 14 - lw], [L.x1 - 14, L.bot - 14 - lw], [L.x1 - 14, L.bot - 14], [L.x0 + 14, L.bot - 14]], "#4f93bf", 0);
  p.poly([[R.x0 + 14, R.bot - 14 - rw], [R.x1 - 14, R.bot - 14 - rw], [R.x1 - 14, R.bot - 14], [R.x0 + 14, R.bot - 14]], "#4f93bf", 0);
  waves(p, L.x0 + 20, L.x1 - 20, L.bot - 14 - lw, 6, 70, "#bfe3f5", 6, t);
  waves(p, R.x0 + 20, R.x1 - 20, R.bot - 14 - rw, 6, 70, "#bfe3f5", 6, t + 0.3);
  // the pipe from the bottom of the high tank down to the bottom of the low tank, with a window in the middle
  const pipe: P2[] = [[L.x1, L.bot - 60], [450, L.bot - 60], [450, R.bot - 60], [R.x0, R.bot - 60]];
  p.line(pipe, "#a8aeb8", 64); p.line(pipe, run ? "#4f93bf" : "#dfe6ea", 40, false);
  if (run) for (let i = 0; i < 6; i++) { const q = ((t * 1.4 + i / 6) % 1); const y = L.bot - 60 + (R.bot - L.bot) * q; p.ell(450, y, 8, 14, "#bfe3f5", 0); }
  // the window: a round porthole with the wiggling thing inside
  p.ell(450, 1000, 110, 110, "#e8f4fa", 9);
  const g = p.g; g.save(); g.beginPath(); g.arc(450, 1000, 100, 0, TAU); g.clip();
  if (run) { g.fillStyle = "#7fb6d8"; g.fillRect(350, 900, 200, 200); }
  if (kind === 0) {
    const a = run ? t * 9 : 0;
    for (let i = 0; i < 6; i++) { const b = a + (i * TAU) / 6; p.poly([[450, 1000], [450 + Math.cos(b) * 80, 1000 + Math.sin(b) * 80], [450 + Math.cos(b + 0.35) * 80, 1000 + Math.sin(b + 0.35) * 80]], "#e8792e", 5); }
    p.ell(450, 1000, 16, 16, "#6a707a", 5);
  } else frogLeg(p, 450, 905, 0.62, run ? 0.5 + 0.5 * Math.sin(t * 16) : 0, run ? 0.15 * Math.sin(t * 9) : 0);
  g.restore();
  p.ell(450, 1000, 110, 110, null, 9);
  if (run && kind === 0) for (const s of [-1, 1]) p.arc(450, 1000, 130, 130, s > 0 ? 300 : 120, s > 0 ? 360 : 180, 8, "#e8792e");
  if (kind === 1 && u > 0.85) sparkle(p, 600, 900, 40);
};
/** 10: the two tanks at different heights and the little wheel */
export const fxTankCard = (p: Pen, u: number, t: number) => tanks(p, u, t, 0);
/** 11: the brass tank and the iron tank; the frog leg is the thing in the pipe that wiggles */
export const fxTankCard2 = (p: Pen, u: number, t: number) => tanks(p, u, t, 1);
/** 14: the letter: a sealed envelope flies along a dashed arc from a tower (Italy) to a domed hall with columns
 *  (London); then the pile pops up big with a sparkle */
export const fxLetterCard = (p: Pen, u: number, t: number) => {
  card(p);
  // Italy: a brick tower with red roofs, bottom left; London: a domed hall with columns, top right
  p.poly([[140, 1220], [200, 1220], [196, 900], [144, 900]], "#c0704a", 7);
  p.poly([[132, 900], [208, 900], [208, 870], [132, 870]], "#9a5038", 6);
  for (const [x, w] of [[220, 120], [330, 110]] as const) { p.poly([[x, 1220], [x + w, 1220], [x + w, 1110], [x, 1110]], "#e8b878", 6); p.poly([[x - 10, 1110], [x + w / 2, 1060], [x + w + 10, 1110]], "#c0603a", 6); }
  p.ell(700, 330, 110, 90, "#c9ccd6", 8, 180, 360);
  p.poly([[560, 330], [840, 330], [840, 360], [560, 360]], "#e8e0d0", 7);
  for (let x = 580; x <= 820; x += 48) p.poly([[x, 360], [x + 20, 360], [x + 20, 520], [x, 520]], "#f4ecd8", 5);
  p.poly([[540, 520], [860, 520], [860, 560], [540, 560]], "#e8e0d0", 7);
  // the dashed arc and the flying letter
  const P = (q: number): P2 => [270 + 430 * q, 860 - 520 * q - 260 * Math.sin(Math.PI * q)];
  for (let i = 0; i < 24; i++) { const q0 = i / 24, q1 = q0 + 0.5 / 24; if (q0 < Math.min(1, u * 1.4)) p.line([P(q0), P(q1)], "#8a7a68", 7, false); }
  const q = Math.min(1, u * 1.4), [lx, ly] = P(q);
  if (q < 1) {
    const g = p.g; g.save(); g.translate(lx, ly); g.rotate(-0.4 + 0.15 * Math.sin(t * 8));
    p.poly([[-80, -52], [80, -52], [80, 52], [-80, 52]], "#f8f2e4", 7); p.line([[-80, -52], [0, 10], [80, -52]], INK, 6); p.ell(0, 14, 18, 18, "#c0353a", 5);
    g.restore();
  }
  // then the pile, big, with a sparkle
  if (u > 0.72) {
    const k = Math.min(1, (u - 0.72) * 6), e = 1 - (1 - k) ** 3;
    pileIcon(p, 450, 1080, 1.35 * e + 0.01);
    if (k >= 1) { sparkle(p, 640, 650, 50 + 10 * Math.sin(t * 12)); sparkle(p, 300, 760, 36); }
  }
};
/** 16: a person's head and arm; a yellow nerve line from the head down the arm to the hand, sparks running along it
 *  and the fingers closing into a fist as they arrive */
export const fxNerveCard = (p: Pen, u: number, t: number) => {
  card(p);
  const SK = "#f2c4a0";
  // body: head, neck, shoulder, the arm reaching right and down, the hand
  p.ell(250, 300, 120, 130, SK, 9);
  p.ell(214, 296, 12, 16, INK, 0); p.ell(300, 296, 12, 16, INK, 0); p.arc(258, 350, 40, 22, 20, 160, 7);
  p.poly([[180, 420], [320, 420], [330, 560], [170, 560]], SK, 8);
  p.poly([[120, 560], [380, 560], [400, 1340], [100, 1340]], "#3f6fb5", 9);
  const sh: P2 = [360, 620], el: P2 = [560, 860], wr: P2 = [720, 1060];
  p.band([sh, el], "#3f6fb5", 90, 9, "round");
  p.band([el, wr], SK, 70, 8, "round");
  const fist = u > 0.75;
  p.ell(wr[0] + 30, wr[1] + 40, fist ? 56 : 60, fist ? 50 : 46, SK, 8);
  if (!fist) for (let i = 0; i < 4; i++) p.band([[wr[0] + 40 + i * 12, wr[1] + 70], [wr[0] + 70 + i * 16, wr[1] + 150]], SK, 22, 6, "round");
  else for (let i = 0; i < 3; i++) p.arc(wr[0] + 50, wr[1] + 30 + i * 22, 22, 10, 270, 450, 5);
  // the nerve: from the head down the neck, out along the arm, to the hand
  const nerve: P2[] = [[250, 360], [250, 470], [300, 580], sh, el, wr, [wr[0] + 30, wr[1] + 40]];
  const draw = Math.min(1, u / 0.35);
  const lens = nerve.slice(1).map((q, i) => Math.hypot(q[0] - nerve[i][0], q[1] - nerve[i][1])), tot = lens.reduce((a, b) => a + b, 0);
  const at = (d: number): P2 => { let j = 0; while (j < lens.length - 1 && d > lens[j]) { d -= lens[j]; j++; } const a = nerve[j], b = nerve[j + 1], q = Math.min(1, d / lens[j]); return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; };
  const pts: P2[] = []; for (let d = 0; d <= tot * draw; d += 12) pts.push(at(d));
  if (pts.length > 1) p.line(pts, "#ffd23a", 14);
  if (u > 0.35) for (let i = 0; i < 4; i++) { const d = ((t * 420 + (i * tot) / 4) % tot); const [x, y] = at(d); sparkle(p, x, y, 26); }
  if (fist) sparkle(p, wr[0] + 120, wr[1] - 30, 40);
};

// ---------------- weigh world fx ----------------
const LEAD = "#8a90a0", WATER = "#4f93bf";
/** a lead ball with a highlight */
export const ball = (p: Pen, x: number, y: number, r: number) => {
  p.ell(x, y, r, r, LEAD, Math.max(4, r * 0.09));
  p.ell(x - r * 0.35, y - r * 0.35, r * 0.22, r * 0.16, "rgba(255,255,255,0.55)", 0, 0, 360, -0.6);
};
/** one of our round-headed people as a little icon (feet at y), coat colour col */
export const manIcon = (p: Pen, x: number, y: number, k: number, col: string) => {
  p.line([[x - 14 * k, y - 70 * k], [x - 16 * k, y]], INK, 9 * k); p.line([[x + 14 * k, y - 70 * k], [x + 16 * k, y]], INK, 9 * k);
  p.ell(x, y - 110 * k, 48 * k, 62 * k, col, 7 * k);
  p.ell(x, y - 205 * k, 50 * k, 52 * k, "#f6dcc0", 7 * k);
  p.ell(x - 16 * k, y - 210 * k, 6 * k, 9 * k, INK, 0); p.ell(x + 16 * k, y - 210 * k, 6 * k, 9 * k, INK, 0);
};
/** a mobile phone */
const phoneIcon = (p: Pen, x: number, y: number, k: number) => {
  p.poly([[x - 40 * k, y - 80 * k], [x + 40 * k, y - 80 * k], [x + 40 * k, y + 80 * k], [x - 40 * k, y + 80 * k]], "#2a2a36", 7);
  p.poly([[x - 30 * k, y - 66 * k], [x + 30 * k, y - 66 * k], [x + 30 * k, y + 60 * k], [x - 30 * k, y + 60 * k]], "#7fc4ec", 0);
};
/** a folded note with scribbled lines (no letters) */
const noteIcon = (p: Pen, x: number, y: number, k: number) => {
  p.poly([[x - 110 * k, y - 80 * k], [x + 110 * k, y - 90 * k], [x + 115 * k, y + 80 * k], [x - 105 * k, y + 90 * k]], PAPER, 7);
  p.line([[x - 5 * k, y - 85 * k], [x, y + 85 * k]], "rgba(0,0,0,0.12)", 6, false);
  for (let i = 0; i < 4; i++) { const yy = y - 45 * k + i * 30 * k, pts: P2[] = []; for (let xx = -85; xx <= 80; xx += 10) pts.push([x + xx * k, yy + 5 * k * Math.sin(xx * 0.4 + i)]); p.line(pts, "#3a4a7a", 5 * k, false); }
};
export const fxNote = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => noteIcon(p, 200, 200, 1.3));
/** a balance scale: post, beam tilted by `tilt` (rad, + = left pan down), pans on cords; left / right draw callbacks get
 *  each pan's centre (the top of whatever sits in it) */
const scaleIcon = (p: Pen, cx: number, cy: number, k: number, tilt: number, left: (x: number, y: number) => void, right: (x: number, y: number) => void) => {
  const L = 230 * k, c = Math.cos(tilt), s = Math.sin(tilt);
  p.poly([[cx - 90 * k, cy + 330 * k], [cx + 90 * k, cy + 330 * k], [cx + 60 * k, cy + 300 * k], [cx - 60 * k, cy + 300 * k]], BRASS, 6);
  p.line([[cx, cy + 300 * k], [cx, cy]], BRASS, 22 * k);
  const lx = cx - L * c, ly = cy + L * s, rx = cx + L * c, ry = cy - L * s;
  p.line([[lx, ly], [rx, ry]], BRASS, 20 * k);
  p.ell(cx, cy, 20 * k, 20 * k, BRASS, 6);
  for (const [x, y, fn] of [[lx, ly, left], [rx, ry, right]] as const) {
    const py = y + 170 * k;
    p.line([[x, y], [x - 90 * k, py]], INK, 4); p.line([[x, y], [x + 90 * k, py]], INK, 4);
    p.ell(x, py, 100 * k, 26 * k, BRASS, 6, 0, 180);
    p.line([[x - 100 * k, py], [x + 100 * k, py]], INK, 5);
    fn(x, py);
  }
};
const qmark = (p: Pen, x: number, y: number, k: number) => { p.arc(x, y, 55 * k, 55 * k, 200, 400, 26 * k, RED); p.line([[x + 52 * k, y + 18 * k], [x + 2 * k, y + 65 * k], [x + 2 * k, y + 100 * k]], RED, 26 * k); p.ell(x + 2 * k, y + 142 * k, 16 * k, 16 * k, RED, 5); };
const ease = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

/** 1: how do you weigh a planet? the Earth drops onto one pan, the beam slams down, a question mark over the empty pan */
export const fxPlanetCard = (p: Pen, u: number, t: number) => {
  card(p, "#eaf1f8");
  const drop = ease((u - 0.1) / 0.36), tilt = 0.38 * ease((u - 0.44) / 0.08) - 0.06 * Math.sin(clamp01((u - 0.52) / 0.3) * Math.PI * 3) * (1 - clamp01((u - 0.52) / 0.3));
  scaleIcon(p, 450, 640, 1.35, tilt, (x, y) => { const yy = -400 + (y - 125 + 400) * drop; earthIcon(p, x, yy, 1.12, t * 0.1); }, (x, y) => { if (u > 0.6) qmark(p, x - 10, y - 330, 1.1); });
};
/** 7: Michell's blueprint of the balance, his portrait beside a candle that goes out; the plan passes to a tricorn hat */
export const fxMichellCard = (p: Pen, u: number, t: number) => {
  card(p);
  // the blueprint
  const k = ease(u / 0.25), bx = 450 - (1 - k) * 700;
  p.poly([[bx - 330, 520], [bx + 330, 510], [bx + 336, 1240], [bx - 324, 1250]], "#2f5f9a", 8);
  const W2 = "#e6f0fa";
  p.line([[bx - 250, 1150], [bx - 250, 640], [bx + 250, 640], [bx + 250, 1150]], W2, 8, false);
  p.line([[bx, 640], [bx, 930]], W2, 4, false);
  p.line([[bx - 190, 930], [bx + 190, 930]], W2, 7, false);
  for (const s of [-1, 1]) { p.ell(bx + s * 190, 958, 22, 22, null, 0); p.arc(bx + s * 190, 958, 22, 22, 0, 360, 5, W2); p.arc(bx + s * 175, 958 + s * 0, 62, 62, 0, 360, 5, W2); }
  p.line([[bx - 60, 700], [bx + 60, 700]], W2, 5, false);
  // the portrait: an oval frame with a bewigged face; a candle beside it
  const px = 280, py = 270;
  p.ell(px, py, 130, 165, "#c9983a", 10); p.ell(px, py, 106, 140, "#5a4a3a", 4);
  p.ell(px, py + 95, 70, 40, "#4a3a5a", 0);
  p.ell(px, py - 10, 58, 62, "#f6dcc0", 6);
  for (const s of [-1, 1]) p.ell(px + s * 58, py - 10, 22, 40, "#ece8e0", 5);
  p.ell(px - 20, py - 14, 6, 9, INK, 0); p.ell(px + 20, py - 14, 6, 9, INK, 0);
  const out = u > 0.68;
  p.arc(px, py + 22, 18, 10, out ? 200 : 20, out ? 340 : 160, 5);
  const cx = 560, cy = 400;
  p.poly([[cx - 26, cy - 120], [cx + 26, cy - 120], [cx + 26, cy + 60], [cx - 26, cy + 60]], "#f4ecd8", 6);
  p.ell(cx, cy + 70, 70, 18, BRASS, 6);
  if (!out) { p.ell(cx, cy - 160, 20, 36 + 6 * Math.sin(t * 20), "#ffc23a", 5); p.ell(cx, cy - 150, 9, 16, "#fff3b0", 0); }
  else { const a = clamp01((u - 0.68) / 0.3); for (let i = 0; i < 3; i++) p.ell(cx + 18 * Math.sin(i * 2 + t * 3), cy - 160 - i * 60 - 40 * a, 22 + i * 8, 18 + i * 6, `rgba(150,150,160,${0.6 * (1 - a * 0.5)})`, 0); }
  // the plan goes to Cavendish (a tricorn hat)
  if (u > 0.85) { const a = ease((u - 0.85) / 0.12); arrow(p, 600, 760, 600 + 140 * a + 1, 760, 34, "#4aa04a", 6); p.poly([[740, 760], [800, 700], [860, 760], [800, 790]], "#2a2630", 6); }
};
/** 10: everything pulls on everything else: the Earth pulls an apple; then two lead balls pull on each other */
export const fxPullCard = (p: Pen, u: number, t: number) => {
  card(p, "#eaf4ea");
  earthIcon(p, 450, 1250, 2.4, t * 0.1);
  const ay = 360 + 220 * ease(u / 0.5);
  p.ell(450, ay, 70, 64, RED, 7); p.line([[450, ay - 60], [462, ay - 100]], "#6a4a30", 10); p.ell(490, ay - 92, 30, 14, "#4aa04a", 5, 0, 360, -0.4);
  if (u > 0.1) arrow(p, 450, ay + 90, 450, ay + 220, 26, "#ffc23a", 5);
  if (u > 0.55) {
    const a = ease((u - 0.55) / 0.3), d = 210 - 40 * a * (0.5 + 0.5 * Math.sin(t * 6));
    ball(p, 450 - d, 860, 80); ball(p, 450 + d, 860, 80);
    if (u > 0.62) { arrow(p, 450 - d + 95, 860, 450 - d + 175, 860, 20, RED, 4); arrow(p, 450 + d - 95, 860, 450 + d - 175, 860, 20, RED, 4); }
  }
};
/** 12: not just the Earth: a cup and a book tug on each other; then you and your phone, the tiniest arrows */
export const fxTugCard = (p: Pen, u: number, t: number) => {
  card(p, "#f4eef8");
  if (u < 0.44) {
    // the Earth crossed out as the only puller: it pulls a man down, then a cross over the "only"
    earthIcon(p, 450, 1150, 2.6, t * 0.1);
    manIcon(p, 450, 840, 1.4, "#6e7a66");
    arrow(p, 450, 870, 450, 960, 24, "#ffc23a", 5);
    if (u > 0.2) { const a = ease((u - 0.2) / 0.1); for (const [x, y] of [[250, 300], [650, 300], [200, 560], [700, 560]] as const) ball(p, x, y, 50 * a + 1); }
  } else {
    const v = (u - 0.44) / 0.56;
    // a cup and a book, wobbling arrows between them
    p.poly([[160, 420], [300, 420], [280, 560], [180, 560]], "#e8792e", 7); p.arc(305, 480, 34, 40, -90, 90, 10, "#e8792e");
    p.poly([[600, 440], [760, 420], [770, 560], [610, 575]], "#3f6fb5", 7);
    const w = 6 * Math.sin(t * 9);
    arrow(p, 340 + w, 490, 420 + w, 490, 14, RED, 4); arrow(p, 580 - w, 500, 500 - w, 500, 14, RED, 4);
    if (v > 0.6) {
      const a = ease((v - 0.6) / 0.25);
      manIcon(p, 330, 1180, 1.25 * a + 0.01, "#6e7a66");
      phoneIcon(p, 640, 1050, 1.1 * a + 0.01);
      if (a > 0.9) { const w2 = 4 * Math.sin(t * 11); arrow(p, 400 + w2, 1000, 450 + w2, 1000, 8, RED, 3); arrow(p, 580 - w2, 1010, 530 - w2, 1010, 8, RED, 3); }
    }
  }
};
/** 15: measure the twist (the rod from above, a pointer on a scale) and you know lead's pull; then the Earth's pull on the
 *  same small ball, a huge arrow, and the Earth fills with lead balls: how much Earth there is */
export const fxCompareCard = (p: Pen, u: number, t: number) => {
  card(p, "#f4efe4");
  if (u < 0.49) {
    const v = u / 0.49, tw = 0.16 * ease(v / 0.5);
    const cx = 450, cy = 640, L = 300, c = Math.cos(tw), s = Math.sin(tw);
    for (const sg of [-1, 1]) ball(p, cx + sg * L * 0.98 + sg * 10, cy + sg * 140, 90);
    p.line([[cx - L * c, cy - L * s], [cx + L * c, cy + L * s]], "#b08458", 14);
    for (const sg of [-1, 1]) ball(p, cx + sg * L * c, cy + sg * L * s, 34);
    p.ell(cx, cy, 14, 14, INK, 0);
    // the scale at the right end: ticks and a pointer
    for (let i = -4; i <= 4; i++) p.line([[cx + L + 70, cy + i * 18], [cx + L + 100, cy + i * 18]], INK, 4);
    arrow(p, cx + L * c + 10, cy + L * s, cx + L + 66, cy + L * s, 6, RED, 2);
    if (v > 0.55) { const a = ease((v - 0.55) / 0.3); ball(p, 300, 1080, 60); ball(p, 600, 1080, 130 * a + 1); arrow(p, 375, 1080, 375 + 70 * a + 1, 1080, 22, RED, 5); }
  } else {
    const v = (u - 0.49) / 0.51;
    earthIcon(p, 450, 1090, 2.4, t * 0.1);
    ball(p, 450, 380, 40);
    ball(p, 690, 380, 110);
    arrow(p, 500, 380, 540, 380, 10, RED, 3);
    arrow(p, 450, 440, 450, 760, 60 * ease(v / 0.3) + 4, "#ffc23a", 6);
    if (v > 0.6) {
      const n = Math.floor(ease((v - 0.6) / 0.35) * 22);
      for (let i = 0; i < n; i++) { const a = i * 2.4, r = 40 + 18 * Math.sqrt(i) * 3.6; ball(p, 450 + Math.cos(a) * r * 0.9, 1090 + Math.sin(a) * r * 0.8, 26); }
    }
  }
};
/** 19: the Earth on one pan against globes of water on the other: five and a half to balance; then two bars almost the
 *  same length (his answer, today's) and a tick */
export const fxDensityCard = (p: Pen, u: number, t: number) => {
  card(p, "#eaf1f8");
  const n = clamp01((u - 0.12) / 0.4) * 5.5, settled = clamp01(n / 5.5);
  scaleIcon(p, 450, 300, 1.15, 0.35 * (1 - settled), (x, y) => earthIcon(p, x, y - 78, 0.7, t * 0.1), (x, y) => {
    const full = Math.floor(n);
    for (let i = 0; i < Math.ceil(n); i++) {
      const col = i % 3, row = Math.floor(i / 3), gx = x - 62 + col * 62, gy = y - 34 - row * 58;
      const part = i < full ? 1 : n - full;
      if (part < 0.5 && i >= full) continue;
      const half = i >= 5;
      if (half) { p.ell(gx, gy, 28, 28, WATER, 5, 0, 180); p.line([[gx - 28, gy], [gx + 28, gy]], INK, 5); }
      else p.ell(gx, gy, 28, 28, WATER, 5);
    }
  });
  if (u > 0.62) {
    const a = ease((u - 0.62) / 0.15), y0 = 1030;
    p.poly([[160, y0], [160 + 560 * a, y0], [160 + 560 * a, y0 + 70], [160, y0 + 70]], "#6e7a66", 6);
    p.poly([[160, y0 + 120], [160 + 566 * a, y0 + 120], [160 + 566 * a, y0 + 190], [160, y0 + 190]], "#3f6fb5", 6);
    if (u > 0.82) p.line([[620, 1290], [680, 1340], [790, 1220]], "#4aa04a", 30);
  }
};
// ---------------- tinfoil world fx ----------------
const FOIL_C = "#dfe4ea", SKIN = "#f1d2b0";
/** a little lamb (centre x, y, size k) */
const lamb = (p: Pen, x: number, y: number, k: number) => {
  for (const [dx, dy] of [[-40, -10], [-10, -25], [20, -20], [40, 0], [15, 15], [-20, 15], [-45, 10]] as const) p.ell(x + dx * k, y + dy * k, 30 * k, 26 * k, "#ffffff", 5);
  p.ell(x - 70 * k, y - 10 * k, 22 * k, 20 * k, "#3a3a44", 5);
  p.ell(x - 74 * k, y - 14 * k, 4 * k, 4 * k, "#ffffff", 0);
  for (const dx of [-30, -5, 20, 40]) p.line([[x + dx * k, y + 30 * k], [x + dx * k, y + 60 * k]], "#3a3a44", 8 * k, false);
};
/** a speech bubble from the horn (500 x 420), popping in: "waves" (sound rings), "lamb", "q" (a big question mark glyph and a
 *  smile), "moon" (a crescent and stars: good night), "ear" (an ear with a little question mark) */
export const fxSay = (p: Pen, pop: number, kind: string, t = 0) => popIn(p, pop, 120, 380, () => {
  p.ell(110, 380, 18, 16, "#ffffff", 6); p.ell(150, 340, 26, 22, "#ffffff", 6);
  p.ell(270, 180, 220, 150, "#ffffff", 9);
  if (kind === "waves") for (let k = 0; k < 3; k++) { const r = 40 + k * 40 + 12 * Math.sin(t * 9 + k); p.line(Array.from({ length: 13 }, (_, i) => { const a = -0.9 + (1.8 * i) / 12; return [200 + r * Math.cos(a), 180 + r * Math.sin(a)] as P2; }), "#3f6fb5", 12, false); }
  else if (kind === "lamb") { lamb(p, 290, 175, 1.0); for (const [x, y] of [[150, 110], [410, 120]] as const) { p.ell(x, y + 30, 12, 10, INK, 0); p.line([[x + 10, y + 30], [x + 10, y - 10], [x + 30, y]], INK, 6, false); } }
  else if (kind === "mad") { for (let k = 0; k < 3; k++) p.arc(270, 180, 30 + k * 32, 30 + k * 32, k * 90 + t * 200, k * 90 + t * 200 + 290, 12, "#8a5ab8"); }
  else if (kind === "stove") { p.poly([[180, 190], [360, 190], [360, 290], [180, 290]], "#3a3638", 7); p.ell(270, 186, 60, 12, "#ff7a2a", 6); lumpIcon(p, 270, 170, 0.9, 0); }
  else if (kind === "goo") { lumpIcon(p, 270, 200, 1.4, 0); for (const x of [230, 290]) p.poly([[x, 220], [x + 16, 220], [x + 12, 280], [x + 4, 280]], "#c8a46a", 5); }
  else if (kind === "tyre") { for (let k = 0; k < 16; k++) { const q = (k / 16) * TAU; p.poly([[270 + 92 * Math.cos(q - 0.12), 180 + 92 * Math.sin(q - 0.12)], [270 + 112 * Math.cos(q - 0.1), 180 + 112 * Math.sin(q - 0.1)], [270 + 112 * Math.cos(q + 0.1), 180 + 112 * Math.sin(q + 0.1)], [270 + 92 * Math.cos(q + 0.12), 180 + 92 * Math.sin(q + 0.12)]], "#26262a", 5); } p.ell(270, 180, 95, 95, "#26262a", 8); p.ell(270, 180, 50, 50, "#b8bcc4", 6); p.ell(270, 180, 14, 14, "#26262a", 0); }
  else if (kind === "improper") { p.ell(250, 210, 90, 70, "#f2c8a0", 6); p.ell(320, 190, 26, 34, "#f2c8a0", 5); p.line([[150, 110], [390, 290]], "#d6323a", 16); p.line([[390, 110], [150, 290]], "#d6323a", 16); }
  else if (kind === "muffled") { heartShape(p, 270, 200, 0.6, "rgba(214,50,58,0.35)"); for (let k = 0; k < 3; k++) p.arc(270, 200, 80 + 22 * k, 70 + 18 * k, 200, 340, 4); }
  else if (kind === "beam") { p.poly([[120, 190], [420, 190], [420, 230], [120, 230]], "#b07a48", 6); p.ell(110, 205, 22, 30, "#f2c8a0", 5); p.line([[420, 160], [445, 200]], "#9aa6b4", 6); }
  else if (kind === "chesteye") { p.poly([[150, 150], [270, 150], [260, 280], [160, 280]], "#f2c8a0", 6); heartShape(p, 210, 210, 0.35, "#d6323a"); p.ell(350, 210, 55, 34, "#ffffff", 6); p.ell(350, 210, 18, 18, INK, 0); }
  else if (kind === "engine") { p.poly([[170, 250], [260, 250], [260, 290], [170, 290]], "#a8543e", 6); p.ell(215, 225, 45, 40, "#c8743a", 6); p.line([[200, 150], [340, 120]], "#7a5236", 14); p.poly([[290, 160], [330, 160], [330, 290], [290, 290]], "#d9a441", 6); p.ell(350, 110, 24, 20, "#ffffff", 4); }
  else if (kind === "boxes") { p.poly([[160, 130], [250, 130], [250, 290], [160, 290]], "#e8592e", 7); p.line([[250, 170], [320, 170], [320, 220]], "#7a8290", 12); p.poly([[290, 220], [380, 220], [380, 290], [290, 290]], "#6aa8e0", 7); sparkle(p, 335, 190, 22, "#ffffff"); }
  else if (kind === "clock") { p.ell(270, 190, 95, 95, "#f4f1ea", 8); p.line([[270, 190], [270, 120]], INK, 9, false); p.line([[270, 190], [270 + 55 * Math.cos(t * 3), 190 + 55 * Math.sin(t * 3)]], INK, 7, false); }
  else if (kind === "q") { p.line([[230, 120], [240, 85], [290, 80], [310, 115], [270, 150], [265, 190]], "#3f6fb5", 18, false); p.ell(265, 225, 12, 12, "#3f6fb5", 0); p.ell(380, 170, 40, 40, "#fff3b0", 6); p.line([[360, 180], [380, 195], [400, 180]], INK, 6, false); }
  else if (kind === "moon") { p.ell(270, 175, 70, 70, "#f2d27a", 7); p.ell(300, 155, 62, 62, "#ffffff", 0); sparkle(p, 160, 120, 20, "#f2d27a"); sparkle(p, 390, 230, 16, "#f2d27a"); }
  else if (kind === "skull") { p.ell(270, 170, 85, 80, "#f4f6f0", 8); p.poly([[225, 230], [315, 230], [305, 280], [235, 280]], "#f4f6f0", 8); p.ell(240, 165, 22, 26, INK, 0); p.ell(300, 165, 22, 26, INK, 0); p.poly([[262, 205], [278, 205], [270, 222]], INK, 0); for (const x of [250, 270, 290]) p.line([[x, 240], [x, 275]], INK, 4, false); }
  else if (kind === "face") { p.ell(250, 180, 70, 80, SKIN, 7); p.ell(250, 235, 62, 52, "#4a3e36", 6); p.ell(250, 120, 66, 34, "#4a3e36", 0); p.ell(228, 172, 8, 8, INK, 0); p.ell(272, 172, 8, 8, INK, 0); for (let k = 0; k < 3; k++) p.line([[340, 120 + k * 50], [420, 100 + k * 60]], "#3fae6a", 12, false); }
  else if (kind === "ear") { p.ell(250, 180, 55, 80, SKIN, 8); p.line([[245, 130], [275, 160], [255, 210]], INK, 7, false); p.line([[360, 120], [368, 95], [395, 92], [405, 115], [385, 135], [382, 160]], "#3f6fb5", 12, false); p.ell(382, 182, 8, 8, "#3f6fb5", 0); }
});
/** Edison's sketch (400 x 400) popping in: a sheet with the machine drawn in ink lines */
export const fxSketch = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[50, 60], [350, 44], [356, 340], [44, 352]], "#f4ecd8", 8);
  p.poly([[100, 250], [300, 250], [300, 270], [100, 270]], null, 4);
  p.ell(200, 210, 70, 34, null, 5);
  for (let k = 0; k < 6; k++) p.line([[150 + k * 20, 182], [150 + k * 20, 238]], "#6a6a7a", 3, false);
  p.line([[280, 210], [320, 210], [320, 240]], INK, 5, false);
  p.poly([[180, 160], [220, 160], [260, 90], [140, 90]], null, 4);
  for (let k = 0; k < 3; k++) p.line([[80, 300 + k * 14], [180, 298 + k * 14]], "#9aa4b0", 4, false);
});
/** a clock face (400 x 400) with racing hands, popping in */
export const fxClock = (p: Pen, pop: number, t: number) => popIn(p, pop, 200, 200, () => {
  p.ell(200, 200, 150, 150, "#f4ecd8", 10);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; p.line([[200 + 120 * Math.cos(a), 200 + 120 * Math.sin(a)], [200 + 138 * Math.cos(a), 200 + 138 * Math.sin(a)]], INK, 6, false); }
  const a1 = t * 8, a2 = t * 0.7;
  p.line([[200, 200], [200 + 100 * Math.sin(a1), 200 - 100 * Math.cos(a1)]], INK, 8, false);
  p.line([[200, 200], [200 + 65 * Math.sin(a2), 200 - 65 * Math.cos(a2)]], RED, 12, false);
  p.ell(200, 200, 12, 12, INK, 0);
});

// ---------------- the explainer cards (900 x 1400) ----------------
const WAVE = "#3f6fb5";
/** sound rings spreading from (x, y) toward +x, phase t */
const rings = (p: Pen, x: number, y: number, t: number, n = 4, span = 360, col = WAVE) => {
  for (let k = 0; k < n; k++) {
    const r = ((t * 0.9 + k / n) % 1) * span + 30;
    p.line(Array.from({ length: 11 }, (_, i) => { const a = -0.7 + (1.4 * i) / 10; return [x + r * Math.cos(a), y + r * Math.sin(a)] as P2; }), col, 10, false);
  }
};
/** line 13-14: a mouth shouts into a paper cup; the air shakes in rings; the cup's bottom trembles */
export const fxCupCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  // a face in profile at the left, mouth open
  p.ell(200, 520, 120, 130, SKIN, 9); p.ell(250, 490, 12, 12, INK, 0); p.ell(300, 580, 26, 34, "#7a2a2a", 6);
  if (u > 0.15) rings(p, 330, 580, t, 4, 220);
  // the cup: a trapezoid, its bottom drawn wobbling
  const sh = u > 0.55 ? 14 * Math.sin(t * 40) : 0;
  p.poly([[560, 470], [800, 430], [800, 730], [560, 690]], "#f4f1ea", 9);
  p.line([[800 + sh, 430], [812 + sh, 580], [800 + sh, 730]], RED, 14, false);
  if (u > 0.55) for (let k = 0; k < 3; k++) p.line([[830, 500 + k * 80], [860, 500 + k * 80 + (k % 2 ? 10 : -10)]], "#9aa4b0", 8, false);
};
/** line 15-16: the horn's thin disc trembles and pushes the needle into the foil: a trail of little dents */
export const fxDiscCard = (p: Pen, u: number, t: number) => {
  card(p, "#f6eedb");
  // the horn from the side, narrow end down to a disc
  p.poly([[250, 200], [650, 200], [500, 520], [400, 520]], "#e0b050", 9);
  const sh = u > 0.25 ? 10 * Math.sin(t * 40) : 0;
  p.poly([[360, 530 + sh], [540, 530 + sh], [540, 550 + sh], [360, 550 + sh]], "#9aa4b0", 6);
  p.poly([[440, 550 + sh], [460, 550 + sh], [450, 640 + sh]], INK, 0);
  // the foil on the cylinder: a band moving left, dents left behind the needle
  p.poly([[80, 650], [820, 650], [820, 760], [80, 760]], FOIL_C, 8);
  const n = Math.floor(clamp01((u - 0.35) * 1.6) * 18);
  for (let k = 0; k < n; k++) { const x = 440 - k * 20, d = 8 + 8 * Math.abs(Math.sin(k * 1.7)); p.ell(x, 652 + d / 2, 7, d, "#9aa4b0", 3); }
  if (u > 0.3) arrow(p, 700, 820, 300, 820, 30, ORANGE, 5);
  if (u > 0.1) rings(p, 450, 150, t, 3, 140, WAVE);
};
/** line 17-18: run the needle back over the dents: they shake the disc and the disc shakes the air again (rings out) */
export const fxPlayCard = (p: Pen, u: number, t: number) => {
  card(p, "#eaf2f4");
  p.poly([[80, 650], [820, 650], [820, 760], [80, 760]], FOIL_C, 8);
  const off = 200 * ((u * 2) % 1);
  for (let k = 0; k < 30; k++) { const x = 820 - ((k * 30 + off) % 740), d = 8 + 8 * Math.abs(Math.sin(k * 1.7)); p.ell(x, 652 + d / 2, 7, d, "#9aa4b0", 3); }
  const sh = u > 0.3 ? 12 * Math.sin(t * 38) : 0;
  p.poly([[440, 550 + sh], [460, 550 + sh], [450, 640 + sh]], INK, 0);
  p.poly([[360, 530 + sh], [540, 530 + sh], [540, 550 + sh], [360, 550 + sh]], "#9aa4b0", 6);
  p.poly([[400, 520], [500, 520], [650, 200], [250, 200]], "#e0b050", 9);
  if (u > 0.5) { rings(p, 450, 180, t, 4, 220, WAVE); lamb(p, 700, 330, 0.9 * clamp01((u - 0.5) * 4)); }
};
// ---------------- xray world fx ----------------
const SKIN_X = "#f1d2b0", BONE = "#f4f6f0", PLATE = "#1f2a36", GLOWG = "#8cf0a8", RING = "#f2c84a";
/** finger bases and tips for a hand at (cx, cy), size k, palm up the screen; wiggle t moves the fingertips */
const fingers = (cx: number, cy: number, k: number, t = 0): [P2, P2, P2][] => {
  const out: [P2, P2, P2][] = [];
  const base = [[-60, -60], [-20, -75], [20, -75], [60, -62]] as const, len = [150, 175, 170, 135];
  base.forEach(([bx, by], i) => {
    const a = -Math.PI / 2 + (i - 1.5) * 0.12 + 0.06 * Math.sin(t * 6 + i);
    const x0 = cx + bx * k, y0 = cy + by * k, L = len[i] * k;
    out.push([[x0, y0], [x0 + Math.cos(a) * L * 0.5, y0 + Math.sin(a) * L * 0.5], [x0 + Math.cos(a) * L, y0 + Math.sin(a) * L]]);
  });
  // the thumb, out to the left
  const tx = cx - 85 * k, ty = cy + 10 * k, ta = -Math.PI * 0.82 + 0.05 * Math.sin(t * 5);
  out.push([[tx, ty], [tx + Math.cos(ta) * 55 * k, ty + Math.sin(ta) * 55 * k], [tx + Math.cos(ta) * 110 * k, ty + Math.sin(ta) * 110 * k]]);
  return out;
};
/** a skin hand (outline fill) */
const skinHand = (p: Pen, cx: number, cy: number, k: number, col = SKIN_X, t = 0) => {
  p.ell(cx, cy + 20 * k, 95 * k, 105 * k, col, 7 * k);
  p.poly([[cx - 60 * k, cy + 110 * k], [cx + 60 * k, cy + 110 * k], [cx + 55 * k, cy + 230 * k], [cx - 55 * k, cy + 230 * k]], col, 7 * k);
  for (const [a, , c] of fingers(cx, cy, k, t)) { p.line([a, c], INK, 50 * k, false); p.line([a, c], col, 36 * k, false); }
};
/** the bones of a hand, white on whatever is under them; the ring on the fourth finger */
const boneHand = (p: Pen, cx: number, cy: number, k: number, ring: boolean, t = 0, col = BONE) => {
  for (const [a, m, c] of fingers(cx, cy, k, t)) {
    p.line([a, [a[0] + (m[0] - a[0]) * 0.9, a[1] + (m[1] - a[1]) * 0.9]], col, 16 * k, false);
    p.line([m, [m[0] + (c[0] - m[0]) * 0.92, m[1] + (c[1] - m[1]) * 0.92]], col, 13 * k, false);
    p.line([[a[0], a[1]], [a[0] + (cx - a[0]) * 0.1, cy + 90 * k]], col, 15 * k, false); // the long hand bones
  }
  for (let i = 0; i < 6; i++) p.ell(cx - 40 * k + (i % 3) * 40 * k, cy + 110 * k + Math.floor(i / 3) * 34 * k, 16 * k, 14 * k, col, 0);
  for (const dx of [-25, 25]) p.line([[cx + dx * k, cy + 150 * k], [cx + dx * k * 1.1, cy + 240 * k]], col, 20 * k, false);
  if (ring) {
    const [a, m] = fingers(cx, cy, k, t)[2];
    const x = a[0] + (m[0] - a[0]) * 0.55, y = a[1] + (m[1] - a[1]) * 0.55;
    p.ell(x, y, 22 * k, 11 * k, null, 0); p.line(Array.from({ length: 17 }, (_, i) => [x + 22 * k * Math.cos((i / 16) * TAU), y + 11 * k * Math.sin((i / 16) * TAU)] as P2), RING, 9 * k, false);
  }
};
/** the photographic plate of Anna's hand (400 x 400), popping in: bones and a wedding ring, a glint on the ring */
export const fxPlate = (p: Pen, pop: number, glint = 0) => popIn(p, pop, 200, 200, () => {
  p.poly([[40, 30], [360, 30], [360, 370], [40, 370]], "#6a4a32", 10);
  p.poly([[62, 52], [338, 52], [338, 348], [62, 348]], PLATE, 4);
  boneHand(p, 205, 245, 0.62, true);
  if (glint > 0) sparkle(p, 222, 150, 30 * glint + 2, "#fff3b0");
});
/** the plate as a card (900 x 1400): the hand bones, the ring glinting */
export const fxPlateCard = (p: Pen, u: number, t: number) => {
  card(p, "#2a2f38");
  p.poly([[110, 160], [790, 160], [790, 1240], [110, 1240]], "#6a4a32", 12);
  p.poly([[150, 200], [750, 200], [750, 1200], [150, 1200]], PLATE, 6);
  boneHand(p, 450, 760, 1.55, true);
  const g = clamp01((u - 0.25) * 3) * (0.7 + 0.3 * Math.sin(t * 7));
  if (g > 0) sparkle(p, 495, 520, 80 * g + 4, "#fff3b0");
};
/** what the screen shows when his hand is in the way (400 x 400): a glowing green square, the dark bones, moving */
export const fxScreenBones = (p: Pen, u: number, t: number) => {
  boneHand(p, 200, 230, 0.75 * clamp01(u * 3), false, t, "#2a4a3a");
};
/** a big glowing X mark with a question tick (400 x 400), popping in: the unknown */
export const fxX = (p: Pen, pop: number, t = 0) => popIn(p, pop, 200, 200, () => {
  const w = 1 + 0.06 * Math.sin(t * 8);
  for (const s of [-1, 1]) { p.line([[200 - 130 * w, 200 - s * 140 * w], [200 + 130 * w, 200 + s * 140 * w]], INK, 76, false); p.line([[200 - 130 * w, 200 - s * 140 * w], [200 + 130 * w, 200 + s * 140 * w]], GLOWG, 56, false); }
  sparkle(p, 340, 70, 26, "#fff3b0");
});
/** the medal and a patent paper struck through (900 x 1400 card) */
export const fxNobelCard = (p: Pen, u: number, t: number) => {
  card(p, "#f6eedb");
  const a = clamp01(u * 3);
  p.line([[330, 140], [450, 420], [570, 140]], "#3f6fb5", 46, false);
  p.ell(450, 520 + 10 * Math.sin(t * 3), 150 * a + 1, 150 * a + 1, "#e8b04a", 10);
  p.ell(450, 520 + 10 * Math.sin(t * 3), 95 * a + 1, 95 * a + 1, null, 6);
  if (u > 0.2) sparkle(p, 560, 420, 40 * clamp01((u - 0.2) * 4), "#fff3b0");
  if (u > 0.5) {
    p.poly([[240, 820], [660, 800], [670, 1260], [230, 1270]], "#f4ecd8", 8);
    for (let k = 0; k < 6; k++) p.line([[290, 880 + k * 50], [610, 875 + k * 50]], "#9aa4b0", 8, false);
    p.ell(560, 1180, 50, 50, "#c8423a", 6);
    if (u > 0.7) for (const s of [-1, 1]) p.line([[220, 1040 - s * 230], [680, 1040 + s * 230]], RED, 34, false);
  }
};
/** line 15-16: rays fly from the tube on the left through a hand: through the skin, stopped by the bones and the ring */
export const fxSkinCard = (p: Pen, u: number, t: number) => {
  card(p, "#eaf2f4");
  // the tube at the top glowing, rays raining down
  p.ell(450, 170, 150, 70, "#7cf0b0", 8);
  skinHand(p, 450, 640, 1.2);
  boneHand(p, 450, 640, 1.2, u > 0.55, 0, "#e8e4d8");
  const n = 11;
  for (let i = 0; i < n; i++) {
    const x = 150 + (600 * i) / (n - 1), ph = (t * 0.8 + i * 0.37) % 1;
    const stop = u > 0.45 && Math.abs(x - 450) < 150 && i % 2 === 0; // the ones over bone stop
    const y0 = 260, y1 = stop ? 560 : 1250;
    const y = y0 + (y1 - y0) * ph;
    if (u > 0.08) for (let k = 0; k < 3; k++) { const yy = y - k * 40; if (yy > y0 && yy < y1) p.ell(x, yy, 9, 9, "#3f6fb5", 0); }
  }
  // the plate at the bottom: dark where rays arrive, the bone shadows white
  p.poly([[120, 1150], [780, 1150], [780, 1290], [120, 1290]], PLATE, 6);
  if (u > 0.6) boneHand(p, 450, 1235, 0.28, u > 0.75);
};
/** line 17: a torch shining up through fingers at night: they glow red, the bones dark */
export const fxTorchCard = (p: Pen, u: number, t: number) => {
  card(p, "#1d2030");
  const g = clamp01((u - 0.1) * 3);
  p.poly([[390, 1150], [510, 1150], [500, 1350], [400, 1350]], "#5a6a7a", 8);
  p.ell(450, 1140, 80, 26, "#fff3b0", 6);
  if (g > 0) p.poly([[380, 1130], [520, 1130], [700 + 20 * Math.sin(t * 2), 500], [200, 500]], `rgba(255,240,180,${(0.25 * g).toFixed(2)})`, 0);
  skinHand(p, 450, 640, 1.25, g > 0 ? "#e0603a" : SKIN_X, t * 0.3);
  if (u > 0.55) boneHand(p, 450, 640, 1.25, false, t * 0.3, "#6a2a2a");
};
/** line 7: the wrapped tube, invisible rays escaping through the cardboard across to the screen, which shines */
export const fxInvisibleCard = (p: Pen, u: number, t: number) => {
  card(p, "#2a2f38");
  p.poly([[100, 300], [360, 300], [360, 520], [100, 520]], "#1d1b22", 9);
  p.line([[360, 410], [440, 410]], "#b8643a", 10, false);
  p.poly([[640, 900], [820, 860], [820, 1240], [640, 1220]], u > 0.55 ? GLOWG : "#3a4048", 9);
  p.line([[730, 1240], [730, 1340]], "#3a3e48", 14, false);
  if (u > 0.15) for (let i = 0; i < 4; i++) {
    const ph = (t * 0.6 + i * 0.25) % 1, x = 360 + 280 * ph, y = 420 + 520 * ph;
    p.ell(x, y, 10, 10, `rgba(140,240,168,${(0.9 * Math.sin(Math.PI * ph)).toFixed(2)})`, 0);
  }
  if (u > 0.55) sparkle(p, 730, 1050, 60 * clamp01((u - 0.55) * 4) + 2, "#fff3b0");
};

// ---------------- rubber ----------------
const HOT = "#e8592e", SULF = "#f2d23a";
/** a lump of rubber: a squashed blob, char 0..1 */
export const lumpIcon = (p: Pen, x: number, y: number, k: number, char: number) => {
  const col = char > 0.5 ? "#3a2c26" : "#c8a46a";
  p.poly(Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * TAU; const r = (1 + 0.12 * Math.sin(i * 2.7)) * 46 * k; return [x + r * Math.cos(a) * 1.2, y + Math.min(r * Math.sin(a) * 0.6, 14 * k)] as P2; }), col, 6);
  p.ell(x - 14 * k, y - 10 * k, 10 * k, 5 * k, "rgba(255,255,255,0.5)", 0);
};
/** a drip of goo (400 x 400) */
export const fxGoo = (p: Pen, pop: number, u: number) => popIn(p, pop, 200, 120, () => {
  p.ell(200, 110, 120, 50, "#c8a46a", 8);
  const L = 60 + 160 * clamp01(u);
  p.poly([[175, 130], [225, 130], [215, 120 + L], [185, 120 + L]], "#c8a46a", 7);
  p.ell(200, 130 + L, 30, 30, "#c8a46a", 7);
  p.ell(185, 100, 24, 10, "rgba(255,255,255,0.5)", 0);
});
/** a crack, zig-zag, splitting (400 x 400) */
export const fxCrack = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.line([[60, 120], [150, 170], [120, 220], [230, 250], [200, 300], [340, 330]], "#ffffff", 16);
  for (const [x, y] of [[90, 90], [330, 300]] as const) sparkle(p, x, y, 26, "#bfe0ff");
});
/** a gold coin flying off (300 x 300) */
export const fxCoin = (p: Pen, pop: number) => popIn(p, pop, 150, 150, () => { p.ell(150, 150, 90, 90, BRASS, 9); p.ell(150, 150, 58, 58, null, 5); p.line([[130, 110], [130, 190]], "#c89030", 10, false); });
/** an idea: a lit bulb (400 x 400) */
export const fxIdea = (p: Pen, pop: number, t: number) => popIn(p, pop, 200, 200, () => {
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU + t * 0.5; p.line([[200 + 125 * Math.cos(a), 170 + 125 * Math.sin(a)], [200 + 165 * Math.cos(a), 170 + 165 * Math.sin(a)]], "#fff3b0", 14); }
  p.ell(200, 160, 95, 95, "#fff3b0", 9);
  p.poly([[160, 245], [240, 245], [232, 310], [168, 310]], "#9aa6b4", 7);
  p.line([[175, 170], [200, 205], [225, 170]], "#e8a03a", 8, false);
});
/** strand i of N on the card: a wiggly vertical string; shift dx, droop d, length 0..1 */
const strand = (i: number, n: number, dx: number, droop: number, len: number, y0 = 330, y1 = 1050): P2[] => {
  const pts: P2[] = [], ye = y0 + (y1 - y0) * clamp01(len);
  for (let y = y0; y <= ye + 0.1; y += 18) {
    const yy = y + droop * ((y - y0) / (y1 - y0)) ** 2;
    pts.push([150 + (600 * i) / (n - 1) + 70 * Math.sin(y * 0.011 + i * 1.7) + 34 * Math.sin(y * 0.029 + i * 2.3) + dx, yy]);
  }
  return pts;
};
const NS = 8;
const strandCol = (i: number) => ["#e0b870", "#d8a85e", "#e8c27a", "#d4a060"][i % 4];
/** line 17: long tangled strings, then the bowl of spaghetti under them */
export const fxSpagCard = (p: Pen, u: number, bowl: number, t: number) => {
  card(p, "#f2ead8");
  for (let i = 0; i < NS; i++) p.line(strand(i, NS, 4 * Math.sin(t * 2 + i), 0, clamp01(u * 1.6 - i * 0.07)), strandCol(i), 16);
  if (bowl > 0.02) {
    const y = 1100 + 300 * (1 - easeOutB(bowl));
    p.ell(450, y, 360, 70, "#4a86c8", 10);
    p.poly([[90, y], [810, y], [700, y + 190], [200, y + 190]], "#4a86c8", 10);
    p.ell(450, y, 330, 52, "#f6e0a8", 6);
    for (let k = 0; k < 7; k++) p.arc(250 + k * 66, y - 4, 40, 18, 180, 360, 9, "#e0b870");
  }
};
const easeOutB = (u: number) => 1 - (1 - clamp01(u)) ** 3;
/** line 18: warm: red heat waves, the strings slide past each other and droop (melting) */
export const fxSlideCard = (p: Pen, u: number, t: number) => {
  card(p, "#f8e6d4");
  const h = clamp01(u * 2);
  for (let k = 0; k < 4; k++) { const x = 170 + k * 190, ph = (t * 0.7 + k * 0.3) % 1; p.line(Array.from({ length: 9 }, (_, i) => [x + 18 * Math.sin(i * 1.4 + t * 6), 1300 - ph * 200 - i * 22] as P2), `rgba(232,89,46,${(0.8 * h).toFixed(2)})`, 9, false); }
  for (let i = 0; i < NS; i++) {
    const dx = h * (i % 2 ? 1 : -1) * (40 + 30 * Math.sin(t * 2.2 + i)) * clamp01(u * 1.5);
    p.line(strand(i, NS, dx, 160 * clamp01(u - 0.35), 1), strandCol(i), 16);
  }
  for (const [x, a] of [[220, 1], [680, -1]] as const) arrow(p, x, 250, x + a * 120, 250, 30, HOT, 6);
};
/** line 19: sulfur rains in (yellow dots), then tiny yellow bridges tie neighbouring strings together */
export const fxBridgeCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef0e0");
  const S = Array.from({ length: NS }, (_, i) => strand(i, NS, 0, 0, 1));
  for (let i = 0; i < NS; i++) p.line(S[i], strandCol(i), 16);
  const rain = clamp01(u * 3);
  if (u < 0.45) for (let k = 0; k < 18; k++) { const x = 130 + ((k * 137) % 640), y = 200 + ((rain * 900 + k * 61) % 900); p.ell(x, y, 12, 12, SULF, 4); }
  for (let i = 0; i < NS - 1; i++) for (let j = 4; j < S[i].length - 2; j += 9) {
    const on = clamp01((u - 0.35 - ((i * 7 + j) % 13) * 0.02) * 8);
    if (on <= 0) continue;
    const a = S[i][j], b = S[i + 1][j];
    p.line([a, [a[0] + (b[0] - a[0]) * on, a[1] + (b[1] - a[1]) * on]], SULF, 10);
    if (on >= 1) p.ell(b[0], b[1], 9, 9, SULF, 3);
  }
  void t;
};
/** line 20: the tied net stretched up and down by two arrows, and springing back (u: 0..1, wobble) */
export const fxSpringCard = (p: Pen, u: number, t: number) => {
  card(p, "#e6eef4");
  const st = u < 0.55 ? easeOutB(u / 0.55) : 1 - easeOutB((u - 0.55) / 0.2), wob = u > 0.6 ? 0.08 * Math.sin(t * 18) * Math.exp(-(u - 0.6) * 10) : 0;
  const k = 1 + 0.35 * st + wob;
  const sc = (q: P2): P2 => [450 + (q[0] - 450) * (1 - 0.18 * st), 690 + (q[1] - 690) * k];
  const S = Array.from({ length: NS }, (_, i) => strand(i, NS, 0, 0, 1).map(sc));
  for (let i = 0; i < NS; i++) p.line(S[i], strandCol(i), 16);
  for (let i = 0; i < NS - 1; i++) for (let j = 4; j < S[i].length - 2; j += 9) { p.line([S[i][j], S[i + 1][j]], SULF, 10); p.ell(S[i + 1][j][0], S[i + 1][j][1], 9, 9, SULF, 3); }
  if (st > 0.1) { arrow(p, 450, 260, 450, 260 - 140 * st, 40, "#3f6fb5", 6); arrow(p, 450, 1130, 450, 1130 + 140 * st, 40, "#3f6fb5", 6); }
  if (u > 0.62) sparkle(p, 760, 300, 40 * clamp01((u - 0.62) * 6), "#fff3b0");
};

// ---------------- condenser ----------------
const HOTC = "#e8592e", COLDC = "#6aa8e0", STEAM = "#ffffff", COALC = "#2a2830";
const mixHex = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * clamp01(k)).toString(16).padStart(2, "0")).join("");
};
/** a lump of coal */
export const coalLump = (p: Pen, x: number, y: number, k: number) => { p.poly([[x - 40 * k, y + 10 * k], [x - 22 * k, y - 30 * k], [x + 18 * k, y - 36 * k], [x + 42 * k, y - 4 * k], [x + 26 * k, y + 28 * k], [x - 20 * k, y + 30 * k]], COALC, 6); p.line([[x - 8 * k, y - 20 * k], [x + 14 * k, y - 14 * k]], "#6a6a7a", 4, false); };
/** a pile of coal lumps, n lumps, base at y */
const coalPile = (p: Pen, x: number, y: number, n: number, k: number) => {
  let i = 0;
  for (let row = 0; i < n; row++) for (let c = 0; c < Math.max(1, 6 - row) && i < n; c++, i++) coalLump(p, x + (c - (Math.max(1, 6 - row) - 1) / 2) * 62 * k, y - row * 50 * k, k * (0.8 + 0.2 * ((i * 7) % 3) / 2));
};
/** a lump of coal popping (400 x 400), burning: flames over it */
export const fxCoal = (p: Pen, pop: number, t: number) => popIn(p, pop, 200, 200, () => {
  for (let k = 0; k < 3; k++) { const x = 160 + k * 40, h = 90 + 20 * Math.sin(t * 12 + k * 2); p.poly([[x - 26, 210], [x, 210 - h], [x + 26, 210]], k % 2 ? "#f2c23a" : "#e8792e", 5); }
  coalLump(p, 200, 250, 2.4);
});
/** a wheezy puff of steam with a sad face (400 x 400) */
export const fxWheeze = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  for (const [dx, dy, r] of [[-50, 20, 70], [40, 10, 80], [0, -40, 70]] as const) p.ell(200 + dx, 200 + dy, r, r * 0.85, STEAM, 7);
  p.ell(175, 195, 9, 9, INK, 0); p.ell(225, 195, 9, 9, INK, 0); p.arc(200, 250, 30, 18, 200, 340, 7);
});
/** the cylinder: a tall box (x, y = top left), hot 0..1, piston at fraction pis (0 top .. 1 bottom), steam fill 0..1 */
const cylinder = (p: Pen, x: number, y: number, w: number, h: number, hot: number, pis: number, steam: number, t: number) => {
  const col = hot > 0.5 ? mixHex("#d9a441", HOTC, (hot - 0.5) * 2) : mixHex(COLDC, "#d9a441", hot * 2);
  p.poly([[x - 22, y], [x + w + 22, y], [x + w + 22, y + h], [x - 22, y + h]], col, 9);
  p.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], "#f4f1ea", 6);
  const py = y + 30 + (h - 90) * pis;
  if (steam > 0.02) for (let k = 0; k < 5; k++) { const yy = py + 70 + ((k * 53 + t * 30) % Math.max(1, y + h - py - 90)); p.ell(x + w * (0.3 + 0.4 * ((k * 0.37) % 1)), yy, 34 * steam, 28 * steam, STEAM, 4); }
  p.poly([[x + 6, py], [x + w - 6, py], [x + w - 6, py + 50], [x + 6, py + 50]], "#7a8290", 7);
  p.line([[x + w / 2, py], [x + w / 2, y - 160]], "#3a3638", 22);
  if (hot < 0.3) for (const [fx, fy] of [[x - 22, y + 120], [x + w + 22, y + 300], [x - 22, y + 420]] as const) sparkle(p, fx, fy, 26 * (1 - hot / 0.3) + 4, "#ffffff");
  if (hot > 0.75) for (let k = 0; k < 3; k++) p.line(Array.from({ length: 6 }, (_, i) => [x - 60 + 18 * Math.sin(i + t * 6 + k), y + 100 + k * 140 - i * 16] as [number, number]), "rgba(232,89,46,0.8)", 6, false);
};
const spray = (p: Pen, x: number, y: number, n: number, k: number, t: number) => {
  for (let i = 0; i < n; i++) { const a = -0.5 + i / n, ph = (t * 2.5 + i * 0.37) % 1; p.ell(x + 200 * ph * Math.cos(a), y + 200 * ph * Math.sin(a) + 60 * ph * ph, 10 * k, 10 * k, COLDC, 3); }
};
/** line 8-9: hot steam fills the cylinder; cold water sprays in (side nozzle), the steam turns to drops and the piston is
 *  pushed down; the cylinder is chilled blue */
export const fxSprayCard = (p: Pen, u: number, t: number) => {
  card(p, "#f2ead8");
  const sp = clamp01((u - 0.12) * 5), push = clamp01((u - 0.55) * 4), chill = clamp01((u - 0.7) * 4);
  cylinder(p, 300, 380, 300, 760, 1 - 0.5 * sp - 0.5 * chill, 0.15 + 0.55 * push, 1 - sp, t);
  p.line([[120, 700], [278, 700]], "#7a8290", 22);
  if (sp > 0 && u < 0.85) spray(p, 300, 700, 9, 1.6, t);
  if (push > 0.05) arrow(p, 450, 120, 450, 120 + 150 * push, 60, "#3f6fb5", 7);
  if (u > 0.3) for (let k = 0; k < 6; k++) p.ell(340 + k * 44, 1110 - 6 * (k % 2), 12, 14, COLDC, 3);
};
/** line 10: the next puffs of steam come in from the boiler and vanish warming the cold walls; a coal lump burns away */
export const fxWarmCard = (p: Pen, u: number, t: number) => {
  card(p, "#f2ead8");
  cylinder(p, 300, 300, 300, 700, 0.15 + 0.3 * u, 0.7, 0, t);
  p.line([[450, 1000], [450, 1160]], "#7a8290", 26);
  p.ell(450, 1240, 170, 80, "#c8743a", 8);
  for (let k = 0; k < 4; k++) { const ph = (t * 0.8 + k * 0.25) % 1, y = 980 - ph * 300, r = 60 * (1 - ph); if (r > 4) p.ell(380 + 140 * ((k * 0.61) % 1), y, r, r * 0.85, STEAM, 5); if (ph > 0.6) p.ell(330 + k * 80, 985, 10, 12, COLDC, 3); }
  const c = 1 - 0.8 * u; coalLump(p, 160, 1200, 2.0 * c + 0.2);
  for (let k = 0; k < 2; k++) { const x = 140 + k * 40, h = 60 + 15 * Math.sin(t * 12 + k); p.poly([[x - 20, 1160], [x, 1160 - h], [x + 20, 1160]], "#f2c23a", 4); }
};
/** the oven: a box with a glowing window, warm 0..1 (blue cold -> orange) */
const oven = (p: Pen, x: number, y: number, warm: number, open: number) => {
  p.poly([[x, y], [x + 560, y], [x + 560, y + 520], [x, y + 520]], "#3a3638", 9);
  p.poly([[x + 60, y + 90], [x + 500, y + 90], [x + 500, y + 420], [x + 60, y + 420]], mixHex(COLDC, "#f2a03a", warm), 7);
  for (const xx of [x + 120, x + 280, x + 440]) p.ell(xx, y + 45, 22, 22, "#7a8290", 5);
  if (open > 0) p.poly([[x + 60, y + 420], [x + 500, y + 420], [x + 500 + 40 * open, y + 420 + 120 * open], [x + 20 - 40 * open, y + 420 + 120 * open]], "#2a2628", 7);
  if (warm < 0.3) for (const xx of [x + 120, x + 300, x + 460]) p.poly([[xx - 14, y + 90], [xx + 14, y + 90], [xx, y + 140]], "#ffffff", 4);
};
const cakeIcon = (p: Pen, x: number, y: number, k: number, face = 0) => {
  p.poly([[x - 90 * k, y], [x + 90 * k, y], [x + 80 * k, y - 80 * k], [x - 80 * k, y - 80 * k]], "#f2d27a", 7);
  p.ell(x, y - 80 * k, 82 * k, 22 * k, "#f4a6c0", 6);
  p.ell(x, y - 112 * k, 14 * k, 14 * k, "#d6323a", 5);
  if (face) { p.ell(x - 26 * k, y - 40 * k, 7 * k, 7 * k, INK, 0); p.ell(x + 26 * k, y - 40 * k, 7 * k, 7 * k, INK, 0); p.arc(x, y - 14 * k, 18 * k, 10 * k, 200, 340, 5); }
};
/** line 17: a cake comes out of the warm oven, then a snowball is thrown in and the oven goes cold blue */
export const fxCakeCard = (p: Pen, u: number, t: number) => {
  card(p, "#f6eedb");
  const out = clamp01((u - 0.1) * 4), snow = clamp01((u - 0.5) * 4);
  oven(p, 170, 320, 1 - snow, out > 0 && snow < 1 ? 1 : 0.3);
  if (u < 0.5) { const x = 450 + 260 * out, y = 640 + 450 * out; cakeIcon(p, x, y, 1.0); }
  else { cakeIcon(p, 710, 1090, 1.0); const x = 120 + 330 * snow, y = 1200 - 600 * snow + 300 * snow * snow; if (snow < 1) { p.ell(x, y, 50, 50, "#ffffff", 7); } else for (let k = 0; k < 5; k++) sparkle(p, 260 + k * 90, 560 + 30 * Math.sin(k * 2 + t * 4), 22, "#ffffff"); }
  for (let k = 0; k < 3 && u > 0.05 && u < 0.5; k++) p.line(Array.from({ length: 6 }, (_, i) => [300 + k * 140 + 12 * Math.sin(i + t * 6), 300 - i * 16] as [number, number]), "rgba(232,121,46,0.7)", 6, false);
};
/** line 18: the next cake waits, worried, while the oven slowly warms; a clock's hand spins */
export const fxWaitCard = (p: Pen, u: number, t: number) => {
  card(p, "#f6eedb");
  oven(p, 170, 300, clamp01(u * 0.9), 0);
  cakeIcon(p, 300, 1180, 1.1, 1);
  p.ell(640, 1060, 120, 120, "#f4f1ea", 8);
  p.line([[640, 1060], [640, 980]], INK, 10, false);
  p.line([[640, 1060], [640 + 80 * Math.cos(t * 4 - 1.57), 1060 + 80 * Math.sin(t * 4 - 1.57)]], INK, 7, false);
};
/** line 19: the cylinder stays red hot; a pipe carries the steam to its own cold box in a tub of water, where it turns to drops */
export const fxBoxCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef0e0");
  cylinder(p, 140, 300, 260, 640, 0.95, 0.4 + 0.25 * Math.sin(t * 3), 0.4, t);
  const box = clamp01((u - 0.1) * 4);
  p.line([[400, 900], [560, 900], [560, 1000]], "#7a8290", 22);
  if (box > 0) {
    p.poly([[460, 1000], [800, 1000], [780, 1290], [480, 1290]], "#4f93bf", 8);
    p.poly([[500, 960 + 60 * (1 - box)], [640, 960 + 60 * (1 - box)], [640, 1180], [500, 1180]], COLDC, 7);
    for (let k = 0; k < 3; k++) { const ph = (t * 0.9 + k / 3) % 1; p.ell(400 + 160 * Math.min(1, ph * 2), 900 + Math.max(0, ph * 2 - 1) * 150, 26 * (1 - ph * 0.6), 22 * (1 - ph * 0.6), ph > 0.75 ? COLDC : STEAM, 4); }
    if (u > 0.45) sparkle(p, 700, 940, 40 * clamp01((u - 0.45) * 5), "#fff3b0");
  }
};
/** line 20: the old engine's big coal pile, then the new engine's pile a quarter of it */
export const fxCoalCard = (p: Pen, u: number, t: number) => {
  card(p, "#f6eedb");
  coalPile(p, 290, 1150, 20, 0.8);
  if (u > 0.35) coalPile(p, 680, 1150, Math.max(1, Math.round(5 * clamp01((u - 0.35) * 3))), 0.8);
  p.poly([[200, 520], [380, 520], [380, 700], [200, 700]], "#c8743a", 7); p.line([[290, 520], [290, 380]], "#7a7a84", 26);
  for (let k = 0; k < 3; k++) p.ell(290 + 30 * Math.sin(t * 2 + k), 340 - k * 60, 50 + k * 10, 40 + k * 8, "rgba(90,90,100,0.6)", 0);
  if (u > 0.35) { p.poly([[590, 560], [770, 560], [770, 700], [590, 700]], "#c8743a", 7); p.poly([[790, 600], [860, 600], [860, 700], [790, 700]], COLDC, 6); sparkle(p, 680, 470, 36, "#fff3b0"); }
};
/** the giant light bulb (400 x 600): glass, screw base with a tiny round portrait stamp; lit 0..1 */
export const fxBigBulb = (p: Pen, lit: number, t: number) => {
  if (lit > 0.05) { p.ell(200, 200, 150 + 30 * lit, 150 + 30 * lit, `rgba(255,236,150,${0.35 * lit})`, 0); for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU + t * 0.4; p.line([[200 + 140 * Math.cos(a), 200 + 140 * Math.sin(a)], [200 + (160 + 25 * lit) * Math.cos(a), 200 + (160 + 25 * lit) * Math.sin(a)]], "#fff3b0", 12 * lit + 2); } }
  p.ell(200, 210, 120, 120, lit > 0.5 ? "#fff3b0" : "#e8f0f4", 9);
  p.poly([[140, 310], [260, 310], [250, 400], [150, 400]], lit > 0.5 ? "#fff3b0" : "#e8f0f4", 8);
  p.line([[170, 250], [200, 190], [230, 250]], lit > 0.3 ? "#e8792e" : "#9aa6b4", 7, false);
  for (let k = 0; k < 4; k++) p.poly([[150, 400 + k * 30], [250, 400 + k * 30], [250, 430 + k * 30], [150, 430 + k * 30]], "#b8bcc4", 5);
  p.poly([[175, 520], [225, 520], [210, 560], [190, 560]], "#3a3638", 5);
  // the stamp: a tiny portrait in a circle (hair tied back, a smile)
  p.ell(200, 460, 46, 46, "#f4f1ea", 5); p.ell(200, 466, 26, 28, "#f2c8a0", 4); p.ell(200, 446, 28, 15, "#7a5236", 0); p.ell(191, 462, 3, 3, INK, 0); p.ell(209, 462, 3, 3, INK, 0); p.arc(200, 470, 10, 6, 20, 160, 3);
};

// ---------------- stethoscope ----------------
export const heartShape = (p: Pen, x: number, y: number, k: number, fill = "#d6323a") => {
  p.ell(x - 42 * k, y - 20 * k, 50 * k, 46 * k, fill, 6); p.ell(x + 42 * k, y - 20 * k, 50 * k, 46 * k, fill, 6);
  p.poly([[x - 90 * k, y - 8 * k], [x + 90 * k, y - 8 * k], [x, y + 100 * k]], fill, 6);
};
/** draw in a 1080 x 1920 design space fitted inside the 900 x 1400 card */
const fit = (p: Pen, draw: () => void) => { p.g.save(); p.g.translate(29, -49); p.g.scale(0.78, 0.78); draw(); p.g.restore(); };
const SKN = "#f2c8a0", WD = "#b07a48", SND = "#3f6fb5";
const ringsS = (p: Pen, x: number, y: number, n: number, r0: number, gap: number, fade: number, a0 = 0, a1 = 360, w = 6) => {
  for (let k = 0; k < n; k++) { const r = r0 + k * gap, al = Math.max(0, 1 - fade * k); if (al > 0.02) p.arc(x, y, r, r, a0, a1, w * (0.5 + 0.5 * al), `rgba(63,111,181,${al})`); }
};
/** the modern stethoscope worn round the neck (300 x 400): tubing loop, two hanging ends, the chest piece */
export const fxSteth = (p: Pen) => {
  p.line([[60, 60], [70, 180], [110, 250], [150, 275]], "#2a2a32", 14, false);
  p.line([[240, 60], [230, 180], [190, 250], [150, 275]], "#2a2a32", 14, false);
  p.line([[150, 275], [150, 330]], "#2a2a32", 14, false);
  p.ell(150, 350, 34, 34, "#c8d0d8", 6); p.ell(150, 350, 16, 16, "#8a96a4", 0);
};
/** a rolled paper tube popping (400 x 400) */
export const fxPaperRoll = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[80, 160], [320, 160], [320, 240], [80, 240]], "#f6efdc", 7);
  p.ell(320, 200, 26, 40, "#e8dfc8", 6); p.ell(320, 200, 12, 24, "#bfb59c", 0);
  for (let k = 0; k < 3; k++) p.line([[120 + k * 60, 165], [140 + k * 60, 235]], "#d8cfb8", 3, false);
});
/** a sick heart (400 x 400): pale, a bandage, a wobble */
export const fxSickHeart = (p: Pen, pop: number, t: number) => popIn(p, pop, 200, 200, () => {
  heartShape(p, 200 + 4 * Math.sin(t * 9), 200, 1.3, "#e88a90");
  p.poly([[120, 150], [270, 210], [255, 240], [105, 180]], "#f4ecd8", 5);
  p.ell(160, 190, 8, 8, INK, 0); p.ell(240, 190, 8, 8, INK, 0); p.arc(200, 250, 24, 12, 200, 340, 5);
});
/** a loud, beating heart (400 x 400) with rings and sparkles */
export const fxLoudHeart = (p: Pen, pop: number, t: number) => popIn(p, pop, 200, 200, () => {
  const beat = 1 + 0.12 * Math.max(0, Math.sin(t * 8)) ** 6;
  ringsS(p, 200, 200, 3, 150, 26, 0.3, 0, 360, 5);
  heartShape(p, 200, 200, 1.25 * beat, "#d6323a");
  p.ell(160, 175, 9, 9, INK, 0); p.ell(240, 175, 9, 9, INK, 0); p.arc(200, 215, 24, 16, 20, 160, 5);
  sparkle(p, 330, 90, 26, "#fff3b0"); sparkle(p, 80, 120, 20, "#fff3b0");
});
/** line 4: a doctor's head bending down until his ear presses on a patient's chest; faint heart lines */
export const fxEarCard = (p: Pen, u: number, t: number) => {
  card(p, "#f2ead8");
  p.poly([[260, 900], [640, 900], [700, 1300], [200, 1300]], "#7a8aa0", 8);
  p.ell(450, 760, 120, 130, SKN, 8); p.ell(450, 670, 124, 60, "#5a3b2a", 0);
  const d = clamp01(u * 1.6), hx = 450, hy = 380 + 380 * d;
  p.ell(hx, hy, 130, 140, SKN, 8); p.ell(hx, hy - 90, 132, 70, "#2a2830", 0); p.ell(hx + 125, hy + 10, 28, 40, SKN, 6);
  p.ell(hx - 40, hy, 9, 9, INK, 0); p.arc(hx + 20, hy + 60, 22, 10, 20, 160, 5);
  heartShape(p, 450, 1050, 0.5, "#d6323a");
  if (d > 0.95) ringsS(p, 450, 1050, 3, 70, 22, 0.35, 0, 360, 4);
};
/** lines 10-12: an ear at one end of a long wooden beam, a pin scratching the other end, the sound running inside */
export const fxBeamCard = (p: Pen, u: number, t: number) => {
  card(p, "#f2ead8");
  fit(p, () => {
  p.poly([[140, 860], [960, 860], [960, 960], [140, 960]], WD, 8);
  for (let k = 0; k < 5; k++) p.line([[200 + k * 160, 880], [300 + k * 160, 940]], "#8a5a30", 3, false);
  // a child lying with an ear to the left end, another child at the right end holding the pin
  p.ell(150, 1060, 46, 110, "#3f8a5a", 6); p.ell(110, 905, 62, 62, SKN, 6); p.ell(110, 860, 64, 30, "#5a3b2a", 0);
  p.ell(150, 905, 18, 26, SKN, 5); p.ell(90, 900, 7, 7, INK, 0); p.arc(95, 930, 14, 8, 20, 160, 4);
  p.ell(1000, 1080, 50, 120, "#c25a3a", 6); p.ell(1000, 760, 60, 60, SKN, 6); p.ell(1000, 715, 62, 28, "#a0522d", 0);
  p.ell(980, 760, 7, 7, INK, 0); p.ell(1020, 760, 7, 7, INK, 0); p.arc(1000, 790, 16, 9, 20, 160, 4); p.line([[1000, 960], [940, 830]], INK, 8, false);
  const pin = clamp01((u - 0.3) * 5);
  if (pin > 0) { const sx = 920 + 18 * Math.sin(t * 30); p.line([[sx + 10, 800], [sx + 30, 855]], "#7a8290", 8, false); p.ell(sx + 8, 795, 16, 16, "#d6323a", 4); }
  if (u > 0.4) for (let k = 0; k < 4; k++) { const ph = (t * 1.4 + k / 4) % 1; p.arc(900 - 720 * ph, 910, 34, 80, 90, 270, 8, SND); }
  if (u > 0.75) { sparkle(p, 170, 700, 40 * clamp01((u - 0.75) * 5), "#fff3b0"); ringsS(p, 160, 880, 2, 90, 28, 0.4, 120, 240, 5); }
  });
};
/** line 16: a tiny drum shaking, the shake spreading out in rings in every direction */
export const fxRingCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef0e0");
  fit(p, () => {
  const sh = 6 * Math.sin(t * 40);
  p.ell(540 + sh, 960, 70, 50, "#d6323a", 7); p.ell(540 + sh, 940, 70, 24, "#f4ecd8", 6);
  const n = Math.floor(1 + u * 7);
  for (let k = 0; k < n; k++) { const ph = ((t * 0.6 + k / 7) % 1), r = 100 + ph * 420; p.arc(540, 960, r, r, 0, 360, 7 * (1 - ph) + 1, `rgba(63,111,181,${1 - ph})`); }
  });
};
/** line 17: a shouter on the left, a friend far right; the rings spread thin and fade before reaching him; he cups an ear */
export const fxFieldCard = (p: Pen, u: number, t: number) => {
  card(p, "#eaf2dc");
  fit(p, () => {
  p.poly([[60, 1120], [1020, 1120], [1020, 1500], [60, 1500]], "#8cc06a", 0);
  const fig = (x: number, k: number, mouth: boolean, cup: boolean) => {
    p.line([[x, 1110], [x - 25 * k, 1200 * 1]], INK, 6, false); p.line([[x, 1110], [x + 25 * k, 1200]], INK, 6, false);
    p.ell(x, 1040, 40 * k, 80 * k, "#3f6fb5", 6); p.ell(x, 930, 46 * k, 46 * k, SKN, 6);
    if (mouth) p.ell(x + 16 * k, 945, 14 * k, 18 * k, "#7a1a2a", 3);
    if (cup) p.ell(x + 46 * k, 930, 14, 22, SKN, 4);
  };
  fig(200, 1.2, true, false); fig(880, 0.9, false, u > 0.6);
  for (let k = 0; k < 6; k++) { const ph = ((t * 0.7 + k / 6) % 1), r = 60 + ph * 600; p.arc(250, 930, r, r, -50, 50, 9 * (1 - ph) ** 2 + 1, `rgba(63,111,181,${(1 - ph) ** 2})`); }
  });
};
/** line 18-19: the same shake inside a tube: rings squeezed into bands running straight to the ear, which sparkles */
export const fxTubeCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef0e0");
  fit(p, () => {
  p.poly([[160, 880], [880, 880], [880, 1040], [160, 1040]], "#f6efdc", 8);
  p.ell(540 - 300, 960, 40, 50, "#d6323a", 6);
  for (let k = 0; k < 5; k++) { const ph = ((t * 0.9 + k / 5) % 1); const x = 260 + ph * 600; p.arc(x, 960, 22, 70, -80, 80, 7, SND); }
  p.ell(950, 960, 50, 80, SKN, 7); p.ell(930, 960, 18, 30, "#e8a888", 4);
  if (u > 0.55) sparkle(p, 960, 820, 44 * clamp01((u - 0.55) * 4), "#fff3b0");
  });
};
/** line 21: a chest with an eye peering out through a little tube: the "chest-looker"; then an ear on the other end */
export const fxLookerCard = (p: Pen, u: number, t: number) => {
  card(p, "#f6eedb");
  fit(p, () => {
  p.poly([[260, 700], [820, 700], [760, 1300], [320, 1300]], "#7a8aa0", 8);
  heartShape(p, 540, 960, 0.9, "#d6323a");
  p.ell(540, 1000, 80, 50, "#ffffff", 6); p.ell(540 + 14 * Math.sin(t * 2), 1000, 26, 26, INK, 0);
  if (u > 0.45) { p.poly([[620, 990], [900, 990], [900, 1030], [620, 1030]], WD, 6); p.ell(950, 1010, 50, 80, SKN, 7); sparkle(p, 960, 880, 30, "#fff3b0"); }
  });
};
