// Effect drawings for "A Wagon Gone With the Wind" (flat ink cards, no words or numerals): a galloping horse, the sailing
// wagon as an icon, thought-bubble icons (dividers and a triangle, a cog, a flat beach in the wind, a red hand for stop),
// and the explainer cards (a sail plus wheels makes a wagon; air on the move shoving a box; an umbrella in a gale
// dragging a man; an umbrella turned on its side is a sail; a small sail and a big one; the coast from Scheveningen to
// Petten and a clock; the famous print; the model in its glass case). Older drawings from earlier shorts are kept for reuse.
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
  else if (kind === "compass") { p.line([[260, 90], [200, 300]], SILVER, 16); p.line([[260, 90], [330, 300]], SILVER, 16); p.ell(260, 90, 18, 18, BRASS, 5); p.poly([[150, 300], [380, 300], [380, 140]], null, 8); }
  else if (kind === "cog") { const g = p.g; g.save(); g.translate(260, 190); g.rotate(t * 2); for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; p.poly([[95 * Math.cos(a - 0.12), 95 * Math.sin(a - 0.12)], [125 * Math.cos(a - 0.08), 125 * Math.sin(a - 0.08)], [125 * Math.cos(a + 0.08), 125 * Math.sin(a + 0.08)], [95 * Math.cos(a + 0.12), 95 * Math.sin(a + 0.12)]], "#9aa6b4", 5); } p.ell(0, 0, 100, 100, "#9aa6b4", 7); p.ell(0, 0, 36, 36, "#ffffff", 6); g.restore(); }
  else if (kind === "maths") { p.poly([[130, 290], [390, 290], [390, 110]], "#bfe3f5", 8); p.poly([[360, 290], [390, 290], [390, 260], [360, 260]], null, 5); p.ell(200, 140, 50, 50, null, 8); }
  else if (kind === "beach") { p.poly([[70, 230], [460, 230], [460, 300], [70, 300]], SAND, 0); waves(p, 70, 460, 230, 8, 70, SEA_C, 12, t); for (const y of [120, 165]) p.line([[150, y], [330, y]], "#7fc4ec", 10, false); }
  else if (kind === "stop") { p.ell(260, 190, 120, 120, RED, 9); p.poly([[200, 160], [320, 160], [320, 220], [200, 220]], "#ffffff", 0); }
  else if (kind === "wagon") wagonIcon(p, 260, 270, 0.62, 1, t);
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

// ======================================================================== chariot
const SAIL_C = "#f2e8d2", HULL_C = "#2f6a8a", GOLD = "#e8b440", SPOKE = "#6e4a32";
/** the sailing wagon side on (bow to the right), ground at y; fill 0..1 bellies the sails; t spins the wheels */
export const wagonIcon = (p: Pen, x: number, y: number, k: number, fill: number, t = 0, sail: number | null = null) => {
  const S = (dx: number, dy: number): P2 => [x + dx * k, y + dy * k];
  const wheel = (dx: number) => {
    p.ell(x + dx * k, y - 70 * k, 70 * k, 70 * k, "#c49a70", 8 * k);
    for (let i = 0; i < 4; i++) { const a = t * 6 + (i * Math.PI) / 4; p.line([[x + dx * k - 60 * k * Math.cos(a), y - 70 * k - 60 * k * Math.sin(a)], [x + dx * k + 60 * k * Math.cos(a), y - 70 * k + 60 * k * Math.sin(a)]], SPOKE, 7 * k, false); }
    p.ell(x + dx * k, y - 70 * k, 16 * k, 16 * k, SPOKE, 5 * k);
  };
  // masts and sails (behind the hull)
  const h = sail ?? 1;
  for (const [mx, top, w, hh] of [[-20, -560, 200, 330], [150, -430, 140, 230]] as const) {
    p.line([S(mx, -170), S(mx, top)], SPOKE, 12 * k);
    const b = (20 + 70 * fill) * h, s0 = top + 40, s1 = top + 40 + hh * h, ww = w * h;
    p.poly([S(mx - ww / 2 + 10, s0), S(mx + ww / 2 + 10, s0), S(mx + ww / 2 + 10 + b * 0.3, (s0 + s1) / 2), S(mx + ww / 2 + 10, s1), S(mx - ww / 2 + 10, s1), S(mx - ww / 2 + 10 + b * 0.3, (s0 + s1) / 2)], SAIL_C, 7 * k);
    p.line([S(mx - ww / 2, s0), S(mx + ww / 2 + 20, s0)], SPOKE, 8 * k);
  }
  // the pennant
  p.poly([S(-20, -560), S(70, -548), S(-20, -532)], ORANGE, 4 * k);
  // hull: a long boat on wheels, gold strake, rail
  p.poly([S(-260, -200), S(220, -200), S(300, -260), S(260, -110), S(-260, -110)], HULL_C, 8 * k);
  p.line([S(-255, -150), S(250, -150)], GOLD, 10 * k, false);
  p.line([S(-260, -235), S(220, -235)], SPOKE, 8 * k, false);
  for (let i = 0; i <= 6; i++) p.line([S(-250 + i * 76, -235), S(-250 + i * 76, -200)], SPOKE, 6 * k, false);
  wheel(-170); wheel(160);
};
/** a riding horse at full gallop, side on (nose to the right), in the 600 x 1000 body canvas (hooves at y 975), drawn
 *  for a card scaled x2.2. ph = stride phase 0..1; tired = 0..1 (head down, tongue out, sweat) */
export const galloper = (p: Pen, ph: number, seed: number, tired = 0) => {
  const COATS: [string, string][] = [["#a0603a", "#3a2620"], ["#8a8494", "#3d3844"], ["#4a3a3e", "#1d1b22"], ["#c98a4a", "#6a3418"]];
  const [COAT, MANE] = COATS[seed % COATS.length], HOOF = "#2b2328", FAR = shade(COAT, 0.72);
  const a = ph * TAU, bob = 14 * Math.sin(a * 2);
  const g = p.g; g.save(); g.translate(0, -bob);
  /** one leg: a thick thigh from the hip into a knee, a thin cannon down to the hoof */
  const leg = (hx: number, hy: number, off: number, col: string, front: boolean) => {
    const s = Math.sin(a + off), c = Math.cos(a + off), fx = hx + 120 * s, lift = Math.max(0, c) * 95;
    const fy = 962 - lift + bob, kx = (hx + fx) / 2 + (front ? 24 : -30) * Math.max(0, c), ky = hy + (fy - hy) * 0.5 - 10;
    p.line([[hx, hy], [kx, ky]], col, 46);
    p.line([[kx, ky], [fx, fy - 12]], col, 24);
    p.ell(fx, fy, 22, 13, HOOF, 5);
  };
  // far legs (darker), then the tail streaming back
  leg(170, 690, 0.6, FAR, false); leg(420, 690, 2.2, FAR, true);
  p.poly([[110, 610], [30, 600 + 20 * Math.sin(a * 2)], [-10, 650 + 15 * Math.sin(a * 2 + 1)], [40, 670], [120, 650]], MANE, 7);
  // neck stretched forward, head low when tired; the body over the leg tops
  const hx = 560 - 10 * tired, hy = 560 + 90 * tired + 10 * Math.sin(a * 2), ha = 0.15 + 0.55 * tired;
  p.poly([[390, 610], [450, 585], [hx - 30, hy - 40], [hx + 10, hy + 10], [hx - 40, hy + 55], [470, 735], [400, 725]], COAT, 8);
  p.poly([[100, 640], [130, 590], [300, 580], [430, 600], [480, 670], [430, 750], [150, 750], [90, 700]], COAT, 8);
  // a solid mane along the top of the neck
  p.poly([[380, 600], [hx - 30, hy - 42], [hx - 60, hy - 70 + 8 * Math.sin(a * 2)], [400, 560 + 8 * Math.sin(a * 2 + 1)]], MANE, 6);
  g.save(); g.translate(hx, hy); g.rotate(ha);
  p.poly([[-50, -40], [70, -10], [95, 20], [80, 48], [-20, 42], [-60, 10]], COAT, 8);
  p.ell(78, 30, 18, 12, "rgba(0,0,0,0.25)", 0); p.dot(84, 28, 5);
  if (tired > 0.4) { p.arc(5, -4, 12, 6, 20, 160, 6, INK); p.poly([[60, 44], [76, 80], [50, 60]], "#e2687a", 4); }
  else { p.ell(6, -6, 9, 10, "#ffffff", 4); p.dot(9, -6, 5); }
  p.poly([[-36, -34], [-50, -86], [-12, -38]], COAT, 6);
  g.restore();
  // saddle cloth and saddle
  p.poly([[230, 585], [350, 585], [340, 675], [240, 675]], "#7a2a2a", 6);
  p.ell(290, 590, 62, 20, "#4a2e22", 6);
  if (tired > 0.4) for (const [x, y] of [[470, 520], [500, 500]] as const) p.ell(x, y, 8, 12, "#bfe3f5", 3);
  // near legs
  leg(200, 700, 3.6, COAT, false); leg(440, 700, 5.2, COAT, true);
  g.restore();
};
const shade = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16), c = (v: number) => Math.round(v * k).toString(16).padStart(2, "0"); return `#${c((n >> 16) & 255)}${c((n >> 8) & 255)}${c(n & 255)}`; };

