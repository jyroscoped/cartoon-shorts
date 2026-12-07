// Effect drawings for "Is It a Boat or a Plane?" (flat ink cards, no words or numerals): thought bubbles (a boat
// floating over the water, a plane, a boat, a yawn), drag swirls behind a hull, air arrows, the red seal with a padlock
// that marks the idea secret, a padlock, and the explainer cards (air escaping an open box; a ring of jets making a
// wall of air; the trapped air pushing up the whole floor; an air hockey puck; a hull dragging vs. a craft gliding;
// a little monoplane over the Channel and, fifty years later, the craft below it).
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
/** drag swirls behind a hull (600 x 300): curling lines trailing to the left, t animates */
export const fxDrag = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const y = 70 + 55 * i, ph = (t * 1.6 + i * 0.27) % 1;
    const pts: P2[] = [];
    for (let k = 0; k <= 30; k++) { const u = k / 30, x = 560 - 480 * u; pts.push([x, y + 26 * Math.sin((u * 2.2 + ph) * TAU) * u]); }
    p.line(pts, "rgba(255,255,255,0.95)", 9);
  }
};
/** air arrows pointing down (300 x 400), u 0..1 grows them */
export const fxAir = (p: Pen, u: number, t: number) => {
  for (let i = 0; i < 3; i++) { const x = 70 + 80 * i, y0 = 40 + 40 * ((t * 2 + i * 0.3) % 1); arrow(p, x, y0, x, y0 + 260 * u, 22, "#bfe3f5", 6); }
};
/** the red seal (500 x 500) slammed down: a red rounded square with a padlock, rotated, popping in */
export const fxSeal = (p: Pen, pop: number) => popIn(p, pop, 250, 250, () => {
  const g = p.g; g.save(); g.translate(250, 250); g.rotate(-0.18); g.translate(-250, -250);
  p.poly([[60, 70], [440, 60], [450, 440], [50, 430]], null, 0);
  p.g.lineWidth = 26; p.g.strokeStyle = RED; p.g.strokeRect(70, 80, 360, 340);
  lock(p, 250, 260, 1.0, RED);
  g.restore();
});
const lock = (p: Pen, x: number, y: number, k: number, col: string) => {
  p.arc(x, y - 40 * k, 60 * k, 70 * k, 180, 360, 22 * k, col);
  p.poly([[x - 90 * k, y - 40 * k], [x + 90 * k, y - 40 * k], [x + 90 * k, y + 100 * k], [x - 90 * k, y + 100 * k]], col, 0);
  p.ell(x, y + 20 * k, 18 * k, 18 * k, "#ffffff", 0);
  p.poly([[x - 8 * k, y + 25 * k], [x + 8 * k, y + 25 * k], [x + 8 * k, y + 70 * k], [x - 8 * k, y + 70 * k]], "#ffffff", 0);
};
/** a brass padlock (300 x 300), popping in */
export const fxLock = (p: Pen, pop: number) => popIn(p, pop, 150, 150, () => {
  p.arc(150, 120, 60, 70, 180, 360, 26, INK); p.arc(150, 120, 60, 70, 180, 360, 16, "#b8b8c0");
  p.poly([[60, 120], [240, 120], [240, 260], [60, 260]], BRASS, 8);
  p.ell(150, 180, 16, 16, INK, 0); p.poly([[143, 185], [157, 185], [160, 225], [140, 225]], INK, 0);
});

