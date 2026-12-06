// Effect drawings for "Left, Right, Splash" (flat ink cards, no words or numerals): bubbles, splashes, ripple rings,
// dust, and the explainer cards (the bridge bouncing at its own pace; boots landing as one).
import { Pen, INK } from "../../engine/toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
const PAPER = "#f6eedb", RED = "#d6323a", WATER = "#2f9fb0", FOAM = "#d8f6f6", ORANGE = "#e8792e", BLUE = "#3f6fd6";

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
/** water thrown up (400 x 400), foot of the splash at y = 330; u = age */
export const fxSpray = (p: Pen, u: number) => {
  for (let i = 0; i < 11; i++) {
    const k = (i * 0.618) % 1, a = -Math.PI * (0.1 + 0.08 * i), d = (80 + 120 * u) * (0.55 + 0.6 * k), x = 200 + d * Math.cos(a), y = 330 + d * Math.sin(a) * (1 + 0.3 * k) + 170 * u * u;
    const r = (19 - 11 * u) * (0.55 + 0.7 * ((i * 0.37) % 1));
    if (r > 3) p.ell(x, y, r * 0.8, r, "#dbf4f8", 5);
  }
  if (u < 0.6) for (const [dx, s] of [[-48, 24], [0, 36], [50, 22]] as const) p.ell(200 + dx, 326, s * (1 + u), s * 0.45 * (1 - u), "#eefcff", 4);
};
/** three rings on the water spreading and fading (600 x 600, laid flat), u = age 0..1 */
export const fxRipple = (p: Pen, u: number) => {
  for (let k = 0; k < 4; k++) {
    const v = u * 1.35 - k * 0.17;
    if (v <= 0 || v >= 1) continue;
    const r = 30 + 260 * v, a = (1 - v) ** 1.3;
    p.arc(300, 300, r, r, 0, 360, 20 * (1 - v) + 4, `rgba(225,250,250,${a})`);
    p.arc(300, 300, r - 18, r - 18, 0, 360, 10 * (1 - v) + 2, `rgba(14,74,110,${0.7 * a})`);
  }
};
// ---------------- explainer cards (portrait 900 x 1400, no words or numerals) ----------------
/** the bridge drawn flat, its deck bowed by `d` (design units, + = down) at the middle */
const bridge = (p: Pen, base: number, d: number, ghost = false) => {
  const X0 = 130, X1 = 770;
  const deck: P2[] = [], low: P2[] = [];
  for (let x = X0; x <= X1; x += 20) { const u = (x - X0) / (X1 - X0), y = base + d * Math.sin(Math.PI * u); deck.push([x, y]); low.unshift([x, y + 34]); }
  if (ghost) { for (let i = 0; i + 1 < deck.length; i += 2) p.line([deck[i], deck[i + 1]], INK, 9, false); return; }
  const chain: P2[] = [];
  for (let i = 0; i <= 30; i++) { const u = i / 30, x = X0 + (X1 - X0) * u, e = (2 * u - 1) ** 2; chain.push([x, base + d - 60 - 280 * e]); }
  p.line([[62, base + 40], [X0, base - 340]], INK, 14, false); p.line([[838, base + 40], [X1, base - 340]], INK, 14, false);
  p.line(chain, INK, 14, false);
  for (let i = 3; i < 30; i += 3) p.line([chain[i], [chain[i][0], base + d * Math.sin((Math.PI * i) / 30)]], INK, 7, false);
  for (const x of [X0, X1]) p.poly([[x - 26, base - 355], [x + 26, base - 355], [x + 34, base + 70], [x - 34, base + 70]], "#4f6f74", 9);
  p.poly([...deck, ...low], "#c8935f", 8);
};
const riverBand = (p: Pen, y: number, t: number) => {
  p.poly([[60, y], [840, y], [840, 1340], [60, 1340]], WATER, 8);
  for (let i = 0; i < 12; i++) { const x = 100 + ((i * 197) % 600) + 30 * Math.sin(t * TAU + i), yy = y + 40 + (i % 4) * 55; p.line([[x, yy], [x + 60, yy]], FOAM, 9, false); }
};
/** line 14: the bridge rising and falling at its own pace. show = the two outer positions appear; ph = 0..1 */
export const fxBounceCard = (p: Pen, show: number, ph: number) => {
  card(p, "#d8ecf4");
  riverBand(p, 1040, ph);
  const d = 120 * Math.sin(ph * TAU);
  if (show > 0.5) { bridge(p, 720, 150, true); bridge(p, 720, -150, true); }
  bridge(p, 720, d);
  popIn(p, show, 450, 1000, () => { arrow(p, 450, 940, 450, 1010, 34, ORANGE, 6); arrow(p, 450, 950, 450, 880, 34, ORANGE, 6); });
  popIn(p, show, 450, 220, () => { p.arc(450, 220, 90, 90, 200, 340, 18, BLUE); p.arc(450, 220, 90, 90, 20, 160, 18, BLUE); arrow(p, 520, 162, 548, 205, 14, BLUE, 3); arrow(p, 380, 278, 352, 235, 14, BLUE, 3); });
};
/** one soldier's leg and boot seen from the side, sole at (x, y) */
const boot = (p: Pen, x: number, y: number, k: number) => {
  p.poly([[x - 26 * k, y - 250 * k], [x + 26 * k, y - 250 * k], [x + 24 * k, y - 100 * k], [x - 24 * k, y - 100 * k]], "#3d4440", 7);
  p.poly([[x - 30 * k, y - 112 * k], [x + 28 * k, y - 112 * k], [x + 30 * k, y - 36 * k], [x + 78 * k, y - 28 * k], [x + 82 * k, y], [x - 34 * k, y]], "#241f2a", 7);
  p.line([[x - 28 * k, y - 100 * k], [x + 26 * k, y - 100 * k]], "#f1efe6", 8 * k, false);
};
/** line 17: a row of boots landing as one and the deck dipping under each landing. ph = 0..1 (0 = landing),
 *  along = more boots join, beat = the final flash */
export const fxBootsCard = (p: Pen, ph: number, along: number, beat: number) => {
  card(p, "#f4e4bc");
  riverBand(p, 1130, ph);
  const lift = 150 * Math.sin(Math.PI * ph), hit = Math.max(0, 1 - ph * 3.5) + Math.max(0, (ph - 0.85) / 0.15);
  const d = 70 * Math.cos(ph * TAU);
  bridge(p, 820, d);
  const xs = [230, 450, 670];
  if (along > 0.5) xs.push(340, 560);
  for (const x of [...xs].sort((a, b) => a - b)) boot(p, x, 820 + d * Math.sin((Math.PI * (x - 130)) / 640) - lift, 0.95);
  if (hit > 0.2) for (const x of [230, 450, 670]) arrow(p, x, 930, x, 930 + 60 + 70 * hit, 34, RED, 6);
  popIn(p, beat, 450, 280, () => { sparkle(p, 450, 280, 150, "#fff3b0"); sparkle(p, 230, 360, 70, "#fff3b0"); sparkle(p, 680, 350, 80, "#fff3b0"); });
};