/** line 4: a ship's sail, plus wheels, makes the sailing wagon (u: sail at .4, wheels at .75, the wagon at .9) */
export const fxIdeaCard = (p: Pen, u: number, t: number) => {
  card(p, "#e6f0f6");
  const sp = clamp01((u - 0.18) / 0.1), wp = clamp01((u - 0.72) / 0.1), cp = clamp01((u - 0.86) / 0.1);
  popIn(p, sp, 250, 330, () => { waves(p, 110, 390, 450, 10, 70, SEA_C, 12, t); p.line([[250, 440], [250, 180]], SPOKE, 14); p.poly([[170, 200], [330, 200], [350, 300], [330, 400], [170, 400], [190, 300]], SAIL_C, 8); });
  if (sp > 0.5) { p.line([[420, 300], [480, 300]], INK, 16, false); p.line([[450, 270], [450, 330]], INK, 16, false); }
  popIn(p, wp, 660, 330, () => { for (const x of [600, 720]) { p.ell(x, 330, 60, 60, "#c49a70", 8); for (let i = 0; i < 4; i++) { const a = t * 3 + (i * Math.PI) / 4; p.line([[x - 50 * Math.cos(a), 330 - 50 * Math.sin(a)], [x + 50 * Math.cos(a), 330 + 50 * Math.sin(a)]], SPOKE, 7, false); } } });
  if (wp > 0.5) { p.line([[400, 600], [500, 600]], INK, 14, false); p.line([[400, 640], [500, 640]], INK, 14, false); }
  popIn(p, cp, 450, 1000, () => { p.poly([[80, 1240], [820, 1240], [820, 1300], [80, 1300]], SAND, 0); wagonIcon(p, 450, 1240, 1.0, 1, t); });
};
/** line 11: air on the move (dots drifting right), shoving a box along (u: the box moves from .6) */
export const fxAirCard = (p: Pen, u: number, t: number) => {
  card(p, "#e4f0fa");
  const flow = clamp01((u - 0.2) / 0.2);
  for (let i = 0; i < 70; i++) {
    const h1 = hsh(i, 1), h2 = hsh(i, 2), x = 80 + ((h1 * 740 + t * 260 * flow) % 740), y = 160 + h2 * 1060;
    if (x > 440 && x < 700 && y > 760 && y < 1020) continue;
    p.ell(x, y, 13, 13, AIR, 4);
    if (flow > 0.3) p.line([[x - 40 * flow, y], [x - 18, y]], "rgba(127,196,236,0.7)", 6, false);
  }
  const bx = 460 + 220 * ease((u - 0.6) / 0.3);
  p.poly([[0, 1090], [900, 1090], [900, 1140], [0, 1140]], SAND, 0);
  p.poly([[bx, 830], [bx + 220, 830], [bx + 220, 1090], [bx, 1090]], "#c49a70", 8);
  p.line([[bx, 830], [bx + 220, 1090]], SPOKE, 6, false); p.line([[bx + 220, 830], [bx, 1090]], SPOKE, 6, false);
  if (u > 0.58) for (const y of [880, 960, 1040]) arrow(p, bx - 170, y, bx - 20, y, 26, AIR, 5);
};
/** line 12: a man with an umbrella in a gale, dragged along (u: umbrella opens .1, gale .3, drag .65) */
export const fxUmbrellaCard = (p: Pen, u: number, t: number) => {
  card(p, "#dde6ee");
  const open = ease(u / 0.12), gale = clamp01((u - 0.28) / 0.1), drag = ease((u - 0.63) / 0.3);
  p.poly([[0, 1100], [900, 1100], [900, 1160], [0, 1160]], "#9aa0a8", 0);
  for (let x = 40; x < 900; x += 120) p.line([[x, 1130], [x + 60, 1130]], "#ffffff", 6, false);
  const mx = 300 + 330 * drag, lean = -0.35 * drag;
  const g = p.g; g.save(); g.translate(mx, 1100); g.rotate(lean); g.translate(-mx, -1100);
  manIcon(p, mx, 1100, 1.3, "#6a8a5a");
  p.line([[mx + 40, 900], [mx + 110, 640]], INK, 9);
  const R = 70 + 140 * open, cx = mx + 120, cy = 610;
  g.save(); g.translate(cx, cy); g.rotate(1.15);
  p.poly([[-R, 0], [-R * 0.7, -R * 0.55 * open], [0, -R * 0.75 * open], [R * 0.7, -R * 0.55 * open], [R, 0]], RED, 8);
  g.restore(); g.restore();
  if (gale > 0) for (let i = 0; i < 5; i++) { const y = 420 + i * 110, ph = (t * 1.5 + i * 0.3) % 1; arrow(p, 40 + 120 * ph, y, 220 + 120 * ph, y, 30, `rgba(127,196,236,${gale})`, 5); }
  if (drag > 0.05) for (let i = 0; i < 3; i++) p.ell(mx - 60 - i * 50, 1095, 22 - i * 5, 10 - i * 2, "rgba(120,120,130,0.6)", 0);
};
/** line 13: the umbrella turns on its side and becomes the wagon's sail (u: turn .55-.75, the wagon .85) */
export const fxSideCard = (p: Pen, u: number, t: number) => {
  card(p, "#e6f0f6");
  const turn = ease((u - 0.5) / 0.25), wag = clamp01((u - 0.8) / 0.12);
  const g = p.g; g.save(); g.translate(450, 500); g.rotate(-turn * Math.PI / 2); g.scale(1 + 0.3 * turn, 1 + 0.3 * turn);
  p.line([[0, 0], [0, 260]], INK, 12);
  p.poly([[-230, 0], [-160, -120], [0, -170], [160, -120], [230, 0]], RED, 9);
  g.restore();
  for (let i = 0; i < 4; i++) { const y = 360 + i * 90, ph = (t * 1.2 + i * 0.25) % 1; arrow(p, 60 + 80 * ph, y, 200 + 80 * ph, y, 22, AIR, 5); }
  popIn(p, wag, 450, 1150, () => { p.poly([[80, 1250], [820, 1250], [820, 1300], [80, 1300]], SAND, 0); wagonIcon(p, 450, 1250, 0.8, 1, t); });
};
/** line 14: a small sail catches a little air, a big sail catches lots and goes much further (u: more .3, harder .75) */
export const fxSizeCard = (p: Pen, u: number, t: number) => {
  card(p, "#e6f0f6");
  const go = ease((u - 0.7) / 0.3);
  for (const [y, s, n, dx] of [[560, 0.55, 2, 120], [1200, 1.0, 7, 380]] as const) {
    p.poly([[60, y], [840, y], [840, y + 40], [60, y + 40]], SAND, 0);
    const x = 260 + dx * go;
    wagonIcon(p, x, y, 0.62, 1, t * (0.4 + s), s);
    for (let i = 0; i < n; i++) { const yy = y - 250 * 0.62 - (i / Math.max(1, n - 1)) * 300 * s * 0.62, ph = (t * 1.3 + i * 0.37) % 1; if (u > 0.25 + i * 0.03) arrow(p, x - 330 + 60 * ph, yy, x - 210 + 60 * ph, yy, 18, AIR, 4); }
  }
};
/** lines 16-17: the coast map (sea to the left), the wagon running north from the southern village to the northern one,
 *  then a clock whose hand sweeps round twice (u: run .05-.4, ruler .5, clock .75-1) */