// ---------------- the explainer cards (900 x 1400) ----------------
/** a box seen from the side: walls, open bottom, sitting at floor y */
const boxSide = (p: Pen, y: number, ringJets: boolean) => {
  p.poly([[180, y - 260], [720, y - 260], [720, y - 230], [180, y - 230]], "#9aa6b4", 7);
  if (ringJets) { p.poly([[180, y - 230], [240, y - 230], [240, y - 40], [180, y - 40]], "#9aa6b4", 7); p.poly([[660, y - 230], [720, y - 230], [720, y - 40], [660, y - 40]], "#9aa6b4", 7); }
  else { p.poly([[180, y - 230], [205, y - 230], [205, y - 40], [180, y - 40]], "#9aa6b4", 7); p.poly([[695, y - 230], [720, y - 230], [720, y - 40], [695, y - 40]], "#9aa6b4", 7); }
  p.poly([[440, y - 380], [460, y - 380], [460, y - 260], [440, y - 260]], "#5a5a62", 5);
};
const floorLine = (p: Pen, y: number) => { waves(p, 80, 820, y, 8, 120, SEA_C, 14); };
/** line 13: air blown into an open box escapes round the sides */
export const fxBoxCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  const y = 860; floorLine(p, y); boxSide(p, y - 20, false);
  arrow(p, 450, y - 520, 450, y - 290, 30, BLUE, 6);
  if (u > 0.1) for (const s of [-1, 1]) {
    const k = clamp01(u * 1.4 - 0.1), ph = (t * 1.5) % 1;
    arrow(p, 450 + s * 60, y - 120, 450 + s * (60 + 340 * k), y - 70 + 30 * Math.sin(ph * TAU), 24, BLUE, 6);
  }
};
/** line 14: blow through a ring round the edge: two jets down the sides make a wall of air */
export const fxRingCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  const y = 860; floorLine(p, y); boxSide(p, y - 20, true);
  for (const x of [210, 690]) arrow(p, x, y - 520, x, y - 290, 26, BLUE, 6);
  const k = clamp01(u * 1.3);
  for (const x of [210, 690]) for (let i = 0; i < 3; i++) { const yy = y - 230 + ((t * 1.8 + i / 3) % 1) * 190 * k; p.ell(x, yy, 14, 22, "#bfe3f5", 5); }
  if (u > 0.6) { const w = clamp01(u * 2.5 - 1.5); for (const x of [210, 690]) p.poly([[x - 20, y - 40], [x + 20, y - 40], [x + 20, y - 40 + 50 * w], [x - 20, y - 40 + 50 * w]], "rgba(191,227,245,0.9)", 5); }
};
/** line 15: the trapped air pushes up on the whole floor at once */
export const fxTrapCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  const y = 900, lift = 60 * clamp01(u * 1.5);
  floorLine(p, y);
  p.poly([[200, y - 100 - lift], [700, y - 100 - lift], [700, y - 300 - lift], [200, y - 300 - lift]], "#c8573a", 8);
  p.poly([[200, y - 100 - lift], [700, y - 100 - lift], [700, y - 60], [200, y - 60]], "rgba(191,227,245,0.7)", 0);
  for (let i = 0; i < 6; i++) { const x = 250 + 80 * i, bob = 8 * Math.sin((t * 2 + i * 0.2) * TAU); arrow(p, x, y - 30 + bob, x, y - 90 - lift * 0.5 + bob, 20, BLUE, 5); }
};
/** line 16: an air hockey table: the puck glides on air jets, a big hand pushing gently */
export const fxPuckCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  p.poly([[120, 400], [780, 380], [800, 1080], [100, 1100]], "#3f8fd0", 10);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 12; j++) p.ell(170 + 72 * i, 440 + 56 * j, 5, 5, "#2a5a8a", 0);
  const x = 230 + 440 * clamp01(u), y = 760 - 120 * clamp01(u);
  p.ell(x, y + 12, 90, 34, "rgba(255,255,255,0.6)", 0);
  p.ell(x, y, 80, 30, "#d6323a", 8); p.ell(x, y - 12, 80, 30, "#e84a4a", 8);
  for (const dx of [-40, 0, 40]) arrow(p, x + dx, y + 60 + 6 * Math.sin(t * 9 + dx), x + dx, y + 30, 10, "#ffffff", 3);
  if (u > 0.05) arrow(p, x - 170, y - 10, x - 100, y - 10, 22, ORANGE, 6);
};
/** line 17: a boat ploughing water (drag swirls) above, the craft gliding over it below */
export const fxDragCard = (p: Pen, u: number, t: number) => {
  card(p, "#eef3f6");
  waves(p, 80, 820, 470, 10, 110, SEA_C, 16, t * 0.5);
  boatIcon(p, 450, 470, 1.6);
  const g = p.g; g.save(); g.translate(600, 380); g.scale(0.7, 0.7); fxDrag(p, t); g.restore();
  if (u > 0.3) {
    const k = clamp01(u * 1.6 - 0.5);
    waves(p, 80, 820, 1050, 10, 110, SEA_C, 16, t * 0.5);
    const x = 450 - 120 + 240 * k, y = 960 + 6 * Math.sin(t * 5);
    p.ell(x, y, 170, 44, "#eef0ee", 8); p.poly([[x - 60, y - 30], [x + 60, y - 30], [x + 50, y - 90], [x - 50, y - 90]], "#c8382e", 7);
    for (const dx of [-110, 0, 110]) arrow(p, x + dx, y + 80, x + dx, y + 45, 12, "#bfe3f5", 4);
  }
};
/** line 21: a little monoplane over the Channel (cliffs on the right), then the craft crossing below it */
export const fxBleriotCard = (p: Pen, u: number, t: number) => {
  card(p, "#fbefd8");
  p.ell(700, 300, 70, 70, "#ffd27a", 8);
  p.poly([[640, 900], [840, 860], [840, 1320], [640, 1320]], "#f4f1e6", 8);
  p.poly([[640, 900], [840, 860], [840, 880], [640, 920]], "#8ab85a", 0);
  for (let i = 0; i < 5; i++) waves(p, 70, 650, 950 + 70 * i, 10, 90, SEA_C, 12, t * 0.6 + i * 0.3);
  const x = 140 + 480 * clamp01(u), y = 520 + 20 * Math.sin(t * 3);
  planeIcon(p, x, y, 1.0, "#d9b46a");
  if (u > 0.55) { const k = clamp01(u * 2.2 - 1.2), cx = 160 + 400 * k; p.ell(cx, 960, 110, 30, "#eef0ee", 7); p.poly([[cx - 40, 945], [cx + 40, 945], [cx + 34, 900], [cx - 34, 900]], "#c8382e", 6); }
};
export const person = (p: Pen, x: number, y: number, col: string, face = 1, arm = 0) => {
  p.poly([[x - 40, y + 30], [x + 40, y + 30], [x + 36, y + 170], [x - 36, y + 170]], col, 8);
  p.ell(x, y, 50, 50, "#ffe2c2", 8);
  p.ell(x + 16 * face, y - 6, 6, 6, INK, 0);
  p.line([[x - 18, y + 170], [x - 22, y + 250]], INK, 10); p.line([[x + 18, y + 170], [x + 22, y + 250]], INK, 10);
  p.line([[x + 30 * face, y + 60], [x + face * (60 + 20 * arm), y + 40 - 50 * arm]], INK, 10);
};
