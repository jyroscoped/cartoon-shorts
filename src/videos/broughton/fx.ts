// Effect drawings for "The Wave That Wouldn't Stop" (flat ink cards, no words or numerals): the horses (towing,
// galloping with a rider), splashes, ripple rings, confetti, a thought of a faster boat, and the explainer cards (a
// taller wave outruns a shorter one; a hump spreading like pancake batter; the tall middle catching its own edges; the
// two cancelling; one pulse of light running down a glass fibre).
import { Pen, INK, bodySide, Outfit, Expr } from "../../engine/toon";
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
/** confetti (600 x 600), u = age */
export const fxConfetti = (p: Pen, u: number) => {
  const cols = [RED, "#f2c230", BLUE, "#2f9a5a", "#f4f1ea", ORANGE];
  for (let i = 0; i < 40; i++) {
    const a = -Math.PI * (0.05 + 0.9 * ((i * 0.618) % 1)), d = (80 + 190 * ((i * 0.37) % 1)) * Math.min(1, u * 2.2), x = 300 + d * Math.cos(a), y = 380 + d * Math.sin(a) + 190 * u * u, s = 12, t = i + u * 9;
    p.poly([[x - s, y - s * 0.4 * Math.cos(t)], [x + s * 0.2, y - s], [x + s, y + s * 0.4 * Math.cos(t)], [x - s * 0.2, y + s]], cols[i % 6], 3);
  }
};
const boatIcon = (p: Pen, x: number, y: number, k: number) => {
  p.poly([[x - 130 * k, y], [x + 140 * k, y], [x + 100 * k, y + 50 * k], [x - 110 * k, y + 50 * k]], "#2f5f4a", 7);
  p.poly([[x - 90 * k, y - 55 * k], [x + 40 * k, y - 55 * k], [x + 40 * k, y], [x - 90 * k, y]], "#f0e2c0", 6);
};
/** line 2: a thought bubble: a canal boat with speed strokes and a big question of how to go faster (600 x 500) */
export const fxThink = (p: Pen, pop: number, run: number) => popIn(p, pop, 300, 380, () => {
  for (const [x, y, r] of [[190, 200, 130], [330, 160, 150], [440, 240, 120], [280, 270, 150]] as const) p.ell(x, y, r, r * 0.85, "#ffffff", 9);
  for (const [x, y, r] of [[190, 200, 124], [330, 160, 144], [440, 240, 114], [280, 270, 144]] as const) p.ell(x, y, r, r * 0.85, "#ffffff", 0);
  p.ell(300, 440, 28, 24, "#ffffff", 7); p.ell(300, 487, 12, 10, "#ffffff", 5);
  const x = 270 + 60 * run;
  boatIcon(p, x, 230, 0.9);
  for (let i = 0; i < 3; i++) p.line([[x - 160 - 50 * run, 200 + i * 35], [x - 130, 200 + i * 35]], INK, 10, false);
  arrow(p, 240, 130, 400 + 40 * run, 130, 26, ORANGE, 6);
});

// ---------------- the horse ----------------
export type HorseMood = "pull" | "stand" | "puzzled" | "gallop";
export const COATS: [string, string][] = [["#a0603a", "#3a2620"], ["#7a4a2e", "#2b1d18"], ["#c98a4a", "#8a4a22"], ["#d8d0c4", "#8a8a90"], ["#4a3a3e", "#1d1b22"]];
const shadeHex = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16), r = ((n >> 16) & 255) * k, gg = ((n >> 8) & 255) * k, b = (n & 255) * k;
  return "#" + [r, gg, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
};
export type Rider = { o: Outfit; expr: Expr };
/** a rider seated on the horse: the engine's side-view figure from the hips up, with our own bent legs over the flank */
const seat = (p: Pen, r: Rider, bob: number) => {
  const g = p.g, K = 0.64, SX = 288, SY = 590 + bob;
  g.save();
  g.translate(SX, SY); g.scale(K, K); g.translate(-300, -700);
  g.beginPath(); g.rect(-200, -200, 1100, 912); g.clip();
  bodySide(p, r.o, { mode: "push", pose: 1, expr: r.expr, hand: [455, 615] });
  g.restore();
  p.rot = null;
  const leg = r.o.pants;
  p.stroke([[SX - 6, SY + 2], [SX + 62, SY + 52], [SX + 30, SY + 138]], 34, INK);
  p.stroke([[SX - 6, SY + 2], [SX + 62, SY + 52], [SX + 30, SY + 138]], 24, leg);
  p.stroke([[SX + 28, SY + 140], [SX + 72, SY + 146]], 26, r.o.boots);
  p.line([[SX + 99, SY - 56], [SX + 215, SY - 6], [SX + 285, SY + 28 - bob]], "#4a2e22", 7, false);
};
/** a horse seen from the side (nose to the right), in the 600 x 1000 body canvas (hooves at y 975), drawn for a card
 *  scaled x2.2. ph = the stride phase; a rider sits astride it */