export const fxRouteCard = (p: Pen, u: number, t: number) => {
  card(p, "#efe6cc");
  p.poly([[60, 60], [380, 60], [330, 400], [300, 800], [250, 1100], [240, 1344], [56, 1344]], "#7fb4d4", 0);
  p.line([[380, 60], [330, 400], [300, 800], [250, 1100], [240, 1344]], "#d8c08a", 26, false);
  waves(p, 80, 220, 500, 8, 60, "#ffffff", 6, t); waves(p, 80, 200, 900, 8, 60, "#ffffff", 6, t + 0.3);
  const town = (x: number, y: number) => { p.poly([[x - 40, y], [x + 40, y], [x + 40, y - 50], [x - 40, y - 50]], "#b06a4c", 5); p.poly([[x - 12, y - 50], [x + 12, y - 50], [x + 12, y - 120], [x - 12, y - 120]], "#9a6450", 5); p.poly([[x - 18, y - 120], [x + 18, y - 120], [x, y - 170]], "#4a5a6a", 5); };
  town(440, 1150); town(480, 330);
  const run = ease((u - 0.05) / 0.35), py = 1080 - run * 700, px = 260 + 10 * (1 - run) + 0.08 * (1080 - py);
  p.line([[255, 1080], [px, py]], RED, 10, false);
  wagonIcon(p, px + 40, py + 20, 0.25, 1, t);
  const rp = clamp01((u - 0.48) / 0.08);
  if (rp > 0) { p.line([[650, 1080], [650, 1080 - 700 * rp]], INK, 10, false); for (const y of [1080, 380]) if (1080 - 700 * rp <= y) p.line([[620, y], [680, y]], INK, 10, false); }
  const cp = clamp01((u - 0.72) / 0.08);
  popIn(p, cp, 700, 1170, () => {
    p.ell(700, 1170, 120, 120, "#ffffff", 9);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; p.line([[700 + 95 * Math.cos(a), 1170 + 95 * Math.sin(a)], [700 + 108 * Math.cos(a), 1170 + 108 * Math.sin(a)]], INK, 6, false); }
    const sweep = ease((u - 0.78) / 0.2) * 2 * TAU - Math.PI / 2;
    p.line([[700, 1170], [700 + 85 * Math.cos(sweep), 1170 + 85 * Math.sin(sweep)]], RED, 12);
    p.line([[700, 1170], [700, 1110]], INK, 14);
  });
};
/** line 18: the famous print: a framed engraving of the wagon, copies fanning out, stars round it (u: copies .35, stars .85) */
export const fxPrintCard = (p: Pen, u: number, t: number) => {
  card(p, "#ead8b8");
  const fan = ease((u - 0.3) / 0.25);
  for (let i = 3; i >= 1; i--) {
    const g = p.g; g.save(); g.translate(450 + i * 90 * fan, 640 + i * 60 * fan); g.rotate(0.12 * i * fan);
    p.poly([[-300, -230], [300, -230], [300, 230], [-300, 230]], "#f4ead2", 7); g.restore();
  }
  p.poly([[130, 380], [770, 380], [770, 900], [130, 900]], "#7a4a2a", 10);
  p.poly([[170, 420], [730, 420], [730, 860], [170, 860]], "#f4ead2", 5);
  p.poly([[180, 800], [720, 800], [720, 850], [180, 850]], "#e0cfa8", 0);
  for (let y = 440; y < 800; y += 18) p.line([[180, y], [720, y]], "rgba(120,90,60,0.15)", 3, false);
  wagonIcon(p, 470, 800, 0.72, 1, 0);
  const st = clamp01((u - 0.82) / 0.1);
  if (st > 0) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + t * 0.6; sparkle(p, 450 + 380 * Math.cos(a), 640 + 420 * Math.sin(a), 46 * st, "#ffd23a"); }
};
/** lines 21: the little model in a glass case on a stand; dust and cobwebs gather as the years pass (u: dust from .5) */
export const fxModelCard = (p: Pen, u: number, t: number) => {
  card(p, "#e8e0d0");
  p.poly([[250, 1000], [650, 1000], [620, 1300], [280, 1300]], "#7a5236", 8);
  p.poly([[200, 960], [700, 960], [700, 1010], [200, 1010]], "#5a3a26", 7);
  wagonIcon(p, 450, 940, 0.55, 0.6, 0);
  p.poly([[200, 380], [700, 380], [700, 960], [200, 960]], "rgba(200,230,245,0.35)", 7);
  p.line([[260, 420], [320, 600]], "rgba(255,255,255,0.8)", 10, false); p.line([[300, 420], [340, 520]], "rgba(255,255,255,0.8)", 6, false);
  const dust = ease((u - 0.45) / 0.45);
  if (dust > 0) {
    for (let i = 0; i < 40 * dust; i++) p.ell(210 + hsh(i, 3) * 480, 380 + hsh(i, 4) * 10, 10, 6, "rgba(140,130,120,0.6)", 0);
    for (const [cx, cy, s] of [[200, 380, 1], [700, 380, -1]] as const) for (let r = 40; r <= 140 * dust; r += 40) p.arc(cx, cy, r, r, s > 0 ? 0 : 90, s > 0 ? 90 : 180, 3, "rgba(90,90,100,0.7)");
    for (let i = 0; i < 4; i++) { const y = 200 + ((t * 30 + i * 60) % 160); p.ell(200 + i * 160, y, 6, 6, "rgba(160,150,140,0.5)", 0); }
  }
};

// ================= "Why the Statue of Liberty Turned Green" =================
const COP = "#e48c50", COP_D = "#a8643c", COP_B = "#6e4632", VERD = "#5cb094", VERD_L = "#8ad0b4", VERD_D = "#3e8a74";
const RAIN = "#9fd2f0";
/** the statue as a flat icon: base at (x, y), height ~ 620 k; col = her skin colour */
export const statueIcon = (p: Pen, x: number, y: number, k: number, col: string, dark = shadeOf(col)) => {
  const P = (u: number, v: number): P2 => [x + u * k, y - v * k];
  p.poly([P(-110, 0), P(110, 0), P(90, 40), P(-90, 40)].map(([a, b]) => [a, b + 0] as P2), "#d9cfc0", 6);
  p.poly([P(-80, 40), P(80, 40), P(62, 300), P(48, 400), P(-48, 400), P(-62, 300)], col, 8);
  p.line([P(-30, 60), P(-22, 380)], dark, 8 * k, false); p.line([P(20, 60), P(26, 380)], dark, 8 * k, false);
  p.poly([P(48, 360), P(110, 300), P(120, 210), P(70, 220), P(46, 300)], col, 7); // the tablet arm
  p.poly([P(80, 200), P(140, 230), P(122, 340), P(64, 312)], col, 7); // the tablet
  p.poly([P(-48, 390), P(-92, 520), P(-70, 532), P(-26, 410)], col, 7); // the raised arm
  p.poly([P(-96, 530), P(-62, 530), P(-70, 560), P(-88, 560)], col, 6);
  p.poly([P(-102, 560), P(-56, 560), P(-79, 612)], "#ffc040", 6);
  p.ell(x, y - 440 * k, 38 * k, 44 * k, col, 7);
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + ((i - 3) / 3) * 1.1; p.poly([[x + 34 * k * Math.cos(a), y - 452 * k + 34 * k * Math.sin(a)], [x + 80 * k * Math.cos(a), y - 452 * k + 80 * k * Math.sin(a)], [x + 30 * k * Math.cos(a + 0.18), y - 452 * k + 30 * k * Math.sin(a + 0.18)]], col, 5); }
};
function shadeOf(c: string) { const n = parseInt(c.slice(1), 16), ch = (s: number) => Math.round(((n >> s) & 255) * 0.72).toString(16).padStart(2, "0"); return `#${ch(16)}${ch(8)}${ch(0)}`; }
/** a coin face (no lettering): rim, a raised leaf in the middle */
const coinFace = (p: Pen, x: number, y: number, r: number, col: string, spots = 0, seed = 1) => {
  p.ell(x, y, r, r, col, 8);
  p.ell(x, y, r * 0.8, r * 0.8, null, 4);
  p.poly([[x - r * 0.25, y + r * 0.35], [x, y - r * 0.45], [x + r * 0.25, y + r * 0.35]], shadeOf(col), 4);
  for (let i = 0; i < Math.round(spots * 14); i++) { const a = hsh(i, seed) * TAU, d = Math.sqrt(hsh(i, seed + 3)) * r * 0.85; p.ell(x + d * Math.cos(a), y + d * Math.sin(a), r * (0.08 + 0.1 * hsh(i, 9)), r * (0.07 + 0.08 * hsh(i, 8)), VERD, 0); }
  if (col === COP && spots === 0) sparkle(p, x + r * 0.45, y - r * 0.45, r * 0.3);
};
/** a coin seen edge-on: a thin rounded slab, w wide, h thick */
const coinEdge = (p: Pen, x: number, y: number, w: number, h: number, col: string) => p.poly([[x - w / 2, y], [x + w / 2, y], [x + w / 2 + h * 0.3, y + h / 2], [x + w / 2, y + h], [x - w / 2, y + h], [x - w / 2 - h * 0.3, y + h / 2]], col, 6);
const hammerIcon = (p: Pen, x: number, y: number, a: number, k = 1) => {
  const g = p.g; g.save(); g.translate(x, y); g.rotate(a);
  p.line([[0, 0], [0, -230 * k]], "#8a5a34", 26 * k);
  p.poly([[-70 * k, -270 * k], [70 * k, -270 * k], [70 * k, -210 * k], [-70 * k, -210 * k]], "#7d848c", 7);
  g.restore();
};
const molecule = (p: Pen, x: number, y: number, k = 1) => { p.ell(x - 22 * k, y, 26 * k, 26 * k, "#e2453c", 5); p.ell(x + 22 * k, y, 26 * k, 26 * k, "#e2453c", 5); p.ell(x - 30 * k, y - 8 * k, 7 * k, 7 * k, "#ffffff", 0); };
const drop = (p: Pen, x: number, y: number, k = 1, col = RAIN) => p.poly([[x, y - 34 * k], [x + 16 * k, y], [x + 12 * k, y + 14 * k], [x, y + 20 * k], [x - 12 * k, y + 14 * k], [x - 16 * k, y]], col, 4);
const gasPuff = (p: Pen, x: number, y: number, k = 1) => { for (const [dx, dy, r] of [[-30, 0, 34], [10, -14, 40], [40, 6, 30]] as const) p.ell(x + dx * k, y + dy * k, r * k, r * k * 0.85, "#cfc8a0", 4); };
/** a slab of copper seen in cross-section (x0..x1, top y, thick h), with a green crust of thickness g on top */
const slab = (p: Pen, x0: number, x1: number, y: number, h: number, col: string, crust = 0, crustCol = VERD) => {
  p.poly([[x0, y], [x1, y], [x1, y + h], [x0, y + h]], col, 7);
  for (let i = 0; i < 6; i++) p.line([[x0 + 30 + i * (x1 - x0 - 60) / 5, y + h * 0.35], [x0 + 70 + i * (x1 - x0 - 60) / 5, y + h * 0.35]], shadeOf(col), 5, false);
  if (crust > 0) p.poly([[x0, y - crust], [x1, y - crust], [x1, y], [x0, y]], crustCol, 6);
};

/** line 4: a hammer beats a thick sheet thin, then two pennies stack beside it, the same thickness (u: hits .1 .22 .34,
 *  pennies .58 .64, the match .8) */
export const fxPennyCard = (p: Pen, u: number, t: number) => {
  card(p, "#f2e6d4");
  const hits = [0.1, 0.22, 0.34], n = hits.filter((h) => u >= h).length, th = [130, 80, 46, 24][n];
  const swing = hits.some((h) => u >= h - 0.05 && u < h) ? 0 : u < 0.4 ? -0.55 : -0.75;
  p.poly([[120, 560], [780, 560], [760, 640], [140, 640]], "#4a4e5a", 8); // the anvil top
  p.poly([[300, 640], [600, 640], [640, 760], [260, 760]], "#4a4e5a", 8);
  slab(p, 160, 740, 560 - th, th, COP);
  if (u < 0.42) hammerIcon(p, 560, 520 - th, swing);
  for (const h of hits) if (u >= h && u < h + 0.05) sparkle(p, 470, 560 - th, 60);
  const p1 = clamp01((u - 0.58) / 0.06), p2 = clamp01((u - 0.64) / 0.06);
  popIn(p, p1, 450, 1120, () => coinEdge(p, 450, 1120, 300, 24, COP));
  popIn(p, p2, 450, 1094, () => coinEdge(p, 450, 1094, 300, 24, COP));
  if (u > 0.78) {
    const m = clamp01((u - 0.78) / 0.08);
    p.line([[760, 560 - th - 10], [800, 560 - th - 10]], "#2a6aa0", 8 * m + 0.1, false); p.line([[760, 570], [800, 570]], "#2a6aa0", 8 * m + 0.1, false);
    p.line([[630, 1094], [670, 1094]], "#2a6aa0", 8 * m + 0.1, false); p.line([[630, 1146], [670, 1146]], "#2a6aa0", 8 * m + 0.1, false);
    arrow(p, 700, 680, 700, 1040, 26 * m + 1, "#2a6aa0", 5);
  }
  void t;
};
/** line 11: an iron nail rusting orange and flaking; then copper "rusting" its own way: green (u: rust .25, copper .6, check .72) */
export const fxRustCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef0e8");
  const rr = clamp01((u - 0.12) / 0.3);
  const nail = rr > 0 ? "#b0582a" : "#8a8e98";
  p.poly([[180, 260], [380, 260], [380, 300], [300, 300], [300, 700], [280, 760], [260, 700], [260, 300], [180, 300]], nail, 7);
  for (let i = 0; i < Math.round(rr * 10); i++) p.poly([[250 + 60 * hsh(i, 1), 340 + 320 * hsh(i, 2)], [270 + 60 * hsh(i, 1), 345 + 320 * hsh(i, 2)], [258 + 60 * hsh(i, 1), 362 + 320 * hsh(i, 2)]], "#d87a3a", 3);
  for (let i = 0; i < Math.round(rr * 6); i++) { const y = 700 + ((t * 120 + i * 47) % 260); p.poly([[200 + i * 30, y], [214 + i * 30, y + 4], [206 + i * 30, y + 14]], "#c0602a", 3); }
  const cp = clamp01((u - 0.55) / 0.08), g2 = clamp01((u - 0.6) / 0.3);
  popIn(p, cp, 630, 520, () => {
    p.poly([[500, 300], [770, 300], [770, 740], [500, 740]], COP, 8);
    for (let i = 0; i < Math.round(g2 * 22); i++) { const x = 520 + 220 * hsh(i, 4), y = 320 + 120 * hsh(i, 5); p.poly([[x, y], [x + 24, y], [x + 16, y + 60 + 260 * g2 * hsh(i, 6)], [x + 6, y + 60 + 260 * g2 * hsh(i, 6)]], VERD, 0); }
    p.poly([[500, 300], [770, 300], [770, 740], [500, 740]], null, 8);
  });
  if (u > 0.72) fxCheckAt(p, 640, 960, clamp01((u - 0.72) / 0.08));
};
const fxCheckAt = (p: Pen, x: number, y: number, pop: number) => popIn(p, pop, x, y, () => p.line([[x - 110, y + 10], [x - 30, y + 90], [x + 120, y - 90]], "#4aa04a", 46));
/** line 12: oxygen molecules drift down onto a copper plate and darken it; then rain and gas puffs, and green spots grow
 *  (u: oxygen .2, darken .2-.45, water .63, gases .75, green .75-1) */
export const fxReactCard = (p: Pen, u: number, t: number) => {
  card(p, "#e4eef4");
  const dk = clamp01((u - 0.22) / 0.25), gr = clamp01((u - 0.76) / 0.24);
  const col = dk < 0.5 ? COP : COP_D;
  slab(p, 120, 780, 1040, 150, dk > 0 ? (dk > 0.8 ? COP_B : col) : COP);
  for (let i = 0; i < Math.round(gr * 18); i++) { const x = 140 + 600 * hsh(i, 11); p.ell(x, 1040, 26 + 20 * hsh(i, 12), 14, VERD, 4); }
  if (u > 0.18) for (let i = 0; i < 7; i++) { const ph = ((u - 0.18) * 3 + i * 0.19) % 1, x = 170 + i * 90 + 20 * Math.sin(t * 2 + i), y = 200 + ph * 800; if (u < 0.6 || ph < 0.5) molecule(p, x, y, 0.9); }
  if (u > 0.62) for (let i = 0; i < 12; i++) { const ph = ((t * 0.9 + i * 0.083) % 1), x = 150 + i * 55, y = 180 + ph * 820; drop(p, x, y, 0.9); }
  if (u > 0.74) for (let i = 0; i < 3; i++) gasPuff(p, 220 + i * 230, 360 + 60 * Math.sin(t * 1.4 + i), 1.1);
};
/** line 13: thin green layers build up one on top of another on the copper, then glint (u: layers .05-.5, crust .57, patina .8) */
export const fxLayerCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef2ea");
  slab(p, 120, 780, 820, 260, COP_B);
  const n = Math.min(6, Math.floor(clamp01((u - 0.04) / 0.48) * 6.99));
  const crust = clamp01((u - 0.55) / 0.08);
  for (let i = 0; i < n; i++) {
    const y = 820 - (i + 1) * 34, c = crust > 0 ? VERD : i % 2 ? VERD_D : "#4e9a80";
    p.poly([[120, y], [780, y], [780, y + 34], [120, y + 34]], c, 5);
  }
  if (n > 0 && u < 0.55) { const y = 820 - n * 34; popIn(p, 1, 450, y, () => p.poly([[120, y], [780, y], [780, y + 34], [120, y + 34]], VERD_L, 5)); }
  if (u > 0.78) { const pop = clamp01((u - 0.78) / 0.06); popIn(p, pop, 830, 720, () => { p.line([[810, 616], [840, 616], [840, 820], [810, 820]], "#2a6aa0", 12); }); sparkle(p, 300 + 200 * Math.sin(t), 600, 50 * pop); sparkle(p, 620, 590, 40 * pop); }
};
/** line 14: a shiny penny goes dull, then green-spotted; then it shrinks beside a towering statue of the same stuff
 *  (u: dull .34, spots .55, giant .83) */
export const fxAgeCard = (p: Pen, u: number, t: number) => {
  card(p, "#f0ebe0");
  const dull = clamp01((u - 0.28) / 0.1), spots = clamp01((u - 0.52) / 0.2), big = clamp01((u - 0.8) / 0.12);
  const col = dull < 0.5 ? COP : COP_B;
  const r = 230 * (1 - 0.72 * big), x = 450 - 250 * big, y = 600 + 560 * big;
  coinFace(p, x, y, r, col, spots, 5);
  if (big > 0) popIn(p, big, 560, 1180, () => statueIcon(p, 560, 1240, 1.75, spots > 0.5 ? VERD : col));
  void t;
};
/** line 22: the green crust as armour: a shield pops; wind arrows and raindrops bounce off the crust; the copper below
 *  keeps shining (u: shield .04, seal .24, copper glint .35, wind .6, rain .72) */