export const horse = (p: Pen, mood: HorseMood, ph: number, seed: number, rider?: Rider) => {
  const g = p.g, [COAT, MANE] = COATS[seed % COATS.length], HOOF = "#2b2328", HARN = "#4a2e22", BRASS = "#e0aa48";
  const run = mood === "gallop", walk = mood === "pull", s = Math.sin(ph * TAU), c = Math.cos(ph * TAU);
  const bob = run ? -26 * Math.max(0, s) - 4 : walk ? -6 * Math.abs(s) : 0;
  const leg = (hx: number, hy: number, fx: number, fy: number, col: string, bend: number) => {
    const kx = (hx + fx) / 2 + bend, ky = (hy + fy) / 2 + 4;
    p.line([[hx, hy + bob], [kx, ky + bob * 0.5]], col, 52);
    p.line([[kx, ky + bob * 0.5], [fx, fy - 6]], col, 28);
    p.ell(kx, ky + bob * 0.5, 19, 19, col, 0);
    p.ell(fx, fy - 2, 22, 11, HOOF, 4);
    p.ell(fx - 2, fy - 28, 24, 16, "#f2ead8", 4);
  };
  const gait = (hx: number, base: number, off: number): [number, number] => {
    const a = (ph + off) * TAU;
    if (run) return [base + 105 * Math.sin(a), 966 - 120 * Math.max(0, Math.cos(a))];
    if (walk) return [base + 38 * Math.sin(a), 966 - 34 * Math.max(0, Math.cos(a))];
    return [base, 966];
  };
  const far = shadeHex(COAT, 0.82);
  const lg = (hx: number, hy: number, base: number, off: number, col: string, dir: number) => { const [fx, fy] = gait(hx, base, off); leg(hx, hy, fx, fy, col, dir * (14 + (966 - fy) * 0.45)); };
  // far legs (darker)
  lg(205, 700, 150, run ? 0.1 : 0.5, far, -1); lg(410, 705, 455, run ? 0.62 : 0, far, 1);
  g.save(); g.translate(0, bob); if (run) { g.translate(320, 670); g.rotate(-0.07 * c); g.translate(-320, -670); }
  // tail
  p.line(run ? [[120, 630], [66, 612 + 14 * s], [22, 650 + 20 * s]] : [[118, 640], [80, 700 + 8 * s], [62, 800]], MANE, 30);
  // barrel and rump
  p.ell(280, 670, 185, 92, COAT, 7);
  p.ell(150, 640, 80, 74, COAT, 0);
  // neck and head by mood
  const head: Record<HorseMood, [number, number, number]> = { pull: [560, 600, 0.35], gallop: [560, 560, 0.18], puzzled: [520, 470, -0.25], stand: [545, 520, 0.2] };
  const [hx, hy0, ha] = head[mood], hy = hy0 + (run ? 10 * c : 0);
  p.poly([[380, 600], [430, 580], [hx - 30, hy - 40], [hx + 10, hy + 10], [hx - 40, hy + 50], [460, 720], [400, 720]], COAT, 7);
  g.save(); g.translate(hx, hy); g.rotate(ha);
  p.poly([[-50, -40], [48, -14], [66, 14], [54, 44], [-20, 42], [-60, 10]], COAT, 7);
  p.ell(52, 24, 16, 12, shadeHex(COAT, 0.75), 0); p.dot(58, 22, 5);
  if (mood === "puzzled") { p.ell(2, -6, 10, 11, "#ffffff", 4); p.dot(-3, -6, 5); }
  else { p.dot(2, -6, 7); p.arc(2, -10, 13, 8, 210, 330, 4, INK); }
  p.poly([[-36, -34], [-30, -86], [-12, -38]], COAT, 5);
  p.line([[-30, -30], [-25, 40], [40, 36]], HARN, 7, false); p.dot(-25, 10, 7, BRASS);
  g.restore();
  p.line(run ? [[hx - 20, hy - 44], [430, 540 + 10 * s], [350, 560 + 14 * s]] : [[hx - 20, hy - 40], [440, 570], [390, 600]], MANE, 24, false);
  if (rider) {
    // a saddle cloth and girth
    p.poly([[222, 582], [356, 578], [368, 646], [214, 650]], "#c0453a", 6);
    p.poly([[250, 568], [332, 566], [342, 598], [244, 600]], HARN, 5);
    p.line([[292, 640], [290, 760]], HARN, 9, false);
  } else {
    // the draught collar with brass hames, the back strap and the trace
    p.ell(445, 640, 36, 82, HARN, 7); p.ell(445, 640, 18, 60, "#c0453a", 0);
    p.line([[460, 570], [470, 545]], BRASS, 9, false); p.line([[460, 710], [470, 735]], BRASS, 9, false);
    p.poly([[230, 588], [330, 588], [326, 630], [234, 630]], HARN, 5);
    p.line([[430, 680], [100, 690]], "#c9a46a", 9, false);
  }
  g.restore();
  // near legs
  lg(225, 700, 135, run ? 0 : 0, COAT, -1); lg(430, 708, 490, run ? 0.52 : 0.5, COAT, 1);
  if (rider) seat(p, rider, bob);
};

// ---------------- explainer cards (portrait 900 x 1400, no words or numerals) ----------------
/** a solitary hump of water on a flat surface at y = base, peak height h at x = cx */
const hump = (p: Pen, cx: number, base: number, h: number, w: number, bed: number, fill = WATER, x0 = 60, x1 = 840) => {
  const top: P2[] = [];
  for (let x = x0; x <= x1; x += 10) top.push([x, base - h / Math.cosh((x - cx) / w) ** 2]);
  p.poly([...top, [x1, bed], [x0, bed]], fill, 8);
  p.line(top.filter(([x]) => Math.abs(x - cx) < w * 0.9), FOAM, 10, false);
};
const bedOf = (p: Pen, y: number) => {
  p.poly([[60, y], [840, y], [840, y + 54], [60, y + 54]], "#b08a5a", 7);
  for (let i = 0; i < 18; i++) p.ell(90 + i * 43, y + 27 + 9 * Math.sin(i * 5), 9, 7, "#8a6a40", 0);
};
/** line 12: two shallow channels: the taller hump gets further than the shorter one. u = race 0..1, a / b = the humps
 *  have appeared */
export const fxSpeedCard = (p: Pen, a: number, b: number, u: number, t: number) => {
  card(p, "#d8ecf4");
  for (const [base, h, speed, shown, col] of [[520, 250, 1.0, a, ORANGE], [1120, 105, 0.52, b, BLUE]] as const) {
    const cx = 220 + 470 * u * speed;
    hump(p, cx, base, h * shown, 105, base + 120);
    bedOf(p, base + 120);
    if (shown > 0.5) { arrow(p, cx - 60, base - h - 70, cx + 70 + 100 * speed, base - h - 70, 18 + 22 * speed, col, 6); for (let i = 0; i < 3; i++) { const y = base - h * 0.7 + i * h * 0.28; p.line([[cx - 190 - 90 * speed + 8 * Math.sin(t * 9 + i), y], [cx - 160, y]], INK, 9, false); } }
  }
  p.line([[70, 760], [830, 756]], INK, 6, false);
};
/** line 13: top, a hump of water; below, batter in a pan: both want to run out flat. s = spread 0..1, pan = pan shown */
export const fxPancakeCard = (p: Pen, s: number, pan: number, t: number) => {
  card(p, "#f4e4bc");
  hump(p, 450, 480, 270 - 175 * s, 85 + 130 * s, 560);
  for (const d of [-1, 1]) arrow(p, 450 + d * 90, 175, 450 + d * (160 + 190 * s), 175, 30, BLUE, 6);
  popIn(p, pan, 450, 1000, () => {
    p.poly([[680, 1010], [850, 960], [866, 1000], [690, 1070]], "#8a6448", 8);
    p.ell(420, 1040, 330, 170, "#4a4e5a", 11); p.ell(420, 1026, 290, 140, "#6a707e", 6);
    const rx = 90 + 165 * s, ry = 55 + 62 * s;
    p.ell(420, 1030, rx, ry, "#f2d58a", 8); p.ell(420 - rx * 0.25, 1030 - ry * 0.3, rx * 0.3, ry * 0.24, "#fbe9b4", 0);
    for (let i = 0; i < 5; i++) { const bx = 420 + rx * 0.6 * Math.cos(i * 2.3), by = 1030 + ry * 0.6 * Math.sin(i * 2.3); p.ell(bx, by, 8 + 3 * Math.sin(t * 6 + i), 7, "#e2bc66", 3); }
    for (const [dx, dy] of [[-1, 0], [0, -1], [0, 1], [1, 0]] as const) arrow(p, 420 + dx * (rx + 6), 1030 + dy * (ry + 6), 420 + dx * (rx + 52), 1030 + dy * (ry + 44), 16, BLUE, 5);
  });
};
/** line 14: the tall middle runs forward (r 0..1) and catches the edge that was spreading away in front (dashed) */
export const fxCatchCard = (p: Pen, tall: number, r: number, edge: number, t: number) => {
  card(p, "#dcecd8");
  const cx = 300 + 250 * r;
  // the flatter shape it was about to become
  const ghost: P2[] = [];
  for (let x = 90; x <= 830; x += 10) ghost.push([x, 900 - 190 / Math.cosh((x - 470) / 230) ** 2]);
  for (let i = 0; i + 2 < ghost.length; i += 4) p.line([ghost[i], ghost[i + 1], ghost[i + 2]], INK, 8, false);
  hump(p, cx, 900, 260 + 190 * tall, 120, 1060);
  bedOf(p, 1060);
  if (r > 0.02) { arrow(p, cx - 90, 900 - 330, cx + 70 + 150 * r, 900 - 330, 54, ORANGE, 8); for (let i = 0; i < 3; i++) p.line([[cx - 250 + 10 * Math.sin(t * 10 + i), 640 + i * 60], [cx - 170, 640 + i * 60]], INK, 10, false); }
  if (edge > 0.02) popIn(p, edge, 760, 800, () => sparkle(p, 760, 800, 80, "#fff3b0"));
};
/** line 15: spreading (blue, out) and rushing (orange, in) pull evenly: m = they meet and cancel; roll = the hump
 *  slides on across, the same shape each time */