export const fxArmourCard = (p: Pen, u: number, t: number) => {
  card(p, "#e6eef2");
  const seal = clamp01((u - 0.22) / 0.08);
  slab(p, 110, 790, 900, 240, COP, 60 + 14 * seal, VERD);
  if (seal > 0) p.poly([[110, 840 - 14 * seal], [790, 840 - 14 * seal], [790, 900], [110, 900]], null, 6 + 10 * seal);
  if (u > 0.34) { const k = clamp01((u - 0.34) / 0.08); sparkle(p, 260, 1010, 46 * k); sparkle(p, 560, 1050, 36 * k); sparkle(p, 700, 990, 30 * k); }
  const sh = clamp01((u - 0.03) / 0.07);
  popIn(p, sh, 450, 380, () => {
    p.poly([[300, 230], [450, 190], [600, 230], [590, 420], [450, 560], [310, 420]], VERD, 10);
    p.poly([[350, 260], [450, 232], [550, 260], [542, 410], [450, 505], [358, 410]], VERD_L, 0);
  });
  if (u > 0.58) for (let i = 0; i < 3; i++) { const ph = ((t * 0.8 + i * 0.33) % 1), x = 140 + ph * 500, y = 700 + i * 40; if (ph < 0.6) arrow(p, x, y, x + 140, y + 60 * ph, 24, "rgba(127,196,236,0.95)", 5); else arrow(p, x + 140, y + 60, x + 260, y - 80 * (ph - 0.6), 24, "rgba(127,196,236,0.7)", 5); }
  if (u > 0.7) for (let i = 0; i < 9; i++) { const ph = ((t * 1.1 + i * 0.11) % 1), x = 170 + i * 70; if (ph < 0.75) drop(p, x, 560 + ph * 260, 0.85); else { const b = (ph - 0.75) / 0.25; p.ell(x - 30 * b, 820 - 50 * Math.sin(Math.PI * b), 10, 8, RAIN, 3); p.ell(x + 30 * b, 820 - 50 * Math.sin(Math.PI * b), 10, 8, RAIN, 3); } }
};
/** small world icons (400 x 400, popping in) */
export const fxCoin = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => coinFace(p, 200, 200, 150, COP, 0));
export const fxMoney = (p: Pen, pop: number) => popIn(p, pop, 200, 220, () => {
  p.poly([[110, 150], [290, 150], [340, 300], [310, 360], [90, 360], [60, 300]], "#c8b07a", 8);
  p.poly([[150, 150], [250, 150], [280, 90], [120, 90]], "#c8b07a", 7);
  p.line([[140, 152], [260, 152]], "#7a5a34", 12);
  for (const [x, y] of [[160, 300], [200, 280], [240, 300], [180, 250], [222, 250]]) { p.ell(x, y, 34, 34, "#e8b440", 6); p.ell(x, y, 20, 20, null, 3); }
});
export const fxBrush = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[110, 230], [260, 230], [250, 360], [120, 360]], "#c9ccd6", 7); p.ell(185, 232, 75, 18, "#6a4a32", 6);
  p.line([[230, 210], [330, 60]], "#a8743e", 20); p.poly([[200, 200], [250, 230], [270, 200], [224, 170]], "#6a4a32", 5);
});
/** the furious newspaper: a sheet with a bucket and brush crossed out in red (no words) */
export const fxPaper = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[70, 50], [330, 40], [345, 360], [60, 365]], "#f3ecd8", 8);
  p.line([[100, 90], [300, 84]], "#3a3440", 22, false);
  for (let k = 0; k < 6; k++) p.line([[100, 300 + k * 0], [100, 300]], "#8a8478", 1, false);
  p.poly([[140, 170], [230, 170], [222, 270], [148, 270]], "#c9ccd6", 6); p.line([[220, 160], [290, 110]], "#a8743e", 12);
  p.line([[110, 140], [290, 300]], RED, 18); p.line([[290, 140], [110, 300]], RED, 18);
  for (let k = 0; k < 3; k++) p.line([[100, 320 + k * 0], [300, 318 + k * 0]], "#8a8478", 1, false);
});
export const fxRaincoat = (p: Pen, pop: number, t: number) => popIn(p, pop, 200, 220, () => {
  p.poly([[110, 150], [290, 150], [345, 365], [55, 365]], VERD, 8); // the long coat
  p.poly([[60, 170], [110, 150], [100, 300], [55, 290]], VERD_D, 6); p.poly([[340, 170], [290, 150], [300, 300], [345, 290]], VERD_D, 6); // sleeves
  p.poly([[125, 160], [130, 90], [165, 55], [235, 55], [270, 90], [275, 160], [235, 135], [165, 135]], VERD, 8); // the hood
  p.poly([[160, 130], [168, 95], [232, 95], [240, 130]], VERD_D, 0);
  p.line([[200, 150], [200, 350]], VERD_D, 6, false);
  for (const y of [190, 250, 310]) p.ell(215, y, 8, 8, "#f4f1ea", 3);
  for (let i = 0; i < 5; i++) { const ph = (t * 1.2 + i * 0.2) % 1; drop(p, 60 + i * 70, 20 + ph * 70, 0.7); }
});
/** rain streaks in front of the lens (600 x 600, soft), t = time */
export const fxRain = (p: Pen, t: number, k = 1) => {
  const g = p.g;
  for (let i = 0; i < 90; i++) {
    const x = (hsh(i, 21) * 680 + t * 90) % 640 - 20, y = (hsh(i, 22) * 600 + t * 1500 * (0.8 + 0.4 * hsh(i, 23))) % 640 - 40, L = 22 + 26 * hsh(i, 26);
    g.strokeStyle = `rgba(225,238,250,${(0.25 + 0.35 * hsh(i, 24)) * k})`; g.lineWidth = 1.2 + 1.3 * hsh(i, 25);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - L * 0.2, y + L); g.stroke();
  }
};
/** sea spray / salt mist puffs (soft) */
export const fxSpray = (p: Pen, u: number) => fxPuff(p, u, "236,244,250");
/** a splash of spilled paint (800 x 800 canvas, t 0..1): a crown of white paint and flying blobs */
export const fxPaintSplash = (p: Pen, t: number) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  if (rise > 0.02) {
    const pts: [number, number][] = [];
    for (let i = 0; i < 19; i++) { const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7)); pts.push([c - 330 + (660 * i) / 18, size - 120 - h]); }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], "#f6f3ea", 10);
    p.ell(c, size - 100, 360, 46, "#dcd6c8", 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = ((200 + i * 18) * Math.PI) / 180, d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, "#f6f3ea", 7);
  }
};
/** a firework burst (500 x 500, u 0..1): coloured streaks flying out from the centre, sparks at their tips, fading */
export const fxFirework = (p: Pen, u: number, col: string) => {
  const g = p.g, r = 40 + 190 * (1 - (1 - u) ** 2), a = Math.max(0, 1 - u * u);
  g.globalAlpha = a;
  for (let k = 0; k < 16; k++) {
    const t = (k / 16) * Math.PI * 2, x = 250 + r * Math.cos(t), y = 250 + r * Math.sin(t) + 30 * u * u;
    g.strokeStyle = col; g.lineWidth = 10; g.lineCap = "round";
    g.beginPath(); g.moveTo(250 + r * 0.55 * Math.cos(t), 250 + r * 0.55 * Math.sin(t) + 20 * u * u); g.lineTo(x, y); g.stroke();
    g.fillStyle = "#fffbe8"; g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
};

// ---------------- Apollo 13 cards (icons only) ----------------
const LM_GOLD = "#e8b440", LM_GREY = "#9aa0a8", CO2 = "#8a8478", LIOH = "#f2f0ea", SP_Y = "#f2d24a";
/** our little lunar lander: a grey cab on a gold octagonal base, four splayed legs */
export const landerIcon = (p: Pen, x: number, y: number, k: number) => {
  for (const s of [-1, 1]) { p.line([[x + s * 70 * k, y - 60 * k], [x + s * 150 * k, y + 60 * k]], "#d8b440", 12 * k); p.ell(x + s * 155 * k, y + 64 * k, 30 * k, 10 * k, "#d8d8d0", 5 * k); }
  p.poly([[x - 120 * k, y - 120 * k], [x + 120 * k, y - 120 * k], [x + 140 * k, y - 70 * k], [x + 120 * k, y - 20 * k], [x - 120 * k, y - 20 * k], [x - 140 * k, y - 70 * k]], LM_GOLD, 7 * k);
  p.poly([[x - 90 * k, y - 250 * k], [x + 60 * k, y - 260 * k], [x + 100 * k, y - 180 * k], [x + 90 * k, y - 120 * k], [x - 100 * k, y - 120 * k], [x - 110 * k, y - 190 * k]], LM_GREY, 7 * k);
  p.poly([[x - 60 * k, y - 210 * k], [x - 20 * k, y - 210 * k], [x - 40 * k, y - 170 * k]], "#1a2030", 4 * k);
  p.poly([[x + 10 * k, y - 210 * k], [x + 50 * k, y - 210 * k], [x + 30 * k, y - 170 * k]], "#1a2030", 4 * k);
};
/** a CO2 molecule: grey carbon between two red oxygens */
const co2 = (p: Pen, x: number, y: number, k = 1) => { p.ell(x - 34 * k, y, 22 * k, 22 * k, "#e2453c", 5 * k); p.ell(x + 34 * k, y, 22 * k, 22 * k, "#e2453c", 5 * k); p.ell(x, y, 26 * k, 26 * k, CO2, 5 * k); };
/** a round filter canister seen from the front, its fill 0..1 shown as grey creeping in from the edge */
const canister = (p: Pen, x: number, y: number, r: number, fill: number) => {
  p.ell(x, y, r, r, "#c8ccd2", 9);
  p.ell(x, y, r * 0.82, r * 0.82, LIOH, 5);
  if (fill > 0.01) p.ell(x, y, r * 0.82 * Math.sqrt(fill), r * 0.82 * Math.sqrt(fill), "#9a9688", 0);
  for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; p.ell(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.07, r * 0.07, "rgba(0,0,0,0.12)", 0); }
};
/** line 5: the lander was built for two people for two days (u: lander .05, two people .3, two days .65; problem cross at start) */
export const fxCrewCard = (p: Pen, u: number, t: number) => {
  card(p, "#e8eef6");
  popIn(p, clamp01(u / 0.12), 450, 480, () => landerIcon(p, 450, 500, 1.3));
  const a = clamp01((u - 0.28) / 0.1), b = clamp01((u - 0.62) / 0.1);
  popIn(p, a, 450, 1000, () => { manIcon(p, 330, 1180, 1.0, "#f4f1ea"); manIcon(p, 570, 1180, 1.0, "#f4f1ea"); });
  popIn(p, b, 450, 850, () => {
    for (let d = 0; d < 2; d++) {
      const x = 360 + d * 180, y = 760;
      p.poly([[x - 60, y], [x + 60, y], [x + 60, y + 130], [x - 60, y + 130]], "#f6eedb", 6);
      p.poly([[x - 60, y], [x + 60, y], [x + 60, y + 34], [x - 60, y + 34]], RED, 6);
      p.ell(x, y + 82, 26, 26, "#f0b428", 4);
    }
  });
  void t;
};
/** line 7: every breath puffs CO2; the filter soaks it up like a sponge soaks a spill (u: puffs 0, soak .45, sponge .7) */
export const fxSoakCard = (p: Pen, u: number, t: number) => {
  card(p, "#e8eef6");
  // a head breathing out molecules, drifting right into the canister
  p.ell(200, 380, 110, 115, "#f6dcc0", 8); p.ell(230, 360, 10, 14, INK, 0); p.ell(300, 410, 18, 12, "#c8573a", 4);
  canister(p, 650, 400, 170, clamp01((u - 0.4) / 0.4) * 0.6);
  for (let i = 0; i < 6; i++) {
    const ph = ((t * 0.6 + i / 6) % 1), x = 330 + ph * 330, y = 400 + Math.sin(ph * 7 + i) * 50;
    if (u < 0.4 || ph < 0.8) co2(p, x, y, 0.7 * (ph < 0.85 ? 1 : (1 - ph) / 0.15));
  }
  // the sponge on the spill
  const s = clamp01((u - 0.65) / 0.1);
  if (s > 0.01) {
    p.ell(450, 1080, 330 * (1 - 0.5 * clamp01((u - 0.75) / 0.25)), 70 * (1 - 0.5 * clamp01((u - 0.75) / 0.25)), "rgba(79,147,191,0.85)", 6);
    popIn(p, s, 450, 1000, () => { p.poly([[310, 930], [590, 930], [600, 1040], [300, 1040]], SP_Y, 8); for (let k = 0; k < 9; k++) p.ell(340 + (k % 5) * 60, 960 + Math.floor(k / 5) * 45, 12, 9, "#c8a830", 0); });
  }
};
/** line 8: a full sponge stops soaking; the cabin's air fills with CO2 and a gauge climbs into the red (u 0..1) */
export const fxFullCard = (p: Pen, u: number, t: number) => {
  card(p, "#f2e6e0");
  canister(p, 450, 400, 200, 1);
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + t * 0.4, r = 260 + 30 * Math.sin(t + i); co2(p, 450 + Math.cos(a) * r, 400 + Math.sin(a) * r * 0.8, 0.6); }
  // the gauge: an arc green to red, the needle swinging up
  const cx = 450, cy = 1100, R = 230;
  p.arc(cx, cy, R, R, 180, 260, 40, GREEN); p.arc(cx, cy, R, R, 260, 310, 40, "#f0c040"); p.arc(cx, cy, R, R, 310, 360, 40, RED);
  const a = Math.PI + Math.PI * (0.15 + 0.8 * clamp01(u * 1.3)) + 0.03 * Math.sin(t * 20);
  p.line([[cx, cy], [cx + Math.cos(a) * (R - 30), cy + Math.sin(a) * (R - 30)]], INK, 16);
  p.ell(cx, cy, 30, 30, INK, 0);
  if (u > 0.7) fxBangAt(p, 760, 820, clamp01((u - 0.7) / 0.08));
};
const fxBangAt = (p: Pen, x: number, y: number, pop: number) => popIn(p, pop, x, y, () => {
  p.ell(x, y, 80, 80, "#fff3b0", 8); p.poly([[x - 14, y - 50], [x + 14, y - 50], [x + 8, y + 20], [x - 8, y + 20]], RED, 5); p.ell(x, y + 44, 13, 13, RED, 5);
});
/** line 11: a square peg pushed at a round hole, it won't go; a red cross (u: push .1-.5, cross .6) */
export const fxPegCard = (p: Pen, u: number, t: number) => {
  card(p, "#e8eef6");
  p.poly([[150, 820], [750, 820], [750, 1100], [150, 1100]], "#b4ae9e", 8);
  p.ell(450, 820, 150, 44, "#24262c", 6);
  const push = clamp01((u - 0.1) / 0.4), y = 360 + push * 300 - (push >= 1 ? 12 * Math.abs(Math.sin(t * 9)) : 0);
  p.poly([[300, y], [600, y], [600, y + 300 * 0.55], [300, y + 300 * 0.55]], "#c8ccd2", 9);
  p.poly([[330, y + 25], [570, y + 25], [570, y + 140], [330, y + 140]], "#5a5e66", 4);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) p.ell(350 + c * 30, y + 45 + r * 28, 8, 8, "#9aa0a8", 0);
  if (u > 0.72) cross(p, 450, 560, 1.0 * clamp01((u - 0.72) / 0.08));
};
/** the ending icons over the drifting lander: two people becomes three, two days becomes four (u 0..1) */
export const fxCountCard = (p: Pen, u: number, t: number) => {
  const n = u < 0.5 ? 2 : 3, d = u < 0.62 ? 2 : 4;
  const pp = u < 0.5 ? 1 : 1 + 0.25 * Math.max(0, 1 - (u - 0.5) / 0.06);
  popIn(p, pp, 450, 260, () => { for (let i = 0; i < n; i++) manIcon(p, 450 + (i - (n - 1) / 2) * 150, 330, 0.7, "#f4f1ea"); });
  const dp = u < 0.62 ? 1 : 1 + 0.25 * Math.max(0, 1 - (u - 0.62) / 0.06);
  popIn(p, dp, 450, 560, () => {
    for (let i = 0; i < d; i++) {
      const x = 450 + (i - (d - 1) / 2) * 140, y = 480;
      p.poly([[x - 55, y], [x + 55, y], [x + 55, y + 120], [x - 55, y + 120]], "#f6eedb", 6);
      p.poly([[x - 55, y], [x + 55, y], [x + 55, y + 30], [x - 55, y + 30]], RED, 6);
      p.ell(x, y + 76, 24, 24, "#f0b428", 4);
    }
  });
  void t;
};
/** the lifeboat thought icon: a ring buoy */
export const fxBuoy = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.ell(200, 200, 150, 150, "#f4f1ea", 10); p.ell(200, 200, 70, 70, "#14161c", 8);
  for (let k = 0; k < 4; k++) p.arc(200, 200, 110, 110, k * 90 + 20, k * 90 + 70, 80, RED);
});
/** a puff of breath with a CO2 molecule in it (300 x 300, u age 0..1) */
export const fxBreath = (p: Pen, u: number) => { fxPuff(p, u, "220,224,230"); if (u < 0.8) co2(p, 150, 150 - u * 40, 0.8 * (1 - u * 0.5)); };
/** a roll of grey duct tape (400 x 400) */
export const fxTape = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[200, 300], [360, 300], [360, 350], [200, 350]], "#9a9ea6", 6);
  p.ell(200, 200, 140, 140, "#9a9ea6", 9); p.ell(200, 200, 70, 70, "#d8c8a8", 7); p.ell(200, 200, 50, 50, PAPER, 0);
  p.arc(200, 200, 105, 105, 200, 260, 10, "rgba(255,255,255,0.5)");
});
/** the flight plan's cardboard cover (400 x 400) */
export const fxCover = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[70, 60], [330, 70], [320, 340], [60, 330]], "#4a6fa8", 9);
  p.ell(195, 190, 60, 60, "#f4f1ea", 0); p.ell(215, 175, 50, 50, "#4a6fa8", 0);
  p.poly([[90, 82], [310, 90], [302, 318], [82, 310]], null, 4);
});
/** a clear plastic bag (400 x 400) */
export const fxBagIcon = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[90, 110], [310, 110], [330, 330], [70, 330]], "rgba(225,238,246,0.9)", 8);
  p.poly([[90, 110], [140, 70], [260, 70], [310, 110]], "rgba(225,238,246,0.9)", 6);
  p.line([[120, 150], [130, 290]], "rgba(255,255,255,0.9)", 14, false);
});
/** a row of the main ship's square canisters (600 x 300) */
export const fxSquares = (p: Pen, pop: number) => popIn(p, pop, 300, 150, () => {
  for (let k = 0; k < 3; k++) { const x = 110 + k * 190, y = 150; p.poly([[x - 75, y - 75], [x + 75, y - 75], [x + 75, y + 75], [x - 75, y + 75]], "#c8ccd2", 8); p.poly([[x - 50, y - 50], [x + 50, y - 50], [x + 50, y + 50], [x - 50, y + 50]], "#5a5e66", 4); }
});