export const fxBalanceCard = (p: Pen, m: number, held: number, roll: number, t: number) => {
  card(p, "#e8def2");
  // a level balance: two equal arrows, head to head
  const g = 150 * (1 - m);
  arrow(p, 110 - 20 * (1 - m), 330, 440 - g, 330, 62, BLUE, 8);
  arrow(p, 790 + 20 * (1 - m), 330, 460 + g, 330, 62, ORANGE, 8);
  if (m > 0.95) popIn(p, held, 450, 180, () => { for (const y of [155, 215]) p.poly([[385, y], [515, y], [515, y + 30], [385, y + 30]], "#2f9a5a", 7); });
  const cx = 230 + 440 * roll;
  if (roll > 0.05) for (const k of [0.66, 0.33]) { const x = 230 + 440 * roll * k, pts: P2[] = []; for (let q = x - 210; q <= x + 210; q += 12) pts.push([Math.max(60, Math.min(840, q)), 900 - 290 / Math.cosh((q - x) / 105) ** 2]); p.line(pts, "rgba(47,100,140,0.45)", 8, false); }
  hump(p, cx, 900, 290, 105, 1060);
  bedOf(p, 1060);
  if (held > 0.02) popIn(p, held, cx, 540, () => sparkle(p, cx + 90 + 6 * Math.sin(t * 7), 560, 55, "#fff3b0"));
};
/** line 16: a pulse of light running down a bent glass fibre; u = how far it has got, on = the lamp is lit */
export const fxFibreCard = (p: Pen, u: number, on: number, t: number) => {
  card(p, "#1d2440");
  const at = (s: number): P2 => [450 + 270 * Math.sin(s * Math.PI * 2.1 + 0.4), 1160 - 920 * s];
  const path: P2[] = []; for (let i = 0; i <= 70; i++) path.push(at(i / 70));
  p.line(path, "#7fb8d8", 74, false); p.line(path, "#2c4a72", 52, false); p.line(path, "rgba(210,240,255,0.55)", 9, false);
  // the lamp at the foot and a bright disc where it comes out
  const [lx, ly] = at(0);
  p.ell(lx, ly + 62, 74, 74, on > 0.5 ? "#ffd23a" : "#8a8f9a", 9);
  p.poly([[lx - 44, ly + 122], [lx + 44, ly + 122], [lx + 36, ly + 172], [lx - 36, ly + 172]], "#9aa0ac", 7);
  for (let k = 6; k >= 0; k--) {
    const s = u - k * 0.026; if (s < 0 || s > 1) continue;
    const [x, y] = at(s), r = 40 - k * 5;
    p.ell(x, y, r * 1.8, r * 1.8, `rgba(255,230,120,${0.2 - k * 0.025})`, 0);
    p.ell(x, y, r, r, k ? `rgba(255,236,150,${0.9 - k * 0.12})` : "#fffbe0", 0);
  }
  if (u > 0.97) { const [x, y] = at(1); sparkle(p, x, y - 20, 90 + 10 * Math.sin(t * 12), "#fff3b0"); }
};