// ---------------- "The Day the Army Switched Off Niagara Falls" ----------------
const ROCK = "#a49a88", ROCK_D = "#7c7466", FALL = "#cfe8f4", RIVER = "#4f9cb4", SKY_C = "#cfe6f2";
const rotQ = (pts: P2[], a: number, cx: number, cy: number): P2[] => pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const boulderAt = (p: Pen, x: number, y: number, r: number, seed: number, col = ROCK) => {
  const pts: P2[] = [];
  for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU, rr = r * (0.8 + 0.35 * hsh(seed, k)); pts.push([x + rr * Math.cos(a), y + rr * 0.78 * Math.sin(a)]); }
  p.poly(pts, col, 5);
};
const fallLines = (p: Pen, x0: number, x1: number, y0: number, y1: number, t: number) => {
  p.poly([[x0, y0], [x1, y0], [x1 + 30, y1], [x0 + 30, y1]], FALL, 6);
  for (let i = 0; i < 9; i++) { const x = x0 + 20 + (i / 9) * (x1 - x0 - 30), ph = (t * 1.3 + i * 0.37) % 1, ya = y0 + 20 + ph * (y1 - y0 - 80); p.line([[x, ya], [x + 6, ya + 70]], "#ffffff", 10, false); }
};
/** line 7: a waterfall's full drop with a measuring arrow; a pile of boulders rises at its foot and swallows half of it
 *  (u: pile .12-.55, the lost half flashes red .6) */
export const fxHalfCard = (p: Pen, u: number, t: number) => {
  card(p, SKY_C);
  const pile = ease((u - 0.12) / 0.43), lost = clamp01((u - 0.58) / 0.08);
  p.poly([[60, 1180], [840, 1180], [840, 1340], [60, 1340]], RIVER, 6);
  p.poly([[60, 300], [520, 300], [520, 1180], [60, 1180]], ROCK, 8);
  for (let y = 360; y < 1180; y += 90) p.stroke([[60, y], [520, y]], 4, ROCK_D);
  p.poly([[60, 240], [840, 240], [840, 300], [60, 300]], RIVER, 6);
  const foot = 1180 - 430 * pile;
  fallLines(p, 520, 640, 300, foot, t);
  for (let i = 0; i < Math.round(pile * 22); i++) boulderAt(p, 470 + 330 * hsh(i, 3), 1170 - (430 * pile) * hsh(i, 4) * (1 - 0.5 * hsh(i, 3)), 40 + 30 * hsh(i, 5), i);
  if (pile > 0) p.poly([[430, 1180], [560, foot], [820, 1180]], null, 0);
  // the measuring arrows: full drop, then only the top half left
  const ax = 760;
  p.stroke([[ax, 310], [ax, foot - 10]], 12, "#2a6aa0"); p.poly([[ax - 26, 340], [ax, 300], [ax + 26, 340]], "#2a6aa0", 4); p.poly([[ax - 26, foot - 40], [ax, foot], [ax + 26, foot - 40]], "#2a6aa0", 4);
  if (lost > 0) popIn(p, lost, ax, (foot + 1180) / 2, () => { p.line([[ax - 40, foot + 20], [ax + 40, foot + 20]], RED, 14); p.line([[ax - 40, 1170], [ax + 40, 1170]], RED, 14); p.stroke([[ax, foot + 30], [ax, 1160]], 10, RED); });
};
/** line 13: a stream running down a beach; a sand wall pops up across it; the water below drains and the flow turns
 *  around the wall's end (u: wall .1-.25, drain .4-.65, turn .5) */
export const fxSandCard = (p: Pen, u: number, t: number) => {
  card(p, "#f4e6c4");
  const wall = clamp01((u - 0.1) / 0.15), drain = clamp01((u - 0.4) / 0.25), turn = clamp01((u - 0.5) / 0.12);
  p.poly([[60, 60], [840, 56], [844, 300], [56, 300]], RIVER, 6); // the sea at the top
  // the stream from the sea down the sand (left), and a side branch (right) that takes the water when the wall is up
  const sx = 330;
  p.poly([[sx - 90, 300], [sx + 90, 300], [sx + 90, 1300], [sx - 90, 1300]], drain < 1 ? RIVER : SAND, 6);
  if (drain > 0) p.poly([[sx - 88, 640], [sx + 88, 640], [sx + 88, 640 + 660 * drain], [sx - 88, 640 + 660 * drain]], SAND, 0);
  if (turn > 0) { p.poly([[sx + 90, 420], [sx + 90, 560], [700, 560], [700, 1300], [560, 1300], [560, 420 + 140]], RIVER, 6); }
  for (let i = 0; i < 6; i++) { const ph = (t * 0.8 + i / 6) % 1, y = 320 + ph * 960; if (drain < 0.5 || y < 600) p.line([[sx - 20, y], [sx + 10, y + 50]], "#ffffff", 9, false); }
  if (turn > 0) arrow(p, sx + 40, 480, 600, 480, 50 * turn, "#ffffff", 5), arrow(p, 630, 560, 630, 900, 50 * turn, "#ffffff", 5);
  if (wall > 0) popIn(p, wall, sx, 600, () => { p.poly([[sx - 140, 570], [sx + 120, 570], [sx + 110, 640], [sx - 130, 640]], "#d9b678", 9); for (let k = 0; k < 5; k++) p.dot(sx - 100 + k * 50, 600 + 10 * hsh(k, 2), 8, "#b8945a"); });
};
/** line 18: a report with two pictures: a bulldozer clearing the pile, and the pile left alone; the first gets a red
 *  cross and the second a green check (u: pictures .05, cross .55, check .72) */
export const fxReportCard = (p: Pen, u: number, t: number) => {
  card(p, "#f6f2e6");
  p.poly([[300, 70], [600, 70], [600, 140], [300, 140]], "#8a6a3a", 8);
  for (let k = 0; k < 4; k++) p.stroke([[150, 200 + k * 50], [750 - (k % 2) * 140, 200 + k * 50]], 10, "#b8b0a0");
  const a = clamp01((u - 0.04) / 0.1), x = clamp01((u - 0.55) / 0.07), c = clamp01((u - 0.72) / 0.07);
  popIn(p, a, 450, 600, () => {
    p.poly([[120, 420], [780, 420], [780, 780], [120, 780]], "#e8f0f4", 6);
    for (let i = 0; i < 9; i++) boulderAt(p, 520 + 220 * hsh(i, 8), 740 - 120 * hsh(i, 9) * (1 - Math.abs(hsh(i, 8) - 0.5)), 34, i + 40);
    const bx = 260 + 60 * Math.sin(t * 2) * 0.3;
    p.poly([[bx - 110, 640], [bx + 60, 640], [bx + 60, 720], [bx - 110, 720]], "#f2b632", 7);
    p.poly([[bx - 70, 570], [bx + 10, 570], [bx + 10, 640], [bx - 70, 640]], "#f2b632", 7);
    p.poly([[bx + 70, 600], [bx + 120, 590], [bx + 130, 740], [bx + 70, 740]], "#9aa0aa", 7);
    p.ell(bx - 70, 740, 34, 34, "#2a2a30", 5); p.ell(bx + 20, 740, 34, 34, "#2a2a30", 5);
    p.poly([[120, 860], [780, 860], [780, 1220], [120, 1220]], "#e8f0f4", 6);
    for (let i = 0; i < 12; i++) boulderAt(p, 280 + 340 * hsh(i, 18), 1180 - 160 * hsh(i, 19) * (1 - Math.abs(hsh(i, 18) - 0.5) * 1.4), 36, i + 60);
  });
  if (x > 0) popIn(p, x, 450, 600, () => cross(p, 450, 600, 1.6));
  if (c > 0) fxCheckAt(p, 450, 1040, c);
};
/** line 21: books leaning on a shelf, held up by the row in front; the front row is taken away and the rest tip over
 *  (u: row lifts .45-.72, tip .78-.95) */
export const fxBooksCard = (p: Pen, u: number, t: number) => {
  card(p, "#efe6d6");
  const lift = ease((u - 0.45) / 0.27), tip = ease((u - 0.78) / 0.17);
  p.poly([[90, 1000], [810, 1000], [810, 1050], [90, 1050]], "#a8743e", 8);
  p.poly([[110, 1050], [150, 1050], [150, 1250], [110, 1250]], "#8a5a30", 6); p.poly([[750, 1050], [790, 1050], [790, 1250], [750, 1250]], "#8a5a30", 6);
  const cols = ["#c0453f", "#2f6fb5", "#e8b04a", "#4a9a5a", "#7b5ac9", "#e8792e"];
  // the leaning books, hinged at their bottom-right corner; lean grows as they tip
  const lean = -0.32 - 1.0 * tip;
  for (let i = 0; i < 6; i++) {
    const x = 400 + i * 62, w = 54, h = 300 + 30 * hsh(i, 2);
    p.poly(rotQ([[x, 1000], [x + w, 1000], [x + w, 1000 - h], [x, 1000 - h]], lean * (1 - i * 0.05), x + w, 1000), cols[i], 7);
  }
  // the front row propping them up, lifted off the shelf and away
  if (lift < 1) for (let i = 0; i < 3; i++) {
    const x = 170 + i * 66, y = -700 * lift;
    p.poly([[x, 1000 + y], [x + 58, 1000 + y], [x + 58, 1000 - 260 + y], [x, 1000 - 260 + y]], cols[(i + 3) % 6], 7);
  }
  if (lift > 0.05 && lift < 1) arrow(p, 260, 640 - 700 * lift, 260, 460 - 700 * lift, 50, "#4aa04a", 5);
  if (tip > 0.6) { const k = (tip - 0.6) / 0.4; sparkle(p, 220, 960, 50 * k, "#ffe08a"); sparkle(p, 300, 990, 34 * k, "#ffe08a"); }
  void t;
};
/** a red question mark */
export const fxQ = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => qmark(p, 200, 120, 1.15));
/** a stack of gold coins (a fortune) */
export const fxCoins = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  for (let k = 0; k < 5; k++) coinEdge(p, 160, 300 - k * 34, 180, 34, "#e8b440");
  for (let k = 0; k < 3; k++) coinEdge(p, 270, 300 - k * 34, 150, 34, "#e8b440");
  coinFace(p, 250, 140, 70, "#e8b440", 0, 3);
});
/** a fat green up arrow (holding up) */
export const fxUp = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => arrow(p, 200, 360, 200, 40, 110, "#4aa04a", 9));

// ---------------- the Walkie-Talkie cards (900 x 1400, no words or numerals) ----------------
const WGLASS = "#9cc0dc", GLASS_D = "#6f97bc", ROAD_C = "#6a6c74", JAG = "#2c5a44";
/** a little saloon car in side view, its nose to the right */
const carIcon = (p: Pen, x: number, y: number, k: number, col = JAG, droop = 0) => {
  p.poly([[x - 150 * k, y - 20 * k], [x + 150 * k, y - 20 * k], [x + 160 * k, y - 70 * k], [x + 60 * k, y - 80 * k], [x + 20 * k, y - 125 * k], [x - 90 * k, y - 125 * k], [x - 130 * k, y - 80 * k], [x - 160 * k, y - 70 * k]], col, 7 * k);
  p.poly([[x + 10 * k, y - 85 * k], [x - 5 * k, y - 115 * k], [x - 80 * k, y - 115 * k], [x - 110 * k, y - 85 * k]], "#bcd4e6", 5 * k);
  for (const dx of [-95, 95]) { p.ell(x + dx * k, y - 15 * k, 34 * k, 34 * k, "#2a2a30", 6 * k); p.ell(x + dx * k, y - 15 * k, 14 * k, 14 * k, "#d8dce0", 4 * k); }
  // the wing mirror, drooping as it melts
  p.poly([[x + 30 * k, y - 90 * k], [x + 55 * k, y - 92 * k + droop * 30 * k], [x + 52 * k, y - 70 * k + droop * 50 * k], [x + 32 * k, y - 72 * k + droop * 30 * k]], col, 5 * k);
};
/** a heat shimmer: wavy lines rising from (x, y) */
const shimmer = (p: Pen, x: number, y: number, k: number, t: number, n = 3) => {
  for (let i = 0; i < n; i++) {
    const pts: [number, number][] = [];
    for (let s = 0; s <= 8; s++) pts.push([x + (i - (n - 1) / 2) * 40 * k + 12 * k * Math.sin(s * 1.3 + t * 6 + i), y - s * 16 * k]);
    p.line(pts, "#ff8a3a", 9 * k, false);
  }
};
/** 12: hot enough: a thermometer climbing into the red beside an egg frying on the pavement */
export const fxHotCard = (p: Pen, u: number, t: number) => {
  card(p, "#fff3e2");
  const lvl = ease(u / 0.55);
  p.poly([[60, 1080], [840, 1080], [840, 1340], [60, 1340]], "#c8c2b6", 6);
  // the thermometer
  p.poly([[290, 230], [370, 230], [370, 960], [290, 960]], "#ffffff", 8);
  p.ell(330, 1000, 80, 80, "#e2453c", 8);
  const top = 960 - 700 * lvl;
  p.poly([[308, top], [352, top], [352, 980], [308, 980]], "#e2453c", 0);
  for (let y = 300; y < 950; y += 70) p.stroke([[370, y], [400, y]], 6);
  p.poly([[290, 230], [370, 230], [370, 400], [290, 400]], null, 0);
  if (u > 0.5) sunIcon(p, 650, 300, 0.6, t);
  // the egg on the pavement, frying
  const fry = clamp01((u - 0.35) / 0.3);
  p.ell(640, 1150, 150, 70, "#ffffff", 7); p.ell(640, 1140, 50, 40, "#ffc23a", 5);
  if (fry > 0) shimmer(p, 640, 1060, 1, t, 3);
  if (u > 0.6) sparkle(p, 760, 1080, 30, "#fff3b0");
};
/** 15: a flat window: the sun's rays bounce back as a wide, gentle sheet */
export const fxFlatCard = (p: Pen, u: number, t: number) => {
  card(p, "#eaf1f8");
  sunIcon(p, 700, 220, 0.5, t);
  p.poly([[140, 300], [210, 300], [210, 1200], [140, 1200]], WGLASS, 8);
  for (let y = 360; y < 1200; y += 120) p.stroke([[140, y], [210, y]], 5);
  const k = clamp01(u * 1.8), b = clamp01((u - 0.4) * 2.2);
  for (let i = 0; i < 5; i++) {
    const y = 420 + i * 170, x0 = 820;
    arrow(p, x0, y - 120, x0 - (x0 - 220) * k, y - 120 + 120 * k, 14, "#ffc23a", 4);
    if (b > 0) arrow(p, 220, y, 220 + 560 * b, y + 40 + i * 30 * b, 12, "#ffe08a", 4);
  }
  if (u > 0.75) p.line([[560, 1260], [620, 1310], [740, 1190]], "#4aa04a", 26);
};
/** 16: a curved wall: every ray bounces toward one point, where a tiny car starts to smoke */
export const fxConcaveCard = (p: Pen, u: number, t: number) => {
  card(p, "#eaf1f8");
  sunIcon(p, 720, 200, 0.5, t);
  const cx = -380, cy = 760, R = 640;
  // the mirror: an arc of glass panes
  for (let i = 0; i < 9; i++) {
    const a0 = -0.62 + i * 0.138, a1 = a0 + 0.13;
    const P = (a: number, r: number): [number, number] => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    p.poly([P(a0, R), P(a1, R), P(a1, R + 60), P(a0, R + 60)], i % 2 ? WGLASS : GLASS_D, 6);
  }
  const fx_ = 430, fy = 1040, k = clamp01(u * 1.7), b = clamp01((u - 0.35) * 2.2);
  for (let i = 0; i < 7; i++) {
    const a = -0.55 + i * 0.17, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
    arrow(p, 860, y - 40, 860 - (860 - x) * k, y - 40 + 40 * k, 12, "#ffc23a", 4);
    if (b > 0) arrow(p, x, y, x + (fx_ - x) * b, y + (fy - y) * b, 11, "#ffe08a", 4);
  }
  carIcon(p, fx_ + 60, fy + 120, 0.7, JAG, clamp01((u - 0.7) * 4));
  if (u > 0.68) { p.ell(fx_, fy, 60, 60, "rgba(255,240,170,0.9)", 0); sparkle(p, fx_, fy, 70, "#fff3b0"); shimmer(p, fx_ + 60, fy + 20, 0.8, t, 3); }
};
/** 18: a magnifying glass burns a leaf; then the glass grows into a curved tower and the leaf into a car */
export const fxLensCard = (p: Pen, u: number, t: number) => {
  card(p, "#f2f4e8");
  sunIcon(p, 450, 170, 0.45, t);
  const m = ease((u - 0.5) / 0.2);
  p.poly([[60, 1150], [840, 1150], [840, 1340], [60, 1340]], m > 0.5 ? ROAD_C : "#8ab04a", 6);
  if (m < 0.5) {
    // the lens and the leaf
    const a = 1 - m * 2;
    p.line([[560, 640], [700, 420]], "#8a5a35", 36);
    p.ell(450, 680, 170 * a + 1, 60 * a + 1, "#cfe6f4", 9);
    for (let i = 0; i < 5; i++) { const x = 330 + i * 60; p.line([[x, 330], [x, 650]], "#ffc23a", 10, false); p.line([[x, 710], [450, 1100]], "#ffe08a", 8, false); }
    p.poly([[380, 1110], [450, 1060], [540, 1100], [460, 1150]], "#4a8a3a", 6);
    if (u > 0.2) { shimmer(p, 450, 1090, 0.9, t, 3); p.ell(450, 1100, 26, 18, "#ffb43a", 0); }
  } else {
    // the curved tower and its focus on a car
    const g = (m - 0.5) * 2;
    p.poly([[270, 1150], [520, 1150], [560, 520 - 120 * g], [230, 520 - 120 * g]], WGLASS, 8);
    for (let y = 600; y < 1150; y += 80) p.stroke([[262, y], [530, y]], 4);
    for (let i = 0; i < 5; i++) { const y = 560 + i * 110; p.line([[540, y], [660, 1080]], "#ffe08a", 9, false); }
    carIcon(p, 680, 1190, 0.6, JAG, g);
    sparkle(p, 660, 1080, 50, "#fff3b0"); shimmer(p, 690, 1080, 0.8, t, 3);
  }
};
/** 20: the bill: a long receipt unrolling, a pound sign stamped on it, a stack of coins and a spanner beside it */
export const fxBillCard = (p: Pen, u: number, t: number) => {
  card(p, "#f6eedb");
  const roll = ease(u / 0.45);
  const y1 = 260 + 760 * roll;
  p.poly([[200, 230], [560, 230], [560, y1], [200, y1]], "#ffffff", 8);
  for (let y = 300; y < y1 - 40; y += 60) p.stroke([[240, y], [240 + 200 + ((y * 37) % 90), y]], 8, "#8a8a96");
  if (u > 0.45) {
    const s = clamp01((u - 0.45) * 6);
    popIn(p, s, 380, 880, () => {
      p.ell(380, 880, 110, 110, "#e8f0e0", 9);
      const g = p.g; g.save(); g.lineWidth = 24; g.strokeStyle = "#2e7a4a"; g.lineCap = "round"; g.beginPath();
      g.moveTo(420, 820); g.bezierCurveTo(400, 780, 330, 790, 340, 850); g.lineTo(350, 950); g.lineTo(420, 950); g.moveTo(320, 890); g.lineTo(400, 890); g.stroke(); g.restore();
    });
  }
  if (u > 0.55) { const c = clamp01((u - 0.55) * 5); for (let k = 0; k < Math.round(6 * c); k++) coinEdge(p, 700, 1200 - k * 34, 160, 34, "#e8b440"); }
  if (u > 0.7) { p.line([[640, 560], [780, 420]], "#9aa2ac", 30); p.ell(790, 410, 40, 40, null, 8); }
  void t;
};
/** a chunky walkie-talkie radio with its aerial (400 x 400) */
export const fxRadio = (p: Pen, pop: number) => popIn(p, pop, 200, 220, () => {
  p.line([[250, 120], [250, 30]], "#2a2a30", 22);
  p.poly([[120, 110], [280, 110], [290, 370], [110, 370]], "#3a3e48", 9);
  p.poly([[145, 140], [255, 140], [255, 220], [145, 220]], "#9cc0dc", 6);
  for (let y = 250; y < 350; y += 26) p.stroke([[150, y], [250, y]], 8, "#1e2026");
  p.ell(160, 110, 18, 18, RED, 5);
});
/** a flame struck out (400 x 400) */
export const fxNoFire = (p: Pen, pop: number) => popIn(p, pop, 200, 200, () => {
  p.poly([[200, 60], [280, 190], [270, 300], [200, 340], [130, 300], [120, 200], [170, 150]], "#ff7a2a", 8);
  p.poly([[200, 170], [240, 250], [200, 310], [160, 250]], "#ffd23a", 5);
  cross(p, 200, 200, 1.0);
});
